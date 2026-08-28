# 🎤 내 주변 코인노래방

내 위치를 기준으로 주변 코인노래방을 거리순으로 찾아주는 모바일 웹앱.
카카오맵 JavaScript SDK를 써서 지도·장소 검색을 모두 브라우저에서 처리하며, 서버가 필요 없다.

## 준비: 카카오 JavaScript 키 (무료, 5분)

1. [카카오 개발자 콘솔](https://developers.kakao.com/console/app)에서 애플리케이션을 하나 만든다.
2. **앱 키 → JavaScript 키**를 복사한다.
3. **플랫폼 → Web → 사이트 도메인**에 `http://localhost:5173` 을 등록한다. (이걸 빼먹으면 지도가 회색으로만 나온다)
4. `src/config.example.js` 를 `src/config.js` 로 복사하고 `KAKAO_JS_KEY` 에 붙여넣는다.

카카오 로그인 활성화는 필요 없다. 지도 API는 키와 도메인 등록만으로 동작한다.

`src/config.js` 는 `.gitignore` 에 있어서 키가 저장소에 올라가지 않는다.

## 실행

```bash
python -m http.server 5173
```

브라우저에서 `http://localhost:5173` 을 연다. 반드시 `localhost` 로 접속해야 한다 —
`file://` 로 열면 카카오 SDK가 도메인을 확인할 수 없어 거부한다.

폰에서 보려면 PC와 같은 와이파이에 접속한 뒤 PC의 내부 IP(`http://192.168.x.x:5173`)로 접속하고,
그 주소도 카카오 콘솔의 사이트 도메인에 추가한다. (단, 브라우저는 `https` 가 아닌 주소에서
위치 권한을 막을 수 있다. 그럴 때는 상단 지역 검색으로 기준점을 잡으면 된다.)

## 테스트

```bash
node --test
```

브라우저 없이 검증 가능한 순수 로직만 테스트한다 — 거리 표기, 카카오 응답 정규화·중복제거·정렬,
상태 전이. 지도 렌더링과 위치 권한 흐름은 실제 브라우저에서 확인한다.

## 기능

- 내 위치(GPS) 기준 코인노래방 검색, 거리순 리스트
- 지도 마커 ↔ 리스트 카드 양방향 하이라이트
- 검색 반경 500m / 1km / 2km / 3km
- 지역 이름으로 기준점 이동 (예: `강남역`, `홍대입구역`) — GPS를 못 쓸 때의 대안
- 전화 걸기(`tel:`), 카카오맵 길찾기, 장소 상세 링크

가격·영업시간·평점은 카카오 Places API가 제공하지 않아서 표시하지 않는다.

## 구조

```
index.html          화면 골격 (지도 42vh + 리스트)
styles.css          모바일 우선 스타일
src/
  config.js         카카오 키, 반경 옵션, 폴백 좌표  (gitignored)
  config.example.js 위 파일의 템플릿
  geo.js            현재 위치 획득, 거리 표기
  places.js         카카오 Places 검색 래퍼 + 응답 정규화(순수)
  state.js          기준좌표·반경·결과·선택 상태 전이(순수)
  map.js            SDK 로드, 지도·마커·인포윈도우
  list.js           결과 카드 렌더링(순수 DOM)
  app.js            위 모듈 조립과 검색 흐름
test/               node:test 단위 테스트
docs/superpowers/specs/  설계 문서
```

`map.js` 와 `list.js` 는 서로를 모른다. 둘의 연결은 `app.js` 에만 있다.
