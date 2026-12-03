(function () {
  'use strict';

  const DATA = window.BLOG_DATA;
  const state = {
    route: 'home',
    slug: null,
    filterCategory: null,
    filterTag: null,
    hue: 212,
    theme: 'light',
    petalsEnabled: true,
    trackIndex: 0,
    isPlaying: false,
    isMuted: false,
    currentTime: 0,
    audio: null,
    usingRealAudio: false,
    loadedAudioSrc: '',
    audioCtx: null,
    noteStep: 0,
    noteTimer: null,
    progressTimer: null,
    tocHeadings: [],
    lastScrollY: 0,
    scrollTicking: false,
    revealObserver: null,
    activeBgSlot: 'a',
    currentBgImage: '',
    bgResetTimer: null,
    visitorStats: {
      totalVisitors: 0,
      totalViews: 0,
      todayViews: 0,
      sessionViews: 0,
      ready: false,
      mode: 'local',
    },
    visitorIpKey: '',
    visitorIpReady: false,
    pendingRouteKeys: [],
    prefersReducedMotion:
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  };

  /* 常用 DOM 引用 */
  const el = {
    html: document.documentElement,
    webBgPhotoA: document.getElementById('web-bg-photo-a'),
    webBgPhotoB: document.getElementById('web-bg-photo-b'),
    navbarWrapper: document.getElementById('navbar-wrapper'),
    heroSection: document.getElementById('hero-section'),
    heroBg: document.getElementById('hero-bg'),
    heroDepthVeil: document.getElementById('hero-depth-veil'),
    heroCenter: document.getElementById('hero-center'),
    heroScrollDown: document.getElementById('hero-scroll-down'),
    heroBridgeBtn: document.getElementById('hero-bridge-btn'),
    mainAnchor: document.getElementById('main-anchor'),
    typewriterText: document.getElementById('typewriter-text'),
    filterStrip: document.getElementById('filter-strip'),
    viewContainer: document.getElementById('view-container'),
    sidebarCategories: document.getElementById('sidebar-categories'),
    sidebarVisitors: document.getElementById('sidebar-visitors'),
    sidebarMoments: document.getElementById('sidebar-moments'),
    momentsMoreLabel: document.getElementById('moments-more-label'),
    sidebarStats: document.getElementById('sidebar-stats'),
    tocCard: document.getElementById('toc-card'),
    tocTitle: document.getElementById('toc-widget-title'),
    tocList: document.getElementById('toc-list'),
    searchInput: document.getElementById('search-input'),
    searchResults: document.getElementById('search-results'),
    paletteBtn: document.getElementById('palette-btn'),
    palettePopover: document.getElementById('palette-popover'),
    paletteReset: document.getElementById('palette-reset'),
    hueSlider: document.getElementById('hue-slider'),
    hueValue: document.getElementById('hue-value'),
    petalToggle: document.getElementById('petal-toggle'),
    themeToggleBtn: document.getElementById('theme-toggle-btn'),
    buildToggleBtn: document.getElementById('build-toggle-btn'),
    buildExtra: document.getElementById('build-extra'),
    dockHomeBtn: document.getElementById('dock-home-btn'),
    dockTopBtn: document.getElementById('dock-top-btn'),
    mobileMenuBtn: document.getElementById('mobile-menu-btn'),
    mobileDrawer: document.getElementById('mobile-drawer'),
    mobileDrawerBackdrop: document.getElementById('mobile-drawer-backdrop'),
    mobileDrawerClose: document.getElementById('mobile-drawer-close'),
    lightbox: document.getElementById('lightbox'),
    lightboxImg: document.getElementById('lightbox-img'),
    lightboxCaption: document.getElementById('lightbox-caption'),
    lightboxClose: document.getElementById('lightbox-close'),
    toast: document.getElementById('toast'),
    petalCanvas: document.getElementById('petal-canvas'),
    /* 音乐控件 */
    musicCoverWrap: document.getElementById('music-cover-wrap'),
    musicCover: document.getElementById('music-cover'),
    musicTitle: document.getElementById('music-title'),
    musicArtist: document.getElementById('music-artist'),
    musicCurrent: document.getElementById('music-current'),
    musicDuration: document.getElementById('music-duration'),
    musicProgressWrap: document.getElementById('music-progress-wrap'),
    musicProgressFill: document.getElementById('music-progress-fill'),
    musicPlayBtn: document.getElementById('music-play-btn'),
    musicPrevBtn: document.getElementById('music-prev-btn'),
    musicNextBtn: document.getElementById('music-next-btn'),
    musicListBtn: document.getElementById('music-list-btn'),
    musicMuteBtn: document.getElementById('music-mute-btn'),
    musicPlaylist: document.getElementById('music-playlist'),
    musicImportBtn: document.getElementById('music-import-btn'),
    musicFileInput: document.getElementById('music-file-input'),
    navMusicBtn: document.getElementById('nav-music-btn'),
    navPlayBtn: document.getElementById('nav-play-btn'),
  };

  /* 工具函数 */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2200);
  }

  function scrollToContent() {
    el.mainAnchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* 主页背景图平滑渐变切换（双图层交叉淡入淡出） */
  function setAmbientBackdrop(src, pos) {
    if (!el.webBgPhotoA || !el.webBgPhotoB || !src) return;
    const targetPos = pos || 'center 35%';
    const key = `${src}|${targetPos}`;
    if (state.currentBgImage === key) return;
    state.currentBgImage = key;

    const encodedUrl = `url("${encodeURI(src)}")`;
    if (!el.webBgPhotoA.style.backgroundImage && !el.webBgPhotoB.style.backgroundImage) {
      el.webBgPhotoA.style.backgroundImage = encodedUrl;
      el.webBgPhotoA.style.backgroundPosition = targetPos;
      el.webBgPhotoA.classList.add('is-active');
      el.webBgPhotoB.classList.remove('is-active');
      state.activeBgSlot = 'a';
      return;
    }

    const nextSlot = state.activeBgSlot === 'a' ? 'b' : 'a';
    const incoming = nextSlot === 'a' ? el.webBgPhotoA : el.webBgPhotoB;
    const outgoing = nextSlot === 'a' ? el.webBgPhotoB : el.webBgPhotoA;

    incoming.style.backgroundImage = encodedUrl;
    incoming.style.backgroundPosition = targetPos;
    incoming.classList.add('is-active');
    outgoing.classList.remove('is-active');
    state.activeBgSlot = nextSlot;
  }

  /* ========================================================================
     1. 统计、分类、访问人数与侧边栏数据渲染
     ======================================================================== */
  const VISITOR_LS_KEY = 'qingyun-visitor-stats-v2';
  const VISITOR_SS_KEY = 'qingyun-visitor-session-v2';
  const VISITOR_DEVICE_KEY = 'qingyun-visitor-device-v2';
  const VISITOR_LEGACY_LS_KEY = 'qingyun-visitor-stats-v1';
  const VISITOR_LEGACY_SS_KEY = 'qingyun-visitor-session-v1';

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getCanonicalRouteKey() {
    if (state.route === 'post' && state.slug) return `post:${state.slug}`;
    return state.route || 'home';
  }

  function hashVisitorKey(input) {
    const str = String(input || '');
    let h1 = 0xdeadbeef ^ str.length;
    let h2 = 0x41c6ce57 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  }

  function isValidIp(value) {
    if (typeof value !== 'string') return false;
    const ip = value.trim();
    if (!ip || ip.length > 64) return false;
    const ipv4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
    const ipv6 = /^[0-9a-fA-F:]+$/;
    return ipv4.test(ip) || (ip.includes(':') && ipv6.test(ip));
  }

  function getVisitorConfig() {
    const cfg = DATA.site?.visitorStats || {};
    return {
      baseVisitors: Math.max(0, Number(cfg.baseVisitors) || 0),
      baseViews: Math.max(0, Number(cfg.baseViews) || 0),
      dedupeMode: cfg.dedupeMode === 'ip-site' ? 'ip-site' : 'ip-page',
      apiUrl: typeof cfg.apiUrl === 'string' ? cfg.apiUrl.trim() : '',
      ipEndpoints:
        Array.isArray(cfg.ipEndpoints) && cfg.ipEndpoints.length
          ? cfg.ipEndpoints
          : [
              'https://api.ip.sb/jsonip',
              'https://api64.ipify.org?format=json',
              'https://ipwho.is/',
              'https://api.ipify.org?format=json',
            ],
    };
  }

  function loadLocalVisitorStore() {
    const today = getTodayKey();
    const fallback = {
      uv: 0,
      pv: 0,
      todayDate: today,
      todayPv: 0,
      lastIpKey: '',
      visitedIps: {},
      viewedKeys: {},
      todayViewedKeys: {},
    };

    try {
      const raw = localStorage.getItem(VISITOR_LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const merged = {
          ...fallback,
          ...parsed,
          visitedIps:
            parsed && typeof parsed.visitedIps === 'object' && parsed.visitedIps
              ? parsed.visitedIps
              : {},
          viewedKeys:
            parsed && typeof parsed.viewedKeys === 'object' && parsed.viewedKeys
              ? parsed.viewedKeys
              : {},
          todayViewedKeys:
            parsed && typeof parsed.todayViewedKeys === 'object' && parsed.todayViewedKeys
              ? parsed.todayViewedKeys
              : {},
        };
        if (merged.todayDate !== today) {
          merged.todayDate = today;
          merged.todayPv = 0;
          merged.todayViewedKeys = {};
        }
        return merged;
      }
    } catch (_) {}

    return fallback;
  }

  function loadSessionPages() {
    try {
      const raw = sessionStorage.getItem(VISITOR_SS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.pages)) return parsed.pages;
      }
    } catch (_) {}
    return [];
  }

  function recordSessionPage(routeKey) {
    const pages = loadSessionPages();
    if (routeKey && !pages.includes(routeKey)) {
      pages.push(routeKey);
      try {
        sessionStorage.setItem(VISITOR_SS_KEY, JSON.stringify({ pages }));
      } catch (_) {}
    }
    return pages.length;
  }

  function getFallbackDeviceKey(store) {
    if (store && store.lastIpKey) return store.lastIpKey;
    try {
      const saved = localStorage.getItem(VISITOR_DEVICE_KEY);
      if (saved) return saved;
      const seed = [
        navigator.userAgent || '',
        navigator.language || '',
        `${window.screen?.width || 0}x${window.screen?.height || 0}`,
        Intl.DateTimeFormat?.().resolvedOptions?.().timeZone || '',
      ].join('|');
      const created = `dev_${hashVisitorKey(seed)}`;
      localStorage.setItem(VISITOR_DEVICE_KEY, created);
      return created;
    } catch (_) {
      return 'dev_local';
    }
  }

  function fetchPublicIp(endpoints, timeoutMs = 3200) {
    if (typeof fetch !== 'function' || navigator.onLine === false) {
      return Promise.resolve(null);
    }

    return new Promise((resolve) => {
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      let settled = false;
      let remaining = endpoints.length;

      const finish = (ip) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (controller) {
          try {
            controller.abort();
          } catch (_) {}
        }
        resolve(ip);
      };

      if (!remaining) {
        finish(null);
        return;
      }

      const timer = setTimeout(() => finish(null), timeoutMs);

      endpoints.forEach((url) => {
        fetch(url, {
          method: 'GET',
          mode: 'cors',
          cache: 'no-store',
          signal: controller ? controller.signal : undefined,
        })
          .then((res) => {
            if (!res.ok) throw new Error('HTTP error');
            return res.json();
          })
          .then((data) => {
            const candidate = data && (data.ip || data.query || data.address);
            if (isValidIp(candidate)) {
              finish(candidate.trim());
            } else {
              throw new Error('Invalid IP payload');
            }
          })
          .catch(() => {
            remaining -= 1;
            if (remaining <= 0) finish(null);
          });
      });
    });
  }

  function hydrateVisitorStatsFromCache() {
    try {
      localStorage.removeItem(VISITOR_LEGACY_LS_KEY);
      sessionStorage.removeItem(VISITOR_LEGACY_SS_KEY);
    } catch (_) {}

    const cfg = getVisitorConfig();
    const store = loadLocalVisitorStore();
    const pages = loadSessionPages();

    state.visitorStats = {
      totalVisitors: cfg.baseVisitors + (Number(store.uv) || 0),
      totalViews: cfg.baseViews + (Number(store.pv) || 0),
      todayViews: Number(store.todayPv) || 0,
      sessionViews: pages.length,
      ready: Number(store.uv) > 0 || Number(store.pv) > 0,
      mode: cfg.apiUrl ? 'remote' : 'local',
    };
  }

  function applyLocalIpDeduplicatedVisit(ipKey, routeKey) {
    const cfg = getVisitorConfig();
    const today = getTodayKey();
    const store = loadLocalVisitorStore();
    const effectiveKey = ipKey || getFallbackDeviceKey(store);

    if (effectiveKey.startsWith('ip_')) {
      store.lastIpKey = effectiveKey;
    }

    let changed = false;

    /* 1. 累计访客人数（UV）：严格按 IP 去重，同 IP 刷新或重复打开页面不增加 */
    if (!store.visitedIps[effectiveKey]) {
      store.visitedIps[effectiveKey] = today;
      store.uv = (Number(store.uv) || 0) + 1;
      changed = true;
    }

    /* 2. 累计浏览（PV）：按 IP + 页面（或 ip-site 模式下按 IP 全站）去重，刷新与重复进入不增加 */
    const viewKey = cfg.dedupeMode === 'ip-site' ? effectiveKey : `${effectiveKey}|${routeKey}`;
    if (!store.viewedKeys[viewKey]) {
      store.viewedKeys[viewKey] = today;
      store.pv = (Number(store.pv) || 0) + 1;
      changed = true;
    }

    /* 3. 今日访问：当日按同样规则去重 */
    if (!store.todayViewedKeys[viewKey]) {
      store.todayViewedKeys[viewKey] = 1;
      store.todayPv = (Number(store.todayPv) || 0) + 1;
      changed = true;
    }

    /* 4. 本次会话已浏览页数：按不同页面去重，刷新当前页不增加 */
    const sessionViews = recordSessionPage(routeKey);

    if (changed || effectiveKey.startsWith('ip_')) {
      try {
        localStorage.setItem(VISITOR_LS_KEY, JSON.stringify(store));
      } catch (_) {}
    }

    state.visitorStats = {
      totalVisitors: cfg.baseVisitors + (Number(store.uv) || 0),
      totalViews: cfg.baseViews + (Number(store.pv) || 0),
      todayViews: Number(store.todayPv) || 0,
      sessionViews,
      ready: true,
      mode: 'local',
    };
    renderVisitorWidget();
  }

  async function reportVisitToRemoteApi(apiUrl, routeKey) {
    const cfg = getVisitorConfig();
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 4000) : null;
    try {
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          page: routeKey,
          dedupeMode: cfg.dedupeMode,
          date: getTodayKey(),
        }),
        signal: controller ? controller.signal : undefined,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const remoteUv = Number(data.totalVisitors ?? data.uv);
      const remotePv = Number(data.totalViews ?? data.pv);
      const remoteToday = Number(data.todayViews ?? data.todayPv ?? 0);
      if (!Number.isFinite(remoteUv) || !Number.isFinite(remotePv)) {
        throw new Error('Invalid stats response');
      }
      const sessionViews = recordSessionPage(routeKey);
      state.visitorStats = {
        totalVisitors: cfg.baseVisitors + Math.max(0, remoteUv),
        totalViews: cfg.baseViews + Math.max(0, remotePv),
        todayViews: Math.max(0, remoteToday),
        sessionViews,
        ready: true,
        mode: 'remote',
      };
      renderVisitorWidget();
      return true;
    } catch (_) {
      return false;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function flushPendingLocalVisits() {
    const queue = state.pendingRouteKeys.splice(0, state.pendingRouteKeys.length);
    queue.forEach((rk) => applyLocalIpDeduplicatedVisit(state.visitorIpKey, rk));
  }

  async function initVisitorStats(initialRouteKey) {
    const cfg = getVisitorConfig();
    const routeKey = initialRouteKey || getCanonicalRouteKey();
    recordSessionPage(routeKey);

    if (cfg.apiUrl) {
      const ok = await reportVisitToRemoteApi(cfg.apiUrl, routeKey);
      if (ok) {
        state.visitorIpReady = true;
        return;
      }
    }

    state.pendingRouteKeys.push(routeKey);
    const ip = await fetchPublicIp(cfg.ipEndpoints);
    const store = loadLocalVisitorStore();
    state.visitorIpKey = ip ? `ip_${hashVisitorKey(ip)}` : getFallbackDeviceKey(store);
    state.visitorIpReady = true;
    flushPendingLocalVisits();
  }

  function recordRouteView(routeKey) {
    const targetKey = routeKey || getCanonicalRouteKey();
    const cfg = getVisitorConfig();
    recordSessionPage(targetKey);

    if (cfg.apiUrl) {
      reportVisitToRemoteApi(cfg.apiUrl, targetKey).then((ok) => {
        if (!ok) {
          if (state.visitorIpReady) {
            applyLocalIpDeduplicatedVisit(state.visitorIpKey, targetKey);
          } else {
            state.pendingRouteKeys.push(targetKey);
          }
        }
      });
      return;
    }

    if (state.visitorIpReady) {
      applyLocalIpDeduplicatedVisit(state.visitorIpKey, targetKey);
    } else if (!state.pendingRouteKeys.includes(targetKey)) {
      state.pendingRouteKeys.push(targetKey);
    }
  }

  function renderVisitorWidget() {
    if (!el.sidebarVisitors) return;
    const { totalVisitors, totalViews, todayViews, sessionViews, ready } = state.visitorStats;
    const showPlaceholder = !ready && totalVisitors === 0 && totalViews === 0;
    const fmt = (n) => (showPlaceholder ? '—' : n.toLocaleString('zh-CN'));
    el.sidebarVisitors.innerHTML = `
      <div class="visitor-hero-box">
        <div class="visitor-hero-head">
          <span class="visitor-hero-label">累计访客人数</span>
          <span class="visitor-live-pill" title="已启用同 IP 去重，重复访问或刷新不重复计数">
            <span class="visitor-live-dot" aria-hidden="true"></span>
            <span>IP 去重</span>
          </span>
        </div>
        <div class="visitor-hero-num">
          <strong>${fmt(totalVisitors)}</strong>
          <span>人</span>
        </div>
      </div>
      <div class="visitor-sub-grid">
        <div class="visitor-sub-tile">
          <span class="visitor-sub-label">累计浏览</span>
          <strong class="visitor-sub-value">${fmt(totalViews)}</strong>
        </div>
        <div class="visitor-sub-tile tone-emerald">
          <span class="visitor-sub-label">今日访问</span>
          <strong class="visitor-sub-value">${fmt(todayViews)}</strong>
        </div>
      </div>
      <div class="visitor-foot">
        <span>本次会话已浏览</span>
        <strong>${Math.max(1, sessionViews)} 页</strong>
      </div>
    `;
  }

  function getCategoryMap() {
    const map = new Map();
    DATA.posts.forEach((p) => {
      map.set(p.category, (map.get(p.category) || 0) + 1);
    });
    return map;
  }

  function getTagMap() {
    const map = new Map();
    DATA.posts.forEach((p) => {
      p.tags.forEach((t) => map.set(t, (map.get(t) || 0) + 1));
    });
    return map;
  }

  function renderSidebars() {
    const catMap = getCategoryMap();
    const tagMap = getTagMap();
    const toneCycle = ['sky', 'emerald', 'amber', 'violet', 'rose', 'azure'];

    /* 左侧分类列表 */
    el.sidebarCategories.innerHTML = Array.from(catMap.entries())
      .map(
        ([cat, count], idx) => {
          const tone = toneCycle[idx % toneCycle.length];
          return `
        <li>
          <button type="button" class="category-item-btn tone-${tone} ${state.route === 'home' && state.filterCategory === cat ? 'active' : ''}" data-filter-category="${escapeHtml(cat)}">
            <span class="cat-name-wrap">
              <span class="cat-dot tone-${tone}" aria-hidden="true"></span>
              <span>${escapeHtml(cat)}</span>
            </span>
            <span class="count-pill tone-${tone}">${count}</span>
          </button>
        </li>`;
        },
      )
      .join('');

    /* 左侧网站访问人数 */
    renderVisitorWidget();

    /* 右侧最新动态（显示最新 2 条） */
    el.sidebarMoments.innerHTML = DATA.moments
      .slice(0, 2)
      .map(
        (m) => `
        <div class="moment-mini-item">
          <div class="moment-head">
            <span class="moment-date">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
              ${escapeHtml(m.date)}
            </span>
            ${m.pinned ? `<span class="moment-pin">置顶</span>` : ''}
          </div>
          <p class="moment-text">${escapeHtml(m.text)}</p>
        </div>`,
      )
      .join('');
    el.momentsMoreLabel.textContent = `更多动态 (${DATA.moments.length})`;

    /* 右侧站点统计 */
    const totalWords = DATA.posts.reduce((sum, p) => sum + p.words, 0);
    const startMs = new Date(DATA.site.createdDate).getTime();
    const runDays = Math.max(1, Math.floor((Date.now() - startMs) / 86400000));
    const statsRows = [
      {
        label: '文章',
        value: DATA.posts.length,
        tone: 'azure',
        icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
      },
      {
        label: '分类',
        value: catMap.size,
        tone: 'amber',
        icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
      },
      {
        label: '标签',
        value: tagMap.size,
        tone: 'rose',
        icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`,
      },
      {
        label: '总字数',
        value: totalWords.toLocaleString('zh-CN'),
        tone: 'violet',
        icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
      },
      {
        label: '运行时长',
        value: `${runDays} 天`,
        tone: 'emerald',
        icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>`,
      },
      {
        label: '最后活动',
        value: '今天',
        tone: 'sky',
        icon: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
      },
    ];

    el.sidebarStats.innerHTML = statsRows
      .map(
        (r) => `
        <li>
          <span class="stat-label">
            <span class="row-icon-badge tone-${r.tone}" aria-hidden="true">${r.icon}</span>
            ${r.label}
          </span>
          <strong>${r.value}</strong>
        </li>`,
      )
      .join('');
  }

  /* 顶部快捷分类胶囊栏（对应参考图2） */
  function renderFilterStrip() {
    const catMap = getCategoryMap();
    const isHomeAll = state.route === 'home' && !state.filterCategory && !state.filterTag;

    let html = `
      <button type="button" class="strip-chip icon-only ${isHomeAll ? 'active' : ''}" data-route="home" title="返回全部文章" aria-label="全部文章">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/></svg>
      </button>
      <button type="button" class="strip-chip ${state.route === 'archive' ? 'active' : ''}" data-route="archive">
        <span>归档</span>
        <span class="chip-num">${DATA.posts.length}</span>
      </button>`;

    catMap.forEach((count, cat) => {
      const active = state.route === 'home' && state.filterCategory === cat;
      html += `
        <button type="button" class="strip-chip ${active ? 'active' : ''}" data-filter-category="${escapeHtml(cat)}">
          <span>${escapeHtml(cat)}</span>
          <span class="chip-num">${count}</span>
        </button>`;
    });

    html += `
      <a href="#gallery" class="strip-more" data-route="gallery">
        <span>更多</span>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="9 18 15 12 9 6"/></svg>
      </a>`;

    el.filterStrip.innerHTML = html;
  }

  /* ========================================================================
     2. 主内容视图渲染（主页 / 文章详情 / 关于我 / 归档 / 动态 / 图集 / 友链）
     ======================================================================== */
  function renderHomeView() {
    const isFiltered = Boolean(state.filterCategory || state.filterTag);

    /* 默认主页：大图片视觉跳转模式，不在主页罗列文章 */
    if (!isFiltered && Array.isArray(DATA.homePortals) && DATA.homePortals.length) {
      el.viewContainer.innerHTML = `
        <section class="home-portal-stage" aria-label="主页视觉入口">
          ${DATA.homePortals
            .map((item, idx) => {
              const href = item.route === 'post' && item.slug ? `#post/${item.slug}` : `#${item.route}`;
              const ctaText =
                item.route === 'archive'
                  ? `${item.actionLabel} · ${DATA.posts.length} 篇`
                  : item.actionLabel;
              return `
                <a
                  href="${escapeHtml(href)}"
                  class="portal-card portal-${escapeHtml(item.variant)} tone-${escapeHtml(item.tone || 'sky')}"
                  data-route="${escapeHtml(item.route)}"
                  ${item.slug ? `data-slug="${escapeHtml(item.slug)}"` : ''}
                  data-bg-image="${escapeHtml(item.image)}"
                  data-bg-pos="${escapeHtml(item.position || 'center')}"
                  aria-label="${escapeHtml(item.title)} - ${escapeHtml(ctaText)}"
                >
                  <img
                    class="portal-img"
                    src="${escapeHtml(item.image)}"
                    alt="${escapeHtml(item.title)}"
                    style="object-position:${escapeHtml(item.position || 'center')};"
                    loading="${idx === 0 ? 'eager' : 'lazy'}"
                  />
                  <div class="portal-scrim" aria-hidden="true"></div>
                  <div class="portal-top">
                    <span class="portal-badge">
                      <span class="portal-badge-dot" aria-hidden="true"></span>
                      ${escapeHtml(item.badge)}
                    </span>
                  </div>
                  <div class="portal-bottom">
                    <h2 class="portal-title">${escapeHtml(item.title)}</h2>
                    <span class="portal-cta">
                      <span>${escapeHtml(ctaText)}</span>
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </span>
                  </div>
                </a>`;
            })
            .join('')}
        </section>`;

      /* 主页右侧目录同步为视觉入口快速导览 */
      el.tocTitle.textContent = '页面导览';
      el.tocList.innerHTML = DATA.homePortals
        .map((item, idx) => {
          const href = item.route === 'post' && item.slug ? `#post/${item.slug}` : `#${item.route}`;
          return `
            <a
              href="${escapeHtml(href)}"
              class="toc-link ${idx === 0 ? 'active' : ''}"
              data-route="${escapeHtml(item.route)}"
              ${item.slug ? `data-slug="${escapeHtml(item.slug)}"` : ''}
            >
              <span class="toc-num">${idx + 1}</span>
              <span>${escapeHtml(item.title)}</span>
            </a>`;
        })
        .join('');
      state.tocHeadings = [];
      return;
    }

    /* 点击侧栏分类或标签筛选时的文章筛选视图 */
    let posts = DATA.posts.slice();
    if (state.filterCategory) {
      posts = posts.filter((p) => p.category === state.filterCategory);
    }
    if (state.filterTag) {
      posts = posts.filter((p) => p.tags.includes(state.filterTag));
    }

    const filterDesc = state.filterCategory
      ? `分类：<strong>${escapeHtml(state.filterCategory)}</strong>`
      : `标签：<strong>#${escapeHtml(state.filterTag)}</strong>`;
    let html = `
      <div class="card active-filter-banner">
        <span>当前筛选 · ${filterDesc}（共 ${posts.length} 篇）</span>
        <button type="button" class="clear-filter-btn" id="clear-filter-btn">返回主页</button>
      </div>`;

    html += posts
      .map(
        (post) => `
        <article class="card post-card" data-open-post="${escapeHtml(post.slug)}">
          <div class="post-card-body">
            <div>
              <h2 class="post-card-title">
                <span>${escapeHtml(post.title)}</span>
                ${post.pinned ? `<span class="pin-badge">置顶</span>` : ''}
              </h2>
              <div class="post-meta-row" style="margin-top: 10px;">
                <span class="meta-pill">
                  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  ${escapeHtml(post.date)}
                </span>
                <span class="meta-pill">
                  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                  ${escapeHtml(post.category)}
                </span>
                ${post.tags
                  .map((t) => `<span class="meta-pill subtle"># ${escapeHtml(t)}</span>`)
                  .join('')}
              </div>
              <p class="post-excerpt" style="margin-top: 10px;">${escapeHtml(post.excerpt)}</p>
            </div>
            <div class="post-card-footer">
              <span>${post.words.toLocaleString('zh-CN')} 字 · 约 ${post.readMinutes} 分钟</span>
              <span class="post-read-more">阅读全文 →</span>
            </div>
          </div>
          <div class="post-card-cover">
            <img src="${escapeHtml(post.cover)}" alt="${escapeHtml(post.title)}" style="object-position:${post.coverPosition || 'center'};" />
            <div class="cover-enter-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
            </div>
          </div>
        </article>`,
      )
      .join('');

    el.viewContainer.innerHTML = html;

    el.tocTitle.textContent = '快速导览';
    el.tocList.innerHTML = posts
      .map(
        (p, idx) => `
        <a href="#post/${escapeHtml(p.slug)}" class="toc-link ${idx === 0 ? 'active' : ''}" data-route="post" data-slug="${escapeHtml(p.slug)}">
          <span class="toc-num">${idx + 1}</span>
          <span>${escapeHtml(p.title)}</span>
        </a>`,
      )
      .join('');
    state.tocHeadings = [];
  }

  function renderPostView(slug) {
    const idx = DATA.posts.findIndex((p) => p.slug === slug);
    const post = idx >= 0 ? DATA.posts[idx] : DATA.posts[0];
    const prevPost = idx > 0 ? DATA.posts[idx - 1] : null;
    const nextPost = idx >= 0 && idx < DATA.posts.length - 1 ? DATA.posts[idx + 1] : null;

    document.title = `${post.title} - ${DATA.site.name}`;

    el.viewContainer.innerHTML = `
      <article class="card article-card">
        <div class="article-stats-top">
          <span>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="16" y2="12"/><line x1="4" y1="17" x2="12" y2="17"/></svg>
            ${post.words.toLocaleString('zh-CN')} 字
          </span>
          <span>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
            ${post.readMinutes} 分钟
          </span>
        </div>

        <h1 class="article-h1">${escapeHtml(post.title)}</h1>

        <div class="post-meta-row">
          <span class="meta-pill">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            ${escapeHtml(post.date)}
          </span>
          <button type="button" class="meta-pill" style="border:none;cursor:pointer;" data-filter-category="${escapeHtml(post.category)}">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
            ${escapeHtml(post.category)}
          </button>
          ${post.tags
            .map(
              (t) =>
                `<button type="button" class="meta-pill" style="border:none;cursor:pointer;" data-filter-tag="${escapeHtml(t)}"># ${escapeHtml(t)}</button>`,
            )
            .join('')}
        </div>

        ${
          post.cover
            ? `<div class="article-cover-hero">
                <img src="${escapeHtml(post.cover)}" alt="${escapeHtml(post.title)}" style="object-position:${post.coverPosition || 'center'};" />
              </div>`
            : ''
        }

        <div class="prose" id="article-prose">
          ${post.content}
        </div>

        <div class="license-box">
          <span>本文作者：<strong>${DATA.site.author}</strong></span>
          <span>许可协议：<strong>CC BY-NC-SA 4.0</strong>（转载请注明出处）</span>
        </div>
      </article>

      <nav class="post-nav-grid" aria-label="上下篇文章切换">
        ${
          prevPost
            ? `<a href="#post/${escapeHtml(prevPost.slug)}" class="card post-nav-card" data-route="post" data-slug="${escapeHtml(prevPost.slug)}">
                <span class="post-nav-label">← 上一篇</span>
                <span class="post-nav-title">${escapeHtml(prevPost.title)}</span>
              </a>`
            : `<a href="#home" class="card post-nav-card" data-route="home">
                <span class="post-nav-label">← 返回列表</span>
                <span class="post-nav-title">查看全部博客文章</span>
              </a>`
        }
        ${
          nextPost
            ? `<a href="#post/${escapeHtml(nextPost.slug)}" class="card post-nav-card next" data-route="post" data-slug="${escapeHtml(nextPost.slug)}">
                <span class="post-nav-label">下一篇 →</span>
                <span class="post-nav-title">${escapeHtml(nextPost.title)}</span>
              </a>`
            : `<a href="#archive" class="card post-nav-card next" data-route="archive">
                <span class="post-nav-label">继续探索 →</span>
                <span class="post-nav-title">查看全部时间归档</span>
              </a>`
        }
      </nav>
    `;

    /* 为文章内所有代码块添加一键复制按钮 */
    el.viewContainer.querySelectorAll('pre').forEach((pre) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-code-btn';
      btn.textContent = '复制';
      btn.addEventListener('click', () => {
        const code = pre.querySelector('code')?.innerText || pre.innerText;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(() => {
            btn.textContent = '已复制';
            showToast('代码已复制到剪贴板');
            setTimeout(() => (btn.textContent = '复制'), 1600);
          });
        } else {
          showToast('当前环境不支持自动复制，请手动选择');
        }
      });
      pre.appendChild(btn);
    });

    buildArticleToc();
  }

  /* 动态构建右侧文章目录（完全还原参考图1的 1 / 2 / 1.1 / 1.2 样式） */
  function buildArticleToc() {
    const prose = document.getElementById('article-prose');
    if (!prose) return;
    const headings = Array.from(prose.querySelectorAll('h2, h3'));
    el.tocTitle.textContent = '文章目录';

    if (!headings.length) {
      el.tocList.innerHTML = `<span style="font-size:0.84rem;color:var(--text-muted);">本文暂无子目录</span>`;
      state.tocHeadings = [];
      return;
    }

    let h2Count = 0;
    let h3Count = 0;
    state.tocHeadings = headings;

    el.tocList.innerHTML = headings
      .map((heading, i) => {
        if (!heading.id) heading.id = `heading-${i + 1}`;
        const isH2 = heading.tagName === 'H2';
        if (isH2) {
          h2Count += 1;
          h3Count = 0;
          return `
            <a href="#${escapeHtml(heading.id)}" class="toc-link ${i === 0 ? 'active' : ''}" data-toc-id="${escapeHtml(heading.id)}">
              <span class="toc-num">${h2Count}</span>
              <span>${escapeHtml(heading.textContent)}</span>
            </a>`;
        } else {
          h3Count += 1;
          return `
            <a href="#${escapeHtml(heading.id)}" class="toc-link level-3" data-toc-id="${escapeHtml(heading.id)}">
              <span class="toc-dot"></span>
              <span>${h2Count}.${h3Count} ${escapeHtml(heading.textContent)}</span>
            </a>`;
        }
      })
      .join('');
  }

  /* 关于我页面（高度还原参考图2的结构与风格，顶部插入新图 8.jpg） */
  function renderAboutView() {
    document.title = `关于我 - ${DATA.site.name}`;
    el.viewContainer.innerHTML = `
      <section class="card page-card prose">
        <figure class="page-hero-banner">
          <img src="图片/8.jpg" alt="暖阳与掌中小猫" style="object-position: 50% 34%;" draggable="false" />
          <figcaption class="page-hero-caption">
            <span class="page-hero-tag">ABOUT · 温柔续章</span>
            <span>斑驳日光与安静码字的自留地</span>
          </figcaption>
        </figure>
        <h1 class="page-title">关于我 / About Me</h1>
        <p>你好！我是 <strong>${escapeHtml(DATA.site.name)}（${escapeHtml(DATA.site.author)}）</strong>，热爱前端设计、清透蓝色系插画与简洁优雅的代码排版。这里用来记录平时的学习笔记、工具折腾心得以及旅途中的蓝天碎片。</p>

        <h2 id="about-site">🛠️ 关于本站</h2>
        <p>这个静态个人博客借鉴了 <strong>Firefly / Fuwari</strong> 经典的清透三栏卡片布局骨架，并完全改用 <strong>纯原生 HTML + CSS + JavaScript</strong> 手写实现，将整体视觉转换为通透宁静的 <strong>澄海蓝色调</strong>。</p>
        <p>页面保留了全屏开屏视觉（使用本地 <code>图片/1.jpg</code>）、毛玻璃悬浮顶栏、个人名片与旋转音乐播放器、实时搜索、蓝色色相调节器、深浅色切换以及阅读吸顶目录，双击本地 HTML 文件即可流畅访问。</p>

        <ul class="about-link-list">
          <li><span class="about-badge">🖥️</span><strong>布局骨架：</strong>三栏卡片流 + 全屏开屏入口（支持平板与手机自适应）</li>
          <li><span class="about-badge">🎨</span><strong>主题色调：</strong>澄海蓝（默认 HSL 212°，右上角调色盘可自由切换冰川/晴空/深海/星夜）</li>
          <li><span class="about-badge">🖼️</span><strong>精选图片：</strong>全部替换为本地 <code>图片/</code> 文件夹中的 ${DATA.gallery.length} 张高清插画 → <a href="#gallery" data-route="gallery">浏览蓝调图集</a></li>
          <li><span class="about-badge">📝</span><strong>示例笔记：</strong>支持规范 Markdown 排版与吸顶目录联动 → <a href="#post/markdown-study" data-route="post" data-slug="markdown-study">阅读 Markdown学习</a></li>
          <li><span class="about-badge">🎵</span><strong>离线音乐：</strong>左侧边栏支持本地 MP3 播放、旋转唱片与进度拖拽</li>
        </ul>

        <h2 id="about-contact">📬 联系与交流</h2>
        <p>如果你也喜欢二次元蓝调美学或前端静态站折腾，欢迎通过 <a href="#friends" data-route="friends">友链大厅</a> 与 <a href="#moments" data-route="moments">最新动态</a> 交流分享灵感。</p>
      </section>
    `;

    buildSimpleToc([
      { id: 'about-site', label: '关于本站' },
      { id: 'about-contact', label: '联系与交流' },
    ]);
  }

  function renderArchiveView() {
    document.title = `时间归档 - ${DATA.site.name}`;
    el.viewContainer.innerHTML = `
      <section class="card page-card">
        <figure class="page-hero-banner">
          <img src="图片/7.jpg" alt="晴空道口与盛夏云" style="object-position: 50% 34%;" draggable="false" />
          <figcaption class="page-hero-caption">
            <span class="page-hero-tag">ARCHIVE · 晴空夏云</span>
            <span>把走过的灵感按时间线悉数收藏</span>
          </figcaption>
        </figure>
        <h1 class="page-title">文章归档 / Archive</h1>
        <p class="page-lead" style="margin-bottom:18px;">共收录 <strong>${DATA.posts.length}</strong> 篇蓝海笔记，按发布时间倒序排列。</p>
        <div class="archive-year">
          <span>2026</span>
          <span class="count-pill">${DATA.posts.length} 篇</span>
        </div>
        <ul class="archive-list">
          ${DATA.posts
            .map(
              (p) => `
              <li class="archive-item" data-open-post="${escapeHtml(p.slug)}">
                <span class="archive-date">${escapeHtml(p.date.slice(5))}</span>
                <span class="archive-dot"></span>
                <span class="archive-title">${escapeHtml(p.title)}</span>
                <span class="archive-cat">${escapeHtml(p.category)}</span>
              </li>`,
            )
            .join('')}
        </ul>
      </section>
    `;
    el.tocTitle.textContent = '归档年份';
    el.tocList.innerHTML = `
      <a href="#archive" class="toc-link active" data-route="archive">
        <span class="toc-num">1</span>
        <span>2026 年（${DATA.posts.length}）</span>
      </a>`;
    state.tocHeadings = [];
  }

  function renderMomentsView() {
    document.title = `最新动态 - ${DATA.site.name}`;
    el.viewContainer.innerHTML = `
      <section class="card page-card">
        <h1 class="page-title">最新动态 / Moments</h1>
        <p class="page-lead">记录零散的灵感、心情、插画碎片与博客迭代足迹。</p>
        <div class="moments-full-list">
          ${DATA.moments
            .map(
              (m) => `
              <article class="moment-full-card">
                <div class="moment-head" style="margin-bottom:8px;">
                  <span class="moment-date">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
                    ${escapeHtml(m.date)}
                  </span>
                  ${m.pinned ? `<span class="moment-pin">置顶动态</span>` : ''}
                </div>
                <p class="moment-full-text">${escapeHtml(m.text)}</p>
                ${
                  m.image
                    ? `<figure class="moment-photo" ${
                        typeof m.galleryIdx === 'number'
                          ? `data-lightbox-idx="${m.galleryIdx}"`
                          : `data-lightbox-src="${escapeHtml(m.image)}" data-lightbox-caption="${escapeHtml(m.text || '动态配图')}"`
                      } title="点击查看大图">
                        <img src="${escapeHtml(m.image)}" alt="${escapeHtml(m.text || '动态配图')}" style="object-position:${m.imagePos || '50% 40%'};" />
                      </figure>`
                    : ''
                }
              </article>`,
            )
            .join('')}
        </div>
      </section>
    `;
    el.tocTitle.textContent = '页面导航';
    el.tocList.innerHTML = `
      <a href="#moments" class="toc-link active" data-route="moments"><span class="toc-num">1</span><span>全部动态 (${DATA.moments.length})</span></a>
      <a href="#home" class="toc-link" data-route="home"><span class="toc-num">2</span><span>返回文章主页</span></a>`;
    state.tocHeadings = [];
  }

  function renderGalleryView() {
    document.title = `蓝调图集 - ${DATA.site.name}`;
    el.viewContainer.innerHTML = `
      <section class="card page-card">
        <h1 class="page-title">蓝调图集 / Gallery</h1>
        <p class="page-lead">收录本地 <code>图片/</code> 文件夹内的全部 ${DATA.gallery.length} 张高清壁纸，点击任意卡片即可大图预览。</p>
        <div class="gallery-grid">
          ${DATA.gallery
            .map(
              (item, idx) => `
              <figure class="gallery-item" style="margin:0;" data-lightbox-idx="${idx}">
                <div class="gallery-thumb">
                  <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.title)}" style="object-position:${item.pos || 'center'};" />
                </div>
                <figcaption class="gallery-caption">
                  <div class="gallery-caption-top">
                    <strong>${escapeHtml(item.title)}</strong>
                    <span class="pin-badge">${escapeHtml(item.tag)}</span>
                  </div>
                  <p>${escapeHtml(item.desc)}</p>
                </figcaption>
              </figure>`,
            )
            .join('')}
        </div>
      </section>
    `;
    el.tocTitle.textContent = '图集清单';
    el.tocList.innerHTML = DATA.gallery
      .map(
        (g, idx) => `
        <a href="javascript:void(0)" class="toc-link ${idx === 0 ? 'active' : ''}" data-lightbox-idx="${idx}">
          <span class="toc-num">${idx + 1}</span>
          <span>${escapeHtml(g.title)}</span>
        </a>`,
      )
      .join('');
    state.tocHeadings = [];
  }

  function renderFriendsView() {
    document.title = `友情链接 - ${DATA.site.name}`;
    el.viewContainer.innerHTML = `
      <section class="card page-card">
        <figure class="page-hero-banner">
          <img src="图片/9.jpg" alt="雾蓝飞羽与微风" style="object-position: 50% 34%;" draggable="false" />
          <figcaption class="page-hero-caption">
            <span class="page-hero-tag">FRIENDS · 雾蓝飞羽</span>
            <span>海内存知己，天涯若比邻</span>
          </figcaption>
        </figure>
        <h1 class="page-title">友情链接 / Friends</h1>
        <p class="page-lead">海内存知己，天涯若比邻。以下为示例友链卡片展示。</p>
        <div class="friends-grid">
          ${DATA.friends
            .map(
              (f) => `
              <a href="#about" class="friend-card" data-route="about">
                <img src="${escapeHtml(f.avatar)}" alt="${escapeHtml(f.name)}" class="friend-avatar" style="object-position:${f.pos || 'center'};" />
                <div class="friend-info">
                  <h4>${escapeHtml(f.name)} <span class="pin-badge" style="margin-left:4px;">${escapeHtml(f.tag)}</span></h4>
                  <p>${escapeHtml(f.desc)}</p>
                </div>
              </a>`,
            )
            .join('')}
        </div>
      </section>
    `;
    el.tocTitle.textContent = '快捷跳转';
    el.tocList.innerHTML = `
      <a href="#friends" class="toc-link active" data-route="friends"><span class="toc-num">1</span><span>友链列表</span></a>
      <a href="#about" class="toc-link" data-route="about"><span class="toc-num">2</span><span>关于本站</span></a>`;
    state.tocHeadings = [];
  }

  function buildSimpleToc(items) {
    el.tocTitle.textContent = '页面目录';
    el.tocList.innerHTML = items
      .map(
        (it, idx) => `
        <a href="#${escapeHtml(it.id)}" class="toc-link ${idx === 0 ? 'active' : ''}" data-toc-id="${escapeHtml(it.id)}">
          <span class="toc-num">${idx + 1}</span>
          <span>${escapeHtml(it.label)}</span>
        </a>`,
      )
      .join('');
    state.tocHeadings = items.map((it) => document.getElementById(it.id)).filter(Boolean);
  }

  /* ========================================================================
     3. 路由控制与导航状态同步
     ======================================================================== */
  function updateActiveNav() {
    document.querySelectorAll('.nav-link').forEach((n) => n.classList.remove('active'));
    if (state.route === 'home') {
      document.querySelector('.nav-link[data-route="home"]')?.classList.add('active');
    } else if (state.route === 'post' || state.route === 'archive') {
      document.querySelector('.nav-link[data-route-group="articles"]')?.classList.add('active');
    } else if (state.route === 'moments' || state.route === 'friends') {
      document.querySelector('.nav-link[data-route-group="social"]')?.classList.add('active');
    } else if (state.route === 'gallery') {
      document.querySelector('.nav-link[data-route-group="mine"]')?.classList.add('active');
    } else if (state.route === 'about') {
      document.querySelector('.nav-link[data-route-group="about"]')?.classList.add('active');
    }
  }

  function navigate(route, opts = {}) {
    const prevRouteKey = getCanonicalRouteKey();
    state.route = route;
    state.slug = opts.slug || null;
    if (route === 'home') {
      state.filterCategory = opts.category !== undefined ? opts.category : null;
      state.filterTag = opts.tag !== undefined ? opts.tag : null;
      if (state.filterCategory) {
        document.title = `${state.filterCategory} - ${DATA.site.name}`;
      } else if (state.filterTag) {
        document.title = `#${state.filterTag} - ${DATA.site.name}`;
      } else {
        document.title = `${DATA.site.name} - 蓝海之上清风起`;
      }
    } else {
      state.filterCategory = null;
      state.filterTag = null;
    }

    const nextRouteKey = getCanonicalRouteKey();
    if (!opts.isInitial && nextRouteKey !== prevRouteKey) {
      recordRouteView(nextRouteKey);
    }

    const isFilteredHome = route === 'home' && Boolean(state.filterCategory || state.filterTag);
    const isDefaultHome = route === 'home' && !isFilteredHome;
    document.body.dataset.route = route;
    document.body.dataset.filtered = isFilteredHome ? 'true' : 'false';
    document.body.dataset.subpage = isDefaultHome ? 'false' : 'true';

    if (route === 'home' && !isFilteredHome) {
      setAmbientBackdrop(DATA.site.defaultBackdrop || '图片/2.jpg', '50% 34%');
    }

    const targetHash =
      route === 'post' && state.slug
        ? `#post/${state.slug}`
        : route === 'home' && state.filterCategory
          ? `#category/${encodeURIComponent(state.filterCategory)}`
          : route === 'home' && state.filterTag
            ? `#tag/${encodeURIComponent(state.filterTag)}`
            : `#${route}`;
    if (!opts.fromHash && window.location.hash !== targetHash) {
      history.pushState(null, '', targetHash);
    }

    if (route === 'home') renderHomeView();
    else if (route === 'post') renderPostView(state.slug);
    else if (route === 'about') renderAboutView();
    else if (route === 'archive') renderArchiveView();
    else if (route === 'moments') renderMomentsView();
    else if (route === 'gallery') renderGalleryView();
    else if (route === 'friends') renderFriendsView();

    renderFilterStrip();
    renderSidebars();
    updateActiveNav();
    closeMobileDrawer();

    if (!isDefaultHome) {
      el.filterStrip?.classList.add('is-inview');
      el.navbarWrapper.classList.remove('nav-hidden');
      if (opts.scroll || !opts.isInitial) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      observeReveals(el.viewContainer);
    } else {
      observeReveals(el.viewContainer);
      if (opts.scroll) {
        scrollToContent();
      }
    }

    updateScrollEffects();
  }

  function safeDecodeHashPart(raw) {
    try {
      return decodeURIComponent(raw);
    } catch (_) {
      return raw;
    }
  }

  function handleHashRoute(shouldScroll, isInitial = false) {
    const hash = window.location.hash.replace(/^#/, '');
    if (!hash || hash === 'home') {
      navigate('home', { fromHash: true, scroll: shouldScroll, isInitial });
    } else if (hash.startsWith('category/')) {
      navigate('home', {
        category: safeDecodeHashPart(hash.slice(9)),
        tag: null,
        fromHash: true,
        scroll: true,
        isInitial,
      });
    } else if (hash.startsWith('tag/')) {
      navigate('home', {
        category: null,
        tag: safeDecodeHashPart(hash.slice(4)),
        fromHash: true,
        scroll: true,
        isInitial,
      });
    } else if (hash.startsWith('post/')) {
      navigate('post', { slug: hash.slice(5), fromHash: true, scroll: true, isInitial });
    } else if (['about', 'archive', 'moments', 'gallery', 'friends'].includes(hash)) {
      navigate(hash, { fromHash: true, scroll: true, isInitial });
    } else {
      navigate('home', { fromHash: true, scroll: false, isInitial });
    }
  }

  /* ========================================================================
     4. 顶部搜索、调色盘、深浅色与滚动监听
     ======================================================================== */
  function applyTheme(theme) {
    state.theme = theme;
    el.html.setAttribute('data-theme', theme);
    const sun = el.themeToggleBtn.querySelector('.sun-svg');
    const moon = el.themeToggleBtn.querySelector('.moon-svg');
    if (theme === 'dark') {
      sun.setAttribute('hidden', '');
      moon.removeAttribute('hidden');
    } else {
      moon.setAttribute('hidden', '');
      sun.removeAttribute('hidden');
    }
    try {
      localStorage.setItem('canglan-theme', theme);
    } catch (_) {}
  }

  function applyHue(hue) {
    const clamped = Math.max(188, Math.min(248, Number(hue) || 212));
    state.hue = clamped;
    el.html.style.setProperty('--hue', String(clamped));
    el.hueSlider.value = String(clamped);
    el.hueValue.textContent = `${clamped}°`;
    document.querySelectorAll('.hue-chip').forEach((chip) => {
      chip.classList.toggle('active', Number(chip.dataset.hue) === clamped);
    });
    try {
      localStorage.setItem('canglan-hue', String(clamped));
    } catch (_) {}
  }

  function initSearch() {
    el.searchInput.addEventListener('input', () => {
      const q = el.searchInput.value.trim().toLowerCase();
      if (!q) {
        el.searchResults.setAttribute('hidden', '');
        return;
      }
      const matches = DATA.posts.filter((p) => {
        const hay = `${p.title} ${p.excerpt} ${p.category} ${p.tags.join(' ')}`.toLowerCase();
        return hay.includes(q);
      });

      if (!matches.length) {
        el.searchResults.innerHTML = `<div class="search-empty">没有找到包含 “${escapeHtml(q)}” 的文章</div>`;
      } else {
        el.searchResults.innerHTML = matches
          .map(
            (p) => `
            <a href="#post/${escapeHtml(p.slug)}" class="search-result-item" data-route="post" data-slug="${escapeHtml(p.slug)}">
              <div class="search-result-title">${escapeHtml(p.title)}</div>
              <div class="search-result-meta">${escapeHtml(p.date)} · ${escapeHtml(p.category)}</div>
            </a>`,
          )
          .join('');
      }
      el.searchResults.removeAttribute('hidden');
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#search-box')) {
        el.searchResults.setAttribute('hidden', '');
      }
      if (!e.target.closest('.palette-wrapper')) {
        el.palettePopover.setAttribute('hidden', '');
      }
    });
  }

  function initScrollReveal() {
    if (state.prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      document.querySelectorAll('.reveal-item').forEach((node) => node.classList.add('is-inview'));
      return;
    }

    state.revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            state.revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.01 },
    );

    const staticTargets = [
      document.getElementById('hero-bridge'),
      el.filterStrip,
      ...document.querySelectorAll('.sidebar-left > .card'),
      ...document.querySelectorAll('.sidebar-right > .card:not(.toc-card)'),
      document.querySelector('.site-footer'),
    ].filter(Boolean);

    attachRevealTargets(staticTargets);
  }

  function attachRevealTargets(nodes) {
    let belowFoldIndex = 0;
    const vh = window.innerHeight || 900;

    nodes.forEach((node) => {
      if (!node || node.classList.contains('is-inview')) return;
      node.classList.add('reveal-item');

      if (state.prefersReducedMotion || !state.revealObserver) {
        node.classList.add('is-inview');
        return;
      }

      const rect = node.getBoundingClientRect();
      if (rect.top < vh * 0.96) {
        node.style.setProperty('--reveal-delay', '0ms');
        node.classList.add('is-inview');
      } else {
        const delay = Math.min(belowFoldIndex, 4) * 75;
        belowFoldIndex += 1;
        node.style.setProperty('--reveal-delay', `${delay}ms`);
        state.revealObserver.observe(node);
      }
    });
  }

  function observeReveals(container) {
    if (!container) return;
    const portalCards = container.querySelectorAll('.home-portal-stage > .portal-card');
    if (portalCards.length) {
      attachRevealTargets(Array.from(portalCards));
      return;
    }
    attachRevealTargets(Array.from(container.children));
  }

  function applyHeroParallax(y, heroHeight) {
    if (state.prefersReducedMotion || !el.heroBg) return;
    const progress = Math.max(0, Math.min(1.15, y / heroHeight));

    if (y <= heroHeight + 120) {
      const bgShift = (y * 0.72).toFixed(1);
      const bgScale = (1.02 + progress * 0.08).toFixed(4);
      el.heroBg.style.transform = `translate3d(0, ${bgShift}px, 0) scale(${bgScale})`;

      if (el.heroDepthVeil) {
        el.heroDepthVeil.style.opacity = Math.min(0.76, progress * 0.86).toFixed(3);
      }

      if (el.heroCenter) {
        const textShift = (-y * 0.16).toFixed(1);
        const textScale = (1 - progress * 0.045).toFixed(4);
        const textOpacity = Math.max(0, 1 - progress * 1.45).toFixed(3);
        el.heroCenter.style.transform = `translate3d(0, ${textShift}px, 0) scale(${textScale})`;
        el.heroCenter.style.opacity = textOpacity;
      }

      if (el.heroScrollDown) {
        el.heroScrollDown.style.opacity = Math.max(0, 1 - progress * 2.5).toFixed(3);
      }
    }
  }

  function updateScrollEffects() {
    const y = window.scrollY || window.pageYOffset || 0;
    const hasHero = Boolean(el.heroSection && el.heroSection.offsetHeight > 0);
    const heroHeight = hasHero ? el.heroSection.offsetHeight : 0;
    const isOverHero = hasHero && y < heroHeight - 90;
    el.navbarWrapper.classList.toggle('over-hero', isOverHero);

    /* 开屏“深入浅出”视差滚动与蓝雾渐隐（仅在存在开屏大屏时生效） */
    if (hasHero) {
      applyHeroParallax(y, heroHeight);
    }

    /* 方向感知悬浮顶栏：下滚收起留出沉浸视野，上滚轻柔滑回 */
    const delta = y - state.lastScrollY;
    const interactiveOpen =
      !el.palettePopover.hasAttribute('hidden') ||
      !el.searchResults.hasAttribute('hidden') ||
      document.activeElement === el.searchInput ||
      Boolean(document.querySelector('.has-dropdown.open, .has-dropdown:hover'));

    if (y < 120 || interactiveOpen) {
      el.navbarWrapper.classList.remove('nav-hidden');
    } else if (delta > 6 && y > 160) {
      el.navbarWrapper.classList.add('nav-hidden');
    } else if (delta < -6) {
      el.navbarWrapper.classList.remove('nav-hidden');
    }

    const navHidden = el.navbarWrapper.classList.contains('nav-hidden');
    el.html.style.setProperty('--sticky-top', navHidden ? '18px' : 'calc(var(--nav-height) + 16px)');
    state.lastScrollY = y;

    /* 滚动高亮右侧文章目录 */
    if (state.tocHeadings.length) {
      let activeId = state.tocHeadings[0].id;
      for (const h of state.tocHeadings) {
        const rect = h.getBoundingClientRect();
        if (rect.top <= 130) {
          activeId = h.id;
        }
      }
      el.tocList.querySelectorAll('.toc-link[data-toc-id]').forEach((link) => {
        link.classList.toggle('active', link.dataset.tocId === activeId);
      });
    }
  }

  function onScroll() {
    if (state.scrollTicking) return;
    state.scrollTicking = true;
    requestAnimationFrame(() => {
      updateScrollEffects();
      state.scrollTicking = false;
    });
  }

  /* ========================================================================
     5. 开屏打字机副标题效果
     ======================================================================== */
  function initTypewriter() {
    const phrases = DATA.site.heroPhrases;
    let phraseIdx = 0;
    let charIdx = phrases[0].length;
    let deleting = false;

    function tick() {
      const current = phrases[phraseIdx];
      if (!deleting) {
        charIdx++;
        el.typewriterText.textContent = current.slice(0, charIdx);
        if (charIdx >= current.length) {
          deleting = true;
          setTimeout(tick, 2400);
          return;
        }
        setTimeout(tick, 75);
      } else {
        charIdx--;
        el.typewriterText.textContent = current.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % phrases.length;
          setTimeout(tick, 420);
          return;
        }
        setTimeout(tick, 38);
      }
    }

    setTimeout(() => {
      deleting = true;
      tick();
    }, 2600);
  }

  /* ========================================================================
     6. 左侧音乐播放器（支持本地真实 MP3/FLAC/WAV 播放 + 自动降级八音盒预览）
     ======================================================================== */
  function renderMusicTrack() {
    const track = DATA.playlist[state.trackIndex];
    el.musicCover.src = track.cover;
    el.musicTitle.textContent = track.title;
    el.musicArtist.textContent = track.artist;
    const duration = track.duration || 1;
    el.musicDuration.textContent = formatTime(duration);
    el.musicCurrent.textContent = formatTime(state.currentTime);
    const pct = Math.min(100, (state.currentTime / duration) * 100);
    el.musicProgressFill.style.width = `${pct}%`;

    el.musicPlaylist.innerHTML = DATA.playlist
      .map(
        (t, i) => `
        <li class="${i === state.trackIndex ? 'active' : ''}" data-track-idx="${i}">
          <span>${i + 1}. ${escapeHtml(t.title)}</span>
          <span style="opacity:0.7;font-size:0.74rem;">${formatTime(t.duration)}</span>
        </li>`,
      )
      .join('');
  }

  function syncPlayButtons() {
    [el.musicPlayBtn, el.navPlayBtn].forEach((btn) => {
      const playSvg = btn.querySelector('.play-svg');
      const pauseSvg = btn.querySelector('.pause-svg');
      if (state.isPlaying) {
        playSvg.setAttribute('hidden', '');
        pauseSvg.removeAttribute('hidden');
      } else {
        pauseSvg.setAttribute('hidden', '');
        playSvg.removeAttribute('hidden');
      }
    });
    el.musicCoverWrap.classList.toggle('playing', state.isPlaying);
  }

  function playGentleChime() {
    if (!state.isPlaying || state.isMuted || state.usingRealAudio) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!state.audioCtx) state.audioCtx = new AudioCtx();
    if (state.audioCtx.state === 'suspended') {
      state.audioCtx.resume().catch(() => {});
    }

    const track = DATA.playlist[state.trackIndex];
    const notes = track.notes || [523.25, 659.25, 783.99, 659.25];
    const freq = notes[state.noteStep % notes.length];
    state.noteStep += 1;

    const now = state.audioCtx.currentTime;
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 1.2);
  }

  function startSynthFallback() {
    state.usingRealAudio = false;
    clearInterval(state.progressTimer);
    clearInterval(state.noteTimer);
    if (!state.isPlaying) return;

    playGentleChime();
    state.noteTimer = setInterval(playGentleChime, 820);
    state.progressTimer = setInterval(() => {
      const track = DATA.playlist[state.trackIndex];
      state.currentTime += 1;
      if (state.currentTime >= track.duration) {
        switchTrack((state.trackIndex + 1) % DATA.playlist.length, true);
        return;
      }
      renderMusicTrack();
    }, 1000);
  }

  function switchTrack(nextIndex, autoPlay) {
    state.trackIndex = nextIndex;
    state.currentTime = 0;
    state.noteStep = 0;
    if (state.audio) {
      state.audio.pause();
      state.audio.currentTime = 0;
    }
    state.usingRealAudio = false;
    renderMusicTrack();
    if (autoPlay) {
      setPlaying(true);
    }
  }

  function setPlaying(play, silentToast) {
    state.isPlaying = play;
    syncPlayButtons();
    clearInterval(state.progressTimer);
    clearInterval(state.noteTimer);

    if (!play) {
      if (state.audio) state.audio.pause();
      if (!silentToast) showToast('音乐已暂停');
      return;
    }

    const track = DATA.playlist[state.trackIndex];
    if (track.audioSrc && state.audio) {
      if (state.loadedAudioSrc !== track.audioSrc) {
        state.audio.src = track.audioSrc;
        state.loadedAudioSrc = track.audioSrc;
      }
      state.audio.muted = state.isMuted;
      if (state.currentTime > 0 && Number.isFinite(state.audio.duration)) {
        state.audio.currentTime = Math.min(state.currentTime, state.audio.duration);
      }

      state.usingRealAudio = true;
      const playPromise = state.audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (!silentToast) showToast(`正在播放：${track.title}`);
          })
          .catch(() => {
            if (!state.isPlaying) return;
            startSynthFallback();
            if (!silentToast) {
              showToast('未检测到本地音频文件，已切换八音盒预览（可放入 音乐/ 或点击「导入音频」）');
            }
          });
      }
      return;
    }

    startSynthFallback();
    if (!silentToast) showToast(`正在播放：${track.title}`);
  }

  function initMusicPlayer() {
    state.audio = new Audio();
    state.audio.preload = 'none';

    state.audio.addEventListener('loadedmetadata', () => {
      const track = DATA.playlist[state.trackIndex];
      if (track && Number.isFinite(state.audio.duration) && state.audio.duration > 0) {
        track.duration = Math.floor(state.audio.duration);
        renderMusicTrack();
      }
    });

    state.audio.addEventListener('timeupdate', () => {
      if (!state.usingRealAudio) return;
      state.currentTime = Math.floor(state.audio.currentTime || 0);
      renderMusicTrack();
    });

    state.audio.addEventListener('ended', () => {
      if (!state.usingRealAudio) return;
      switchTrack((state.trackIndex + 1) % DATA.playlist.length, true);
    });

    renderMusicTrack();
    syncPlayButtons();

    const togglePlay = () => setPlaying(!state.isPlaying, false);

    el.musicPlayBtn.addEventListener('click', togglePlay);
    el.navPlayBtn.addEventListener('click', togglePlay);

    el.navMusicBtn.addEventListener('click', () => {
      const widget = document.getElementById('music-widget');
      if (widget && widget.offsetParent !== null) {
        widget.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      navigate('home', { scroll: false });
      requestAnimationFrame(() => {
        document
          .getElementById('music-widget')
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    el.musicPrevBtn.addEventListener('click', () => {
      switchTrack((state.trackIndex - 1 + DATA.playlist.length) % DATA.playlist.length, state.isPlaying);
    });

    el.musicNextBtn.addEventListener('click', () => {
      switchTrack((state.trackIndex + 1) % DATA.playlist.length, state.isPlaying);
    });

    el.musicListBtn.addEventListener('click', () => {
      el.musicPlaylist.toggleAttribute('hidden');
    });

    el.musicMuteBtn.addEventListener('click', () => {
      state.isMuted = !state.isMuted;
      if (state.audio) state.audio.muted = state.isMuted;
      el.musicMuteBtn.classList.toggle('muted', state.isMuted);
      showToast(state.isMuted ? '已静音' : '已取消静音');
    });

    el.musicPlaylist.addEventListener('click', (e) => {
      const li = e.target.closest('li[data-track-idx]');
      if (!li) return;
      switchTrack(Number(li.dataset.trackIdx), true);
    });

    el.musicProgressWrap.addEventListener('click', (e) => {
      const rect = el.musicProgressWrap.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const track = DATA.playlist[state.trackIndex];
      const nextSec = Math.floor((track.duration || 1) * ratio);
      state.currentTime = nextSec;
      if (state.usingRealAudio && state.audio && Number.isFinite(state.audio.duration)) {
        state.audio.currentTime = state.audio.duration * ratio;
      }
      renderMusicTrack();
    });

    if (el.musicImportBtn && el.musicFileInput) {
      el.musicImportBtn.addEventListener('click', () => el.musicFileInput.click());
      el.musicFileInput.addEventListener('change', () => {
        const file = el.musicFileInput.files && el.musicFileInput.files[0];
        if (!file) return;
        const objectUrl = URL.createObjectURL(file);
        const cleanName = file.name.replace(/\.[^.]+$/, '');
        const isLawrence = /lawrence|劳伦斯|圣诞/i.test(cleanName);
        const track = DATA.playlist[0];
        if (track._blobUrl) {
          URL.revokeObjectURL(track._blobUrl);
        }
        track._blobUrl = objectUrl;
        track.audioSrc = objectUrl;
        if (!isLawrence && cleanName) {
          track.title = cleanName;
          track.artist = '本地导入音频';
        }
        state.loadedAudioSrc = '';
        switchTrack(0, true);
        el.musicFileInput.value = '';
      });
    }
  }

  /* ========================================================================
     7. 轻盈蓝调飘落花瓣动画（对应参考图氛围，调整为蓝色调）
     ======================================================================== */
  function initPetals() {
    const canvas = el.petalCanvas;
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const petals = Array.from({ length: 22 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 4.5 + Math.random() * 5.5,
      vx: -0.35 - Math.random() * 0.5,
      vy: 0.55 + Math.random() * 0.85,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.025,
      sway: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.35,
    }));

    function frame() {
      ctx.clearRect(0, 0, width, height);
      if (state.petalsEnabled) {
        const hue = state.hue;
        for (const p of petals) {
          p.sway += 0.015;
          p.x += p.vx + Math.sin(p.sway) * 0.35;
          p.y += p.vy;
          p.angle += p.spin;

          if (p.y > height + 20) {
            p.y = -20;
            p.x = Math.random() * (width + 120);
          }
          if (p.x < -30) {
            p.x = width + 20;
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillStyle = `hsla(${hue}, 88%, ${state.theme === 'dark' ? 76 : 78}%, ${p.alpha})`;
          ctx.beginPath();
          ctx.moveTo(0, -p.r);
          ctx.bezierCurveTo(p.r * 0.85, -p.r * 0.45, p.r * 0.7, p.r * 0.75, 0, p.r);
          ctx.bezierCurveTo(-p.r * 0.7, p.r * 0.75, -p.r * 0.85, -p.r * 0.45, 0, -p.r);
          ctx.fill();
          ctx.restore();
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ========================================================================
     8. 移动端抽屉、灯箱与全局事件委托
     ======================================================================== */
  function closeAllDropdowns() {
    document.querySelectorAll('.has-dropdown.open').forEach((item) => {
      item.classList.remove('open');
      item.querySelector('.dropdown-trigger')?.setAttribute('aria-expanded', 'false');
    });
  }

  function openMobileDrawer() {
    el.mobileDrawer.classList.add('open');
    el.mobileDrawer.setAttribute('aria-hidden', 'false');
    el.mobileDrawerBackdrop.removeAttribute('hidden');
  }

  function closeMobileDrawer() {
    el.mobileDrawer.classList.remove('open');
    el.mobileDrawer.setAttribute('aria-hidden', 'true');
    el.mobileDrawerBackdrop.setAttribute('hidden', '');
  }

  function openLightboxMedia(src, alt, caption) {
    if (!src) return;
    el.lightboxImg.src = src;
    el.lightboxImg.alt = alt || caption || '图片预览';
    el.lightboxCaption.textContent = caption || alt || '';
    el.lightbox.removeAttribute('hidden');
  }

  function openLightbox(idx) {
    const item = DATA.gallery[idx];
    if (!item) return;
    openLightboxMedia(item.src, item.title, `${item.title} · ${item.desc}`);
  }

  function closeLightbox() {
    el.lightbox.setAttribute('hidden', '');
  }

  function bindEvents() {
    /* Hero 与桥接栏向下滚动按钮 */
    document.getElementById('hero-scroll-down').addEventListener('click', scrollToContent);
    document.getElementById('hero-enter-btn').addEventListener('click', scrollToContent);
    if (el.heroBridgeBtn) {
      el.heroBridgeBtn.addEventListener('click', scrollToContent);
    }

    /* 右下角悬浮按钮 */
    el.dockHomeBtn.addEventListener('click', () => navigate('home', { scroll: true }));
    el.dockTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    /* 构建信息展开 */
    el.buildToggleBtn.addEventListener('click', () => {
      const expanded = el.buildToggleBtn.getAttribute('aria-expanded') === 'true';
      el.buildToggleBtn.setAttribute('aria-expanded', String(!expanded));
      el.buildExtra.toggleAttribute('hidden', expanded);
      el.buildToggleBtn.querySelector('span').textContent = expanded
        ? '展开构建信息'
        : '收起构建信息';
    });

    /* 调色盘 & 主题切换 */
    el.paletteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      el.palettePopover.toggleAttribute('hidden');
    });

    el.paletteReset.addEventListener('click', () => {
      applyHue(212);
      showToast('已恢复默认晴空蓝色调');
    });

    el.hueSlider.addEventListener('input', () => applyHue(el.hueSlider.value));

    document.querySelectorAll('.hue-chip').forEach((chip) => {
      chip.addEventListener('click', () => applyHue(chip.dataset.hue));
    });

    el.petalToggle.addEventListener('change', () => {
      state.petalsEnabled = el.petalToggle.checked;
    });

    el.themeToggleBtn.addEventListener('click', () => {
      const next = state.theme === 'light' ? 'dark' : 'light';
      applyTheme(next);
      showToast(next === 'dark' ? '已切换至深海暗色模式' : '已切换至浅蓝明亮模式');
    });

    /* 移动端菜单 & 灯箱 */
    el.mobileMenuBtn.addEventListener('click', openMobileDrawer);
    el.mobileDrawerClose.addEventListener('click', closeMobileDrawer);
    el.mobileDrawerBackdrop.addEventListener('click', closeMobileDrawer);
    el.lightboxClose.addEventListener('click', closeLightbox);
    el.lightbox.addEventListener('click', (e) => {
      if (e.target === el.lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeLightbox();
        closeMobileDrawer();
        closeAllDropdowns();
        el.palettePopover.setAttribute('hidden', '');
      }
    });

    /* 全局点击委托：下拉菜单、路由、分类筛选、标签筛选、文章卡片、目录跳转、灯箱 */
    document.addEventListener('click', (e) => {
      const dropdownTrigger = e.target.closest('.dropdown-trigger');
      if (dropdownTrigger) {
        e.preventDefault();
        const parentItem = dropdownTrigger.closest('.has-dropdown');
        const wasOpen = parentItem?.classList.contains('open');
        closeAllDropdowns();
        el.palettePopover.setAttribute('hidden', '');
        el.searchResults.setAttribute('hidden', '');
        if (parentItem && !wasOpen) {
          parentItem.classList.add('open');
          dropdownTrigger.setAttribute('aria-expanded', 'true');
        }
        return;
      }

      if (!e.target.closest('.has-dropdown')) {
        closeAllDropdowns();
      }

      const clearBtn = e.target.closest('#clear-filter-btn');
      if (clearBtn) {
        navigate('home', { category: null, tag: null, scroll: false });
        return;
      }

      const tocTarget = e.target.closest('.toc-link[data-toc-id]');
      if (tocTarget) {
        e.preventDefault();
        const heading = document.getElementById(tocTarget.dataset.tocId);
        if (heading) heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      const lightboxEl = e.target.closest('[data-lightbox-idx], [data-lightbox-src]');
      if (lightboxEl) {
        e.preventDefault();
        if (lightboxEl.dataset.lightboxIdx !== undefined) {
          openLightbox(Number(lightboxEl.dataset.lightboxIdx));
        } else if (lightboxEl.dataset.lightboxSrc) {
          openLightboxMedia(
            lightboxEl.dataset.lightboxSrc,
            lightboxEl.dataset.lightboxCaption,
            lightboxEl.dataset.lightboxCaption,
          );
        }
        return;
      }

      const catBtn = e.target.closest('[data-filter-category]');
      if (catBtn) {
        e.preventDefault();
        closeAllDropdowns();
        const cat = catBtn.dataset.filterCategory;
        navigate('home', { category: cat, tag: null, scroll: true });
        return;
      }

      const tagBtn = e.target.closest('[data-filter-tag]');
      if (tagBtn) {
        e.preventDefault();
        closeAllDropdowns();
        const tag = tagBtn.dataset.filterTag;
        navigate('home', { category: null, tag, scroll: true });
        return;
      }

      const postCard = e.target.closest('[data-open-post]');
      if (postCard) {
        navigate('post', { slug: postCard.dataset.openPost, scroll: true });
        return;
      }

      const routeEl = e.target.closest('[data-route]:not(body)');
      if (routeEl && routeEl !== document.body) {
        e.preventDefault();
        closeAllDropdowns();
        el.searchResults.setAttribute('hidden', '');
        const r = routeEl.dataset.route;
        const slug = routeEl.dataset.slug || null;
        const shouldScroll = !(r === 'home' && routeEl.classList.contains('brand-link'));
        if (r === 'home' && routeEl.classList.contains('brand-link')) {
          navigate('home', { scroll: false });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          navigate(r, { slug, scroll: shouldScroll });
        }
        return;
      }
    });

    /* 主页大图悬停/聚焦时背景图平滑渐变联动 */
    const previewPortalBackdrop = (target) => {
      if (state.route !== 'home' || state.filterCategory || state.filterTag) return;
      const card = target.closest?.('.portal-card[data-bg-image]');
      if (!card) return;
      clearTimeout(state.bgResetTimer);
      setAmbientBackdrop(card.dataset.bgImage, card.dataset.bgPos);
    };

    el.viewContainer.addEventListener('mouseover', (e) => previewPortalBackdrop(e.target));
    el.viewContainer.addEventListener('focusin', (e) => previewPortalBackdrop(e.target));
    el.viewContainer.addEventListener('mouseleave', () => {
      if (state.route !== 'home' || state.filterCategory || state.filterTag) return;
      clearTimeout(state.bgResetTimer);
      state.bgResetTimer = setTimeout(() => {
        setAmbientBackdrop(DATA.site.defaultBackdrop || '图片/2.jpg', '50% 34%');
      }, 420);
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', () => handleHashRoute(true));
  }

  /* ========================================================================
     初始化入口
     ======================================================================== */
  function init() {
    try {
      const savedTheme = localStorage.getItem('canglan-theme');
      const savedHue = localStorage.getItem('canglan-hue');
      if (savedTheme === 'dark' || savedTheme === 'light') applyTheme(savedTheme);
      else applyTheme('light');
      if (savedHue) applyHue(savedHue);
      else applyHue(212);
    } catch (_) {
      applyTheme('light');
      applyHue(212);
    }

    setAmbientBackdrop(DATA.site.defaultBackdrop || '图片/2.jpg', '50% 34%');
    const bilibiliBtn = document.getElementById('social-bilibili-btn');
    if (bilibiliBtn) {
      if (DATA.site?.bilibiliUrl) {
        bilibiliBtn.href = DATA.site.bilibiliUrl;
      }
      bilibiliBtn.addEventListener('click', (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
        const url = bilibiliBtn.getAttribute('href');
        if (!url) return;
        e.preventDefault();
        const popup = window.open(url, '_blank');
        if (popup) {
          try {
            popup.opener = null;
          } catch (_) {}
        } else {
          window.location.assign(url);
        }
      });
    }
    hydrateVisitorStatsFromCache();
    initSearch();
    initMusicPlayer();
    initTypewriter();
    initPetals();
    initScrollReveal();
    bindEvents();
    handleHashRoute(false, true);
    initVisitorStats(getCanonicalRouteKey());
    updateScrollEffects();
  }

  init();
})();
