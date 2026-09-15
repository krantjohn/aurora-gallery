
function toggleSearchClearBtn(val) {
  const clearBtn = document.getElementById('btn-clear-search');
  if (clearBtn) {
    clearBtn.classList.toggle('hidden', !val || val.length === 0);
  }
}

function clearSearchInput() {
  const input = document.getElementById('search-input');
  if (input) {
    input.value = '';
    input.focus();
  }
  toggleSearchClearBtn('');
}

function quickFillSearch(charName) {
  const input = document.getElementById('search-input');
  if (input) {
    input.value = charName;
    toggleSearchClearBtn(charName);
    input.focus();
  }
  startSearch();
}

// ==========================================
// AURORA CUSTOM GLASS DROPDOWN & LIMITS SYSTEM
// ==========================================

function toggleCustomDropdown(id) {
  const menu = document.getElementById(`menu-${id}`);
  const arrow = document.getElementById(`arrow-${id}`);
  if (!menu) return;

  const isHidden = menu.classList.contains('hidden');
  closeAllCustomDropdowns();

  if (isHidden) {
    menu.classList.remove('hidden');
    if (arrow) arrow.style.transform = 'rotate(180deg)';
  }
}

function closeAllCustomDropdowns() {
  document.querySelectorAll('.custom-dropdown-popover').forEach(m => {
    m.classList.add('hidden');
  });
  document.querySelectorAll('[id^="arrow-"]').forEach(a => {
    a.style.transform = '';
  });
}

// Global click-outside listener for dropdowns
document.addEventListener('click', (e) => {
  if (!e.target.closest('.custom-dropdown-container')) {
    closeAllCustomDropdowns();
  }
});

function selectCustomDropdownOption(id, val, label) {
  closeAllCustomDropdowns();
  if (id === 'search-limit') {
    onSearchLimitChange(val);
  } else if (id === 'top-batch-limit') {
    onBatchLimitChange(val, 'top');
  } else if (id === 'next-batch-limit') {
    onBatchLimitChange(val, 'bottom');
  }
}

function updateDropdownActiveItem(id, val) {
  const menu = document.getElementById(`menu-${id}`);
  if (!menu) return;
  menu.querySelectorAll('.custom-dropdown-opt').forEach(opt => {
    const isMatch = opt.getAttribute('data-val') === String(val);
    const checkIcon = opt.querySelector('[data-lucide="check"]');
    if (isMatch) {
      opt.classList.add('active', 'bg-sky-50', 'text-sky-700', 'font-bold');
      opt.classList.remove('text-slate-700', 'font-semibold');
      if (checkIcon) checkIcon.classList.remove('hidden');
    } else {
      opt.classList.remove('active', 'bg-sky-50', 'text-sky-700', 'font-bold');
      opt.classList.add('text-slate-700', 'font-semibold');
      if (checkIcon) checkIcon.classList.add('hidden');
    }
  });
}

function onSearchLimitChange(val) {
  const customWrap = document.getElementById('search-custom-limit-wrap');
  const searchInput = document.getElementById('search-limit');
  if (searchInput) searchInput.value = val;

  const labelMap = {
    '10': '10 张',
    '20': '20 张',
    '30': '30 张',
    '50': '50 张',
    '100': '100 张',
    'custom': '自定义...'
  };
  const labelEl = document.getElementById('label-search-limit');
  if (labelEl) labelEl.innerText = labelMap[val] || (val + ' 张');
  updateDropdownActiveItem('search-limit', val);

  if (val === 'custom') {
    if (customWrap) {
      customWrap.classList.remove('hidden');
      customWrap.classList.add('flex');
    }
    const customInput = document.getElementById('search-custom-limit');
    if (customInput) customInput.focus();
  } else {
    if (customWrap) {
      customWrap.classList.add('hidden');
      customWrap.classList.remove('flex');
    }
    const num = parseInt(val, 10) || 50;
    localStorage.setItem('aurora_crawl_limit', num);
  }
}

function getActiveSearchLimit() {
  const limitInput = document.getElementById('search-limit');
  if (!limitInput) return 50;
  if (limitInput.value === 'custom') {
    const customInput = document.getElementById('search-custom-limit');
    const num = customInput ? parseInt(customInput.value, 10) : 20;
    return Math.max(1, Math.min(300, num || 20));
  }
  return Math.max(1, Math.min(300, parseInt(limitInput.value, 10) || 50));
}

function onBatchLimitChange(val, source) {
  const topInput = document.getElementById('top-batch-limit');
  const bottomInput = document.getElementById('next-batch-limit');
  const topWrap = document.getElementById('top-custom-limit-wrap');
  const bottomWrap = document.getElementById('bottom-custom-limit-wrap');
  const topCustomInput = document.getElementById('top-custom-limit');
  const bottomCustomInput = document.getElementById('bottom-custom-limit');

  if (topInput) topInput.value = val;
  if (bottomInput) bottomInput.value = val;

  const labelMap = {
    '10': '10 张',
    '20': '20 张',
    '30': '30 张',
    '50': '50 张',
    '100': '100 张',
    'custom': '自定义...'
  };
  const labelText = labelMap[val] || (val + ' 张');
  const topLabel = document.getElementById('label-top-batch-limit');
  const bottomLabel = document.getElementById('label-next-batch-limit');
  if (topLabel) topLabel.innerText = labelText;
  if (bottomLabel) bottomLabel.innerText = labelText;

  updateDropdownActiveItem('top-batch-limit', val);
  updateDropdownActiveItem('next-batch-limit', val);

  if (val === 'custom') {
    if (topWrap) { topWrap.classList.remove('hidden'); topWrap.classList.add('flex'); }
    if (bottomWrap) { bottomWrap.classList.remove('hidden'); bottomWrap.classList.add('flex'); }
    const activeInput = source === 'top' ? topCustomInput : bottomCustomInput;
    if (activeInput) activeInput.focus();
  } else {
    if (topWrap) { topWrap.classList.add('hidden'); topWrap.classList.remove('flex'); }
    if (bottomWrap) { bottomWrap.classList.add('hidden'); bottomWrap.classList.remove('flex'); }
    const num = parseInt(val, 10) || 50;
    localStorage.setItem('aurora_crawl_limit', num);
    updateBatchButtonsText(num);
  }
  updateFabDisplay();
}

function syncCustomBatchLimit(val, source) {
  const topInput = document.getElementById('top-custom-limit');
  const bottomInput = document.getElementById('bottom-custom-limit');
  if (source === 'top' && bottomInput) bottomInput.value = val;
  if (source === 'bottom' && topInput) topInput.value = val;
  const num = Math.max(1, Math.min(300, parseInt(val, 10) || 20));
  localStorage.setItem('aurora_crawl_limit', num);
  updateBatchButtonsText(num);
  updateFabDisplay();
}

// Settings Segmented Controls Handlers
function setPhashThresholdOption(val) {
  const hiddenInput = document.getElementById('setting-phash-threshold');
  if (hiddenInput) hiddenInput.value = val;

  const badgeMap = {
    '4': '严格 (≤4)',
    '5': '标准 (≤5)',
    '6': '宽松 (≤6)'
  };
  const badge = document.getElementById('phash-selected-badge');
  if (badge) badge.innerText = badgeMap[val] || `≤ ${val}`;

  ['4', '5', '6'].forEach(k => {
    const btn = document.getElementById(`phash-btn-${k}`);
    if (!btn) return;
    const isCur = String(k) === String(val);
    if (isCur) {
      btn.className = 'phash-opt-btn py-2 px-1 rounded-xl border-2 border-violet-500 bg-violet-50 text-violet-900 shadow-xs transition-all flex flex-col items-center justify-center cursor-pointer text-center';
      const title = btn.querySelector('.phash-title');
      if (title) title.className = 'phash-title text-xs font-bold text-violet-800 flex items-center gap-1';
      const sub = btn.querySelector('.phash-sub');
      if (sub) sub.className = 'phash-sub text-[10px] text-violet-600 font-mono font-semibold';
    } else {
      btn.className = 'phash-opt-btn py-2 px-1 rounded-xl border border-slate-200 bg-white/90 hover:bg-slate-50 transition-all flex flex-col items-center justify-center cursor-pointer text-center';
      const title = btn.querySelector('.phash-title');
      if (title) title.className = 'phash-title text-xs font-bold text-slate-700';
      const sub = btn.querySelector('.phash-sub');
      if (sub) sub.className = 'phash-sub text-[10px] text-slate-400 font-mono';
    }
  });
}

function setCrawlLimitOption(val) {
  const hiddenInput = document.getElementById('setting-crawl-limit');
  if (hiddenInput) hiddenInput.value = val;

  const badge = document.getElementById('crawl-selected-badge');
  if (badge) badge.innerText = `${val} 张`;

  ['30', '50', '100'].forEach(k => {
    const btn = document.getElementById(`limit-btn-${k}`);
    if (!btn) return;
    const isCur = String(k) === String(val);
    if (isCur) {
      btn.className = 'crawl-limit-opt-btn py-2.5 px-1 rounded-xl border-2 border-sky-500 bg-sky-50 text-sky-900 shadow-xs transition-all flex items-center justify-center cursor-pointer text-center';
      const title = btn.querySelector('.limit-title');
      if (title) title.className = 'limit-title text-xs font-bold text-sky-800 flex items-center gap-1';
      const sub = btn.querySelector('.limit-sub');
      if (sub) sub.className = 'limit-sub text-[10px] text-sky-600 font-semibold';
    } else {
      btn.className = 'crawl-limit-opt-btn py-2.5 px-1 rounded-xl border border-slate-200 bg-white/90 hover:bg-slate-50 transition-all flex items-center justify-center cursor-pointer text-center';
      const title = btn.querySelector('.limit-title');
      if (title) title.className = 'limit-title text-xs font-bold text-slate-700';
      const sub = btn.querySelector('.limit-sub');
      if (sub) sub.className = 'limit-sub text-[10px] text-slate-400';
    }
  });
}


function updateBatchButtonsText(limit) {
  const topBtnText = document.getElementById('top-btn-fetch-text');
  if (topBtnText) {
    topBtnText.innerText = `抓取下 ${limit} 张`;
  }
  const floatingBtnText = document.getElementById('floating-btn-text');
  if (floatingBtnText) {
    floatingBtnText.innerText = `抓取下 ${limit} 张`;
  }
  updateFabDisplay();
}

function getActiveBatchLimit() {
  const topSelect = document.getElementById('top-batch-limit');
  const bottomSelect = document.getElementById('next-batch-limit');
  const selectVal = topSelect ? topSelect.value : (bottomSelect ? bottomSelect.value : '50');

  if (selectVal === 'custom') {
    const topInput = document.getElementById('top-custom-limit');
    const bottomInput = document.getElementById('bottom-custom-limit');
    const customVal = (topInput && topInput.value) || (bottomInput && bottomInput.value) || '20';
    return Math.max(1, Math.min(300, parseInt(customVal, 10) || 20));
  }
  return Math.max(1, Math.min(300, parseInt(selectVal, 10) || 50));
}

// ==========================================
// FLOATING FAB CLUSTER & BATCH CONFIG MODAL
// ==========================================
let isFabMenuOpen = false;

function toggleFabMenu(forceState) {
  const panel = document.getElementById('fab-menu-panel');
  const backdrop = document.getElementById('fab-backdrop');
  const iconOpen = document.getElementById('fab-trigger-icon-open');
  const iconClose = document.getElementById('fab-trigger-icon-close');
  const mainBtn = document.getElementById('fab-main-trigger-btn');

  if (typeof forceState === 'boolean') {
    isFabMenuOpen = forceState;
  } else {
    isFabMenuOpen = !isFabMenuOpen;
  }

  if (isFabMenuOpen) {
    if (panel) panel.classList.remove('hidden');
    if (backdrop) backdrop.classList.remove('hidden');
    if (iconOpen) iconOpen.classList.add('hidden');
    if (iconClose) iconClose.classList.remove('hidden');
    if (mainBtn) mainBtn.classList.add('is-active');
    if (window.lucide) lucide.createIcons({ root: panel });
  } else {
    if (panel) panel.classList.add('hidden');
    if (backdrop) backdrop.classList.add('hidden');
    if (iconOpen) iconOpen.classList.remove('hidden');
    if (iconClose) iconClose.classList.add('hidden');
    if (mainBtn) mainBtn.classList.remove('is-active');
  }
}

function executeFabAction(actionFn) {
  toggleFabMenu(false);
  if (typeof actionFn === 'function') {
    actionFn();
  }
}

// Auto-dim floating ball during scroll to never block artwork (zero layout thrashing)
let isFabDimmed = false;
let scrollDimTimer = null;
window.addEventListener('scroll', () => {
  if (isFabMenuOpen) {
    toggleFabMenu(false);
  }
  const fab = document.getElementById('fab-main-trigger-btn');
  if (!fab) return;

  if (!isFabDimmed) {
    isFabDimmed = true;
    fab.classList.add('fab-dimmed');
  }

  clearTimeout(scrollDimTimer);
  scrollDimTimer = setTimeout(() => {
    isFabDimmed = false;
    fab.classList.remove('fab-dimmed');
  }, 300);
}, { passive: true });

function updateFabDisplay() {
  const fabCluster = document.getElementById('gallery-floating-cluster');
  if (!fabCluster) return;

  if (AppState.currentView === 'character') {
    fabCluster.classList.remove('hidden');
  } else {
    fabCluster.classList.add('hidden');
    toggleFabMenu(false);
    return;
  }

  const rating = AppState.workbenchRating || 'sfw';
  const limit = getActiveBatchLimit();

  const ratingBadge = document.getElementById('fab-rating-badge');
  if (ratingBadge) {
    ratingBadge.className = 'px-2 py-0.5 rounded-md bg-white/20 text-white border border-white/30 text-[10px] font-semibold flex items-center gap-1';
    ratingBadge.innerHTML = '全年龄';
  }

  const countBadge = document.getElementById('fab-count-badge');
  if (countBadge) {
    countBadge.innerText = `${limit}张`;
  }
}

function openBatchConfigModal() {
  const modal = document.getElementById('modal-batch-config');
  const card = document.getElementById('modal-batch-config-card');
  if (!modal) return;

  const limit = getActiveBatchLimit();

  setModalConfigRating('sfw', false);
  setModalConfigLimit(limit, false);

  modal.classList.remove('hidden');
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => {
    modal.classList.remove('opacity-0');
    modal.classList.add('is-open');
    if (card) {
      card.classList.remove('scale-95');
      card.classList.add('scale-100');
    }
  });
}

function closeBatchConfigModal() {
  const modal = document.getElementById('modal-batch-config');
  const card = document.getElementById('modal-batch-config-card');
  if (!modal) return;

  modal.classList.remove('is-open');
  modal.classList.add('opacity-0');
  if (card) {
    card.classList.remove('scale-100');
    card.classList.add('scale-95');
  }
  document.body.classList.remove('modal-open');
  setTimeout(() => {
    modal.classList.add('hidden');
  }, 260);
}

function setModalConfigRating(rating, triggerSync = true) {
  AppState.workbenchRating = 'sfw';
  if (triggerSync) {
    setCharWorkbenchRating('sfw');
  }
  const sfwBtn = document.getElementById('cfg-rating-sfw');
  if (sfwBtn) {
    sfwBtn.className = 'batch-rating-pill-btn active-sfw';
  }
  updateModalSubmitButton();
  updateFabDisplay();
}

function setModalConfigLimit(limit, triggerSync = true) {
  const num = Math.max(1, Math.min(300, parseInt(limit, 10) || 20));
  if (triggerSync) {
    onBatchLimitChange(String(num), 'top');
    const topSelect = document.getElementById('top-batch-limit');
    if (topSelect) {
      if ([10, 20, 30, 50, 100].includes(num)) {
        topSelect.value = String(num);
      } else {
        topSelect.value = 'custom';
        const topWrap = document.getElementById('top-custom-limit-wrap');
        if (topWrap) { topWrap.classList.remove('hidden'); topWrap.classList.add('flex'); }
        const topInput = document.getElementById('top-custom-limit');
        if (topInput) topInput.value = num;
      }
    }
  }
  document.querySelectorAll('.cfg-limit-btn').forEach(btn => {
    const btnLimit = parseInt(btn.getAttribute('data-limit'), 10);
    const isActive = (btnLimit === num);
    btn.className = `cfg-limit-btn ${isActive ? 'active' : ''}`;
  });

  const customInput = document.getElementById('cfg-modal-custom-input');
  if (customInput) {
    customInput.value = ![20, 50, 100, 150, 200].includes(num) ? num : '';
  }

  const hint = document.getElementById('cfg-current-limit-val');
  if (hint) hint.innerText = num;

  updateModalSubmitButton();
  updateFabDisplay();
}

function onModalCustomLimitInput(val) {
  const num = parseInt(val, 10);
  if (!isNaN(num) && num >= 1 && num <= 300) {
    setModalConfigLimit(num, true);
  }
}

function updateModalSubmitButton() {
  const limit = getActiveBatchLimit();
  const rating = AppState.workbenchRating || 'sfw';
  const countEl = document.getElementById('cfg-submit-count');
  if (countEl) countEl.innerText = limit;
  if (ratingEl) ratingEl.innerText = '全年龄';
}

function confirmModalBatchFetch() {
  closeBatchConfigModal();
  triggerFetchNextBatch();
}

function scrollToLatestBatch() {
  let maxBatch = 1;
  (AppState.images || []).forEach(img => {
    if (img.batch_number && img.batch_number > maxBatch) maxBatch = img.batch_number;
  });
  smoothScrollToBatch(maxBatch);
}

function scrollToPageTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}


// ==========================================
// Enhanced Batch Navigation & Smooth Positioning
// ==========================================
function smoothScrollToBatch(batchNum) {
  if (AppState.renderAllRemaining) {
    const grid = document.getElementById(`batch-grid-${batchNum}`);
    if (grid && grid.children.length === 0) {
      AppState.renderAllRemaining();
    }
  }

  const targetElement = document.getElementById(`batch-divider-${batchNum}`) || document.getElementById(`batch-section-${batchNum}`);
  if (!targetElement) return;

  const rect = targetElement.getBoundingClientRect();
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  const targetY = rect.top + scrollTop - 105;

  window.scrollTo({
    top: Math.max(0, targetY),
    behavior: 'smooth'
  });

  // Trigger high-taste focus glow pulse
  targetElement.classList.remove('highlight-new-batch');
  void targetElement.offsetWidth;
  targetElement.classList.add('highlight-new-batch');

  // Highlight active pill in batch switcher
  document.querySelectorAll('.batch-nav-pill').forEach(pill => {
    const isActive = pill.id === `batch-nav-pill-${batchNum}`;
    pill.classList.toggle('active', isActive);
  });
}

function selectBatchImages(batchNum, event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  const batchImages = (AppState.filteredImages || AppState.images).filter(i => (i.batch_number || 1) === batchNum);
  if (batchImages.length === 0) return;

  const allSelected = batchImages.every(i => AppState.selectedImageIds.has(i.id));

  batchImages.forEach((img, imgIdx) => {
    if (allSelected) {
      AppState.selectedImageIds.delete(img.id);
    } else {
      AppState.selectedImageIds.add(img.id);
    }
  });

  updateBatchActionBar();
  renderGalleryFeed();

  showToast(allSelected ? `已取消第 ${batchNum} 批次的选择` : `已选中第 ${batchNum} 批次共 ${batchImages.length} 张图片`, 'info');
}

function renderBatchSwitcher() {
  const bar = document.getElementById('batch-switcher-bar');
  const container = document.getElementById('batch-nav-pills-container');
  if (!bar || !container) return;

  const images = AppState.filteredImages || AppState.images || [];
  const batches = Array.from(new Set(images.map(i => i.batch_number || 1))).sort((a, b) => a - b);
  
  if (batches.length <= 1) {
    bar.classList.add('hidden');
    bar.classList.remove('flex');
    return;
  }

  bar.classList.remove('hidden');
  bar.classList.add('flex');

  container.innerHTML = batches.map(b => {
    const count = images.filter(i => (i.batch_number || 1) === b).length;
    return `
      <button 
        onclick="smoothScrollToBatch(${b})" 
        id="batch-nav-pill-${b}"
        class="batch-nav-pill"
        title="点击平滑跳转至第 ${b} 批次"
      >
        <i data-lucide="layers" class="w-3 h-3 text-sky-600"></i>
        <span>第 ${b} 批 (${count}张)</span>
      </button>
    `;
  }).join('') + `
    <button 
      onclick="triggerFetchNextBatch()" 
      class="batch-nav-pill text-sky-700 border-sky-300 hover:border-sky-500 hover:bg-sky-50 font-bold"
      title="抓取下一批"
    >
      <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i>
      <span>抓取下一批</span>
    </button>
  `;

  lucide.createIcons({ root: container });
}


// ==========================================
// Gallery Filter & Card Action Helpers
// ==========================================
function filterGalleryStatus(status, btn) {
  AppState.galleryStatusFilter = status;
  document.querySelectorAll('.gallery-tab-btn').forEach(b => {
    const isTarget = (b === btn) || (b.getAttribute('data-status') === status);
    b.classList.toggle('active', isTarget);
  });
  renderGalleryFeed();
}

function filterGalleryRating(rating, btn) {
  AppState.galleryRatingFilter = rating;
  document.querySelectorAll('.gallery-rating-filter-btn').forEach(b => {
    const isTarget = (b === btn) || (b.getAttribute('data-rating') === rating);
    b.classList.toggle('active', isTarget);
  });
  renderGalleryFeed();
}

async function toggleFavoriteSingle(imageId, event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  return toggleFavoriteImage(imageId);
}

/**
 * AURORA & CURATOR WORKBENCH CONTROLLER
 * Anime Gallery Manager
 */

// Immediate Auth Key Capture & Persistence
(function() {
  try {
    const params = new URLSearchParams(window.location.search);
    const magicKey = (params.get('key') || params.get('auth_key') || '').trim();
    if (magicKey && /^[a-zA-Z0-9_-]+$/.test(magicKey)) {
      localStorage.setItem('aurora_auth_token', magicKey);
      document.cookie = `auth_token=${encodeURIComponent(magicKey)}; max-age=315360000; path=/; samesite=lax`;
    }
  } catch (e) {}
})();

const API_BASE = window.location.pathname.startsWith('/gallery') ? '/gallery' : '';

// Authenticated API Fetch Helper
async function apiFetch(url, options = {}) {
  options.headers = options.headers || {};
  let rawToken = localStorage.getItem('aurora_auth_token');
  
  if (!rawToken) {
    const match = document.cookie.match(/auth_token=([^;]+)/);
    if (match) {
      rawToken = decodeURIComponent(match[1]);
      localStorage.setItem('aurora_auth_token', rawToken);
    }
  }

  const token = (rawToken || '').trim();
  const isCleanToken = /^[a-zA-Z0-9_.-]+$/.test(token);

  if (isCleanToken) {
    if (options.headers instanceof Headers) {
      options.headers.set('Authorization', `Bearer ${token}`);
    } else {
      options.headers['Authorization'] = `Bearer ${token}`;
    }
    // Append token to query as guaranteed fallback
    const sep = url.includes('?') ? '&' : '?';
    if (!url.includes('token=') && !url.includes('key=')) {
      url = `${url}${sep}token=${encodeURIComponent(token)}`;
    }
  }
  options.credentials = 'include';

  try {
    const res = await fetch(url, options);
    return res;
  } catch (err) {
    console.warn('API Fetch Error, attempting clean retry:', url, err);
    try {
      const fallbackOpts = { ...options };
      if (fallbackOpts.headers && !(fallbackOpts.headers instanceof Headers)) {
        const cleanHeaders = { ...fallbackOpts.headers };
        delete cleanHeaders['Authorization'];
        fallbackOpts.headers = cleanHeaders;
      }
      const fallbackRes = await fetch(url, fallbackOpts);
      return fallbackRes;
    } catch (fallbackErr) {
      console.error('Fallback Fetch also failed:', fallbackErr);
      throw err;
    }
  }
}

