# Lumen Books — 프로젝트 현황 & 로드맵

> 마지막 업데이트: 2026-03-11

---

## 🔍 서비스 개요

| 항목 | 내용 |
|------|------|
| **서비스명** | Lumen Books |
| **URL** | https://lumenbooks.ai |
| **핵심 기능** | 책 제목 입력 → AI가 핵심 내용을 PPT 슬라이드로 요약 |
| **기술 스택** | Next.js 15 + Tailwind v4 + Framer Motion + Cloudflare Pages |
| **AI 엔진** | Gemini 2.5 Flash (기본) + GPT-4o-mini (백업) |
| **인프라** | Cloudflare Pages (Edge) + Upstash Redis |

---

## ✅ 지금까지 완료한 작업

### Phase 0 — MVP 론칭
- [x] Lumen Books MVP 구현 — AI 책 요약 슬라이드 서비스 기반 제작
- [x] Cloudflare Pages Edge Runtime 호환성 수정 (빌드 오류 해결)
- [x] Gemini API 연동 및 모델 최적화 (2.0 → 2.5 Flash)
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
- [x] **AI 저자 정확성 개선** — temperature 낮추고 정확성 지시 강화

### Phase 3 — 수익화 & 배포 최적화
- [x] **제휴 구매 버튼** — 책 구매 링크 (제휴 수익)
- [x] **Google AdSense** — 광고 스크립트 삽입
- [x] **빠른 배포 스크립트** — `build:lumen` (prebuild 생략)
- [x] **공유 링크 단축** — URL 인코딩 → Redis 저장 방식으로 교체

### 버그 수정 (최근)
- [x] Google Books API 할당량 초과 → Open Library API로 교체
- [x] 드롭다운 깜빡임 — AbortController로 경쟁 조건 해결
- [x] Cloudflare 빌드 명령 오류 (`--skip-build` 문제) — 수정 필요

---

## 🎯 최종 목표

> **"누구나 5초 안에 책 한 권의 핵심을 이해할 수 있는, 아름다운 AI 북 서머리 서비스"**

1. **월 활성 사용자 10,000명** 달성
2. **수익화 안정화** — AdSense + 제휴 링크 + 유료 플랜
3. **커뮤니티 형성** — 사용자가 요약을 공유하고 탐색하는 플랫폼
4. **글로벌 확장** — 한국어·영어 외 다국어 지원

---

## 🗺️ 앞으로의 로드맵

### 🔴 즉시 해결 (이번 주)
- [ ] **Cloudflare 빌드 명령 수정** — `npx @cloudflare/next-on-pages@1` 로 변경 (현재 배포 오류 상태)
- [ ] **AI 요약 품질 검증** — 실제 책 10권 테스트, 오답/오류 슬라이드 수집

### 🟡 단기 (이번 달)
- [ ] **슬라이드 품질 개선**
  - 슬라이드 수 조절 옵션 (간략/상세)
  - 인용구, 통계 슬라이드 타입 추가
- [ ] **소셜 공유 강화**
  - Twitter/X 카드 공유 (OG 이미지 자동 생성)
  - 카카오 공유
- [ ] **SEO 최적화**
  - 책별 정적 페이지 생성 (`/book/atomic-habits`)
  - sitemap.xml, robots.txt 정비
- [ ] **온보딩 개선**
  - 첫 방문자 튜토리얼
  - 예시 슬라이드 미리보기 (랜딩 페이지)

### 🟢 중기 (1~2개월)
- [ ] **유료 플랜 구현**
  - Free: 하루 3회 제한
  - Pro: 무제한 + 고화질 PDF + 커스텀 테마
  - 결제 연동 (Stripe 또는 토스페이먼츠)
- [ ] **회원 가입 / 로그인**
  - 소셜 로그인 (Google, Kakao)
  - 내 요약 라이브러리 저장
- [ ] **커뮤니티 탐색 페이지**
  - 다른 사람이 만든 요약 보기
  - 인기 책 랭킹
- [ ] **북클럽 기능**
  - 그룹별 요약 공유
  - 코멘트/하이라이트

### 🔵 장기 (3~6개월)
- [ ] **다국어 확장** — 일본어, 중국어, 스페인어
- [ ] **슬라이드 편집 기능** — 사용자가 직접 수정
- [ ] **API 공개** — 외부 서비스에서 Lumen Books 요약 API 활용
- [ ] **iOS / Android 앱** — React Native 또는 PWA

---

## 📊 현재 기술 부채

| 항목 | 심각도 | 설명 |
|------|--------|------|
| Cloudflare 빌드 명령 | 🔴 높음 | `--skip-build` 문제로 현재 배포 실패 중 |
| `@cloudflare/next-on-pages` deprecated | 🟡 중간 | OpenNext로 마이그레이션 권장 |
| Open Library API 속도 | 🟡 중간 | 응답이 느릴 수 있음, 캐싱 미적용 |
| 슬라이드 타입 고정 | 🟡 중간 | cover/summary/core/emotion/action 5종만 존재 |
| 무료 사용량 제한 없음 | 🟡 중간 | Rate Limit만 있고 사용자별 일일 한도 없음 |

---

## 🛠️ 개발 환경

```bash
# 로컬 개발
pnpm dev

# 빠른 빌드 (prebuild 생략)
pnpm build:lumen

# 타입 체크
pnpm tsc --noEmit

# Cloudflare 배포 (자동 — GitHub push 시 트리거)
git push origin main
```

---

*이 문서는 작업 진행에 따라 지속적으로 업데이트됩니다.*
