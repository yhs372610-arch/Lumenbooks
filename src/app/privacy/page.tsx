import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '개인정보처리방침',
  description: 'Lumen Books 개인정보처리방침 — 수집하는 정보, 사용 목적, 쿠키 정책을 안내합니다.',
};

export default function PrivacyPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold mb-2">개인정보처리방침</h1>
      <p className="text-sm text-muted-foreground mb-10">최종 업데이트: 2026년 3월 12일</p>

      <div className="prose prose-neutral dark:prose-invert max-w-none space-y-10 text-sm leading-7 text-foreground">

        <section>
          <h2 className="text-xl font-semibold mb-3">1. 개요</h2>
          <p>
            Lumen Books(이하 "서비스")는 사용자의 개인정보를 중요시하며, 관련 법령을 준수합니다.
            본 방침은 서비스가 어떤 정보를 수집하고, 어떻게 사용하는지 안내합니다.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">2. 수집하는 정보</h2>
          <p>서비스는 회원가입 없이 이용 가능하며, 다음과 같은 최소한의 정보만 처리합니다.</p>
          <ul className="list-disc pl-6 mt-3 space-y-1">
            <li><strong>입력 정보</strong>: 사용자가 직접 입력한 책 제목 (서버에 저장되지 않습니다)</li>
            <li><strong>자동 수집 정보</strong>: IP 주소 (API 남용 방지 목적, Rate Limiting에만 사용)</li>
            <li><strong>브라우저 저장</strong>: 최근 검색 히스토리 (사용자 브라우저 로컬 스토리지에만 저장, 서버 전송 없음)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">3. 쿠키 및 광고</h2>
          <p>
            서비스는 <strong>Google AdSense</strong>를 통해 광고를 제공합니다. Google AdSense는 쿠키를 사용하여
            사용자의 관심사에 맞는 광고를 표시할 수 있습니다.
          </p>
          <ul className="list-disc pl-6 mt-3 space-y-1">
            <li>Google의 광고 쿠키 사용으로 인해 이전에 방문한 사이트를 기반으로 광고가 표시될 수 있습니다.</li>
            <li>Google의 개인정보 보호 정책은 <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-primary underline">여기</a>에서 확인할 수 있습니다.</li>
            <li>광고 맞춤 설정을 원하지 않으시면 <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="text-primary underline">Google 광고 설정</a>에서 비활성화할 수 있습니다.</li>
          </ul>
          <p className="mt-3">
            서비스는 그 외 분석 쿠키나 추적 쿠키를 사용하지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">4. 제3자 서비스</h2>
          <p>서비스는 아래 제3자 서비스를 사용합니다.</p>
          <ul className="list-disc pl-6 mt-3 space-y-2">
            <li>
              <strong>Google Gemini AI</strong>: 책 요약 생성에 사용됩니다.
              사용자가 입력한 책 제목이 API에 전달됩니다. <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-primary underline">Google 개인정보처리방침</a>
            </li>
            <li>
              <strong>Open Library API</strong>: 책 검색 기능에 사용됩니다.
              <a href="https://openlibrary.org/policies/privacy" target="_blank" rel="noopener noreferrer" className="text-primary underline">Open Library 개인정보처리방침</a>
            </li>
            <li>
              <strong>Cloudflare</strong>: 웹 호스팅 및 보안에 사용됩니다.
              <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer" className="text-primary underline">Cloudflare 개인정보처리방침</a>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">5. 정보 보유 기간</h2>
          <p>
            서비스는 개인 식별 데이터를 서버에 저장하지 않습니다. IP 기반 Rate Limit 정보는
            <strong>1시간</strong> 후 자동 삭제됩니다. 사용자 브라우저의 로컬 스토리지 데이터는
            사용자가 직접 삭제할 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">6. 아동 개인정보</h2>
          <p>
            서비스는 만 14세 미만 아동을 대상으로 하지 않으며, 아동의 개인정보를 의도적으로
            수집하지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">7. 사용자 권리</h2>
          <p>사용자는 언제든지 다음 권리를 행사할 수 있습니다.</p>
          <ul className="list-disc pl-6 mt-3 space-y-1">
            <li>브라우저 로컬 스토리지의 검색 기록 삭제 (히스토리 전체 삭제 버튼 제공)</li>
            <li>광고 쿠키 비활성화 (Google 광고 설정에서 가능)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">8. 문의</h2>
          <p>
            개인정보 관련 문의사항은 아래로 연락해 주세요.
          </p>
          <p className="mt-2">
            이메일: <a href="mailto:hello@lumenbooks.ai" className="text-primary underline">hello@lumenbooks.ai</a>
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">9. 방침 변경</h2>
          <p>
            본 개인정보처리방침은 변경될 수 있으며, 변경 시 이 페이지에 업데이트됩니다.
            중요한 변경사항이 있을 경우 서비스 내 공지를 통해 안내합니다.
          </p>
        </section>

      </div>
    </div>
  );
}
