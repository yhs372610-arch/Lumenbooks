"use client";

import {
  BrainCircuit,
  Palette,
  Share2,
  ShoppingCart,
  Zap,
  Globe,
} from "lucide-react";
import { Section } from "../ui/section";

// 기능 카드 데이터
const FEATURES = [
  {
    icon: BrainCircuit,
    title: "AI 핵심 요약",
    desc: "Gemini AI가 책의 핵심 개념과 삶에 적용할 인사이트를 정확하게 추출합니다.",
    accent: "#6366f1",
  },
  {
    icon: Palette,
    title: "5가지 슬라이드 테마",
    desc: "코스믹·미드나잇·오션·엠버·세이지 — 취향에 맞는 아름다운 색감으로 감상하세요.",
    accent: "#ec4899",
  },
  {
    icon: Zap,
    title: "10초 생성",
    desc: "긴 로딩 없이 단 10초 만에 5장의 완성된 슬라이드를 받아볼 수 있습니다.",
    accent: "#f59e0b",
  },
  {
    icon: Share2,
    title: "간편 공유 & 저장",
    desc: "링크 하나로 친구에게 공유하거나, PNG·PDF로 저장해 언제든 다시 볼 수 있어요.",
    accent: "#10b981",
  },
  {
    icon: ShoppingCart,
    title: "바로 구매 연결",
    desc: "마음에 드는 책은 알라딘·YES24 구매 버튼으로 바로 주문할 수 있습니다.",
    accent: "#06b6d4",
  },
  {
    icon: Globe,
    title: "한국어·영어 지원",
    desc: "국내 도서는 물론 해외 원서도 한국어 또는 영어로 요약받을 수 있습니다.",
    accent: "#8b5cf6",
  },
];

export default function LumenFeatures() {
  return (
    <Section className="py-16 md:py-20">
      <div className="max-w-container mx-auto">
        {/* 섹션 헤더 */}
        <div className="mb-12 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary/70">
            주요 기능
          </p>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            독서의 가치를 최대로
          </h2>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            루멘북스가 책 한 권의 정수를 담는 방법
          </p>
        </div>

        {/* 기능 카드 그리드 */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="group rounded-2xl border border-border p-5 transition-all duration-300 hover:border-primary/30 hover:bg-primary/3 hover:-translate-y-0.5"
              >
                {/* 아이콘 */}
                <div
                  className="mb-4 flex size-10 items-center justify-center rounded-lg"
                  style={{
                    background: `${f.accent}14`,
                    border: `1px solid ${f.accent}28`,
                  }}
                >
                  <Icon
                    style={{ width: "18px", height: "18px", color: f.accent }}
                  />
                </div>

                {/* 내용 */}
                <h3 className="mb-1.5 text-sm font-semibold text-foreground">
                  {f.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
