"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Coffee, Zap } from "lucide-react";
import { Section } from "../ui/section";
import { Button } from "../ui/button";

export default function LumenCta() {
  return (
    <Section className="py-16 md:py-24">
      <div className="max-w-container mx-auto">
        <div
          className="relative overflow-hidden rounded-3xl px-8 py-16 text-center md:px-16"
          style={{
            background:
              "linear-gradient(135deg, rgba(99,102,241,0.12) 0%, rgba(139,92,246,0.10) 50%, rgba(6,182,212,0.08) 100%)",
            border: "1px solid rgba(99,102,241,0.2)",
          }}
        >
          {/* 배경 글로우 */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10"
          >
            <div
              className="absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
              style={{ background: "rgba(99,102,241,0.15)" }}
            />
          </div>

          {/* 아이콘 */}
          <div
            className="mx-auto mb-6 flex size-14 items-center justify-center rounded-2xl"
            style={{
              background: "rgba(99,102,241,0.12)",
              border: "1px solid rgba(99,102,241,0.25)",
            }}
          >
            <BookOpen
              style={{ width: "24px", height: "24px", color: "#6366f1" }}
            />
          </div>

          {/* 텍스트 */}
          <h2 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            오늘 읽을 책, 지금 바로 요약받으세요
          </h2>
          <p className="mx-auto mb-8 max-w-lg text-sm text-muted-foreground sm:text-base">
            회원가입도, 결제도 필요 없습니다. 책 제목 하나로 시작하세요.
          </p>

          {/* 버튼 묶음 */}
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Button
              size="lg"
              className="rounded-full px-10 py-3 text-sm font-semibold shadow-xl shadow-primary/30"
              asChild
            >
              <Link href="/book">
                무료로 시작하기
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>

            {/* 후원하기 버튼 — 서비스 운영을 응원해주세요 */}
            <a
              href="https://www.buymeacoffee.com/lumenbooks"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full border px-6 py-2.5 text-sm font-medium transition-all hover:scale-105"
              style={{
                borderColor: 'rgba(251,191,36,0.4)',
                color: '#fbbf24',
                background: 'rgba(251,191,36,0.06)',
              }}
            >
              <Coffee className="size-4" />
              커피 한 잔 사주기
            </a>
          </div>

          {/* 부가 안내 */}
          <p className="mt-5 text-xs text-muted-foreground/60">
            완전 무료 · 이메일 불필요 · 10초 완성
          </p>

          {/* 프리미엄 예고 */}
          <div
            className="mx-auto mt-6 flex max-w-sm items-center gap-3 rounded-2xl px-5 py-3"
            style={{
              background: 'rgba(99,102,241,0.06)',
              border: '1px solid rgba(99,102,241,0.15)',
            }}
          >
            <Zap style={{ width: '16px', height: '16px', color: '#818cf8', flexShrink: 0 }} />
            <p className="text-left text-xs text-muted-foreground/80 leading-relaxed">
              <span className="font-semibold text-indigo-400">프리미엄</span> 출시 예정 —
              무제한 요약, 고화질 PDF, 팀 공유 기능이 곧 찾아옵니다.
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
