/** 유튜브 카드 · 강의 의뢰 폼 안내 · 푸터 링크 렌더 */

import { el, externalLink } from './dom.js';

export function renderYoutubeCard(container, youtube, links) {
  container.replaceChildren(
    el('div', {}, [
      el('h3', { class: 'youtube-card__title', text: youtube.name }),
      el('p', { class: 'youtube-card__desc', text: youtube.description }),
      el(
        'ul',
        { class: 'tag-list youtube-card__tags' },
        youtube.topics.map((topic) => el('li', {}, [el('span', { class: 'tag', text: topic })])),
      ),
    ]),
    el('div', {}, [
      el('a', { class: 'button button--primary', ...externalLink(links.youtubeSubscribe) }, [
        '유튜브 채널 보기',
      ]),
    ]),
  );
}

export function renderFormFallback(container, links) {
  container.replaceChildren(
    '양식이 보이지 않으면 ',
    el('a', externalLink(links.lectureForm), ['새 창에서 강의 의뢰서 열기']),
    ' 를 눌러주세요.',
  );
}

export function renderFooterLinks(container, links) {
  const items = [
    { label: '강의 의뢰서', href: links.lectureForm },
    { label: '유튜브 — 찹쓰', href: links.youtube },
    { label: '링크트리', href: links.linktree },
    { label: '인스타그램', href: links.instagram },
  ];

  container.replaceChildren(
    ...items.map((item) => el('a', externalLink(item.href), [item.label])),
    el('a', { href: `mailto:${links.email}` }, [links.email]),
  );
}
