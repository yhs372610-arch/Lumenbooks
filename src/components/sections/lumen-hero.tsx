"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRightIcon, BookOpen, Sparkles, Share2, Check } from "lucide-react";

import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Section } from "../ui/section";

// 히어로 목업에 표시할 샘플 슬라이드 데이터
const MOCK_SLIDES = [
  {
    type: "cover",
    gradient: "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)",
    label: "책 요약",
    title: "Atomic Habits",
    subtitle: "by James Clear",
    desc: "작은 습관의 힘 — 매일 1%의 개선이 쌓여 인생을 바꾸는 결과로 이어진다.",
    labelColor: "rgba(165,180,252,0.8)",
    titleColor: "#ffffff",
    subtitleColor: "rgba(199,210,254,0.8)",
    descColor: "rgba(165,180,252,0.65)",
    dividerColor: "rgba(165,180,252,0.5)",
  },
  {
    type: "core",
    gradient: "linear-gradient(135deg, #1c1500 0%, #3d3000 100%)",
    label: "핵심 개념",
    title: "1% 법칙",
    subtitle: null,
    desc: "매일 1%씩 나아지면 1년 후 37배 성장한다. 작은 변화가 복리처럼 쌓인다.",
    labelColor: "rgba(251,191,36,0.7)",
    titleColor: "#fbbf24",
    subtitleColor: null,
    descColor: "rgba(253,230,138,0.75)",
    dividerColor: "rgba(251,191,36,0.4)",
  },
  {
    type: "action",
    gradient: "linear-gradient(135deg, #052e16 0%, #166534 100%)",
    label: "실천 방법",
    title: "오늘부터 시작하기",
    subtitle: null,
    desc: "아주 작은 습관 하나를 정하고 매일 2분만 실천해보세요.",
    labelColor: "rgba(74,222,128,0.7)",
    titleColor: "#d1fae5",
    subtitleColor: null,
    descColor: "rgba(167,243,208,0.8)",
    dividerColor: "rgba(34,197,94,0.4)",
  },
];

