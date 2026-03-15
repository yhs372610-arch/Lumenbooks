import { GoogleGenerativeAI } from '@google/generative-ai';
import type { BookSummary, Slide } from '@/types/slides';

/**
 * 사용자 입력을 프롬프트에 삽입하기 전 정제 — Prompt Injection 방어
 * - 큰따옴표: JSON 구조 탈출 시도 차단
 * - 개행 문자: 프롬프트 구조 변조 차단
 * - 길이 제한: 이중 안전망
 */
function sanitizeForPrompt(input: string): string {
  return input
    .replace(/"/g, "'")        // " → ' (JSON 구조 탈출 방지)
    .replace(/[\n\r\t]/g, ' ') // 개행/탭 → 공백
    .replace(/[\\`]/g, '')     // 백슬래시·백틱 제거
    .trim()
    .slice(0, 200);
}

// Google Books API로 책 표지 이미지 URL 검색 (실패 시 undefined 반환)
export async function fetchBookCover(
  bookTitle: string,
  author: string
): Promise<string | undefined> {
  try {
    const query = encodeURIComponent(`${bookTitle} ${author}`);
    const res = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=${query}&maxResults=1&fields=items(volumeInfo/imageLinks)`,
      { signal: AbortSignal.timeout(3000) }
    );
    if (!res.ok) return undefined;
    const data = (await res.json()) as {
      items?: { volumeInfo?: { imageLinks?: { thumbnail?: string } } }[];
    };
    const thumbnail = data.items?.[0]?.volumeInfo?.imageLinks?.thumbnail;
    if (!thumbnail) return undefined;
    // HTTP → HTTPS 변환 및 줌 레벨 개선 (zoom=1 → zoom=2)
    return thumbnail.replace('http://', 'https://').replace('zoom=1', 'zoom=2');
  } catch {
    return undefined;
  }
}

// 언어별 프롬프트 설정
const LANG_CONFIG = {
  ko: {
    instruction: '당신은 책 요약 전문가입니다. 모든 텍스트는 반드시 한국어로 작성하세요. 단, bookTitle과 author 필드는 원어를 유지해도 됩니다.',
    coverContent: '책의 핵심을 1-2문장으로 요약',
    coverTagline: '책의 핵심 메시지를 한 문장으로',
    summaryTitle1: '책의 배경과 핵심 문제',
    summaryTitle2: '중심 개념과 주요 논지',
    summaryTitle3: '실제 사례와 증거',
    summaryContent: '핵심 내용을 최대 3문장으로 요약',
    chapterLabel1: '1부', chapterLabel2: '2부', chapterLabel3: '3부',
    summaryQuote: '기억할 만한 인상적인 구절 (없으면 빈 문자열)',
    coreTitle: '핵심 개념 제목',
    coreContent: '책의 중심 메시지를 최대 3문장으로',
    coreQuote: '가장 중요한 인용구 또는 아이디어',
    emotionTitle: '감정적 공명',
    emotionContent: '이 책이 독자에게 어떤 감정을 주는지, 왜 중요한지 최대 3문장으로',
    keywords: '["키워드1", "키워드2", "키워드3", "키워드4"]',
    reflective: '독자가 깊이 생각해볼 질문',
    actionTitle: '실천 방법',
    actionContent: '다음 단계 요약을 최대 2문장으로',
    actions: '["동사로 시작하는 구체적 실천 방법...", "실천 방법 2...", "실천 방법 3..."]',
    rules: '- keywords: 3-6개의 단어 또는 짧은 구문 (한국어)\n- actions: 동사로 시작, 구체적이고 실천 가능하게 (한국어)',
  },
  en: {
    instruction: 'You are an expert book summarizer. Write all text in English. Keep bookTitle and author in their original language.',
    coverContent: 'Summarize the core message in 1-2 sentences',
    coverTagline: 'The key message in one sentence',
    summaryTitle1: 'Background and Core Problem',
    summaryTitle2: 'Central Concepts and Key Arguments',
    summaryTitle3: 'Evidence and Real-World Examples',
    summaryContent: 'Summarize the key content in up to 3 sentences',
    chapterLabel1: 'Part 1', chapterLabel2: 'Part 2', chapterLabel3: 'Part 3',
    summaryQuote: 'A memorable quote (empty string if none)',
    coreTitle: 'Core concept title',
    coreContent: 'The central message in up to 3 sentences',
    coreQuote: 'The most important quote or idea',
    emotionTitle: 'Emotional Resonance',
    emotionContent: 'What emotions this book evokes and why it matters, in up to 3 sentences',
    keywords: '["keyword1", "keyword2", "keyword3", "keyword4"]',
    reflective: 'A thought-provoking question for the reader',
    actionTitle: 'Action Steps',
    actionContent: 'Summary of next steps in up to 2 sentences',
    actions: '["Start with a verb — specific actionable step...", "Action step 2...", "Action step 3..."]',
    rules: '- keywords: 3-6 words or short phrases (in English)\n- actions: start with a verb, specific and actionable (in English)',
  },
};

const PROMPT = (bookTitle: string, language: 'ko' | 'en' = 'ko', author?: string) => {
  const L = LANG_CONFIG[language];
  const safe = sanitizeForPrompt(bookTitle); // Prompt Injection 방어
  const safeAuthor = author ? sanitizeForPrompt(author) : null;

  // 저자 정보가 있을 때와 없을 때 프롬프트 분기
  const authorContext = safeAuthor
    ? `The book to analyze is "${safe}" written by ${safeAuthor}. Use ONLY information about THIS specific book by THIS specific author — do NOT confuse with other books that share the same title.`
    : `Analyze "${safe}" and create a presentation-style summary.`;

  const authorField = safeAuthor
    ? `CRITICAL: The "author" field MUST be "${safeAuthor}". Use this exact name.`
    : `CRITICAL: The "author" field must be the REAL, ACTUAL author of this specific book. Do not confuse with other books that have similar titles or themes. If you are not certain about the author, use "Unknown" rather than guessing.`;

  return `${L.instruction} ${authorContext}

${authorField}

Return only a JSON object with no markdown, no code fences, no explanation. Follow this exact structure (you must generate ALL 7 slides):
{
  "bookTitle": "book title (original language)",
  "author": "REAL author name — must be accurate, not a guess",
  "slides": [
    {
      "id": "slide-1",
      "type": "cover",
      "title": "book title",
      "content": "${L.coverContent}",
      "author": "author name",
      "tagline": "${L.coverTagline}"
    },
    {
      "id": "slide-2",
      "type": "summary",
      "title": "${L.summaryTitle1}",
      "content": "${L.summaryContent}",
      "chapterLabel": "${L.chapterLabel1}",
      "quote": "${L.summaryQuote}"
    },
    {
      "id": "slide-3",
      "type": "summary",
      "title": "${L.summaryTitle2}",
      "content": "${L.summaryContent}",
      "chapterLabel": "${L.chapterLabel2}",
      "quote": "${L.summaryQuote}"
    },
    {
      "id": "slide-4",
      "type": "summary",
      "title": "${L.summaryTitle3}",
      "content": "${L.summaryContent}",
      "chapterLabel": "${L.chapterLabel3}",
      "quote": "${L.summaryQuote}"
    },
    {
      "id": "slide-5",
      "type": "core",
      "title": "${L.coreTitle}",
      "content": "${L.coreContent}",
      "quote": "${L.coreQuote}"
    },
    {
      "id": "slide-6",
      "type": "emotion",
      "title": "${L.emotionTitle}",
      "content": "${L.emotionContent}",
      "keywords": ${L.keywords},
      "reflectiveQuestion": "${L.reflective}"
    },
    {
      "id": "slide-7",
      "type": "action",
      "title": "${L.actionTitle}",
      "content": "${L.actionContent}",
      "actions": ${L.actions}
    }
  ]
}

Rules:
- REQUIRED: exactly 1 cover, 3 summary, 1 core, 1 emotion, 1 action slide (total 7 slides)
- Each summary slide covers a DIFFERENT aspect of the book — do NOT repeat content
- All content must be at most 3 sentences (concise for mobile)
${L.rules}
- Return JSON only. No markdown. No code fences.`;
};

function validateSlides(slides: unknown[]): slides is Slide[] {
  return slides.every(
    (s) =>
      typeof s === 'object' &&
      s !== null &&
      typeof (s as Record<string, unknown>).id === 'string' &&
      typeof (s as Record<string, unknown>).type === 'string' &&
      typeof (s as Record<string, unknown>).title === 'string' &&
      typeof (s as Record<string, unknown>).content === 'string'
  );
}

export async function generateBookSummary(bookTitle: string, language: 'ko' | 'en' = 'ko', author?: string): Promise<BookSummary> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      responseMimeType: 'application/json',
      // 저자·제목 등 사실 정보의 정확도를 위해 낮은 온도 사용 (높을수록 창의적이지만 오류 증가)
      temperature: 0.3,
    },
  });

  const result = await model.generateContent(PROMPT(bookTitle, language, author));
  const text = result.response.text();

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Gemini returned invalid JSON');
  }

  const data = parsed as Record<string, unknown>;
  if (!Array.isArray(data.slides) || !validateSlides(data.slides)) {
    throw new Error('Invalid slide structure in response');
  }

  return {
    bookTitle: String(data.bookTitle ?? bookTitle),
    author: String(data.author ?? 'Unknown Author'),
    slides: data.slides,
  };
}

export async function generateWithOpenAI(bookTitle: string, language: 'ko' | 'en' = 'ko', author?: string): Promise<BookSummary> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured');
  }

  const OpenAI = (await import('openai')).default;
  const client = new OpenAI({ apiKey });

  const completion = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'user',
        content: PROMPT(bookTitle, language, author),
      },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.3,
  });

  const text = completion.choices[0]?.message?.content ?? '';

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('OpenAI returned invalid JSON');
  }

  const data = parsed as Record<string, unknown>;
  if (!Array.isArray(data.slides) || !validateSlides(data.slides)) {
    throw new Error('Invalid slide structure in OpenAI response');
  }

  return {
    bookTitle: String(data.bookTitle ?? bookTitle),
    author: String(data.author ?? 'Unknown Author'),
    slides: data.slides,
  };
}
