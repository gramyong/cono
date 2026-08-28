// 현재 위치 획득과 거리 표기.

/**
 * 미터를 사람이 읽는 거리 문자열로 바꾼다.
 * 1km 미만은 미터, 그 이상은 소수점 한 자리 km.
 */
export function formatDistance(meters) {
  if (meters == null || meters === '') return '거리 미상'; // Number(null)은 0이라 먼저 걸러낸다
  const m = Number(meters);
  if (!Number.isFinite(m) || m < 0) return '거리 미상';
  if (m < 1000) return `${Math.round(m)}m`;
  return `${(m / 1000).toFixed(1)}km`;
}

/** 위치 실패 사유별 안내 문구. */
export function geoErrorMessage(code) {
  if (code === 'TIMEOUT') return '위치 확인이 오래 걸려요. 기준을 강남역으로 잡았습니다 — 지역을 검색해 보세요.';
  if (code === 'DENIED') return '위치 권한이 꺼져 있어요. 기준을 강남역으로 잡았습니다 — 지역을 검색해 보세요.';
  return '위치를 가져오지 못했어요. 기준을 강남역으로 잡았습니다 — 지역을 검색해 보세요.';
}

/**
 * 브라우저 위치를 한 번 가져온다.
 * 실패하면 code('DENIED' | 'TIMEOUT' | 'UNAVAILABLE')를 가진 Error 로 reject 한다.
 */
export function getCurrentPosition(timeoutMs) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(withCode(new Error('geolocation unsupported'), 'UNAVAILABLE'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, label: '내 위치' }),
      (err) => reject(withCode(new Error(err.message || 'geolocation failed'), toCode(err))),
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 60000 },
    );
  });
}

function toCode(err) {
  if (err.code === 1) return 'DENIED';
  if (err.code === 3) return 'TIMEOUT';
  return 'UNAVAILABLE';
}

function withCode(err, code) {
  err.code = code;
  return err;
}
