// 이 파일을 config.js 로 복사한 뒤 KAKAO_JS_KEY 를 채워 넣으세요.
// config.js 는 .gitignore 에 등록되어 있어 저장소에 올라가지 않습니다.

// 카카오 개발자 콘솔 → 내 애플리케이션 → 앱 키 → JavaScript 키
export const KAKAO_JS_KEY = '';

// 검색 키워드 (카카오 Places 키워드 검색에 그대로 전달)
export const SEARCH_KEYWORD = '코인노래방';

// 반경 선택 버튼. 첫 항목이 기본값입니다. (카카오 API 상한 20000m)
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
