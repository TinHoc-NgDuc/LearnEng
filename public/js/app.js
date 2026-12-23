/**
 * Main SPA Shell & Dashboard Controller
 * Manages window.VocabModules registry, tabs, global filters, theme, and dashboard.
 */
(function (global) {
  'use strict';

  global.VocabModules = global.VocabModules || {};

  const THEME_KEY = 'vocab_theme';
  const PAGE_SIZE = 60;

  const state = {
    currentTab: 'dashboard',
    level: 'ALL',
    wordFilter: 'all',
    statusFilter: '',
    searchQuery: '',
    activeModuleInstance: null,
    wordsCache: [],
    visibleCount: PAGE_SIZE,
    searchDebounceTimer: null,
  };

  // DOM References
  const els = {};

  function cacheDom() {
    els.levelFilter = document.getElementById('level-filter');
    els.wordPoolFilter = document.getElementById('word-pool-filter');
    els.accentSelector = document.getElementById('accent-selector');
    els.themeToggle = document.getElementById('theme-toggle');
    els.navTabs = document.getElementById('nav-tabs');
    els.brandHome = document.getElementById('brand-home');
    els.dashboardView = document.getElementById('dashboard-view');
    els.moduleContainer = document.getElementById('module-container');
    els.toastContainer = document.getElementById('toast-container');

    // Dashboard elements
    els.kpiTotal = document.getElementById('kpi-total');
    els.kpiMastered = document.getElementById('kpi-mastered');
    els.kpiMasteredPct = document.getElementById('kpi-mastered-pct');
    els.kpiLearning = document.getElementById('kpi-learning');
    els.kpiNew = document.getElementById('kpi-new');
    els.levelProgressList = document.getElementById('level-progress-list');
    els.highScoresGrid = document.getElementById('high-scores-grid');
    els.recentHistoryList = document.getElementById('recent-history-list');
    els.wordSearchInput = document.getElementById('word-search-input');
    els.wordStatusFilter = document.getElementById('word-status-filter');
    els.wordCountSummary = document.getElementById('word-count-summary');
    els.vocabTableBody = document.getElementById('vocab-table-body');
    els.tablePagination = document.getElementById('table-pagination');
    els.loadMoreBtn = document.getElementById('load-more-words');
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message, type = 'info', duration = 3000) {
    if (!els.toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    els.toastContainer.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 260);
    }, duration);
  }
  global.showToast = showToast;

  // Theme management
  function applyTheme(theme) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', resolved);
    try {
      global.localStorage.setItem(THEME_KEY, resolved);
    } catch (_) {}
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  // Accent management
  function syncAccentUI() {
    const accent = global.SpeechHelper ? global.SpeechHelper.getAccent() : 'en-US';
    if (!els.accentSelector) return;
    els.accentSelector.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.accent === accent);
    });
  }

  // Module lifecycle management
  function unmountActiveModule() {
    if (global.SpeechHelper) {
      global.SpeechHelper.stop();
    }
    if (state.activeModuleInstance && typeof state.activeModuleInstance.unmount === 'function') {
      try {
        state.activeModuleInstance.unmount();
      } catch (err) {
        console.error('Error unmounting module:', err);
      }
    }
    state.activeModuleInstance = null;
    if (els.moduleContainer) {
      els.moduleContainer.innerHTML = '';
    }
  }

  function mountModule(tabId) {
    const mod = global.VocabModules[tabId];
    if (!mod || typeof mod.mount !== 'function') {
      els.moduleContainer.innerHTML = `
        <div class="card empty-state">
          <h3>Module "${escapeHtml(tabId)}" chưa sẵn sàng</h3>
          <p class="muted-text">Vui lòng kiểm tra lại tệp script của module này.</p>
        </div>
      `;
      return;
    }

    state.activeModuleInstance = mod;
    mod.mount(els.moduleContainer, {
      level: state.level,
      wordFilter: state.wordFilter,
      setWordFilter,
      resetWordFilter: () => setWordFilter('all'),
      onProgressUpdated: handleProgressUpdated,
    });
  }

  function switchTab(tabId) {
    if (!tabId) return;
    state.currentTab = tabId;

    // Update nav tab active state
    els.navTabs.querySelectorAll('.nav-tab').forEach((btn) => {
      const isActive = btn.dataset.tab === tabId;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    // Always unmount previous module first
    unmountActiveModule();

    if (tabId === 'dashboard') {
      els.moduleContainer.hidden = true;
      els.dashboardView.hidden = false;
      refreshDashboard();
    } else {
      els.dashboardView.hidden = true;
      els.moduleContainer.hidden = false;
      mountModule(tabId);
    }
  }

  function setLevel(level) {
    if (!level || level === state.level) return;
    state.level = level;

    els.levelFilter.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.level === level);
    });

    if (state.currentTab === 'dashboard') {
      state.visibleCount = PAGE_SIZE;
      loadWordsTable();
    } else {
      // Unmount previous module before re-mounting with new level context
      unmountActiveModule();
      mountModule(state.currentTab);
    }
  }

  function setWordFilter(filter, options = {}) {
    const resolved = filter === 'unmastered' || filter === 'weak' ? filter : 'all';
    if (resolved === state.wordFilter) return;
    state.wordFilter = resolved;

    if (els.wordPoolFilter) {
      els.wordPoolFilter.querySelectorAll('.seg-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.wordFilter === resolved);
      });
    }

    if (!options.silent && state.currentTab !== 'dashboard') {
      unmountActiveModule();
      mountModule(state.currentTab);
    }
  }

  function handleProgressUpdated() {
    if (state.currentTab === 'dashboard') {
      refreshDashboard();
    }
  }

  // Dashboard Rendering
  async function refreshDashboard() {
    await Promise.all([loadStats(), loadWordsTable()]);
  }

  async function loadStats() {
    try {
      const stats = await global.API.getStats();
      renderKPIsAndLevels(stats);
      renderScoresAndHistory(stats);
    } catch (err) {
      console.error('Failed to load stats:', err);
      showToast('Không thể tải thống kê tiến độ.', 'error');
    }
  }

  function renderKPIsAndLevels(stats) {
    const levels = (stats && stats.levels) || {};
    const order = ['A1', 'A2', 'B1', 'B2'];

    let totalAll = 0;
    let masteredAll = 0;
    let learningAll = 0;
    let newAll = 0;

    const rowsHtml = order
      .map((lvl) => {
        const info = levels[lvl] || { total: 0, new: 0, learning: 0, mastered: 0 };
        const total = Number(info.total) || 0;
        const mastered = Number(info.mastered) || 0;
        const learning = Number(info.learning) || 0;
        const newCount = Number(info.new) || Math.max(0, total - mastered - learning);

        totalAll += total;
        masteredAll += mastered;
        learningAll += learning;
        newAll += newCount;

        const masteredPct = total ? Math.round((mastered / total) * 100) : 0;
        const learningPct = total ? Math.round((learning / total) * 100) : 0;

        return `
          <div class="level-progress-item">
            <div class="level-progress-meta">
              <span class="badge badge-${lvl.toLowerCase()}">${lvl}</span>
              <span class="level-counts">
                <strong>${mastered}</strong>/${total} đã thuộc
                <span class="muted-text">(${learning} đang học)</span>
              </span>
              <span class="level-pct">${masteredPct}%</span>
            </div>
            <div class="stacked-bar" role="progressbar" aria-valuenow="${masteredPct}" aria-valuemin="0" aria-valuemax="100">
              <div class="bar-seg bar-mastered" style="width: ${masteredPct}%"></div>
              <div class="bar-seg bar-learning" style="width: ${learningPct}%"></div>
            </div>
          </div>
        `;
      })
      .join('');

    els.levelProgressList.innerHTML = rowsHtml;

    const overallPct = totalAll ? Math.round((masteredAll / totalAll) * 100) : 0;
    els.kpiTotal.textContent = totalAll;
    els.kpiMastered.textContent = masteredAll;
    els.kpiMasteredPct.textContent = `${overallPct}% hoàn thành`;
    els.kpiLearning.textContent = learningAll;
    els.kpiNew.textContent = newAll;
  }

  const GAME_LABELS = {
    ipa: '🎧 Luyện IPA',
    puzzle: '🧩 Word Puzzle',
    memory: '🃏 Memory',
    arcade: '⚡ Arcade',
    quiz: '🏆 Quiz / 1v1',
  };

  function formatGameLabel(mode) {
    return GAME_LABELS[mode] || mode || 'Game';
  }

  function renderScoresAndHistory(stats) {
    const highScores = (stats && stats.highScores) || {};
    const entries = Array.isArray(highScores)
      ? highScores.map((item) => [item.game_mode || item.gameMode, item.best_score ?? item.score])
      : Object.entries(highScores);

    if (entries.length === 0) {
      els.highScoresGrid.innerHTML = '<p class="muted-text">Chưa có kỷ lục nào.</p>';
    } else {
      els.highScoresGrid.innerHTML = entries
        .map(([mode, val]) => {
          const scoreVal = typeof val === 'object' && val !== null ? (val.score ?? val.bestScore ?? 0) : (val ?? 0);
          return `
            <div class="high-score-pill">
              <span class="hs-mode">${escapeHtml(formatGameLabel(mode))}</span>
              <strong class="hs-val">${Number(scoreVal).toLocaleString('vi-VN')}</strong>
            </div>
          `;
        })
        .join('');
    }

    const recent = (stats && stats.recentScores) || [];
    if (!recent.length) {
      els.recentHistoryList.innerHTML = '<p class="muted-text">Chưa có dữ liệu lượt chơi.</p>';
      return;
    }

    els.recentHistoryList.innerHTML = recent
      .slice(0, 6)
      .map((item) => {
        const mode = item.game_mode || item.gameMode || '';
        const subMode = item.sub_mode || item.subMode || '';
        const lvl = item.level || 'ALL';
        const score = item.score ?? 0;
        const acc = item.accuracy !== undefined && item.accuracy !== null ? `${Math.round(item.accuracy)}%` : '';
        return `
          <div class="recent-row">
            <div class="recent-main">
              <span class="recent-title">${escapeHtml(formatGameLabel(mode))}</span>
              ${subMode ? `<span class="recent-sub">${escapeHtml(subMode)}</span>` : ''}
              <span class="badge badge-sm badge-${escapeHtml(String(lvl).toLowerCase())}">${escapeHtml(lvl)}</span>
            </div>
            <div class="recent-metrics">
              ${acc ? `<span class="recent-acc">${acc}</span>` : ''}
              <strong class="recent-score">${Number(score).toLocaleString('vi-VN')} đ</strong>
            </div>
          </div>
        `;
      })
      .join('');
  }

  async function loadWordsTable() {
    try {
      const data = await global.API.getWords({
        level: state.level,
        status: state.statusFilter,
        search: state.searchQuery,
      });
      state.wordsCache = Array.isArray(data.words) ? data.words : [];
      const total = data.total ?? state.wordsCache.length;
      els.wordCountSummary.textContent = `Hiển thị ${Math.min(state.visibleCount, state.wordsCache.length)} / ${total} từ vựng`;
      renderWordsTableRows();
    } catch (err) {
      console.error('Failed to load words:', err);
      els.vocabTableBody.innerHTML =
        '<tr><td colspan="8" class="text-center muted-text">Lỗi tải danh sách từ vựng.</td></tr>';
    }
  }

  function renderStatusBadge(status) {
    const s = status || 'new';
    const labels = {
      new: 'Mới',
      learning: 'Đang học',
      mastered: 'Đã thuộc',
    };
    return `<span class="status-badge status-${escapeHtml(s)}">${labels[s] || escapeHtml(s)}</span>`;
  }

  function renderWordsTableRows() {
    const list = state.wordsCache;
    if (!list.length) {
      els.vocabTableBody.innerHTML =
        '<tr><td colspan="8" class="text-center muted-text">Không tìm thấy từ vựng phù hợp.</td></tr>';
      els.tablePagination.hidden = true;
      return;
    }

    const slice = list.slice(0, state.visibleCount);
    els.wordCountSummary.textContent = `Hiển thị ${slice.length} / ${list.length} từ vựng`;

    els.vocabTableBody.innerHTML = slice
      .map((w) => {
        const lvl = (w.level || 'A1').toLowerCase();
        const sense = w.sense_note ? `<span class="sense-note">(${escapeHtml(w.sense_note)})</span>` : '';
        return `
          <tr>
            <td>
              <div class="word-cell">
                <strong>${escapeHtml(w.clean_word)}</strong>
                ${sense}
              </div>
            </td>
            <td><span class="badge badge-${lvl}">${escapeHtml(w.level)}</span></td>
            <td><span class="pos-tag">${escapeHtml(w.pos)}</span></td>
            <td><span class="ipa-text">${escapeHtml(w.ipa)}</span></td>
            <td>${escapeHtml(w.meaning)}</td>
            <td class="example-cell">${escapeHtml(w.example)}</td>
            <td>${renderStatusBadge(w.status)}</td>
            <td class="text-center">
              <button
                type="button"
                class="audio-btn"
                data-speak="${escapeHtml(w.clean_word)}"
                title="Nghe phát âm ${escapeHtml(w.clean_word)}"
                aria-label="Nghe phát âm ${escapeHtml(w.clean_word)}"
              >
                🔊
              </button>
            </td>
          </tr>
        `;
      })
      .join('');

    els.tablePagination.hidden = slice.length >= list.length;
  }

  function bindEvents() {
    els.themeToggle.addEventListener('click', toggleTheme);

    els.brandHome.addEventListener('click', () => switchTab('dashboard'));
    els.brandHome.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        switchTab('dashboard');
      }
    });

    els.levelFilter.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn[data-level]');
      if (btn) setLevel(btn.dataset.level);
    });

    if (els.wordPoolFilter) {
      els.wordPoolFilter.addEventListener('click', (e) => {
        const btn = e.target.closest('.seg-btn[data-word-filter]');
        if (btn) setWordFilter(btn.dataset.wordFilter);
      });
    }

    els.accentSelector.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn[data-accent]');
      if (!btn) return;
      if (global.SpeechHelper) {
        global.SpeechHelper.setAccent(btn.dataset.accent);
      }
      syncAccentUI();
      showToast(
        btn.dataset.accent === 'en-GB' ? 'Đã chuyển giọng Anh - Anh (UK)' : 'Đã chuyển giọng Anh - Mỹ (US)',
        'info',
        1800
      );
    });

    els.navTabs.addEventListener('click', (e) => {
      const tab = e.target.closest('.nav-tab[data-tab]');
      if (tab) switchTab(tab.dataset.tab);
    });

    els.wordSearchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value.trim();
      state.visibleCount = PAGE_SIZE;
      clearTimeout(state.searchDebounceTimer);
      state.searchDebounceTimer = setTimeout(() => {
        loadWordsTable();
      }, 220);
    });

    els.wordStatusFilter.addEventListener('change', (e) => {
      state.statusFilter = e.target.value;
      state.visibleCount = PAGE_SIZE;
      loadWordsTable();
    });

    els.loadMoreBtn.addEventListener('click', () => {
      state.visibleCount += PAGE_SIZE;
      renderWordsTableRows();
    });

    els.vocabTableBody.addEventListener('click', (e) => {
      const audioBtn = e.target.closest('.audio-btn[data-speak]');
      if (audioBtn && global.SpeechHelper) {
        global.SpeechHelper.speak(audioBtn.dataset.speak, 1.0);
      }
    });
  }

  function init() {
    cacheDom();
    syncAccentUI();
    bindEvents();
    refreshDashboard();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
