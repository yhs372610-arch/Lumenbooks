"use client";

import Link from "next/link";
import { ArrowRightIcon, BookOpen, Sparkles } from "lucide-react";

import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Section } from "../ui/section";

export default function LumenHero() {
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
                AI 책 요약 서비스
              </span>
            </Badge>

            <h1 className="animate-appear text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              책 한 권을{" "}
              <span className="bg-gradient-to-r from-primary via-primary to-blue-400 bg-clip-text text-transparent">
                슬라이드로 요약
              </span>
            </h1>

            <p className="animate-appear max-w-xl text-balance text-sm text-muted-foreground opacity-0 delay-100 sm:text-base">
              책 제목만 입력하면 AI가 핵심 내용을 아름다운 슬라이드로 정리해드립니다.
              핵심 인사이트, 주요 개념, 실천 방법을 10초 만에 확인하세요.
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
                <a href="#how-it-works">사용 방법 보기</a>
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

          {/* Right: Slide Mockup */}
          <div className="flex-1">
            <div className="relative">
              <div className="absolute inset-0 -z-10 blur-3xl">
                <div className="h-full w-full bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.25),_transparent_60%),_radial-gradient(circle_at_bottom,_rgba(79,70,229,0.2),_transparent_55%)]" />
              </div>

              <div className="animate-appear rounded-2xl shadow-2xl shadow-primary/20 opacity-0 delay-700 overflow-hidden">
                {/* Mock Slide - Atomic Habits Cover */}
                <div
                  style={{
                    background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)',
                    padding: '40px 32px',
                    minHeight: '320px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    gap: '16px',
                  }}
                >
                  <div style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(165,180,252,0.8)' }}>
                    책 요약
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                    <BookOpen style={{ color: 'rgba(165,180,252,0.7)', width: '20px', height: '20px' }} />
                  </div>
                  <h3 style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', lineHeight: 1.2, margin: 0 }}>
                    Atomic Habits
                  </h3>
                  <div style={{ width: '40px', height: '2px', background: 'rgba(165,180,252,0.5)', borderRadius: '1px' }} />
                  <div style={{ fontSize: '14px', color: 'rgba(199,210,254,0.8)', fontStyle: 'italic' }}>
                    by James Clear
                  </div>
                  <p style={{ fontSize: '13px', color: 'rgba(165,180,252,0.65)', maxWidth: '340px', lineHeight: 1.7, margin: 0 }}>
                    작은 습관의 힘 — 매일 1%의 개선이 쌓여 인생을 바꾸는 결과로 이어진다.
                  </p>
                </div>

                {/* Mock slide nav */}
                <div
                  style={{
                    background: '#09090b',
                    padding: '14px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                    <div
                      key={i}
                      style={{
                        width: i === 0 ? '20px' : '7px',
                        height: '7px',
                        borderRadius: '4px',
                        background: i === 0 ? '#ffffff' : 'rgba(255,255,255,0.2)',
                        transition: 'all 0.3s',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