const AppState = {
  currentView: 'home',
  currentCharacter: null,
  currentUser: null,
  images: [],
  selectedImageIds: new Set(),
  galleryStatusFilter: 'all',
  galleryRatingFilter: 'all',
  crawlRating: 'sfw',
  workbenchRating: 'sfw',
  layoutMode: localStorage.getItem('aurora_layout_mode') || 'single', // 'single', '2col', 'masonry'
  favLayoutMode: localStorage.getItem('aurora_fav_layout_mode') || 'single',
  favBatchMode: false,
  lightboxIndex: 0,
  taskPollInterval: null,
  cachedCharacters: [],
  activeGameFilter: 'all',
  characterKeyword: '',
  quickCrawlTarget: null,
  quickCrawlRating: 'sfw',
  quickCrawlLimit: parseInt(localStorage.getItem('aurora_qc_limit'), 10) || 50,
  rosterGame: 'wuthering_waves',
  rosterCatalog: [],
  rosterKeyword: '',
  isStreamingBatch: false,
  streamingTaskId: null,
  streamingBatchNum: null,
  favoriteImages: [],
  charactersLastLoaded: 0,
  settingsLastLoaded: 0,
  progressiveTimer: null,
  progressiveObserver: null
};

// Admin visibility and permission controller
function updateAdminVisibility() {
  const isAdmin = Boolean(AppState.currentUser && AppState.currentUser.role === 'admin');

  const adminUsersCard = document.getElementById('settings-admin-users-card');
  if (adminUsersCard) {
    adminUsersCard.classList.toggle('hidden', !isAdmin);
  }
  const adminInvitesCard = document.getElementById('settings-admin-invites-card');
  if (adminInvitesCard) {
    adminInvitesCard.classList.toggle('hidden', !isAdmin);
  }

  updateRatingPillsUI();
  updateTopRatingBadge();
  if (window.lucide) lucide.createIcons();
}

function setCrawlRating(rating) {
  AppState.crawlRating = 'sfw';
  AppState.workbenchRating = 'sfw';
  localStorage.setItem('aurora_crawl_rating', 'sfw');
  updateRatingPillsUI();
  updateTopRatingBadge();
}

function setCharWorkbenchRating(rating) {
  setCrawlRating('sfw');
}

function updateRatingPillsUI() {
  // SFW mode only
}

function updateTopRatingBadge() {
  document.querySelectorAll('#top-rating-dot, .top-rating-dot').forEach(dot => {
    dot.className = 'w-2 h-2 rounded-full bg-emerald-500 animate-pulse';
  });

  document.querySelectorAll('#top-rating-text, .top-rating-text').forEach(text => {
    text.innerText = '全年龄';
    text.className = 'text-xs font-bold text-emerald-700';
  });
}

// Mobile Sidebar Drawer Controller
function toggleMobileSidebarDrawer() {
  const backdrop = document.getElementById('mobile-drawer-backdrop');
  const drawer = document.getElementById('mobile-drawer-content');
  if (!backdrop || !drawer) return;
  
  if (backdrop.classList.contains('hidden')) {
    if (window.lucide) {
      lucide.createIcons({ root: drawer });
    }
    backdrop.classList.remove('hidden');
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      backdrop.classList.remove('opacity-0');
      drawer.classList.remove('-translate-x-full');
      drawer.classList.add('translate-x-0');
    });
  } else {
    closeMobileSidebarDrawer();
  }
}

function closeMobileSidebarDrawer() {
  const backdrop = document.getElementById('mobile-drawer-backdrop');
  const drawer = document.getElementById('mobile-drawer-content');
  if (!backdrop || !drawer) return;
  
  backdrop.classList.add('opacity-0');
  drawer.classList.remove('translate-x-0');
  drawer.classList.add('-translate-x-full');
  
  // Only release body scroll lock if no other modal (e.g. game roster modal) is active
  const hasOpenModals = document.querySelectorAll('.batch-modal-backdrop.is-open, #modal-game-roster.is-open').length > 0;
  if (!hasOpenModals) {
    document.body.classList.remove('modal-open');
  }

  setTimeout(() => {
    backdrop.classList.add('hidden');
  }, 300);
}

// Toast Notifications
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const bgClass = type === 'success' ? 'bg-emerald-600 text-white shadow-lg' : (type === 'error' ? 'bg-red-600 text-white shadow-lg' : 'bg-sky-600 text-white shadow-lg');
  const icon = type === 'success' ? 'check-circle' : (type === 'error' ? 'alert-circle' : 'info');

  toast.className = `${bgClass} backdrop-blur-xl px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs font-sans font-semibold animate-in fade-in slide-in-from-bottom-5 duration-200 pointer-events-auto`;
  toast.innerHTML = `<i data-lucide="${icon}" class="w-4 h-4"></i> <span>${message}</span>`;
  container.appendChild(toast);
  lucide.createIcons({ root: toast });

  setTimeout(() => {
    toast.classList.add('opacity-0', 'transition-opacity', 'duration-300');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

// SPA Router & Navigation with Silky Endfield Transitions
function navigate(viewName, event) {
  if (event) event.preventDefault();
  
  const target = document.getElementById(`view-${viewName}`);
  if (!target) return;

  // Prevent stutter if clicking already active view
  if (AppState.currentView === viewName && target.classList.contains('active')) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  AppState.currentView = viewName;

  // Nav key mapping: character workbench view falls under the 'characters' category tab
  const navKey = (viewName === 'character') ? 'characters' : viewName;

  // Desktop Left Sidebar Nav Buttons
  document.querySelectorAll('.endfield-nav-btn, .nav-tab-btn').forEach(btn => {
    const isTarget = btn.id === `nav-${navKey}`;
    btn.classList.toggle('active', isTarget);
  });

  // Mobile Drawer Nav Buttons
  document.querySelectorAll('[id^="drawer-nav-"]').forEach(btn => {
    const isTarget = btn.id === `drawer-nav-${navKey}`;
    btn.classList.toggle('active', isTarget);
  });

  // Mobile Bottom Nav Buttons
  document.querySelectorAll('.mob-nav-btn').forEach(btn => {
    const isActive = btn.id === `mob-nav-${navKey}`;
    btn.classList.toggle('active', isActive);
    btn.classList.toggle('text-[#0284c7]', isActive);
    btn.classList.toggle('text-slate-400', !isActive);
  });

  // Close mobile drawer if open
  closeMobileSidebarDrawer();

  // Cancel any lingering progressive render loops or observers from previous view
  if (AppState.progressiveTimer) {
    clearTimeout(AppState.progressiveTimer);
    AppState.progressiveTimer = null;
  }
  if (AppState.progressiveObserver) {
    AppState.progressiveObserver.disconnect();
    AppState.progressiveObserver = null;
  }

  // Smooth View Transition without forced reflow
  document.querySelectorAll('.spa-view').forEach(panel => {
    if (panel !== target) {
      panel.classList.remove('active');
      panel.classList.add('hidden');
    }
  });

  target.classList.remove('hidden');
  target.classList.add('active');

  // Instant scroll to top
  window.scrollTo(0, 0);

  updateFabDisplay();

  if (viewName !== 'favorites' && AppState.favBatchMode) {
    toggleFavBatchMode();
  }

  if (viewName === 'home') {
    loadRecentTasks();
  } else if (viewName === 'characters') {
    loadCharactersList();
  } else if (viewName === 'favorites') {
    loadFavoritesList();
  } else if (viewName === 'settings') {
    const now = Date.now();
    if (now - AppState.settingsLastLoaded > 60000) {
      AppState.settingsLastLoaded = now;
      loadSettings();
    }
    loadAdminInvites();
    loadAdminUsers();
  }

  if (window.lucide) {
    lucide.createIcons({ root: target });
  }
}

// Layout Switcher (Single Column Feed / 2-Col / Masonry)
function setLayoutMode(mode) {
  AppState.layoutMode = mode;
  localStorage.setItem('aurora_layout_mode', mode);

  ['single', '2col', 'masonry'].forEach(m => {
    const btn = document.getElementById(`btn-layout-${m}`);
    if (btn) {
      const active = m === mode;
      btn.className = active 
        ? 'px-3 py-1.5 rounded-lg font-semibold text-sky-700 bg-white shadow-sm flex items-center gap-1.5 transition-all'
        : 'px-2.5 py-1.5 rounded-lg text-slate-600 hover:text-[#0f172a] flex items-center gap-1 transition-all';
    }
  });

  renderGalleryFeed();
}

function setFavLayoutMode(mode) {
  AppState.favLayoutMode = mode;
  localStorage.setItem('aurora_fav_layout_mode', mode);

  ['single', 'masonry'].forEach(m => {
    const btn = document.getElementById(`btn-fav-layout-${m}`);
    if (btn) {
      const active = m === mode;
      btn.className = active 
        ? 'px-3 py-1.5 rounded-lg font-semibold text-sky-700 bg-sky-50 flex items-center gap-1.5 transition-all'
        : 'px-2.5 py-1.5 rounded-lg text-slate-500 hover:text-[#0f172a] flex items-center gap-1 transition-all';
    }
  });

  renderFavoritesFeed();
}

// Search Actions
function fillSearch(name) {
  const input = document.getElementById('search-input');
  if (input) {
    input.value = name;
    startSearch();
  }
}

async function startSearch() {
  const input = document.getElementById('search-input');
  const charName = input.value.trim();
  const limit = getActiveSearchLimit();
  const ratingMode = 'sfw';
  const ratingDesc = '全年龄';

  if (!charName) {
    showToast('请输入动漫角色名称', 'error');
    input.focus();
    return;
  }

  if (!AppState.currentUser) {
    showToast('请先登录后操作收藏夹', 'info');
    openAuthModal('login');
    return;
  }
  const btn = document.getElementById('btn-start-search');
  btn.disabled = true;
  btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i> <span>正在启动...</span>`;
  lucide.createIcons({ root: btn });

  try {
    const res = await apiFetch(`${API_BASE}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ character_name: charName, limit, rating: ratingMode })
    });

    if (!res.ok) {
      let errMsg = '创建任务失败';
      try {
        const err = await res.json();
        errMsg = err.detail || errMsg;
      } catch (_) {
        errMsg = `服务器响应异常 (${res.status})`;
      }
      throw new Error(errMsg);
    }

    const data = await res.json();
    showToast(`已开始抓取【${charName}】(${limit} 张 · ${ratingDesc})`, 'success');
    input.value = '';
    toggleSearchClearBtn('');

    await loadRecentTasks();
  } catch (e) {
    showToast(e.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<i data-lucide="sparkles" class="w-4 h-4"></i> <span>开始抓取</span>`;
    lucide.createIcons({ root: btn });
  }
}

// Tasks Polling (Silky In-Place Diffing to prevent UI flicker)
async function loadRecentTasks() {
  if (AppState.currentView !== 'home') return;
  const container = document.getElementById('tasks-container');
  if (!container) return;

  try {
    const res = await apiFetch(`${API_BASE}/api/tasks?limit=6`);
    if (!res.ok) return;
    const tasks = await res.json();

    if (tasks.length === 0) {
      if (!container.querySelector('.task-empty-placeholder')) {
        container.innerHTML = `
          <div class="task-empty-placeholder col-span-full p-8 rounded-2xl bg-white/85 backdrop-blur-md border border-white/90 text-center text-slate-600 font-medium text-xs shadow-sm">
            暂无历史任务，输入角色名称即可开始抓取
          </div>
        `;
      }
      if (AppState.taskPollInterval) {
        clearInterval(AppState.taskPollInterval);
        AppState.taskPollInterval = null;
      }
      return;
    }

    // Remove empty placeholder if present
    const emptyPlaceholder = container.querySelector('.task-empty-placeholder');
    if (emptyPlaceholder) {
      emptyPlaceholder.remove();
    }

    // 1. Remove cards that are no longer in tasks
    const activeTaskIds = new Set(tasks.map(t => String(t.id)));
    const existingCards = container.querySelectorAll('.task-card-item');
    existingCards.forEach(card => {
      const tid = card.getAttribute('data-task-id');
      if (tid && !activeTaskIds.has(tid)) {
        card.remove();
      }
    });

    // 2. Diff and patch existing cards or append/insert new ones (In-place DOM updates, 0 flicker)
    tasks.forEach((t, tIdx) => {
      const isRunning = ['queued', 'searching', 'downloading', 'processing'].includes(t.status);
      const isDone = t.status === 'completed' && t.progress_current > 0;
      const isEmpty = t.status === 'empty' || (t.status === 'completed' && t.progress_current === 0);
      const isFailed = t.status === 'failed';

      const pct = isDone ? 100 : (t.progress_total > 0 ? Math.round((t.progress_current / t.progress_total) * 100) : 0);

      const ratingBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1"><i data-lucide="shield-check" class="w-3 h-3 text-emerald-600"></i> 全年龄</span>`;

      let statusBadgeHtml = `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">已收录 <strong class="font-mono">${t.progress_current}</strong> 张</span>`;
      if (isRunning) {
        statusBadgeHtml = `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1"><i data-lucide="loader-2" class="w-3 h-3 animate-spin text-amber-600"></i> 进行中 (<span class="font-mono">${pct}%</span>)</span>`;
      } else if (isEmpty) {
        statusBadgeHtml = `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-500 border border-slate-200">无新作品</span>`;
      } else if (isFailed) {
        statusBadgeHtml = `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-600 border border-rose-200">异常</span>`;
      }

      const cardId = `task-card-${t.id}`;
      let cardEl = document.getElementById(cardId);

      if (!cardEl) {
        // New card: create element with entrance animation on initial mount only
        const safeName = (t.character_name || '').replace(/'/g, "\'");
        const temp = document.createElement('div');
        temp.innerHTML = `
          <div 
            id="${cardId}"
            data-task-id="${t.id}"
            onclick="openCharacterGallery('${safeName}')"
            class="task-card-item p-5 rounded-2xl flex flex-col justify-between gap-4 shadow-sm hover:shadow-lg transition-all relative group cursor-pointer text-[#0f172a] stagger-item endfield-sheen-wrap"
            style="--stagger-i: ${tIdx};"
          >
            <div>
              <div class="flex items-center justify-between mb-2">
                <div class="flex items-center gap-2">
                  <span class="text-base font-sans font-bold text-[#0f172a] group-hover:text-sky-600 transition-colors">${t.character_name}</span>
                  ${ratingBadge}
                </div>
                <div class="flex items-center gap-2">
                  <div id="task-status-badge-${t.id}" data-badge-key="${t.status}-${pct}-${t.progress_current}">
                    ${statusBadgeHtml}
                  </div>
                  <button onclick="deleteTaskRecord('${t.id}', event)" class="p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 transition-all opacity-70 group-hover:opacity-100" title="删除本条记录">
                    <i data-lucide="x" class="w-3.5 h-3.5"></i>
                  </button>
                </div>
              </div>
              <p id="task-progress-msg-${t.id}" class="text-xs text-slate-600 font-sans line-clamp-1 mb-3">${t.progress_message || '处理中...'}</p>
              
              <div id="task-progress-wrap-${t.id}" class="w-full h-2 rounded-full bg-slate-100 overflow-hidden ${isEmpty ? 'hidden' : ''}">
                <div id="task-progress-bar-${t.id}" class="h-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-300 shadow-sm" style="width: ${pct}%"></div>
              </div>
            </div>

            <div class="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-medium">
              <span id="task-count-text-${t.id}" class="${isDone ? 'text-emerald-700 font-bold' : 'text-slate-500'}">
                ${isDone ? `共 ${t.progress_current} 张已完成` : `${t.progress_current} / ${t.progress_total} 张`}
              </span>
              <button class="px-3 py-1.5 rounded-lg bg-sky-50 group-hover:bg-sky-500 text-sky-700 group-hover:text-white font-bold flex items-center gap-1 transition-all border border-sky-100">
                <span>进入画廊</span>
                <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        `;
        const newCard = temp.firstElementChild;
        if (newCard) {
          const currentCards = container.querySelectorAll('.task-card-item');
          if (tIdx < currentCards.length) {
            container.insertBefore(newCard, currentCards[tIdx]);
          } else {
            container.appendChild(newCard);
          }
          if (window.lucide) lucide.createIcons({ root: newCard });
        }
      } else {
        // In-place patch existing card (NO RE-RENDER, NO ANIMATION RESET, ZERO FLICKER)
        
        // Ensure ordering matches tasks
        const currentCards = Array.from(container.querySelectorAll('.task-card-item'));
        const currentPos = currentCards.indexOf(cardEl);
        if (currentPos !== -1 && currentPos !== tIdx && tIdx < currentCards.length) {
          container.insertBefore(cardEl, currentCards[tIdx]);
        }

        // 1. Status badge in-place patch
        const badgeContainer = document.getElementById(`task-status-badge-${t.id}`);
        if (badgeContainer) {
          const currentBadgeKey = `${t.status}-${pct}-${t.progress_current}`;
          if (badgeContainer.getAttribute('data-badge-key') !== currentBadgeKey) {
            badgeContainer.setAttribute('data-badge-key', currentBadgeKey);
            badgeContainer.innerHTML = statusBadgeHtml;
            if (window.lucide) lucide.createIcons({ root: badgeContainer });
          }
        }

        // 2. Progress message in-place patch
        const msgEl = document.getElementById(`task-progress-msg-${t.id}`);
        const newMsg = t.progress_message || '处理中...';
        if (msgEl && msgEl.textContent !== newMsg) {
          msgEl.textContent = newMsg;
        }

        // 3. Progress bar smoothly transitions via CSS width
        const barWrap = document.getElementById(`task-progress-wrap-${t.id}`);
        if (barWrap) {
          barWrap.classList.toggle('hidden', isEmpty);
        }
        const barEl = document.getElementById(`task-progress-bar-${t.id}`);
        if (barEl) {
          barEl.style.width = `${pct}%`;
        }

        // 4. Count text & finished badge color
        const countEl = document.getElementById(`task-count-text-${t.id}`);
        if (countEl) {
          const newCountText = isDone ? `共 ${t.progress_current} 张已完成` : `${t.progress_current} / ${t.progress_total} 张`;
          if (countEl.textContent !== newCountText) {
            countEl.textContent = newCountText;
          }
          countEl.className = isDone ? 'text-emerald-700 font-bold' : 'text-slate-500';
        }
      }
    });

    const hasActive = tasks.some(t => ['queued', 'searching', 'downloading', 'processing'].includes(t.status));
    if (hasActive && !AppState.taskPollInterval) {
      AppState.taskPollInterval = setInterval(loadRecentTasks, 1500);
    } else if (!hasActive && AppState.taskPollInterval) {
      clearInterval(AppState.taskPollInterval);
      AppState.taskPollInterval = null;
    }
  } catch (e) {
    console.error('loadRecentTasks error:', e);
  }
}

async function deleteTaskRecord(taskId, event) {
  if (event) event.stopPropagation();
  try {
    await apiFetch(`${API_BASE}/api/tasks/${taskId}`, { method: 'DELETE' });
    await loadRecentTasks();
  } catch (e) {
    console.error(e);
  }
}

async function clearAllFinishedTasks() {
  try {
    await apiFetch(`${API_BASE}/api/tasks`, { method: 'DELETE' });
    showToast('已清理历史任务列表', 'info');
    await loadRecentTasks();
  } catch (e) {
    console.error(e);
  }
}

// Character Gallery Workbench
async function openCharacterGallery(characterName) {
  AppState.currentCharacter = characterName;
  AppState.selectedImageIds.clear();
  AppState.galleryStatusFilter = 'all';

  document.getElementById('gallery-char-title').innerText = characterName;
  navigate('character');
  updateAdminVisibility();
  updateRatingPillsUI();
  updateFabDisplay();

  await loadCharacterNavRibbon();
  await loadCharacterImages(characterName);
  checkAndAttachLiveTask(characterName);
}

// Load Top Horizontal Character Switcher Ribbon
async function loadCharacterNavRibbon() {
  const ribbon = document.getElementById('char-nav-ribbon');
  if (!ribbon) return;

  try {
    const res = await apiFetch(`${API_BASE}/api/characters`);
    if (!res.ok) return;
    const chars = await res.json();

    ribbon.innerHTML = chars.map(c => {
      const active = c.name === AppState.currentCharacter;
      return `
        <button 
          onclick="openCharacterGallery('${c.name}')" 
          class="px-4 py-2 rounded-full font-medium text-xs whitespace-nowrap transition-all flex items-center gap-2 border ${active ? 'bg-sky-500 text-white border-sky-500 font-bold shadow-md' : 'bg-white/85 text-slate-700 border-slate-200 hover:bg-white hover:text-[#0f172a]'}"
        >
          <span>${c.name}</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] ${active ? 'bg-white/30 text-white font-bold' : 'bg-slate-100 text-slate-600'}">${c.total_candidates}</span>
        </button>
      `;
    }).join('');
  } catch (e) {
    console.error(e);
  }
}


// Helper Media URL
function getMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.includes('/data/anime-gallery/cache/')) {
    url = url.replace('/data/anime-gallery/cache/', '/api/media/cache/');
  } else if (url.includes('/data/anime-gallery/temp/')) {
    url = url.replace('/data/anime-gallery/temp/', '/api/media/temp/');
  } else if (url.includes('/data/anime-gallery/favorites/')) {
    url = url.replace('/data/anime-gallery/favorites/', '/api/media/favorites/');
  }
  if (url.startsWith('/gallery')) return url;
  return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
}

// Global Counter Sync Helper
function updateGalleryCounters() {
  const images = AppState.images || [];
  const candCount = images.filter(i => i.status === 'pending').length;
  const favCount = images.filter(i => i.status === 'saved').length;

  const candEl = document.getElementById('gallery-count-candidates');
  if (candEl) candEl.innerText = candCount;
  const favEl = document.getElementById('gallery-count-favorites');
  if (favEl) favEl.innerText = favCount;
  const tabAll = document.getElementById('tab-cnt-all');
  if (tabAll) tabAll.innerText = images.length;
  const tabPending = document.getElementById('tab-cnt-pending');
  if (tabPending) tabPending.innerText = candCount;
  const tabSaved = document.getElementById('tab-cnt-saved');
  if (tabSaved) tabSaved.innerText = favCount;
}

// Load Images for Character
async function loadCharacterImages(characterName) {
  try {
    const res = await apiFetch(`${API_BASE}/api/images?character_name=${encodeURIComponent(characterName)}&status=all&limit=400`);
    if (!res.ok) throw new Error('Fetch images failed');
    const images = await res.json();
    AppState.images = images;

    updateGalleryCounters();
    renderGalleryFeed();
  } catch (e) {
    showToast(`加载图片失败: ${e.message}`, 'error');
  }
}

// Image Loading & Shimmer Skeleton Resolvers (Zero Layout Shift & Instant Opacity Recovery)
function handleImageLoaded(img) {
  if (!img) return;
  img.classList.remove('opacity-0');
  const wrap = img.closest('.skeleton-shimmer') || img.parentElement;
  if (wrap && wrap.classList.contains('skeleton-shimmer')) {
    wrap.classList.remove('skeleton-shimmer');
  }
}

function handleImageError(img) {
  if (!img) return;
  img.classList.remove('opacity-0');
  const wrap = img.closest('.skeleton-shimmer') || img.parentElement;
  if (wrap && wrap.classList.contains('skeleton-shimmer')) {
    wrap.classList.remove('skeleton-shimmer');
  }
}

