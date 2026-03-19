import "./globals.css";

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import Providers from "./providers";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getSiteConfig } from "@/config/site";

const siteConfig = getSiteConfig();

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    "책 요약", "AI 책 요약", "독서 요약", "책 핵심 정리",
    "book summary", "AI book summary", "slide summary",
    "Lumen Books", "루멘북스", "책 슬라이드",
    "원칙 요약", "Atomic Habits 요약", "사피엔스 요약",
  ],
  authors: [
    {
      name: siteConfig.name,
      url: siteConfig.url,
    },
  ],
  creator: siteConfig.name,
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: siteConfig.url,
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
    // OG 이미지는 src/app/opengraph-image.tsx 에서 자동 생성됨
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
    // Twitter 이미지도 opengraph-image.tsx 에서 자동 생성된 것 사용
    creator: "@lumenbooks_ai",
  },
  // 파비콘은 src/app/icon.tsx 에서 자동 생성됨 (수동 경로 불필요)
  // NEXT_PUBLIC_SITE_URL 환경변수 우선 사용 — 없으면 site-data.json URL 폴백
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? siteConfig.url),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

// JSON-LD 구조화 데이터 — 구글 리치 결과(Rich Results) 대상
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteConfig.url}/#organization`,
      name: siteConfig.name,
      url: siteConfig.url,
      description: siteConfig.shortDescription,
      contactPoint: {
        '@type': 'ContactPoint',
        email: 'yhs1554@naver.com',
        contactType: 'customer support',
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${siteConfig.url}/#website`,
      url: siteConfig.url,
      name: siteConfig.name,
      description: siteConfig.description,
      publisher: { '@id': `${siteConfig.url}/#organization` },
      inLanguage: 'ko-KR',
    },
    {
      '@type': 'WebApplication',
      '@id': `${siteConfig.url}/#webapp`,
      name: siteConfig.name,
      url: `${siteConfig.url}/book`,
      description: siteConfig.description,
      applicationCategory: 'EducationApplication',
      operatingSystem: 'Web',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'KRW',
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Google AdSense 발행자 ID (환경변수에서 읽어옴)
  const adsenseId = process.env.NEXT_PUBLIC_ADSENSE_ID;
  // Google Search Console 소유권 인증 코드 (서치콘솔에서 발급받은 코드)
  // .env.local에 NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=코드 형식으로 추가
  const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

  return (
    <html suppressHydrationWarning>
      <head>
        {/* JSON-LD 구조화 데이터 — Organization, WebSite, WebApplication */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* Google AdSense 소유권 확인 메타태그 */}
        <meta name="google-adsense-account" content="ca-pub-2294317138083729" />
        {/* Google Search Console 소유권 인증 */}
        <meta name="google-site-verification" content="yxRTXGYc5vA5m-S7ExrfQdxZhYXfBY-kxXeipfd_pjM" />
        {/* 추가 인증 코드가 있을 경우 환경변수로도 지원 */}
        {googleVerification && (
          <meta name="google-site-verification" content={googleVerification} />
        )}
        {/* Google AdSense — NEXT_PUBLIC_ADSENSE_ID 설정 시 자동 활성화 */}
        {adsenseId && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>
          <div id="app-root" className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
