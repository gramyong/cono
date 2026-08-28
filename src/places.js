// 카카오 Places 키워드 검색 래퍼.
// 정규화/중복제거/정렬은 SDK 없이 테스트할 수 있도록 순수 함수로 분리했다.

import { SEARCH_KEYWORD, MAX_PAGES } from './config.js';

/**
 * 카카오 응답 항목을 앱에서 쓰는 Place 형태로 바꾸고,
 * 같은 id 를 제거한 뒤 거리 오름차순으로 정렬한다.
 */
export function normalizePlaces(rawItems) {
  const byId = new Map();

  for (const item of rawItems ?? []) {
    if (!item || !item.id || byId.has(item.id)) continue;
    byId.set(item.id, {
      id: String(item.id),
      name: item.place_name ?? '이름 없음',
      address: item.address_name ?? '',
      roadAddress: item.road_address_name || item.address_name || '',
      phone: item.phone || '',
      lat: Number(item.y),
      lng: Number(item.x),
      distanceM: item.distance === '' || item.distance == null ? null : Number(item.distance),
      placeUrl: item.place_url ?? '',
    });
  }

  return [...byId.values()].sort((a, b) => {
    if (a.distanceM == null) return 1;
    if (b.distanceM == null) return -1;
    return a.distanceM - b.distanceM;
  });
}

/**
 * 기준좌표 주변의 코인노래방을 거리순으로 가져온다.
 * MAX_PAGES 만큼 페이지를 이어 받아 합친다.
 */
export async function searchKaraoke({ lat, lng, radius }) {
  const places = new kakao.maps.services.Places();
  const location = new kakao.maps.LatLng(lat, lng);
  const collected = [];

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const { items, isLast } = await searchPage(places, { location, radius, page });
    collected.push(...items);
    if (isLast || items.length === 0) break;
  }

  return normalizePlaces(collected);
}

/** 기준점 이동용. 주소로 먼저 찾고, 없으면 장소 이름으로 찾는다. */
export async function findCenterByQuery(query) {
  const term = query.trim();
  if (!term) return null;

  const byAddress = await geocode(term);
  if (byAddress) return byAddress;

  return await firstPlace(term);
}

function searchPage(places, { location, radius, page }) {
  return new Promise((resolve, reject) => {
    places.keywordSearch(
      SEARCH_KEYWORD,
      (data, status, pagination) => {
        if (status === kakao.maps.services.Status.OK) {
          resolve({ items: data, isLast: !pagination || pagination.current >= pagination.last });
          return;
        }
        if (status === kakao.maps.services.Status.ZERO_RESULT) {
          resolve({ items: [], isLast: true });
          return;
        }
        reject(new Error('SEARCH_FAILED'));
      },
      { location, radius, page, size: 15, sort: kakao.maps.services.SortBy.DISTANCE },
    );
  });
}

function geocode(term) {
  return new Promise((resolve) => {
    new kakao.maps.services.Geocoder().addressSearch(term, (data, status) => {
      if (status === kakao.maps.services.Status.OK && data.length > 0) {
        resolve({ lat: Number(data[0].y), lng: Number(data[0].x), label: data[0].address_name });
        return;
      }
      resolve(null);
    });
  });
}

function firstPlace(term) {
  return new Promise((resolve) => {
    new kakao.maps.services.Places().keywordSearch(term, (data, status) => {
      if (status === kakao.maps.services.Status.OK && data.length > 0) {
        resolve({ lat: Number(data[0].y), lng: Number(data[0].x), label: data[0].place_name });
        return;
      }
      resolve(null);
    }, { size: 1 });
  });
}
