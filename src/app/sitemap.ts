// Edge Runtime — Cloudflare Pages 호환
export const runtime = 'edge';

import type { MetadataRoute } from 'next';
import { Redis } from '@upstash/redis';

// 구글 검색 색인용 사이트맵 — 공개 페이지 + 최근 공유된 책 요약 페이지 포함
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://lumenbooks.pages.dev';
  const now = new Date();

  // 고정 공개 페이지 목록
  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${baseUrl}/book`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/how-to-use`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  // Redis에서 최근 공유된 책 요약 페이지 ID 목록 조회
  // share route에서 공유 시 'lumen:shared:ids' sorted set에 추가됨
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) return staticPages;

  try {
    const redis = new Redis({ url, token });
    // 최신 100개 ID 조회 (score 내림차순, rev=true)
    const ids = await redis.zrange('lumen:shared:ids', 0, 99, { rev: true, withScores: true }) as (string | number)[];

    // withScores=true 응답: [id1, score1, id2, score2, ...] 형식
    const dynamicPages: MetadataRoute.Sitemap = [];
    for (let i = 0; i < ids.length; i += 2) {
      const id = String(ids[i]);
      const score = Number(ids[i + 1]);
      // ID 유효성 검증 (영문+숫자 8자리)
      if (!/^[A-Za-z0-9]{8}$/.test(id)) continue;
      dynamicPages.push({
        url: `${baseUrl}/book/${id}`,
        lastModified: new Date(score),
        changeFrequency: 'never',
        priority: 0.5,
      });
    }

    return [...staticPages, ...dynamicPages];
  } catch {
    // Redis 오류 시 정적 페이지만 반환
    return staticPages;
  }
}
