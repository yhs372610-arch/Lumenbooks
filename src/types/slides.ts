export type SlideType = 'cover' | 'summary' | 'core' | 'emotion' | 'action';

interface BaseSlide {
  id: string;
  type: SlideType;
  title: string;
  content: string;
}

export interface CoverSlide extends BaseSlide {
  type: 'cover';
  author: string;
  tagline: string;
}

export interface SummarySlide extends BaseSlide {
  type: 'summary';
  chapterLabel?: string;
  quote?: string;
}

export interface CoreSlide extends BaseSlide {
  type: 'core';
  quote?: string;
}

export interface EmotionSlide extends BaseSlide {
  type: 'emotion';
  keywords: string[];
  reflectiveQuestion: string;
}

export interface ActionSlide extends BaseSlide {
  type: 'action';
  actions: string[];
}

export type Slide = CoverSlide | SummarySlide | CoreSlide | EmotionSlide | ActionSlide;

export interface BookSummary {
  bookTitle: string;
  author: string;
  slides: Slide[];
  coverImageUrl?: string; // 책 표지 이미지 URL (Google Books API)
}

export interface GenerateResponse {
  success: boolean;
  data?: BookSummary;
  error?: string;
}

export type BookPageState = 'INPUT' | 'LOADING' | 'SLIDES';
