// 카카오 개발자 콘솔 → 내 애플리케이션 → 앱 키 → JavaScript 키
//
// 이 키는 저장소에 그대로 들어간다. 카카오 JavaScript 키는 어차피 브라우저가
// 내려받는 값이라 숨길 수 없고, 실제 보호 장치는 콘솔의 JavaScript SDK 도메인
// 허용 목록이다. 등록되지 않은 도메인에서는 이 키로 SDK 를 못 받는다(401).
// REST API 키는 성격이 다른 비밀키이므로 이 파일에 넣지 않는다.
export const KAKAO_JS_KEY = 'eb0c907365be9a57129f1777cfa17b74';

// 검색 키워드 (카카오 Places 키워드 검색에 그대로 전달)
export const SEARCH_KEYWORD = '코인노래방';

// 반경 선택 버튼. (카카오 API 상한 20000m)
export const RADIUS_OPTIONS = [
  { label: '500m', meters: 500 },
  { label: '1km', meters: 1000 },
  { label: '2km', meters: 2000 },
  { label: '3km', meters: 3000 },
];

export const DEFAULT_RADIUS = 1000;

// 위치 권한이 거부되거나 시간이 초과됐을 때 쓰는 기준점 (강남역)
export const FALLBACK_CENTER = { lat: 37.497942, lng: 127.027621, label: '강남역' };

// 위치 요청 제한 시간 (ms)
export const GEO_TIMEOUT_MS = 10000;

// 가져올 최대 페이지 수 (한 페이지 15건)
export const MAX_PAGES = 3;
