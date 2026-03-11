import { GoogleGenerativeAI } from '@google/generative-ai';
import type { BookSummary, Slide } from '@/types/slides';

const PROMPT = (bookTitle: string) => `You are a book summarizer. Analyze the book "${bookTitle}" and create a structured summary as a series of presentation slides.

Return ONLY a raw JSON object with no markdown, no code fences, no explanation. The JSON must have this exact structure:
{
  "bookTitle": "string",
  "author": "string",
  "slides": [
    {
      "id": "slide-1",
      "type": "cover",
      "title": "book title",
      "content": "brief overview in 1-2 sentences",
      "author": "author name",
      "tagline": "a compelling one-liner about the book"
    },
    {
      "id": "slide-2",
      "type": "summary",
      "title": "chapter or section title",
      "content": "key points in up to 4 sentences",
      "chapterLabel": "Part 1",
      "quote": "optional memorable quote"
    },
    {
      "id": "slide-3",
      "type": "core",
      "title": "core idea title",
      "content": "the central message in up to 4 sentences",
      "quote": "the most important quote or idea"
    },
    {
      "id": "slide-4",
      "type": "emotion",
      "title": "emotional resonance",
      "content": "how this book makes readers feel and why it matters",
      "keywords": ["keyword1", "keyword2", "keyword3"],
      "reflectiveQuestion": "A deep question for the reader to ponder"
    },
    {
      "id": "slide-5",
      "type": "action",
      "title": "action steps",
      "content": "summary of what to do next",
      "actions": ["Start with...", "Practice...", "Apply..."]
    }
  ]
}

Rules:
- Include exactly: 1 cover slide, 3-5 summary slides, 1-2 core slides, 1 emotion slide, 1-2 action slides
- content: maximum 4 sentences
- keywords: 3-6 single words or short phrases
- actions: start each with a verb, be specific and actionable
- Return ONLY raw JSON object. No markdown. No code fences.`;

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
    model: 'gemini-2.5-flash-lite-preview-06-17',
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
