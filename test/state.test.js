import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createState, setCenter, setRadius, setResults, setError, startLoading, select,
} from '../src/state.js';

const CENTER = { lat: 37.5, lng: 127.0, label: '강남역' };
const PLACES = [
  { id: 'a', name: '가', lat: 37.5, lng: 127.0, distanceM: 100 },
  { id: 'b', name: '나', lat: 37.6, lng: 127.1, distanceM: 300 },
];

const base = () => createState({ center: CENTER, radius: 1000 });

test('초기 상태는 로딩이고 결과가 비어 있다', () => {
  const state = base();
  assert.equal(state.status, 'loading');
  assert.deepEqual(state.places, []);
  assert.equal(state.selectedId, null);
});

test('기준좌표와 반경을 바꿔도 원본은 그대로다', () => {
  const state = base();
  const moved = setRadius(setCenter(state, { lat: 35, lng: 129, label: '부산' }), 3000);

  assert.equal(moved.center.label, '부산');
  assert.equal(moved.radius, 3000);
  assert.equal(state.center.label, '강남역');
  assert.equal(state.radius, 1000);
});

test('결과를 넣으면 ready 가 된다', () => {
  const state = setResults(base(), PLACES);
  assert.equal(state.status, 'ready');
  assert.equal(state.places.length, 2);
  assert.equal(state.error, null);
});

test('결과가 교체되면 이전 선택이 해제된다', () => {
  const selected = select(setResults(base(), PLACES), 'b');
  assert.equal(selected.selectedId, 'b');

  const replaced = setResults(selected, [PLACES[0]]);
  assert.equal(replaced.selectedId, null);
});

test('목록에 없는 id 는 선택되지 않고 같은 상태를 돌려준다', () => {
  const state = setResults(base(), PLACES);
  assert.equal(select(state, 'zzz'), state);
});

test('오류 상태는 메시지를 담고, 다시 로딩하면 지워진다', () => {
  const failed = setError(base(), '검색 실패');
  assert.equal(failed.status, 'error');
  assert.equal(failed.error, '검색 실패');

  const retrying = startLoading(failed);
  assert.equal(retrying.status, 'loading');
  assert.equal(retrying.error, null);
});
