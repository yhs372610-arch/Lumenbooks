import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '이용약관',
  description: 'Lumen Books 이용약관 — 서비스 이용 조건과 규칙을 안내합니다.',
};

export default function TermsPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold mb-2">이용약관</h1>
      <p className="text-sm text-muted-foreground mb-10">최종 업데이트: 2026년 3월 12일</p>

      <div className="prose prose-neutral dark:prose-invert max-w-none space-y-10 text-sm leading-7 text-foreground">

        <section>
          <h2 className="text-xl font-semibold mb-3">1. 서비스 소개</h2>
          <p>
            Lumen Books(이하 "서비스")는 사용자가 입력한 책 제목을 기반으로 AI가 핵심 내용을
            슬라이드 형식으로 요약해 제공하는 서비스입니다. 서비스를 이용함으로써 본 약관에 동의한 것으로 간주합니다.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">2. 서비스 이용 조건</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li>본 서비스는 개인적, 비상업적 목적으로 무료로 이용할 수 있습니다.</li>
            <li>회원가입 없이 이용 가능하며, IP당 시간당 10회 요청으로 제한됩니다.</li>
            <li>만 14세 이상부터 이용 가능합니다.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">3. AI 생성 콘텐츠 면책</h2>
          <p>
            서비스가 제공하는 책 요약은 AI(Google Gemini)가 자동으로 생성한 것으로,
            다음 사항을 반드시 유의하시기 바랍니다.
          </p>
          <ul className="list-disc pl-6 mt-3 space-y-1">
            <li>AI 요약은 원본 도서의 내용과 다를 수 있으며, 오류가 포함될 수 있습니다.</li>
            <li>저자, 출판 정보, 내용이 부정확할 수 있습니다.</li>
            <li>중요한 결정의 근거로 단독 사용을 권장하지 않습니다.</li>
            <li>AI 요약은 원저작물을 대체하지 않습니다. 깊은 이해를 위해 원서를 읽으시길 권장합니다.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">4. 금지 행위</h2>
          <p>다음 행위는 금지됩니다.</p>
          <ul className="list-disc pl-6 mt-3 space-y-1">
            <li>자동화된 도구(봇)를 이용한 대량 요청</li>
            <li>API를 통한 무단 데이터 수집 또는 스크래핑</li>
            <li>악의적인 프롬프트 입력으로 시스템 오용 시도</li>
            <li>서비스를 이용한 저작권 침해 콘텐츠 생성</li>
            <li>광고 클릭 유도 또는 허위 트래픽 생성</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">5. 지식재산권</h2>
          <p>
            서비스의 UI 디자인, 코드, 브랜드 등은 Lumen Books에 귀속됩니다.
            AI가 생성한 요약 콘텐츠는 개인 참고 목적으로만 사용할 수 있으며,
            상업적 재배포는 금지됩니다.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">6. 서비스 변경 및 중단</h2>
          <p>
            Lumen Books는 사전 공지 없이 서비스의 일부 또는 전부를 변경하거나 중단할 수 있습니다.
            서비스 중단으로 인한 손해에 대해 책임지지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">7. 면책 조항</h2>
          <p>
            서비스는 "있는 그대로(AS IS)" 제공됩니다. AI 요약의 정확성, 완전성,
            특정 목적에의 적합성에 대해 어떠한 보증도 하지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">8. 문의</h2>
          <p>
            이용약관 관련 문의: <a href="mailto:hello@lumenbooks.ai" className="text-primary underline">hello@lumenbooks.ai</a>
          </p>
        </section>

      </div>
    </div>
  );
}
