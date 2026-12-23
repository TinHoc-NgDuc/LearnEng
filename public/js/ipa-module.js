(function () {
  'use strict';

  window.VocabModules = window.VocabModules || {};

  const STYLE_ID = 'ipa-module-styles';
  const SESSION_SIZE = 10;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ipa-mod-wrap { max-width: 760px; margin: 0 auto; padding: 12px 0; }
      .ipa-mod-header { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; margin-bottom: 18px; }
      .ipa-mod-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
      .ipa-mod-tab {
        padding: 8px 16px; border-radius: 999px; border: 1px solid var(--border-color, #cbd5e1);
        background: var(--bg-card, #fff); color: var(--text-primary, #1e293b);
        cursor: pointer; font-weight: 600; font-size: 0.9rem; transition: all 0.15s;
      }
      .ipa-mod-tab.active {
        background: var(--primary, #6366f1); color: #fff; border-color: var(--primary, #6366f1);
      }
      .ipa-mod-progress { font-size: 0.9rem; font-weight: 600; color: var(--text-secondary, #64748b); }
      .ipa-mod-bar { height: 6px; background: var(--border-color, #e2e8f0); border-radius: 999px; overflow: hidden; margin-bottom: 20px; }
      .ipa-mod-bar-fill { height: 100%; background: var(--primary, #6366f1); transition: width 0.25s ease; }
      .ipa-mod-card {
        background: var(--bg-card, #fff); border: 1px solid var(--border-color, #e2e8f0);
        border-radius: 16px; padding: 24px; box-shadow: 0 4px 16px rgba(0,0,0,0.06);
      }
      .ipa-mod-prompt { text-align: center; margin-bottom: 22px; }
      .ipa-mod-label { font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-secondary, #64748b); margin-bottom: 8px; }
      .ipa-mod-main-text { font-size: 2rem; font-weight: 800; color: var(--text-primary, #0f172a); margin: 4px 0; }
      .ipa-mod-sub-text { font-size: 0.95rem; color: var(--text-secondary, #64748b); }
      .ipa-mod-audio-row { display: flex; justify-content: center; gap: 10px; margin-top: 14px; flex-wrap: wrap; }
      .ipa-mod-btn {
        padding: 9px 16px; border-radius: 10px; border: 1px solid var(--border-color, #cbd5e1);
        background: var(--bg-secondary, #f8fafc); color: var(--text-primary, #1e293b);
        cursor: pointer; font-weight: 600; font-size: 0.9rem; transition: all 0.15s;
      }
      .ipa-mod-btn:hover { border-color: var(--primary, #6366f1); }
      .ipa-mod-btn-primary {
        background: var(--primary, #6366f1); color: #fff; border-color: var(--primary, #6366f1);
      }
      .ipa-mod-btn-primary:hover { opacity: 0.92; }
      .ipa-mod-options { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
      @media (max-width: 560px) { .ipa-mod-options { grid-template-columns: 1fr; } }
      .ipa-mod-opt {
        padding: 16px 14px; border-radius: 12px; border: 2px solid var(--border-color, #e2e8f0);
        background: var(--bg-card, #fff); color: var(--text-primary, #1e293b);
        font-size: 1.15rem; font-weight: 700; cursor: pointer; text-align: center; transition: all 0.15s;
      }
      .ipa-mod-opt:hover:not(:disabled) { border-color: var(--primary, #6366f1); transform: translateY(-1px); }
      .ipa-mod-opt:disabled { cursor: default; }
      .ipa-mod-opt.correct { background: rgba(16, 185, 129, 0.15); border-color: #10b981; color: #059669; }
      .ipa-mod-opt.wrong { background: rgba(239, 68, 68, 0.15); border-color: #ef4444; color: #dc2626; }
      .ipa-mod-feedback {
        margin-top: 20px; padding: 16px; border-radius: 12px;
        background: var(--bg-secondary, #f8fafc); border: 1px solid var(--border-color, #e2e8f0);
      }
      .ipa-mod-feedback-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 8px; }
      .ipa-mod-word-title { font-size: 1.25rem; font-weight: 800; color: var(--text-primary, #0f172a); }
      .ipa-mod-badge {
        display: inline-block; padding: 2px 8px; border-radius: 6px; font-size: 0.78rem; font-weight: 700;
        background: rgba(99, 102, 241, 0.12); color: var(--primary, #6366f1);
      }
      .ipa-mod-meaning { font-size: 1rem; font-weight: 600; color: var(--text-primary, #1e293b); margin: 6px 0; }
      .ipa-mod-example { font-size: 0.92rem; font-style: italic; color: var(--text-secondary, #475569); margin: 4px 0 12px; }
      .ipa-mod-next-row { display: flex; justify-content: flex-end; }
      .ipa-mod-summary-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 18px 0; text-align: center; }
      .ipa-mod-stat { padding: 14px; border-radius: 12px; background: var(--bg-secondary, #f8fafc); border: 1px solid var(--border-color, #e2e8f0); }
      .ipa-mod-stat-val { font-size: 1.6rem; font-weight: 800; color: var(--primary, #6366f1); }
      .ipa-mod-stat-lbl { font-size: 0.82rem; color: var(--text-secondary, #64748b); }
      .ipa-mod-review-list { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }
      .ipa-mod-review-item {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        padding: 12px 14px; border-radius: 10px; background: var(--bg-secondary, #f8fafc);
        border: 1px solid var(--border-color, #e2e8f0);
      }
      .ipa-mod-empty { text-align: center; padding: 36px 16px; color: var(--text-secondary, #64748b); }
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

  function speak(text, rate) {
    if (window.SpeechHelper && typeof window.SpeechHelper.speak === 'function') {
      window.SpeechHelper.speak(text, rate || 1.0);
    }
  }

  const SUB_MODES = [
    { id: 'word_to_ipa', label: 'Từ → IPA' },
    { id: 'ipa_to_word', label: 'IPA → Từ' },
    { id: 'listen_to_ipa', label: 'Nghe → IPA' }
  ];

  let state = {
    container: null,
    ctx: null,
    subMode: 'word_to_ipa',
    pool: [],
    questions: [],
    qIndex: 0,
    answered: false,
    selectedIdx: -1,
    correctCount: 0,
    wrongWords: [],
    startTime: 0,
    finished: false,
    loading: false,
    mounted: false,
    timers: []
  };

  function clearTimers() {
    state.timers.forEach(id => clearTimeout(id));
    state.timers = [];
  }

  function buildQuestions(targetPool, distractorPool, subMode) {
    const validTargets = targetPool.filter(w => w && w.clean_word && w.ipa && w.ipa.trim() !== '');
    const validDistractors = distractorPool.filter(w => w && w.clean_word && w.ipa && w.ipa.trim() !== '');
    if (validTargets.length === 0 || validDistractors.length < 4) return [];

    const shuffledTargets = shuffle(validTargets);
    const questions = [];
    const usedWordIds = new Set();

    for (const target of shuffledTargets) {
      if (questions.length >= SESSION_SIZE) break;
      if (usedWordIds.has(target.id)) continue;

      const isWordOpt = subMode === 'ipa_to_word';
      const targetKey = isWordOpt
        ? target.clean_word.trim().toLowerCase()
        : target.ipa.trim();

      const seenKeys = new Set([targetKey]);
      const distractors = [];

      for (const cand of shuffle(validDistractors)) {
        if (distractors.length >= 3) break;
        const candKey = isWordOpt
          ? cand.clean_word.trim().toLowerCase()
          : cand.ipa.trim();
        if (!seenKeys.has(candKey)) {
          seenKeys.add(candKey);
          distractors.push(cand);
        }
      }

      if (distractors.length < 3) continue;

      usedWordIds.add(target.id);
      const options = shuffle([target, ...distractors]).map(opt => ({
        word: opt,
        label: isWordOpt ? opt.clean_word : opt.ipa,
        isCorrect: opt.id === target.id
      }));

      questions.push({ target, options });
    }

    return questions;
  }

  async function loadAndStart() {
    if (!state.mounted) return;
    state.loading = true;
    state.finished = false;
    state.qIndex = 0;
    state.answered = false;
    state.selectedIdx = -1;
    state.correctCount = 0;
    state.wrongWords = [];
    render();

    try {
      const level = (state.ctx && state.ctx.level) || 'ALL';
      const topicId = (state.ctx && state.ctx.topicId && state.ctx.topicId !== 'ALL') ? state.ctx.topicId : undefined;
      const wordFilter = (state.ctx && state.ctx.wordFilter) || 'all';
      const statusParam = wordFilter !== 'all' ? wordFilter : undefined;

      let res = await window.API.getWords({ level, topicId, status: statusParam, random: true, limit: 250 });
      let targetWords = Array.isArray(res) ? res : (res && res.words) || [];
      if (!topicId && wordFilter === 'all' && targetWords.length < 10 && level !== 'ALL') {
        const fallback = await window.API.getWords({ level: 'ALL', random: true, limit: 250 });
        targetWords = Array.isArray(fallback) ? fallback : (fallback && fallback.words) || [];
      }

      let distractorWords = targetWords;
      const validTargetCount = targetWords.filter(w => w && w.clean_word && w.ipa && w.ipa.trim() !== '').length;
      if (validTargetCount > 0 && validTargetCount < 4) {
        const distRes = await window.API.getWords({ level, random: true, limit: 250 });
        distractorWords = Array.isArray(distRes) ? distRes : (distRes && distRes.words) || [];
        if (distractorWords.length < 4) {
          const allDistRes = await window.API.getWords({ level: 'ALL', random: true, limit: 250 });
          distractorWords = Array.isArray(allDistRes) ? allDistRes : (allDistRes && allDistRes.words) || [];
        }
      }

      if (!state.mounted) return;
      state.pool = targetWords;
      state.questions = buildQuestions(targetWords, distractorWords, state.subMode);
      state.startTime = Date.now();
    } catch (err) {
      state.questions = [];
    } finally {
      state.loading = false;
      if (state.mounted) {
        render();
        if (state.subMode === 'listen_to_ipa' && state.questions.length > 0) {
          const tid = setTimeout(() => {
            if (state.mounted && !state.answered && !state.finished) {
              speak(state.questions[state.qIndex].target.clean_word, 1.0);
            }
          }, 150);
          state.timers.push(tid);
        }
      }
    }
  }

  function handleSelectOption(idx) {
    if (state.answered || state.finished) return;
    const q = state.questions[state.qIndex];
    if (!q) return;

    state.answered = true;
    state.selectedIdx = idx;
    const chosen = q.options[idx];
    const isCorrect = Boolean(chosen && chosen.isCorrect);

    if (isCorrect) {
      state.correctCount++;
    } else {
      state.wrongWords.push(q.target);
    }

    speak(q.target.clean_word, 1.0);

    if (window.API && typeof window.API.saveProgress === 'function') {
      Promise.resolve(
        window.API.saveProgress({ wordId: q.target.id, isCorrect })
      ).then(() => {
        if (state.ctx && typeof state.ctx.onProgressUpdated === 'function') {
          state.ctx.onProgressUpdated();
        }
      }).catch(() => {});
    }

    render();
  }

  function handleNext() {
    if (state.qIndex + 1 >= state.questions.length) {
      finishSession();
    } else {
      state.qIndex++;
      state.answered = false;
      state.selectedIdx = -1;
      render();
      if (state.subMode === 'listen_to_ipa') {
        const tid = setTimeout(() => {
          if (state.mounted && !state.answered && !state.finished) {
            speak(state.questions[state.qIndex].target.clean_word, 1.0);
          }
        }, 150);
        state.timers.push(tid);
      }
    }
  }

  function finishSession() {
    state.finished = true;
    const total = state.questions.length || 1;
    const accuracy = Math.round((state.correctCount / total) * 100);
    const durationSec = Math.max(1, Math.round((Date.now() - state.startTime) / 1000));
    const score = state.correctCount * 10;

    if (window.API && typeof window.API.saveScore === 'function') {
      Promise.resolve(
        window.API.saveScore({
          gameMode: 'ipa',
          subMode: state.subMode,
          level: (state.ctx && state.ctx.level) || 'ALL',
          score,
          correctAnswers: state.correctCount,
          totalQuestions: total,
          accuracy,
          durationSec,
          resultMeta: { wrongWordIds: state.wrongWords.map(w => w.id) }
        })
      ).then(() => {
        if (state.ctx && typeof state.ctx.onProgressUpdated === 'function') {
          state.ctx.onProgressUpdated();
        }
      }).catch(() => {});
    }

    render();
  }

  function render() {
    if (!state.container) return;

    const tabsHtml = SUB_MODES.map(m => `
      <button class="ipa-mod-tab ${state.subMode === m.id ? 'active' : ''}" data-submode="${m.id}">
        ${escapeHtml(m.label)}
      </button>
    `).join('');

    if (state.loading) {
      state.container.innerHTML = `
        <div class="ipa-mod-wrap">
          <div class="ipa-mod-header"><div class="ipa-mod-tabs">${tabsHtml}</div></div>
          <div class="ipa-mod-card"><div class="ipa-mod-empty">Đang tải bộ câu hỏi IPA...</div></div>
        </div>
      `;
      bindTabEvents();
      return;
    }

    if (state.questions.length === 0) {
      const wordFilter = (state.ctx && state.ctx.wordFilter) || 'all';
      const filterLabel = wordFilter === 'weak' ? 'Cần ôn' : wordFilter === 'unmastered' ? 'Chưa thuộc' : '';
      const emptyMsg = wordFilter !== 'all'
        ? `Không có từ nào thuộc nhóm "${filterLabel}" ở cấp độ này để luyện IPA.`
        : 'Không đủ từ vựng có phiên âm IPA để tạo bài luyện tập.';
      state.container.innerHTML = `
        <div class="ipa-mod-wrap">
          <div class="ipa-mod-header"><div class="ipa-mod-tabs">${tabsHtml}</div></div>
          <div class="ipa-mod-card">
            <div class="ipa-mod-empty">
              <div>${emptyMsg}</div>
              ${wordFilter !== 'all' ? '<button class="ipa-mod-btn ipa-mod-btn-primary" id="ipa-reset-filter" style="margin-top:14px;">Chuyển về Tất cả</button>' : ''}
            </div>
          </div>
        </div>
      `;
      bindTabEvents();
      const resetBtn = document.getElementById('ipa-reset-filter');
      if (resetBtn) resetBtn.addEventListener('click', () => state.ctx?.resetWordFilter?.());
      return;
    }

    if (state.finished) {
      const total = state.questions.length;
      const accuracy = Math.round((state.correctCount / total) * 100);
      const wrongHtml = state.wrongWords.length === 0
        ? `<div class="ipa-mod-empty" style="padding:18px;">🎉 Xuất sắc! Bạn không sai từ nào trong phiên này.</div>`
        : `<div class="ipa-mod-review-list">
            ${state.wrongWords.map(w => `
              <div class="ipa-mod-review-item">
                <div>
                  <div><strong>${escapeHtml(w.clean_word)}</strong> <span style="color:var(--primary,#6366f1);">${escapeHtml(w.ipa)}</span> <span class="ipa-mod-badge">${escapeHtml(w.pos)}</span></div>
                  <div style="font-size:0.9rem;color:var(--text-secondary,#64748b);margin-top:2px;">${escapeHtml(w.meaning)}</div>
                </div>
                <button class="ipa-mod-btn ipa-review-speak" data-word="${escapeHtml(w.clean_word)}">🔊 Nghe</button>
              </div>
            `).join('')}
          </div>`;

      state.container.innerHTML = `
        <div class="ipa-mod-wrap">
          <div class="ipa-mod-header"><div class="ipa-mod-tabs">${tabsHtml}</div></div>
          <div class="ipa-mod-card">
            <h2 style="margin:0 0 6px;text-align:center;">Kết quả luyện IPA</h2>
            <div class="ipa-mod-summary-stats">
              <div class="ipa-mod-stat">
                <div class="ipa-mod-stat-val">${state.correctCount}/${total}</div>
                <div class="ipa-mod-stat-lbl">Số câu đúng</div>
              </div>
              <div class="ipa-mod-stat">
                <div class="ipa-mod-stat-val">${accuracy}%</div>
                <div class="ipa-mod-stat-lbl">Độ chính xác</div>
              </div>
              <div class="ipa-mod-stat">
                <div class="ipa-mod-stat-val">${state.correctCount * 10}</div>
                <div class="ipa-mod-stat-lbl">Điểm số</div>
              </div>
            </div>
            <h3 style="margin:14px 0 6px;font-size:1rem;">Từ cần ôn lại (${state.wrongWords.length})</h3>
            ${wrongHtml}
            <div style="text-align:center;margin-top:20px;">
              <button class="ipa-mod-btn ipa-mod-btn-primary" id="ipa-restart-btn">Chơi lại phiên mới</button>
            </div>
          </div>
        </div>
      `;
      bindTabEvents();
      state.container.querySelectorAll('.ipa-review-speak').forEach(btn => {
        btn.addEventListener('click', () => speak(btn.dataset.word, 1.0));
      });
      const restartBtn = document.getElementById('ipa-restart-btn');
      if (restartBtn) restartBtn.addEventListener('click', loadAndStart);
      return;
    }

    const q = state.questions[state.qIndex];
    const w = q.target;
    const pct = Math.round(((state.qIndex + (state.answered ? 1 : 0)) / state.questions.length) * 100);

    let promptHtml = '';
    if (state.subMode === 'word_to_ipa') {
      promptHtml = `
        <div class="ipa-mod-label">Chọn phiên âm IPA đúng cho từ:</div>
        <div class="ipa-mod-main-text">${escapeHtml(w.clean_word)}</div>
        <div class="ipa-mod-sub-text">${escapeHtml(w.pos)}${w.sense_note ? ' • ' + escapeHtml(w.sense_note) : ''}</div>
        <div class="ipa-mod-audio-row">
          <button class="ipa-mod-btn" id="ipa-speak-normal">🔊 Nghe (1.0x)</button>
          <button class="ipa-mod-btn" id="ipa-speak-slow">🐢 Chậm (0.65x)</button>
        </div>
      `;
    } else if (state.subMode === 'ipa_to_word') {
      promptHtml = `
        <div class="ipa-mod-label">Phiên âm IPA này là của từ nào?</div>
        <div class="ipa-mod-main-text" style="font-family: 'Segoe UI', Arial, sans-serif;">${escapeHtml(w.ipa)}</div>
        <div class="ipa-mod-sub-text">Từ loại: ${escapeHtml(w.pos)}</div>
      `;
    } else {
      promptHtml = `
        <div class="ipa-mod-label">Nghe phát âm và chọn phiên âm IPA đúng:</div>
        <div class="ipa-mod-main-text">${state.answered ? escapeHtml(w.clean_word) : '🎧 ••••••'}</div>
        <div class="ipa-mod-sub-text">${state.answered ? escapeHtml(w.pos) : 'Từ được ẩn cho đến khi bạn trả lời'}</div>
        <div class="ipa-mod-audio-row">
          <button class="ipa-mod-btn ipa-mod-btn-primary" id="ipa-speak-normal">🔊 Nghe chuẩn (1.0x)</button>
          <button class="ipa-mod-btn" id="ipa-speak-slow">🐢 Nghe chậm (0.65x)</button>
        </div>
      `;
    }

    const optionsHtml = q.options.map((opt, idx) => {
      let cls = 'ipa-mod-opt';
      if (state.answered) {
        if (opt.isCorrect) cls += ' correct';
        else if (idx === state.selectedIdx) cls += ' wrong';
      }
      return `
        <button class="${cls}" data-idx="${idx}" ${state.answered ? 'disabled' : ''}>
          ${escapeHtml(opt.label)}
        </button>
      `;
    }).join('');

    const feedbackHtml = state.answered ? `
      <div class="ipa-mod-feedback">
        <div class="ipa-mod-feedback-head">
          <div>
            <span class="ipa-mod-word-title">${escapeHtml(w.clean_word)}</span>
            <span style="margin:0 8px;color:var(--primary,#6366f1);font-weight:700;">${escapeHtml(w.ipa)}</span>
            <span class="ipa-mod-badge">${escapeHtml(w.pos)}</span>
            ${w.sense_note ? `<span class="ipa-mod-badge" style="margin-left:4px;">${escapeHtml(w.sense_note)}</span>` : ''}
          </div>
          <button class="ipa-mod-btn" id="ipa-card-speak">🔊 Phát âm</button>
        </div>
        <div class="ipa-mod-meaning">${escapeHtml(w.meaning)}</div>
        <div class="ipa-mod-example">"${escapeHtml(w.example)}"</div>
        <div class="ipa-mod-next-row">
          <button class="ipa-mod-btn ipa-mod-btn-primary" id="ipa-next-btn">
            ${state.qIndex + 1 >= state.questions.length ? 'Xem kết quả →' : 'Câu tiếp theo →'}
          </button>
        </div>
      </div>
    ` : '';

    state.container.innerHTML = `
      <div class="ipa-mod-wrap">
        <div class="ipa-mod-header">
          <div class="ipa-mod-tabs">${tabsHtml}</div>
          <div class="ipa-mod-progress">Câu ${state.qIndex + 1} / ${state.questions.length} • Đúng: ${state.correctCount}</div>
        </div>
        <div class="ipa-mod-bar"><div class="ipa-mod-bar-fill" style="width:${pct}%"></div></div>
        <div class="ipa-mod-card">
          <div class="ipa-mod-prompt">${promptHtml}</div>
          <div class="ipa-mod-options">${optionsHtml}</div>
          ${feedbackHtml}
        </div>
      </div>
    `;

    bindTabEvents();

    const speakNormal = document.getElementById('ipa-speak-normal');
    if (speakNormal) speakNormal.addEventListener('click', () => speak(w.clean_word, 1.0));
    const speakSlow = document.getElementById('ipa-speak-slow');
    if (speakSlow) speakSlow.addEventListener('click', () => speak(w.clean_word, 0.65));
    const cardSpeak = document.getElementById('ipa-card-speak');
    if (cardSpeak) cardSpeak.addEventListener('click', () => speak(w.clean_word, 1.0));

    state.container.querySelectorAll('.ipa-mod-opt').forEach(btn => {
      btn.addEventListener('click', () => handleSelectOption(Number(btn.dataset.idx)));
    });

    const nextBtn = document.getElementById('ipa-next-btn');
    if (nextBtn) nextBtn.addEventListener('click', handleNext);
  }

  function bindTabEvents() {
    if (!state.container) return;
    state.container.querySelectorAll('.ipa-mod-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.submode;
        if (nextMode && nextMode !== state.subMode) {
          clearTimers();
          if (window.SpeechHelper) window.SpeechHelper.stop();
          state.subMode = nextMode;
          loadAndStart();
        }
      });
    });
  }

  window.VocabModules.ipa = {
    mount(container, ctx) {
      injectStyles();
      clearTimers();
      state.container = container;
      state.ctx = ctx || { level: 'ALL' };
      state.mounted = true;
      loadAndStart();
    },
    unmount() {
      state.mounted = false;
      clearTimers();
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