// 자동 슬라이드 목업 컴포넌트
function HeroSlideMockup() {
  const [current, setCurrent] = useState(0);

  // 3초마다 자동으로 다음 슬라이드로 넘김
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((i) => (i + 1) % MOCK_SLIDES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const slide = MOCK_SLIDES[current];

  return (
    <div className="animate-appear rounded-2xl shadow-2xl shadow-primary/20 opacity-0 delay-700 overflow-hidden">
      {/* 슬라이드 콘텐츠 */}
      <div
        style={{
          background: slide.gradient,
          padding: "40px 32px",
          minHeight: "320px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          gap: "16px",
          transition: "background 0.5s ease",
        }}
      >
        <div
          style={{
            fontSize: "11px",
            fontWeight: 600,
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            color: slide.labelColor,
          }}
        >
          {slide.label}
        </div>
        <BookOpen
          style={{ color: slide.labelColor, width: "20px", height: "20px" }}
        />
        <h3
          style={{
            fontSize: "28px",
            fontWeight: 800,
            color: slide.titleColor,
            lineHeight: 1.2,
            margin: 0,
            transition: "color 0.3s",
          }}
        >
          {slide.title}
        </h3>
        <div
          style={{
            width: "40px",
            height: "2px",
            background: slide.dividerColor,
            borderRadius: "1px",
          }}
        />
        {slide.subtitle && (
          <div
            style={{
              fontSize: "14px",
              color: slide.subtitleColor!,
              fontStyle: "italic",
            }}
          >
            {slide.subtitle}
          </div>
        )}
        <p
          style={{
            fontSize: "13px",
            color: slide.descColor,
            maxWidth: "340px",
            lineHeight: 1.7,
            margin: 0,
          }}
        >
          {slide.desc}
        </p>
      </div>

      {/* 슬라이드 하단 네비게이션 점 */}
      <div
        style={{
          background: "#09090b",
          padding: "14px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
        }}
      >
        {MOCK_SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            style={{
              width: i === current ? "20px" : "7px",
              height: "7px",
              borderRadius: "4px",
              background:
                i === current ? "#ffffff" : "rgba(255,255,255,0.2)",
              border: "none",
              cursor: "pointer",
              padding: 0,
              transition: "all 0.3s ease",
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default function LumenHero() {
  const [shared, setShared] = useState(false);

  // 서비스 URL 공유 — 모바일: 네이티브 공유 시트 / PC: 클립보드 복사
  const handleShare = async () => {
    // 현재 배포된 실제 도메인을 동적으로 사용 (하드코딩 금지)
    const url = window.location.origin;
    const shareData = {
      title: "책 속의 지혜를, 더 나은 삶으로 — Lumen Books",
      text: "좋은 책 한 권이 삶의 방향을 바꿉니다 📚",
      url,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // 사용자가 공유 취소한 경우 무시
      }
    } else {
      await navigator.clipboard.writeText(url);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    }
  };

  return (
    <Section className="fade-bottom overflow-hidden pb-0 sm:pb-0 md:pb-0">
      <div className="relative">
        {/* Background Glow */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-40 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-72 w-72 translate-x-1/3 translate-y-1/3 rounded-full bg-primary/15 blur-3xl" />
        </div>

        <div className="max-w-container mx-auto flex flex-col gap-10 py-16 md:flex-row md:items-center md:py-24">
          {/* Left: Copy */}
          <div className="flex-1 space-y-6">
            <Badge
              variant="outline"
              className="animate-appear inline-flex items-center gap-2 border-primary/20 bg-primary/5 px-3 py-1"
            >
              <Sparkles className="size-3 text-primary" />
              <span className="text-xs font-medium text-foreground">
                책 속의 지혜를, 더 나은 삶으로
              </span>
            </Badge>

            <h1 className="animate-appear text-4xl font-semibold tracking-tight leading-[1.25] sm:text-5xl sm:leading-[1.25] lg:text-6xl lg:leading-[1.2]">
              좋은 책 한 권이{" "}
              <span className="inline-block bg-gradient-to-r from-primary via-primary to-blue-400 bg-clip-text text-transparent">
                삶의 방향을 바꾼다
              </span>
            </h1>

            <p className="animate-appear max-w-xl text-sm text-muted-foreground opacity-0 delay-100 sm:text-base">
              핵심 인사이트, 삶의 철학, 느낀 점, 실천 방법까지 — AI가 책 한 권의
              정수를 슬라이드로 담아드립니다. 당신의 삶에 어떤 방향으로 적용할지
              바로 발견하세요.
            </p>

            <div className="animate-appear flex flex-wrap items-center gap-3 opacity-0 delay-300">
              <Button
                size="lg"
                className="rounded-full bg-primary px-6 py-3 text-sm font-semibold shadow-lg shadow-primary/40 hover:bg-primary/90"
                asChild
              >
                <Link href="/book">
                  무료로 시작하기
                  <ArrowRightIcon className="ml-2 size-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-full border-border px-6 py-3 text-sm font-medium hover:border-primary/50 hover:bg-primary/5"
                asChild
              >
                <Link href="/how-to-use">사용 방법 보기</Link>
              </Button>
              {/* 서비스 공유 버튼 */}
              <Button
                size="lg"
                variant="outline"
                onClick={handleShare}
                className="rounded-full border-border px-6 py-3 text-sm font-medium hover:border-primary/50 hover:bg-primary/5 transition-colors"
              >
                {shared ? (
                  <>
                    <Check className="mr-2 size-4 text-green-500" />
                    <span className="text-green-500">링크 복사됨!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="mr-2 size-4" />
                    친구에게 공유
                  </>
                )}
              </Button>
            </div>

            {/* Stats */}
            <div className="animate-appear flex flex-wrap items-center gap-6 pt-4 opacity-0 delay-500">
              <div className="space-y-1">
                <div className="text-2xl font-semibold text-foreground">1,000+</div>
                <div className="text-xs font-medium tracking-wider text-muted-foreground">
                  권 요약 완료
                </div>
              </div>
              <div className="h-8 w-px bg-border" />
              <div className="space-y-1">
                <div className="text-2xl font-semibold text-foreground">10초</div>
                <div className="text-xs font-medium tracking-wider text-muted-foreground">
                  평균 생성 시간
                </div>
              </div>
              <div className="h-8 w-px bg-border" />
              <div className="space-y-1">
                <div className="text-2xl font-semibold text-foreground">무료</div>
                <div className="text-xs font-medium tracking-wider text-muted-foreground">
                  회원가입 불필요
                </div>
              </div>
            </div>
          </div>

          {/* Right: Slide Mockup (자동 슬라이드) */}
          <div className="flex-1">
            <div className="relative">
              <div className="absolute inset-0 -z-10 blur-3xl">
                <div className="h-full w-full bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.25),_transparent_60%),_radial-gradient(circle_at_bottom,_rgba(79,70,229,0.2),_transparent_55%)]" />
              </div>
              <HeroSlideMockup />
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
