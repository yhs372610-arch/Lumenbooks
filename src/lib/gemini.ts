import { GoogleGenerativeAI } from '@google/generative-ai';
import type { BookSummary, Slide } from '@/types/slides';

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

const PROMPT = (bookTitle: string) => `당신은 책 요약 전문가입니다. "${bookTitle}" 책을 분석하여 한국어로 프레젠테이션 슬라이드 형태의 요약을 만들어주세요.

모든 텍스트는 반드시 한국어로 작성하세요. 단, bookTitle과 author 필드는 원어를 유지해도 됩니다.

마크다운, 코드 펜스, 설명 없이 JSON 객체만 반환하세요. 정확히 아래 구조를 따르세요:
{
  "bookTitle": "책 제목 (원어)",
  "author": "저자명",
  "slides": [
    {
      "id": "slide-1",
      "type": "cover",
      "title": "책 제목",
      "content": "책의 핵심을 1-2문장으로 요약",
      "author": "저자명",
      "tagline": "책의 핵심 메시지를 한 문장으로"
    },
    {
      "id": "slide-2",
      "type": "summary",
      "title": "챕터 또는 섹션 제목",
      "content": "핵심 내용을 최대 3문장으로 요약",
      "chapterLabel": "1부",
      "quote": "기억할 만한 인상적인 구절 (선택사항)"
    },
    {
      "id": "slide-3",
      "type": "core",
      "title": "핵심 개념 제목",
      "content": "책의 중심 메시지를 최대 3문장으로",
      "quote": "가장 중요한 인용구 또는 아이디어"
    },
    {
      "id": "slide-4",
      "type": "emotion",
      "title": "감정적 공명",
      "content": "이 책이 독자에게 어떤 감정을 주는지, 왜 중요한지 최대 3문장으로",
      "keywords": ["키워드1", "키워드2", "키워드3"],
      "reflectiveQuestion": "독자가 깊이 생각해볼 질문"
    },
    {
      "id": "slide-5",
      "type": "action",
      "title": "실천 방법",
      "content": "다음 단계 요약을 최대 2문장으로",
      "actions": ["동사로 시작하는 구체적 실천 방법...", "실천 방법 2...", "실천 방법 3..."]
    }
  ]
}

규칙:
- 커버 슬라이드 1개, 요약 슬라이드 3-5개, 핵심 슬라이드 1-2개, 감정 슬라이드 1개, 실천 슬라이드 1-2개
- 모든 content는 최대 3문장 (모바일 화면에 맞게 간결하게)
- keywords: 3-6개의 단어 또는 짧은 구문 (한국어)
- actions: 동사로 시작, 구체적이고 실천 가능하게 (한국어)
- JSON 객체만 반환. 마크다운 없음. 코드 펜스 없음.`;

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

export async function generateBookSummary(bookTitle: string): Promise<BookSummary> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.7,
    },
  });

  const result = await model.generateContent(PROMPT(bookTitle));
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

export async function generateWithOpenAI(bookTitle: string): Promise<BookSummary> {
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
        content: PROMPT(bookTitle),
      },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.7,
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
