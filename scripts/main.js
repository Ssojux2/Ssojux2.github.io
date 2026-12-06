/**
 * 페이지 진입점 — 데이터를 각 렌더 모듈에 연결하고 필터 이벤트를 바인딩한다.
 *
 * import 주소의 ?v= 값은 index.html 의 main.js · CSS 버전과 같이 올린다.
 * 배포 직후 브라우저가 예전 모듈과 새 모듈을 섞어 불러오면 export 불일치로 스크립트 전체가 멈추기 때문이다.
 * (테마 전환은 이 모듈과 무관하게 동작하도록 index.html 의 인라인 스크립트에 있다.)
 */

import { LINKS, PROFILE, YOUTUBE, WORK_EXPERIENCE, EDUCATION, ACHIEVEMENTS } from './data/profile.js?v=20261206e';
import {
  CATEGORIES,
  LECTURES,
  FEATURED_LOGOS,
  LEARNER_COUNT_LABEL,
  SESSION_COUNT_LABEL,
} from './data/lectures.js?v=20261206e';
import { ADDITIONAL_SERVICES, PRODUCTS } from './data/products.js?v=20261206e';
import { ALL_CATEGORY, applyFilters, countByCategory, summarize } from './filters.js?v=20261206e';
import {
  renderCategoryChips,
  renderFilterStatus,
  renderLectureCards,
  renderLogoStrip,
  renderStats,
  updateChipState,
} from './render/lectures.js?v=20261206e';
import { renderAdditionalServices, renderProducts } from './render/products.js?v=20261206e';
import {
  renderAchievements,
  renderEducationTimeline,
  renderProfileFacts,
  renderResearchTags,
  renderWorkTimeline,
} from './render/about.js?v=20261206e';
import {
  renderFooterLinks,
  renderFormFallback,
  renderYoutubeCard,
} from './render/contact.js?v=20261206e';

const SEARCH_DEBOUNCE_MS = 120;

const byId = (id) => document.getElementById(id);

/** 현재 필터 상태. 갱신할 때는 항상 새 객체로 교체한다. */
let filterState = Object.freeze({ category: ALL_CATEGORY, query: '' });

function renderFilteredLectures(elements) {
  const visible = applyFilters(LECTURES, filterState);

  renderLectureCards(elements.lectureGrid, visible, CATEGORIES);
  renderFilterStatus(elements.filterStatus, {
    shown: visible.length,
    total: LECTURES.length,
    category: filterState.category,
    query: filterState.query,
    categories: CATEGORIES,
  });
  updateChipState(elements.categoryChips, filterState.category);
}

function setFilterState(elements, patch) {
  filterState = Object.freeze({ ...filterState, ...patch });
  renderFilteredLectures(elements);
}

function bindFilterEvents(elements) {
  elements.categoryChips.addEventListener('click', (event) => {
    const chip = event.target.closest('.chip');
    if (chip) {
      setFilterState(elements, { category: chip.dataset.category });
    }
  });

  let searchTimer;
  elements.search.addEventListener('input', (event) => {
    const { value } = event.target;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => setFilterState(elements, { query: value }), SEARCH_DEBOUNCE_MS);
  });

  // 제공 강의 카드의 "관련 이력 보기" — 필터를 맞춘 뒤 앵커 이동은 기본 동작에 맡긴다.
  elements.productGrid.addEventListener('click', (event) => {
    const link = event.target.closest('[data-category-link]');
    if (link) {
      setFilterState(elements, { category: link.dataset.categoryLink, query: '' });
      elements.search.value = '';
    }
  });
}

/** ?category=llm 형태의 공유 링크를 지원한다. */
function initialCategoryFromUrl() {
  const requested = new URLSearchParams(window.location.search).get('category');
  const isKnown = CATEGORIES.some((category) => category.id === requested);
  return isKnown ? requested : ALL_CATEGORY;
}

/** 구글 폼 본문(640px) + 좌우 여백. 이 폭으로 그린 iframe 을 섹션 폭에 맞춰 확대한다. */
const FORM_BASE_WIDTH = 680;

/** 강의 의뢰 폼을 섹션 가로 폭에 맞춰 동적으로 확대한다. */
function bindFormFit() {
  const frame = byId('request-form-frame');
  if (!frame || typeof ResizeObserver === 'undefined') {
    return;
  }

  frame.style.setProperty('--form-base-width', `${FORM_BASE_WIDTH}px`);

  const fit = (width) => {
    const scaled = width > FORM_BASE_WIDTH;
    frame.dataset.fit = scaled ? 'scaled' : 'fluid';
    frame.style.setProperty('--form-scale', scaled ? String(width / FORM_BASE_WIDTH) : '1');
  };

  new ResizeObserver(([entry]) => fit(entry.contentRect.width)).observe(frame);
  fit(frame.clientWidth);
}

function init() {
  const elements = {
    lectureGrid: byId('lecture-grid'),
    filterStatus: byId('filter-status'),
    categoryChips: byId('category-chips'),
    search: byId('lecture-search'),
    productGrid: byId('product-grid'),
  };

  const summary = summarize(LECTURES);

  renderStats(byId('hero-stats'), summary, SESSION_COUNT_LABEL, LEARNER_COUNT_LABEL);
  renderLogoStrip(byId('logo-strip'), FEATURED_LOGOS);
  renderProducts(elements.productGrid, PRODUCTS, LECTURES);
  renderAdditionalServices(byId('product-aside'), ADDITIONAL_SERVICES);

  renderCategoryChips(
    elements.categoryChips,
    CATEGORIES,
    countByCategory(LECTURES),
    initialCategoryFromUrl(),
    LECTURES.length,
  );

  renderWorkTimeline(byId('work-timeline'), WORK_EXPERIENCE);
  renderEducationTimeline(byId('education-timeline'), EDUCATION);
  renderAchievements(byId('achievement-list'), ACHIEVEMENTS);
  renderResearchTags(byId('research-tags'), PROFILE.researchInterests);
  renderProfileFacts(byId('profile-facts'), PROFILE);

  renderYoutubeCard(byId('youtube-card'), YOUTUBE, LINKS);
  renderFormFallback(byId('form-fallback'), LINKS);
  renderFooterLinks(byId('footer-links'), LINKS);

  setFilterState(elements, { category: initialCategoryFromUrl() });
  bindFilterEvents(elements);
  bindFormFit();
}

init();
