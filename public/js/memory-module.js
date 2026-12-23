(function () {
  'use strict';

  window.VocabModules = window.VocabModules || {};

  const STYLE_ID = 'memory-module-styles';

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .mem-wrap { max-width: 820px; margin: 0 auto; padding: 12px 0; }
      .mem-header { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; margin-bottom: 18px; }
      .mem-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
      .mem-tab {
        padding: 8px 16px; border-radius: 999px; border: 1px solid var(--border-color, #cbd5e1);
        background: var(--bg-card, #fff); color: var(--text-primary, #1e293b);
        cursor: pointer; font-weight: 600; font-size: 0.9rem;
      }
      .mem-tab.active { background: var(--primary, #6366f1); color: #fff; border-color: var(--primary, #6366f1); }
      .mem-btn {
        padding: 8px 14px; border-radius: 10px; border: 1px solid var(--border-color, #cbd5e1);
        background: var(--bg-secondary, #f8fafc); color: var(--text-primary, #1e293b);
        cursor: pointer; font-weight: 600; font-size: 0.88rem;
      }
      .mem-btn:hover:not(:disabled) { border-color: var(--primary, #6366f1); }
      .mem-btn.active { background: var(--primary, #6366f1); color: #fff; border-color: var(--primary, #6366f1); }
      .mem-btn-success { background: #10b981; color: #fff; border-color: #10b981; }
      .mem-btn-warn { background: #f59e0b; color: #fff; border-color: #f59e0b; }

      /* 3D Flashcard */
      .fc-controls { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; margin-bottom: 16px; }
      .fc-scene { perspective: 1100px; width: 100%; max-width: 560px; height: 300px; margin: 0 auto 18px; cursor: pointer; }
      .fc-card {
        position: relative; width: 100%; height: 100%;
        transform-style: preserve-3d; transition: transform 0.55s cubic-bezier(0.4, 0.2, 0.2, 1);
      }
      .fc-card.is-flipped { transform: rotateY(180deg); }
      .fc-face {
        position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden;
        border-radius: 20px; border: 1px solid var(--border-color, #e2e8f0);
        background: var(--bg-card, #fff); box-shadow: 0 8px 24px rgba(0,0,0,0.08);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        padding: 24px; text-align: center;
      }
      .fc-back { transform: rotateY(180deg); background: var(--bg-secondary, #f8fafc); }
      .fc-word { font-size: 2.2rem; font-weight: 800; color: var(--text-primary, #0f172a); margin-bottom: 8px; }
      .fc-pos-row { display: flex; gap: 8px; align-items: center; margin-bottom: 16px; }
      .fc-badge {
        padding: 3px 10px; border-radius: 999px; font-size: 0.82rem; font-weight: 700;
        background: rgba(99,102,241,0.12); color: var(--primary, #6366f1);
      }
      .fc-ipa { font-size: 1.3rem; font-weight: 700; color: var(--primary, #6366f1); margin-bottom: 10px; }
      .fc-meaning { font-size: 1.35rem; font-weight: 700; color: var(--text-primary, #0f172a); margin-bottom: 10px; }
      .fc-example { font-size: 0.95rem; font-style: italic; color: var(--text-secondary, #475569); max-width: 460px; }
      .fc-actions { display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
      .fc-nav { display: flex; justify-content: center; align-items: center; gap: 16px; }
      .fc-hint-keys { text-align: center; font-size: 0.8rem; color: var(--text-secondary, #64748b); margin-top: 12px; }

      /* Concentration */
      .con-card-wrap {
        background: var(--bg-card, #fff); border: 1px solid var(--border-color, #e2e8f0);
        border-radius: 16px; padding: 20px; box-shadow: 0 4px 16px rgba(0,0,0,0.06);
      }
      .con-topbar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; margin-bottom: 16px; }
      .con-stats { display: flex; gap: 14px; font-weight: 700; font-size: 0.92rem; color: var(--text-primary, #1e293b); }
      .con-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
      @media (max-width: 540px) { .con-grid { grid-template-columns: repeat(3, 1fr); } }
      .con-tile {
        min-height: 88px; padding: 10px; border-radius: 12px; border: 2px solid var(--border-color, #cbd5e1);
        background: linear-gradient(135deg, var(--primary, #6366f1), #818cf8);
        color: #fff; cursor: pointer; display: flex; flex-direction: column;
        align-items: center; justify-content: center; text-align: center;
        font-weight: 700; font-size: 0.92rem; transition: transform 0.15s, background 0.2s;
        user-select: none;
      }
      .con-tile.flipped {
        background: var(--bg-card, #fff); color: var(--text-primary, #0f172a);
        border-color: var(--primary, #6366f1);
      }
      .con-tile.matched {
        background: rgba(16, 185, 129, 0.15); color: #059669;
        border-color: #10b981; cursor: default;
      }
    `;
    document.head.appendChild(style);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function speak(text) {
    if (window.SpeechHelper && typeof window.SpeechHelper.speak === 'function') {
      window.SpeechHelper.speak(text, 1.0);
    }
  }

  let state = {
    container: null,
    ctx: null,
    subMode: 'flashcard', // 'flashcard' | 'concentration'
    mounted: false,
    loading: false,
    allWords: [],
    // Flashcard
    fcFilter: 'all', // 'all' | 'unmastered' | 'weak'
    fcList: [],
    fcIndex: 0,
    fcFlipped: false,
    keyHandler: null,
    // Concentration
    conPairs: 6, // 6 (12 cards) | 8 (16 cards)
    conType: 'meaning', // 'meaning' | 'ipa'
    conCards: [],
    conFlipped: [],
    conMatched: new Set(),
    conLocked: false,
    conMoves: 0,
    conElapsed: 0,
    conTimer: null,
    conMismatchTimeout: null,
    conDone: false
  };

  function cleanupTimersAndKeys() {
    if (state.keyHandler) {
      document.removeEventListener('keydown', state.keyHandler);
      state.keyHandler = null;
    }
    if (state.conTimer) {
      clearInterval(state.conTimer);
      state.conTimer = null;
    }
    if (state.conMismatchTimeout) {
      clearTimeout(state.conMismatchTimeout);
      state.conMismatchTimeout = null;
    }
  }

  // ---------------- FLASHCARD 3D ----------------
  async function initFlashcard() {
    cleanupTimersAndKeys();
    state.loading = true;
    render();
    try {
      const level = (state.ctx && state.ctx.level) || 'ALL';
      const topicId = (state.ctx && state.ctx.topicId && state.ctx.topicId !== 'ALL') ? state.ctx.topicId : undefined;
      const res = await window.API.getWords({ level, topicId, limit: 600 });
      if (!state.mounted || state.subMode !== 'flashcard') return;
      state.allWords = Array.isArray(res) ? res : (res && res.words) || [];
      applyFlashcardFilter();
      attachFlashcardKeys();
    } finally {
      state.loading = false;
      if (state.mounted && state.subMode === 'flashcard') render();
    }
  }

  function applyFlashcardFilter() {
    if (state.fcFilter === 'unmastered') {
      state.fcList = state.allWords.filter(w => w.status !== 'mastered');
    } else if (state.fcFilter === 'weak') {
      state.fcList = state.allWords.filter(w => w.status !== 'mastered' && ((w.wrong_count || 0) > 0 || (w.status === 'learning' && (w.streak || 0) === 0)));
    } else {
      state.fcList = state.allWords.slice();
    }
    state.fcIndex = 0;
    state.fcFlipped = false;
  }

  function attachFlashcardKeys() {
    if (state.keyHandler) document.removeEventListener('keydown', state.keyHandler);
    state.keyHandler = (e) => {
      if (!state.mounted || state.subMode !== 'flashcard' || state.fcList.length === 0) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        state.fcFlipped = !state.fcFlipped;
        render();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        fcNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        fcPrev();
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        const w = state.fcList[state.fcIndex];
        if (w) speak(w.clean_word);
      }
    };
    document.addEventListener('keydown', state.keyHandler);
  }

  function fcNext() {
    if (state.fcList.length === 0) return;
    state.fcIndex = (state.fcIndex + 1) % state.fcList.length;
    state.fcFlipped = false;
    render();
  }

  function fcPrev() {
    if (state.fcList.length === 0) return;
    state.fcIndex = (state.fcIndex - 1 + state.fcList.length) % state.fcList.length;
    state.fcFlipped = false;
    render();
  }

  function markFlashcard(mastered) {
    const w = state.fcList[state.fcIndex];
    if (!w) return;
    w.status = mastered ? 'mastered' : 'learning';
    if (!mastered) w.wrong_count = (w.wrong_count || 0) + 1;

    if (window.API && typeof window.API.saveProgress === 'function') {
      Promise.resolve(
        window.API.saveProgress({ wordId: w.id, isCorrect: mastered, markMastered: mastered })
      ).then(() => {
        state.ctx?.onProgressUpdated?.();
      }).catch(() => {});
    }

    if (state.fcFilter === 'unmastered' && mastered) {
      state.fcList.splice(state.fcIndex, 1);
      if (state.fcIndex >= state.fcList.length) state.fcIndex = 0;
      state.fcFlipped = false;
      render();
    } else {
      fcNext();
    }
  }

  // ---------------- CONCENTRATION ----------------
  async function initConcentration() {
    cleanupTimersAndKeys();
    state.loading = true;
    state.conDone = false;
    state.conFlipped = [];
    state.conMatched = new Set();
    state.conLocked = false;
    state.conMoves = 0;
    state.conElapsed = 0;
    render();

    try {
      const level = (state.ctx && state.ctx.level) || 'ALL';
      const topicId = (state.ctx && state.ctx.topicId && state.ctx.topicId !== 'ALL') ? state.ctx.topicId : undefined;
      const wordFilter = (state.ctx && state.ctx.wordFilter) || 'all';
      const statusParam = wordFilter !== 'all' ? wordFilter : undefined;
      let res = await window.API.getWords({ level, topicId, status: statusParam, random: true, limit: 150 });
      let pool = Array.isArray(res) ? res : (res && res.words) || [];
      if (!topicId && wordFilter === 'all' && pool.length < state.conPairs && level !== 'ALL') {
        res = await window.API.getWords({ level: 'ALL', random: true, limit: 150 });
        pool = Array.isArray(res) ? res : (res && res.words) || [];
      }
      if (!state.mounted || state.subMode !== 'concentration') return;

      const selected = [];
      const seenWord = new Set();
      const seenTarget = new Set();

      for (const w of shuffle(pool)) {
        if (selected.length >= state.conPairs) break;
        const wk = (w.clean_word || '').trim().toLowerCase();
        const tk = state.conType === 'ipa' ? (w.ipa || '').trim() : (w.meaning || '').trim().toLowerCase();
        if (!wk || !tk || seenWord.has(wk) || seenTarget.has(tk)) continue;
        seenWord.add(wk);
        seenTarget.add(tk);
        selected.push(w);
      }

      const deck = [];
      if (selected.length >= 2) {
        for (const w of selected) {
          deck.push({ pairId: w.id, kind: 'word', text: w.clean_word, sub: w.pos, word: w });
          deck.push({
            pairId: w.id,
            kind: 'target',
            text: state.conType === 'ipa' ? w.ipa : w.meaning,
            sub: '',
            word: w
          });
        }
      }
      state.conCards = shuffle(deck);
      state.conTimer = setInterval(() => {
        if (state.mounted && state.subMode === 'concentration' && !state.conDone) {
          state.conElapsed++;
          const el = document.getElementById('con-timer-val');
          if (el) el.textContent = `${state.conElapsed}s`;
        }
      }, 1000);
    } finally {
      state.loading = false;
      if (state.mounted && state.subMode === 'concentration') render();
    }
  }

  function handleConTileClick(idx) {
    if (state.conLocked || state.conDone) return;
    const card = state.conCards[idx];
    if (!card || state.conMatched.has(card.pairId) || state.conFlipped.includes(idx)) return;

    state.conFlipped.push(idx);
    render();

    if (state.conFlipped.length === 2) {
      state.conLocked = true;
      state.conMoves++;
      const [i1, i2] = state.conFlipped;
      const c1 = state.conCards[i1];
      const c2 = state.conCards[i2];

      if (c1.pairId === c2.pairId) {
        state.conMatched.add(c1.pairId);
        state.conFlipped = [];
        state.conLocked = false;
        speak(c1.word.clean_word);

        const totalPairs = state.conCards.length / 2;
        if (state.conMatched.size >= totalPairs) {
          state.conDone = true;
          if (state.conTimer) {
            clearInterval(state.conTimer);
            state.conTimer = null;
          }
          const accuracy = Math.min(100, Math.round((totalPairs / Math.max(1, state.conMoves)) * 100));
          const score = Math.max(20, totalPairs * 25 - (state.conMoves - totalPairs) * 5);
          if (window.API && typeof window.API.saveScore === 'function') {
            Promise.resolve(window.API.saveScore({
              gameMode: 'memory',
              subMode: `concentration_${state.conType}`,
              level: (state.ctx && state.ctx.level) || 'ALL',
              score,
              correctAnswers: totalPairs,
              totalQuestions: totalPairs,
              accuracy,
              durationSec: Math.max(1, state.conElapsed)
            })).then(() => state.ctx?.onProgressUpdated?.()).catch(() => {});
          }
        }
        render();
      } else {
        state.conMismatchTimeout = setTimeout(() => {
          state.conFlipped = [];
          state.conLocked = false;
          state.conMismatchTimeout = null;
          if (state.mounted && state.subMode === 'concentration') render();
        }, 700);
      }
    }
  }

  // ---------------- RENDER ----------------
  function render() {
    if (!state.container) return;

    const tabs = `
      <button class="mem-tab ${state.subMode === 'flashcard' ? 'active' : ''}" data-submode="flashcard">Flashcard 3D</button>
      <button class="mem-tab ${state.subMode === 'concentration' ? 'active' : ''}" data-submode="concentration">Ghép cặp (Concentration)</button>
    `;

    let body = '';
    if (state.loading) {
      body = `<div class="con-card-wrap" style="text-align:center;padding:36px;">Đang tải dữ liệu...</div>`;
    } else if (state.subMode === 'flashcard') {
      body = renderFlashcardBody();
    } else {
      body = renderConcentrationBody();
    }

    state.container.innerHTML = `
      <div class="mem-wrap">
        <div class="mem-header"><div class="mem-tabs">${tabs}</div></div>
        ${body}
      </div>
    `;
    bindEvents();
  }

  function renderFlashcardBody() {
    const filterBtns = [
      { id: 'all', label: 'All' },
      { id: 'unmastered', label: 'Unmastered' },
      { id: 'weak', label: 'Weak' }
    ].map(f => `<button class="mem-btn ${state.fcFilter === f.id ? 'active' : ''}" data-fcfilter="${f.id}">${f.label}</button>`).join('');

    if (state.fcList.length === 0) {
      return `
        <div class="fc-controls"><div>${filterBtns}</div></div>
        <div class="con-card-wrap" style="text-align:center;padding:36px;">Không có từ vựng nào trong bộ lọc này.</div>
      `;
    }

    const w = state.fcList[state.fcIndex];
    return `
      <div class="fc-controls">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">${filterBtns}</div>
        <div style="font-weight:700;color:var(--text-secondary,#64748b);">${state.fcIndex + 1} / ${state.fcList.length}</div>
      </div>

      <div class="fc-scene" id="fc-scene">
        <div class="fc-card ${state.fcFlipped ? 'is-flipped' : ''}">
          <div class="fc-face fc-front">
            <div class="fc-word">${escapeHtml(w.clean_word)}</div>
            <div class="fc-pos-row">
              <span class="fc-badge">${escapeHtml(w.pos)}</span>
              ${w.sense_note ? `<span class="fc-badge">${escapeHtml(w.sense_note)}</span>` : ''}
            </div>
            <button class="mem-btn fc-speak-btn" data-word="${escapeHtml(w.clean_word)}">🔊 Phát âm (S)</button>
            <div style="margin-top:14px;font-size:0.82rem;color:var(--text-secondary,#94a3b8);">Nhấn vào thẻ hoặc Space để lật</div>
          </div>
          <div class="fc-face fc-back">
            <div class="fc-ipa">${escapeHtml(w.ipa)}</div>
            <div class="fc-meaning">${escapeHtml(w.meaning)}</div>
            <div class="fc-example">"${escapeHtml(w.example)}"</div>
            <button class="mem-btn fc-speak-btn" style="margin-top:14px;" data-word="${escapeHtml(w.clean_word)}">🔊 Phát âm</button>
          </div>
        </div>
      </div>

      <div class="fc-actions">
        <button class="mem-btn mem-btn-warn" id="fc-review-btn">Cần ôn lại</button>
        <button class="mem-btn mem-btn-success" id="fc-mastered-btn">Đã thuộc ✓</button>
      </div>

      <div class="fc-nav">
        <button class="mem-btn" id="fc-prev-btn">← Trước</button>
        <button class="mem-btn" id="fc-flip-btn">🔄 Lật thẻ</button>
        <button class="mem-btn" id="fc-next-btn">Tiếp →</button>
      </div>

      <div class="fc-hint-keys">Phím tắt: Space (Lật thẻ) • ← / → (Chuyển thẻ) • S (Phát âm)</div>
    `;
  }

  function renderConcentrationBody() {
    if (state.conCards.length === 0) {
      const wordFilter = (state.ctx && state.ctx.wordFilter) || 'all';
      const filterLabel = wordFilter === 'weak' ? 'Cần ôn' : wordFilter === 'unmastered' ? 'Chưa thuộc' : '';
      return `
        <div class="con-card-wrap" style="text-align:center;padding:36px;">
          <div>${wordFilter !== 'all' ? `Cần ít nhất 2 từ trong nhóm "${filterLabel}" để chơi Ghép cặp.` : 'Không đủ từ vựng để tạo bàn ghép cặp.'}</div>
          ${wordFilter !== 'all' ? '<button class="mem-btn mem-btn-primary" id="con-reset-filter" style="margin-top:14px;background:var(--primary,#6366f1);color:#fff;border-color:var(--primary,#6366f1);">Chuyển về Tất cả</button>' : ''}
        </div>
      `;
    }

    const totalPairs = state.conCards.length / 2;
    const tilesHtml = state.conCards.map((c, idx) => {
      const isMatched = state.conMatched.has(c.pairId);
      const isFlipped = isMatched || state.conFlipped.includes(idx);
      const cls = `con-tile ${isFlipped ? 'flipped' : ''} ${isMatched ? 'matched' : ''}`;
      return `
        <div class="${cls}" data-cidx="${idx}">
          ${isFlipped ? `<div>${escapeHtml(c.text)}</div>${c.sub ? `<div style="font-size:0.75rem;opacity:0.7;margin-top:3px;">(${escapeHtml(c.sub)})</div>` : ''}` : '❓'}
        </div>
      `;
    }).join('');

    return `
      <div class="con-card-wrap">
        <div class="con-topbar">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="mem-btn ${state.conPairs === 6 ? 'active' : ''}" data-cpairs="6">12 thẻ (6 cặp)</button>
            <button class="mem-btn ${state.conPairs === 8 ? 'active' : ''}" data-cpairs="8">16 thẻ (8 cặp)</button>
            <button class="mem-btn ${state.conType === 'meaning' ? 'active' : ''}" data-ctype="meaning">Word ↔ Meaning</button>
            <button class="mem-btn ${state.conType === 'ipa' ? 'active' : ''}" data-ctype="ipa">Word ↔ IPA</button>
          </div>
          <div class="con-stats">
            <span>Lượt: ${state.conMoves}</span>
            <span>Thời gian: <span id="con-timer-val">${state.conElapsed}s</span></span>
            <button class="mem-btn" id="con-restart-btn">🔄 Chơi lại</button>
          </div>
        </div>
        ${state.conDone ? `
          <div style="margin-bottom:14px;padding:12px;border-radius:10px;background:rgba(16,185,129,0.14);text-align:center;font-weight:700;color:#059669;">
            🎉 Hoàn thành ${totalPairs} cặp trong ${state.conMoves} lượt (${state.conElapsed}s)!
          </div>
        ` : ''}
        <div class="con-grid">${tilesHtml}</div>
      </div>
    `;
  }

  function bindEvents() {
    if (!state.container) return;

    state.container.querySelectorAll('.mem-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.submode;
        if (next && next !== state.subMode) {
          state.subMode = next;
          if (next === 'flashcard') initFlashcard();
          else initConcentration();
        }
      });
    });

    // Flashcard events
    state.container.querySelectorAll('[data-fcfilter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.fcFilter = btn.dataset.fcfilter;
        if (state.ctx && typeof state.ctx.setWordFilter === 'function') {
          state.ctx.setWordFilter(state.fcFilter, { silent: true });
        }
        applyFlashcardFilter();
        render();
      });
    });

    const scene = document.getElementById('fc-scene');
    if (scene) {
      scene.addEventListener('click', () => {
        state.fcFlipped = !state.fcFlipped;
        render();
      });
    }

    state.container.querySelectorAll('.fc-speak-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        speak(btn.dataset.word);
      });
    });

    const prevBtn = document.getElementById('fc-prev-btn');
    if (prevBtn) prevBtn.addEventListener('click', fcPrev);
    const nextBtn = document.getElementById('fc-next-btn');
    if (nextBtn) nextBtn.addEventListener('click', fcNext);
    const flipBtn = document.getElementById('fc-flip-btn');
    if (flipBtn) flipBtn.addEventListener('click', () => { state.fcFlipped = !state.fcFlipped; render(); });
    const revBtn = document.getElementById('fc-review-btn');
    if (revBtn) revBtn.addEventListener('click', () => markFlashcard(false));
    const mastBtn = document.getElementById('fc-mastered-btn');
    if (mastBtn) mastBtn.addEventListener('click', () => markFlashcard(true));

    // Concentration events
    state.container.querySelectorAll('[data-cpairs]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.conPairs = Number(btn.dataset.cpairs);
        initConcentration();
      });
    });
    state.container.querySelectorAll('[data-ctype]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.conType = btn.dataset.ctype;
        initConcentration();
      });
    });
    const conRestart = document.getElementById('con-restart-btn');
    if (conRestart) conRestart.addEventListener('click', initConcentration);
    const conResetFilter = document.getElementById('con-reset-filter');
    if (conResetFilter) conResetFilter.addEventListener('click', () => state.ctx?.resetWordFilter?.());

    state.container.querySelectorAll('.con-tile[data-cidx]').forEach(tile => {
      tile.addEventListener('click', () => handleConTileClick(Number(tile.dataset.cidx)));
    });
  }

  window.VocabModules.memory = {
    mount(container, ctx) {
      injectStyles();
      cleanupTimersAndKeys();
      state.container = container;
      state.ctx = ctx || { level: 'ALL' };
      const wf = state.ctx.wordFilter;
      state.fcFilter = (wf === 'unmastered' || wf === 'weak') ? wf : 'all';
      state.mounted = true;
      if (state.subMode === 'flashcard') initFlashcard();
      else initConcentration();
    },
    unmount() {
      state.mounted = false;
      cleanupTimersAndKeys();
      if (window.SpeechHelper && typeof window.SpeechHelper.stop === 'function') {
        window.SpeechHelper.stop();
      }
      if (state.container) {
        state.container.innerHTML = '';
        state.container = null;
      }
    }
  };
})();
