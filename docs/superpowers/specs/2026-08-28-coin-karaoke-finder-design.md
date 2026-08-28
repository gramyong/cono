# 코인노래방 검색 웹앱 설계

- 날짜: 2026-08-28
- 상태: 승인됨

## 1. 목적

내 현재 위치를 기준으로 주변 코인노래방을 찾아, 가까운 순서로 보여주고 전화·길찾기로 바로 이어주는 모바일 웹앱.

성공 기준: 폰 브라우저에서 앱을 열면 5초 안에 "지금 갈 수 있는 가장 가까운 코인노래방"을 알 수 있다.

## 2. 기술 결정

| 항목 | 결정 | 이유 |
|---|---|---|
| 플랫폼 | 모바일 웹앱 (정적 HTML + ES 모듈) | 설치·스토어 심사 없음. GPS와 지도 모두 브라우저에서 가능 |
| 데이터 | 카카오맵 JavaScript SDK (지도 + Places 키워드 검색) | 국내 장소 데이터 품질이 좋고 무료 키로 클라이언트 단독 동작 |
| 실행 | 로컬 정적 서버 `http://localhost:5173` | 카카오 SDK는 도메인 등록이 필수라 `file://`에서 동작하지 않음 |
| 빌드 도구 | 없음 | ES 모듈을 브라우저가 직접 로드 |
| 테스트 | Node 24 내장 `node:test` | 의존성 설치 0개 |

