// 모듈 조립과 검색 흐름. map 과 list 를 연결하는 유일한 곳.

import {
  KAKAO_JS_KEY, RADIUS_OPTIONS, DEFAULT_RADIUS,
  FALLBACK_CENTER, GEO_TIMEOUT_MS,
} from './config.js';
import { getCurrentPosition, geoErrorMessage } from './geo.js';
import { searchKaraoke, findCenterByQuery } from './places.js';
import * as mapView from './map.js';
import * as listView from './list.js';
import { createState, setCenter, setRadius, setResults, setError, startLoading, select } from './state.js';

const el = {
  setup: document.getElementById('setup'),
  app: document.getElementById('app'),
  map: document.getElementById('map'),
  mapFallback: document.getElementById('mapFallback'),
  list: document.getElementById('list'),
  radiusGroup: document.getElementById('radiusGroup'),
  banner: document.getElementById('banner'),
  regionForm: document.getElementById('regionForm'),
  regionInput: document.getElementById('regionInput'),
  regionError: document.getElementById('regionError'),
  myLocationBtn: document.getElementById('myLocationBtn'),
  resultCount: document.getElementById('resultCount'),
  centerLabel: document.getElementById('centerLabel'),
};

let state = createState({ center: FALLBACK_CENTER, radius: DEFAULT_RADIUS });

main();

async function main() {
  if (!KAKAO_JS_KEY) {
    el.setup.hidden = false;
    return;
  }

  el.app.hidden = false;
  renderRadiusButtons();
  listView.bindList(el.list);
  listView.onCardSelect(selectPlace);
  listView.onRetry(runSearch);
  listView.onWiden(() => changeRadius(3000));
  mapView.onMarkerSelect(selectPlace);
  el.regionForm.addEventListener('submit', onRegionSubmit);
  el.myLocationBtn.addEventListener('click', useMyLocation);

  listView.renderLoading(el.list);

  try {
    await mapView.loadSdk(KAKAO_JS_KEY);
  } catch {
    // 이 단계에서 가장 흔한 원인은 카카오 콘솔에 현재 주소가 등록되지 않은 것(401)이다.
    showMapFallback(`지도를 불러오지 못했어요.<br>카카오 콘솔의 <b>플랫폼 → Web 사이트 도메인</b>에 <code>${location.origin}</code> 이 등록돼 있는지 확인해 주세요.`);
    listView.renderError(el.list, '지도 API를 불러오지 못해 검색할 수 없어요.');
    return;
  }

  mapView.initMap(el.map, state.center);
  window.addEventListener('resize', mapView.refreshLayout);

  await locateThenSearch();
}

async function locateThenSearch() {
  try {
    const here = await getCurrentPosition(GEO_TIMEOUT_MS);
    state = setCenter(state, here);
    hideBanner();
  } catch (err) {
    state = setCenter(state, FALLBACK_CENTER);
    showBanner(geoErrorMessage(err.code));
  }
  await runSearch();
}

async function runSearch() {
  state = startLoading(state);
  render();
  mapView.setCenter(state.center);

  try {
    const places = await searchKaraoke({ ...state.center, radius: state.radius });
    state = setResults(state, places);
  } catch {
    state = setError(state, '검색에 실패했어요. 잠시 후 다시 시도해 주세요.');
  }
  render();
}

function selectPlace(placeId) {
  const next = select(state, placeId);
  if (next === state) return;
  state = next;
  listView.highlight(el.list, placeId);
  mapView.focusPlace(state.places.find((p) => p.id === placeId));
}

function changeRadius(meters) {
  if (state.radius === meters) return;
  state = setRadius(state, meters);
  renderRadiusButtons();
  runSearch();
}

async function useMyLocation() {
  hideRegionError();
  el.regionInput.value = '';
  await locateThenSearch();
}

async function onRegionSubmit(event) {
  event.preventDefault();
  hideRegionError();
  const query = el.regionInput.value;
  if (!query.trim()) return;

  state = startLoading(state);
  render();

  let center;
  try {
    center = await findCenterByQuery(query);
  } catch {
    center = null;
  }

  if (!center) {
    showRegionError('그런 지역을 못 찾았어요. 다르게 입력해 보세요.');
    state = setResults(state, state.places); // 이전 결과 유지
    render();
    return;
  }

  hideBanner();
  state = setCenter(state, center);
  await runSearch();
}

// ---------- 렌더링 ----------

function render() {
  el.centerLabel.textContent = `${state.center.label} 기준`;

  if (state.status === 'loading') {
    el.resultCount.textContent = '찾는 중…';
    listView.renderLoading(el.list);
    return;
  }

  if (state.status === 'error') {
    el.resultCount.textContent = '오류';
    listView.renderError(el.list, state.error);
    return;
  }

  el.resultCount.textContent = `${state.places.length}곳`;

  if (state.places.length === 0) {
    listView.renderEmpty(el.list, { canWiden: state.radius < 3000 });
  } else {
    listView.renderList(el.list, state.places);
  }

  mapView.renderMarkers(state.places, state.center);
}

function renderRadiusButtons() {
  el.radiusGroup.innerHTML = RADIUS_OPTIONS.map(
    (opt) => `<button type="button" data-meters="${opt.meters}" aria-pressed="${opt.meters === state.radius}">${opt.label}</button>`,
  ).join('');

  for (const button of el.radiusGroup.querySelectorAll('button')) {
    button.addEventListener('click', () => changeRadius(Number(button.dataset.meters)));
  }
}

function showBanner(message) {
  el.banner.textContent = message;
  el.banner.hidden = false;
}

function hideBanner() {
  el.banner.hidden = true;
}

function showRegionError(message) {
  el.regionError.textContent = message;
  el.regionError.hidden = false;
}

function hideRegionError() {
  el.regionError.hidden = true;
}

function showMapFallback(message) {
  el.mapFallback.innerHTML = `${message}<br><button type="button" onclick="location.reload()">다시 시도</button>`;
  el.mapFallback.hidden = false;
}
