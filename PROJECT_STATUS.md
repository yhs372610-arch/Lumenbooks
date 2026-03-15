# Lumen Books — 프로젝트 현황 & 로드맵

> 마지막 업데이트: 2026-03-15

---

## 서비스 개요

| 항목 | 내용 |
|------|------|
| **서비스명** | Lumen Books |
| **핵심 모토** | 책 속의 지혜를, 더 나은 삶으로 |
| **배포 URL** | https://lumenbooks.pages.dev |
| **예정 도메인** | https://lumenbooks.ai |
| **핵심 기능** | 책 제목 입력 → AI가 핵심 내용을 PPT 슬라이드로 요약 |
| **기술 스택** | Next.js 15 + Tailwind v4 + Framer Motion + Cloudflare Pages |
| **AI 엔진** | Gemini 1.5 Flash (기본) + GPT-4o-mini (백업) |
| **인프라** | Cloudflare Pages (Edge) + Upstash Redis |
| **문의 이메일** | yhs1554@naver.com |

---

## 완료된 작업

### Phase 0 — MVP 론칭
- [x] Lumen Books MVP 구현 — AI 책 요약 슬라이드 서비스 기반 제작
- [x] Cloudflare Pages Edge Runtime 호환성 수정
- [x] Gemini API 연동 및 모델 최적화
- [x] 슬라이드 한국어 줄바꿈 수정 및 가독성 개선
- [x] 모바일 슬라이드 내용 잘림 해결
- [x] 슬라이드 자동 전환, 사용 방법 페이지 추가

### Phase 1 — 핵심 기능 확장
- [x] **히스토리** — 최근 요약한 책 목록 로컬 저장
- [x] **이미지 저장** — 슬라이드를 PNG로 다운로드
- [x] **공유 기능** — Redis 기반 단축 URL 공유 링크 생성
- [x] **PDF 내보내기** — 전체 슬라이드를 PDF로 저장
- [x] **책 표지 이미지** — 자동 연동하여 슬라이드에 표시
- [x] **책 검색 드롭다운** — Open Library API 연동 (실시간 검색)
- [x] **슬라이드 테마 5종** — cosmic, aurora, ember, ocean, forest
- [x] **요약 언어 선택** — 한국어 / English 선택 가능

### Phase 2 — 보안 & 운영 인프라
- [x] **Rate Limiting** — Upstash Redis 기반 API 요청 제한
- [x] **Prompt Injection 방어** — 악성 입력 차단
- [x] **Security Headers** — XSS, CSRF 등 보안 헤더 적용
- [x] **어드민 패널** — 인증 미들웨어, 접근 제어 구현
- [x] **점검 모드** — 어드민에서 서비스 점검 전환 기능
- [x] **Redis 전역 공유** — Cloudflare Edge 전역에서 상태 동기화

### Phase 3 — 수익화 & 배포 최적화
- [x] **제휴 구매 버튼** — 책 구매 링크 (교보문고·알라딘·YES24)
- [x] **Google AdSense** — 광고 스크립트 삽입
- [x] **OG 이미지 자동 생성** — 코드 기반 (next/og)
- [x] **파비콘 자동 생성** — 코드 기반 (next/og)

### Phase 4 — 배포 안정화 & UX 개선 (2026-03-12)
- [x] **OG 이미지 빌드 에러 수정** — `fit-content` 제거, `<br>` 태그 → flex column
- [x] **템플릿 유물 git 추적 해제** — registry(1008개), pages(29개), live-preview 등 로컬 보관
  - Cloudflare Workers 크기 16.5MB → 3MB 이하로 감소
- [x] **prebuild 스크립트 제거** — 없는 폴더 스캔으로 빌드 실패하던 문제 해결
- [x] **이메일 전체 통일** — `yhs1554@naver.com` (about, terms, privacy, site-data)
- [x] **저작권 면책 고지 추가** — 푸터 + 소개 페이지 저작권 안내 섹션
- [x] **공유 링크 UX 개선** — 진입 시 "공유된 슬라이드" 대신 실제 책 제목 표시
- [x] **서비스 모토 반영** — 전체 카피 업데이트 ("책 속의 지혜를, 더 나은 삶으로")
  - 히어로 헤드라인: "좋은 책 한 권이 삶의 방향을 바꾼다"
  - 사이트 설명, OG 이미지, 공유 텍스트 모두 모토에 맞게 통일