function resolveCachedImages(rootEl) {
  if (!rootEl) return;
  const imgs = rootEl.querySelectorAll('img.opacity-0');
  imgs.forEach(img => {
    if (img.complete && img.naturalWidth > 0) {
      handleImageLoaded(img);
    }
  });
}

// Ensure batch divider & grid container exist in DOM (Guarantees live streaming never drops cards)
function ensureBatchSectionInDOM(batchNum, ratingMode, limit = 50, isLive = true) {
  const emptyState = document.getElementById('gallery-empty-state');
  if (emptyState) emptyState.classList.add('hidden');

  const container = document.getElementById('gallery-feed-container');
  if (!container) return null;

  let section = document.getElementById(`batch-section-${batchNum}`);
  let divider = document.getElementById(`batch-divider-${batchNum}`);
  let grid = document.getElementById(`batch-grid-${batchNum}`);

  if (!section || !grid) {
    let gridClass = 'single-feed-container';
    if (AppState.layoutMode === '2col') {
      gridClass = 'grid-2col-container';
    } else if (AppState.layoutMode === 'masonry') {
      gridClass = 'masonry-container';
    }

    const now = new Date();
    const batchTime = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
    const dividerHtml = !divider ? renderBatchDivider(batchNum, 0, false, batchTime, isLive, limit) : '';
    const sectionHtml = `
      <section class="batch-group-section" id="batch-section-${batchNum}" data-batch="${batchNum}">
        <div class="${gridClass}" id="batch-grid-${batchNum}"></div>
      </section>
    `;

    const sentinel = document.getElementById('gallery-progressive-sentinel');
    if (sentinel) {
      sentinel.insertAdjacentHTML('beforebegin', dividerHtml + sectionHtml);
    } else {
      container.insertAdjacentHTML('beforeend', dividerHtml + sectionHtml);
    }

    divider = document.getElementById(`batch-divider-${batchNum}`);
    if (divider && window.lucide) {
      lucide.createIcons({ root: divider });
    }
    grid = document.getElementById(`batch-grid-${batchNum}`);
  }

  return grid;
}

// Auto-check and attach live task streaming if a task is already running for this character
async function checkAndAttachLiveTask(characterName) {
  try {
    const res = await apiFetch(`${API_BASE}/api/tasks?limit=5`);
    if (!res.ok) return;
    const tasks = await res.json();
    const activeTask = tasks.find(t => t.character_name === characterName && ['queued', 'searching', 'downloading', 'processing'].includes(t.status));
    if (activeTask && !AppState.isStreamingBatch) {
      const existingBatches = (AppState.images || []).map(i => i.batch_number || 1);
      const batchNum = activeTask.batch_number || (existingBatches.length > 0 ? Math.max(...existingBatches) : 1);
      ensureBatchSectionInDOM(batchNum, activeTask.rating || 'sfw', activeTask.progress_total || 50, true);
      startLiveBatchStreaming(activeTask.id, batchNum, characterName, activeTask.progress_total || 50, activeTask.rating || 'sfw');
    }
  } catch (e) {
    console.warn('checkAndAttachLiveTask error:', e);
  }
}

