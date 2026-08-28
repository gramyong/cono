// 카카오 지도: SDK 로드, 마커 갱신, 선택 표시.
// list.js 를 알지 못한다. 선택 이벤트만 밖으로 알린다.

let map = null;
let markers = [];
let infoWindow = null;
let meOverlay = null;
let selectHandler = () => {};

/** 카카오 지도 SDK 를 동적으로 붙인다. 실패하면 SDK_LOAD_FAILED 로 reject. */
export function loadSdk(appKey) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(appKey)}&libraries=services&autoload=false`;
    script.onload = () => {
      if (!window.kakao?.maps) {
        reject(new Error('SDK_LOAD_FAILED'));
        return;
      }
      window.kakao.maps.load(resolve);
    };
    script.onerror = () => reject(new Error('SDK_LOAD_FAILED'));
    document.head.appendChild(script);
  });
}

export function initMap(container, center) {
  map = new kakao.maps.Map(container, {
    center: new kakao.maps.LatLng(center.lat, center.lng),
    level: 4,
  });
  infoWindow = new kakao.maps.InfoWindow({ removable: true, zIndex: 10 });
}

export function onMarkerSelect(handler) {
  selectHandler = handler;
}

/** 기준점을 옮기고 "내 위치" 점을 다시 찍는다. */
export function setCenter(center) {
  if (!map) return;
  const position = new kakao.maps.LatLng(center.lat, center.lng);
  map.setCenter(position);

  meOverlay?.setMap(null);
  meOverlay = new kakao.maps.CustomOverlay({
    position,
    content: '<div class="me-dot"></div>',
    zIndex: 5,
  });
  meOverlay.setMap(map);
}

/** 마커를 결과로 교체하고, 결과 전체가 보이도록 지도를 맞춘다. */
export function renderMarkers(places, center) {
  if (!map) return;

  infoWindow?.close();
  markers.forEach((m) => m.setMap(null));
  markers = [];

  for (const place of places) {
    const marker = new kakao.maps.Marker({
      position: new kakao.maps.LatLng(place.lat, place.lng),
      title: place.name,
    });
    marker.setMap(map);
    marker.placeId = place.id;
    kakao.maps.event.addListener(marker, 'click', () => selectHandler(place.id));
    markers.push(marker);
  }

  if (places.length === 0) {
    map.setCenter(new kakao.maps.LatLng(center.lat, center.lng));
    map.setLevel(5);
    return;
  }

  const bounds = new kakao.maps.LatLngBounds();
  bounds.extend(new kakao.maps.LatLng(center.lat, center.lng));
  places.forEach((p) => bounds.extend(new kakao.maps.LatLng(p.lat, p.lng)));
  map.setBounds(bounds, 40, 40, 40, 40);
}

/** 해당 장소로 지도를 옮기고 이름 말풍선을 띄운다. */
export function focusPlace(place) {
  if (!map || !place) return;
  const position = new kakao.maps.LatLng(place.lat, place.lng);
  map.panTo(position);
  infoWindow.setContent(`<div class="map-label">${escapeHtml(place.name)}</div>`);
  infoWindow.setPosition(position);
  infoWindow.open(map);
}

/** 지도 컨테이너 크기가 바뀐 뒤 타일을 다시 계산시킨다. */
export function refreshLayout() {
  map?.relayout();
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}
