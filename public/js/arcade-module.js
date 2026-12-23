/**
 * Arcade Module: Word Rain & Spelling Bee (60s Time Attack)
 * Registers window.VocabModules.arcade
 */
(function (global) {
  'use strict';

  global.VocabModules = global.VocabModules || {};

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function injectStyles() {
    if (document.getElementById('arcade-module-styles')) return;
    const style = document.createElement('style');
    style.id = 'arcade-module-styles';
    style.textContent = `
      .arcade-wrap {
        max-width: 960px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .arcade-hub {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 16px;
      }
      .arcade-card {
        background: var(--bg-card, #ffffff);
        border: 1px solid var(--border-color, #e2e8f0);
        border-radius: 16px;
        padding: 20px;
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .arcade-card h3 {
        margin: 0;
        font-size: 1.2rem;
        color: var(--text-primary, #0f172a);
      }
      .arcade-card p {
        margin: 0;
        color: var(--text-secondary, #475569);
        font-size: 0.94rem;
        line-height: 1.5;
      }
      .arcade-mode-select {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .arcade-radio {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 10px;
        border: 1px solid var(--border-color, #e2e8f0);
        border-radius: 10px;
        cursor: pointer;
        font-size: 0.9rem;
        color: var(--text-primary, #0f172a);
      }
      .arcade-btn {
        border: none;
        border-radius: 10px;
        padding: 10px 16px;
        font-weight: 600;
        cursor: pointer;
        font-size: 0.95rem;
        transition: transform 0.12s ease, opacity 0.12s ease;
      }
      .arcade-btn:active { transform: scale(0.98); }
      .arcade-btn-primary {
        background: var(--accent, #4f46e5);
        color: #ffffff;
      }
      .arcade-btn-secondary {
        background: var(--bg-muted, #f1f5f9);
        color: var(--text-primary, #0f172a);
        border: 1px solid var(--border-color, #cbd5e1);
      }
      .arcade-btn-warning {
        background: var(--warning, #d97706);
        color: #ffffff;
      }
      .arcade-hud {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        background: var(--bg-card, #ffffff);
        border: 1px solid var(--border-color, #e2e8f0);
        border-radius: 14px;
        padding: 12px 16px;
      }
      .arcade-hud-group {
        display: flex;
        align-items: center;
        gap: 14px;
        flex-wrap: wrap;
      }
      .arcade-stat {
        font-size: 0.95rem;
        font-weight: 600;
        color: var(--text-primary, #0f172a);
      }
      .arcade-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.85rem;
        font-weight: 700;
        background: rgba(79, 70, 229, 0.12);
        color: var(--accent, #4f46e5);
      }
      .arcade-badge.bonus {
        background: rgba(22, 163, 74, 0.15);
        color: var(--success, #16a34a);
      }
      .rain-stage {
        position: relative;
        height: 410px;
        border-radius: 16px;
        overflow: hidden;
        background: linear-gradient(180deg, rgba(15, 23, 42, 0.94) 0%, rgba(30, 41, 59, 0.96) 100%);
        border: 1px solid var(--border-color, #334155);
        user-select: none;
      }
      .rain-danger-line {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 12px;
        height: 2px;
        background: rgba(239, 68, 68, 0.65);
        box-shadow: 0 0 8px rgba(239, 68, 68, 0.8);
      }
      .rain-drop {
        position: absolute;
        transform: translateX(-50%);
        background: rgba(255, 255, 255, 0.96);
        color: #0f172a;
        border-radius: 12px;
        padding: 8px 14px;
        min-width: 120px;
        max-width: 240px;
        text-align: center;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.28);
        border: 2px solid transparent;
        will-change: top;
      }
      .rain-drop.matched-prefix {
        border-color: #22c55e;
        background: #f0fdf4;
      }
      .rain-drop-word {
        font-weight: 800;
        font-size: 1.05rem;
        letter-spacing: 0.02em;
      }
      .rain-drop-word .typed-prefix {
        color: #16a34a;
        text-decoration: underline;
      }
      .rain-drop-meaning {
        font-size: 0.82rem;
        color: #475569;
        margin-top: 2px;
      }
      .rain-overlay {
        position: absolute;
        inset: 0;
        background: rgba(15, 23, 42, 0.78);
        color: #ffffff;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        z-index: 5;
      }
      .rain-stage.flash-miss {
        box-shadow: inset 0 0 0 4px rgba(239, 68, 68, 0.85);
      }
      .arcade-input-row {
        display: flex;
        gap: 10px;
        align-items: center;
      }
      .arcade-input {
        flex: 1;
        padding: 12px 14px;
        border-radius: 12px;
        border: 2px solid var(--border-color, #cbd5e1);
        background: var(--bg-card, #ffffff);
        color: var(--text-primary, #0f172a);
        font-size: 1.05rem;
        outline: none;
      }
      .arcade-input:focus {
        border-color: var(--accent, #4f46e5);
      }
      .bee-prompt {
        background: var(--bg-card, #ffffff);
        border: 1px solid var(--border-color, #e2e8f0);
        border-radius: 16px;
        padding: 24px;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
      }
      .bee-meaning {
        font-size: 1.35rem;
        font-weight: 700;
        color: var(--text-primary, #0f172a);
      }
      .bee-meta {
        font-size: 0.92rem;
        color: var(--text-secondary, #64748b);
      }
      .bee-feedback {
        min-height: 26px;
        font-weight: 700;
        font-size: 0.98rem;
      }
      .bee-feedback.ok { color: var(--success, #16a34a); }
      .bee-feedback.err { color: var(--danger, #dc2626); }
      .arcade-review-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-height: 240px;
        overflow-y: auto;
      }
      .arcade-review-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 8px 12px;
        border-radius: 10px;
        background: var(--bg-muted, #f8fafc);
        border: 1px solid var(--border-color, #e2e8f0);
      }
    `;
    document.head.appendChild(style);
  }

  let state = {
    mounted: false,
    container: null,
    ctx: null,
    words: [],
    rafId: null,
    intervals: new Set(),
    timeouts: new Set(),
    listeners: [],
    rainMode: 'en_to_type',
  };

  function addInterval(fn, ms) {
    const id = setInterval(fn, ms);
    state.intervals.add(id);
    return id;
  }

  function addTimeout(fn, ms) {
    const id = setTimeout(() => {
      state.timeouts.delete(id);
      if (state.mounted) fn();
    }, ms);
    state.timeouts.add(id);
    return id;
  }

  function addListener(target, type, handler) {
    target.addEventListener(type, handler);
    state.listeners.push({ target, type, handler });
  }

  function clearAllTimers() {
    if (state.rafId !== null) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
    state.intervals.forEach((id) => clearInterval(id));
    state.intervals.clear();
    state.timeouts.forEach((id) => clearTimeout(id));
    state.timeouts.clear();
    state.listeners.forEach(({ target, type, handler }) => {
      target.removeEventListener(type, handler);
    });
    state.listeners = [];
    if (global.SpeechHelper && typeof global.SpeechHelper.stop === 'function') {
      global.SpeechHelper.stop();
    }
  }

  async function loadWordsForArcade() {
    const level = (state.ctx && state.ctx.level) || 'ALL';
    const topicId = (state.ctx && state.ctx.topicId && state.ctx.topicId !== 'ALL') ? state.ctx.topicId : undefined;
    const wordFilter = (state.ctx && state.ctx.wordFilter) || 'all';
    const statusParam = wordFilter !== 'all' ? wordFilter : undefined;
    const res = await global.API.getWords({
      level,
      topicId,
      status: statusParam,
      onlySingleAlpha: true,
      random: true,
      limit: 120,
    });
    let words = (res && res.words) || [];
    if ((!topicId && wordFilter === 'all' && words.length < 10) || (wordFilter !== 'all' && words.length === 0) || (topicId && words.length === 0)) {
      const fallback = await global.API.getWords({ level, topicId, status: statusParam, random: true, limit: 120 });
      words = (fallback && fallback.words) || [];
    }
    state.words = shuffle(words);
    return state.words;
  }

  function saveProgressSafe(wordId, isCorrect) {
    if (!global.API || typeof global.API.saveProgress !== 'function') return;
    global.API.saveProgress({ wordId, isCorrect }).catch(() => {});
  }

  async function saveScoreSafe(payload) {
    if (!global.API || typeof global.API.saveScore !== 'function') return;
    try {
      await global.API.saveScore(payload);
      if (state.ctx && typeof state.ctx.onProgressUpdated === 'function') {
        state.ctx.onProgressUpdated();
      }
    } catch (_) {
      // Ignore score save errors so summary still renders
    }
  }

  function renderHub() {
    clearAllTimers();
    if (!state.mounted || !state.container) return;

    const levelLabel = (state.ctx && state.ctx.level) || 'ALL';
    state.container.innerHTML = `
      <div class="arcade-wrap">
        <div class="arcade-hud">
          <div class="arcade-hud-group">
            <span class="arcade-stat">⚡ Phản xạ &amp; Tốc độ</span>
            <span class="arcade-badge">Level: ${escapeHtml(levelLabel)}</span>
          </div>
        </div>
        <div class="arcade-hub">
          <div class="arcade-card">
            <h3>🌧️ Word Rain</h3>
            <p>Từ vựng rơi từ trên xuống. Gõ chính xác từ tiếng Anh đang rơi trước khi chạm đáy! Có 3 mạng, combo nhân điểm và tốc độ tăng dần.</p>
            <div class="arcade-mode-select">
              <label class="arcade-radio">
                <input type="radio" name="rain-mode" value="en_to_type" ${state.rainMode === 'en_to_type' ? 'checked' : ''} />
                <span>Type falling English word (hiện từ + nghĩa)</span>
              </label>
              <label class="arcade-radio">
                <input type="radio" name="rain-mode" value="vi_to_en" ${state.rainMode === 'vi_to_en' ? 'checked' : ''} />
                <span>See Vietnamese meaning → Type English word</span>
              </label>
            </div>
            <button type="button" class="arcade-btn arcade-btn-primary" id="start-word-rain">Chơi Word Rain</button>
          </div>

          <div class="arcade-card">
            <h3>🐝 Spelling Bee (60s Time Attack)</h3>
            <p>Nghe phát âm + xem loại từ và nghĩa tiếng Việt, gõ thật nhanh và chính xác trong 60 giây. Chuỗi đúng liên tiếp được cộng thêm thời gian!</p>
            <button type="button" class="arcade-btn arcade-btn-primary" id="start-spelling-bee" style="margin-top:auto;">Chơi Spelling Bee</button>
          </div>
        </div>
      </div>
    `;

    const radios = state.container.querySelectorAll('input[name="rain-mode"]');
    radios.forEach((r) => {
      r.addEventListener('change', (e) => {
        state.rainMode = e.target.value;
      });
    });

    const btnRain = state.container.querySelector('#start-word-rain');
    const btnBee = state.container.querySelector('#start-spelling-bee');
    if (btnRain) btnRain.addEventListener('click', () => startWordRain(state.rainMode));
    if (btnBee) btnBee.addEventListener('click', () => startSpellingBee());
  }

  async function startWordRain(mode) {
    clearAllTimers();
    if (!state.mounted) return;
    state.container.innerHTML = `<div class="arcade-card"><p>Đang tải từ vựng...</p></div>`;

    let words = [];
    try {
      words = await loadWordsForArcade();
    } catch (err) {
      if (!state.mounted) return;
      state.container.innerHTML = `
        <div class="arcade-card">
          <p>Không thể tải từ vựng: ${escapeHtml(err.message || 'Lỗi kết nối')}</p>
          <button type="button" class="arcade-btn arcade-btn-secondary" id="rain-back">Quay lại</button>
        </div>`;
      state.container.querySelector('#rain-back')?.addEventListener('click', renderHub);
      return;
    }

    if (!state.mounted) return;
    if (!words.length) {
      state.container.innerHTML = `
        <div class="arcade-card">
          <p>Không có từ vựng phù hợp cho cấp độ này.</p>
          <button type="button" class="arcade-btn arcade-btn-secondary" id="rain-back">Quay lại</button>
        </div>`;
      state.container.querySelector('#rain-back')?.addEventListener('click', renderHub);
      return;
    }

    let pool = shuffle(words);
    let poolIdx = 0;
    let drops = [];
    let nextDropId = 1;
    let lives = 3;
    let score = 0;
    let combo = 0;
    let maxCombo = 0;
    let cleared = 0;
    let missed = 0;
    let missedWords = [];
    let isPaused = false;
    let isGameOver = false;
    let startTimeMs = performance.now();
    let lastFrameMs = performance.now();
    let spawnAccumulator = 1.6; // spawn quickly at start
    const stageHeight = 410;
    const dangerY = stageHeight - 54;

    state.container.innerHTML = `
      <div class="arcade-wrap">
        <div class="arcade-hud">
          <div class="arcade-hud-group">
            <span class="arcade-stat" id="rain-lives">❤️❤️❤️</span>
            <span class="arcade-stat">Điểm: <strong id="rain-score">0</strong></span>
            <span class="arcade-badge" id="rain-combo">Combo 0 (1x)</span>
            <span class="arcade-stat">Đã gõ: <strong id="rain-cleared">0</strong></span>
          </div>
          <div class="arcade-hud-group">
            <button type="button" class="arcade-btn arcade-btn-secondary" id="rain-pause">Tạm dừng</button>
            <button type="button" class="arcade-btn arcade-btn-secondary" id="rain-exit">Thoát</button>
          </div>
        </div>

        <div class="rain-stage" id="rain-stage">
          <div class="rain-danger-line"></div>
          <div class="rain-overlay" id="rain-pause-overlay" style="display:none;">
            <h3 style="margin:0;">⏸️ Đang tạm dừng</h3>
            <button type="button" class="arcade-btn arcade-btn-primary" id="rain-resume">Tiếp tục</button>
          </div>
        </div>

        <div class="arcade-input-row">
          <input type="text" class="arcade-input" id="rain-input" autocomplete="off" autocapitalize="off" spellcheck="false"
            placeholder="${mode === 'vi_to_en' ? 'Nhìn nghĩa tiếng Việt và gõ từ tiếng Anh...' : 'Gõ từ tiếng Anh đang rơi...'}" />
          <button type="button" class="arcade-btn arcade-btn-primary" id="rain-submit">Gõ</button>
        </div>
      </div>
    `;

    const stageEl = state.container.querySelector('#rain-stage');
    const livesEl = state.container.querySelector('#rain-lives');
    const scoreEl = state.container.querySelector('#rain-score');
    const comboEl = state.container.querySelector('#rain-combo');
    const clearedEl = state.container.querySelector('#rain-cleared');
    const pauseBtn = state.container.querySelector('#rain-pause');
    const exitBtn = state.container.querySelector('#rain-exit');
    const pauseOverlay = state.container.querySelector('#rain-pause-overlay');
    const resumeBtn = state.container.querySelector('#rain-resume');
    const inputEl = state.container.querySelector('#rain-input');
    const submitBtn = state.container.querySelector('#rain-submit');

    function getMultiplier(c) {
      return Math.min(5, 1 + Math.floor(c / 3));
    }

    function updateHud() {
      if (livesEl) livesEl.textContent = lives > 0 ? '❤️'.repeat(lives) + '🖤'.repeat(3 - lives) : '🖤🖤🖤';
      if (scoreEl) scoreEl.textContent = String(score);
      if (comboEl) comboEl.textContent = `Combo ${combo} (${getMultiplier(combo)}x)`;
      if (clearedEl) clearedEl.textContent = String(cleared);
    }

    function nextWord() {
      if (poolIdx >= pool.length) {
        pool = shuffle(words);
        poolIdx = 0;
      }
      return pool[poolIdx++];
    }

    function spawnDrop() {
      const word = nextWord();
      const stageWidth = stageEl ? stageEl.clientWidth || 720 : 720;
      const margin = 95;
      const x = margin + Math.random() * Math.max(80, stageWidth - margin * 2);
      const speed = 38 + Math.min(95, cleared * 2.4) + Math.random() * 14;

      const el = document.createElement('div');
      el.className = 'rain-drop';
      el.style.left = `${x}px`;
      el.style.top = `-48px`;

      if (mode === 'vi_to_en') {
        el.innerHTML = `
          <div class="rain-drop-word">${escapeHtml(word.meaning)}</div>
          <div class="rain-drop-meaning">[${escapeHtml(word.pos)}] (${word.clean_word.length} chữ)</div>
        `;
      } else {
        el.innerHTML = `
          <div class="rain-drop-word">${escapeHtml(word.clean_word)}</div>
          <div class="rain-drop-meaning">${escapeHtml(word.meaning)}</div>
        `;
      }

      stageEl.appendChild(el);
      drops.push({
        id: nextDropId++,
        word,
        y: -48,
        speed,
        el,
      });
    }

    function updatePrefixHighlights(typed) {
      const q = typed.trim().toLowerCase();
      drops.forEach((d) => {
        const target = d.word.clean_word.toLowerCase();
        if (q && target.startsWith(q)) {
          d.el.classList.add('matched-prefix');
          if (mode === 'en_to_type') {
            const wordDiv = d.el.querySelector('.rain-drop-word');
            if (wordDiv) {
              const raw = d.word.clean_word;
              wordDiv.innerHTML = `<span class="typed-prefix">${escapeHtml(raw.slice(0, q.length))}</span>${escapeHtml(raw.slice(q.length))}`;
            }
          }
        } else {
          d.el.classList.remove('matched-prefix');
          if (mode === 'en_to_type') {
            const wordDiv = d.el.querySelector('.rain-drop-word');
            if (wordDiv) wordDiv.textContent = d.word.clean_word;
          }
        }
      });
    }

    function checkMatch(forceClear) {
      if (isPaused || isGameOver) return;
      const typed = inputEl.value.trim().toLowerCase();
      if (!typed) return;

      // Match lowest (closest to bottom) active drop with exact clean_word
      let bestIdx = -1;
      for (let i = 0; i < drops.length; i++) {
        if (drops[i].word.clean_word.toLowerCase() === typed) {
          if (bestIdx === -1 || drops[i].y > drops[bestIdx].y) {
            bestIdx = i;
          }
        }
      }

      if (bestIdx !== -1) {
        const hit = drops.splice(bestIdx, 1)[0];
        hit.el.remove();
        combo += 1;
        if (combo > maxCombo) maxCombo = combo;
        cleared += 1;
        const mult = getMultiplier(combo);
        score += 10 * mult;
        inputEl.value = '';
        updatePrefixHighlights('');
        updateHud();
        saveProgressSafe(hit.word.id, true);
        if (global.SpeechHelper) {
          global.SpeechHelper.speak(hit.word.clean_word, 1.0);
        }
      } else if (forceClear) {
        combo = 0;
        updateHud();
      }
    }

    function finishRain() {
      if (isGameOver) return;
      isGameOver = true;
      clearAllTimers();

      const totalAttempts = cleared + missed;
      const accuracy = totalAttempts > 0 ? Math.round((cleared / totalAttempts) * 100) : 0;
      const durationSec = Math.max(1, Math.round((performance.now() - startTimeMs) / 1000));

      saveScoreSafe({
        gameMode: 'arcade',
        subMode: 'word_rain',
        level: (state.ctx && state.ctx.level) || 'ALL',
        score,
        correctAnswers: cleared,
        totalQuestions: totalAttempts,
        accuracy,
        durationSec,
        resultMeta: { mode, maxCombo },
      });

      if (!state.mounted) return;
      const missedHtml = missedWords.length
        ? `<div class="arcade-review-list">
            ${missedWords
              .map(
                (w) => `
              <div class="arcade-review-item">
                <div>
                  <strong>${escapeHtml(w.clean_word)}</strong>
                  <span style="color:var(--text-secondary,#64748b);font-size:0.86rem;"> ${escapeHtml(w.ipa)} — ${escapeHtml(w.meaning)}</span>
                </div>
                <button type="button" class="arcade-btn arcade-btn-secondary rain-speak-btn" data-word="${escapeHtml(w.clean_word)}">🔊</button>
              </div>`
              )
              .join('')}
          </div>`
        : `<p style="color:var(--success,#16a34a);">Tuyệt vời! Bạn không bỏ lỡ từ nào.</p>`;

      state.container.innerHTML = `
        <div class="arcade-wrap">
          <div class="arcade-card">
            <h3>🌧️ Kết thúc Word Rain</h3>
            <div class="arcade-hud-group">
              <span class="arcade-badge">Điểm: ${score}</span>
              <span class="arcade-badge bonus">Đã gõ: ${cleared}</span>
              <span class="arcade-badge">Max Combo: ${maxCombo}</span>
              <span class="arcade-badge">Chính xác: ${accuracy}%</span>
            </div>
            <h4 style="margin:8px 0 4px;">Từ bị rơi (${missedWords.length}):</h4>
            ${missedHtml}
            <div class="arcade-hud-group" style="margin-top:8px;">
              <button type="button" class="arcade-btn arcade-btn-primary" id="rain-replay">Chơi lại</button>
              <button type="button" class="arcade-btn arcade-btn-secondary" id="rain-hub">Menu Arcade</button>
            </div>
          </div>
        </div>
      `;

      state.container.querySelectorAll('.rain-speak-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          global.SpeechHelper?.speak(btn.getAttribute('data-word'), 1.0);
        });
      });
      state.container.querySelector('#rain-replay')?.addEventListener('click', () => startWordRain(mode));
      state.container.querySelector('#rain-hub')?.addEventListener('click', renderHub);
    }

    function togglePause() {
      if (isGameOver) return;
      isPaused = !isPaused;
      if (pauseOverlay) pauseOverlay.style.display = isPaused ? 'flex' : 'none';
      if (pauseBtn) pauseBtn.textContent = isPaused ? 'Tiếp tục' : 'Tạm dừng';
      if (!isPaused) {
        lastFrameMs = performance.now();
        inputEl?.focus();
      }
    }

    function frame(now) {
      if (!state.mounted || isGameOver) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastFrameMs) / 1000));
      lastFrameMs = now;

      if (!isPaused) {
        const spawnInterval = Math.max(1.15, 2.5 - cleared * 0.035);
        spawnAccumulator += dt;
        if (spawnAccumulator >= spawnInterval && drops.length < 7) {
          spawnAccumulator = 0;
          spawnDrop();
        }

        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];
          d.y += d.speed * dt;
          d.el.style.top = `${d.y}px`;
          if (d.y >= dangerY) {
            d.el.remove();
            drops.splice(i, 1);
            lives -= 1;
            missed += 1;
            combo = 0;
            missedWords.push(d.word);
            saveProgressSafe(d.word.id, false);
            if (stageEl) {
              stageEl.classList.add('flash-miss');
              addTimeout(() => stageEl.classList.remove('flash-miss'), 250);
            }
            updateHud();
            if (lives <= 0) {
              finishRain();
              return;
            }
          }
        }
      }

      state.rafId = requestAnimationFrame(frame);
    }

    pauseBtn?.addEventListener('click', togglePause);
    resumeBtn?.addEventListener('click', togglePause);
    exitBtn?.addEventListener('click', renderHub);
    inputEl?.addEventListener('input', () => {
      updatePrefixHighlights(inputEl.value);
      checkMatch(false);
    });
    inputEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        checkMatch(true);
      }
    });
    submitBtn?.addEventListener('click', () => checkMatch(true));

    inputEl?.focus();
    lastFrameMs = performance.now();
    state.rafId = requestAnimationFrame(frame);
  }

  async function startSpellingBee() {
    clearAllTimers();
    if (!state.mounted) return;
    state.container.innerHTML = `<div class="arcade-card"><p>Đang tải từ vựng...</p></div>`;

    let words = [];
    try {
      words = await loadWordsForArcade();
    } catch (err) {
      if (!state.mounted) return;
      state.container.innerHTML = `
        <div class="arcade-card">
          <p>Không thể tải từ vựng: ${escapeHtml(err.message || 'Lỗi kết nối')}</p>
          <button type="button" class="arcade-btn arcade-btn-secondary" id="bee-back">Quay lại</button>
        </div>`;
      state.container.querySelector('#bee-back')?.addEventListener('click', renderHub);
      return;
    }

    if (!state.mounted) return;
    if (!words.length) {
      state.container.innerHTML = `
        <div class="arcade-card">
          <p>Không có từ vựng phù hợp.</p>
          <button type="button" class="arcade-btn arcade-btn-secondary" id="bee-back">Quay lại</button>
        </div>`;
      state.container.querySelector('#bee-back')?.addEventListener('click', renderHub);
      return;
    }

    let pool = shuffle(words);
    let idx = 0;
    let timeLeft = 60;
    let score = 0;
    let combo = 0;
    let maxCombo = 0;
    let correctCount = 0;
    let totalAttempted = 0;
    let wrongWords = [];
    let currentWord = null;
    let locked = false;
    let ended = false;
    const startMs = Date.now();

    state.container.innerHTML = `
      <div class="arcade-wrap">
        <div class="arcade-hud">
          <div class="arcade-hud-group">
            <span class="arcade-stat">⏱️ Thời gian: <strong id="bee-timer">60s</strong></span>
            <span class="arcade-stat">Điểm: <strong id="bee-score">0</strong></span>
            <span class="arcade-badge" id="bee-combo">Combo 0</span>
            <span class="arcade-badge bonus" id="bee-bonus" style="display:none;">+3s!</span>
          </div>
          <div class="arcade-hud-group">
            <button type="button" class="arcade-btn arcade-btn-secondary" id="bee-exit">Thoát</button>
          </div>
        </div>

        <div class="bee-prompt">
          <div class="arcade-hud-group">
            <button type="button" class="arcade-btn arcade-btn-primary" id="bee-replay">🔊 Nghe lại (Alt+R)</button>
            <button type="button" class="arcade-btn arcade-btn-secondary" id="bee-slow">🐢 Nghe chậm 0.65x (Alt+S)</button>
          </div>
          <div class="bee-meaning" id="bee-meaning"></div>
          <div class="bee-meta" id="bee-meta"></div>
          <div class="bee-feedback" id="bee-feedback"></div>
          <div class="arcade-input-row" style="width:100%;max-width:480px;">
            <input type="text" class="arcade-input" id="bee-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Gõ chính xác từ tiếng Anh..." />
            <button type="button" class="arcade-btn arcade-btn-primary" id="bee-submit">Gửi</button>
            <button type="button" class="arcade-btn arcade-btn-warning" id="bee-skip">Bỏ qua</button>
          </div>
        </div>
      </div>
    `;

    const timerEl = state.container.querySelector('#bee-timer');
    const scoreEl = state.container.querySelector('#bee-score');
    const comboEl = state.container.querySelector('#bee-combo');
    const bonusEl = state.container.querySelector('#bee-bonus');
    const meaningEl = state.container.querySelector('#bee-meaning');
    const metaEl = state.container.querySelector('#bee-meta');
    const feedbackEl = state.container.querySelector('#bee-feedback');
    const inputEl = state.container.querySelector('#bee-input');
    const submitBtn = state.container.querySelector('#bee-submit');
    const skipBtn = state.container.querySelector('#bee-skip');
    const replayBtn = state.container.querySelector('#bee-replay');
    const slowBtn = state.container.querySelector('#bee-slow');
    const exitBtn = state.container.querySelector('#bee-exit');

    function updateHud() {
      if (timerEl) timerEl.textContent = `${timeLeft}s`;
      if (scoreEl) scoreEl.textContent = String(score);
      if (comboEl) comboEl.textContent = `Combo ${combo}`;
    }

    function showNextWord() {
      if (ended || !state.mounted) return;
      if (idx >= pool.length) {
        pool = shuffle(words);
        idx = 0;
      }
      currentWord = pool[idx++];
      locked = false;
      if (meaningEl) meaningEl.textContent = currentWord.meaning;
      if (metaEl) {
        const note = currentWord.sense_note ? ` • (${currentWord.sense_note})` : '';
        metaEl.textContent = `[${currentWord.pos}]${note} • ${currentWord.clean_word.length} chữ cái`;
      }
      if (feedbackEl) {
        feedbackEl.textContent = '';
        feedbackEl.className = 'bee-feedback';
      }
      if (inputEl) {
        inputEl.value = '';
        inputEl.focus();
      }
      global.SpeechHelper?.speak(currentWord.clean_word, 1.0);
    }

    function finishBee() {
      if (ended) return;
      ended = true;
      clearAllTimers();

      const accuracy = totalAttempted > 0 ? Math.round((correctCount / totalAttempted) * 100) : 0;
      const durationSec = Math.max(1, Math.round((Date.now() - startMs) / 1000));

      saveScoreSafe({
        gameMode: 'arcade',
        subMode: 'spelling_bee',
        level: (state.ctx && state.ctx.level) || 'ALL',
        score,
        correctAnswers: correctCount,
        totalQuestions: totalAttempted,
        accuracy,
        durationSec,
        resultMeta: { maxCombo },
      });

      if (!state.mounted) return;
      const wrongHtml = wrongWords.length
        ? `<div class="arcade-review-list">
            ${wrongWords
              .map(
                (w) => `
              <div class="arcade-review-item">
                <div>
                  <strong>${escapeHtml(w.clean_word)}</strong>
                  <span style="color:var(--text-secondary,#64748b);font-size:0.86rem;"> ${escapeHtml(w.ipa)} — ${escapeHtml(w.meaning)}</span>
                </div>
                <button type="button" class="arcade-btn arcade-btn-secondary bee-speak-btn" data-word="${escapeHtml(w.clean_word)}">🔊</button>
              </div>`
              )
              .join('')}
          </div>`
        : `<p style="color:var(--success,#16a34a);">Xuất sắc! Không có từ sai.</p>`;

      state.container.innerHTML = `
        <div class="arcade-wrap">
          <div class="arcade-card">
            <h3>🐝 Kết thúc Spelling Bee</h3>
            <div class="arcade-hud-group">
              <span class="arcade-badge">Điểm: ${score}</span>
              <span class="arcade-badge bonus">Đúng: ${correctCount}/${totalAttempted}</span>
              <span class="arcade-badge">Max Combo: ${maxCombo}</span>
              <span class="arcade-badge">Chính xác: ${accuracy}%</span>
            </div>
            <h4 style="margin:8px 0 4px;">Từ cần ôn lại (${wrongWords.length}):</h4>
            ${wrongHtml}
            <div class="arcade-hud-group" style="margin-top:8px;">
              <button type="button" class="arcade-btn arcade-btn-primary" id="bee-again">Chơi lại</button>
              <button type="button" class="arcade-btn arcade-btn-secondary" id="bee-hub">Menu Arcade</button>
            </div>
          </div>
        </div>
      `;

      state.container.querySelectorAll('.bee-speak-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          global.SpeechHelper?.speak(btn.getAttribute('data-word'), 1.0);
        });
      });
      state.container.querySelector('#bee-again')?.addEventListener('click', startSpellingBee);
      state.container.querySelector('#bee-hub')?.addEventListener('click', renderHub);
    }

    function handleSubmit() {
      if (locked || ended || !currentWord) return;
      const answer = inputEl.value.trim().toLowerCase();
      if (!answer) return;

      totalAttempted += 1;
      const expected = currentWord.clean_word.trim().toLowerCase();
      if (answer === expected) {
        locked = true;
        correctCount += 1;
        combo += 1;
        if (combo > maxCombo) maxCombo = combo;
        const pts = 20 + Math.min(30, combo * 5);
        score += pts;
        saveProgressSafe(currentWord.id, true);

        let bonusMsg = '';
        if (combo > 0 && combo % 3 === 0) {
          timeLeft += 3;
          bonusMsg = ' (+3s Bonus!)';
          if (bonusEl) {
            bonusEl.style.display = 'inline-flex';
            addTimeout(() => {
              if (bonusEl) bonusEl.style.display = 'none';
            }, 1000);
          }
        }

        if (feedbackEl) {
          feedbackEl.textContent = `✅ Chính xác! +${pts} điểm${bonusMsg}`;
          feedbackEl.className = 'bee-feedback ok';
        }
        updateHud();
        addTimeout(showNextWord, 450);
      } else {
        combo = 0;
        updateHud();
        if (feedbackEl) {
          feedbackEl.textContent = '❌ Chưa đúng, thử lại hoặc bấm Bỏ qua!';
          feedbackEl.className = 'bee-feedback err';
        }
        inputEl.select();
      }
    }

    function handleSkip() {
      if (locked || ended || !currentWord) return;
      locked = true;
      totalAttempted += 1;
      combo = 0;
      wrongWords.push(currentWord);
      saveProgressSafe(currentWord.id, false);
      updateHud();
      if (feedbackEl) {
        feedbackEl.textContent = `Đáp án: ${currentWord.clean_word} ${currentWord.ipa}`;
        feedbackEl.className = 'bee-feedback err';
      }
      addTimeout(showNextWord, 1100);
    }

    replayBtn?.addEventListener('click', () => {
      if (currentWord) global.SpeechHelper?.speak(currentWord.clean_word, 1.0);
      inputEl?.focus();
    });
    slowBtn?.addEventListener('click', () => {
      if (currentWord) global.SpeechHelper?.speak(currentWord.clean_word, 0.65);
      inputEl?.focus();
    });
    submitBtn?.addEventListener('click', handleSubmit);
    skipBtn?.addEventListener('click', handleSkip);
    exitBtn?.addEventListener('click', renderHub);
    inputEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      }
    });

    addListener(document, 'keydown', (e) => {
      if (!state.mounted || ended) return;
      if (e.altKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        if (currentWord) global.SpeechHelper?.speak(currentWord.clean_word, 1.0);
      } else if (e.altKey && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        if (currentWord) global.SpeechHelper?.speak(currentWord.clean_word, 0.65);
      }
    });

    addInterval(() => {
      if (ended || !state.mounted) return;
      timeLeft -= 1;
      updateHud();
      if (timeLeft <= 0) {
        finishBee();
      }
    }, 1000);

    updateHud();
    showNextWord();
  }

  global.VocabModules.arcade = {
    mount(container, ctx) {
      injectStyles();
      clearAllTimers();
      state.mounted = true;
      state.container = container;
      state.ctx = ctx || { level: 'ALL' };
      renderHub();
    },
    unmount() {
      state.mounted = false;
      clearAllTimers();
      if (state.container) {
        state.container.innerHTML = '';
      }
      state.container = null;
      state.ctx = null;
    },
  };
})(window);
