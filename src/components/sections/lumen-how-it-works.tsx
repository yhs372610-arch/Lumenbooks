"use client";

import Link from "next/link";
import { BookOpen, Sparkles, Layers, ArrowRight } from "lucide-react";
import { Section } from "../ui/section";
import { Button } from "../ui/button";

// 3단계 사용법 설명 데이터
const STEPS = [
  {
    step: "01",
    icon: BookOpen,
    title: "책 제목 입력",
    desc: "읽고 싶은 책, 이미 읽은 책, 궁금한 책 — 제목만 입력하면 됩니다. 회원가입도 필요 없어요.",
    accent: "#6366f1",
    bg: "rgba(99,102,241,0.06)",
    border: "rgba(99,102,241,0.18)",
  },
  {
    step: "02",
    icon: Sparkles,
    title: "AI가 10초 만에 분석",
    desc: "Gemini AI가 핵심 개념, 감정적 통찰, 실천 방법을 추출해 아름다운 슬라이드로 구성합니다.",
    accent: "#8b5cf6",
    bg: "rgba(139,92,246,0.06)",
    border: "rgba(139,92,246,0.18)",
  },
  {
    step: "03",
    icon: Layers,
    title: "슬라이드 확인 & 공유",
    desc: "5장의 슬라이드로 정리된 인사이트를 확인하고, 이미지·PDF 저장이나 공유 링크로 나눠보세요.",
    accent: "#06b6d4",
    bg: "rgba(6,182,212,0.06)",
    border: "rgba(6,182,212,0.18)",
  },
];

export default function LumenHowItWorks() {
  return (
    <Section className="py-16 md:py-24">
      <div className="max-w-container mx-auto">
        {/* 섹션 헤더 */}
        <div className="mb-12 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary/70">
            사용 방법
          </p>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            딱 3단계, 10초면 충분해요
          </h2>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            복잡한 준비 없이 바로 시작할 수 있습니다
          </p>
        </div>

        {/* 3단계 카드 */}
        <div className="grid gap-6 md:grid-cols-3">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className="relative rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: s.bg,
                  border: `1px solid ${s.border}`,
                }}
              >
                {/* 단계 번호 */}
                <div
                  className="mb-4 text-xs font-bold tracking-widest"
                  style={{ color: s.accent, opacity: 0.55 }}
                >
                  STEP {s.step}
                </div>

                {/* 아이콘 */}
                <div
                  className="mb-4 flex size-11 items-center justify-center rounded-xl"
                  style={{
                    background: `${s.accent}18`,
                    border: `1px solid ${s.accent}30`,
                  }}
                >
                  <Icon
                    style={{ width: "20px", height: "20px", color: s.accent }}
                  />
                </div>

                {/* 내용 */}
                <h3
                  className="mb-2 text-base font-semibold"
                  style={{ color: s.accent }}
                >
                  {s.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {s.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* CTA 버튼 */}
        <div className="mt-10 text-center">
          <Button
            size="lg"
            className="rounded-full px-8 py-3 text-sm font-semibold shadow-lg shadow-primary/30"
            asChild
          >
            <Link href="/book">
              지금 바로 시작하기
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </Section>
  );
}
