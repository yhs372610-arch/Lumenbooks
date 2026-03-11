import type { NextConfig } from "next";

// 보안 HTTP 헤더 — XSS, 클릭재킹, MIME 스니핑 등 브라우저 공격 방어
const securityHeaders = [
  // MIME 타입 스니핑 방지
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // iframe 삽입(클릭재킹) 차단
  { key: 'X-Frame-Options', value: 'DENY' },
  // XSS 필터 활성화 (레거시 브라우저 대응)
  { key: 'X-XSS-Protection', value: '1; mode=block' },
  // Referrer 헤더 정책 — 외부 사이트에 URL 노출 최소화
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // 브라우저 기능 권한 제한
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  // Content Security Policy — 허용된 리소스 출처만 로드
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      // Next.js는 runtime에 unsafe-eval/inline 필요
      "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      // 책 표지 이미지 허용 (Open Library + Google Books)
      "img-src 'self' https://covers.openlibrary.org https://books.google.com https://*.googleusercontent.com https://*.googleapis.com data: blob:",
      // Open Library API + Gemini API 호출 허용
      "connect-src 'self' https://openlibrary.org https://www.googleapis.com https://generativelanguage.googleapis.com",
      "font-src 'self'",
      "frame-src 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  },
];

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        hostname: "**",
      },
    ],
  },
  // 모든 페이지에 보안 헤더 적용
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
