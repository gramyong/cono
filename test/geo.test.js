import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDistance, geoErrorMessage } from '../src/geo.js';

test('1km 미만은 미터로 표시한다', () => {
  assert.equal(formatDistance(0), '0m');
  assert.equal(formatDistance(850), '850m');
  assert.equal(formatDistance(999), '999m');
});

test('1km 이상은 소수점 한 자리 km로 표시한다', () => {
  assert.equal(formatDistance(1000), '1.0km');
  assert.equal(formatDistance(1250), '1.3km');
  assert.equal(formatDistance(2960), '3.0km');
});

test('거리를 모르면 미상으로 표시한다', () => {
  assert.equal(formatDistance(null), '거리 미상');
  assert.equal(formatDistance(undefined), '거리 미상');
  assert.equal(formatDistance(-5), '거리 미상');
});

test('위치 실패 사유마다 다른 안내를 준다', () => {
  assert.match(geoErrorMessage('DENIED'), /권한/);
  assert.match(geoErrorMessage('TIMEOUT'), /오래/);
  assert.match(geoErrorMessage('UNAVAILABLE'), /가져오지 못했/);
});
