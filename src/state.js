// 앱 상태와 전이. 전부 순수 함수이며 새 객체를 돌려준다.

/** @typedef {{lat:number, lng:number, label:string}} Center */

export function createState({ center, radius }) {
  return {
    center,
    radius,
    places: [],
    selectedId: null,
    status: 'loading', // 'loading' | 'ready' | 'error'
    error: null,
  };
}

export function setCenter(state, center) {
  return { ...state, center };
}

export function setRadius(state, radius) {
  return { ...state, radius };
}

export function startLoading(state) {
  return { ...state, status: 'loading', error: null };
}

/** 결과가 바뀌면 이전 선택은 의미가 없으므로 해제한다. */
export function setResults(state, places) {
  return { ...state, places, selectedId: null, status: 'ready', error: null };
}

export function setError(state, error) {
  return { ...state, status: 'error', error };
}

/** 목록에 없는 id 는 무시한다. */
export function select(state, id) {
  if (!state.places.some((p) => p.id === id)) return state;
  return { ...state, selectedId: id };
}