// Trigger Fetch Next Batch with Instant Real-Time Streaming ("边抓取边显示")
async function triggerFetchNextBatch() {
  if (!AppState.currentUser) {
    showToast('请先登录后操作收藏夹', 'info');
    openAuthModal('login');
    return;
  }
  if (!AppState.currentCharacter) return;
  if (AppState.isStreamingBatch) {
    showToast('当前批次正在实时抓取中，请稍候...', 'info');
    return;
  }

  const limit = getActiveBatchLimit();
  const ratingMode = 'sfw';
  const ratingDesc = '全年龄';

  const btnTop = document.getElementById('btn-fetch-next');
  const btnBottom = document.getElementById('btn-bottom-fetch-next');
  const btnFloating = document.getElementById('floating-side-next-btn');
  const floatingText = document.getElementById('floating-btn-text');

  const setButtonsLoading = (loading, text) => {
    if (btnTop) {
      btnTop.disabled = loading;
      btnTop.innerHTML = loading 
        ? `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i> <span>抓取中...</span>` 
        : `<i data-lucide="plus-circle" class="w-4 h-4"></i> <span id="top-btn-fetch-text">抓取下 ${limit} 张</span>`;
      lucide.createIcons({ root: btnTop });
    }
    if (btnBottom) {
      btnBottom.disabled = loading;
      btnBottom.innerHTML = loading 
        ? `<i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i> <span>${text || '正在抓取图片...'}</span>` 
        : `<i data-lucide="download-cloud" class="w-5 h-5"></i> <span>抓取下 ${limit} 张</span>`;
      lucide.createIcons({ root: btnBottom });
    }
    if (btnFloating) {
      btnFloating.disabled = loading;
      if (floatingText) floatingText.innerText = loading ? '抓取中...' : `抓取下 ${limit} 张`;
    }
    const btnFab = document.getElementById('fab-fetch-next-btn');
    if (btnFab) {
      btnFab.disabled = loading;
      btnFab.style.opacity = loading ? '0.7' : '1';
    }
  };

  setButtonsLoading(true, '正在启动增量抓取...');
  showToast(`正在发起【${AppState.currentCharacter}】下一批 (${limit} 张 · ${ratingDesc})...`, 'info');

  const charName = AppState.currentCharacter;

  try {
    const res = await apiFetch(`${API_BASE}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ character_name: charName, limit, rating: ratingMode })
    });
    if (!res.ok) throw new Error('创建增量任务失败');

    const task = await res.json();
    
    // Determine batch number
    const existingBatches = (AppState.images || []).map(i => i.batch_number || 1);
    const batchNum = task.batch_number || (existingBatches.length > 0 ? Math.max(...existingBatches) + 1 : 1);

    // Create live batch section and divider in DOM
    ensureBatchSectionInDOM(batchNum, ratingMode, limit, true);

    // Smooth scroll to the new batch divider
    smoothScrollToBatch(batchNum);

    // Start Real-Time Incremental Streaming Polling
    startLiveBatchStreaming(task.id, batchNum, charName, limit, ratingMode);

  } catch (e) {
    setButtonsLoading(false);
    showToast(e.message, 'error');
  }
}

// Live Batch Streaming Engine ("边抓取边显示")
function startLiveBatchStreaming(taskId, batchNum, characterName, limit, ratingMode) {
  AppState.isStreamingBatch = true;
  AppState.streamingTaskId = taskId;
  AppState.streamingBatchNum = batchNum;

  const btnTop = document.getElementById('btn-fetch-next');
  const btnBottom = document.getElementById('btn-bottom-fetch-next');
  const btnFloating = document.getElementById('floating-side-next-btn');
  const floatingText = document.getElementById('floating-btn-text');

  const setButtonsLoading = (loading, text) => {
    if (btnTop) {
      btnTop.disabled = loading;
      btnTop.innerHTML = loading 
        ? `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i> <span>抓取中...</span>` 
        : `<i data-lucide="plus-circle" class="w-4 h-4"></i> <span id="top-btn-fetch-text">抓取下 ${limit} 张</span>`;
      lucide.createIcons({ root: btnTop });
    }
    if (btnBottom) {
      btnBottom.disabled = loading;
      btnBottom.innerHTML = loading 
        ? `<i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i> <span>${text || '正在抓取图片...'}</span>` 
        : `<i data-lucide="download-cloud" class="w-5 h-5"></i> <span>抓取下 ${limit} 张</span>`;
      lucide.createIcons({ root: btnBottom });
    }
    if (btnFloating) {
      btnFloating.disabled = loading;
      if (floatingText) floatingText.innerText = loading ? '抓取中...' : `抓取下 ${limit} 张`;
    }
    const btnFab = document.getElementById('fab-fetch-next-btn');
    if (btnFab) {
      btnFab.disabled = loading;
      btnFab.style.opacity = loading ? '0.7' : '1';
    }
  };

  let lastImageId = Math.max(0, ...(AppState.images || []).map(i => i.id || 0));
  let countInThisBatch = (AppState.images || []).filter(i => (i.batch_number || 1) === batchNum).length;

  const pollInterval = 500;
  const pollId = setInterval(async () => {
    if (!AppState.isStreamingBatch || AppState.currentCharacter !== characterName) {
      clearInterval(pollId);
      setButtonsLoading(false);
      return;
    }

    try {
      // 1. Fetch newly arrived images incrementally
      const imgRes = await apiFetch(`${API_BASE}/api/images?character_name=${encodeURIComponent(characterName)}&after_id=${lastImageId}&limit=100`);
      if (imgRes.ok) {
        const newImages = await imgRes.json();
        if (newImages.length > 0) {
          const grid = ensureBatchSectionInDOM(batchNum, ratingMode, limit, true);
          newImages.forEach(img => {
            lastImageId = Math.max(lastImageId, img.id);
            if (!AppState.images.some(i => i.id === img.id)) {
              AppState.images.push(img);
              countInThisBatch++;

              // Check filter visibility
              let matchesFilter = true;
              if (AppState.galleryStatusFilter === 'pending' && img.status !== 'pending') matchesFilter = false;
              if (AppState.galleryStatusFilter === 'saved' && img.status !== 'saved') matchesFilter = false;

              if (!AppState.filteredImages) AppState.filteredImages = [];
              if (matchesFilter && !AppState.filteredImages.some(i => i.id === img.id)) {
                AppState.filteredImages.push(img);
              }

              if (grid && matchesFilter) {
                const cardHtml = renderSingleImageCard(img, countInThisBatch, batchNum, false, true);
                const tempWrap = document.createElement('div');
                tempWrap.innerHTML = cardHtml;
                const cardEl = tempWrap.firstElementChild;
                if (cardEl) {
                  grid.appendChild(cardEl);
                  if (window.lucide) lucide.createIcons({ root: cardEl });
                  resolveCachedImages(cardEl);
                }
              }
            }
          });

          const liveCntEl = document.getElementById(`live-batch-count-${batchNum}`);
          if (liveCntEl) liveCntEl.innerText = countInThisBatch;

          updateGalleryCounters();
        }
      }

      // 2. Fetch task status
      const tr = await apiFetch(`${API_BASE}/api/tasks/${taskId}`);
      if (tr.ok) {
        const td = await tr.json();
        if (td.progress_message) {
          let displayMsg = td.progress_message;
          if (td.status === 'downloading' && td.progress_total > 0 && td.progress_current >= td.progress_total) {
            displayMsg = `⚡ 已抓取满 ${td.progress_total} 张，正在入库...`;
          }
          setButtonsLoading(true, displayMsg);
          const statusTextEl = document.getElementById(`live-batch-status-text-${batchNum}`);
          if (statusTextEl) statusTextEl.innerText = displayMsg;
        }

        if (td.status === 'completed') {
          clearInterval(pollId);
          AppState.isStreamingBatch = false;
          AppState.streamingTaskId = null;
          AppState.streamingBatchNum = null;

          // Final catch-up
          try {
            const finalImgRes = await apiFetch(`${API_BASE}/api/images?character_name=${encodeURIComponent(characterName)}&after_id=${lastImageId}&limit=100`);
            if (finalImgRes.ok) {
              const finalImgs = await finalImgRes.json();
              if (finalImgs.length > 0) {
                const grid = ensureBatchSectionInDOM(batchNum, ratingMode, limit, true);
                finalImgs.forEach(img => {
                  lastImageId = Math.max(lastImageId, img.id);
                  if (!AppState.images.some(i => i.id === img.id)) {
                    AppState.images.push(img);
                    countInThisBatch++;
                    if (!AppState.filteredImages) AppState.filteredImages = [];
                    if (!AppState.filteredImages.some(i => i.id === img.id)) {
                      AppState.filteredImages.push(img);
                    }
                    if (grid) {
                      const cardHtml = renderSingleImageCard(img, countInThisBatch, batchNum, false, true);
                      const tempWrap = document.createElement('div');
                      tempWrap.innerHTML = cardHtml;
                      const cardEl = tempWrap.firstElementChild;
                      if (cardEl) {
                        grid.appendChild(cardEl);
                        if (window.lucide) lucide.createIcons({ root: cardEl });
                        resolveCachedImages(cardEl);
                      }
                    }
                  }
                });
              }
            }
          } catch (_) {}

          setButtonsLoading(false);
          updateGalleryCounters();

          // Transform batch divider badge to completed state
          const badgeEl = document.getElementById(`batch-badge-${batchNum}`);
          if (badgeEl) {
            const now = new Date();
            const batchTime = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });

            if (countInThisBatch > 0) {
              badgeEl.innerHTML = `
                <div class="flex items-center gap-1.5">
                  <i data-lucide="sparkles" class="w-4 h-4 text-sky-500"></i>
                  <span class="text-[#0f172a] text-xs sm:text-sm font-sans font-bold tracking-wide">
                    第 <strong class="text-sky-600">${batchNum}</strong> 批全新抓取
                  </span>
                </div>

                <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 border border-emerald-500/30 text-[11px] font-semibold flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> 全年龄
                </span>

                <span class="px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-700 border border-sky-500/30 text-[11px] font-semibold flex items-center gap-1.5">
                  <span class="w-1.5 h-1.5 rounded-full bg-sky-500"></span> 自动去重
                </span>

                <span class="text-xs text-slate-600 font-medium">共 <strong class="text-[#0f172a] font-bold font-mono">${countInThisBatch}</strong> 张全新作品</span>

                <span class="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                  <i data-lucide="clock" class="w-3.5 h-3.5 text-slate-400"></i> ${batchTime}
                </span>

                <button 
                  onclick="selectBatchImages(${batchNum}, event)" 
                  class="ml-1 px-2.5 py-0.5 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 hover:text-sky-900 transition-all text-[11px] flex items-center gap-1 cursor-pointer active:scale-95"
                  title="全选/取消全选"
                >
                  <i data-lucide="check-square" class="w-3 h-3 text-sky-600"></i>
                  <span>全选本批</span>
                </button>
              `;
              showToast(`成功抓取 ${countInThisBatch} 张新图片 (第 ${batchNum} 批)`, 'success');
            } else {
              badgeEl.innerHTML = `
                <div class="flex items-center gap-1.5">
                  <i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-500"></i>
                  <span class="text-[#0f172a] text-xs sm:text-sm font-sans font-bold tracking-wide">
                    第 <strong class="text-sky-600">${batchNum}</strong> 批检索完成
                  </span>
                </div>
                <span class="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-medium">
                  全网画作已全量收录 / 均已在库中
                </span>
                <span class="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                  <i data-lucide="clock" class="w-3.5 h-3.5 text-slate-400"></i> ${batchTime}
                </span>
              `;
              showToast(`第 ${batchNum} 批已检索完毕 · 暂无新图 (已自动跳过重复图片)`, 'info');
            }
            if (window.lucide) lucide.createIcons({ root: badgeEl });
          }

          renderBatchSwitcher();

        } else if (td.status === 'failed' || td.status === 'empty') {
          clearInterval(pollId);
          AppState.isStreamingBatch = false;
          AppState.streamingTaskId = null;
          AppState.streamingBatchNum = null;
          setButtonsLoading(false);

          const badgeEl = document.getElementById(`batch-badge-${batchNum}`);
          if (td.status === 'empty') {
            showToast(td.progress_message || '暂无更多新图片', 'info');
            if (badgeEl) {
              badgeEl.innerHTML = `
                <div class="flex items-center gap-1.5">
                  <i data-lucide="info" class="w-4 h-4 text-sky-500"></i>
                  <span class="text-[#0f172a] text-xs sm:text-sm font-sans font-bold tracking-wide">
                    第 <strong class="text-sky-600">${batchNum}</strong> 批：${td.progress_message || '暂无更多新图片'}
                  </span>
                </div>
              `;
              if (window.lucide) lucide.createIcons({ root: badgeEl });
            }
          } else {
            showToast(`任务失败: ${td.error_message}`, 'error');
            if (badgeEl) {
              badgeEl.innerHTML = `
                <div class="flex items-center gap-1.5">
                  <i data-lucide="alert-circle" class="w-4 h-4 text-red-500"></i>
                  <span class="text-red-600 text-xs sm:text-sm font-sans font-bold tracking-wide">
                    第 ${batchNum} 批异常: ${td.error_message || '抓取遇到错误'}
                  </span>
                </div>
              `;
              if (window.lucide) lucide.createIcons({ root: badgeEl });
            }
          }
        }
      }
    } catch (err) {
      console.warn('Live stream poll tick error:', err);
    }
  }, pollInterval);
}

// Render Batch Divider with Clean Capsule Styling
function renderBatchDivider(batchNum, count, batchTime, isLive = false, limit = 50) {
  if (isLive) {
    return `
      <!-- ===== 批次独立分界线：正在实时抓取入库 ===== -->
      <div class="batch-capsule-divider highlight-new-batch" id="batch-divider-${batchNum}" data-batch="${batchNum}">
        <div class="batch-capsule-line"></div>
        <div class="batch-capsule-badge" id="batch-badge-${batchNum}">
          <div class="flex items-center gap-1.5">
            <i data-lucide="loader-2" class="w-4 h-4 text-sky-500 animate-spin"></i>
            <span class="text-[#0f172a] text-xs sm:text-sm font-sans font-bold tracking-wide">
              第 <strong class="text-sky-600">${batchNum}</strong> 批全新抓取 · <span id="live-batch-status-text-${batchNum}" class="text-sky-600 font-normal">边抓取边实时展现中...</span>
            </span>
          </div>

          <span class="px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-700 border border-sky-500/30 text-[11px] font-bold font-mono flex items-center gap-1.5">
            <span class="w-1.5 h-1.5 rounded-full bg-sky-500 animate-ping"></span> 实时入库
          </span>

          <span class="text-xs text-slate-600 font-medium">已收录 <strong id="live-batch-count-${batchNum}" class="text-sky-600 font-bold font-mono">${count}</strong> / <span class="font-mono">${limit}</span> 张</span>

          <span class="text-[11px] font-mono text-slate-400 flex items-center gap-1">
            <i data-lucide="clock" class="w-3.5 h-3.5 text-slate-400"></i> ${batchTime}
          </span>
        </div>
      </div>
    `;
  }

  return `
    <!-- ===== 批次独立分界线：位于上一批下方、下一批上方，层次分明 ===== -->
    <div class="batch-capsule-divider" id="batch-divider-${batchNum}" data-batch="${batchNum}">
      <div class="batch-capsule-line"></div>
      <div class="batch-capsule-badge" id="batch-badge-${batchNum}">
        <div class="flex items-center gap-1.5">
          <i data-lucide="sparkles" class="w-4 h-4 text-sky-500"></i>
          <span class="text-[#0f172a] text-xs sm:text-sm font-sans font-bold tracking-wide">
            第 <strong class="text-sky-600">${batchNum}</strong> 批全新抓取
          </span>
        </div>



        <span class="px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-700 border border-sky-500/30 text-[11px] font-semibold flex items-center gap-1.5">
          <span class="w-1.5 h-1.5 rounded-full bg-sky-500"></span> 自动去重
        </span>

        <span class="text-xs text-slate-600 font-medium">共 <strong class="text-[#0f172a] font-bold font-mono">${count}</strong> 张全新作品</span>

        <span class="text-[11px] font-mono text-slate-400 flex items-center gap-1">
          <i data-lucide="clock" class="w-3.5 h-3.5 text-slate-400"></i> ${batchTime}
        </span>

        <button 
          onclick="selectBatchImages(${batchNum}, event)" 
          class="ml-1 px-2.5 py-0.5 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 hover:text-sky-900 transition-all text-[11px] flex items-center gap-1 cursor-pointer active:scale-95"
          title="全选/取消全选"
        >
          <i data-lucide="check-square" class="w-3 h-3 text-sky-600"></i>
          <span>全选本批</span>
        </button>
      </div>
    </div>
  `;
}

// // Single Image Card Generator with Exact Aspect-Ratio & Skeleton Shimmer (Zero Layout Shift)
function renderSingleImageCard(img, imgIdx, batchNum, isAboveFold = false, isLive = false) {
  const isSaved = img.status === 'saved';
  const isSelected = AppState.selectedImageIds.has(img.id);
  const indexNum = img.filename ? img.filename.replace(/\.[^/.]+$/, "") : img.id;
  const imgSource = img.original_source || 'Pixiv';
  const sizeMb = img.file_size ? (img.file_size / (1024*1024)).toFixed(2) + ' MB' : '高清';
  const resText = img.width ? `${img.width} × ${img.height}` : '原图';
  const ratingTag = '';

  // Compute exact aspect ratio to prevent ANY layout shift ("挤开")
  const aspectW = (img.width && img.width > 0) ? img.width : 3;
  const aspectH = (img.height && img.height > 0) ? img.height : 4;
  const ar = `${aspectW} / ${aspectH}`;
  const imgSrc = getMediaUrl(img.thumbnail_url || img.temp_url || img.favorites_url);

  if (AppState.layoutMode === 'single') {
    return `
      <div class="single-feed-card p-5 sm:p-7 ${isLive ? 'live-incoming-card' : 'stagger-item'} endfield-sheen-wrap ${isSaved ? 'is-fav' : ''} ${isSelected ? 'selected' : ''}" data-id="${img.id}" style="--stagger-i: ${imgIdx % 16};">
        <!-- Top Info -->
        <div class="flex items-center justify-between gap-3 mb-4">
          <div class="flex items-center gap-2.5">
            <div 
              class="custom-checkbox ${isSelected ? 'checked' : ''}"
              onclick="toggleSelectImage(${img.id}, !${isSelected})"
              title="选择"
            ></div>
            <span class="px-2.5 py-0.5 rounded-lg bg-sky-50 text-sky-700 border border-sky-200 font-mono text-xs font-bold">#${indexNum}</span>
            ${ratingTag}
            <span class="text-sm font-sans font-bold text-[#0f172a] truncate max-w-[220px] sm:max-w-md">${img.title || img.filename}</span>
          </div>

          <div class="flex items-center gap-2 font-mono text-xs single-card-badges">
            <span class="px-2.5 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-medium">第 <span class="font-mono font-bold">${batchNum}</span> 批</span>
            <span class="px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-sans flex items-center gap-1">
              <i data-lucide="award" class="w-3 h-3 text-sky-500"></i> ${imgSource}
            </span>
            ${isSaved ? `<span class="single-card-fav-badge px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300 font-sans font-bold flex items-center gap-1"><i data-lucide="check" class="w-3.5 h-3.5"></i> 已收藏</span>` : ''}
          </div>
        </div>

        <!-- Image Canvas Frame with Aspect-Ratio & Shimmer Placeholder -->
        <div class="image-canvas-frame p-2 sm:p-4 group cursor-pointer" data-id="${img.id}" onclick="openLightbox(${img.id})">
          <div class="image-aspect-wrapper w-full flex items-center justify-center relative skeleton-shimmer overflow-hidden rounded-xl" style="aspect-ratio: ${ar}; max-height: min(78vh, 850px); max-width: 100%;">
            <img 
              src="${imgSrc}" 
              alt="${img.title || img.filename}"
              ${isAboveFold ? 'loading="eager" fetchpriority="high"' : 'loading="lazy" decoding="async" fetchpriority="low"'}
              class="w-full h-full object-contain rounded-lg transition-opacity duration-300 opacity-0 group-hover:scale-[1.01]"
              onload="handleImageLoaded(this)"
              onerror="handleImageError(this)"
            />
            <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 pointer-events-none">
              <span class="px-4 py-2 rounded-xl bg-black/75 backdrop-blur-md text-white font-mono text-xs border border-white/20 flex items-center gap-2 shadow-2xl">
                <i data-lucide="maximize-2" class="w-4 h-4 text-sky-400"></i> 点击查看大图
              </span>
            </div>
          </div>
        </div>

        <!-- Bottom Actions -->
        <div class="flex items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-200/80">
          <div class="flex items-center gap-3.5 text-xs font-mono text-slate-500">
            <span class="flex items-center gap-1.5"><i data-lucide="maximize" class="w-3.5 h-3.5 text-sky-600"></i> ${resText}</span>
            <span class="flex items-center gap-1.5"><i data-lucide="hard-drive" class="w-3.5 h-3.5 text-slate-400"></i> ${sizeMb}</span>
            ${img.author_name ? `<span class="hidden sm:flex items-center gap-1.5 truncate max-w-[180px]"><i data-lucide="user" class="w-3.5 h-3.5 text-slate-400"></i> 画师: ${img.author_name}</span>` : ''}
          </div>

          <div class="flex items-center gap-2">
            <button 
              onclick="toggleFavoriteSingle(${img.id}, event)" 
              class="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${isSaved ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold' : 'bg-sky-500 hover:bg-sky-600 text-white font-bold shadow-sm'}"
              title="${isSaved ? '点击取消收藏' : '归档收藏至 /favorites/'}"
            >
              <i data-lucide="heart" class="w-3.5 h-3.5 ${isSaved ? 'fill-emerald-600 text-emerald-600' : 'fill-white text-white'}"></i>
              <span>${isSaved ? '已收藏' : '收藏'}</span>
            </button>
            <button 
              onclick="deleteSingleImage(${img.id}, event)" 
              class="p-2.5 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-500 border border-slate-200 transition-all"
              title="删除临时图片"
            >
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
            <a 
              href="${getMediaUrl(img.favorites_url || img.temp_url)}" 
              download="${img.filename}"
              target="_blank"
              class="p-2.5 rounded-xl bg-slate-100 hover:bg-sky-50 text-slate-600 hover:text-sky-600 border border-slate-200 transition-all"
              title="下载原图"
            >
              <i data-lucide="download" class="w-4 h-4"></i>
            </a>
          </div>
        </div>
      </div>
    `;
  }

  // 2-Column Grid or Masonry Layout Card
  return `
    <div 
      class="endfield-grid-card group relative ${isLive ? 'live-incoming-card' : 'stagger-item'} endfield-sheen-wrap cursor-pointer ${isSaved ? 'is-fav' : ''} ${isSelected ? 'selected' : ''}" 
      data-id="${img.id}" 
      style="--stagger-i: ${imgIdx % 16};"
      onclick="openLightbox(${img.id})"
    >
      <div class="image-aspect-wrapper w-full relative overflow-hidden skeleton-shimmer" style="aspect-ratio: ${ar};">
        <img 
          src="${imgSrc}" 
          alt="${img.title || img.filename}"
          ${isAboveFold ? 'loading="eager" fetchpriority="high"' : 'loading="lazy" decoding="async" fetchpriority="low"'}
          class="w-full h-full object-cover transition-opacity duration-300 opacity-0"
          onload="handleImageLoaded(this)"
          onerror="handleImageError(this)"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3 pointer-events-none">
          <div class="flex items-center justify-between">
            <div 
              class="custom-checkbox ${isSelected ? 'checked' : ''} pointer-events-auto"
              onclick="event.stopPropagation(); toggleSelectImage(${img.id}, !${isSelected})"
            ></div>
            <div class="flex items-center gap-1">${ratingTag}</div>
          </div>
          <div class="flex items-center justify-between text-[11px] font-mono text-white/90">
            <span>${resText}</span>
            <span>${sizeMb}</span>
          </div>
        </div>
      </div>

      <div class="p-3 flex flex-col gap-2 border-t border-slate-100 bg-white/95">
        <div class="flex items-center justify-between gap-1.5">
          <span class="text-xs text-slate-800 font-sans font-bold truncate flex-1 group-hover:text-sky-600 transition-colors">${img.title || img.filename}</span>
        </div>
        <div class="flex items-center justify-between text-[11px] font-mono text-slate-500">
          <span class="truncate max-w-[120px] text-slate-600 font-sans">by @${img.author_name || 'Pixiv'}</span>
          <span class="px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-medium">第 <span class="font-mono font-bold">${batchNum}</span> 批</span>
        </div>
        <div class="flex items-center justify-between pt-1 border-t border-slate-100 gap-1.5">
          <button 
            onclick="toggleFavoriteSingle(${img.id}, event)" 
            class="px-3 py-1.5 rounded-lg ${isSaved ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold' : 'bg-slate-100 hover:bg-sky-50 text-slate-700 hover:text-sky-600 border border-slate-200'} font-bold text-xs flex items-center gap-1.5 transition-all flex-1 justify-center"
            title="${isSaved ? '已收藏' : '保存'}"
          >
            <i data-lucide="heart" class="w-3.5 h-3.5 ${isSaved ? 'fill-emerald-600 text-emerald-600' : 'text-slate-400'}"></i>
            <span>${isSaved ? '已收藏' : '保存'}</span>
          </button>
          <button 
            onclick="event.stopPropagation(); openLightbox(${img.id})" 
            class="p-2 rounded-lg bg-slate-100 hover:bg-sky-50 text-slate-600 hover:text-sky-600 border border-slate-200 transition-all"
            title="查看大图"
          >
            <i data-lucide="search" class="w-3.5 h-3.5 text-sky-600"></i>
          </button>
        </div>
      </div>
    </div>
  `;
}

// Render Gallery Feed with Progressive Top-to-Bottom Chunk Loading (Instant Entry & Zero Layout Shift)
function renderGalleryFeed() {
  const container = document.getElementById('gallery-feed-container');
  const emptyState = document.getElementById('gallery-empty-state');
  if (!container) return;

  // Cancel any ongoing progressive render tasks
  if (AppState.progressiveTimer) {
    clearTimeout(AppState.progressiveTimer);
    AppState.progressiveTimer = null;
  }
  if (AppState.progressiveObserver) {
    AppState.progressiveObserver.disconnect();
    AppState.progressiveObserver = null;
  }

  const filtered = (AppState.images || []).filter(img => {
    if (!img) return false;
    if (AppState.galleryStatusFilter === 'pending' && img.status !== 'pending') return false;
    if (AppState.galleryStatusFilter === 'saved' && img.status !== 'saved') return false;
    return true;
  });

  AppState.filteredImages = filtered;

  if (filtered.length === 0 && !AppState.isStreamingBatch) {
    container.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    renderBatchSwitcher();
    return;
  }
  if (emptyState) emptyState.classList.add('hidden');

  container.className = 'w-full flex flex-col gap-0';

  // Group images strictly by batch_number
  const batchMap = new Map();
  filtered.forEach(img => {
    const b = img.batch_number || 1;
    if (!batchMap.has(b)) {
      batchMap.set(b, []);
    }
    batchMap.get(b).push(img);
  });

  // If streaming task is active, ensure its batch is represented
  if (AppState.isStreamingBatch && AppState.streamingBatchNum) {
    if (!batchMap.has(AppState.streamingBatchNum)) {
      batchMap.set(AppState.streamingBatchNum, []);
    }
  }

  const sortedBatches = Array.from(batchMap.keys()).sort((a, b) => a - b);

  let gridClass = 'single-feed-container';
  if (AppState.layoutMode === '2col') {
    gridClass = 'grid-2col-container';
  } else if (AppState.layoutMode === 'masonry') {
    gridClass = 'masonry-container';
  }

  // 1. Build Shell Structure: Batch Dividers & Batch Grid Containers (under 2ms)
  let shellHtml = '';
  sortedBatches.forEach((batchNum, bIdx) => {
    const batchImages = batchMap.get(batchNum) || [];
    const isLive = (AppState.isStreamingBatch && batchNum === AppState.streamingBatchNum);

    let batchTime = '';
    const sampleImgWithTime = batchImages.find(i => i.download_time);
    if (sampleImgWithTime && sampleImgWithTime.download_time) {
      try {
        const dt = new Date(sampleImgWithTime.download_time.replace(' ', 'T'));
        if (!isNaN(dt.getTime())) {
          batchTime = dt.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
        }
      } catch (_) {}
    }
    if (!batchTime) {
      const now = new Date();
      batchTime = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
    }

    if (bIdx > 0 || isLive) {
      shellHtml += renderBatchDivider(batchNum, batchImages.length, batchTime, isLive);
    }

    shellHtml += `<section class="batch-group-section" id="batch-section-${batchNum}" data-batch="${batchNum}">`;
    shellHtml += `<div class="${gridClass}" id="batch-grid-${batchNum}"></div>`;
    shellHtml += `</section>`;
  });

  // Append a sentinel at bottom for progressive scroll observation
  shellHtml += `<div id="gallery-progressive-sentinel" class="w-full h-10 opacity-0 pointer-events-none"></div>`;

  container.innerHTML = shellHtml;
  if (window.lucide) lucide.createIcons({ root: container });

  // 2. Prepare Flattened Ordered Progressive Image List
  const progressiveQueue = [];
  sortedBatches.forEach(batchNum => {
    const batchImages = batchMap.get(batchNum) || [];
    batchImages.forEach((img, imgIdx) => {
      progressiveQueue.push({ img, imgIdx, batchNum });
    });
  });

  // Keep AppState.filteredImages 100% synchronized with the visual batch-by-batch feed order
  AppState.filteredImages = progressiveQueue.map(item => item.img);

  let nextIndex = 0;
  const INITIAL_CHUNK = 16; // Above-the-fold instant render
  const STEP_CHUNK = 16;    // Subsequent on-demand stream chunks

  function renderChunk(count) {
    if (nextIndex >= progressiveQueue.length) return false;
    const end = Math.min(nextIndex + count, progressiveQueue.length);
    const chunkItems = progressiveQueue.slice(nextIndex, end);

    // Group items in this chunk by batch
    const groupedChunk = new Map();
    chunkItems.forEach(item => {
      if (!groupedChunk.has(item.batchNum)) groupedChunk.set(item.batchNum, []);
      groupedChunk.get(item.batchNum).push(item);
    });

    groupedChunk.forEach((items, bNum) => {
      const grid = document.getElementById(`batch-grid-${bNum}`);
      if (!grid) return;
      const htmlChunk = items.map(it => {
        const isAboveFold = (nextIndex + items.indexOf(it) < INITIAL_CHUNK);
        return renderSingleImageCard(it.img, it.imgIdx, it.batchNum, isAboveFold, false);
      }).join('');

      const temp = document.createElement('div');
      temp.innerHTML = htmlChunk;
      const frag = document.createDocumentFragment();
      while (temp.firstChild) {
        frag.appendChild(temp.firstChild);
      }
      grid.appendChild(frag);
      if (window.lucide) {
        lucide.createIcons({ root: grid });
      }
      resolveCachedImages(grid);
    });

    nextIndex = end;
    return nextIndex < progressiveQueue.length;
  }

  // Helper to eagerly populate remaining cards when user jumps directly to later batches
  AppState.renderAllRemaining = function() {
    while (renderChunk(STEP_CHUNK * 2)) {}
  };

  // 3. Render Above-The-Fold Chunk IMMEDIATELY (Instant First View!)
  const hasMore = renderChunk(INITIAL_CHUNK);

  // 4. Smooth On-Demand Streaming on Scroll (Zero CPU hogging, no runaway background timers)
  if (hasMore) {
    const sentinel = document.getElementById('gallery-progressive-sentinel');
    if (sentinel && 'IntersectionObserver' in window) {
      AppState.progressiveObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          const stillMore = renderChunk(STEP_CHUNK);
          if (!stillMore && AppState.progressiveObserver) {
            AppState.progressiveObserver.disconnect();
            AppState.progressiveObserver = null;
          }
        }
      }, { rootMargin: '800px' });
      AppState.progressiveObserver.observe(sentinel);
    } else {
      // Fallback if IntersectionObserver is unsupported
      while (renderChunk(STEP_CHUNK * 2)) {}
    }
  }

  renderBatchSwitcher();
}




// ==========================================
// Batch Selection & Image Operations
// ==========================================

// Keep track of ongoing favorite toggle operations to avoid duplicate requests
const _pendingFavoriteToggles = new Set();

function updateGalleryCounters() {
  const images = AppState.images || [];
  const candCount = images.filter(i => i.status === 'pending').length;
  const favCount = images.filter(i => i.status === 'saved').length;

  const candEl = document.getElementById('gallery-count-candidates');
  if (candEl) candEl.innerText = candCount;
  const favEl = document.getElementById('gallery-count-favorites');
  if (favEl) favEl.innerText = favCount;
  const tabAll = document.getElementById('tab-cnt-all');
  if (tabAll) tabAll.innerText = images.length;
  const tabPending = document.getElementById('tab-cnt-pending');
  if (tabPending) tabPending.innerText = candCount;
  const tabSaved = document.getElementById('tab-cnt-saved');
  if (tabSaved) tabSaved.innerText = favCount;
}

function updateCardFavoriteState(imageId, isSaved) {
  const cards = document.querySelectorAll(`[data-id="${imageId}"]`);
  cards.forEach(card => {
    // 1. Toggle is-fav class on card
    card.classList.toggle('is-fav', isSaved);

    // 2. Single layout card
    if (card.classList.contains('single-feed-card')) {
      const btn = card.querySelector('button[onclick*="toggleFavoriteSingle"]');
      if (btn) {
        if (isSaved) {
          btn.className = 'px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold';
          btn.title = '点击取消收藏';
          btn.innerHTML = `<i data-lucide="heart" class="w-3.5 h-3.5 fill-emerald-600 text-emerald-600 heart-pop"></i><span>已收藏</span>`;
        } else {
          btn.className = 'px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all bg-sky-500 hover:bg-sky-600 text-white font-bold shadow-sm';
          btn.title = '归档收藏至 /favorites/';
          btn.innerHTML = `<i data-lucide="heart" class="w-3.5 h-3.5 fill-white text-white"></i><span>收藏</span>`;
        }
        if (window.lucide) lucide.createIcons({ root: btn });
      }

      // Top badge in single feed card
      const badgeWrap = card.querySelector('.single-card-badges') || card.querySelector('.flex.items-center.gap-2.font-mono.text-xs');
      if (badgeWrap) {
        let favBadge = badgeWrap.querySelector('.single-card-fav-badge');
        if (isSaved && !favBadge) {
          favBadge = document.createElement('span');
          favBadge.className = 'single-card-fav-badge fav-badge-appear px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300 font-sans font-bold flex items-center gap-1';
          favBadge.innerHTML = `<i data-lucide="check" class="w-3.5 h-3.5"></i> 已收藏`;
          badgeWrap.appendChild(favBadge);
          if (window.lucide) lucide.createIcons({ root: favBadge });
        } else if (!isSaved && favBadge) {
          favBadge.remove();
        }
      }
    }

    // 3. Grid / Masonry layout card
    if (card.classList.contains('endfield-grid-card')) {
      const btn = card.querySelector('button[onclick*="toggleFavoriteSingle"]');
      if (btn) {
        if (isSaved) {
          btn.className = 'px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold font-bold text-xs flex items-center gap-1.5 transition-all flex-1 justify-center';
          btn.title = '已收藏';
          btn.innerHTML = `<i data-lucide="heart" class="w-3.5 h-3.5 fill-emerald-600 text-emerald-600 heart-pop"></i><span>已收藏</span>`;
        } else {
          btn.className = 'px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-sky-50 text-slate-700 hover:text-sky-600 border border-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all flex-1 justify-center';
          btn.title = '保存';
          btn.innerHTML = `<i data-lucide="heart" class="w-3.5 h-3.5 text-slate-400"></i><span>保存</span>`;
        }
        if (window.lucide) lucide.createIcons({ root: btn });
      }
    }

    // 4. Smooth fade out if active filter excludes this status
    const shouldHide = (AppState.galleryStatusFilter === 'pending' && isSaved) || 
                       (AppState.galleryStatusFilter === 'saved' && !isSaved);
    if (shouldHide) {
      setTimeout(() => {
        card.style.transition = 'opacity 0.28s cubic-bezier(0.4, 0, 0.2, 1), transform 0.28s cubic-bezier(0.4, 0, 0.2, 1)';
        card.style.opacity = '0';
        card.style.transform = 'scale(0.95)';
        setTimeout(() => {
          card.remove();
          const container = document.getElementById('gallery-feed-container');
          if (container && container.children.length === 0) {
            renderGalleryFeed();
          }
        }, 280);
      }, 250);
    }
  });
}

// Toggle Single Image Favorite with Zero Screen Flash & Instant Micro-Feedback
async function toggleFavoriteImage(imageId) {
  if (!AppState.currentUser) {
    showToast('请先登录后操作收藏夹', 'info');
    openAuthModal('login');
    return;
  }
  if (_pendingFavoriteToggles.has(imageId)) return;
  const img = (AppState.images && AppState.images.find(i => i.id === imageId)) || (AppState.favoriteImages && AppState.favoriteImages.find(i => i.id === imageId));
  if (!img) return;

  _pendingFavoriteToggles.add(imageId);
  const wasSaved = img.status === 'saved';
  const targetSaved = !wasSaved;
  const method = wasSaved ? 'DELETE' : 'POST';

  // 1. Optimistic In-Place UI Update (0ms latency, zero screen redraw/flicker)
  img.status = targetSaved ? 'saved' : 'pending';
  updateCardFavoriteState(imageId, targetSaved);
  updateGalleryCounters();
  showToast(targetSaved ? '已收藏' : '已取消收藏', 'success');

  // If Lightbox is currently open on this image, sync lightbox state
  if (AppState.lightboxIndex >= 0) {
    const list = getActiveLightboxList();
    if (list[AppState.lightboxIndex] && list[AppState.lightboxIndex].id === imageId) {
      updateLightboxContent();
    }
  }

  // 2. Perform backend persistence in background
  try {
    const res = await apiFetch(`${API_BASE}/api/images/${imageId}/favorite`, { method });
    if (!res.ok) throw new Error('操作失败');
  } catch (e) {
    // Graceful rollback on network or server failure
    img.status = wasSaved ? 'saved' : 'pending';
    updateCardFavoriteState(imageId, wasSaved);
    updateGalleryCounters();
    if (AppState.lightboxIndex >= 0) {
      const list = getActiveLightboxList();
      if (list[AppState.lightboxIndex] && list[AppState.lightboxIndex].id === imageId) {
        updateLightboxContent();
      }
    }
    showToast('操作失败: ' + e.message, 'error');
  } finally {
    _pendingFavoriteToggles.delete(imageId);
  }
}

// Delete Single Image with In-Place Smooth Transition
async function deleteSingleImage(imageId, event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  try {
    const res = await apiFetch(`${API_BASE}/api/images/${imageId}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('删除失败');

    AppState.images = AppState.images.filter(i => i.id !== imageId);
    if (AppState.filteredImages) {
      AppState.filteredImages = AppState.filteredImages.filter(i => i.id !== imageId);
    }
    AppState.selectedImageIds.delete(imageId);
    showToast('图片已删除', 'info');

    updateGalleryCounters();
    updateBatchActionBar();

    const cards = document.querySelectorAll(`[data-id="${imageId}"]`);
    if (cards.length > 0) {
      cards.forEach(card => {
        card.style.transition = 'opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1), transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)';
        card.style.opacity = '0';
        card.style.transform = 'scale(0.92)';
        setTimeout(() => {
          card.remove();
          const container = document.getElementById('gallery-feed-container');
          if (container && container.children.length === 0) {
            renderGalleryFeed();
          }
        }, 250);
      });
    } else {
      renderGalleryFeed();
    }
  } catch (e) {
    showToast(e.message, 'error');
  }
}

// In-Place Select / Deselect Image
function toggleSelectImage(imageId, checked) {
  if (checked) {
    AppState.selectedImageIds.add(imageId);
  } else {
    AppState.selectedImageIds.delete(imageId);
  }
  updateBatchActionBar();

  const cards = document.querySelectorAll(`[data-id="${imageId}"]`);
  cards.forEach(card => {
    card.classList.toggle('selected', checked);
    const cb = card.querySelector('.custom-checkbox');
    if (cb) {
      cb.classList.toggle('checked', checked);
      if (card.classList.contains('single-feed-card')) {
        cb.setAttribute('onclick', `toggleSelectImage(${imageId}, ${!checked})`);
      } else {
        cb.setAttribute('onclick', `event.stopPropagation(); toggleSelectImage(${imageId}, ${!checked})`);
      }
    }
  });
}

function selectAllImages(selectAll) {
  const visible = AppState.filteredImages || AppState.images;

  if (selectAll) {
    visible.forEach(i => AppState.selectedImageIds.add(i.id));
  } else {
    AppState.selectedImageIds.clear();
  }
  updateBatchActionBar();

  const container = document.getElementById('gallery-feed-container');
  if (container) {
    container.querySelectorAll('.single-feed-card, .endfield-grid-card').forEach(card => {
      const idStr = card.getAttribute('data-id');
      if (!idStr) return;
      const id = parseInt(idStr, 10);
      card.classList.toggle('selected', selectAll);
      const cb = card.querySelector('.custom-checkbox');
      if (cb) {
        cb.classList.toggle('checked', selectAll);
        if (card.classList.contains('single-feed-card')) {
          cb.setAttribute('onclick', `toggleSelectImage(${id}, ${!selectAll})`);
        } else {
          cb.setAttribute('onclick', `event.stopPropagation(); toggleSelectImage(${id}, ${!selectAll})`);
        }
      }
    });
  }
}

function updateBatchActionBar() {
  const floatingBar = document.getElementById('floating-batch-bar');
  const countBadge = document.getElementById('floating-selected-count');
  if (!floatingBar || !countBadge) return;

  const count = AppState.selectedImageIds.size;
  if (count > 0) {
    floatingBar.classList.remove('hidden');
    floatingBar.classList.add('flex');
    countBadge.innerText = `已选 ${count} 张`;
  } else {
    floatingBar.classList.add('hidden');
    floatingBar.classList.remove('flex');
  }
}

async function batchSaveSelected() {
  const ids = Array.from(AppState.selectedImageIds);
  if (ids.length === 0) return;

  try {
    const res = await apiFetch(`${API_BASE}/api/images/batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image_ids: ids, action: 'save' })
    });
    if (!res.ok) throw new Error('批量收藏失败');

    const data = await res.json();
    showToast(`已成功批量收藏 ${data.count} 张图片`, 'success');

    AppState.images.forEach(img => {
      if (ids.includes(img.id)) img.status = 'saved';
    });
    AppState.selectedImageIds.clear();
    updateBatchActionBar();
    updateGalleryCounters();

    // In-place update for cards
    ids.forEach(id => updateCardFavoriteState(id, true));

    if (AppState.galleryStatusFilter === 'pending') {
      renderGalleryFeed();
    }
  } catch (e) {
    showToast(e.message, 'error');
  }
}

async function batchDeleteSelected() {
  const ids = Array.from(AppState.selectedImageIds);
  if (ids.length === 0) return;

  try {
    const res = await apiFetch(`${API_BASE}/api/images/batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image_ids: ids, action: 'delete' })
    });
    if (!res.ok) throw new Error('批量删除失败');

    const data = await res.json();
    showToast(`已删除 ${data.count} 张图片`, 'info');

    AppState.images = AppState.images.filter(img => !ids.includes(img.id));
    AppState.selectedImageIds.clear();
    updateBatchActionBar();
    updateGalleryCounters();

    ids.forEach(id => {
      const cards = document.querySelectorAll(`[data-id="${id}"]`);
      cards.forEach(c => {
        c.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
        c.style.opacity = '0';
        c.style.transform = 'scale(0.92)';
        setTimeout(() => c.remove(), 250);
      });
    });

    setTimeout(() => {
      const container = document.getElementById('gallery-feed-container');
      if (container && container.children.length === 0) {
        renderGalleryFeed();
      }
    }, 260);
  } catch (e) {
    showToast(e.message, 'error');
  }
}


