'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

// ── 타입 ─────────────────────────────────────────────────────────────
interface SystemStatus {
  apiKeys: { gemini: boolean; openai: boolean; upstash: boolean };
  auth: { adminConfigured: boolean; secretConfigured: boolean; apiV1Configured: boolean };
  maintenance: {
    active: boolean;
    envVar: boolean;
    kvEnabled: boolean;
    inMemory: boolean;
    upstashConfigured: boolean;
    enabledAt: string | null;
    reason: string;
  };
  runtime: { nodeEnv: string; timestamp: string };
}

// ── 스타일 유틸 ──────────────────────────────────────────────────────
const card = (extraStyle?: React.CSSProperties): React.CSSProperties => ({
  background: '#18181b',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '12px',
  padding: '20px 24px',
  ...extraStyle,
});

const badge = (ok: boolean): React.CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
  padding: '3px 10px',
  borderRadius: '9999px',
  fontSize: '12px',
  fontWeight: 600,
  background: ok ? 'rgba(74,222,128,0.1)' : 'rgba(239,68,68,0.1)',
  color: ok ? '#4ade80' : '#f87171',
  border: `1px solid ${ok ? 'rgba(74,222,128,0.25)' : 'rgba(239,68,68,0.25)'}`,
});

// ── 하위 컴포넌트 ────────────────────────────────────────────────────
function StatusRow({ label, ok, note }: { label: string; ok: boolean; note?: string }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 0',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}
    >
      <div>
        <span style={{ color: 'rgba(244,244,245,0.85)', fontSize: '13px' }}>{label}</span>
        {note && (
          <span style={{ color: 'rgba(244,244,245,0.35)', fontSize: '11px', marginLeft: '8px' }}>
            {note}
          </span>
        )}
      </div>
      <span style={badge(ok)}>{ok ? '✓ 설정됨' : '✗ 미설정'}</span>
    </div>
  );
}

