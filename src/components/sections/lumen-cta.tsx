"use client";

import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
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

          {/* 버튼 */}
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

          {/* 부가 안내 */}
          <p className="mt-5 text-xs text-muted-foreground/60">
            광고 없이 무료 · 이메일 불필요 · 10초 완성
          </p>
        </div>
      </div>
    </Section>
  );
}