// Cleanup Modal
function openCleanupModal() {
  const modal = document.getElementById('cleanup-modal');
  const name1 = document.getElementById('modal-char-name');
  if (name1) name1.innerText = AppState.currentCharacter || '';
  const name2 = document.getElementById('modal-char-name-2');
  if (name2) name2.innerText = AppState.currentCharacter || '';
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      modal.classList.add('is-open');
    });
  }
}

function closeCleanupModal() {
  const modal = document.getElementById('cleanup-modal');
  if (modal) {
    modal.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    setTimeout(() => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }, 260);
  }
}

async function confirmCleanup() {
  const char = AppState.currentCharacter;
  if (!char) return;

  const btn = document.getElementById('btn-confirm-cleanup');
  if (btn) {
    btn.disabled = true;
    btn.innerText = '正在清理临时文件...';
  }

  try {
    const res = await apiFetch(`${API_BASE}/api/storage/clean-temp/${encodeURIComponent(char)}`, { method: 'POST' });
    if (!res.ok) throw new Error('清理失败');
    const data = await res.json();

    closeCleanupModal();
    showToast(data.message, 'success');
    await loadCharacterImages(char);
  } catch (e) {
    showToast(e.message, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerText = '确认清理';
    }
  }
}


// Fullscreen Lightbox with Synchronized Filtered List & Exact ID Matching
function getActiveLightboxList() {
  if (AppState.currentView === 'favorites') {
    return AppState.favoriteImages || [];
  }
  if (AppState.filteredImages && AppState.filteredImages.length > 0) {
    return AppState.filteredImages;
  }
  return AppState.images || [];
}

function openLightbox(identifier, event) {
  if (event && typeof event.stopPropagation === 'function') {
    event.stopPropagation();
  }

  // 1. Resolve exact target image ID (supports number, numeric string, or DOM/event object)
  let targetId = null;
  if (typeof identifier === 'number' && !isNaN(identifier)) {
    targetId = identifier;
  } else if (typeof identifier === 'string' && /^\d+$/.test(identifier.trim())) {
    targetId = parseInt(identifier.trim(), 10);
  } else if (identifier && typeof identifier === 'object') {
    const el = identifier.target ? identifier.target.closest('[data-id]') : (identifier.closest ? identifier.closest('[data-id]') : null);
    if (el && el.getAttribute('data-id')) {
      targetId = parseInt(el.getAttribute('data-id'), 10);
    }
  }

  // 2. Fetch active view list
  let list = getActiveLightboxList();
  if (!list || list.length === 0) {
    if (AppState.currentView === 'favorites') {
      list = AppState.favoriteImages || [];
    } else {
      list = (AppState.filteredImages && AppState.filteredImages.length > 0) ? AppState.filteredImages : (AppState.images || []);
    }
  }

  if (!list || list.length === 0) return;

  let index = -1;

  // Exact ID matching against list
  if (targetId !== null) {
    index = list.findIndex(i => i && Number(i.id) === targetId);

    // If target is not in current list (e.g. streaming or out-of-sync filter), search in global image pool
    if (index === -1) {
      const fullPool = (AppState.currentView === 'favorites')
        ? (AppState.favoriteImages || [])
        : (AppState.images || []);
      const found = fullPool.find(i => i && Number(i.id) === targetId);
      if (found) {
        list.push(found);
        index = list.length - 1;
      }
    }
  }

  // Fallback to array index ONLY when NO targetId was given
  if (index === -1) {
    if (targetId === null && typeof identifier === 'number' && identifier >= 0 && identifier < list.length) {
      index = identifier;
    } else {
      index = 0;
    }
  }

  AppState.lightboxIndex = index;
  const modal = document.getElementById('lightbox-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.classList.add('modal-open');
    updateLightboxContent();
    requestAnimationFrame(() => {
      modal.classList.add('is-open');
    });
  }
}

function closeLightbox() {
  const modal = document.getElementById('lightbox-modal');
  if (modal) {
    modal.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    setTimeout(() => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }, 260);
  }
}

function updateLightboxContent() {
  const list = getActiveLightboxList();
  if (list.length === 0) {
    closeLightbox();
    return;
  }
  if (AppState.lightboxIndex >= list.length) {
    AppState.lightboxIndex = list.length - 1;
  }
  const img = list[AppState.lightboxIndex];
  if (!img) return;

  const isSaved = img.status === 'saved';
  const lbImg = document.getElementById('lb-img');
  if (lbImg) lbImg.src = getMediaUrl(img.favorites_url || img.temp_url || img.thumbnail_url);

  const titleEl = document.getElementById('lb-title');
  if (titleEl) titleEl.innerText = img.title || img.filename;

  const authorEl = document.getElementById('lb-author');
  if (authorEl) authorEl.innerText = img.author_name ? `画师: ${img.author_name}` : (img.copyright_info || '');

  const badgeEl = document.getElementById('lb-index-badge');
  if (badgeEl) badgeEl.innerText = `#${img.filename.replace(/\.[^/.]+$/, "")}`;

  const resEl = document.getElementById('lb-res');
  if (resEl) resEl.innerText = img.width ? `${img.width} × ${img.height}` : '原图';

  const sizeEl = document.getElementById('lb-size');
  if (sizeEl) sizeEl.innerText = img.file_size ? `${(img.file_size / (1024*1024)).toFixed(2)} MB` : '';

  const srcBadge = document.getElementById('lb-source-badge');
  if (srcBadge) srcBadge.innerText = img.original_source || 'Pixiv';
  
  const srcLink = document.getElementById('lb-source-link');
  if (srcLink) {
    srcLink.href = img.source_url || '#';
    srcLink.style.display = img.source_url ? 'inline-flex' : 'none';
  }

  const downloadBtn = document.getElementById('lb-btn-download');
  if (downloadBtn) {
    downloadBtn.href = `${API_BASE}/api/images/${img.id}/download`;
    downloadBtn.download = `${img.filename}`;
  }

  const saveBtn = document.getElementById('lb-btn-save');
  const saveText = document.getElementById('lb-save-text');
  if (saveBtn && saveText) {
    if (isSaved) {
      saveBtn.className = 'px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md transition-all';
      saveText.innerText = '已收藏 (S)';
    } else {
      saveBtn.className = 'px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md transition-all';
      saveText.innerText = '保存 (S)';
    }
  }
}

function lbNext() {
  const list = getActiveLightboxList();
  if (list.length === 0) return;
  AppState.lightboxIndex = (AppState.lightboxIndex + 1) % list.length;
  updateLightboxContent();
}

function lbPrev() {
  const list = getActiveLightboxList();
  if (list.length === 0) return;
  AppState.lightboxIndex = (AppState.lightboxIndex - 1 + list.length) % list.length;
  updateLightboxContent();
}

async function lbToggleFavorite() {
  if (!AppState.currentUser) {
    showToast('请先登录后操作收藏夹', 'info');
    openAuthModal('login');
    return;
  }
  const list = getActiveLightboxList();
  const img = list[AppState.lightboxIndex];
  if (!img) return;
  await toggleFavoriteImage(img.id);
  updateLightboxContent();
}

async function lbDeleteCurrent() {
  const list = getActiveLightboxList();
  const img = list[AppState.lightboxIndex];
  if (!img) return;

  if (AppState.currentView === 'favorites') {
    await deleteFavoriteImage(img.id);
  } else {
    await deleteSingleImage(img.id);
  }

  const updatedList = getActiveLightboxList();
  if (updatedList.length > 0) {
    AppState.lightboxIndex = Math.min(AppState.lightboxIndex, updatedList.length - 1);
    updateLightboxContent();
  } else {
    closeLightbox();
  }
}


// Keyboard Shortcuts
document.addEventListener('keydown', (e) => {
  const modal = document.getElementById('lightbox-modal');
  const isOpen = modal && !modal.classList.contains('hidden');

  if (isOpen) {
    if (e.key === 'ArrowRight') lbNext();
    else if (e.key === 'ArrowLeft') lbPrev();
    else if (e.key === 'Escape') closeLightbox();
    else if (e.key === 's' || e.key === 'S') lbToggleFavorite();
    else if (e.key === 'Delete' || e.key === 'Backspace') lbDeleteCurrent();
  }
});

// Mobile Touch Swipe Gestures for Lightbox
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;

document.addEventListener('touchstart', (e) => {
  const modal = document.getElementById('lightbox-modal');
  if (modal && !modal.classList.contains('hidden')) {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }
}, { passive: true });

document.addEventListener('touchend', (e) => {
  const modal = document.getElementById('lightbox-modal');
  if (modal && !modal.classList.contains('hidden')) {
    touchEndX = e.changedTouches[0].screenX;
    touchEndY = e.changedTouches[0].screenY;
    handleLightboxSwipe();
  }
}, { passive: true });

function handleLightboxSwipe() {
  const diffX = touchEndX - touchStartX;
  const diffY = touchEndY - touchStartY;
  // If horizontal swipe is prominent (> 40px)
  if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY) * 1.3) {
    if (diffX < 0) {
      lbNext(); // Swipe left -> Next image
    } else {
      lbPrev(); // Swipe right -> Previous image
    }
  } else if (diffY > 75 && Math.abs(diffY) > Math.abs(diffX) * 1.4) {
    // Vertical swipe down -> dismiss lightbox
    closeLightbox();
  }
}

// ==========================================================================
// CHARACTERS LIBRARY & QUICK CRAWL MODAL SYSTEM
// ==========================================================================

function getGameMeta(gameKey) {
  switch (gameKey) {
    case 'blue_archive':
      return { title: '蔚蓝档案', badgeClass: 'game-badge game-badge-blue_archive', dotClass: 'bg-sky-400' };
    case 'wuthering_waves':
      return { title: '鸣潮', badgeClass: 'game-badge game-badge-wuthering_waves', dotClass: 'bg-amber-400' };
    case 'endfield':
      return { title: '终末地', badgeClass: 'game-badge game-badge-endfield', dotClass: 'bg-yellow-400' };
    default:
      return { title: '经典收录', badgeClass: 'game-badge game-badge-other', dotClass: 'bg-slate-400' };
  }
}

function setGameCategoryFilter(game) {
  AppState.activeGameFilter = game || 'all';
  
  ['all', 'blue_archive', 'wuthering_waves', 'endfield'].forEach(g => {
    const btn = document.getElementById(`game-tab-${g}`);
    if (btn) {
      if (g === AppState.activeGameFilter) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    }
  });

  renderFilteredCharacters();
}

function filterCharactersByKeyword(query) {
  AppState.characterKeyword = (query || '').trim().toLowerCase();
  renderFilteredCharacters();
}

async function loadCharactersList(force = false) {
  const grid = document.getElementById('characters-grid');
  if (!grid) return;

  const now = Date.now();
  if (!force && AppState.cachedCharacters && AppState.cachedCharacters.length > 0 && (now - AppState.charactersLastLoaded < 60000)) {
    return;
  }

  try {
    const res = await apiFetch(`${API_BASE}/api/characters`);
    if (!res.ok) return;
    const chars = await res.json();
    AppState.cachedCharacters = chars || [];
    AppState.charactersLastLoaded = Date.now();

    // Update counts across game tabs
    const countAll = chars.length;
    const countBA = chars.filter(c => c.game === 'blue_archive').length;
    const countWW = chars.filter(c => c.game === 'wuthering_waves').length;
    const countEnd = chars.filter(c => c.game === 'endfield').length;

    const elAll = document.getElementById('count-all');
    if (elAll) elAll.innerText = countAll;
    const elBA = document.getElementById('count-blue_archive');
    if (elBA) elBA.innerText = countBA;
    const elWW = document.getElementById('count-wuthering_waves');
    if (elWW) elWW.innerText = countWW;
    const elEnd = document.getElementById('count-endfield');
    if (elEnd) elEnd.innerText = countEnd;
    const elBadge = document.getElementById('char-total-count-badge');
    if (elBadge) elBadge.innerText = `已收录 ${countAll} 位角色`;

    renderFilteredCharacters();
  } catch (e) {
    console.error('Failed to load characters:', e);
  }
}

function renderFilteredCharacters() {
  const grid = document.getElementById('characters-grid');
  if (!grid) return;

  let list = AppState.cachedCharacters || [];

  // Filter by game
  if (AppState.activeGameFilter && AppState.activeGameFilter !== 'all') {
    list = list.filter(c => c.game === AppState.activeGameFilter);
  }

  // Filter by keyword
  if (AppState.characterKeyword) {
    const kw = AppState.characterKeyword;
    list = list.filter(c => {
      const matchName = (c.name || '').toLowerCase().includes(kw);
      const matchSlug = (c.slug || '').toLowerCase().includes(kw);
      const matchAliases = (c.aliases || '').toLowerCase().includes(kw);
      return matchName || matchSlug || matchAliases;
    });
  }

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-20 text-center text-slate-500 font-medium text-xs flex flex-col items-center gap-3">
        <div class="w-14 h-14 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 text-2xl mb-1 shadow-sm">
          <i data-lucide="image" class="w-7 h-7 text-sky-500"></i>
        </div>
        <h4 class="text-[#0f172a] font-sans font-bold font-bold text-base">角色库暂无已抓取角色</h4>
        <p class="text-slate-600 max-w-md leading-relaxed text-xs font-sans">
          仅显示已抓取过图片的角色。<br>
          可在首页搜索或挑选角色开始抓取图片。
        </p>
        <div class="flex items-center gap-2 mt-2 flex-wrap justify-center">
          <button onclick="openGameRosterModal('wuthering_waves')" class="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition-all shadow-sm active:scale-95">
            挑选鸣潮角色
          </button>
          <button onclick="openGameRosterModal('blue_archive')" class="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-bold transition-all shadow-sm active:scale-95">
            挑选蔚蓝档案角色
          </button>
          <button onclick="openGameRosterModal('endfield')" class="px-3.5 py-2 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 text-xs font-bold transition-all shadow-sm active:scale-95">
            挑选终末地角色
          </button>
        </div>
      </div>
    `;
    lucide.createIcons({ root: grid });
    return;
  }

  grid.innerHTML = list.map((c, cIdx) => {
    const gameMeta = getGameMeta(c.game);
    const fallbackAvatar = `/static/avatars/${c.slug}.svg`;
    const avatarSrc = c.avatar_url ? getMediaUrl(c.avatar_url) : fallbackAvatar;

    return `
      <div 
        onclick="openCharacterGallery('${c.name}')"
        id="character-card-${c.id}"
        data-char-id="${c.id}"
        class="character-card-masonry p-3.5 flex flex-col gap-3 relative cursor-pointer group stagger-item endfield-sheen-wrap"
        style="--stagger-i: ${cIdx % 24};"
      >
        <!-- Adaptive Cover Image Container (Natural Aspect Ratio) -->
        <div class="character-cover-wrap">
          <img 
            src="${avatarSrc}" 
            alt="${c.name}" 
            loading="lazy"
            onerror="this.src='${fallbackAvatar}'"
            class="character-cover-img" 
          />
          
          <!-- Game Category Pill -->
          <div class="absolute top-2 left-2 z-10">
            <span class="${gameMeta.badgeClass} shadow-md backdrop-blur-md">
              <span class="w-1.5 h-1.5 rounded-full ${gameMeta.dotClass}"></span>
              ${gameMeta.title}
            </span>
          </div>

          <!-- Quick Action Buttons on Hover -->
          <div class="absolute top-2 right-2 z-10 flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
            <button 
              onclick="deleteCharacterRecord(${c.id}, '${c.name}', event)"
              class="p-1.5 rounded-lg bg-black/70 hover:bg-red-500 text-white/70 hover:text-white backdrop-blur-md border border-white/10 transition-all"
              title="清理未收藏的临时候选图"
            >
              <i data-lucide="trash-2" class="w-3 h-3"></i>
            </button>
          </div>
        </div>

        <!-- Character Details & Stats -->
        <div class="flex flex-col gap-1">
          <div class="flex items-center justify-between gap-1">
            <h4 class="text-sm font-sans font-bold font-bold text-[#0f172a] group-hover:text-sky-600 transition-colors truncate">${c.name}</h4>
          </div>
          
          <div class="flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span>候选: <strong class="text-sky-700">${c.total_candidates}</strong></span>
            <span>收藏: <strong class="text-emerald-700 font-bold">${c.total_favorites}</strong></span>
          </div>

          <!-- Quick Crawl Action Trigger Button -->
          <button 
            type="button"
            onclick="openQuickCrawlModal('${c.name}', event)"
            class="w-full mt-1.5 py-1.5 px-2 rounded-xl bg-sky-50 hover:bg-sky-500 text-sky-700 hover:text-white border border-sky-200 flex items-center justify-center gap-1.5 font-bold cursor-pointer transition-all shadow-sm text-xs"
            title="加抓图片"
          >
            <i data-lucide="zap" class="w-3.5 h-3.5 fill-current"></i>
            <span>加抓</span>
          </button>
        </div>
      </div>
    `;
  }).join('');

  lucide.createIcons({ root: grid });
}

// ==========================================================================
// GAME ROSTER SELECTOR MODAL SYSTEM
// ==========================================================================
async function openGameRosterModal(gameKey) {
  const modal = document.getElementById('modal-game-roster');
  const card = document.getElementById('modal-game-roster-card');
  if (!modal || !card) return;

  AppState.rosterGame = gameKey || 'wuthering_waves';
  AppState.rosterKeyword = '';

  const searchInput = document.getElementById('roster-search-input');
  if (searchInput) searchInput.value = '';

  modal.classList.remove('hidden');
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => {
    modal.classList.remove('opacity-0');
    modal.classList.add('is-open');
    card.classList.remove('scale-95');
    card.classList.add('scale-100');
  });

  await switchRosterGame(AppState.rosterGame);
}

function closeGameRosterModal() {
  const modal = document.getElementById('modal-game-roster');
  const card = document.getElementById('modal-game-roster-card');
  if (!modal || !card) return;

  modal.classList.remove('is-open');
  modal.classList.add('opacity-0');
  card.classList.remove('scale-100');
  card.classList.add('scale-95');
  document.body.classList.remove('modal-open');
  setTimeout(() => {
    modal.classList.add('hidden');
  }, 260);
}

async function switchRosterGame(gameKey) {
  AppState.rosterGame = gameKey;

  // Update tabs
  ['wuthering_waves', 'blue_archive', 'endfield'].forEach(g => {
    const tabId = g === 'wuthering_waves' ? 'roster-tab-ww' : g === 'blue_archive' ? 'roster-tab-ba' : 'roster-tab-endfield';
    const tab = document.getElementById(tabId);
    if (tab) {
      if (g === gameKey) tab.classList.add('active');
      else tab.classList.remove('active');
    }
  });

  // Update Header
  const titleEl = document.getElementById('roster-modal-title');
  const iconEl = document.getElementById('roster-game-icon');
  if (gameKey === 'wuthering_waves') {
    if (titleEl) titleEl.innerHTML = `鸣潮 · 角色图鉴`;
    if (iconEl) {
      iconEl.className = 'w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center font-bold text-amber-600 text-lg shadow-sm';
      iconEl.innerHTML = '<i data-lucide="zap" class="w-5 h-5 text-amber-600"></i>';
      if (window.lucide) lucide.createIcons({ root: iconEl });
    }
  } else if (gameKey === 'blue_archive') {
    if (titleEl) titleEl.innerHTML = `蔚蓝档案 · 角色图鉴`;
    if (iconEl) {
      iconEl.className = 'w-11 h-11 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center font-bold text-sky-600 text-lg shadow-sm';
      iconEl.innerHTML = '<i data-lucide="crosshair" class="w-5 h-5 text-sky-600"></i>';
      if (window.lucide) lucide.createIcons({ root: iconEl });
    }
  } else {
    if (titleEl) titleEl.innerHTML = `终末地 · 角色图鉴`;
    if (iconEl) {
      iconEl.className = 'w-11 h-11 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center font-bold text-orange-600 text-lg shadow-sm';
      iconEl.innerHTML = '<i data-lucide="shield" class="w-5 h-5 text-orange-600"></i>';
      if (window.lucide) lucide.createIcons({ root: iconEl });
    }
  }

  // Fetch from API
  try {
    const res = await apiFetch(`${API_BASE}/api/characters/catalog?game=${gameKey}`);
    if (res.ok) {
      const data = await res.json();
      AppState.rosterCatalog = data || [];
      const badgeEl = document.getElementById('roster-total-badge');
      if (badgeEl) badgeEl.innerText = `${data.length} 位角色`;
      renderRosterCharacters();
    }
  } catch (e) {
    console.error('Failed to load roster catalog:', e);
  }
}

function filterRosterCharacters(keyword) {
  AppState.rosterKeyword = (keyword || '').trim().toLowerCase();
  renderRosterCharacters();
}

function renderRosterCharacters() {
  const container = document.getElementById('roster-chars-grid');
  if (!container) return;

  let list = AppState.rosterCatalog || [];
  if (AppState.rosterKeyword) {
    const kw = AppState.rosterKeyword;
    list = list.filter(c => {
      const matchName = (c.name || '').toLowerCase().includes(kw);
      const matchSlug = (c.slug || '').toLowerCase().includes(kw);
      const matchAliases = Array.isArray(c.aliases) ? c.aliases.some(a => a.toLowerCase().includes(kw)) : false;
      return matchName || matchSlug || matchAliases;
    });
  }

  if (list.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-16 text-center text-slate-500 font-medium text-xs flex flex-col items-center gap-2">
        <i data-lucide="inbox" class="w-8 h-8 text-slate-600"></i>
        <span>未找到匹配的角色</span>
      </div>
    `;
    lucide.createIcons({ root: container });
    return;
  }

  container.innerHTML = list.map((c, cIdx) => {
    const fallbackAvatar = `${API_BASE}/static/avatars/${c.slug}.svg`;
    const avatarSrc = c.avatar_url ? getMediaUrl(c.avatar_url) : fallbackAvatar;
    const isCrawled = Boolean(c.has_crawled || c.is_crawled || (c.total_candidates && c.total_candidates > 0));

    return `
      <div 
        onclick="openQuickCrawlModal('${c.name}', event)"
        class="roster-char-card roster-char-item group relative stagger-item endfield-sheen-wrap"
        style="--stagger-i: ${cIdx % 25};"
      >
        <div class="roster-char-card-media relative overflow-hidden bg-slate-100 border border-slate-200 shadow-sm">
          <img 
            src="${avatarSrc}" 
            alt="${c.name}" 
            loading="lazy"
            onerror="this.src='${fallbackAvatar}'"
            class="group-hover:scale-105 transition-transform duration-200" 
          />
          ${isCrawled ? `
            <div class="roster-badge-crawled">
              <i data-lucide="check-circle" class="w-3 h-3 text-white"></i>
              <span>${c.total_candidates > 0 ? `${c.total_candidates}图` : '已收录'}</span>
            </div>
          ` : `
            <div class="roster-badge-uncrawled">
              <i data-lucide="sparkles" class="w-3 h-3 text-sky-500"></i>
              <span>未收录</span>
            </div>
          `}
        </div>

        <div class="roster-char-card-body flex flex-col gap-1.5 shrink-0 pt-1">
          <div class="flex items-center justify-between gap-1">
            <h4 class="text-xs sm:text-sm font-sans font-bold text-[#0f172a] group-hover:text-sky-600 transition-colors truncate tracking-tight">${c.name}</h4>
            <span class="text-[9px] sm:text-[10px] font-mono text-slate-400 font-bold shrink-0 uppercase tracking-tight">${c.slug || ''}</span>
          </div>

          <div class="pt-1.5 flex items-center justify-between gap-1.5 border-t border-slate-100 text-[10px] font-mono shrink-0 mt-0.5">
            ${isCrawled ? `
              <button 
                type="button"
                onclick="event.stopPropagation(); closeGameRosterModal(); openCharacterGallery('${c.name}')" 
                class="roster-action-btn-gallery flex-1 flex items-center justify-center gap-1 py-1"
                title="进入画廊"
              >
                <i data-lucide="image" class="w-3 h-3 text-sky-600"></i>
                <span class="font-bold text-[10.5px]">画廊</span>
              </button>
              <button 
                type="button"
                onclick="event.stopPropagation(); openQuickCrawlModal('${c.name}', event)"
                class="roster-action-btn-more py-1 px-2"
                title="抓取新原画"
              >
                <i data-lucide="zap" class="w-3 h-3"></i>
                <span class="text-[10px]">速抓</span>
              </button>
            ` : `
              <button 
                type="button"
                class="roster-action-btn-primary py-1 font-bold w-full"
              >
                <i data-lucide="zap" class="w-3 h-3"></i>
                <span>点击抓取</span>
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  }).join('');

  lucide.createIcons({ root: container });
}

