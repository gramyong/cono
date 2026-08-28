import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizePlaces } from '../src/places.js';

// 카카오 keywordSearch 응답 항목 형태를 그대로 흉내낸 샘플
const raw = (over = {}) => ({
  id: '1',
  place_name: '코인노래방 강남점',
  address_name: '서울 강남구 역삼동 1',
  road_address_name: '서울 강남구 테헤란로 1',
  phone: '02-123-4567',
  x: '127.027621',
  y: '37.497942',
  distance: '350',
  place_url: 'http://place.map.kakao.com/1',
  ...over,
});

test('카카오 응답을 Place 형태로 바꾼다', () => {
  const [place] = normalizePlaces([raw()]);

  assert.deepEqual(place, {
    id: '1',
    name: '코인노래방 강남점',
    address: '서울 강남구 역삼동 1',
    roadAddress: '서울 강남구 테헤란로 1',
    phone: '02-123-4567',
    lat: 37.497942,
    lng: 127.027621,
    distanceM: 350,
    placeUrl: 'http://place.map.kakao.com/1',
  });
});

test('같은 id 는 한 번만 남긴다', () => {
  const result = normalizePlaces([raw({ id: '7' }), raw({ id: '7' }), raw({ id: '8', distance: '900' })]);
  assert.deepEqual(result.map((p) => p.id), ['7', '8']);
});

test('거리 오름차순으로 정렬한다', () => {
  const result = normalizePlaces([
    raw({ id: 'a', distance: '1200' }),
    raw({ id: 'b', distance: '80' }),
    raw({ id: 'c', distance: '640' }),
  ]);
  assert.deepEqual(result.map((p) => p.id), ['b', 'c', 'a']);
});

test('거리를 모르는 항목은 뒤로 보낸다', () => {
  const result = normalizePlaces([
    raw({ id: 'x', distance: '' }),
    raw({ id: 'y', distance: '500' }),
  ]);
  assert.deepEqual(result.map((p) => p.id), ['y', 'x']);
  assert.equal(result[1].distanceM, null);
});

test('도로명 주소가 없으면 지번 주소로 채운다', () => {
  const [place] = normalizePlaces([raw({ road_address_name: '' })]);
  assert.equal(place.roadAddress, '서울 강남구 역삼동 1');
});

test('빈 응답과 id 없는 항목을 견딘다', () => {
  assert.deepEqual(normalizePlaces([]), []);
  assert.deepEqual(normalizePlaces(undefined), []);
  assert.deepEqual(normalizePlaces([null, { place_name: 'id 없음' }]), []);
});