카카오 JavaScript 키는 사용자가 [카카오 개발자](https://developers.kakao.com)에서 발급하고, 플랫폼 설정에 `http://localhost:5173`을 등록한다. 키는 `config.js`에 넣으며 이 파일은 `.gitignore`로 커밋에서 제외한다(`config.example.js`를 템플릿으로 커밋).

## 3. 기능 범위

**포함**

- 내 위치(GPS) 기반 주변 코인노래방 검색
- 거리순 리스트 (이름, 거리, 도로명 주소)
- 지도에 마커 표시, 리스트 카드 ↔ 마커 양방향 하이라이트
- 전화 걸기 (`tel:` 링크, 전화번호가 있을 때만)
- 카카오맵 길찾기 링크 (새 탭)
- 검색 반경 조정: 500m / 1km / 2km / 3km
- 지역이름으로 기준점 이동 (예: "강남역", "통영동") — GPS 거부 시의 대안이자 다른 동네를 미리 볼 때 사용

**제외 (YAGNI)**

- 즐겨찾기 저장
- 지도/리스트 전체화면 토글 — 상단 지도 55% + 하단 리스트 스크롤 고정 레이아웃으로 충분
- 가격, 영업시간 — 카카오 Places API가 제공하지 않음
- 리뷰, 평점
- 로그인, 서버, 데이터베이스

## 4. 구성 요소

각 파일은 한 가지 일만 하고, 외부에 노출하는 함수로만 소통한다.

| 파일 | 하는 일 | 인터페이스 | 의존 |
|---|---|---|---|
| `config.js` | 카카오 JS 키, 기본 반경, 검색 키워드, 폴백 좌표 | 상수 export | 없음 |
| `geo.js` | 현재 위치 획득, 권한 거부/타임아웃 처리, 거리 텍스트 포맷 | `getCurrentPosition()`, `formatDistance(m)` | 브라우저 Geolocation |
| `places.js` | 카카오 Places 키워드 검색 래퍼 — 반경·거리순·페이지 처리, 중복 제거 | `searchKaraoke({lat, lng, radius})` → `Place[]` | Kakao SDK |
| `map.js` | 지도 생성, 마커 갱신, 인포윈도우, 마커 클릭 이벤트 발행 | `initMap(el, center)`, `renderMarkers(places)`, `focusPlace(id)`, `onMarkerSelect(cb)` | Kakao SDK |
| `list.js` | 결과 카드 렌더, 카드 클릭 이벤트 발행, 빈 상태·오류 상태 렌더 | `renderList(el, places)`, `highlight(id)`, `onCardSelect(cb)` | 없음 (순수 DOM) |
| `state.js` | 기준좌표·반경·결과·선택항목 보관과 전이 (순수 함수) | `createState()`, `setCenter`, `setRadius`, `setResults`, `select` | 없음 |
| `app.js` | 위 모듈 조립, 검색 실행 흐름, 컨트롤 이벤트 연결 | 진입점 | 전부 |

`map.js`와 `list.js`는 서로를 모른다. 둘의 연결은 `app.js`에만 존재하므로 "카드를 누르면 마커가 열린다"는 규칙이 한 곳에서만 정의된다.

`Place` 형태 (카카오 응답에서 필요한 것만 추림):

```
{ id, name, address, roadAddress, phone, lat, lng, distanceM, placeUrl }
```

## 5. 데이터 흐름

```
앱 시작
  → 카카오 JS 키 확인
      ├─ 없음 → 설정 안내 화면 (검색 중단)
      └─ 있음 → SDK 로드
  → 위치 요청 (타임아웃 10초)
      ├─ 성공 → 기준좌표 = 내 위치
      └─ 거부/실패 → 기준좌표 = 폴백(강남역) + "위치를 못 받았어요, 지역을 검색해 주세요" 배너
  → searchKaraoke(기준좌표, 반경)
  → state.setResults()
  → map.renderMarkers() + list.renderList()

사용자 조작
  반경 변경     → state.setRadius → 재검색
  지역 검색     → 주소/키워드 → 좌표 → state.setCenter → 재검색
  내 위치로     → 위치 재요청 → state.setCenter → 재검색
  카드 클릭     → state.select → map.focusPlace
  마커 클릭     → state.select → list.highlight + 스크롤
```

## 6. 오류 처리

| 상황 | 처리 |
|---|---|
| 카카오 키 미설정 | 검색을 시도하지 않고 안내 화면 표시 + README의 발급 절차 안내 |
| 위치 권한 거부 | 폴백 좌표로 진행 + 상단 배너로 지역 검색 유도 |
| 위치 타임아웃 (10초) | 권한 거부와 동일 처리, 메시지만 "위치 확인이 오래 걸려요" |
| 검색 결과 0건 | "이 반경에 코인노래방이 없어요" + [3km로 넓혀보기] 버튼 |
| SDK 로드 실패 / 네트워크 오류 | 오류 메시지 + [다시 시도] 버튼. 빈 화면으로 방치하지 않는다 |
| 지역 검색 결과 없음 | 입력창 아래에 "그런 지역을 못 찾았어요" 인라인 메시지, 기존 결과는 유지 |

로딩 중에는 리스트 영역에 스켈레톤/스피너를 표시해 앱이 멈춘 것처럼 보이지 않게 한다.

## 7. 테스트

브라우저 없이 검증 가능한 순수 로직만 `node:test`로 테스트한다.

- `formatDistance`: 0m, 850m, 999m, 1000m→1.0km, 1250m→1.3km 경계
- `places.js`의 정규화 로직: 카카오 응답 샘플 → `Place[]` 변환, 동일 `id` 중복 제거, `distanceM` 오름차순 정렬
- `state.js`: 반경 변경·기준좌표 변경·결과 교체·선택 시 상태 전이, 결과 교체 시 이전 선택 해제

지도 렌더링, 마커 상호작용, 위치 권한 흐름은 순수 함수로 뽑을 수 없으므로 실제 브라우저 미리보기에서 직접 확인한다.

## 8. 파일 구조

```
coin-karaoke-finder/
  index.html
  styles.css
  src/
    app.js  config.js(gitignored)  config.example.js
    geo.js  places.js  map.js  list.js  state.js
  test/
    geo.test.js  places.test.js  state.test.js
  .claude/launch.json      # 로컬 미리보기 서버 설정
  .gitignore
  README.md                # 카카오 키 발급 절차, 실행 방법
```

## 9. 실행 방법

```
python -m http.server 5173
```

브라우저에서 `http://localhost:5173` 접속. (카카오 개발자 콘솔에 같은 주소를 등록해야 지도가 뜬다.)

테스트: `node --test test/`
