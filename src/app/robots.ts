import type { MetadataRoute } from 'next';

// 크롤러 정책 — 환경변수 기반으로 Sitemap URL 동적 생성
export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://lumenbooks.pages.dev';

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', '/maintenance', '/live-preview/', '/example/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