- [x] **메인 화면 공유 버튼 추가** — 모바일 네이티브 공유 시트 / PC 클립보드 복사
- [x] **공유 버튼 URL 하드코딩 제거** — `window.location.origin`으로 실제 도메인 자동 사용
- [x] **OG 이미지 개선** — 박스 카드 → 펼쳐진 책 일러스트, 서브문구 한 줄 고정
- [x] **OG 이미지 도메인 문제 해결** — `NEXT_PUBLIC_SITE_URL` 환경변수로 metadataBase 동적 설정
- [x] **메인 타이틀 line-height 조정** — 여유로운 자간으로 개선
- [x] **모바일 상단 바 깨짐 수정** — `whiteSpace: nowrap` + `flexShrink: 0`, 헤더 책 제목 제거
- [x] **버튼 레이블 개선** — "새 책 검색" → "← 다른 책 보기"

---

## 최종 목표

> "누구나 5초 안에 책 한 권의 핵심을 이해할 수 있는, 아름다운 AI 북 서머리 서비스"

1. 월 활성 사용자 10,000명 달성
2. 수익화 안정화 — AdSense + 제휴 링크 + 유료 플랜
3. 커뮤니티 형성 — 사용자가 요약을 공유하고 탐색하는 플랫폼
4. 글로벌 확장 — 한국어·영어 외 다국어 지원

---

## 로드맵

### 즉시 해결 (이번 주)
- [x] **Cloudflare 환경변수 설정** — `NEXT_PUBLIC_SITE_URL=https://lumenbooks.pages.dev` 추가 후 재배포 (OG 이미지 정상화)
- [x] **AI 요약 품질 검증** — 실제 책 10권 테스트, 오답·오류 슬라이드 수집

### 단기 (이번 달)
- [ ] **SEO 최적화** — 책별 정적 페이지, sitemap.xml 자동 생성
- [ ] **소셜 공유 강화** — 카카오톡 미리보기 이미지 최적화
- [ ] **슬라이드 품질 개선** — 인용구·통계 슬라이드 타입 추가
- [ ] **온보딩 개선** — 랜딩 페이지에 예시 슬라이드 미리보기

### 중기 (1~2개월)
- [ ] **유료 플랜** — Free(하루 3회) / Pro(무제한 + 커스텀 테마), 결제 연동
- [ ] **회원 가입 / 로그인** — Google, Kakao 소셜 로그인
- [ ] **내 요약 라이브러리** — 로그인 후 저장 및 관리
- [ ] **커뮤니티 탐색 페이지** — 인기 책 랭킹, 다른 사람 요약 보기

### 장기 (3~6개월)
- [ ] **다국어 확장** — 일본어, 중국어, 스페인어
- [ ] **슬라이드 편집 기능** — 사용자가 직접 수정
- [ ] **API 공개** — 외부 서비스에서 요약 API 활용
- [ ] **모바일 앱** — PWA 또는 React Native

---

## 현재 기술 부채

| 항목 | 심각도 | 설명 |
|------|--------|------|
| `NEXT_PUBLIC_SITE_URL` 환경변수 미설정 | ~~높음~~ **해결** | Cloudflare Pages 환경변수 설정 완료 |
| `@cloudflare/next-on-pages` deprecated | 중간 | OpenNext로 마이그레이션 권장 (현재는 정상 작동) |
| Open Library API 속도 | 중간 | 응답이 느릴 수 있음, 캐싱 미적용 |
| 슬라이드 타입 고정 | 낮음 | cover/summary/core/emotion/action 5종만 존재 |
| 사용자별 일일 한도 없음 | 중간 | Rate Limit만 있고 계정별 제한 없음 |

---

## Cloudflare Pages 환경변수

| 변수명 | 값 | 용도 |
|--------|-----|------|
| `GEMINI_API_KEY` | (발급된 키) | AI 요약 생성 (필수) |
| `OPENAI_API_KEY` | (발급된 키) | GPT 백업 (선택) |
| `UPSTASH_REDIS_REST_URL` | (Upstash URL) | 공유 링크·Rate Limit |
| `UPSTASH_REDIS_REST_TOKEN` | (Upstash 토큰) | 공유 링크·Rate Limit |
| `NEXT_PUBLIC_SITE_URL` | `https://lumenbooks.pages.dev` | OG 이미지 URL 생성 (**미설정 시 이미지 공백**) |
| `ADMIN_PASSWORD` | (임의 비밀번호) | 어드민 패널 접근 |

---

## 개발 명령어

```bash
# 로컬 개발
pnpm dev

# 빌드
pnpm build

# 타입 체크
pnpm tsc --noEmit

# Cloudflare 자동 배포 (GitHub push 시 트리거)
git push origin main
```
