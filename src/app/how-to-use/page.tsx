import Link from "next/link";
import { ArrowRightIcon, BookOpen, Sparkles, Zap, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";

// 사용 방법 단계 데이터
const STEPS = [
  {
    step: "01",
    icon: BookOpen,
    title: "책 제목 입력",
    description:
      "요약하고 싶은 책의 제목을 입력하세요. 저자명을 함께 입력하면 더 정확한 결과를 얻을 수 있어요.",
    tip: "예: 'Atomic Habits', '미라클 모닝', '부의 추월차선'",
    color: "#4338ca",
    bgColor: "rgba(67,56,202,0.1)",
    borderColor: "rgba(67,56,202,0.3)",
  },
  {
    step: "02",
    icon: Sparkles,
    title: "AI 요약 생성",
    description:
      "AI가 책의 핵심 내용을 분석하여 슬라이드로 구성합니다. 평균 10초 내에 완성됩니다.",
    tip: "커버, 요약, 핵심 개념, 감정, 실천 방법 등 5가지 슬라이드 타입으로 구성",
    color: "#0891b2",
    bgColor: "rgba(8,145,178,0.1)",
    borderColor: "rgba(8,145,178,0.3)",
  },
  {
    step: "03",
    icon: Monitor,
    title: "슬라이드로 감상",
    description:
      "생성된 슬라이드를 넘겨가며 핵심 내용을 확인하세요. 키보드, 스와이프, 버튼으로 쉽게 탐색할 수 있어요.",
    tip: "← → 키보드 방향키 또는 화면 좌우 스와이프 지원",
    color: "#059669",
    bgColor: "rgba(5,150,105,0.1)",
    borderColor: "rgba(5,150,105,0.3)",
  },
];

// 슬라이드 타입 소개 데이터
const SLIDE_TYPES = [
  {
    name: "커버",
    desc: "책 제목, 저자, 핵심 메시지를 한눈에",
    gradient: "linear-gradient(135deg, #1e1b4b 0%, #4338ca 100%)",
    textColor: "rgba(165,180,252,0.9)",
  },
  {
    name: "전체 요약",
    desc: "책의 전체 내용을 간결하게 압축",
    gradient: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
    textColor: "rgba(148,163,184,0.9)",
  },
  {
    name: "핵심 개념",
    desc: "책에서 가장 중요한 아이디어와 인사이트",
    gradient: "linear-gradient(135deg, #1c1500 0%, #3d3000 100%)",
    textColor: "rgba(253,230,138,0.9)",
  },
  {
    name: "감정 공감",
    desc: "독자가 느낄 수 있는 감정과 성찰 질문",
    gradient: "linear-gradient(135deg, #041c1c 0%, #0f4d4d 100%)",
    textColor: "rgba(153,246,228,0.9)",
  },
  {
    name: "실천 방법",
    desc: "오늘 당장 적용할 수 있는 행동 지침",
    gradient: "linear-gradient(135deg, #052e16 0%, #166534 100%)",
    textColor: "rgba(167,243,208,0.9)",
  },
];

export default function HowToUsePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* 히어로 섹션 */}
      <section className="relative overflow-hidden py-20 md:py-28">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute -top-40 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
        </div>
        <div className="max-w-container mx-auto px-4 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary">
            <Zap className="size-3" />
            10초면 충분합니다
          </div>
          <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl">
            사용 방법
          </h1>
          <p className="mx-auto max-w-2xl text-base text-muted-foreground sm:text-lg">
            Lumen Books는 책 제목 하나만으로 핵심 내용을 슬라이드로 정리해
            드립니다. 회원가입 없이, 무료로 바로 시작할 수 있어요.
          </p>
        </div>
      </section>

      {/* 3단계 사용법 */}
      <section className="py-16">
        <div className="max-w-container mx-auto px-4">
          <h2 className="mb-12 text-center text-2xl font-bold tracking-tight sm:text-3xl">
            3단계로 끝나는 책 요약
          </h2>
          <div className="grid gap-8 md:grid-cols-3">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  style={{
                    background: item.bgColor,
                    border: `1px solid ${item.borderColor}`,
                    borderRadius: "16px",
                    padding: "32px 28px",
                  }}
                >
                  {/* 단계 번호 */}
                  <div
                    style={{
                      fontSize: "12px",
                      fontWeight: 700,
                      letterSpacing: "0.1em",
                      color: item.color,
                      marginBottom: "12px",
                    }}
                  >
                    STEP {item.step}
                  </div>
                  {/* 아이콘 */}
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "12px",
                      background: item.bgColor,
                      border: `1px solid ${item.borderColor}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: "20px",
                    }}
                  >
                    <Icon style={{ width: "24px", height: "24px", color: item.color }} />
                  </div>
                  <h3 className="mb-3 text-xl font-bold">{item.title}</h3>
                  <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                  <p
                    style={{
                      fontSize: "12px",
                      color: item.color,
                      background: item.bgColor,
                      border: `1px solid ${item.borderColor}`,
                      borderRadius: "8px",
                      padding: "8px 12px",
                      lineHeight: 1.6,
                    }}
                  >
                    {item.tip}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 슬라이드 타입 소개 */}
      <section className="bg-muted/30 py-16">
        <div className="max-w-container mx-auto px-4">
          <h2 className="mb-4 text-center text-2xl font-bold tracking-tight sm:text-3xl">
            5가지 슬라이드 타입
          </h2>
          <p className="mb-12 text-center text-sm text-muted-foreground sm:text-base">
            각 책의 특성에 맞게 AI가 자동으로 구성합니다
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {SLIDE_TYPES.map((type) => (
              <div
                key={type.name}
                style={{
                  background: type.gradient,
                  borderRadius: "12px",
                  padding: "24px 20px",
                  minHeight: "120px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  gap: "8px",
                }}
              >
                <div
                  style={{
                    fontSize: "15px",
                    fontWeight: 700,
                    color: "#ffffff",
                  }}
                >
                  {type.name}
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: type.textColor,
                    lineHeight: 1.5,
                  }}
                >
                  {type.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16">
        <div className="max-w-container mx-auto px-4">
          <h2 className="mb-12 text-center text-2xl font-bold tracking-tight sm:text-3xl">
            자주 묻는 질문
          </h2>
          <div className="mx-auto max-w-2xl space-y-4">
            {[
              {
                q: "정말 무료인가요?",
                a: "네, 완전히 무료입니다. 회원가입도 필요 없습니다.",
              },
              {
                q: "어떤 책이든 요약할 수 있나요?",
                a: "베스트셀러 및 유명 도서 위주로 잘 작동합니다. 매우 생소한 책은 AI가 학습하지 못한 경우 정확도가 낮을 수 있습니다.",
              },
              {
                q: "한국어 책도 지원하나요?",
                a: "네, 한국어 책도 지원합니다. 한국어로 제목을 입력하면 한국어로 요약됩니다.",
              },
              {
                q: "슬라이드를 저장할 수 있나요?",
                a: "현재는 브라우저에서 바로 감상하는 방식으로 제공됩니다. 저장 기능은 추후 업데이트 예정입니다.",
              },
            ].map((faq) => (
              <div
                key={faq.q}
                className="rounded-xl border border-border bg-background p-6"
              >
                <h3 className="mb-2 font-semibold">{faq.q}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 text-center">
        <div className="max-w-container mx-auto px-4">
          <h2 className="mb-4 text-2xl font-bold sm:text-3xl">
            지금 바로 시작하세요
          </h2>
          <p className="mb-8 text-muted-foreground">
            회원가입 없이, 무료로, 10초 만에 책 한 권을 슬라이드로 만나보세요.
          </p>
          <Button
            size="lg"
            className="rounded-full bg-primary px-8 py-3 text-sm font-semibold shadow-lg shadow-primary/40 hover:bg-primary/90"
            asChild
          >
            <Link href="/book">
              무료로 시작하기
              <ArrowRightIcon className="ml-2 size-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
