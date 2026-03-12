import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: '소개',
  description: 'Lumen Books는 AI가 책 한 권의 핵심을 아름다운 슬라이드로 요약해드리는 서비스입니다.',
};

export default function AboutPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold mb-2">Lumen Books 소개</h1>
      <p className="text-muted-foreground mb-12 text-base">책 한 권의 핵심을, 5초 안에.</p>

      <div className="space-y-12 text-sm leading-7 text-foreground">

        <section>
          <h2 className="text-xl font-semibold mb-4">우리가 만드는 것</h2>
          <p>
            Lumen Books는 <strong>AI 기반 책 요약 슬라이드 서비스</strong>입니다.
            책 제목을 입력하면, AI가 핵심 내용을 7장의 아름다운 슬라이드로 정리해줍니다.
            배경지식, 핵심 개념, 감정적 울림, 실천 방법까지 — 독서의 본질을 빠르게 전달합니다.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">왜 만들었나요?</h2>
          <p>
            바쁜 현대인에게 독서는 중요하지만 시간이 부족합니다.
            그렇다고 책의 핵심을 놓치기에는 아깝죠.
            Lumen Books는 그 간격을 메우기 위해 탄생했습니다.
            완독의 대체재가 아닌, <strong>독서의 시작점</strong>으로서 — 핵심을 먼저 파악하고
            흥미가 생기면 원서를 읽어보세요.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">어떻게 동작하나요?</h2>
          <ol className="list-decimal pl-6 space-y-3">
            <li>
              <strong>책 제목 입력</strong> — 읽고 싶은 책의 제목을 입력합니다.
              한국어, 영어 모두 가능합니다.
            </li>
            <li>
              <strong>AI 분석</strong> — Google Gemini AI가 책의 핵심 내용, 저자의 주장,
              실제 사례, 실천 방법을 분석합니다.
            </li>
            <li>
              <strong>슬라이드 생성</strong> — 7장의 슬라이드로 정리됩니다.
              커버, 배경, 핵심 개념, 사례, 인사이트, 감정, 실천까지.
            </li>
            <li>
              <strong>저장 & 공유</strong> — PNG, PDF로 저장하거나 공유 링크를 만들어
              친구에게 보낼 수 있습니다.
            </li>
          </ol>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">주요 기능</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: '7장 슬라이드 요약', desc: '배경부터 실천까지 구조화된 요약' },
              { title: '5가지 테마', desc: '코즈믹, 미드나잇, 오션, 엠버, 세이지' },
              { title: '한국어 / 영어', desc: '원하는 언어로 요약 선택' },
              { title: 'PNG / PDF 저장', desc: '슬라이드를 파일로 다운로드' },
              { title: '공유 링크', desc: '단축 URL로 간편하게 공유' },
              { title: '검색 히스토리', desc: '최근 요약한 책 목록 저장' },
            ].map((item) => (
              <div key={item.title} className="rounded-lg border border-border p-4">
                <div className="font-semibold text-foreground mb-1">{item.title}</div>
                <div className="text-muted-foreground text-xs">{item.desc}</div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">무료인가요?</h2>
          <p>
            현재 Lumen Books는 <strong>완전 무료</strong>로 제공됩니다.
            회원가입 없이 즉시 사용할 수 있습니다.
            API 서버 비용을 위해 광고가 표시될 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">저작권 안내</h2>
          <div className="rounded-lg border border-border bg-muted/40 p-5 space-y-3 text-sm leading-7">
            <p>
              Lumen Books의 AI 요약은 <strong>참고 및 교육 목적</strong>으로 제공됩니다.
              원저작물의 내용을 AI가 재해석·요약한 것으로, 원문을 그대로 복제하지 않습니다.
            </p>
            <p>
              각 책의 저작권은 원저작자 및 출판사에 있으며, 본 서비스의 요약은 원서를 대체하지 않습니다.
              요약을 통해 흥미가 생기셨다면 원서 구입을 적극 권장합니다.
            </p>
            <p>
              저작권 관련 이의 제기 또는 특정 책 요약 삭제를 요청하시려면
              아래 이메일로 연락해 주시면 신속히 처리해드립니다.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">문의 및 피드백</h2>
          <p>
            서비스 개선 의견, 오류 신고, 제휴 문의는 아래로 연락해 주세요.
            모든 피드백은 서비스 개선에 반영됩니다.
          </p>
          <p className="mt-3">
            이메일:{' '}
            <a href="mailto:yhs1554@naver.com" className="text-primary underline">
              yhs1554@naver.com
            </a>
          </p>
        </section>

        <div className="pt-4 border-t border-border">
          <Link href="/book" className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
            지금 무료로 시작하기 →
          </Link>
        </div>

      </div>
    </div>
  );
}