// ==========================================
// QUICK CRAWL MODAL INTERACTION LOGIC
// ==========================================
function openQuickCrawlModal(charName, event) {
  if (event) event.stopPropagation();

  // If game roster modal is currently open, close it cleanly to avoid backdrop stacking
  const rosterModal = document.getElementById('modal-game-roster');
  if (rosterModal && !rosterModal.classList.contains('hidden')) {
    rosterModal.classList.remove('is-open');
    rosterModal.classList.add('hidden');
  }

  const char = (AppState.cachedCharacters || []).find(c => c.name === charName) || 
    (AppState.rosterCatalog || []).find(c => c.name === charName) || {
    name: charName,
    slug: charName.toLowerCase().replace(/[\s·・]/g, '_'),
    game: AppState.currentRosterGame || 'other',
    total_candidates: 0,
    total_favorites: 0
  };

  AppState.quickCrawlTarget = char;

  const modal = document.getElementById('modal-quick-crawl');
  const card = document.getElementById('modal-quick-crawl-card');
  if (!modal || !card) return;

  // Fill in character info
  const nameEl = document.getElementById('qc-char-name');
  if (nameEl) nameEl.innerText = char.name;

  const imgEl = document.getElementById('qc-avatar-img');
  const fallbackPng = `/static/avatars/${char.slug}.png`;
  const fallbackSvg = `/static/avatars/${char.slug}.svg`;
  if (imgEl) {
    imgEl.src = char.avatar_url ? getMediaUrl(char.avatar_url) : fallbackPng;
    imgEl.onerror = () => { 
      if (!imgEl.src.endsWith('.svg')) {
        imgEl.src = fallbackSvg;
      }
    };
  }

  const badgeEl = document.getElementById('qc-game-badge');
  if (badgeEl) {
    const meta = getGameMeta(char.game || AppState.currentRosterGame);
    badgeEl.className = meta.badgeClass;
    badgeEl.innerText = meta.title;
  }

  const statsEl = document.getElementById('qc-char-stats');
  if (statsEl) {
    if (char.total_candidates !== undefined && char.total_candidates > 0) {
      statsEl.innerText = `历史候选: ${char.total_candidates} 张 · 已收藏: ${char.total_favorites || 0} 张`;
    } else {
      statsEl.innerText = `点击开始抓取`;
    }
  }

  // Restore Rating
  setQuickCrawlRating(AppState.quickCrawlRating || 'sfw');

  // Restore Limit
  setQuickCrawlLimit(AppState.quickCrawlLimit || 50);

  modal.classList.remove('hidden');
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => {
    modal.classList.remove('opacity-0');
    modal.classList.add('is-open');
    card.classList.remove('scale-95');
    card.classList.add('scale-100');
  });

  lucide.createIcons({ root: modal });
}

function closeQuickCrawlModal() {
  const modal = document.getElementById('modal-quick-crawl');
  const card = document.getElementById('modal-quick-crawl-card');
  if (!modal || !card) return;

  modal.classList.remove('is-open');
  modal.classList.add('opacity-0');
  card.classList.remove('scale-100');
  card.classList.add('scale-95');
  document.body.classList.remove('modal-open');
  setTimeout(() => {
    modal.classList.add('hidden');
  }, 260);
}

function setQuickCrawlRating(rating) {
  AppState.quickCrawlRating = 'sfw';
}

function setQuickCrawlLimit(limit) {
  const num = Math.max(1, Math.min(300, parseInt(limit, 10) || 50));
  AppState.quickCrawlLimit = num;

  const displayEl = document.getElementById('qc-limit-display');
  if (displayEl) displayEl.innerText = num;

  // Update preset buttons
  document.querySelectorAll('[data-qc-limit]').forEach(btn => {
    const btnLimit = parseInt(btn.getAttribute('data-qc-limit'), 10);
    if (btnLimit === num) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  const customInput = document.getElementById('qc-custom-limit');
  if (customInput && ![20, 50, 100, 150, 200].includes(num)) {
    customInput.value = num;
  } else if (customInput && [20, 50, 100, 150, 200].includes(num)) {
    customInput.value = '';
  }

  const rememberCheckbox = document.getElementById('qc-remember-pref');
  if (rememberCheckbox && rememberCheckbox.checked) {
    localStorage.setItem('aurora_qc_limit', num);
  }
}

function onQuickCrawlCustomLimit(val) {
  if (!val) return;
  const num = Math.max(1, Math.min(300, parseInt(val, 10) || 20));
  AppState.quickCrawlLimit = num;

  const displayEl = document.getElementById('qc-limit-display');
  if (displayEl) displayEl.innerText = num;

  document.querySelectorAll('[data-qc-limit]').forEach(btn => {
    btn.classList.remove('active');
  });

  const rememberCheckbox = document.getElementById('qc-remember-pref');
  if (rememberCheckbox && rememberCheckbox.checked) {
    localStorage.setItem('aurora_qc_limit', num);
  }
}

async function executeQuickCrawl() {
  if (!AppState.currentUser) {
    showToast('请先登录后操作收藏夹', 'info');
    openAuthModal('login');
    return;
  }
  if (!AppState.quickCrawlTarget) return;
  if (!AppState.currentUser) {
    closeQuickCrawlModal();
    showToast('请先登录后再进行抓取', 'info');
    openAuthModal('login');
    return;
  }
  const char = AppState.quickCrawlTarget;
  const limit = AppState.quickCrawlLimit || 50;
  const rating = AppState.quickCrawlRating || 'sfw';

  // Save preferences
  const rememberCheckbox = document.getElementById('qc-remember-pref');
  if (rememberCheckbox && rememberCheckbox.checked) {
    localStorage.setItem('aurora_qc_rating', rating);
    localStorage.setItem('aurora_qc_limit', limit);
  }

  closeQuickCrawlModal();

  // Create crawl task
  try {
    showToast(`已为【${char.name}】发起抓取 (${limit} 张 )...`, 'success');

    const res = await apiFetch(`${API_BASE}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        character_name: char.name,
        limit: limit,
        rating: rating
      })
    });

    if (res.ok) {
      const task = await res.json();
      showToast(`任务已启动 [${task.id.slice(0, 8)}]，正在下载...`, 'success');
      
      // Auto open character gallery so user immediately sees images stream in
      await openCharacterGallery(char.name);
      // task live attachment handled by openCharacterGallery
    } else {
      const err = await res.json();
      showToast(err.detail || '创建抓取任务失败', 'error');
    }
  } catch (e) {
    showToast('启动抓取失败: ' + e.message, 'error');
  }
}

function openDirectGalleryFromModal() {
  if (!AppState.quickCrawlTarget) return;
  const char = AppState.quickCrawlTarget;
  closeQuickCrawlModal();
  openCharacterGallery(char.name);
}

async function deleteCharacterRecord(charId, charName, event) {
  if (event) event.stopPropagation();
  if (!confirm(`确定清理角色【${charName}】未收藏的图片吗？已收藏的图片会保留。`)) {
    return;
  }

  // Visual feedback: animate card fading
  const cardEl = document.getElementById(`character-card-${charId}`) || 
                 (event ? event.target.closest('.character-card-masonry') : null);
  if (cardEl) {
    cardEl.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
    cardEl.style.opacity = '0.35';
    cardEl.style.transform = 'scale(0.95)';
    cardEl.style.pointerEvents = 'none';
  }

  try {
    const res = await apiFetch(`${API_BASE}/api/characters/${charId}`, { method: 'DELETE' });
    if (res.ok) {
      const data = await res.json();
      showToast(data.message || `已释放角色【${charName}】的临时空间，收藏已妥善保留`, 'success');

      // Optimistic instant UI update: if character had 0 favorites, remove card immediately
      const existingChar = (AppState.cachedCharacters || []).find(c => c.id === charId || c.name === charName);
      if (existingChar && (!existingChar.total_favorites || existingChar.total_favorites === 0)) {
        if (cardEl) {
          cardEl.style.transform = 'scale(0.85)';
          cardEl.style.opacity = '0';
          setTimeout(() => cardEl.remove(), 250);
        }
        AppState.cachedCharacters = (AppState.cachedCharacters || []).filter(c => c.id !== charId && c.name !== charName);
        renderFilteredCharacters();
      }

      // Reset cache timestamp to bypass 60s cache and force sync fresh list
      AppState.charactersLastLoaded = 0;
      await loadCharactersList(true);
      loadCharacterNavRibbon();
      await loadRecentTasks();
    } else {
      if (cardEl) {
        cardEl.style.opacity = '1';
        cardEl.style.transform = 'scale(1)';
        cardEl.style.pointerEvents = 'auto';
      }
      const err = await res.json();
      showToast(err.detail || '删除失败', 'error');
    }
  } catch (e) {
    if (cardEl) {
      cardEl.style.opacity = '1';
      cardEl.style.transform = 'scale(1)';
      cardEl.style.pointerEvents = 'auto';
    }
    showToast('删除失败: ' + e.message, 'error');
  }
}

// Favorites Export ZIP Download
function downloadFavoritesZip() {
  const count = (AppState.favoriteImages || []).length;
  if (count === 0) {
    showToast('收藏夹暂无图片可供打包下载', 'info');
    return;
  }
  showToast(`正在打包下载 ${count} 张精选原画，即将开始...`, 'info');
  window.location.href = `${API_BASE}/api/storage/export-zip`;
}

// Favorites List
async function loadFavoritesList() {
  try {
    const res = await apiFetch(`${API_BASE}/api/images?status=saved&limit=500`);
    if (!res.ok) return;
    const favs = await res.json();
    AppState.favoriteImages = favs || [];
    AppState.selectedImageIds.clear();
    renderFavoritesFeed();
    updateFavoritesHeaderInfo();
  } catch (e) {
    console.error(e);
  }
}

function updateFavoritesHeaderInfo() {
  const count = (AppState.favoriteImages || []).length;
  const countEl = document.getElementById('favorites-total-count');
  if (countEl) countEl.innerText = count;

  const btnClear = document.getElementById('btn-clear-favorites');
  if (btnClear) {
    if (count === 0) {
      btnClear.classList.add('opacity-40', 'pointer-events-none', 'cursor-not-allowed');
    } else {
      btnClear.classList.remove('opacity-40', 'pointer-events-none', 'cursor-not-allowed');
    }
  }

  const btnBatch = document.getElementById('btn-fav-batch-mode');
  if (btnBatch) {
    if (count === 0) {
      btnBatch.classList.add('opacity-40', 'pointer-events-none', 'cursor-not-allowed');
    } else {
      btnBatch.classList.remove('opacity-40', 'pointer-events-none', 'cursor-not-allowed');
    }
  }

  const galleryFavEl = document.getElementById('gallery-count-favorites');
  if (galleryFavEl) galleryFavEl.innerText = count;
  const tabSaved = document.getElementById('tab-cnt-saved');
  if (tabSaved) tabSaved.innerText = count;
}

function toggleFavBatchMode() {
  AppState.favBatchMode = !AppState.favBatchMode;
  const bar = document.getElementById('favorites-batch-bar');
  const btnText = document.getElementById('btn-fav-batch-mode-text');
  const btn = document.getElementById('btn-fav-batch-mode');

  if (!AppState.favBatchMode) {
    AppState.selectedImageIds.clear();
    if (bar) bar.classList.add('hidden');
    if (btnText) btnText.innerText = '批量管理';
    if (btn) btn.className = 'px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold flex items-center gap-1.5 transition-all shadow-sm';
  } else {
    if (bar) bar.classList.remove('hidden');
    if (btnText) btnText.innerText = '退出管理';
    if (btn) btn.className = 'px-3.5 py-2 rounded-xl bg-sky-50 text-sky-700 border border-sky-300 font-bold flex items-center gap-1.5 transition-all shadow-sm ring-2 ring-sky-300/40';
  }

  updateFavoritesBatchBar();
  renderFavoritesFeed();
}

function updateFavoritesBatchBar() {
  const bar = document.getElementById('favorites-batch-bar');
  if (!bar) return;

  const count = AppState.selectedImageIds.size;
  const total = (AppState.favoriteImages || []).length;
  const countEl = document.getElementById('fav-selected-count');
  if (countEl) countEl.innerText = count;
  const totalEl = document.getElementById('fav-total-selectable');
  if (totalEl) totalEl.innerText = total;

  const btnDel = document.getElementById('btn-fav-delete-selected');
  if (btnDel) {
    if (count > 0) {
      btnDel.classList.remove('opacity-50', 'pointer-events-none');
      btnDel.innerHTML = `<i data-lucide="trash-2" class="w-3.5 h-3.5"></i> 一键删除已选 (${count})`;
    } else {
      btnDel.classList.add('opacity-50', 'pointer-events-none');
      btnDel.innerHTML = `<i data-lucide="trash-2" class="w-3.5 h-3.5"></i> 一键删除已选`;
    }
    if (window.lucide) lucide.createIcons({ root: btnDel });
  }
}

function toggleFavSelect(imageId, checked, event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  if (checked) {
    AppState.selectedImageIds.add(imageId);
  } else {
    AppState.selectedImageIds.delete(imageId);
  }
  updateFavoritesBatchBar();
  renderFavoritesFeed();
}

function toggleSelectAllFavorites(selectAll) {
  if (selectAll) {
    (AppState.favoriteImages || []).forEach(i => AppState.selectedImageIds.add(i.id));
  } else {
    AppState.selectedImageIds.clear();
  }
  updateFavoritesBatchBar();
  renderFavoritesFeed();
}

async function deleteSelectedFavorites() {
  const ids = Array.from(AppState.selectedImageIds);
  if (ids.length === 0) return;

  const confirmMsg = `确定要从收藏夹一键删除选中的 ${ids.length} 张图片吗？此操作将彻底删除本地收藏原画。`;
  if (!confirm(confirmMsg)) return;

  try {
    const res = await apiFetch(`${API_BASE}/api/images/batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image_ids: ids, action: 'unfavorite' })
    });
    if (!res.ok) throw new Error('批量删除失败');

    const data = await res.json();
    showToast(`已成功删除选中的 ${data.count} 张收藏图片`, 'info');

    AppState.favoriteImages = (AppState.favoriteImages || []).filter(img => !ids.includes(img.id));
    AppState.selectedImageIds.clear();
    updateFavoritesBatchBar();
    updateFavoritesHeaderInfo();
    renderFavoritesFeed();
  } catch (e) {
    showToast(e.message, 'error');
  }
}

function openClearFavoritesModal() {
  const count = (AppState.favoriteImages || []).length;
  if (count === 0) {
    showToast('收藏夹已经是空的啦', 'info');
    return;
  }

  const modal = document.getElementById('clear-favorites-modal');
  const countEl = document.getElementById('clear-modal-fav-count');
  if (countEl) countEl.innerText = count;

  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      modal.classList.add('is-open');
    });
  }
  if (window.lucide) lucide.createIcons({ root: modal });
}

function closeClearFavoritesModal() {
  const modal = document.getElementById('clear-favorites-modal');
  if (modal) {
    modal.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    setTimeout(() => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }, 260);
  }
}

async function executeClearAllFavorites() {
  const btn = document.getElementById('btn-modal-confirm-clear');
  const originalHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<span class="inline-block animate-spin mr-1">⏳</span> 正在清空...';
  }

  try {
    const res = await apiFetch(`${API_BASE}/api/images/favorites/clear`, {
      method: 'POST'
    });
    if (!res.ok) throw new Error('清空失败');

    const data = await res.json();
    closeClearFavoritesModal();
    showToast(data.message || '已成功清空收藏夹！', 'success');

    AppState.favoriteImages = [];
    AppState.selectedImageIds.clear();
    if (AppState.favBatchMode) {
      toggleFavBatchMode();
    }
    updateFavoritesHeaderInfo();
    renderFavoritesFeed();
  } catch (e) {
    showToast('清空收藏夹失败: ' + e.message, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = originalHtml;
    }
  }
}

function renderFavoritesFeed() {
  const container = document.getElementById('favorites-feed-container');
  if (!container) return;

  if (!AppState.currentUser) {
    container.className = 'w-full flex justify-center py-12';
    container.innerHTML = `
      <div class="text-center rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-200/80 text-slate-600 font-medium text-xs shadow-xl flex flex-col items-center justify-center gap-4 max-w-md mx-auto p-8 animate-in zoom-in-95 duration-200">
        <div class="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-400 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-sky-500/30">
          <i data-lucide="lock" class="w-7 h-7"></i>
        </div>
        <div>
          <h3 class="font-extrabold text-base text-[#0f172a] mb-1">请先登录 AURORA 账号</h3>
          <p class="text-xs text-slate-500 max-w-xs">AURORA 现已支持多人独立空间，登录后即可享受专属画廊与独立收藏夹</p>
        </div>
        <button onclick="openAuthModal('login')" class="py-2.5 px-6 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-600 hover:from-sky-600 hover:to-cyan-700 text-white font-bold text-xs shadow-md shadow-sky-500/25 flex items-center gap-2 active:scale-95 transition-all">
          <i data-lucide="sparkles" class="w-4 h-4"></i>
          <span>立即登录 / 注册</span>
        </button>
      </div>
    `;
    if (window.lucide) lucide.createIcons({ root: container });
    updateFavoritesHeaderInfo();
    return;
  }

  const favList = AppState.favoriteImages || [];

  if (favList.length === 0) {
    container.className = 'w-full py-12 flex justify-center';
    container.innerHTML = `
      <div class="empty-state-card w-full max-w-lg py-16 px-6 text-center rounded-3xl bg-white/90 backdrop-blur-xl border border-sky-200/80 text-slate-600 font-medium text-xs shadow-lg flex flex-col items-center justify-center gap-3">
        <div class="w-14 h-14 rounded-2xl bg-gradient-to-tr from-pink-400 to-rose-500 flex items-center justify-center text-white shadow-md shadow-pink-500/20">
          <i data-lucide="heart" class="w-7 h-7"></i>
        </div>
        <div class="mt-1">
          <h3 class="font-bold text-base text-[#0f172a] mb-1">\u6682\u65e0\u6536\u85cf\u7684\u539f\u753b</h3>
          <p class="text-xs text-slate-500 max-w-xs leading-relaxed">\u53bb\u89d2\u8272\u5de5\u574a\u6216\u539f\u753b\u6d41\u4e2d\u53d1\u73b0\u5fc3\u4eea\u7684\u539f\u753b\uff0c\u70b9\u51fb\u5fc3\u5f62\u56fe\u6807\u5373\u53ef\u6c38\u4e45\u6536\u85cf\u81f3\u60a8\u7684\u4e13\u5c5e\u7a7a\u95f4</p>
        </div>
        <button onclick="switchView('characters')" class="mt-2 py-2 px-5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-600 hover:from-sky-600 hover:to-cyan-700 text-white font-bold text-xs shadow-md shadow-sky-500/25 flex items-center gap-2 active:scale-95 transition-all cursor-pointer">
          <i data-lucide="sparkles" class="w-4 h-4"></i>
          <span>\u524d\u5f80\u89d2\u8272\u5de5\u574a</span>
        </button>
      </div>
    `;
    if (window.lucide) lucide.createIcons({ root: container });
    updateFavoritesHeaderInfo();
    return;
  }

  const isBatch = AppState.favBatchMode;

  if (AppState.favLayoutMode === 'single') {
    container.className = 'single-feed-container';
    container.innerHTML = favList.map((img, idx) => {
      const isSelected = AppState.selectedImageIds.has(img.id);
      return `
        <div class="single-feed-card p-4 sm:p-6 is-fav ${isSelected ? 'selected' : ''}" data-id="${img.id}">
          <div class="flex items-center justify-between mb-3 font-mono text-xs">
            <div class="flex items-center gap-2">
              ${isBatch ? `
                <div 
                  class="custom-checkbox ${isSelected ? 'checked' : ''}" 
                  onclick="toggleFavSelect(${img.id}, !${isSelected}, event)" 
                  title="选择"
                ></div>
              ` : ''}
              <span class="px-2.5 py-0.5 rounded-lg bg-sky-50 text-sky-700 border border-sky-200 font-bold">#${img.filename}</span>
              <span class="text-[#0f172a] font-bold">${img.character_name || ''}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-emerald-700 font-bold flex items-center gap-1"><i data-lucide="check" class="w-3.5 h-3.5"></i> 已收藏</span>
              <button 
                onclick="deleteFavoriteImage(${img.id}, event)"
                class="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 transition-all"
                title="从收藏夹移除"
              >
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>

          <div class="rounded-xl overflow-hidden bg-slate-100/90 border border-slate-200 cursor-pointer" onclick="${isBatch ? `toggleFavSelect(${img.id}, !${isSelected}, event)` : `openLightbox(${img.id})`}">
            <div class="image-aspect-wrapper w-full flex items-center justify-center relative skeleton-shimmer overflow-hidden" style="aspect-ratio: ${(img.width > 0 && img.height > 0) ? `${img.width} / ${img.height}` : '3 / 4'}; max-height: min(85vh, 900px);">
              <img 
                src="${getMediaUrl(img.thumbnail_url || img.favorites_url)}" 
                class="w-full h-full object-contain transition-opacity duration-300 opacity-0"
                loading="${idx < 6 ? 'eager' : 'lazy'}"
                decoding="async"
                onload="handleImageLoaded(this)"
                onerror="handleImageError(this)"
              />
            </div>
          </div>

          <div class="mt-4 pt-3 flex items-center justify-between font-mono text-xs">
            <span class="text-slate-500">${img.width} × ${img.height}</span>
            <div class="flex items-center gap-2">
              <button 
                onclick="deleteFavoriteImage(${img.id}, event)"
                class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold flex items-center gap-1 transition-all"
              >
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> 移除收藏
              </button>
              <a href="${API_BASE}/api/images/${img.id}/download" class="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-500 text-sky-700 hover:text-white border border-sky-200 font-bold flex items-center gap-1 transition-all shadow-sm" download>
                <i data-lucide="download" class="w-3.5 h-3.5"></i> 下载原图
              </a>
            </div>
          </div>
        </div>
      `;
    }).join('');
  } else {
    container.className = 'masonry-container';
    container.innerHTML = favList.map((img, idx) => {
      const isSelected = AppState.selectedImageIds.has(img.id);
      return `
        <div class="single-feed-card rounded-xl overflow-hidden is-fav mb-4 relative group cursor-pointer ${isSelected ? 'ring-2 ring-sky-500' : ''}" onclick="${isBatch ? `toggleFavSelect(${img.id}, !${isSelected}, event)` : `openLightbox(${img.id})`}">
          ${isBatch ? `
            <div class="absolute top-2.5 left-2.5 z-20" onclick="event.stopPropagation()">
              <div 
                class="custom-checkbox shadow-md ${isSelected ? 'checked' : ''}" 
                onclick="toggleFavSelect(${img.id}, !${isSelected}, event)" 
                title="选择"
              ></div>
            </div>
          ` : ''}
          <div class="image-aspect-wrapper w-full relative overflow-hidden skeleton-shimmer" style="aspect-ratio: ${(img.width > 0 && img.height > 0) ? `${img.width} / ${img.height}` : '3 / 4'};">
            <img 
              src="${getMediaUrl(img.thumbnail_url || img.favorites_url)}" 
              class="w-full h-full object-cover transition-opacity duration-300 opacity-0"
              loading="${idx < 8 ? 'eager' : 'lazy'}"
              decoding="async"
              onload="handleImageLoaded(this)"
              onerror="handleImageError(this)"
            />
          </div>
          <button 
            onclick="deleteFavoriteImage(${img.id}, event)"
            class="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 hover:bg-red-500 text-white backdrop-blur-md transition-all opacity-80 group-hover:opacity-100 z-10"
            title="移除收藏"
          >
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      `;
    }).join('');
  }

  lucide.createIcons({ root: container });
  resolveCachedImages(container);
  updateFavoritesHeaderInfo();
  updateFavoritesBatchBar();
}

