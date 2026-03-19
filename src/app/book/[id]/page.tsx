// Cloudflare Pages Edge Runtime 필수 설정
export const runtime = 'edge';

import type { Metadata } from 'next';
import { Redis } from '@upstash/redis';
import type { BookSummary } from '@/types/slides';
import SharedSlidesClient from './SharedSlidesClient';

// Redis에서 공유된 책 요약 데이터를 불러오는 함수
async function getBookSummary(id: string): Promise<BookSummary | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  // ID 유효성 검증 (영문+숫자 8자리)
  if (!/^[A-Za-z0-9]{8}$/.test(id)) return null;

  const redis = new Redis({ url, token });
  const raw = await redis.get(`lumen:share:${id}`);
  if (!raw) return null;

  const summary = (typeof raw === 'string' ? JSON.parse(raw) : raw) as BookSummary;

  // 조회수 기록: 페이지 조회 시마다 인기 책 점수 +0.1 (공유=1점보다 낮은 가중치)
  if (summary?.bookTitle) {
    redis.zincrby('lumen:popular', 0.1, summary.bookTitle).catch(() => {});
  }

  return summary;
}

// 책별 맞춤 메타데이터 생성 — 구글이 개별 요약 페이지를 인덱싱할 수 있도록
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const summary = await getBookSummary(id);

  if (!summary) {
    return {
      title: '공유 링크를 찾을 수 없습니다',
      robots: { index: false, follow: false },
    };
  }

  const title = `《${summary.bookTitle}》 핵심 요약`;
  const description = `AI가 분석한 《${summary.bookTitle}》의 핵심 내용을 슬라이드로 확인하세요. 책 속의 지혜를 5분 안에 이해할 수 있습니다.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

// 공유 링크 페이지 — 서버에서 데이터 미리 조회 후 클라이언트 컴포넌트에 전달
export default async function SharedBookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const summary = await getBookSummary(id);

  // 책 요약 페이지 구조화 데이터 — 구글 리치 결과 대상
  const jsonLd = summary
    ? {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: `《${summary.bookTitle}》 핵심 요약`,
        description: `AI가 분석한 《${summary.bookTitle}》의 핵심 내용을 슬라이드로 확인하세요. 책 속의 지혜를 5분 안에 이해할 수 있습니다.`,
        author: {
          '@type': 'Organization',
          name: 'Lumen Books',
          url: 'https://lumenbooks.pages.dev',
        },
        about: {
          '@type': 'Book',
          name: summary.bookTitle,
          author: summary.author
            ? { '@type': 'Person', name: summary.author }
            : undefined,
        },
        publisher: {
          '@type': 'Organization',
          name: 'Lumen Books',
          url: 'https://lumenbooks.pages.dev',
        },
        inLanguage: summary.language === 'en' ? 'en' : 'ko-KR',
        url: `https://lumenbooks.pages.dev/book/${id}`,
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <SharedSlidesClient summary={summary} />
    </>
  );
}
