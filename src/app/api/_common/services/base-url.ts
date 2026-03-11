/**
 * Edge Runtime용 베이스 URL 관리
 * 모든 서비스가 공유하는 fetch 기본 URL
 * 각 라우트 핸들러에서 setBaseUrl()을 호출해 초기화
 */

let _baseUrl = '';

/**
 * 라우트 핸들러에서 request.url을 받아 baseUrl 설정
 * Edge Worker isolate 내에서 한 번 설정되면 재사용
 */
export function setBaseUrl(url: string) {
  if (!_baseUrl) _baseUrl = url;
}

export function getBaseUrl(): string {
  return _baseUrl;
}
