// 결과 리스트 렌더링. 순수 DOM 조작만 하고 지도를 알지 못한다.

import { formatDistance } from './geo.js';

let selectHandler = () => {};
let retryHandler = () => {};
let widenHandler = () => {};

export function onCardSelect(handler) {
  selectHandler = handler;
}

export function onRetry(handler) {
  retryHandler = handler;
}

export function onWiden(handler) {
  widenHandler = handler;
}

/** 리스트 컨테이너에 이벤트 위임을 한 번만 걸어둔다. */
export function bindList(listEl) {
  listEl.addEventListener('click', (event) => {
    if (event.target.closest('a')) return; // 전화·길찾기 링크는 그대로 통과

    if (event.target.closest('[data-action="retry"]')) {
      retryHandler();
      return;
    }
    if (event.target.closest('[data-action="widen"]')) {
      widenHandler();
      return;
    }

    const card = event.target.closest('[data-place-id]');
    if (card) selectHandler(card.dataset.placeId);
  });
}

export function renderLoading(listEl) {
  listEl.innerHTML = '<li class="skeleton"></li><li class="skeleton"></li><li class="skeleton"></li>';
}

export function renderError(listEl, message) {
  listEl.innerHTML = `
    <li class="state">
      ${escapeHtml(message)}
      <br><button type="button" data-action="retry">다시 시도</button>
    </li>`;
}

export function renderEmpty(listEl, { canWiden }) {
  listEl.innerHTML = `
    <li class="state">
      이 반경에는 코인노래방이 없어요.
      ${canWiden ? '<br><button type="button" data-action="widen">3km로 넓혀보기</button>' : ''}
    </li>`;
}

export function renderList(listEl, places) {
  listEl.innerHTML = places.map(cardHtml).join('');
}

/** 선택된 카드를 표시하고 보이도록 스크롤한다. */
export function highlight(listEl, placeId) {
  for (const card of listEl.querySelectorAll('[data-place-id]')) {
    const isSelected = card.dataset.placeId === placeId;
    card.setAttribute('aria-current', String(isSelected));
    if (isSelected) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}

function cardHtml(place) {
  const directions = `https://map.kakao.com/link/to/${encodeURIComponent(place.name)},${place.lat},${place.lng}`;
  const phoneAction = place.phone
    ? `<a href="tel:${escapeAttr(place.phone)}">전화</a>`
    : '';

  return `
    <li class="card" data-place-id="${escapeAttr(place.id)}" aria-current="false">
      <div class="card-top">
        <span class="card-name">${escapeHtml(place.name)}</span>
        <span class="card-distance">${escapeHtml(formatDistance(place.distanceM))}</span>
      </div>
      <p class="card-address">${escapeHtml(place.roadAddress || place.address)}</p>
      <div class="card-actions">
        <a class="primary" href="${escapeAttr(directions)}" target="_blank" rel="noreferrer">길찾기</a>
        ${phoneAction}
        ${place.placeUrl ? `<a href="${escapeAttr(place.placeUrl)}" target="_blank" rel="noreferrer">상세</a>` : ''}
      </div>
    </li>`;
}

function escapeHtml(text) {
  return String(text ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

const escapeAttr = escapeHtml;