async function deleteFavoriteImage(imageId, event) {
  if (event) event.stopPropagation();
  try {
    const res = await apiFetch(`${API_BASE}/api/images/${imageId}/unfavorite`, { method: 'POST' });
    if (res.ok) {
      showToast('已从收藏夹移除该图片', 'info');
      AppState.favoriteImages = (AppState.favoriteImages || []).filter(img => img.id !== imageId);
      AppState.selectedImageIds.delete(imageId);
      updateFavoritesHeaderInfo();
      updateFavoritesBatchBar();

      const cards = document.querySelectorAll(`[data-id="${imageId}"]`);
      if (cards.length > 0 && (AppState.favoriteImages || []).length > 0) {
        cards.forEach(c => {
          c.style.transition = 'opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1), transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)';
          c.style.opacity = '0';
          c.style.transform = 'scale(0.92)';
          setTimeout(() => c.remove(), 250);
        });
      } else {
        renderFavoritesFeed();
      }
    } else {
      showToast('移除失败', 'error');
    }
  } catch (e) {
    showToast('移除失败: ' + e.message, 'error');
  }
}

// ============================================================================
// SETTINGS & PROFILE & STORAGE MANAGEMENT
// ============================================================================

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

async function refreshStorageStats() {
  try {
    const res = await apiFetch(`${API_BASE}/api/storage/stats`);
    if (!res.ok) return;
    const data = await res.json();
    const disk = data.disk || {};
    const folders = data.gallery_folders || {};
    const counts = data.counts || {};

    const diskText = document.getElementById('storage-disk-text');
    const diskBar = document.getElementById('storage-disk-bar');
    if (diskText && disk.used_bytes) {
      const pct = disk.used_percentage || 0;
      diskText.innerText = `${formatBytes(disk.used_bytes)} / ${formatBytes(disk.total_bytes)} (${pct}%)`;
      if (diskBar) diskBar.style.width = `${Math.min(100, pct)}%`;
    }

    const favSize = document.getElementById('storage-fav-size');
    const favCount = document.getElementById('storage-fav-count');
    if (favSize) favSize.innerText = formatBytes(folders.favorites_bytes || 0);
    if (favCount) favCount.innerText = `${counts.favorites || 0} 张原画`;

    const tempSize = document.getElementById('storage-temp-size');
    const candCount = document.getElementById('storage-cand-count');
    if (tempSize) tempSize.innerText = formatBytes(folders.temp_bytes || 0);
    if (candCount) candCount.innerText = `${counts.candidates || 0} 张候选`;

    const cacheSize = document.getElementById('storage-cache-size');
    if (cacheSize) cacheSize.innerText = formatBytes(folders.cache_bytes || 0);
  } catch (e) {
    console.error('Failed to load storage stats:', e);
  }
}

async function updateUserNickname() {
  const nickInput = document.getElementById('setting-nickname-input');
  const newNick = (nickInput ? nickInput.value : '').trim();
  if (!newNick) {
    showToast('昵称不能为空', 'error');
    return;
  }
  try {
    const res = await apiFetch(`${API_BASE}/api/auth/profile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: newNick })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || '更新昵称失败');
    showToast('昵称修改成功！', 'success');
    if (AppState.currentUser) {
      AppState.currentUser.nickname = newNick;
      updateUserUI();
    }
  } catch (e) {
    showToast(e.message, 'error');
  }
}

async function updateUserPassword() {
  const oldInput = document.getElementById('setting-old-password-input');
  const newInput = document.getElementById('setting-new-password-input');
  const oldPwd = (oldInput ? oldInput.value : '').trim();
  const newPwd = (newInput ? newInput.value : '').trim();
  if (!oldPwd) {
    showToast('请输入当前原密码', 'error');
    return;
  }
  if (newPwd.length < 6) {
    showToast('新密码长度不能少于 6 位', 'error');
    return;
  }
  try {
    const res = await apiFetch(`${API_BASE}/api/auth/change-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ old_password: oldPwd, new_password: newPwd })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || '修改密码失败');
    showToast(data.message || '密码修改成功，请妥善保管！', 'success');
    if (oldInput) oldInput.value = '';
    if (newInput) newInput.value = '';
  } catch (e) {
    showToast(e.message, 'error');
  }
}

function exportAllFavoritesZip() {
  showToast('正在打包收藏原图，请稍候...', 'info');
  let rawToken = localStorage.getItem('aurora_auth_token') || '';
  if (!rawToken) {
    const match = document.cookie.match(/auth_token=([^;]+)/);
    if (match) rawToken = decodeURIComponent(match[1]);
  }
  const url = `${API_BASE}/api/storage/export-zip${rawToken ? `?token=${encodeURIComponent(rawToken)}` : ''}`;
  window.open(url, '_blank');
}

async function promptCleanAllTempCandidates() {
  const confirmed = confirm(
    "【确定清理所有角色的待选临时图片吗？】\n\n" +
    "• 将清空未被收藏的待选图片与对应缩略图缓存\n" +
    "• 释放大量服务器磁盘空间\n\n" +
    "✔ 安全保证：所有已收藏的原画均受到严格保护，绝不会被删除！"
  );
  if (!confirmed) return;

  showToast('正在清理待选临时文件...', 'info');
  try {
    const res = await apiFetch(`${API_BASE}/api/storage/clean-temp-all`, { method: 'POST' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || '清理失败');
    showToast(data.message || '清理完成！', 'success');
    await refreshStorageStats();
    if (typeof loadCharacters === 'function') loadCharacters();
    if (typeof loadCharactersList === 'function') { AppState.charactersLastLoaded = 0; loadCharactersList(true); }
  } catch (e) {
    showToast('清理失败: ' + e.message, 'error');
  }
}

async function loadSettings() {
  try {
    // Populate user profile in settings card
    if (AppState.currentUser) {
      const u = AppState.currentUser;
      const unEl = document.getElementById('settings-current-username');
      if (unEl) unEl.innerText = `账号: @${u.username}`;
      const nickInput = document.getElementById('setting-nickname-input');
      if (nickInput && !nickInput.value) nickInput.value = u.nickname || u.username;
      const roleBadge = document.getElementById('settings-user-role-badge');
      if (roleBadge) {
        roleBadge.innerText = u.role === 'admin' ? '系统管理员' : '标准用户';
        roleBadge.className = u.role === 'admin'
          ? 'px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-100 text-sky-700 border border-sky-200'
          : 'px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200';
      }
    }

    // Refresh live storage stats
    refreshStorageStats();

    const res = await apiFetch(`${API_BASE}/api/settings`);
    if (!res.ok) return;
    const settings = await res.json();
    
    if (settings.private_auth_enabled) {
      const val = typeof settings.private_auth_enabled === 'object' ? settings.private_auth_enabled.value : settings.private_auth_enabled;
      const isPrivate = (val === 'true' || val === true);
      const privRadio = document.getElementById('setting-auth-private');
      const pubRadio = document.getElementById('setting-auth-public');
      if (isPrivate && privRadio) privRadio.checked = true;
      if (!isPrivate && pubRadio) pubRadio.checked = true;
      toggleAuthModeUI(isPrivate);
    }
    if (settings.default_crawl_rating) {
      const sfwRadio = document.getElementById('setting-rating-sfw');
      if (sfwRadio) sfwRadio.checked = true;
    }

    // Data sources
    const bindToggle = (key, elemId) => {
      const el = document.getElementById(elemId);
      if (el && settings[key] !== undefined) {
        const v = typeof settings[key] === 'object' ? settings[key].value : settings[key];
        el.checked = (v === 'true' || v === true);
      }
    };
    bindToggle('safebooru_enabled', 'setting-source-safebooru');
    bindToggle('danbooru_enabled', 'setting-source-danbooru');
    bindToggle('yande_enabled', 'setting-source-yande');
    bindToggle('zerochan_enabled', 'setting-source-zerochan');

    // pHash threshold
    if (settings.phash_threshold) {
      const val = typeof settings.phash_threshold === 'object' ? settings.phash_threshold.value : settings.phash_threshold;
      if (val) setPhashThresholdOption(String(val));
    }

    // Crawl Limit
    if (settings.max_search_limit) {
      const val = typeof settings.max_search_limit === 'object' ? settings.max_search_limit.value : settings.max_search_limit;
      if (val) setCrawlLimitOption(String(val));
    }

    updateAdminVisibility();
    loadMagicLinkInfo();
    if (window.lucide) lucide.createIcons();
  } catch (e) {
    console.error(e);
  }
}

function toggleAuthModeUI(isPrivate) {
  const badge = document.getElementById('setting-auth-status-badge');
  const desc = document.getElementById('auth-mode-desc');
  if (isPrivate) {
    if (badge) {
      badge.className = 'px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-pink-500/20 text-pink-700 border border-pink-500/30';
      badge.innerText = '私有模式 (已开启限制)';
    }
    if (desc) {
      desc.innerHTML = `• <b>当前状态</b>：未授权访问直接返回 404 隐形阻断。<br>• <b>新设备访问</b>：请复制下方密钥链接打开一次即可授权。`;
    }
  } else {
    if (badge) {
      badge.className = 'px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-700 border border-emerald-500/30';
      badge.innerText = '公开模式 (未开启限制)';
    }
    if (desc) {
      desc.innerHTML = `• <b>当前状态</b>：全网公开，任何访客无需密钥可直接浏览。`;
    }
  }
}

async function saveSettings() {
  const defaultRating = document.querySelector('input[name="setting-crawl-rating"]:checked')?.value || 'sfw';
  const privateAuth = document.querySelector('input[name="setting-private-auth"]:checked')?.value || 'false';

  const safebooruEnabled = document.getElementById('setting-source-safebooru')?.checked !== false;
  const danbooruEnabled = document.getElementById('setting-source-danbooru')?.checked !== false;
  const yandeEnabled = document.getElementById('setting-source-yande')?.checked !== false;
  const zerochanEnabled = document.getElementById('setting-source-zerochan')?.checked !== false;

  const phashThreshold = document.getElementById('setting-phash-threshold')?.value || '5';
  const crawlLimit = document.getElementById('setting-crawl-limit')?.value || '100';

  const settingsPayload = {
    default_crawl_rating: defaultRating,
    private_auth_enabled: privateAuth,
    safebooru_enabled: safebooruEnabled ? 'true' : 'false',
    danbooru_enabled: danbooruEnabled ? 'true' : 'false',
    yande_enabled: yandeEnabled ? 'true' : 'false',
    zerochan_enabled: zerochanEnabled ? 'true' : 'false',
    phash_threshold: phashThreshold,
    max_search_limit: crawlLimit
  };

  try {
    const res = await apiFetch(`${API_BASE}/api/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: settingsPayload })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || '保存设置失败');
    }
    
    setCrawlRating(defaultRating);
    toggleAuthModeUI(privateAuth === 'true');
    showToast('偏好与图源设置已成功保存！', 'success');
  } catch (e) {
    showToast(e.message, 'error');
  }
}




// ============================================================================
// STEALTH 404 & MAGIC LINK ONE-CLICK AUTHORIZATION
// ============================================================================
async function loadMagicLinkInfo() {
  const urlInput = document.getElementById('setting-magic-url');
  if (!urlInput) return;
  try {
    const res = await apiFetch(`${API_BASE}/api/auth/magic_info`);
    if (res.ok) {
      const data = await res.json();
      urlInput.value = data.magic_url || '';
    }
  } catch (e) {
    urlInput.value = '加载失败';
  }
}

function copyMagicLink() {
  const urlInput = document.getElementById('setting-magic-url');
  if (!urlInput || !urlInput.value || urlInput.value.includes('加载')) {
    showToast('链接尚未就绪', 'error');
    return;
  }
  navigator.clipboard.writeText(urlInput.value).then(() => {
    showToast('授权链接已复制', 'success');
  }).catch(() => {
    urlInput.select();
    document.execCommand('copy');
    showToast('授权链接已复制', 'success');
  });
}

async function resetMagicLink() {
  if (!confirm('确定重置授权链接吗？重置后需重新授权设备。')) return;
  try {
    const res = await apiFetch(`${API_BASE}/api/auth/reset_magic_key`, { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      const urlInput = document.getElementById('setting-magic-url');
      if (urlInput) urlInput.value = data.magic_url;
      showToast('新授权链接已生成', 'success');
    } else {
      showToast('重置失败', 'error');
    }
  } catch (e) {
    showToast('网络错误', 'error');
  }
}

async function loadAuthorizedDevices() {
  const listEl = document.getElementById('auth-devices-list');
  const countEl = document.getElementById('auth-devices-count');
  if (!listEl) return;

  try {
    const res = await apiFetch(`${API_BASE}/api/auth/devices`);
    if (res.ok) {
      const devices = await res.json();
      if (countEl) countEl.innerText = devices.length;
      if (devices.length === 0) {
        listEl.innerHTML = `<div class="text-xs text-slate-500 py-2">暂无其他设备</div>`;
        return;
      }
      listEl.innerHTML = devices.map(d => `
        <div class="p-3 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-between gap-3 text-xs font-mono">
          <div class="flex items-center gap-2.5 min-w-0">
            <i data-lucide="smartphone" class="w-4 h-4 text-sky-600 shrink-0"></i>
            <div class="truncate">
              <div class="font-bold text-[#0f172a] truncate">${d.device_name || '个人设备'}</div>
              <div class="text-[10px] text-slate-500">IP: ${d.ip_address || 'Unknown'} · 活跃: ${d.last_active || '刚刚'}</div>
            </div>
          </div>
          <button onclick="revokeDevice(${d.id})" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-[11px] font-bold transition-all shrink-0">
            吊销
          </button>
        </div>
      `).join('');
      lucide.createIcons({ root: listEl });
    }
  } catch (e) {
    listEl.innerHTML = `<div class="text-xs text-red-400 py-2">加载设备列表失败</div>`;
  }
}

async function revokeDevice(deviceId) {
  if (!confirm('确定要吊销该设备的访问授权吗？吊销后该设备将无法访问画廊。')) return;
  try {
    const res = await apiFetch(`${API_BASE}/api/auth/devices/${deviceId}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('设备授权已吊销', 'success');
      loadAuthorizedDevices();
    } else {
      showToast('吊销失败', 'error');
    }
  } catch (e) {
    showToast('网络错误', 'error');
  }
}



// Initialize on Load
function initApp() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    lucide.createIcons();
  }
  initWallpaper();
  // 1. Immediate capture of secret key from URL & clean address bar
  const urlParams = new URLSearchParams(window.location.search);
  const magicKey = urlParams.get('key') || urlParams.get('auth_key');
  if (magicKey) {
    localStorage.setItem('aurora_auth_token', magicKey);
    document.cookie = `auth_token=${encodeURIComponent(magicKey)}; max-age=315360000; path=/; samesite=lax`;
    window.history.replaceState({}, '', window.location.pathname);
    showToast('设备授权成功', 'success');
  }

  const savedLimit = localStorage.getItem('aurora_crawl_limit') || '50';
  onSearchLimitChange(savedLimit);
  onBatchLimitChange(savedLimit, 'top');

  initAuth();
  updateAdminVisibility();
  setCrawlRating(AppState.crawlRating);
  setCharWorkbenchRating(AppState.workbenchRating);
  loadRecentTasks();
  loadCharactersList();
}



// ==========================================================================
// DYNAMIC VIDEO WALLPAPER SYSTEM
// ==========================================================================
const WALLPAPERS = {
  cake: {
    id: 'cake',
    name: '少偶 · 吃蛋糕 (动态)',
    title: '少女前线 · 偶像吃蛋糕',
    type: 'video',
    src: 'static/wallpapers/shaou_cake.mp4',
    bgImage: 'static/wallpapers/shaou_cake_preview.jpg',
    preview: 'static/wallpapers/shaou_cake_preview.jpg',
    themeClass: 'wallpaper-cake'
  },
  chushan: {
    id: 'chushan',
    name: '弗洛洛 · 出山 (动态)',
    title: '鸣潮 · 弗洛洛出山',
    type: 'video',
    src: 'static/wallpapers/chushan_phrolova.mp4',
    bgImage: 'static/wallpapers/chushan_phrolova_preview.jpg',
    preview: 'static/wallpapers/chushan_phrolova_preview.jpg',
    themeClass: 'wallpaper-chushan'
  },
  arona: {
    id: 'arona',
    name: '阿罗娜 (动态)',
    title: '蔚蓝档案 · 阿罗娜',
    type: 'video',
    src: 'static/wallpapers/arona.mp4',
    bgImage: 'static/wallpapers/arona_preview.jpg',
    preview: 'static/wallpapers/arona_preview.jpg',
    themeClass: 'wallpaper-arona'
  },
  miku: {
    id: 'miku',
    name: '初音未来 (静态)',
    title: '初音未来 · 经典原版',
    type: 'image',
    src: 'static/images/bg-miku.jpg',
    bgImage: 'static/images/bg-miku.jpg',
    preview: 'static/images/bg-miku.jpg',
    themeClass: 'wallpaper-miku'
  }
};

// Force default migration to miku original
if (localStorage.getItem('aurora_wallpaper_version') !== 'v10_miku') {
  localStorage.setItem('aurora_wallpaper', 'miku');
  localStorage.setItem('aurora_wallpaper_version', 'v10_miku');
}

let currentWallpaper = localStorage.getItem('aurora_wallpaper') || 'miku';
if (!WALLPAPERS[currentWallpaper]) {
  currentWallpaper = 'miku';
  localStorage.setItem('aurora_wallpaper', 'miku');
}
const isMobileDevice = (typeof window !== 'undefined' && window.innerWidth <= 768);
let isWallpaperPlaying = localStorage.getItem('aurora_wallpaper_playing') !== null
  ? (localStorage.getItem('aurora_wallpaper_playing') === 'true')
  : !isMobileDevice;

function initWallpaper() {
  setWallpaper(currentWallpaper, false);
}

function setWallpaper(id, showNotice = true) {
  if (!WALLPAPERS[id]) id = 'cake';
  currentWallpaper = id;
  localStorage.setItem('aurora_wallpaper', id);

  const wp = WALLPAPERS[id];
  const container = document.getElementById('video-bg-container');
  const video = document.getElementById('bg-video');
  const source = document.getElementById('bg-video-source');

  // Update body class for ambient veil styling
  document.body.classList.remove('wallpaper-amiya', 'wallpaper-phrolova', 'wallpaper-cake', 'wallpaper-chushan', 'wallpaper-arona', 'wallpaper-miku');
  document.body.classList.add(wp.themeClass);

  // Update sidebar label
  const sidebarName = document.getElementById('sidebar-wallpaper-name');
  if (sidebarName) sidebarName.textContent = wp.name;

  // Update settings cards active state
  document.querySelectorAll('.wallpaper-select-card').forEach(card => card.classList.remove('active'));
  const activeCard = document.getElementById(`wp-option-${id}`);
  if (activeCard) activeCard.classList.add('active');

  const isMobileScreen = (typeof window !== 'undefined' && window.innerWidth <= 768);
  if (isMobileScreen) {
    if (container) container.classList.add('is-hidden');
    if (video) video.pause();
  } else if (wp.type === 'video') {
    if (video && source) {
      const targetPoster = wp.preview || wp.bgImage || '';
      if (targetPoster && video.getAttribute('poster') !== targetPoster) {
        video.setAttribute('poster', targetPoster);
      }
      const currentSrc = source.getAttribute('src');
      if (currentSrc !== wp.src) {
        video.pause();
        source.setAttribute('src', wp.src);
        video.load();
      }
      if (container) container.classList.remove('is-hidden');
      if (isWallpaperPlaying) {
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise.catch(err => {
            console.log('Autoplay deferred for interaction:', err);
          });
        }
      } else {
        video.pause();
      }
    }
  } else {
    // Static image wallpaper
    if (container) container.classList.add('is-hidden');
    if (video) video.pause();
  }

  updateWallpaperPlayToggleUI();

  if (showNotice) {
    showToast(`壁纸已切换为：${wp.title}`, 'success');
  }
}

function cycleWallpaper(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  const keys = ['cake', 'chushan', 'arona', 'miku'];
  const currentIndex = keys.indexOf(currentWallpaper);
  const nextIndex = (currentIndex + 1) % keys.length;
  setWallpaper(keys[nextIndex], true);
}

function toggleWallpaperPlayback() {
  const wp = WALLPAPERS[currentWallpaper];
  if (!wp || wp.type !== 'video') {
    showToast('当前壁纸为静态图片，无需切换播放状态', 'info');
    return;
  }
  const video = document.getElementById('bg-video');
  if (!video) return;

  if (video.paused) {
    video.play().then(() => {
      isWallpaperPlaying = true;
      localStorage.setItem('aurora_wallpaper_playing', 'true');
      updateWallpaperPlayToggleUI();
      showToast('动态壁纸已继续播放', 'info');
    }).catch(err => console.error(err));
  } else {
    video.pause();
    isWallpaperPlaying = false;
    localStorage.setItem('aurora_wallpaper_playing', 'false');
    updateWallpaperPlayToggleUI();
    showToast('动态壁纸已暂停播放', 'info');
  }
}

function updateWallpaperPlayToggleUI() {
  const wp = WALLPAPERS[currentWallpaper];
  const btn = document.getElementById('wallpaper-play-toggle');
  const icon = document.getElementById('wallpaper-play-icon');
  const text = document.getElementById('wallpaper-play-text');
  if (!btn || !icon || !text) return;

  if (wp.type !== 'video') {
    btn.style.display = 'none';
    return;
  }
  btn.style.display = 'inline-flex';

  const video = document.getElementById('bg-video');
  const isPlaying = video && !video.paused;

  if (isPlaying) {
    icon.setAttribute('data-lucide', 'pause');
    text.textContent = '暂停播放';
  } else {
    icon.setAttribute('data-lucide', 'play');
    text.textContent = '继续播放';
  }
  if (window.lucide) {
    lucide.createIcons({ root: btn });
  }
}

// Auto-pause wallpaper video when tab is hidden to eliminate background CPU/GPU usage
document.addEventListener('visibilitychange', () => {
  const video = document.getElementById('bg-video');
  if (!video) return;
  if (document.hidden) {
    video.pause();
  } else if (isWallpaperPlaying) {
    const wp = WALLPAPERS[currentWallpaper];
    if (wp && wp.type === 'video') {
      video.play().catch(() => {});
    }
  }
});


// ==========================================================================
// AURORA AUTHENTICATION & MULTI-USER ISOLATION SYSTEM
// ==========================================================================