// ── 메인 컴포넌트 ────────────────────────────────────────────────────
export default function AdminPage() {
  const router = useRouter();
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [loadError, setLoadError] = useState('');

  // 점검 모드 토글 상태
  const [maintenanceToggling, setMaintenanceToggling] = useState(false);
  const [maintenanceReason, setMaintenanceReason] = useState('서비스 점검 중입니다. 잠시 후 다시 방문해주세요.');
  const [toastMsg, setToastMsg] = useState('');

  // 사이트 접근 차단 (메인 페이지 포함) 토글
  const [siteBlocked, setSiteBlocked] = useState(false);
  const [blockToggling, setBlockToggling] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  // 시스템 상태 조회
  const fetchStatus = useCallback(async () => {
    setLoadError('');
    try {
      const res = await fetch('/api/admin/status');
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      setStatus(json.data as SystemStatus);
      setSiteBlocked(json.data.maintenance.active);
      if (json.data.maintenance.reason) setMaintenanceReason(json.data.maintenance.reason);
    } catch (e) {
      setLoadError((e as Error).message ?? '상태 조회 실패');
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  // 로그아웃
  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.replace('/admin/login');
  };

  // 점검 모드 / 사이트 차단 토글
  const toggleMaintenance = async (enable: boolean) => {
    setMaintenanceToggling(true);
    setBlockToggling(true);
    try {
      const res = await fetch('/api/admin/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: enable, reason: maintenanceReason }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      setSiteBlocked(enable);
      showToast(enable ? '🔒 사이트 접근이 차단되었습니다.' : '🔓 사이트 접근이 허용되었습니다.');
      await fetchStatus();
    } catch (e) {
      showToast(`오류: ${(e as Error).message}`);
    } finally {
      setMaintenanceToggling(false);
      setBlockToggling(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#09090b',
        color: '#f4f4f5',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* 상단 바 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 24px',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          position: 'sticky',
          top: 0,
          background: '#09090b',
          zIndex: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '18px', fontWeight: 700 }}>🔐 Lumen Books</span>
          <span
            style={{
              padding: '2px 8px',
              borderRadius: '6px',
              background: 'rgba(99,102,241,0.15)',
              border: '1px solid rgba(99,102,241,0.3)',
              color: '#a5b4fc',
              fontSize: '11px',
              fontWeight: 600,
            }}
          >
            ADMIN
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => router.push('/')}
            style={{
              background: 'none',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              padding: '6px 14px',
              color: 'rgba(244,244,245,0.6)',
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            사이트 보기 →
          </button>
          <button
            onClick={handleLogout}
            style={{
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: '8px',
              padding: '6px 14px',
              color: '#f87171',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            로그아웃
          </button>
        </div>
      </div>

      {/* 본문 */}
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

        {/* 로드 에러 */}
        {loadError && (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '10px', padding: '14px 18px', color: '#fca5a5', fontSize: '13px' }}>
            ⚠️ {loadError}
          </div>
        )}

        {/* ── 사이트 접근 제어 (가장 중요, 최상단) ── */}
        <div style={card()}>
          <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#f4f4f5', marginBottom: '4px' }}>
            🔒 사이트 접근 제어
          </h2>
          <p style={{ fontSize: '12px', color: 'rgba(244,244,245,0.4)', marginBottom: '20px', lineHeight: 1.6 }}>
            점검 모드를 켜면 일반 사용자의 메인·북 페이지 접근이 차단됩니다.
            <br />관리자(현재 로그인)는 점검 중에도 정상 접근 가능합니다.
          </p>

          {/* 현재 상태 표시 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '18px',
              padding: '14px 18px',
              borderRadius: '10px',
              background: siteBlocked ? 'rgba(239,68,68,0.08)' : 'rgba(74,222,128,0.06)',
              border: `1px solid ${siteBlocked ? 'rgba(239,68,68,0.2)' : 'rgba(74,222,128,0.15)'}`,
            }}
          >
            <span style={{ fontSize: '22px' }}>{siteBlocked ? '🔴' : '🟢'}</span>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: siteBlocked ? '#f87171' : '#4ade80' }}>
                {siteBlocked ? '사이트 차단 중' : '정상 운영 중'}
              </div>
              <div style={{ fontSize: '11px', color: 'rgba(244,244,245,0.4)', marginTop: '2px' }}>
                {status?.maintenance.envVar
                  ? '환경변수(MAINTENANCE_MODE=true)로 활성화됨'
                  : status?.maintenance.kvEnabled
                  ? `Upstash KV 토글로 활성화됨 (${status.maintenance.enabledAt ? new Date(status.maintenance.enabledAt).toLocaleString('ko-KR') : ''})`
                  : status?.maintenance.inMemory
                  ? `인메모리 토글로 활성화됨 (서버 재시작 시 초기화)`
                  : '모든 사용자 접근 허용 중'}
              </div>
            </div>
          </div>

          {/* 점검 메시지 설정 */}
          {!status?.maintenance.envVar && (
            <div style={{ marginBottom: '14px' }}>
              <label style={{ fontSize: '12px', color: 'rgba(244,244,245,0.5)', display: 'block', marginBottom: '6px' }}>
                점검 안내 메시지
              </label>
              <input
                type="text"
                value={maintenanceReason}
                onChange={(e) => setMaintenanceReason(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  padding: '9px 14px',
                  color: '#f4f4f5',
                  fontSize: '13px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          )}

          {/* 토글 버튼 */}
          {status?.maintenance.envVar ? (
            // env var로 켜진 경우 — 버튼 비활성화 + 안내
            <div
              style={{
                background: 'rgba(251,191,36,0.08)',
                border: '1px solid rgba(251,191,36,0.2)',
                borderRadius: '8px',
                padding: '12px 16px',
                fontSize: '12px',
                color: 'rgba(251,191,36,0.8)',
                lineHeight: 1.7,
              }}
            >
              ⚠️ <strong>환경변수로 점검 모드가 고정됨</strong>
              <br />
              해제하려면 배포 설정에서 <code>MAINTENANCE_MODE</code> 환경변수를 삭제하거나
              <code>false</code>로 변경 후 재배포하세요.
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => toggleMaintenance(true)}
                disabled={siteBlocked || blockToggling}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '8px',
                  border: 'none',
                  background: siteBlocked ? 'rgba(239,68,68,0.15)' : 'rgba(239,68,68,0.8)',
                  color: siteBlocked ? 'rgba(248,113,113,0.4)' : '#ffffff',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: siteBlocked || blockToggling ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                🔒 접근 차단
              </button>
              <button
                onClick={() => toggleMaintenance(false)}
                disabled={!siteBlocked || blockToggling}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '8px',
                  border: 'none',
                  background: !siteBlocked ? 'rgba(74,222,128,0.12)' : 'rgba(74,222,128,0.8)',
                  color: !siteBlocked ? 'rgba(74,222,128,0.4)' : '#ffffff',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: !siteBlocked || blockToggling ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                🔓 접근 허용
              </button>
            </div>
          )}

          {/* 영구 설정 안내 */}
          {!status?.maintenance.envVar && (
            <div
              style={{
                marginTop: '14px',
                padding: '12px 14px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
                fontSize: '11px',
                color: 'rgba(244,244,245,0.35)',
                lineHeight: 1.7,
              }}
            >
              💡 <strong>영구 차단</strong> (서버 재시작 후에도 유지): 배포 환경 변수에{' '}
              <code style={{ background: 'rgba(255,255,255,0.06)', padding: '1px 5px', borderRadius: '3px' }}>
                MAINTENANCE_MODE=true
              </code>{' '}
              를 추가하세요.
              <br />
              현재 토글은 서버 재시작 시 초기화됩니다.
            </div>
          )}
        </div>

        {/* ── 시스템 상태 ── */}
        {status && (
          <div style={card()}>
            <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#f4f4f5', marginBottom: '4px' }}>
              📊 시스템 상태
            </h2>
            <p style={{ fontSize: '12px', color: 'rgba(244,244,245,0.4)', marginBottom: '16px' }}>
              마지막 조회: {new Date(status.runtime.timestamp).toLocaleString('ko-KR')}
              <button
                onClick={fetchStatus}
                style={{ marginLeft: '10px', background: 'none', border: 'none', color: '#a5b4fc', fontSize: '12px', cursor: 'pointer' }}
              >
                새로고침
              </button>
            </p>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <StatusRow label="Gemini API 키" ok={status.apiKeys.gemini} note="AI 요약 생성" />
              <StatusRow label="OpenAI API 키" ok={status.apiKeys.openai} note="Gemini 폴백용" />
              <StatusRow label="Upstash Redis" ok={status.apiKeys.upstash} note="글로벌 Rate Limit (선택)" />
              <StatusRow label="관리자 비밀번호" ok={status.auth.adminConfigured} note="ADMIN_PASSWORD" />
              <StatusRow label="JWT 시크릿" ok={status.auth.secretConfigured} note="ADMIN_SECRET" />
              <StatusRow label="API v1 Basic Auth" ok={status.auth.apiV1Configured} note="선택사항" />
            </div>
          </div>
        )}

        {/* ── 보안 정책 안내 ── */}
        <div style={card()}>
          <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#f4f4f5', marginBottom: '14px' }}>
            🛡️ 보안 정책
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { label: 'Rate Limit', value: 'IP당 1시간 10회 (슬라이딩 윈도우)' },
              { label: '로그인 시도 제한', value: 'IP당 10분 5회' },
              { label: 'Admin 세션 만료', value: '8시간 (JWT, HttpOnly 쿠키)' },
              { label: 'Prompt Injection', value: '특수문자 필터링 적용' },
              { label: 'Security Headers', value: 'CSP, X-Frame-Options 등 7종' },
            ].map(({ label, value }) => (
              <div
                key={label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                }}
              >
                <span style={{ color: 'rgba(244,244,245,0.6)', fontSize: '13px' }}>{label}</span>
                <span style={{ color: '#a5b4fc', fontSize: '12px', fontWeight: 500 }}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── 환경변수 체크리스트 ── */}
        <div
          style={{
            ...card(),
            background: 'rgba(251,191,36,0.04)',
            border: '1px solid rgba(251,191,36,0.15)',
          }}
        >
          <h2 style={{ fontSize: '15px', fontWeight: 700, color: 'rgba(251,191,36,0.9)', marginBottom: '10px' }}>
            📋 필수 환경변수 체크리스트
          </h2>
          <div style={{ fontFamily: 'monospace', fontSize: '12px', lineHeight: 2, color: 'rgba(244,244,245,0.6)' }}>
            {[
              { key: 'GEMINI_API_KEY', ok: status?.apiKeys.gemini, required: true },
              { key: 'ADMIN_PASSWORD', ok: status?.auth.adminConfigured, required: true },
              { key: 'ADMIN_SECRET', ok: status?.auth.secretConfigured, required: true },
              { key: 'OPENAI_API_KEY', ok: status?.apiKeys.openai, required: false },
              { key: 'UPSTASH_REDIS_REST_URL', ok: status?.apiKeys.upstash, required: false },
              { key: 'MAINTENANCE_MODE', ok: status?.maintenance.envVar, required: false },
            ].map(({ key, ok, required }) => (
              <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ color: ok ? '#4ade80' : required ? '#f87171' : 'rgba(244,244,245,0.25)' }}>
                  {ok ? '✓' : required ? '✗' : '○'}
                </span>
                <span style={{ color: ok ? 'rgba(244,244,245,0.7)' : required ? '#fca5a5' : 'rgba(244,244,245,0.3)' }}>
                  {key}
                  {!required && <span style={{ fontSize: '10px', marginLeft: '6px', opacity: 0.5 }}>(선택)</span>}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* 토스트 알림 */}
      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#27272a',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: '10px',
            padding: '12px 20px',
            color: '#f4f4f5',
            fontSize: '13px',
            fontWeight: 500,
            zIndex: 100,
            whiteSpace: 'nowrap',
            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
          }}
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
