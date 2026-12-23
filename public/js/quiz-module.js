/**
 * Quiz Module: Speed Quiz (Kahoot style) & 1v1 Arena (vs AI Bot)
 * Registers window.VocabModules.quiz
 */
(function (global) {
  'use strict';

  global.VocabModules = global.VocabModules || {};

  const BOT_TIERS = {
    tap_su: {
      id: 'tap_su',
      name: 'Tập Sự',
      icon: '🤖',
      accuracy: 0.55,
      minMs: 4500,
      maxMs: 9000,
      desc: 'Độ chính xác ~55% • Phản xạ 4.5s - 9s',
    },
    tinh_anh: {
      id: 'tinh_anh',
      name: 'Tinh Anh',
      icon: '🦾',
      accuracy: 0.75,
      minMs: 2500,
      maxMs: 6000,
      desc: 'Độ chính xác ~75% • Phản xạ 2.5s - 6s',
    },
    cao_thu: {
      id: 'cao_thu',
      name: 'Cao Thủ',
      icon: '👑',
      accuracy: 0.90,
      minMs: 1200,
      maxMs: 3500,
      desc: 'Độ chính xác ~90% • Phản xạ 1.2s - 3.5s',
    },
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeRegex(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function maskWordInExample(example, cleanWord) {
    if (!example || !cleanWord) return null;
    const escaped = escapeRegex(cleanWord.trim());
    const boundaryRe = new RegExp(`\\b${escaped}\\b`, 'gi');
    if (boundaryRe.test(example)) {
      return example.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), '______');
    }
    const plainRe = new RegExp(escaped, 'gi');
    if (plainRe.test(example)) {
      return example.replace(new RegExp(escaped, 'gi'), '______');
    }
    return null;
  }

  function injectStyles() {
    if (document.getElementById('quiz-module-styles')) return;
    const style = document.createElement('style');
    style.id = 'quiz-module-styles';
    style.textContent = `
      .quiz-wrap {
        max-width: 960px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .quiz-hub {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 16px;
      }
      .quiz-card {
        background: var(--bg-card, #ffffff);
        border: 1px solid var(--border-color, #e2e8f0);
        border-radius: 16px;
        padding: 20px;
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .quiz-card h3 { margin: 0; color: var(--text-primary, #0f172a); }
      .quiz-card p { margin: 0; color: var(--text-secondary, #475569); font-size: 0.94rem; line-height: 1.5; }
      .quiz-btn {
        border: none;
        border-radius: 10px;
        padding: 10px 16px;
        font-weight: 600;
        cursor: pointer;
        font-size: 0.95rem;
      }
      .quiz-btn-primary { background: var(--accent, #4f46e5); color: #ffffff; }
      .quiz-btn-secondary {
        background: var(--bg-muted, #f1f5f9);
        color: var(--text-primary, #0f172a);
        border: 1px solid var(--border-color, #cbd5e1);
      }
      .quiz-tier-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .quiz-tier-opt {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid var(--border-color, #e2e8f0);
        cursor: pointer;
      }
      .quiz-hud {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        background: var(--bg-card, #ffffff);
        border: 1px solid var(--border-color, #e2e8f0);
        border-radius: 14px;
        padding: 12px 16px;
      }
      .quiz-badge {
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
      .quiz-timer-track {
        width: 100%;
        height: 10px;
        border-radius: 999px;
        background: var(--bg-muted, #e2e8f0);
        overflow: hidden;
      }
      .quiz-timer-fill {
        height: 100%;
        width: 100%;
        background: linear-gradient(90deg, #22c55e, #eab308, #ef4444);
        transition: width 0.1s linear;
      }
      .quiz-question-box {
        background: var(--bg-card, #ffffff);
        border: 1px solid var(--border-color, #e2e8f0);
        border-radius: 16px;
        padding: 22px;
        text-align: center;
      }
      .quiz-q-type {
        font-size: 0.82rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--accent, #4f46e5);
        margin-bottom: 8px;
      }
      .quiz-q-text {
        font-size: 1.4rem;
        font-weight: 700;
        color: var(--text-primary, #0f172a);
      }
      .quiz-q-sub {
        margin-top: 6px;
        font-size: 0.92rem;
        color: var(--text-secondary, #64748b);
      }
      .kahoot-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
      }
      @media (max-width: 600px) {
        .kahoot-grid { grid-template-columns: 1fr; }
      }
      .kahoot-opt {
        border: 2px solid transparent;
        border-radius: 14px;
        padding: 16px;
        color: #ffffff;
        font-weight: 700;
        font-size: 1rem;
        cursor: pointer;
        text-align: left;
        display: flex;
        align-items: center;
        gap: 12px;
        transition: transform 0.1s ease, opacity 0.15s ease;
      }
      .kahoot-opt:hover:not(:disabled) { transform: translateY(-2px); }
      .kahoot-opt:disabled { cursor: default; }
      .kahoot-opt.c0 { background: #dc2626; }
      .kahoot-opt.c1 { background: #2563eb; }
      .kahoot-opt.c2 { background: #d97706; }
      .kahoot-opt.c3 { background: #16a34a; }
      .kahoot-opt.dimmed { opacity: 0.42; }
      .kahoot-opt.is-correct {
        opacity: 1 !important;
        box-shadow: 0 0 0 4px #22c55e;
        background: #15803d !important;
      }
      .kahoot-opt.is-wrong {
        opacity: 1 !important;
        box-shadow: 0 0 0 4px #ef4444;
      }
      .arena-split {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        gap: 12px;
        align-items: center;
        background: var(--bg-card, #ffffff);
        border: 1px solid var(--border-color, #e2e8f0);
        border-radius: 16px;
        padding: 14px 18px;
      }
      .arena-player {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .arena-player.right {
        text-align: right;
        align-items: flex-end;
      }
      .arena-bar-track {
        width: 100%;
        height: 8px;
        border-radius: 999px;
        background: var(--bg-muted, #e2e8f0);
        overflow: hidden;
      }
      .arena-bar-fill {
        height: 100%;
        transition: width 0.25s ease;
      }
      .arena-bar-fill.you { background: #2563eb; }
      .arena-bar-fill.bot { background: #dc2626; }
      .arena-delta {
        font-size: 0.85rem;
        font-weight: 700;
        color: var(--success, #16a34a);
        min-height: 18px;
      }
      .arena-leaderboard {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.9rem;
      }
      .arena-leaderboard th, .arena-leaderboard td {
        padding: 8px 10px;
        border-bottom: 1px solid var(--border-color, #e2e8f0);
        text-align: left;
      }
      .quiz-review-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-height: 220px;
        overflow-y: auto;
      }
      .quiz-review-item {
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
    selectedTier: 'tinh_anh',
    intervals: new Set(),
    timeouts: new Set(),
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

  function clearAllTimers() {
    state.intervals.forEach((id) => clearInterval(id));
    state.intervals.clear();
    state.timeouts.forEach((id) => clearTimeout(id));
    state.timeouts.clear();
    if (global.SpeechHelper && typeof global.SpeechHelper.stop === 'function') {
      global.SpeechHelper.stop();
    }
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
      // Ignore score save errors
    }
  }

  function buildQuestions(targetWords, distractorWords = targetWords, count = 10) {
    const targets = shuffle(targetWords).slice(0, Math.min(count, targetWords.length));
    const types = ['word_to_meaning', 'meaning_to_word', 'cloze', 'ipa_to_word'];
    const distractorPool = distractorWords && distractorWords.length >= 4 ? distractorWords : targetWords;

    return targets.map((word, idx) => {
      let qType = types[idx % types.length];
      let maskedExample = null;
      if (qType === 'cloze') {
        maskedExample = maskWordInExample(word.example, word.clean_word);
        if (!maskedExample) {
          qType = idx % 2 === 0 ? 'word_to_meaning' : 'ipa_to_word';
        }
      }

      const pickDistinctOptions = (getVal) => {
        const correctVal = getVal(word);
        const seen = new Set([correctVal.toLowerCase()]);
        const opts = [correctVal];
        const candidates = shuffle(distractorPool);
        for (const c of candidates) {
          if (opts.length >= 4) break;
          const val = getVal(c);
          const key = val.toLowerCase();
          if (val && !seen.has(key)) {
            seen.add(key);
            opts.push(val);
          }
        }
        return shuffle(opts);
      };

      if (qType === 'word_to_meaning') {
        return {
          word,
          typeLabel: 'Từ vựng → Nghĩa tiếng Việt',
          prompt: word.clean_word,
          sub: `[${word.pos}] ${word.ipa}`,
          correctAnswer: word.meaning,
          options: pickDistinctOptions((w) => w.meaning),
        };
      }

      if (qType === 'cloze') {
        return {
          word,
          typeLabel: 'Điền từ vào chỗ trống (Cloze)',
          prompt: maskedExample,
          sub: `Gợi ý nghĩa: ${word.meaning} [${word.pos}]`,
          correctAnswer: word.clean_word,
          options: pickDistinctOptions((w) => w.clean_word),
        };
      }

      if (qType === 'ipa_to_word') {
        return {
          word,
          typeLabel: 'IPA + Loại từ → Từ tiếng Anh',
          prompt: `${word.ipa}`,
          sub: `Loại từ: [${word.pos}]`,
          correctAnswer: word.clean_word,
          options: pickDistinctOptions((w) => w.clean_word),
        };
      }

      return {
        word,
        typeLabel: 'Nghĩa tiếng Việt → Từ tiếng Anh',
        prompt: word.meaning,
        sub: `Loại từ: [${word.pos}]`,
        correctAnswer: word.clean_word,
        options: pickDistinctOptions((w) => w.clean_word),
      };
    });
  }

  async function fetchQuestionSet() {
    const level = (state.ctx && state.ctx.level) || 'ALL';
    const topicId = (state.ctx && state.ctx.topicId && state.ctx.topicId !== 'ALL') ? state.ctx.topicId : undefined;
    const wordFilter = (state.ctx && state.ctx.wordFilter) || 'all';
    const statusParam = wordFilter !== 'all' ? wordFilter : undefined;

    const res = await global.API.getWords({ level, topicId, status: statusParam, random: true, limit: 80 });
    let targetWords = (res && res.words) || [];

    if (!topicId && wordFilter === 'all' && targetWords.length < 4 && level !== 'ALL') {
      const fallback = await global.API.getWords({ level: 'ALL', random: true, limit: 80 });
      targetWords = (fallback && fallback.words) || [];
    }

    if (targetWords.length === 0) return [];

    let distractorWords = targetWords;
    if (targetWords.length < 4) {
      const distRes = await global.API.getWords({ level, random: true, limit: 80 });
      distractorWords = (distRes && distRes.words) || [];
      if (distractorWords.length < 4) {
        const allDistRes = await global.API.getWords({ level: 'ALL', random: true, limit: 80 });
        distractorWords = (allDistRes && allDistRes.words) || [];
      }
      if (distractorWords.length < 4) return [];
    }

    return buildQuestions(targetWords, distractorWords, 10);
  }

  function renderHub() {
    clearAllTimers();
    if (!state.mounted || !state.container) return;

    const levelLabel = (state.ctx && state.ctx.level) || 'ALL';
    state.container.innerHTML = `
      <div class="quiz-wrap">
        <div class="quiz-hud">
          <div>
            <strong>🎯 Quiz &amp; Đấu trường 1v1</strong>
            <span class="quiz-badge" style="margin-left:8px;">Level: ${escapeHtml(levelLabel)}</span>
          </div>
        </div>
        <div class="quiz-hub">
          <div class="quiz-card">
            <h3>⚡ Quiz tốc độ (Kahoot style)</h3>
            <p>10 câu hỏi tổng hợp (Từ ↔ Nghĩa, Cloze điền vào chỗ trống, IPA + Loại từ → Từ). Giới hạn 15 giây mỗi câu — trả lời càng nhanh &amp; giữ streak càng cao điểm càng lớn!</p>
            <button type="button" class="quiz-btn quiz-btn-primary" id="start-speed-quiz" style="margin-top:auto;">Bắt đầu Speed Quiz</button>
          </div>

          <div class="quiz-card">
            <h3>⚔️ Đấu trường 1v1 (vs AI Bot)</h3>
            <p>Thi đấu trực tiếp 10 câu hỏi với AI Bot. Chọn cấp độ Bot và giành chiến thắng để ghi danh trên Bảng xếp hạng Đấu trường!</p>
            <div class="quiz-tier-list">
              ${Object.values(BOT_TIERS)
                .map(
                  (t) => `
                <label class="quiz-tier-opt">
                  <input type="radio" name="bot-tier" value="${t.id}" ${state.selectedTier === t.id ? 'checked' : ''} />
                  <div>
                    <strong>${t.icon} ${escapeHtml(t.name)}</strong>
                    <div style="font-size:0.84rem;color:var(--text-secondary,#64748b);">${escapeHtml(t.desc)}</div>
                  </div>
                </label>`
                )
                .join('')}
            </div>
            <button type="button" class="quiz-btn quiz-btn-primary" id="start-arena">Vào Đấu trường 1v1</button>
          </div>
        </div>
      </div>
    `;

    state.container.querySelectorAll('input[name="bot-tier"]').forEach((r) => {
      r.addEventListener('change', (e) => {
        state.selectedTier = e.target.value;
      });
    });
    state.container.querySelector('#start-speed-quiz')?.addEventListener('click', startSpeedQuiz);
    state.container.querySelector('#start-arena')?.addEventListener('click', () => startArena(state.selectedTier));
  }

  async function startSpeedQuiz() {
    clearAllTimers();
    if (!state.mounted) return;
    state.container.innerHTML = `<div class="quiz-card"><p>Đang chuẩn bị 10 câu hỏi...</p></div>`;

    let questions = [];
    try {
      questions = await fetchQuestionSet();
    } catch (err) {
      if (!state.mounted) return;
      state.container.innerHTML = `
        <div class="quiz-card">
          <p>Không thể tải câu hỏi: ${escapeHtml(err.message || 'Lỗi kết nối')}</p>
          <button type="button" class="quiz-btn quiz-btn-secondary" id="qz-back">Quay lại</button>
        </div>`;
      state.container.querySelector('#qz-back')?.addEventListener('click', renderHub);
      return;
    }

    if (!state.mounted || !questions.length) return;

    let qIdx = 0;
    let score = 0;
    let streak = 0;
    let bestStreak = 0;
    let correctCount = 0;
    let wrongWords = [];
    let roundLocked = false;
    let remainingMs = 15000;
    let roundInterval = null;
    const quizStartMs = Date.now();
    const shapes = ['▲', '◆', '●', '■'];

    function renderQuestion() {
      clearAllTimers();
      if (!state.mounted) return;
      if (qIdx >= questions.length) {
        finishSpeedQuiz();
        return;
      }

      const q = questions[qIdx];
      roundLocked = false;
      remainingMs = 15000;

      state.container.innerHTML = `
        <div class="quiz-wrap">
          <div class="quiz-hud">
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
              <span class="quiz-badge">Câu ${qIdx + 1}/${questions.length}</span>
              <span class="quiz-badge">Điểm: ${score}</span>
              <span class="quiz-badge">🔥 Streak: ${streak}</span>
            </div>
            <div style="display:flex;gap:10px;align-items:center;">
              <strong id="qz-time-text">15.0s</strong>
              <button type="button" class="quiz-btn quiz-btn-secondary" id="qz-exit">Thoát</button>
            </div>
          </div>

          <div class="quiz-timer-track"><div class="quiz-timer-fill" id="qz-timer-fill"></div></div>

          <div class="quiz-question-box">
            <div class="quiz-q-type">${escapeHtml(q.typeLabel)}</div>
            <div class="quiz-q-text">${escapeHtml(q.prompt)}</div>
            <div class="quiz-q-sub">${escapeHtml(q.sub)}</div>
            <div id="qz-feedback" style="margin-top:10px;font-weight:700;min-height:22px;"></div>
          </div>

          <div class="kahoot-grid">
            ${q.options
              .map(
                (opt, i) => `
              <button type="button" class="kahoot-opt c${i}" data-opt="${escapeHtml(opt)}">
                <span>${shapes[i]}</span>
                <span>${escapeHtml(opt)}</span>
              </button>`
              )
              .join('')}
          </div>
        </div>
      `;

      const timeTextEl = state.container.querySelector('#qz-time-text');
      const timerFillEl = state.container.querySelector('#qz-timer-fill');
      const feedbackEl = state.container.querySelector('#qz-feedback');
      const optBtns = Array.from(state.container.querySelectorAll('.kahoot-opt'));

      state.container.querySelector('#qz-exit')?.addEventListener('click', renderHub);

      function lockAndReveal(selectedOpt, timedOut) {
        if (roundLocked) return;
        roundLocked = true;
        if (roundInterval) {
          clearInterval(roundInterval);
          state.intervals.delete(roundInterval);
          roundInterval = null;
        }

        const isCorrect = !timedOut && selectedOpt === q.correctAnswer;
        optBtns.forEach((btn) => {
          btn.disabled = true;
          const val = btn.getAttribute('data-opt');
          if (val === q.correctAnswer) {
            btn.classList.add('is-correct');
          } else if (!timedOut && val === selectedOpt) {
            btn.classList.add('is-wrong');
          } else {
            btn.classList.add('dimmed');
          }
        });

        if (isCorrect) {
          correctCount += 1;
          streak += 1;
          if (streak > bestStreak) bestStreak = streak;
          const speedBonus = Math.round((remainingMs / 1000) * 10);
          const streakBonus = streak * 25;
          const gained = 100 + speedBonus + streakBonus;
          score += gained;
          saveProgressSafe(q.word.id, true);
          if (feedbackEl) {
            feedbackEl.style.color = 'var(--success, #16a34a)';
            feedbackEl.textContent = `✅ Chính xác! +${gained} điểm (Tốc độ +${speedBonus}, Streak +${streakBonus})`;
          }
        } else {
          streak = 0;
          wrongWords.push(q.word);
          saveProgressSafe(q.word.id, false);
          if (feedbackEl) {
            feedbackEl.style.color = 'var(--danger, #dc2626)';
            feedbackEl.textContent = timedOut
              ? `⏰ Hết giờ! Đáp án đúng: ${q.correctAnswer}`
              : `❌ Sai rồi! Đáp án đúng: ${q.correctAnswer}`;
          }
        }

        global.SpeechHelper?.speak(q.word.clean_word, 1.0);
        addTimeout(() => {
          qIdx += 1;
          renderQuestion();
        }, 1400);
      }

      optBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          lockAndReveal(btn.getAttribute('data-opt'), false);
        });
      });

      const startedAt = Date.now();
      roundInterval = addInterval(() => {
        if (!state.mounted || roundLocked) return;
        const elapsed = Date.now() - startedAt;
        remainingMs = Math.max(0, 15000 - elapsed);
        if (timeTextEl) timeTextEl.textContent = `${(remainingMs / 1000).toFixed(1)}s`;
        if (timerFillEl) timerFillEl.style.width = `${(remainingMs / 15000) * 100}%`;
        if (remainingMs <= 0) {
          lockAndReveal(null, true);
        }
      }, 100);
    }

    function finishSpeedQuiz() {
      clearAllTimers();
      const total = questions.length;
      const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;
      const durationSec = Math.max(1, Math.round((Date.now() - quizStartMs) / 1000));

      saveScoreSafe({
        gameMode: 'quiz',
        subMode: 'speed_quiz',
        level: (state.ctx && state.ctx.level) || 'ALL',
        score,
        correctAnswers: correctCount,
        totalQuestions: total,
        accuracy,
        durationSec,
        resultMeta: { bestStreak },
      });

      if (!state.mounted) return;
      const wrongHtml = wrongWords.length
        ? `<div class="quiz-review-list">
            ${wrongWords
              .map(
                (w) => `
              <div class="quiz-review-item">
                <div>
                  <strong>${escapeHtml(w.clean_word)}</strong>
                  <span style="color:var(--text-secondary,#64748b);font-size:0.86rem;"> ${escapeHtml(w.ipa)} — ${escapeHtml(w.meaning)}</span>
                </div>
                <button type="button" class="quiz-btn quiz-btn-secondary qz-speak" data-word="${escapeHtml(w.clean_word)}">🔊</button>
              </div>`
              )
              .join('')}
          </div>`
        : `<p style="color:var(--success,#16a34a);">Hoàn hảo! Bạn trả lời đúng 100%.</p>`;

      state.container.innerHTML = `
        <div class="quiz-wrap">
          <div class="quiz-card">
            <h3>⚡ Kết quả Quiz tốc độ</h3>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <span class="quiz-badge">Tổng điểm: ${score}</span>
              <span class="quiz-badge">Đúng: ${correctCount}/${total} (${accuracy}%)</span>
              <span class="quiz-badge">Best Streak: ${bestStreak}</span>
            </div>
            <h4 style="margin:8px 0 4px;">Từ cần ôn lại (${wrongWords.length}):</h4>
            ${wrongHtml}
            <div style="display:flex;gap:10px;margin-top:8px;">
              <button type="button" class="quiz-btn quiz-btn-primary" id="qz-replay">Chơi lại</button>
              <button type="button" class="quiz-btn quiz-btn-secondary" id="qz-hub">Menu Quiz</button>
            </div>
          </div>
        </div>
      `;

      state.container.querySelectorAll('.qz-speak').forEach((btn) => {
        btn.addEventListener('click', () => global.SpeechHelper?.speak(btn.getAttribute('data-word'), 1.0));
      });
      state.container.querySelector('#qz-replay')?.addEventListener('click', startSpeedQuiz);
      state.container.querySelector('#qz-hub')?.addEventListener('click', renderHub);
    }

    renderQuestion();
  }

  async function startArena(tierId) {
    clearAllTimers();
    if (!state.mounted) return;
    const bot = BOT_TIERS[tierId] || BOT_TIERS.tinh_anh;
    state.container.innerHTML = `<div class="quiz-card"><p>Đang ghép trận với ${bot.icon} ${escapeHtml(bot.name)}...</p></div>`;

    let questions = [];
    try {
      questions = await fetchQuestionSet();
    } catch (err) {
      if (!state.mounted) return;
      state.container.innerHTML = `
        <div class="quiz-card">
          <p>Không thể tải câu hỏi: ${escapeHtml(err.message || 'Lỗi kết nối')}</p>
          <button type="button" class="quiz-btn quiz-btn-secondary" id="ar-back">Quay lại</button>
        </div>`;
      state.container.querySelector('#ar-back')?.addEventListener('click', renderHub);
      return;
    }

    if (!state.mounted || !questions.length) return;

    let qIdx = 0;
    let playerScore = 0;
    let botScore = 0;
    let playerCorrect = 0;
    let botCorrect = 0;
    let wrongWords = [];
    const startMs = Date.now();
    const shapes = ['▲', '◆', '●', '■'];
    const maxTheoretical = questions.length * 250;

    function renderRound() {
      clearAllTimers();
      if (!state.mounted) return;
      if (qIdx >= questions.length) {
        finishArena();
        return;
      }

      const q = questions[qIdx];
      let remainingMs = 15000;
      let playerAnswered = false;
      let playerChoice = null;
      let playerGained = 0;
      let botAnswered = false;
      let botIsCorrect = false;
      let botGained = 0;
      let roundResolved = false;

      const playerPct = Math.min(100, Math.round((playerScore / maxTheoretical) * 100));
      const botPct = Math.min(100, Math.round((botScore / maxTheoretical) * 100));

      state.container.innerHTML = `
        <div class="quiz-wrap">
          <div class="quiz-hud">
            <div>
              <span class="quiz-badge">Trận 1v1 • Câu ${qIdx + 1}/${questions.length}</span>
            </div>
            <div style="display:flex;gap:10px;align-items:center;">
              <strong id="ar-time-text">15.0s</strong>
              <button type="button" class="quiz-btn quiz-btn-secondary" id="ar-exit">Thoát</button>
            </div>
          </div>

          <div class="arena-split">
            <div class="arena-player">
              <div><strong>🧑 Bạn</strong> • <strong id="ar-you-score">${playerScore}</strong></div>
              <div class="arena-bar-track"><div class="arena-bar-fill you" style="width:${playerPct}%"></div></div>
              <div class="arena-delta" id="ar-you-delta"></div>
            </div>
            <div style="font-weight:800;font-size:1.1rem;color:var(--text-secondary,#64748b);">VS</div>
            <div class="arena-player right">
              <div><strong id="ar-bot-score">${botScore}</strong> • <strong>${bot.icon} ${escapeHtml(bot.name)}</strong></div>
              <div class="arena-bar-track"><div class="arena-bar-fill bot" style="width:${botPct}%"></div></div>
              <div class="arena-delta" id="ar-bot-status" style="color:var(--warning,#d97706);">Đang suy nghĩ...</div>
            </div>
          </div>

          <div class="quiz-timer-track"><div class="quiz-timer-fill" id="ar-timer-fill"></div></div>

          <div class="quiz-question-box">
            <div class="quiz-q-type">${escapeHtml(q.typeLabel)}</div>
            <div class="quiz-q-text">${escapeHtml(q.prompt)}</div>
            <div class="quiz-q-sub">${escapeHtml(q.sub)}</div>
          </div>

          <div class="kahoot-grid">
            ${q.options
              .map(
                (opt, i) => `
              <button type="button" class="kahoot-opt c${i}" data-opt="${escapeHtml(opt)}">
                <span>${shapes[i]}</span>
                <span>${escapeHtml(opt)}</span>
              </button>`
              )
              .join('')}
          </div>
        </div>
      `;

      const timeTextEl = state.container.querySelector('#ar-time-text');
      const timerFillEl = state.container.querySelector('#ar-timer-fill');
      const youDeltaEl = state.container.querySelector('#ar-you-delta');
      const botStatusEl = state.container.querySelector('#ar-bot-status');
      const youScoreEl = state.container.querySelector('#ar-you-score');
      const botScoreEl = state.container.querySelector('#ar-bot-score');
      const optBtns = Array.from(state.container.querySelectorAll('.kahoot-opt'));

      state.container.querySelector('#ar-exit')?.addEventListener('click', renderHub);

      function resolveRound() {
        if (roundResolved) return;
        roundResolved = true;
        clearAllTimers();

        if (!playerAnswered) {
          wrongWords.push(q.word);
          saveProgressSafe(q.word.id, false);
          if (youDeltaEl) {
            youDeltaEl.style.color = 'var(--danger, #dc2626)';
            youDeltaEl.textContent = '⏰ +0 (Hết giờ)';
          }
        } else {
          if (youDeltaEl) {
            youDeltaEl.style.color = playerGained > 0 ? 'var(--success, #16a34a)' : 'var(--danger, #dc2626)';
            youDeltaEl.textContent = playerGained > 0 ? `+${playerGained}` : '+0';
          }
        }

        if (botIsCorrect) {
          botCorrect += 1;
          botScore += botGained;
        }
        if (botStatusEl) {
          botStatusEl.style.color = botIsCorrect ? 'var(--success, #16a34a)' : 'var(--danger, #dc2626)';
          botStatusEl.textContent = botIsCorrect ? `+${botGained}` : '+0';
        }
        if (youScoreEl) youScoreEl.textContent = String(playerScore);
        if (botScoreEl) botScoreEl.textContent = String(botScore);

        optBtns.forEach((btn) => {
          btn.disabled = true;
          const val = btn.getAttribute('data-opt');
          if (val === q.correctAnswer) {
            btn.classList.add('is-correct');
          } else if (playerAnswered && val === playerChoice) {
            btn.classList.add('is-wrong');
          } else {
            btn.classList.add('dimmed');
          }
        });

        global.SpeechHelper?.speak(q.word.clean_word, 1.0);
        addTimeout(() => {
          qIdx += 1;
          renderRound();
        }, 1500);
      }

      optBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (playerAnswered || roundResolved) return;
          playerAnswered = true;
          playerChoice = btn.getAttribute('data-opt');
          const ok = playerChoice === q.correctAnswer;
          if (ok) {
            playerCorrect += 1;
            playerGained = 100 + Math.round((remainingMs / 1000) * 10);
            playerScore += playerGained;
            saveProgressSafe(q.word.id, true);
          } else {
            wrongWords.push(q.word);
            saveProgressSafe(q.word.id, false);
          }
          optBtns.forEach((b) => {
            b.disabled = true;
            if (b !== btn) b.classList.add('dimmed');
          });
          if (youDeltaEl) {
            youDeltaEl.style.color = 'var(--accent, #4f46e5)';
            youDeltaEl.textContent = 'Đã chọn!';
          }
          if (botAnswered) resolveRound();
        });
      });

      const botDelayMs = bot.minMs + Math.random() * (bot.maxMs - bot.minMs);
      addTimeout(() => {
        if (roundResolved) return;
        botAnswered = true;
        botIsCorrect = Math.random() < bot.accuracy;
        if (botIsCorrect) {
          const botRemSec = Math.max(0, (15000 - botDelayMs) / 1000);
          botGained = 100 + Math.round(botRemSec * 10);
        } else {
          botGained = 0;
        }
        if (botStatusEl) {
          botStatusEl.style.color = 'var(--accent, #4f46e5)';
          botStatusEl.textContent = 'Đã chốt đáp án!';
        }
        if (playerAnswered) resolveRound();
      }, botDelayMs);

      const startedAt = Date.now();
      addInterval(() => {
        if (!state.mounted || roundResolved) return;
        const elapsed = Date.now() - startedAt;
        remainingMs = Math.max(0, 15000 - elapsed);
        if (timeTextEl) timeTextEl.textContent = `${(remainingMs / 1000).toFixed(1)}s`;
        if (timerFillEl) timerFillEl.style.width = `${(remainingMs / 15000) * 100}%`;
        if (remainingMs <= 0) {
          resolveRound();
        }
      }, 100);
    }

    async function finishArena() {
      clearAllTimers();
      const total = questions.length;
      const accuracy = total > 0 ? Math.round((playerCorrect / total) * 100) : 0;
      const durationSec = Math.max(1, Math.round((Date.now() - startMs) / 1000));
      let outcome = 'draw';
      let banner = '🤝 Hòa! Trận đấu cân tài cân sức!';
      if (playerScore > botScore) {
        outcome = 'win';
        banner = '🏆 Chiến thắng! Bạn đã đánh bại AI Bot!';
      } else if (playerScore < botScore) {
        outcome = 'loss';
        banner = '💀 Thất bại! Hãy thử phục thù nhé!';
      }

      await saveScoreSafe({
        gameMode: 'quiz',
        subMode: 'arena_1v1',
        level: (state.ctx && state.ctx.level) || 'ALL',
        score: playerScore,
        correctAnswers: playerCorrect,
        totalQuestions: total,
        accuracy,
        durationSec,
        resultMeta: {
          botTier: bot.id,
          botName: bot.name,
          botScore,
          botCorrect,
          outcome,
        },
      });

      let leaderboard = [];
      try {
        const stats = await global.API.getStats();
        leaderboard = (stats && stats.leaderboard) || [];
      } catch (_) {
        leaderboard = [];
      }

      if (!state.mounted) return;
      const lbRows = leaderboard.length
        ? leaderboard
            .map((row, idx) => {
              const meta = row.result_meta || {};
              const tierLabel = meta.botName || meta.botTier || 'Bot';
              const resLabel = meta.outcome === 'win' ? 'Thắng' : meta.outcome === 'loss' ? 'Thua' : 'Hòa';
              return `
                <tr>
                  <td>#${idx + 1}</td>
                  <td><strong>${row.score}</strong></td>
                  <td>${escapeHtml(row.level)}</td>
                  <td>${escapeHtml(tierLabel)}</td>
                  <td>${row.accuracy}%</td>
                  <td>${escapeHtml(resLabel)}</td>
                </tr>`;
            })
            .join('')
        : `<tr><td colspan="6">Chưa có dữ liệu bảng xếp hạng.</td></tr>`;

      const wrongHtml = wrongWords.length
        ? `<div class="quiz-review-list">
            ${wrongWords
              .map(
                (w) => `
              <div class="quiz-review-item">
                <div>
                  <strong>${escapeHtml(w.clean_word)}</strong>
                  <span style="color:var(--text-secondary,#64748b);font-size:0.86rem;"> ${escapeHtml(w.ipa)} — ${escapeHtml(w.meaning)}</span>
                </div>
                <button type="button" class="quiz-btn quiz-btn-secondary ar-speak" data-word="${escapeHtml(w.clean_word)}">🔊</button>
              </div>`
              )
              .join('')}
          </div>`
        : `<p style="color:var(--success,#16a34a);">Không có từ sai nào!</p>`;

      state.container.innerHTML = `
        <div class="quiz-wrap">
          <div class="quiz-card">
            <h3>${banner}</h3>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <span class="quiz-badge">Bạn: ${playerScore} (${playerCorrect}/${total})</span>
              <span class="quiz-badge">${bot.icon} ${escapeHtml(bot.name)}: ${botScore} (${botCorrect}/${total})</span>
              <span class="quiz-badge">Chính xác: ${accuracy}%</span>
            </div>

            <h4 style="margin:10px 0 4px;">🏆 Bảng xếp hạng Đấu trường 1v1</h4>
            <div style="overflow-x:auto;">
              <table class="arena-leaderboard">
                <thead>
                  <tr><th>Hạng</th><th>Điểm</th><th>Level</th><th>Bot</th><th>Chính xác</th><th>Kết quả</th></tr>
                </thead>
                <tbody>${lbRows}</tbody>
              </table>
            </div>

            <h4 style="margin:10px 0 4px;">Từ cần ôn lại (${wrongWords.length}):</h4>
            ${wrongHtml}

            <div style="display:flex;gap:10px;margin-top:8px;">
              <button type="button" class="quiz-btn quiz-btn-primary" id="ar-rematch">Tái đấu</button>
              <button type="button" class="quiz-btn quiz-btn-secondary" id="ar-hub">Menu Quiz</button>
            </div>
          </div>
        </div>
      `;

      state.container.querySelectorAll('.ar-speak').forEach((btn) => {
        btn.addEventListener('click', () => global.SpeechHelper?.speak(btn.getAttribute('data-word'), 1.0));
      });
      state.container.querySelector('#ar-rematch')?.addEventListener('click', () => startArena(tierId));
      state.container.querySelector('#ar-hub')?.addEventListener('click', renderHub);
    }

    renderRound();
  }

  global.VocabModules.quiz = {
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
