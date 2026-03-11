// 점검 중 안내 페이지 — 일반 사용자에게 표시되는 503 페이지

export const metadata = {
  title: '서비스 점검 중 | Lumen Books',
  robots: 'noindex',
};

export default function MaintenancePage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#09090b',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        textAlign: 'center',
      }}
    >
      {/* 아이콘 */}
      <div
        style={{
          width: '80px',
          height: '80px',
          borderRadius: '20px',
          background: 'linear-gradient(135deg, #1e1b4b, #312e81)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '36px',
          marginBottom: '28px',
          boxShadow: '0 8px 32px rgba(99,102,241,0.2)',
        }}
      >
        🔧
      </div>

      {/* 메인 메시지 */}
      <h1
        style={{
          fontSize: 'clamp(24px, 5vw, 36px)',
          fontWeight: 800,
          color: '#f4f4f5',
          marginBottom: '12px',
          wordBreak: 'keep-all',
        }}
      >
        서비스 점검 중입니다
      </h1>
      <p
        style={{
          fontSize: '16px',
          color: 'rgba(244,244,245,0.5)',
          maxWidth: '400px',
          lineHeight: 1.7,
          marginBottom: '32px',
          wordBreak: 'keep-all',
        }}
      >
        더 나은 서비스 제공을 위해 잠시 점검 중입니다.
        <br />
        점검이 완료되는 대로 다시 찾아뵙겠습니다.
      </p>

      {/* 구분선 + 추가 안내 */}
      <div
        style={{
          width: '100%',
          maxWidth: '340px',
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '12px',
          padding: '18px 24px',
          marginBottom: '32px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: 'rgba(165,180,252,0.7)',
            fontSize: '13px',
          }}
        >
          <span>💡</span>
          <span style={{ wordBreak: 'keep-all', lineHeight: 1.6 }}>
            점검 완료 후 자동으로 이용 가능합니다.
            <br />
            불편을 드려 죄송합니다.
          </span>
        </div>
      </div>

      {/* 브랜드 */}
      <div
        style={{
          fontSize: '13px',
          color: 'rgba(244,244,245,0.2)',
          letterSpacing: '0.05em',
        }}
      >
        Lumen Books
      </div>
    </div>
  );
}