function getCookie(name) {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

async function initAuth() {
  const rawToken = localStorage.getItem('aurora_auth_token') || getCookie('auth_token');
  if (rawToken && rawToken.trim()) {
    try {
      const res = await apiFetch(`${API_BASE}/api/auth/me`);
      if (res.ok) {
        const user = await res.json();
        AppState.currentUser = user;
        updateUserUI();
        return;
      } else {
        localStorage.removeItem('aurora_auth_token');
        AppState.currentUser = null;
      }
    } catch (e) {
      console.warn('Auto auth verification failed:', e);
    }
  }
  AppState.currentUser = null;
  updateUserUI();
}

function updateUserUI() {
  const user = AppState.currentUser;

  // 1. Desktop Left Sidebar User Container
  const sidebarContainer = document.getElementById('sidebar-user-container');
  if (sidebarContainer) {
    if (user) {
      const avatarUrl = getMediaUrl(user.avatar_url || '/static/avatars/avatar_miku.webp');
      const initial = (user.nickname || user.username || 'U').charAt(0).toUpperCase();
      const roleBadge = user.role === 'admin'
        ? '<span class="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-sky-100 text-sky-700 border border-sky-200">管理员</span>'
        : '<span class="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-100 text-emerald-700 border border-emerald-200">特派舰长</span>';

      sidebarContainer.innerHTML = `
        <div class="flex items-center justify-between p-2 rounded-xl bg-white/75 border border-slate-200/80 text-xs shadow-sm">
          <div class="flex items-center gap-2.5 overflow-hidden">
            <div class="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-400 to-cyan-500 p-0.5 shrink-0 flex items-center justify-center shadow-sm text-white font-bold text-xs relative overflow-hidden">
              <img src="${avatarUrl}" alt="" class="w-full h-full object-cover rounded-[10px]" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
              <span class="hidden w-full h-full items-center justify-center">${initial}</span>
            </div>
            <div class="overflow-hidden">
              <div class="font-extrabold text-[#0f172a] text-xs truncate flex items-center gap-1.5">
                <span>${user.nickname || user.username}</span>
                ${roleBadge}
              </div>
              <div class="text-[10px] text-slate-400 truncate">@${user.username}</div>
            </div>
          </div>
          <button onclick="handleAuthLogout()" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors shrink-0 active:scale-95 cursor-pointer" title="退出登录">
            <i data-lucide="log-out" class="w-4 h-4"></i>
          </button>
        </div>
      `;
    } else {
      sidebarContainer.innerHTML = `
        <button onclick="openAuthModal('login')" class="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-sky-500/10 via-cyan-500/10 to-sky-500/15 hover:from-sky-500/20 hover:to-cyan-500/25 border border-sky-400/30 text-sky-700 hover:text-sky-900 font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-sm cursor-pointer">
          <i data-lucide="sparkles" class="w-3.5 h-3.5 text-sky-500"></i>
          <span>登录 / 注册账号</span>
        </button>
      `;
    }
  }

  // 2. Mobile Top Bar User Button
  const mobileTopBtn = document.getElementById('mobile-top-user-btn');
  if (mobileTopBtn) {
    if (user) {
      const avatarUrl = getMediaUrl(user.avatar_url || '/static/avatars/avatar_miku.webp');
      const initial = (user.nickname || user.username || 'U').charAt(0).toUpperCase();
      mobileTopBtn.innerHTML = `
        <button onclick="navigate('settings')" class="w-8 h-8 rounded-xl ring-1 ring-sky-400/50 overflow-hidden shadow-sm flex items-center justify-center bg-gradient-to-br from-sky-400 to-cyan-500 text-white font-bold text-xs shrink-0 select-none relative cursor-pointer active:scale-95 transition-transform" title="${user.nickname || user.username}">
          <img src="${avatarUrl}" alt="" class="w-full h-full object-cover" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
          <span class="hidden w-full h-full items-center justify-center">${initial}</span>
        </button>
      `;
    } else {
      mobileTopBtn.innerHTML = `
        <button onclick="openAuthModal('login')" class="px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-600 text-xs font-bold flex items-center gap-1 active:scale-95 transition-all cursor-pointer">
          <i data-lucide="user" class="w-3.5 h-3.5"></i>
          <span>登录</span>
        </button>
      `;
    }
  }

  // 3. Mobile Drawer User Container
  const mobileDrawerContainer = document.getElementById('mobile-drawer-user-container');
  if (mobileDrawerContainer) {
    if (user) {
      const avatarUrl = getMediaUrl(user.avatar_url || '/static/avatars/avatar_miku.webp');
      const initial = (user.nickname || user.username || 'U').charAt(0).toUpperCase();
      const roleBadge = user.role === 'admin'
        ? '<span class="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-sky-100 text-sky-700 border border-sky-200">管理员</span>'
        : '<span class="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-100 text-emerald-700 border border-emerald-200">特派舰长</span>';

      mobileDrawerContainer.innerHTML = `
        <div class="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200/80 shadow-sm">
          <div class="flex items-center gap-2.5 overflow-hidden">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-400 to-cyan-500 p-0.5 shrink-0 overflow-hidden relative flex items-center justify-center text-white font-bold text-xs">
              <img src="${avatarUrl}" alt="" class="w-full h-full object-cover rounded-lg" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
              <span class="hidden w-full h-full items-center justify-center">${initial}</span>
            </div>
            <div class="overflow-hidden">
              <div class="font-extrabold text-[#0f172a] text-xs truncate flex items-center gap-1.5">
                <span>${user.nickname || user.username}</span>
                ${roleBadge}
              </div>
              <div class="text-[10px] text-slate-400 truncate">@${user.username}</div>
            </div>
          </div>
          <button onclick="handleAuthLogout()" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold border border-rose-200 active:scale-95 transition-colors cursor-pointer">
            退出
          </button>
        </div>
      `;
    } else {
      mobileDrawerContainer.innerHTML = `
        <button onclick="closeMobileSidebarDrawer(); openAuthModal('login');" class="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-sky-500/25 active:scale-95 transition-all cursor-pointer">
          <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
          <span>登录 / 开启个人空间</span>
        </button>
      `;
    }
  }

  // 4. Settings Page Admin Invites & Users Section Visibility
  const adminInvitesCard = document.getElementById('settings-admin-invites-card');
  if (adminInvitesCard) {
    if (user && user.role === 'admin') {
      adminInvitesCard.classList.remove('hidden');
      loadAdminInvites();
    } else {
      adminInvitesCard.classList.add('hidden');
    }
  }

  const adminUsersCard = document.getElementById('settings-admin-users-card');
  if (adminUsersCard) {
    if (user && user.role === 'admin') {
      adminUsersCard.classList.remove('hidden');
      loadAdminUsers();
    } else {
      adminUsersCard.classList.add('hidden');
    }
  }

  updateAdminVisibility();

  if (window.lucide) lucide.createIcons();
}

function openAuthModal(tab = 'login') {
  const modal = document.getElementById('auth-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.classList.add('modal-open');
  switchAuthTab(tab);
}

function closeAuthModal() {
  const modal = document.getElementById('auth-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.classList.remove('modal-open');
  const alertBox = document.getElementById('auth-modal-alert');
  if (alertBox) alertBox.classList.add('hidden');
}

function switchAuthTab(tab) {
  const tabLogin = document.getElementById('auth-tab-login');
  const tabRegister = document.getElementById('auth-tab-register');
  const formLogin = document.getElementById('auth-login-form');
  const formRegister = document.getElementById('auth-register-form');
  const title = document.getElementById('auth-modal-title');
  const subtitle = document.getElementById('auth-modal-subtitle');
  const alertBox = document.getElementById('auth-modal-alert');
  if (alertBox) alertBox.classList.add('hidden');

  // Clear all input values when switching tabs
  ['reg-invite-code', 'reg-username', 'reg-nickname', 'reg-password', 'login-username', 'login-password'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });

  if (tab === 'register') {
    if (tabLogin) tabLogin.className = 'flex-1 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-500 hover:text-slate-800 flex items-center justify-center gap-1.5';
    if (tabRegister) tabRegister.className = 'flex-1 py-1.5 rounded-lg text-xs font-bold transition-all text-pink-600 bg-white shadow-sm flex items-center justify-center gap-1.5';
    if (formLogin) formLogin.classList.add('hidden');
    if (formRegister) formRegister.classList.remove('hidden');
    if (title) title.innerText = '创建 AURORA 专属账号';
    if (subtitle) subtitle.innerText = '凭管理员邀请码免费注册专属空间';
    setTimeout(() => {
      const codeInput = document.getElementById('reg-invite-code');
      if (codeInput) codeInput.focus();
    }, 50);
  } else {
    if (tabRegister) tabRegister.className = 'flex-1 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-500 hover:text-slate-800 flex items-center justify-center gap-1.5';
    if (tabLogin) tabLogin.className = 'flex-1 py-1.5 rounded-lg text-xs font-bold transition-all text-sky-600 bg-white shadow-sm flex items-center justify-center gap-1.5';
    if (formRegister) formRegister.classList.add('hidden');
    if (formLogin) formLogin.classList.remove('hidden');
    if (title) title.innerText = '登录 AURORA 空间';
    if (subtitle) subtitle.innerText = '探索无限美图，管理您的专属画廊';
    setTimeout(() => {
      const uInput = document.getElementById('login-username');
      if (uInput) uInput.focus();
    }, 50);
  }
  if (window.lucide) lucide.createIcons();
}

function showAuthAlert(message, type = 'error') {
  const alertBox = document.getElementById('auth-modal-alert');
  if (!alertBox) return;
  alertBox.classList.remove('hidden', 'bg-rose-50', 'border-rose-200', 'text-rose-700', 'bg-emerald-50', 'border-emerald-200', 'text-emerald-700');

  if (type === 'error') {
    alertBox.classList.add('bg-rose-50', 'border-rose-200', 'text-rose-700');
    alertBox.innerHTML = `<i data-lucide="alert-circle" class="w-4 h-4 shrink-0 text-rose-500"></i><span>${message}</span>`;
  } else {
    alertBox.classList.add('bg-emerald-50', 'border-emerald-200', 'text-emerald-700');
    alertBox.innerHTML = `<i data-lucide="check-circle" class="w-4 h-4 shrink-0 text-emerald-500"></i><span>${message}</span>`;
  }
  if (window.lucide) lucide.createIcons({ root: alertBox });
}

function togglePasswordVisibility(inputId, btnEl) {
  const input = document.getElementById(inputId);
  if (!input) return;
  if (input.type === 'password') {
    input.type = 'text';
    btnEl.innerText = '隐藏密码';
  } else {
    input.type = 'password';
    btnEl.innerText = '隐藏密码';
  }
}

async function handleAuthLogin(e) {
  if (e) e.preventDefault();
  const username = (document.getElementById('login-username').value || '').trim();
  const password = document.getElementById('login-password').value || '';
  const btnSubmit = document.getElementById('btn-submit-login');

  if (!username || !password) {
    showAuthAlert('请输入用户名和密码', 'error');
    return;
  }

  try {
    if (btnSubmit) {
      btnSubmit.disabled = true;
      btnSubmit.classList.add('opacity-50', 'pointer-events-none');
      btnSubmit.innerHTML = `<span class="inline-block animate-spin mr-1.5">⟳</span><span>正在登录...</span>`;
    }

    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();
    if (!res.ok) {
      showAuthAlert(data.detail || '登录失败，请检查账号密码', 'error');
      return;
    }

    localStorage.setItem('aurora_auth_token', data.token);
    document.cookie = `auth_token=${encodeURIComponent(data.token)}; max-age=2592000; path=/; samesite=lax`;
    AppState.currentUser = data.user;

    closeAuthModal();
    updateUserUI();
    showToast(`欢迎回来，${data.user.nickname || data.user.username}！`, 'success');

    AppState.cachedCharacters = [];
    AppState.charactersLastLoaded = 0;
    if (AppState.currentView === 'favorites') {
      loadFavoritesList();
    } else if (AppState.currentCharacter) {
      loadCharacterImages(AppState.currentCharacter);
    }
    loadCharactersList(true);
    loadCharacterNavRibbon();
    loadRecentTasks();
  } catch (err) {
    showAuthAlert('网络连接异常，请重试', 'error');
  } finally {
    if (btnSubmit) {
      btnSubmit.disabled = false;
      btnSubmit.classList.remove('opacity-50', 'pointer-events-none');
      btnSubmit.innerHTML = `<i data-lucide="sparkles" class="w-4 h-4"></i><span>登 录</span>`;
      if (window.lucide) lucide.createIcons();
    }
  }
}

async function handleAuthRegister(e) {
  if (e) e.preventDefault();
  const inviteCode = (document.getElementById('reg-invite-code').value || '').trim();
  const username = (document.getElementById('reg-username').value || '').trim();
  const nickname = (document.getElementById('reg-nickname').value || '').trim();
  const password = document.getElementById('reg-password').value || '';
  const btnSubmit = document.getElementById('btn-submit-reg');

  if (!inviteCode) {
    showAuthAlert('请填写所有注册必填项', 'error');
    return;
  }
  if (!username || username.length < 3) {
    showAuthAlert('用户名至少需要 3 个字符', 'error');
    return;
  }
  if (!password || password.length < 6) {
    showAuthAlert('密码至少需要 6 个字符', 'error');
    return;
  }

  try {
    if (btnSubmit) {
      btnSubmit.disabled = true;
      btnSubmit.classList.add('opacity-50', 'pointer-events-none');
      btnSubmit.innerHTML = `<span class="inline-block animate-spin mr-1.5">⟳</span><span>正在注册账号...</span>`;
    }

    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username,
        nickname: nickname || username,
        password,
        invite_code: inviteCode
      })
    });

    const data = await res.json();
    if (!res.ok) {
      showAuthAlert(data.detail || '注册失败，请检查邀请码或用户名', 'error');
      return;
    }

    localStorage.setItem('aurora_auth_token', data.token);
    document.cookie = `auth_token=${encodeURIComponent(data.token)}; max-age=2592000; path=/; samesite=lax`;
    AppState.currentUser = data.user;

    closeAuthModal();
    updateUserUI();
    showToast(`注册成功！欢迎加入 AURORA，${data.user.nickname || data.user.username}！`, 'success');

    AppState.cachedCharacters = [];
    AppState.charactersLastLoaded = 0;
    if (AppState.currentView === 'favorites') {
      loadFavoritesList();
    } else if (AppState.currentCharacter) {
      loadCharacterImages(AppState.currentCharacter);
    }
    loadCharactersList(true);
    loadCharacterNavRibbon();
    loadRecentTasks();
  } catch (err) {
    showAuthAlert('网络连接异常，请重试', 'error');
  } finally {
    if (btnSubmit) {
      btnSubmit.disabled = false;
      btnSubmit.classList.remove('opacity-50', 'pointer-events-none');
      btnSubmit.innerHTML = `<i data-lucide="sparkles" class="w-4 h-4"></i><span>立即注册新账号</span>`;
      if (window.lucide) lucide.createIcons();
    }
  }
}

async function handleAuthLogout() {
  try {
    await apiFetch(`${API_BASE}/api/auth/logout`, { method: 'POST' });
  } catch (e) {}

  localStorage.removeItem('aurora_auth_token');
  document.cookie = 'auth_token=; max-age=0; path=/;';
  AppState.currentUser = null;

  updateUserUI();
  showToast('已安全退出登录', 'info');

  AppState.cachedCharacters = [];
  AppState.charactersLastLoaded = 0;
  AppState.images = [];
  if (AppState.currentView === 'favorites') {
    AppState.favoriteImages = [];
    renderFavoritesFeed();
    updateFavoritesHeaderInfo();
  } else if (AppState.currentCharacter) {
    renderGalleryFeed();
  }
  loadCharactersList(true);
  loadCharacterNavRibbon();
  loadRecentTasks();
}

async function loadAdminInvites() {
  if (!AppState.currentUser || AppState.currentUser.role !== 'admin') return;
  const listEl = document.getElementById('admin-invites-list');
  if (!listEl) return;

  try {
    const res = await apiFetch(`${API_BASE}/api/auth/invites`);
    if (!res.ok) return;
    const invites = await res.json();
    if (!invites || invites.length === 0) {
      listEl.innerHTML = `<div class="text-xs text-slate-400 py-3 text-center">暂无邀请码记录，请点击上方按钮生成</div>`;
      return;
    }

    listEl.innerHTML = invites.map(inv => `
      <div class="flex items-center justify-between p-2.5 rounded-xl bg-white/75 border border-slate-200/80 text-xs shadow-sm">
        <div class="flex items-center gap-2">
          <span class="font-mono font-bold tracking-wider ${inv.is_used ? 'text-slate-400 line-through' : 'text-sky-700 bg-sky-50 px-2 py-0.5 rounded-lg border border-sky-200/60 select-all'}">${inv.code}</span>
          <span class="text-[10px] px-2 py-0.5 rounded-full font-bold ${inv.is_used ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}">
            ${inv.is_used ? `已使用 (${inv.used_by_username || '匿名'})` : '未使用 · 有效'}
          </span>
        </div>
        <div class="flex items-center gap-1.5">
          ${!inv.is_used ? `
            <button onclick="copyInviteCode('${inv.code}')" class="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-600 font-bold text-[11px] border border-sky-200/60 transition-colors active:scale-95 cursor-pointer" title="复制邀请码">
              复制
            </button>
            <button onclick="deleteAdminInvite('${inv.code}')" class="p-1 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-transparent hover:border-rose-200 transition-colors active:scale-95 cursor-pointer" title="作废并删除邀请码">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          ` : `<span class="text-[10px] text-slate-400">${inv.used_at ? inv.used_at.slice(0, 10) : ''}</span>`}
        </div>
      </div>
    `).join('');
    if (window.lucide) lucide.createIcons({ root: listEl });
  } catch (e) {
    console.error('Failed to load admin invites:', e);
  }
}

async function createAdminInvites() {
  if (!AppState.currentUser || AppState.currentUser.role !== 'admin') return;
  try {
    const res = await apiFetch(`${API_BASE}/api/auth/invites`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ count: 3 })
    });
    if (res.ok) {
      showToast('已成功生成 3 枚高随机安全邀请码！', 'success');
      loadAdminInvites();
    } else {
      showToast('生成邀请码失败', 'error');
    }
  } catch (e) {
    showToast('网络请求异常', 'error');
  }
}

async function deleteAdminInvite(code) {
  if (!confirm(`确定要作废并删除该邀请码【${code}】吗？`)) return;
  try {
    const res = await apiFetch(`${API_BASE}/api/auth/invites/${encodeURIComponent(code)}`, {
      method: 'DELETE'
    });
    if (res.ok) {
      showToast(`已作废并删除邀请码: ${code}`, 'info');
      loadAdminInvites();
    } else {
      const err = await res.json().catch(() => ({}));
      showToast(err.detail || '删除邀请码失败', 'error');
    }
  } catch (e) {
    showToast('网络请求异常', 'error');
  }
}

function copyInviteCode(code) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(() => {
      showToast(`邀请码已复制: ${code}`, 'success');
    }).catch(() => {
      prompt('请手动复制邀请码：', code);
    });
  } else {
    prompt('请手动复制邀请码：', code);
  }
}

// =========================================================================

// =========================================================================
// ADMIN USER & PERMISSION MANAGEMENT
// =========================================================================

async function loadAdminUsers() {
  if (!AppState.currentUser || AppState.currentUser.role !== 'admin') return;
  const listEl = document.getElementById('admin-users-list');
  if (!listEl) return;

  try {
    const res = await apiFetch(`${API_BASE}/api/auth/users`);
    if (!res.ok) return;
    const users = await res.json();
    if (!users || users.length === 0) {
      listEl.innerHTML = `<div class="text-xs text-slate-400 py-3 text-center">\u6682\u65e0\u5df2\u6ce8\u518c\u7528\u6237</div>`;
      return;
    }

    listEl.innerHTML = users.map(u => {
      const isAdmin = u.role === 'admin';
      const displayName = u.nickname || u.username;
      const initial = (displayName || 'U').slice(0, 2).toUpperCase();
      const safeName = (displayName || '').replace(/'/g, "\\'");
      return `
        <div class="user-manage-card p-3.5 rounded-2xl bg-white/85 hover:bg-white border border-slate-200/90 text-xs shadow-2xs hover:shadow-md hover:border-sky-300/80 transition-all flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          
          <!-- User Profile & Stats Block -->
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 via-sky-500 to-cyan-600 text-white font-bold flex items-center justify-center text-xs shadow-sm shrink-0 select-none">
              ${initial}
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-bold text-sm text-[#0f172a] truncate max-w-[140px] sm:max-w-[200px]" title="${displayName}">${displayName}</span>
                <span class="text-[11px] font-mono text-slate-400 truncate max-w-[130px] sm:max-w-[180px]" title="@${u.username}">@${u.username}</span>
                <span class="text-[10px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap shrink-0 ${isAdmin ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-slate-100 text-slate-600 border border-slate-200'}">
                  ${isAdmin ? '管理员' : '普通账户'}
                </span>
              </div>
              <div class="flex items-center gap-2.5 mt-1 text-[11px] text-slate-500 font-mono flex-wrap">
                <span>收藏: <strong class="text-slate-700 font-semibold">${u.favorite_count || 0}</strong></span>
                <span>•</span>
                <span>任务: <strong class="text-slate-700 font-semibold">${u.task_count || 0}</strong></span>
                <span>•</span>
                <span>注册: ${(u.created_at || '').slice(0, 10)}</span>
              </div>
            </div>
          </div>

          <!-- Action Buttons Group (Dual full-width buttons on mobile, compact on desktop) -->
          <div class="flex items-center justify-end gap-2 shrink-0 pt-2.5 sm:pt-0 border-t border-slate-100/90 sm:border-t-0">
            ${isAdmin ? `
              <span class="w-full sm:w-auto justify-center text-[11px] px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700 font-bold border border-amber-200/90 flex items-center gap-1.5 shadow-2xs select-none">
                <i data-lucide="shield-check" class="w-3.5 h-3.5 text-amber-500 shrink-0"></i>
                <span class="whitespace-nowrap">最高权限</span>
              </span>
            ` : `
              <button 
                type="button"
                onclick="deleteAdminUser(${u.id}, '${safeName}')"
                class="w-full sm:w-auto h-9 sm:h-auto px-3.5 py-1.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 active:scale-95 transition-all cursor-pointer shadow-2xs whitespace-nowrap"
                title="彻底删除账户及全部图片、任务与关联邀请码"
              >
                <i data-lucide="trash-2" class="w-3.5 h-3.5 shrink-0"></i>
                <span class="whitespace-nowrap">删除账户</span>
              </button>
            `}
          </div>

        </div>
      `;
    }).join('');
    if (window.lucide) lucide.createIcons({ root: listEl });
  } catch (e) {
    console.error('Failed to load admin users:', e);
  }
}

async function deleteAdminUser(userId, username) {
  const confirmed = confirm(`【高危操作确认】\n\n确定要彻底删除账户【${username}】吗？\n\n此操作将永久清除该账户的所有抓取图片、角色进度、历史任务，且该账户注册使用过的邀请码也将随之失效作废，该操作无法撤销！`);
  if (!confirmed) return;

  try {
    const res = await apiFetch(`${API_BASE}/api/auth/users/${userId}`, {
      method: 'DELETE'
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || '删除账户失败');
    }
    showToast(data.message || `账户【${username}】已彻底删除`, 'success');
    loadAdminUsers();
    if (typeof loadAdminInvites === 'function') {
      loadAdminInvites();
    }
  } catch (e) {
    showToast('删除失败: ' + e.message, 'error');
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}


