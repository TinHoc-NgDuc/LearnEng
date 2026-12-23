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
    topicId: 'ALL',
    topics: [],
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
    els.topicFilter = document.getElementById('topic-filter');
    els.wordPoolFilter = document.getElementById('word-pool-filter');
    els.accentSelector = document.getElementById('accent-selector');
    els.themeToggle = document.getElementById('theme-toggle');
    els.navTabs = document.getElementById('nav-tabs');
    els.brandHome = document.getElementById('brand-home');
    els.dashboardView = document.getElementById('dashboard-view');
    els.moduleContainer = document.getElementById('module-container');
    els.toastContainer = document.getElementById('toast-container');

    // Topics elements
    els.topicsGrid = document.getElementById('topics-grid');
    els.openCreateTopicBtn = document.getElementById('open-create-topic-btn');
    els.openAddWordBtn = document.getElementById('open-add-word-btn');
    els.dictAddWordBtn = document.getElementById('dict-add-word-btn');

    // Modals
    els.topicModal = document.getElementById('topic-modal');
    els.topicForm = document.getElementById('topic-form');
    els.topicNameInput = document.getElementById('topic-name-input');
    els.topicDescInput = document.getElementById('topic-desc-input');
    els.topicLevelInput = document.getElementById('topic-level-input');
    els.topicSubmitBtn = document.getElementById('topic-submit-btn');

    els.wordModal = document.getElementById('word-modal');
    els.wordModalTitle = document.getElementById('word-modal-title');
    els.wordModalTabs = document.getElementById('word-modal-tabs');
    els.singleWordForm = document.getElementById('single-word-form');
    els.bulkWordForm = document.getElementById('bulk-word-form');
    els.editWordId = document.getElementById('edit-word-id');
    els.wordCleanInput = document.getElementById('word-clean-input');
    els.wordMeaningInput = document.getElementById('word-meaning-input');
    els.wordTopicSelect = document.getElementById('word-topic-select');
    els.wordOptionalDetails = document.getElementById('word-optional-details');
    els.wordIpaInput = document.getElementById('word-ipa-input');
    els.wordPosInput = document.getElementById('word-pos-input');
    els.wordLevelInput = document.getElementById('word-level-input');
    els.wordSenseInput = document.getElementById('word-sense-input');
    els.wordExampleInput = document.getElementById('word-example-input');
    els.singleWordSubmitBtn = document.getElementById('single-word-submit-btn');

    els.bulkTopicSelect = document.getElementById('bulk-topic-select');
    els.bulkTextInput = document.getElementById('bulk-text-input');
    els.bulkPreviewCount = document.getElementById('bulk-preview-count');
    els.bulkWordSubmitBtn = document.getElementById('bulk-word-submit-btn');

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
    const activeTopic = state.topics.find((t) => String(t.id) === String(state.topicId));
    mod.mount(els.moduleContainer, {
      level: state.level,
      topicId: state.topicId,
      topicName: activeTopic ? activeTopic.name : '',
      wordFilter: state.wordFilter,
      setWordFilter,
      resetWordFilter: () => setWordFilter('all'),
      resetTopicFilter: () => setTopic('ALL'),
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

  function setTopic(topicId, options = {}) {
    const resolved = topicId && String(topicId) !== '' ? String(topicId) : 'ALL';
    const changed = resolved !== state.topicId;
    state.topicId = resolved;

    if (els.topicFilter && els.topicFilter.value !== resolved) {
      els.topicFilter.value = resolved;
    }

    renderTopicsGrid();

    if (options.silent) return;
    if (!changed && !options.force) return;

    if (state.currentTab === 'dashboard') {
      state.visibleCount = PAGE_SIZE;
      loadWordsTable();
    } else {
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
    await Promise.all([loadStats(), loadTopics(), loadWordsTable()]);
  }

  async function loadTopics() {
    try {
      const data = await global.API.getTopics();
      state.topics = Array.isArray(data.topics) ? data.topics : [];
      if (state.topicId !== 'ALL' && !state.topics.some((t) => String(t.id) === String(state.topicId))) {
        state.topicId = 'ALL';
      }
      syncTopicSelects();
      renderTopicsGrid();
    } catch (err) {
      console.error('Failed to load topics:', err);
    }
  }

  function syncTopicSelects() {
    const topicOptions = state.topics
      .map((t) => `<option value="${t.id}">${escapeHtml(t.name)} (${t.total})</option>`)
      .join('');

    if (els.topicFilter) {
      els.topicFilter.innerHTML = `<option value="ALL">Tất cả chủ đề</option>${topicOptions}`;
      els.topicFilter.value = state.topicId;
    }

    const modalOptions = `<option value="">(Không gắn chủ đề)</option>${state.topics
      .map((t) => `<option value="${t.id}">${escapeHtml(t.name)}</option>`)
      .join('')}`;
    if (els.wordTopicSelect) els.wordTopicSelect.innerHTML = modalOptions;
    if (els.bulkTopicSelect) els.bulkTopicSelect.innerHTML = modalOptions;
  }

  function renderTopicsGrid() {
    if (!els.topicsGrid) return;
    if (!state.topics.length) {
      els.topicsGrid.innerHTML =
        '<p class="muted-text">Chưa có chủ đề cá nhân nào. Hãy bấm "+ Tạo chủ đề mới" để bắt đầu học chủ đề bạn muốn!</p>';
      return;
    }

    els.topicsGrid.innerHTML = state.topics
      .map((topic) => {
        const isActive = String(state.topicId) === String(topic.id);
        const pct = topic.total > 0 ? Math.round((topic.mastered / topic.total) * 100) : 0;
        return `
          <div class="topic-card${isActive ? ' active' : ''}" data-topic-id="${topic.id}">
            <div class="topic-card-header">
              <span class="topic-card-title">${escapeHtml(topic.name)}</span>
              <span class="badge badge-${escapeHtml((topic.default_level || 'b1').toLowerCase())}">${escapeHtml(topic.default_level || 'B1')}</span>
            </div>
            <div class="topic-card-desc">${escapeHtml(topic.description || 'Chủ đề tự tạo')}</div>
            <div class="topic-card-stats">
              <span><strong>${topic.total}</strong> từ • ${topic.mastered} đã thuộc</span>
              <span>${pct}%</span>
            </div>
            <div class="stacked-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
              <div class="bar-seg bar-mastered" style="width: ${pct}%"></div>
            </div>
            <div class="topic-card-actions">
              <button type="button" class="btn btn-primary btn-sm" data-topic-action="practice" data-topic-id="${topic.id}">
                ${isActive ? 'Đang chọn' : 'Luyện ngay'}
              </button>
              <button type="button" class="btn btn-secondary btn-sm" data-topic-action="add" data-topic-id="${topic.id}">
                + Thêm từ
              </button>
              <button type="button" class="btn btn-secondary btn-sm btn-danger-ghost" data-topic-action="delete" data-topic-id="${topic.id}" title="Xóa chủ đề">
                Xóa
              </button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function openModal(modalEl) {
    if (!modalEl) return;
    modalEl.hidden = false;
  }

  function closeModal(modalEl) {
    if (!modalEl) return;
    modalEl.hidden = true;
  }

  function setWordModalTab(tabName) {
    const isBulk = tabName === 'bulk';
    if (els.wordModalTabs) {
      els.wordModalTabs.querySelectorAll('.seg-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.wordTab === tabName);
      });
    }
    if (els.singleWordForm) els.singleWordForm.hidden = isBulk;
    if (els.bulkWordForm) els.bulkWordForm.hidden = !isBulk;
  }

  function openAddWordModal({ topicId = '', tab = 'single', word = null } = {}) {
    syncTopicSelects();
    if (word) {
      els.wordModalTitle.textContent = `Sửa từ vựng: ${word.clean_word}`;
      els.wordModalTabs.hidden = true;
      setWordModalTab('single');
      els.editWordId.value = String(word.id);
      els.wordCleanInput.value = word.clean_word || '';
      els.wordMeaningInput.value = word.meaning || '';
      els.wordTopicSelect.value = word.topic_id ? String(word.topic_id) : '';
      els.wordIpaInput.value = word.ipa || '';
      els.wordPosInput.value = word.pos || '';
      els.wordLevelInput.value = word.level || '';
      els.wordSenseInput.value = word.sense_note || '';
      els.wordExampleInput.value = word.example || '';
      els.wordOptionalDetails.open = true;
      els.singleWordSubmitBtn.textContent = 'Cập nhật từ vựng';
    } else {
      els.wordModalTitle.textContent = 'Thêm từ vựng mới';
      els.wordModalTabs.hidden = false;
      setWordModalTab(tab);
      els.editWordId.value = '';
      els.singleWordForm.reset();
      els.bulkWordForm.reset();
      const targetTid = topicId || (state.topicId !== 'ALL' ? state.topicId : '');
      els.wordTopicSelect.value = targetTid ? String(targetTid) : '';
      els.bulkTopicSelect.value = targetTid ? String(targetTid) : '';
      els.wordOptionalDetails.open = false;
      els.singleWordSubmitBtn.textContent = 'Lưu & Tự động bổ sung';
      updateBulkPreviewCount();
    }
    openModal(els.wordModal);
  }

  function countValidBulkLines(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return 0;
    if (text.startsWith('[')) {
      try {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) {
          return parsed.filter((i) => i && (i.word || i.cleanWord || i.clean_word) && (i.meaning || i.vietnamese)).length;
        }
      } catch (_) {}
    }
    return text.split(/\r?\n/).filter((rawLine) => {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) return false;
      return line.includes('\t') || line.includes('|') || /\s+[-–—]\s+/.test(line) || line.includes(':') || line.includes('-');
    }).length;
  }

  function updateBulkPreviewCount() {
    if (!els.bulkPreviewCount || !els.bulkTextInput) return;
    const count = countValidBulkLines(els.bulkTextInput.value);
    if (count > 0) {
      els.bulkPreviewCount.innerHTML = `Nhận diện được <strong>${count}</strong> từ vựng hợp lệ. Hệ thống sẽ tự động điền IPA, loại từ và ví dụ khi lưu.`;
    } else {
      els.bulkPreviewCount.innerHTML = 'Hỗ trợ định dạng: <code>từ - nghĩa</code>, <code>từ | nghĩa</code>, <code>từ : nghĩa</code>, <code>từ[Tab]nghĩa</code> hoặc mảng JSON.';
    }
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
        topicId: state.topicId !== 'ALL' ? state.topicId : undefined,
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
        const topicBadge = w.topic_name ? `<span class="topic-pill">${escapeHtml(w.topic_name)}</span>` : '';
        const editBtn = `<button type="button" class="audio-btn" data-edit-word="${w.id}" title="Sửa từ vựng" aria-label="Sửa ${escapeHtml(w.clean_word)}">✏️</button>`;
        const deleteBtn = w.is_custom
          ? `<button type="button" class="audio-btn btn-danger-ghost" data-delete-word="${w.id}" title="Xóa từ tự thêm" aria-label="Xóa ${escapeHtml(w.clean_word)}">🗑️</button>`
          : '';
        return `
          <tr>
            <td>
              <div class="word-cell">
                <strong>${escapeHtml(w.clean_word)}</strong>
                ${sense}
                ${topicBadge}
              </div>
            </td>
            <td><span class="badge badge-${lvl}">${escapeHtml(w.level)}</span></td>
            <td><span class="pos-tag">${escapeHtml(w.pos)}</span></td>
            <td><span class="ipa-text">${escapeHtml(w.ipa)}</span></td>
            <td>${escapeHtml(w.meaning)}</td>
            <td class="example-cell">${escapeHtml(w.example)}</td>
            <td>${renderStatusBadge(w.status)}</td>
            <td class="text-center">
              <div class="row-actions">
                <button
                  type="button"
                  class="audio-btn"
                  data-speak="${escapeHtml(w.clean_word)}"
                  title="Nghe phát âm ${escapeHtml(w.clean_word)}"
                  aria-label="Nghe phát âm ${escapeHtml(w.clean_word)}"
                >
                  🔊
                </button>
                ${editBtn}
                ${deleteBtn}
              </div>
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

    if (els.topicFilter) {
      els.topicFilter.addEventListener('change', (e) => {
        setTopic(e.target.value);
      });
    }

    // Topic buttons & cards
    if (els.openCreateTopicBtn) {
      els.openCreateTopicBtn.addEventListener('click', () => {
        els.topicForm.reset();
        openModal(els.topicModal);
        els.topicNameInput.focus();
      });
    }
    if (els.openAddWordBtn) {
      els.openAddWordBtn.addEventListener('click', () => openAddWordModal());
    }
    if (els.dictAddWordBtn) {
      els.dictAddWordBtn.addEventListener('click', () => openAddWordModal());
    }

    if (els.topicsGrid) {
      els.topicsGrid.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-topic-action]');
        if (!btn) return;
        const action = btn.dataset.topicAction;
        const tid = btn.dataset.topicId;
        const topic = state.topics.find((t) => String(t.id) === String(tid));
        if (!topic) return;

        if (action === 'practice') {
          setTopic(tid, { force: true });
          showToast(`Đã chọn chủ đề "${topic.name}". Bạn có thể chuyển sang các tab để luyện tập!`, 'success', 2600);
        } else if (action === 'add') {
          openAddWordModal({ topicId: tid });
        } else if (action === 'delete') {
          const confirmed = global.confirm(`Xóa chủ đề "${topic.name}"?\nNhấn OK để xóa chủ đề và gỡ liên kết (giữ lại từ vựng).`);
          if (!confirmed) return;
          try {
            await global.API.deleteTopic(tid, false);
            if (String(state.topicId) === String(tid)) {
              state.topicId = 'ALL';
            }
            showToast(`Đã xóa chủ đề "${topic.name}"`, 'info');
            await refreshDashboard();
          } catch (err) {
            showToast(err.message || 'Không thể xóa chủ đề', 'error');
          }
        }
      });
    }

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modal = document.getElementById(btn.dataset.closeModal);
        closeModal(modal);
      });
    });

    [els.topicModal, els.wordModal].forEach((modal) => {
      if (!modal) return;
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal(modal);
      });
    });

    if (els.topicForm) {
      els.topicForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = els.topicNameInput.value.trim();
        const description = els.topicDescInput.value.trim();
        const defaultLevel = els.topicLevelInput.value;
        if (!name) return;

        els.topicSubmitBtn.disabled = true;
        try {
          const res = await global.API.createTopic({ name, description, defaultLevel });
          closeModal(els.topicModal);
          showToast(`Đã tạo chủ đề "${name}"`, 'success');
          await loadTopics();
          if (res && res.topic && res.topic.id) {
            setTopic(String(res.topic.id), { force: true });
          }
        } catch (err) {
          showToast(err.message || 'Không thể tạo chủ đề', 'error');
        } finally {
          els.topicSubmitBtn.disabled = false;
        }
      });
    }

    if (els.wordModalTabs) {
      els.wordModalTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('.seg-btn[data-word-tab]');
        if (btn) setWordModalTab(btn.dataset.wordTab);
      });
    }

    if (els.bulkTextInput) {
      els.bulkTextInput.addEventListener('input', updateBulkPreviewCount);
    }

    if (els.singleWordForm) {
      els.singleWordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const editId = els.editWordId.value.trim();
        const payload = {
          cleanWord: els.wordCleanInput.value.trim(),
          meaning: els.wordMeaningInput.value.trim(),
          topicId: els.wordTopicSelect.value || null,
          ipa: els.wordIpaInput.value.trim(),
          pos: els.wordPosInput.value.trim(),
          level: els.wordLevelInput.value || '',
          senseNote: els.wordSenseInput.value.trim(),
          example: els.wordExampleInput.value.trim(),
        };

        if (!payload.cleanWord || !payload.meaning) return;

        els.singleWordSubmitBtn.disabled = true;
        const originalText = els.singleWordSubmitBtn.textContent;
        els.singleWordSubmitBtn.textContent = editId ? 'Đang cập nhật...' : 'Đang tự bổ sung IPA & lưu...';
        try {
          if (editId) {
            await global.API.updateWord(editId, payload);
            showToast(`Đã cập nhật từ "${payload.cleanWord}"`, 'success');
          } else {
            await global.API.addWord(payload);
            showToast(`Đã thêm "${payload.cleanWord}" và tự động bổ sung thông tin!`, 'success');
          }
          closeModal(els.wordModal);
          await refreshDashboard();
        } catch (err) {
          showToast(err.message || 'Không thể lưu từ vựng', 'error');
        } finally {
          els.singleWordSubmitBtn.disabled = false;
          els.singleWordSubmitBtn.textContent = originalText;
        }
      });
    }

    if (els.bulkWordForm) {
      els.bulkWordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const rawText = els.bulkTextInput.value.trim();
        const topicId = els.bulkTopicSelect.value || null;
        if (!rawText) return;

        els.bulkWordSubmitBtn.disabled = true;
        const originalText = els.bulkWordSubmitBtn.textContent;
        els.bulkWordSubmitBtn.textContent = 'Đang tự bổ sung IPA/Ví dụ...';
        try {
          const res = await global.API.bulkAddWords({ rawText, topicId });
          closeModal(els.wordModal);
          showToast(`Đã thêm thành công ${res.inserted || 0} từ vựng mới!`, 'success', 3200);
          await refreshDashboard();
        } catch (err) {
          showToast(err.message || 'Không thể nhập hàng loạt', 'error');
        } finally {
          els.bulkWordSubmitBtn.disabled = false;
          els.bulkWordSubmitBtn.textContent = originalText;
        }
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

    els.vocabTableBody.addEventListener('click', async (e) => {
      const audioBtn = e.target.closest('.audio-btn[data-speak]');
      if (audioBtn && global.SpeechHelper) {
        global.SpeechHelper.speak(audioBtn.dataset.speak, 1.0);
        return;
      }

      const editBtn = e.target.closest('[data-edit-word]');
      if (editBtn) {
        const id = editBtn.dataset.editWord;
        const word = state.wordsCache.find((w) => String(w.id) === String(id));
        if (word) openAddWordModal({ word });
        return;
      }

      const deleteBtn = e.target.closest('[data-delete-word]');
      if (deleteBtn) {
        const id = deleteBtn.dataset.deleteWord;
        const word = state.wordsCache.find((w) => String(w.id) === String(id));
        if (!word) return;
        if (!global.confirm(`Xóa từ "${word.clean_word}" khỏi kho từ vựng?`)) return;
        try {
          await global.API.deleteWord(id);
          showToast(`Đã xóa từ "${word.clean_word}"`, 'info');
          await refreshDashboard();
        } catch (err) {
          showToast(err.message || 'Không thể xóa từ vựng', 'error');
        }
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
