(function () {
  'use strict';

  window.VocabModules = window.VocabModules || {};

  const STYLE_ID = 'puzzle-module-styles';

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .puz-wrap { max-width: 820px; margin: 0 auto; padding: 12px 0; }
      .puz-header { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; margin-bottom: 18px; }
      .puz-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
      .puz-tab {
        padding: 8px 16px; border-radius: 999px; border: 1px solid var(--border-color, #cbd5e1);
        background: var(--bg-card, #fff); color: var(--text-primary, #1e293b);
        cursor: pointer; font-weight: 600; font-size: 0.9rem;
      }
      .puz-tab.active { background: var(--primary, #6366f1); color: #fff; border-color: var(--primary, #6366f1); }
      .puz-card {
        background: var(--bg-card, #fff); border: 1px solid var(--border-color, #e2e8f0);
        border-radius: 16px; padding: 22px; box-shadow: 0 4px 16px rgba(0,0,0,0.06);
      }
      .puz-btn {
        padding: 8px 14px; border-radius: 10px; border: 1px solid var(--border-color, #cbd5e1);
        background: var(--bg-secondary, #f8fafc); color: var(--text-primary, #1e293b);
        cursor: pointer; font-weight: 600; font-size: 0.88rem;
      }
      .puz-btn:hover:not(:disabled) { border-color: var(--primary, #6366f1); }
      .puz-btn:disabled { opacity: 0.5; cursor: default; }
      .puz-btn-primary { background: var(--primary, #6366f1); color: #fff; border-color: var(--primary, #6366f1); }
      .puz-word-card {
        margin-top: 16px; padding: 14px 16px; border-radius: 12px;
        background: var(--bg-secondary, #f8fafc); border: 1px solid var(--border-color, #e2e8f0);
      }
      .puz-msg { text-align: center; font-weight: 700; min-height: 22px; margin: 8px 0; color: var(--primary, #6366f1); }

      /* Wordle */
      .wdl-board { display: flex; flex-direction: column; gap: 6px; align-items: center; margin: 14px 0 18px; }
      .wdl-row { display: flex; gap: 6px; }
      .wdl-cell {
        width: 44px; height: 44px; border: 2px solid var(--border-color, #cbd5e1); border-radius: 8px;
        display: flex; align-items: center; justify-content: center;
        font-size: 1.35rem; font-weight: 800; text-transform: uppercase;
        background: var(--bg-card, #fff); color: var(--text-primary, #0f172a);
        transition: transform 0.12s, background-color 0.2s, border-color 0.2s;
      }
      @media (max-width: 480px) { .wdl-cell { width: 36px; height: 36px; font-size: 1.1rem; } }
      .wdl-cell.filled { border-color: #94a3b8; transform: scale(1.03); }
      .wdl-cell.correct { background: #10b981; border-color: #10b981; color: #fff; }
      .wdl-cell.present { background: #f59e0b; border-color: #f59e0b; color: #fff; }
      .wdl-cell.absent { background: #64748b; border-color: #64748b; color: #fff; }
      .wdl-kb { display: flex; flex-direction: column; gap: 6px; align-items: center; }
      .wdl-kb-row { display: flex; gap: 4px; justify-content: center; width: 100%; }
      .wdl-key {
        min-width: 32px; height: 42px; padding: 0 8px; border-radius: 6px; border: none;
        background: var(--border-color, #e2e8f0); color: var(--text-primary, #0f172a);
        font-weight: 700; font-size: 0.85rem; cursor: pointer;
      }
      .wdl-key.wide { min-width: 56px; font-size: 0.78rem; }
      .wdl-key.correct { background: #10b981; color: #fff; }
      .wdl-key.present { background: #f59e0b; color: #fff; }
      .wdl-key.absent { background: #64748b; color: #fff; }

      /* Scramble */
      .scr-slots, .scr-pool { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin: 16px 0; min-height: 48px; }
      .scr-tile {
        width: 44px; height: 46px; border-radius: 10px; border: 2px solid var(--border-color, #cbd5e1);
        background: var(--bg-card, #fff); color: var(--text-primary, #0f172a);
        font-size: 1.3rem; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center;
      }
      .scr-tile.slot { background: var(--bg-secondary, #f8fafc); border-style: dashed; }
      .scr-tile.slot.filled { border-style: solid; border-color: var(--primary, #6366f1); background: rgba(99,102,241,0.1); }
      .scr-tile.slot.solved { border-color: #10b981; background: rgba(16,185,129,0.15); color: #059669; }
      .scr-tile.used { opacity: 0.25; cursor: default; }

      /* Crossword */
      .cw-layout { display: grid; grid-template-columns: auto 1fr; gap: 20px; align-items: start; }
      @media (max-width: 700px) { .cw-layout { grid-template-columns: 1fr; } }
      .cw-grid { display: inline-grid; gap: 2px; background: #1e293b; padding: 4px; border-radius: 8px; }
      .cw-cell {
        position: relative; width: 34px; height: 34px; background: #0f172a;
      }
      .cw-cell.active { background: #fff; }
      .cw-cell.active.highlighted { background: #e0e7ff; }
      .cw-cell.active.focused { background: #c7d2fe; outline: 2px solid #4f46e5; z-index: 2; }
      .cw-cell.active.cw-ok { background: #d1fae5; }
      .cw-cell.active.cw-err { background: #fee2e2; }
      .cw-num {
        position: absolute; top: 1px; left: 2px; font-size: 9px; font-weight: 700; color: #475569; pointer-events: none; line-height: 1;
      }
      .cw-input {
        width: 100%; height: 100%; border: none; background: transparent; text-align: center;
        font-size: 1rem; font-weight: 800; text-transform: uppercase; color: #0f172a; outline: none; padding: 0;
      }
      .cw-clues h4 { margin: 0 0 6px; font-size: 0.95rem; color: var(--primary, #6366f1); }
      .cw-clue-list { list-style: none; padding: 0; margin: 0 0 14px; display: flex; flex-direction: column; gap: 6px; }
      .cw-clue-item {
        padding: 6px 10px; border-radius: 8px; cursor: pointer; font-size: 0.88rem;
        border: 1px solid transparent; background: var(--bg-secondary, #f8fafc);
      }
      .cw-clue-item.selected { border-color: var(--primary, #6366f1); background: rgba(99,102,241,0.1); font-weight: 600; }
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

  function renderWordCard(w) {
    return `
      <div class="puz-word-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div>
            <strong style="font-size:1.15rem;">${escapeHtml(w.clean_word)}</strong>
            <span style="margin:0 8px;color:var(--primary,#6366f1);font-weight:700;">${escapeHtml(w.ipa)}</span>
            <span style="font-size:0.82rem;opacity:0.8;">(${escapeHtml(w.pos)})</span>
          </div>
          <button class="puz-btn puz-speak-btn" data-word="${escapeHtml(w.clean_word)}">🔊 Nghe</button>
        </div>
        <div style="margin-top:6px;font-weight:600;">${escapeHtml(w.meaning)}</div>
        <div style="margin-top:4px;font-style:italic;font-size:0.9rem;color:var(--text-secondary,#64748b);">"${escapeHtml(w.example)}"</div>
      </div>
    `;
  }

  // Exact Wordle duplicate-letter evaluation: Green -> Yellow -> Gray
  function evaluateWordleGuess(guess, secret) {
    const n = secret.length;
    const states = new Array(n).fill('absent');
    const remaining = {};

    for (let i = 0; i < n; i++) {
      if (guess[i] === secret[i]) {
        states[i] = 'correct';
      } else {
        remaining[secret[i]] = (remaining[secret[i]] || 0) + 1;
      }
    }
    for (let i = 0; i < n; i++) {
      if (states[i] === 'correct') continue;
      const ch = guess[i];
      if (remaining[ch] > 0) {
        states[i] = 'present';
        remaining[ch]--;
      }
    }
    return states;
  }

  // Crossword generator (4-6 intersecting words)
  function generateCrossword(pool) {
    const candidates = shuffle(
      pool.filter(w => /^[a-zA-Z]{3,9}$/.test(w.clean_word))
    );
    if (candidates.length < 4) return null;

    const SIZE = 15;
    const TARGET_MAX = 6;
    const TARGET_MIN = 4;

    function createEmptyGrid() {
      return Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
    }

    function canPlace(grid, wordStr, row, col, dir) {
      const len = wordStr.length;
      if (dir === 'across') {
        if (col < 0 || col + len > SIZE || row < 0 || row >= SIZE) return -1;
        if (col > 0 && grid[row][col - 1] !== null) return -1;
        if (col + len < SIZE && grid[row][col + len] !== null) return -1;
        let intersections = 0;
        for (let i = 0; i < len; i++) {
          const ch = wordStr[i];
          const existing = grid[row][col + i];
          if (existing !== null) {
            if (existing !== ch) return -1;
            intersections++;
          } else {
            if (row > 0 && grid[row - 1][col + i] !== null) return -1;
            if (row + 1 < SIZE && grid[row + 1][col + i] !== null) return -1;
          }
        }
        return intersections;
      } else {
        if (row < 0 || row + len > SIZE || col < 0 || col >= SIZE) return -1;
        if (row > 0 && grid[row - 1][col] !== null) return -1;
        if (row + len < SIZE && grid[row + len][col] !== null) return -1;
        let intersections = 0;
        for (let i = 0; i < len; i++) {
          const ch = wordStr[i];
          const existing = grid[row + i][col];
          if (existing !== null) {
            if (existing !== ch) return -1;
            intersections++;
          } else {
            if (col > 0 && grid[row + i][col - 1] !== null) return -1;
            if (col + 1 < SIZE && grid[row + i][col + 1] !== null) return -1;
          }
        }
        return intersections;
      }
    }

    function placeWord(grid, wordStr, row, col, dir) {
      for (let i = 0; i < wordStr.length; i++) {
        if (dir === 'across') grid[row][col + i] = wordStr[i];
        else grid[row + i][col] = wordStr[i];
      }
    }

    let bestResult = null;

    for (let attempt = 0; attempt < 12; attempt++) {
      const shuffled = shuffle(candidates);
      const grid = createEmptyGrid();
      const placed = [];
      const usedWords = new Set();

      const first = shuffled[0];
      const firstStr = first.clean_word.toUpperCase();
      const startRow = Math.floor(SIZE / 2);
      const startCol = Math.floor((SIZE - firstStr.length) / 2);
      placeWord(grid, firstStr, startRow, startCol, 'across');
      placed.push({ wordObj: first, word: firstStr, row: startRow, col: startCol, dir: 'across' });
      usedWords.add(firstStr);

      for (let pass = 0; pass < 2 && placed.length < TARGET_MAX; pass++) {
        for (const cand of shuffled) {
          if (placed.length >= TARGET_MAX) break;
          const candStr = cand.clean_word.toUpperCase();
          if (usedWords.has(candStr)) continue;

          let bestMove = null;
          for (const p of placed) {
            const tryDir = p.dir === 'across' ? 'down' : 'across';
            for (let pi = 0; pi < p.word.length; pi++) {
              for (let ci = 0; ci < candStr.length; ci++) {
                if (p.word[pi] !== candStr[ci]) continue;
                const r = p.dir === 'across' ? p.row - ci : p.row + pi;
                const c = p.dir === 'across' ? p.col + pi : p.col - ci;
                const inter = canPlace(grid, candStr, r, c, tryDir);
                if (inter >= 1 && (!bestMove || inter > bestMove.inter)) {
                  bestMove = { r, c, dir: tryDir, inter };
                }
              }
            }
          }

          if (bestMove) {
            placeWord(grid, candStr, bestMove.r, bestMove.c, bestMove.dir);
            placed.push({ wordObj: cand, word: candStr, row: bestMove.r, col: bestMove.c, dir: bestMove.dir });
            usedWords.add(candStr);
          }
        }
      }

      if (placed.length >= TARGET_MIN) {
        if (!bestResult || placed.length > bestResult.placed.length) {
          bestResult = { grid, placed };
        }
        if (placed.length >= 5) break;
      }
    }

    if (!bestResult) return null;

    // Crop bounding box
    let minR = SIZE, maxR = -1, minC = SIZE, maxC = -1;
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (bestResult.grid[r][c] !== null) {
          if (r < minR) minR = r;
          if (r > maxR) maxR = r;
          if (c < minC) minC = c;
          if (c > maxC) maxC = c;
        }
      }
    }

    const rows = maxR - minR + 1;
    const cols = maxC - minC + 1;
    const solution = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (_, c) => bestResult.grid[minR + r][minC + c])
    );

    const entries = bestResult.placed.map(p => ({
      ...p,
      row: p.row - minR,
      col: p.col - minC
    }));

    // Assign clue numbers in reading order
    const startMap = new Map();
    entries.sort((a, b) => (a.row - b.row) || (a.col - b.col));
    let num = 1;
    for (const e of entries) {
      const key = `${e.row},${e.col}`;
      if (!startMap.has(key)) startMap.set(key, num++);
      e.number = startMap.get(key);
    }

    return { rows, cols, solution, entries, startMap };
  }

  let state = {
    container: null,
    ctx: null,
    subMode: 'wordle',
    mounted: false,
    loading: false,
    words: [],
    keyHandler: null,
    // Wordle
    wdl: null,
    // Scramble
    scr: null,
    // Crossword
    cw: null
  };

  function detachKeyHandler() {
    if (state.keyHandler) {
      document.removeEventListener('keydown', state.keyHandler);
      state.keyHandler = null;
    }
  }

  async function fetchSingleAlphaWords(minLen, maxLen) {
    const level = (state.ctx && state.ctx.level) || 'ALL';
    const topicId = (state.ctx && state.ctx.topicId && state.ctx.topicId !== 'ALL') ? state.ctx.topicId : undefined;
    const wordFilter = (state.ctx && state.ctx.wordFilter) || 'all';
    const statusParam = wordFilter !== 'all' ? wordFilter : undefined;
    let res = await window.API.getWords({ level, topicId, status: statusParam, onlySingleAlpha: true, random: true, limit: 250 });
    let list = Array.isArray(res) ? res : (res && res.words) || [];
    let filtered = list.filter(w => {
      const len = (w.clean_word || '').length;
      return /^[a-zA-Z]+$/.test(w.clean_word || '') && len >= minLen && len <= maxLen;
    });
    if (!topicId && wordFilter === 'all' && filtered.length < 6 && level !== 'ALL') {
      res = await window.API.getWords({ level: 'ALL', onlySingleAlpha: true, random: true, limit: 250 });
      list = Array.isArray(res) ? res : (res && res.words) || [];
      filtered = list.filter(w => {
        const len = (w.clean_word || '').length;
        return /^[a-zA-Z]+$/.test(w.clean_word || '') && len >= minLen && len <= maxLen;
      });
    }
    return filtered;
  }

  // ---------------- WORDLE ----------------
  async function initWordle() {
    detachKeyHandler();
    state.loading = true;
    render();
    try {
      const pool = await fetchSingleAlphaWords(4, 8);
      if (!state.mounted || state.subMode !== 'wordle') return;
      const targetObj = pool[Math.floor(Math.random() * pool.length)];
      if (!targetObj) {
        state.wdl = null;
      } else {
        state.wdl = {
          wordObj: targetObj,
          secret: targetObj.clean_word.toUpperCase(),
          guesses: [],
          evaluations: [],
          current: '',
          keyStates: {},
          hintShown: false,
          status: 'playing', // playing | won | lost
          msg: '',
          startTime: Date.now()
        };
        attachWordleKeys();
      }
    } finally {
      state.loading = false;
      if (state.mounted && state.subMode === 'wordle') render();
    }
  }

  function attachWordleKeys() {
    detachKeyHandler();
    state.keyHandler = (e) => {
      if (!state.mounted || state.subMode !== 'wordle' || !state.wdl) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Enter') {
        e.preventDefault();
        handleWordleKey('ENTER');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleWordleKey('BACK');
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        handleWordleKey(e.key.toUpperCase());
      }
    };
    document.addEventListener('keydown', state.keyHandler);
  }

  function handleWordleKey(key) {
    const w = state.wdl;
    if (!w || w.status !== 'playing') return;

    if (key === 'BACK') {
      w.current = w.current.slice(0, -1);
      w.msg = '';
      render();
      return;
    }

    if (key === 'ENTER') {
      if (w.current.length < w.secret.length) {
        w.msg = `Cần đủ ${w.secret.length} chữ cái!`;
        render();
        return;
      }
      const evalRow = evaluateWordleGuess(w.current, w.secret);
      w.guesses.push(w.current);
      w.evaluations.push(evalRow);

      const priority = { absent: 1, present: 2, correct: 3 };
      for (let i = 0; i < w.current.length; i++) {
        const ch = w.current[i];
        const st = evalRow[i];
        if (!w.keyStates[ch] || priority[st] > priority[w.keyStates[ch]]) {
          w.keyStates[ch] = st;
        }
      }

      if (w.current === w.secret) {
        w.status = 'won';
        w.msg = '🎉 Chính xác!';
        finishWordle(true);
      } else if (w.guesses.length >= 6) {
        w.status = 'lost';
        w.msg = `Hết lượt! Đáp án là ${w.secret}`;
        finishWordle(false);
      } else {
        w.current = '';
        w.msg = '';
      }
      render();
      return;
    }

    if (/^[A-Z]$/.test(key) && w.current.length < w.secret.length) {
      w.current += key;
      w.msg = '';
      render();
    }
  }

  function finishWordle(won) {
    const w = state.wdl;
    speak(w.wordObj.clean_word);
    const durationSec = Math.max(1, Math.round((Date.now() - w.startTime) / 1000));
    const score = won ? (7 - w.guesses.length) * 20 : 0;

    if (window.API) {
      Promise.resolve(window.API.saveProgress({ wordId: w.wordObj.id, isCorrect: won }))
        .then(() => state.ctx?.onProgressUpdated?.()).catch(() => {});
      Promise.resolve(window.API.saveScore({
        gameMode: 'puzzle',
        subMode: 'wordle',
        level: (state.ctx && state.ctx.level) || 'ALL',
        score,
        correctAnswers: won ? 1 : 0,
        totalQuestions: 1,
        accuracy: won ? 100 : 0,
        durationSec
      })).catch(() => {});
    }
  }

  // ---------------- SCRAMBLE ----------------
  function makeScrambledTiles(secret) {
    const chars = secret.split('');
    let shuffled = shuffle(chars);
    for (let i = 0; i < 20 && shuffled.join('') === secret; i++) {
      shuffled = shuffle(chars);
    }
    if (shuffled.join('') === secret && chars.length > 1) {
      const idx = chars.findIndex(c => c !== chars[0]);
      if (idx > 0) [shuffled[0], shuffled[idx]] = [shuffled[idx], shuffled[0]];
    }
    return shuffled.map((ch, idx) => ({ id: idx, ch, used: false }));
  }

  async function initScramble() {
    detachKeyHandler();
    state.loading = true;
    render();
    try {
      const pool = await fetchSingleAlphaWords(3, 12);
      if (!state.mounted || state.subMode !== 'scramble') return;
      const targetObj = pool[Math.floor(Math.random() * pool.length)];
      if (!targetObj) {
        state.scr = null;
      } else {
        const secret = targetObj.clean_word.toUpperCase();
        state.scr = {
          wordObj: targetObj,
          secret,
          tiles: makeScrambledTiles(secret),
          slots: new Array(secret.length).fill(null), // stores tile id
          solved: false,
          skipped: false,
          hintsUsed: 0,
          msg: '',
          startTime: Date.now()
        };
        attachScrambleKeys();
      }
    } finally {
      state.loading = false;
      if (state.mounted && state.subMode === 'scramble') render();
    }
  }

  function attachScrambleKeys() {
    detachKeyHandler();
    state.keyHandler = (e) => {
      if (!state.mounted || state.subMode !== 'scramble' || !state.scr) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const s = state.scr;
      if (s.solved || s.skipped) return;

      if (e.key === 'Backspace') {
        e.preventDefault();
        scrambleUndo();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        const ch = e.key.toUpperCase();
        const tile = s.tiles.find(t => !t.used && t.ch === ch);
        if (tile) scramblePlaceTile(tile.id);
      }
    };
    document.addEventListener('keydown', state.keyHandler);
  }

  function scramblePlaceTile(tileId) {
    const s = state.scr;
    if (!s || s.solved || s.skipped) return;
    const emptyIdx = s.slots.indexOf(null);
    if (emptyIdx === -1) return;
    const tile = s.tiles.find(t => t.id === tileId && !t.used);
    if (!tile) return;

    tile.used = true;
    s.slots[emptyIdx] = tile.id;
    s.msg = '';
    checkScrambleSolved();
    render();
  }

  function scrambleRemoveSlot(slotIdx) {
    const s = state.scr;
    if (!s || s.solved || s.skipped) return;
    const tileId = s.slots[slotIdx];
    if (tileId === null) return;
    const tile = s.tiles.find(t => t.id === tileId);
    if (tile) tile.used = false;
    s.slots[slotIdx] = null;
    s.msg = '';
    render();
  }

  function scrambleUndo() {
    const s = state.scr;
    if (!s || s.solved || s.skipped) return;
    for (let i = s.slots.length - 1; i >= 0; i--) {
      if (s.slots[i] !== null) {
        scrambleRemoveSlot(i);
        return;
      }
    }
  }

  function scrambleReshuffle() {
    const s = state.scr;
    if (!s || s.solved || s.skipped) return;
    s.slots.fill(null);
    s.tiles.forEach(t => { t.used = false; });
    s.tiles = makeScrambledTiles(s.secret);
    s.msg = '';
    render();
  }

  function scrambleHint() {
    const s = state.scr;
    if (!s || s.solved || s.skipped) return;
    // Find first slot that is empty or wrong
    let targetIdx = -1;
    for (let i = 0; i < s.secret.length; i++) {
      const tid = s.slots[i];
      const tile = tid !== null ? s.tiles.find(t => t.id === tid) : null;
      if (!tile || tile.ch !== s.secret[i]) {
        targetIdx = i;
        break;
      }
    }
    if (targetIdx === -1) return;

    // Return existing tile in targetIdx if any
    if (s.slots[targetIdx] !== null) {
      const oldTile = s.tiles.find(t => t.id === s.slots[targetIdx]);
      if (oldTile) oldTile.used = false;
      s.slots[targetIdx] = null;
    }

    const neededChar = s.secret[targetIdx];
    let candidateTile = s.tiles.find(t => !t.used && t.ch === neededChar);
    if (!candidateTile) {
      // Pull from a later wrong slot
      for (let i = 0; i < s.slots.length; i++) {
        if (i === targetIdx || s.slots[i] === null) continue;
        const t = s.tiles.find(x => x.id === s.slots[i]);
        if (t && t.ch === neededChar && t.ch !== s.secret[i]) {
          s.slots[i] = null;
          t.used = false;
          candidateTile = t;
          break;
        }
      }
    }
    if (candidateTile) {
      candidateTile.used = true;
      s.slots[targetIdx] = candidateTile.id;
      s.hintsUsed++;
      checkScrambleSolved();
      render();
    }
  }

  function checkScrambleSolved() {
    const s = state.scr;
    if (s.slots.includes(null)) return;
    const assembled = s.slots.map(tid => s.tiles.find(t => t.id === tid).ch).join('');
    if (assembled === s.secret) {
      s.solved = true;
      s.msg = '🎉 Chính xác!';
      speak(s.wordObj.clean_word);
      const durationSec = Math.max(1, Math.round((Date.now() - s.startTime) / 1000));
      const score = Math.max(10, 50 - s.hintsUsed * 10);
      if (window.API) {
        Promise.resolve(window.API.saveProgress({ wordId: s.wordObj.id, isCorrect: true }))
          .then(() => state.ctx?.onProgressUpdated?.()).catch(() => {});
        Promise.resolve(window.API.saveScore({
          gameMode: 'puzzle',
          subMode: 'scramble',
          level: (state.ctx && state.ctx.level) || 'ALL',
          score,
          correctAnswers: 1,
          totalQuestions: 1,
          accuracy: 100,
          durationSec
        })).catch(() => {});
      }
    } else {
      s.msg = 'Chưa đúng, hãy thử lại!';
    }
  }

  // ---------------- MINI CROSSWORD ----------------
  async function initCrossword() {
    detachKeyHandler();
    state.loading = true;
    render();
    try {
      let pool = await fetchSingleAlphaWords(3, 9);
      let data = generateCrossword(pool);
      const wordFilter = (state.ctx && state.ctx.wordFilter) || 'all';
      const topicId = (state.ctx && state.ctx.topicId && state.ctx.topicId !== 'ALL') ? state.ctx.topicId : undefined;
      if (!data && !topicId && wordFilter === 'all' && (state.ctx?.level || 'ALL') !== 'ALL') {
        const res = await window.API.getWords({ level: 'ALL', onlySingleAlpha: true, random: true, limit: 250 });
        pool = (Array.isArray(res) ? res : (res && res.words) || []);
        data = generateCrossword(pool);
      }
      if (!state.mounted || state.subMode !== 'crossword') return;
      if (!data) {
        state.cw = null;
      } else {
        const userGrid = Array.from({ length: data.rows }, () => Array(data.cols).fill(''));
        const firstEntry = data.entries[0];
        state.cw = {
          ...data,
          userGrid,
          activeDir: firstEntry.dir,
          focusR: firstEntry.row,
          focusC: firstEntry.col,
          checked: false,
          cellStatus: null,
          scoreResult: null,
          startTime: Date.now()
        };
      }
    } finally {
      state.loading = false;
      if (state.mounted && state.subMode === 'crossword') render();
    }
  }

  function getActiveEntry(cw) {
    return cw.entries.find(e => {
      if (e.dir !== cw.activeDir) return false;
      if (e.dir === 'across') {
        return cw.focusR === e.row && cw.focusC >= e.col && cw.focusC < e.col + e.word.length;
      }
      return cw.focusC === e.col && cw.focusR >= e.row && cw.focusR < e.row + e.word.length;
    }) || cw.entries.find(e => {
      if (e.dir === 'across') {
        return cw.focusR === e.row && cw.focusC >= e.col && cw.focusC < e.col + e.word.length;
      }
      return cw.focusC === e.col && cw.focusR >= e.row && cw.focusR < e.row + e.word.length;
    });
  }

  function focusCwCell(r, c) {
    const inp = state.container?.querySelector(`.cw-input[data-r="${r}"][data-c="${c}"]`);
    if (inp) inp.focus();
  }

  function checkCrossword() {
    const cw = state.cw;
    if (!cw) return;
    let totalCells = 0;
    let correctCells = 0;
    const cellStatus = Array.from({ length: cw.rows }, () => Array(cw.cols).fill(''));

    for (let r = 0; r < cw.rows; r++) {
      for (let c = 0; c < cw.cols; c++) {
        if (cw.solution[r][c] !== null) {
          totalCells++;
          if ((cw.userGrid[r][c] || '').toUpperCase() === cw.solution[r][c]) {
            correctCells++;
            cellStatus[r][c] = 'cw-ok';
          } else {
            cellStatus[r][c] = 'cw-err';
          }
        }
      }
    }

    let correctWords = 0;
    for (const e of cw.entries) {
      let wordOk = true;
      for (let i = 0; i < e.word.length; i++) {
        const r = e.dir === 'across' ? e.row : e.row + i;
        const c = e.dir === 'across' ? e.col + i : e.col;
        if ((cw.userGrid[r][c] || '').toUpperCase() !== e.word[i]) {
          wordOk = false;
          break;
        }
      }
      if (wordOk) correctWords++;
      if (window.API && typeof window.API.saveProgress === 'function') {
        Promise.resolve(window.API.saveProgress({ wordId: e.wordObj.id, isCorrect: wordOk })).catch(() => {});
      }
    }

    const accuracy = totalCells > 0 ? Math.round((correctCells / totalCells) * 100) : 0;
    const score = correctWords * 25 + correctCells * 2;
    const durationSec = Math.max(1, Math.round((Date.now() - cw.startTime) / 1000));

    cw.checked = true;
    cw.cellStatus = cellStatus;
    cw.scoreResult = { correctWords, totalWords: cw.entries.length, correctCells, totalCells, accuracy, score };

    if (window.API && typeof window.API.saveScore === 'function') {
      Promise.resolve(window.API.saveScore({
        gameMode: 'puzzle',
        subMode: 'crossword',
        level: (state.ctx && state.ctx.level) || 'ALL',
        score,
        correctAnswers: correctWords,
        totalQuestions: cw.entries.length,
        accuracy,
        durationSec
      })).then(() => state.ctx?.onProgressUpdated?.()).catch(() => {});
    }

    render();
  }

  // ---------------- RENDER ----------------
  function render() {
    if (!state.container) return;
    const tabs = [
      { id: 'wordle', label: 'Wordle' },
      { id: 'scramble', label: 'Word Scramble' },
      { id: 'crossword', label: 'Mini Crossword' }
    ].map(t => `<button class="puz-tab ${state.subMode === t.id ? 'active' : ''}" data-submode="${t.id}">${t.label}</button>`).join('');

    let bodyHtml = '';
    if (state.loading) {
      bodyHtml = `<div class="puz-card" style="text-align:center;padding:36px;">Đang chuẩn bị trò chơi...</div>`;
    } else if (state.subMode === 'wordle') {
      bodyHtml = renderWordleBody();
    } else if (state.subMode === 'scramble') {
      bodyHtml = renderScrambleBody();
    } else {
      bodyHtml = renderCrosswordBody();
    }

    state.container.innerHTML = `
      <div class="puz-wrap">
        <div class="puz-header"><div class="puz-tabs">${tabs}</div></div>
        ${bodyHtml}
      </div>
    `;

    bindEvents();
  }

  function renderWordleBody() {
    const w = state.wdl;
    if (!w) {
      const wf = (state.ctx && state.ctx.wordFilter) || 'all';
      return `<div class="puz-card" style="text-align:center;padding:28px;">
        <div>Không tìm thấy từ phù hợp (4-8 chữ cái) trong bộ lọc hiện tại.</div>
        ${wf !== 'all' ? '<button class="puz-btn puz-btn-primary puz-reset-filter-btn" style="margin-top:12px;">Chuyển về Tất cả</button>' : ''}
      </div>`;
    }

    const len = w.secret.length;
    let rowsHtml = '';
    for (let r = 0; r < 6; r++) {
      let cellsHtml = '';
      for (let c = 0; c < len; c++) {
        let ch = '';
        let cls = 'wdl-cell';
        if (r < w.guesses.length) {
          ch = w.guesses[r][c];
          cls += ' ' + w.evaluations[r][c];
        } else if (r === w.guesses.length && w.status === 'playing') {
          ch = w.current[c] || '';
          if (ch) cls += ' filled';
        }
        cellsHtml += `<div class="${cls}">${escapeHtml(ch)}</div>`;
      }
      rowsHtml += `<div class="wdl-row">${cellsHtml}</div>`;
    }

    const kbRows = [
      ['Q','W','E','R','T','Y','U','I','O','P'],
      ['A','S','D','F','G','H','J','K','L'],
      ['ENTER','Z','X','C','V','B','N','M','BACK']
    ];
    const kbHtml = kbRows.map(row => `
      <div class="wdl-kb-row">
        ${row.map(k => {
          const st = w.keyStates[k] || '';
          const wide = (k === 'ENTER' || k === 'BACK') ? 'wide' : '';
          const label = k === 'BACK' ? '⌫' : k;
          return `<button class="wdl-key ${wide} ${st}" data-wkey="${k}">${label}</button>`;
        }).join('')}
      </div>
    `).join('');

    return `
      <div class="puz-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div style="font-weight:700;">Đoán từ tiếng Anh (${len} chữ cái) • Lượt ${Math.min(w.guesses.length + 1, 6)}/6</div>
          <div style="display:flex;gap:8px;">
            <button class="puz-btn" id="wdl-hint-btn">💡 Gợi ý</button>
            <button class="puz-btn" id="wdl-new-btn">🔄 Từ mới</button>
          </div>
        </div>
        ${w.hintShown ? `<div style="margin-top:10px;padding:8px 12px;border-radius:8px;background:rgba(245,158,11,0.12);font-size:0.92rem;"><strong>Gợi ý:</strong> (${escapeHtml(w.wordObj.pos)}) ${escapeHtml(w.wordObj.meaning)}</div>` : ''}
        <div class="wdl-board">${rowsHtml}</div>
        <div class="puz-msg">${escapeHtml(w.msg)}</div>
        ${w.status !== 'playing' ? renderWordCard(w.wordObj) : ''}
        <div class="wdl-kb" style="margin-top:14px;">${kbHtml}</div>
      </div>
    `;
  }

  function renderScrambleBody() {
    const s = state.scr;
    if (!s) return `<div class="puz-card">Không tìm thấy từ phù hợp.</div>`;

    const slotsHtml = s.slots.map((tid, idx) => {
      const tile = tid !== null ? s.tiles.find(t => t.id === tid) : null;
      const cls = `scr-tile slot ${tile ? 'filled' : ''} ${s.solved ? 'solved' : ''}`;
      return `<button class="${cls}" data-slot="${idx}">${tile ? escapeHtml(tile.ch) : ''}</button>`;
    }).join('');

    const poolHtml = s.tiles.map(t => `
      <button class="scr-tile ${t.used ? 'used' : ''}" data-tile="${t.id}" ${t.used || s.solved || s.skipped ? 'disabled' : ''}>
        ${escapeHtml(t.ch)}
      </button>
    `).join('');

    return `
      <div class="puz-card">
        <div style="text-align:center;">
          <div style="font-size:0.88rem;color:var(--text-secondary,#64748b);">Sắp xếp các chữ cái thành từ đúng</div>
          <div style="font-size:1.15rem;font-weight:700;margin-top:6px;">(${escapeHtml(s.wordObj.pos)}) ${escapeHtml(s.wordObj.meaning)}</div>
        </div>
        <div class="scr-slots">${slotsHtml}</div>
        <div class="scr-pool">${poolHtml}</div>
        <div class="puz-msg">${escapeHtml(s.msg)}</div>
        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:10px;">
          <button class="puz-btn" id="scr-undo-btn" ${s.solved || s.skipped ? 'disabled' : ''}>↩️ Hoàn tác</button>
          <button class="puz-btn" id="scr-reshuffle-btn" ${s.solved || s.skipped ? 'disabled' : ''}>🔀 Xáo lại</button>
          <button class="puz-btn" id="scr-hint-btn" ${s.solved || s.skipped ? 'disabled' : ''}>💡 Gợi ý 1 chữ</button>
          <button class="puz-btn" id="scr-skip-btn" ${s.solved || s.skipped ? 'disabled' : ''}>⏭ Bỏ qua</button>
          <button class="puz-btn puz-btn-primary" id="scr-next-btn">Từ tiếp theo →</button>
        </div>
        ${(s.solved || s.skipped) ? renderWordCard(s.wordObj) : ''}
      </div>
    `;
  }

  function renderCrosswordBody() {
    const cw = state.cw;
    if (!cw) {
      const wf = (state.ctx && state.ctx.wordFilter) || 'all';
      return `<div class="puz-card" style="text-align:center;padding:28px;">
        <div>Không thể tạo ô chữ giao nhau với bộ từ hiện tại${wf !== 'all' ? ' (cần nhiều từ hơn trong nhóm đã lọc)' : ''}.</div>
        <div style="margin-top:12px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
          <button class="puz-btn" id="cw-new-btn">Thử lại</button>
          ${wf !== 'all' ? '<button class="puz-btn puz-btn-primary puz-reset-filter-btn">Chuyển về Tất cả</button>' : ''}
        </div>
      </div>`;
    }

    const activeEntry = getActiveEntry(cw);
    const activeCells = new Set();
    if (activeEntry) {
      for (let i = 0; i < activeEntry.word.length; i++) {
        const r = activeEntry.dir === 'across' ? activeEntry.row : activeEntry.row + i;
        const c = activeEntry.dir === 'across' ? activeEntry.col + i : activeEntry.col;
        activeCells.add(`${r},${c}`);
      }
    }

    let gridHtml = '';
    for (let r = 0; r < cw.rows; r++) {
      for (let c = 0; c < cw.cols; c++) {
        if (cw.solution[r][c] === null) {
          gridHtml += `<div class="cw-cell"></div>`;
        } else {
          const num = cw.startMap.get(`${r},${c}`);
          const isFocus = r === cw.focusR && c === cw.focusC;
          const isHigh = activeCells.has(`${r},${c}`);
          const st = cw.cellStatus ? cw.cellStatus[r][c] : '';
          const val = cw.userGrid[r][c] || '';
          gridHtml += `
            <div class="cw-cell active ${isHigh ? 'highlighted' : ''} ${isFocus ? 'focused' : ''} ${st}">
              ${num ? `<span class="cw-num">${num}</span>` : ''}
              <input class="cw-input" maxlength="1" data-r="${r}" data-c="${c}" value="${escapeHtml(val)}" autocomplete="off" />
            </div>
          `;
        }
      }
    }

    const across = cw.entries.filter(e => e.dir === 'across');
    const down = cw.entries.filter(e => e.dir === 'down');
    const renderClueList = (list) => list.map(e => `
      <li class="cw-clue-item ${activeEntry === e ? 'selected' : ''}" data-er="${e.row}" data-ec="${e.col}" data-edir="${e.dir}">
        <strong>${e.number}.</strong> (${escapeHtml(e.wordObj.pos)}) ${escapeHtml(e.wordObj.meaning)}
        ${cw.checked ? `<span style="color:var(--primary,#6366f1);font-weight:700;"> → ${escapeHtml(e.word)}</span>` : ''}
      </li>
    `).join('');

    return `
      <div class="puz-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
          <div style="font-weight:700;">Mini Crossword (${cw.entries.length} từ)</div>
          <div style="display:flex;gap:8px;">
            <button class="puz-btn puz-btn-primary" id="cw-check-btn">✓ Kiểm tra & Chấm điểm</button>
            <button class="puz-btn" id="cw-new-btn">🔄 Tạo ô chữ mới</button>
          </div>
        </div>
        ${cw.scoreResult ? `
          <div style="margin-bottom:14px;padding:10px 14px;border-radius:10px;background:rgba(16,185,129,0.12);font-weight:700;">
            Kết quả: ${cw.scoreResult.correctWords}/${cw.scoreResult.totalWords} từ đúng • ${cw.scoreResult.accuracy}% chữ cái • ${cw.scoreResult.score} điểm
          </div>
        ` : ''}
        <div class="cw-layout">
          <div class="cw-grid" style="grid-template-columns: repeat(${cw.cols}, 34px);">${gridHtml}</div>
          <div class="cw-clues">
            <h4>Hàng ngang (Across)</h4>
            <ul class="cw-clue-list">${renderClueList(across)}</ul>
            <h4>Hàng dọc (Down)</h4>
            <ul class="cw-clue-list">${renderClueList(down)}</ul>
          </div>
        </div>
      </div>
    `;
  }

  function bindEvents() {
    if (!state.container) return;

    state.container.querySelectorAll('.puz-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.submode;
        if (next && next !== state.subMode) {
          state.subMode = next;
          if (next === 'wordle') initWordle();
          else if (next === 'scramble') initScramble();
          else initCrossword();
        }
      });
    });

    state.container.querySelectorAll('.puz-speak-btn').forEach(btn => {
      btn.addEventListener('click', () => speak(btn.dataset.word));
    });

    // Wordle events
    state.container.querySelectorAll('.wdl-key').forEach(btn => {
      btn.addEventListener('click', () => handleWordleKey(btn.dataset.wkey));
    });
    const wdlHint = document.getElementById('wdl-hint-btn');
    if (wdlHint && state.wdl) wdlHint.addEventListener('click', () => { state.wdl.hintShown = true; render(); });
    const wdlNew = document.getElementById('wdl-new-btn');
    if (wdlNew) wdlNew.addEventListener('click', initWordle);

    // Scramble events
    state.container.querySelectorAll('.scr-tile[data-tile]').forEach(btn => {
      btn.addEventListener('click', () => scramblePlaceTile(Number(btn.dataset.tile)));
    });
    state.container.querySelectorAll('.scr-tile[data-slot]').forEach(btn => {
      btn.addEventListener('click', () => scrambleRemoveSlot(Number(btn.dataset.slot)));
    });
    const scrUndo = document.getElementById('scr-undo-btn');
    if (scrUndo) scrUndo.addEventListener('click', scrambleUndo);
    const scrReshuffle = document.getElementById('scr-reshuffle-btn');
    if (scrReshuffle) scrReshuffle.addEventListener('click', scrambleReshuffle);
    const scrHint = document.getElementById('scr-hint-btn');
    if (scrHint) scrHint.addEventListener('click', scrambleHint);
    const scrSkip = document.getElementById('scr-skip-btn');
    if (scrSkip && state.scr) {
      scrSkip.addEventListener('click', () => {
        state.scr.skipped = true;
        state.scr.msg = `Đáp án: ${state.scr.secret}`;
        speak(state.scr.wordObj.clean_word);
        if (window.API) {
          Promise.resolve(window.API.saveProgress({ wordId: state.scr.wordObj.id, isCorrect: false })).catch(() => {});
        }
        render();
      });
    }
    const scrNext = document.getElementById('scr-next-btn');
    if (scrNext) scrNext.addEventListener('click', initScramble);

    // Crossword events
    const cwCheck = document.getElementById('cw-check-btn');
    if (cwCheck) cwCheck.addEventListener('click', checkCrossword);
    const cwNew = document.getElementById('cw-new-btn');
    if (cwNew) cwNew.addEventListener('click', initCrossword);
    state.container.querySelectorAll('.puz-reset-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => state.ctx?.resetWordFilter?.());
    });

    state.container.querySelectorAll('.cw-clue-item').forEach(li => {
      li.addEventListener('click', () => {
        if (!state.cw) return;
        state.cw.focusR = Number(li.dataset.er);
        state.cw.focusC = Number(li.dataset.ec);
        state.cw.activeDir = li.dataset.edir;
        render();
        focusCwCell(state.cw.focusR, state.cw.focusC);
      });
    });

    state.container.querySelectorAll('.cw-input').forEach(inp => {
      const r = Number(inp.dataset.r);
      const c = Number(inp.dataset.c);

      inp.addEventListener('click', () => {
        if (!state.cw) return;
        if (state.cw.focusR === r && state.cw.focusC === c) {
          const altDir = state.cw.activeDir === 'across' ? 'down' : 'across';
          const hasAlt = state.cw.entries.some(e =>
            e.dir === altDir &&
            (altDir === 'across'
              ? r === e.row && c >= e.col && c < e.col + e.word.length
              : c === e.col && r >= e.row && r < e.row + e.word.length)
          );
          if (hasAlt) state.cw.activeDir = altDir;
        } else {
          state.cw.focusR = r;
          state.cw.focusC = c;
        }
        render();
        focusCwCell(r, c);
      });

      inp.addEventListener('input', (e) => {
        if (!state.cw) return;
        const val = (e.target.value || '').replace(/[^a-zA-Z]/g, '').toUpperCase().slice(-1);
        state.cw.userGrid[r][c] = val;
        state.cw.checked = false;
        state.cw.cellStatus = null;
        if (val) {
          const nr = state.cw.activeDir === 'down' ? r + 1 : r;
          const nc = state.cw.activeDir === 'across' ? c + 1 : c;
          if (nr < state.cw.rows && nc < state.cw.cols && state.cw.solution[nr][nc] !== null) {
            state.cw.focusR = nr;
            state.cw.focusC = nc;
            render();
            focusCwCell(nr, nc);
            return;
          }
        }
        e.target.value = val;
      });

      inp.addEventListener('keydown', (e) => {
        if (!state.cw) return;
        if (e.key === 'Backspace' && !inp.value) {
          e.preventDefault();
          const pr = state.cw.activeDir === 'down' ? r - 1 : r;
          const pc = state.cw.activeDir === 'across' ? c - 1 : c;
          if (pr >= 0 && pc >= 0 && state.cw.solution[pr][pc] !== null) {
            state.cw.userGrid[pr][pc] = '';
            state.cw.focusR = pr;
            state.cw.focusC = pc;
            render();
            focusCwCell(pr, pc);
          }
        } else if (e.key === 'ArrowRight' && c + 1 < state.cw.cols && state.cw.solution[r][c + 1] !== null) {
          e.preventDefault(); state.cw.focusR = r; state.cw.focusC = c + 1; render(); focusCwCell(r, c + 1);
        } else if (e.key === 'ArrowLeft' && c - 1 >= 0 && state.cw.solution[r][c - 1] !== null) {
          e.preventDefault(); state.cw.focusR = r; state.cw.focusC = c - 1; render(); focusCwCell(r, c - 1);
        } else if (e.key === 'ArrowDown' && r + 1 < state.cw.rows && state.cw.solution[r + 1][c] !== null) {
          e.preventDefault(); state.cw.focusR = r + 1; state.cw.focusC = c; render(); focusCwCell(r + 1, c);
        } else if (e.key === 'ArrowUp' && r - 1 >= 0 && state.cw.solution[r - 1][c] !== null) {
          e.preventDefault(); state.cw.focusR = r - 1; state.cw.focusC = c; render(); focusCwCell(r - 1, c);
        }
      });
    });
  }

  window.VocabModules.puzzle = {
    mount(container, ctx) {
      injectStyles();
      detachKeyHandler();
      state.container = container;
      state.ctx = ctx || { level: 'ALL' };
      state.mounted = true;
      if (state.subMode === 'wordle') initWordle();
      else if (state.subMode === 'scramble') initScramble();
      else initCrossword();
    },
    unmount() {
      state.mounted = false;
      detachKeyHandler();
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
