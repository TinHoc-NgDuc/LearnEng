/**
 * Grammar Studio Module — VocabMaster A1–B2
 * Registers window.VocabModules.grammar
 * Clean, distraction-free, zero-overlap grammar reader with progress tracking,
 * audio examples, instant quick-checks, and a term glossary.
 */
(function (global) {
  'use strict';

  global.VocabModules = global.VocabModules || {};

  const STYLE_ID = 'grammar-module-styles';
  const DONE_KEY = 'vocab_grammar_done_ids';
  const LAST_KEY = 'vocab_grammar_last_id';

  let state = {
    container: null,
    ctx: null,
    activeLessonId: null,
    doneIds: new Set(),
    search: '',
    showGlossary: false,
    quizAnswers: {},
    mounted: false,
  };

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .gr-shell {
        display: grid;
        grid-template-columns: 310px minmax(0, 1fr);
        gap: 20px;
        align-items: start;
        max-width: 1220px;
        margin: 0 auto;
        padding: 4px 0 36px;
      }
      @media (max-width: 900px) {
        .gr-shell { grid-template-columns: 1fr; }
      }

      /* Sidebar */
      .gr-sidebar {
        background: var(--surface, #fff);
        border: 1px solid var(--border, #dce3f0);
        border-radius: var(--radius-lg, 16px);
        padding: 16px;
        box-shadow: var(--shadow-sm);
        position: sticky;
        top: 126px;
        max-height: calc(100vh - 146px);
        overflow-y: auto;
      }
      @media (max-width: 900px) {
        .gr-sidebar { position: static; max-height: 360px; }
      }
      .gr-side-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
      .gr-side-title { font-size: 1rem; font-weight: 800; color: var(--text); margin: 0; }
      .gr-glossary-btn {
        border: 1px solid var(--border); background: var(--surface-2); color: var(--text);
        padding: 5px 10px; border-radius: 999px; font-size: 0.78rem; font-weight: 700; cursor: pointer;
        transition: all 0.15s;
      }
      .gr-glossary-btn:hover, .gr-glossary-btn.active {
        background: var(--primary); color: #fff; border-color: var(--primary);
      }

      .gr-progress-box { margin-bottom: 12px; }
      .gr-progress-meta {
        display: flex; justify-content: space-between; font-size: 0.78rem;
        color: var(--text-muted); font-weight: 600; margin-bottom: 6px;
      }
      .gr-progress-track {
        height: 7px; border-radius: 999px; background: var(--surface-2); overflow: hidden;
      }
      .gr-progress-fill {
        height: 100%; background: var(--success, #16a34a); transition: width 0.25s ease;
      }

      .gr-search {
        width: 100%; padding: 8px 12px; border-radius: 10px;
        border: 1px solid var(--border); background: var(--surface-2); color: var(--text);
        font-size: 0.86rem; margin-bottom: 12px; outline: none;
      }
      .gr-search:focus { border-color: var(--primary); }

      .gr-layer { margin-bottom: 14px; }
      .gr-layer:last-child { margin-bottom: 0; }
      .gr-layer-head {
        display: flex; align-items: center; gap: 6px; font-size: 0.8rem; font-weight: 800;
        color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.03em;
        margin: 0 0 6px 2px;
      }
      .gr-lesson-list { display: flex; flex-direction: column; gap: 3px; }
      .gr-lesson-btn {
        display: flex; align-items: center; gap: 8px; width: 100%; text-align: left;
        border: 1px solid transparent; background: transparent; color: var(--text);
        padding: 7px 9px; border-radius: 10px; cursor: pointer; font-size: 0.86rem;
        transition: background 0.12s, border-color 0.12s;
      }
      .gr-lesson-btn:hover { background: var(--surface-2); }
      .gr-lesson-btn.active {
        background: var(--primary-soft); color: var(--primary); font-weight: 700;
        border-color: var(--primary);
      }
      .gr-num {
        flex: 0 0 22px; height: 22px; border-radius: 999px; font-size: 0.72rem; font-weight: 800;
        display: inline-flex; align-items: center; justify-content: center;
        background: var(--surface-2); color: var(--text-muted);
      }
      .gr-lesson-btn.active .gr-num { background: var(--primary); color: #fff; }
      .gr-lesson-btn.done .gr-num { background: var(--success-soft); color: var(--success); }
      .gr-lesson-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

      /* Reader Pane */
      .gr-reader {
        background: var(--surface, #fff);
        border: 1px solid var(--border, #dce3f0);
        border-radius: var(--radius-lg, 16px);
        padding: 26px 28px;
        box-shadow: var(--shadow-sm);
        min-width: 0;
      }
      @media (max-width: 600px) {
        .gr-reader { padding: 18px 16px; }
      }
      .gr-breadcrumb {
        display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
        font-size: 0.82rem; color: var(--text-muted); font-weight: 600; margin-bottom: 10px;
      }
      .gr-badge {
        display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 0.74rem;
        font-weight: 700; background: var(--primary-soft); color: var(--primary);
      }
      .gr-title { font-size: 1.75rem; font-weight: 800; color: var(--text); margin: 0 0 4px; line-height: 1.25; }
      .gr-en-term { font-size: 0.95rem; color: var(--text-muted); font-weight: 600; margin: 0 0 16px; }

      .gr-prereq-row {
        display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
        margin-bottom: 18px; font-size: 0.8rem; color: var(--text-muted);
      }
      .gr-prereq-chip {
        border: 1px solid var(--border); background: var(--surface-2); color: var(--text);
        border-radius: 999px; padding: 3px 10px; font-size: 0.78rem; font-weight: 600;
        cursor: pointer; transition: border-color 0.15s;
      }
      .gr-prereq-chip:hover { border-color: var(--primary); color: var(--primary); }
      .gr-prereq-none {
        display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 0.78rem;
        font-weight: 600; background: var(--success-soft); color: var(--success);
      }

      .gr-oneliner {
        padding: 15px 18px; border-radius: 12px;
        background: var(--primary-soft);
        border-left: 4px solid var(--primary);
        margin-bottom: 22px;
      }
      .gr-oneliner-lbl {
        font-size: 0.75rem; font-weight: 800; text-transform: uppercase;
        letter-spacing: 0.04em; color: var(--primary); margin-bottom: 4px;
      }
      .gr-oneliner-text { font-size: 1.02rem; font-weight: 600; color: var(--text); margin: 0; line-height: 1.5; }

      .gr-section { margin-bottom: 22px; }
      .gr-section h3 {
        font-size: 1.05rem; font-weight: 800; color: var(--text); margin: 0 0 8px;
      }
      .gr-section p { margin: 0 0 8px; color: var(--text); line-height: 1.6; }
      .gr-section ul { margin: 6px 0 0; padding-left: 20px; display: flex; flex-direction: column; gap: 7px; }
      .gr-section li { line-height: 1.55; color: var(--text); }
      .gr-section code, .gr-oneliner code {
        font-family: var(--font-mono); font-size: 0.88em; padding: 1px 5px; border-radius: 5px;
        background: var(--surface-2); color: var(--primary);
      }

      .gr-examples { display: flex; flex-direction: column; gap: 10px; margin-top: 8px; }
      .gr-ex-card {
        display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
        padding: 12px 14px; border-radius: 12px;
        background: var(--surface-2); border: 1px solid var(--border);
      }
      .gr-ex-main { min-width: 0; flex: 1; }
      .gr-ex-en { font-size: 1rem; font-weight: 700; color: var(--text); margin-bottom: 2px; }
      .gr-ex-hi {
        background: var(--warning-soft); color: var(--text);
        padding: 0 4px; border-radius: 4px; font-weight: 800;
      }
      .gr-ex-vi { font-size: 0.9rem; color: var(--text); }
      .gr-ex-note { font-size: 0.8rem; color: var(--text-muted); margin-top: 3px; }
      .gr-speak-btn {
        flex: 0 0 auto; border: 1px solid var(--border); background: var(--surface);
        color: var(--text); border-radius: 8px; padding: 6px 10px; cursor: pointer; font-size: 0.95rem;
      }
      .gr-speak-btn:hover { border-color: var(--primary); }

      /* Quick Check */
      .gr-quiz-box {
        margin-top: 26px; padding: 18px; border-radius: 14px;
        background: var(--surface-2); border: 1px solid var(--border);
      }
      .gr-quiz-title { font-size: 0.95rem; font-weight: 800; margin: 0 0 12px; color: var(--text); }
      .gr-q-item { margin-bottom: 14px; }
      .gr-q-item:last-child { margin-bottom: 0; }
      .gr-q-prompt { font-size: 0.92rem; font-weight: 700; margin: 0 0 8px; color: var(--text); }
      .gr-q-opts { display: flex; flex-wrap: wrap; gap: 8px; }
      .gr-q-opt {
        border: 1.5px solid var(--border); background: var(--surface); color: var(--text);
        padding: 7px 13px; border-radius: 10px; font-size: 0.86rem; font-weight: 600;
        cursor: pointer; transition: all 0.14s;
      }
      .gr-q-opt:hover { border-color: var(--primary); }
      .gr-q-opt.correct { background: var(--success-soft); border-color: var(--success); color: var(--success); }
      .gr-q-opt.wrong { background: var(--danger-soft); border-color: var(--danger); color: var(--danger); }
      .gr-q-explain { font-size: 0.82rem; color: var(--text-muted); margin-top: 6px; font-weight: 600; }

      /* Footer Nav */
      .gr-footer-nav {
        display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
        gap: 10px; margin-top: 26px; padding-top: 18px; border-top: 1px solid var(--border);
      }
      .gr-nav-btn {
        border: 1px solid var(--border); background: var(--surface-2); color: var(--text);
        padding: 9px 15px; border-radius: 10px; font-size: 0.88rem; font-weight: 700;
        cursor: pointer; transition: all 0.14s;
      }
      .gr-nav-btn:hover:not(:disabled) { border-color: var(--primary); }
      .gr-nav-btn:disabled { opacity: 0.45; cursor: not-allowed; }
      .gr-nav-btn-primary {
        background: var(--primary); border-color: var(--primary); color: #fff;
      }
      .gr-nav-btn-done {
        background: var(--success-soft); border-color: var(--success); color: var(--success);
      }

      /* Glossary */
      .gr-glossary-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
        gap: 12px; margin-top: 14px;
      }
      .gr-g-card {
        text-align: left; border: 1px solid var(--border); background: var(--surface-2);
        border-radius: 12px; padding: 12px 14px; cursor: pointer; transition: border-color 0.14s;
      }
      .gr-g-card:hover { border-color: var(--primary); }
      .gr-g-term { font-size: 0.92rem; font-weight: 800; color: var(--primary); margin-bottom: 4px; }
      .gr-g-short { font-size: 0.84rem; color: var(--text); line-height: 1.45; }
      .gr-g-jump { font-size: 0.75rem; color: var(--text-muted); margin-top: 6px; font-weight: 600; }

      .gr-empty { padding: 24px; text-align: center; color: var(--text-muted); font-size: 0.9rem; }
    `;
    document.head.appendChild(style);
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

  function loadProgress() {
    try {
      const raw = global.localStorage.getItem(DONE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      state.doneIds = new Set(Array.isArray(arr) ? arr : []);
    } catch (_) {
      state.doneIds = new Set();
    }
    try {
      const last = global.localStorage.getItem(LAST_KEY);
      if (last) state.activeLessonId = last;
    } catch (_) {}
  }

  function saveProgress() {
    try {
      global.localStorage.setItem(DONE_KEY, JSON.stringify(Array.from(state.doneIds)));
      if (state.activeLessonId) {
        global.localStorage.setItem(LAST_KEY, state.activeLessonId);
      }
    } catch (_) {}
  }

  function speakText(text) {
    if (global.SpeechHelper && typeof global.SpeechHelper.speak === 'function') {
      global.SpeechHelper.speak(text, 0.95);
    }
  }

  function highlightExample(en, hi) {
    const safeEn = escapeHtml(en);
    if (!hi) return safeEn;
    const parts = hi.split(',').map((p) => p.trim()).filter(Boolean);
    let out = safeEn;
    parts.forEach((p) => {
      const escapedP = escapeHtml(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(${escapedP})`, 'i');
      out = out.replace(re, '<span class="gr-ex-hi">$1</span>');
    });
    return out;
  }

  function getData() {
    return global.GrammarData || { layers: [], lessons: [], glossary: [] };
  }

  function getLessonById(id) {
    return getData().lessons.find((l) => l.id === id) || getData().lessons[0] || null;
  }

  function getFilteredLessons() {
    const q = state.search.trim().toLowerCase();
    const { lessons } = getData();
    if (!q) return lessons;
    return lessons.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.englishTerm.toLowerCase().includes(q) ||
        l.oneLiner.toLowerCase().includes(q)
    );
  }

  function renderSidebar() {
    const { layers, lessons } = getData();
    const filtered = getFilteredLessons();
    const total = lessons.length;
    const doneCount = lessons.filter((l) => state.doneIds.has(l.id)).length;
    const pct = total ? Math.round((doneCount / total) * 100) : 0;

    let layersHtml = '';
    layers.forEach((layer) => {
      const layerLessons = filtered.filter((l) => l.layerId === layer.id);
      if (!layerLessons.length) return;
      layersHtml += `
        <div class="gr-layer">
          <div class="gr-layer-head"><span>${layer.icon}</span><span>${escapeHtml(layer.shortTitle)}</span></div>
          <div class="gr-lesson-list">
            ${layerLessons
              .map((l) => {
                const isActive = !state.showGlossary && l.id === state.activeLessonId;
                const isDone = state.doneIds.has(l.id);
                return `
                  <button type="button" class="gr-lesson-btn ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}" data-gr-lesson="${escapeHtml(l.id)}">
                    <span class="gr-num">${isDone ? '✓' : l.order}</span>
                    <span class="gr-lesson-name">${escapeHtml(l.title)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    });

    if (!layersHtml) {
      layersHtml = `<div class="gr-empty">Không tìm thấy bài học phù hợp.</div>`;
    }

    return `
      <aside class="gr-sidebar" aria-label="Lộ trình ngữ pháp">
        <div class="gr-side-head">
          <h2 class="gr-side-title">Lộ trình Ngữ pháp</h2>
          <button type="button" class="gr-glossary-btn ${state.showGlossary ? 'active' : ''}" data-gr-toggle-glossary="1">
            📖 Từ điển
          </button>
        </div>
        <div class="gr-progress-box">
          <div class="gr-progress-meta">
            <span>Đã hiểu ${doneCount}/${total} bài</span>
            <span>${pct}%</span>
          </div>
          <div class="gr-progress-track">
            <div class="gr-progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
        <input
          type="search"
          class="gr-search"
          id="gr-search-input"
          placeholder="Tìm bài học hoặc thuật ngữ..."
          value="${escapeHtml(state.search)}"
          autocomplete="off"
        />
        <div id="gr-layer-list">${layersHtml}</div>
      </aside>
    `;
  }

  function renderGlossary() {
    const { glossary, lessons } = getData();
    const cards = glossary
      .map((item) => {
        const lesson = lessons.find((l) => l.id === item.lessonId);
        return `
          <button type="button" class="gr-g-card" data-gr-lesson="${escapeHtml(item.lessonId)}">
            <div class="gr-g-term">${escapeHtml(item.term)}</div>
            <div class="gr-g-short">${escapeHtml(item.short)}</div>
            <div class="gr-g-jump">↗ Xem Bài ${lesson ? lesson.order : ''}: ${lesson ? escapeHtml(lesson.title) : ''}</div>
          </button>
        `;
      })
      .join('');

    return `
      <section class="gr-reader">
        <div class="gr-breadcrumb">
          <span class="gr-badge">Tra cứu nhanh</span>
          <span>Sắp xếp đúng thứ tự học từ gốc lên ngọn</span>
        </div>
        <h1 class="gr-title">Từ điển thuật ngữ ngữ pháp</h1>
        <p class="gr-en-term">Quên một khái niệm? Bấm vào thẻ bên dưới để nhảy về đúng bài định nghĩa gốc.</p>
        <div class="gr-glossary-grid">${cards}</div>
      </section>
    `;
  }

  function renderReader() {
    if (state.showGlossary) return renderGlossary();
    const { layers, lessons } = getData();
    const lesson = getLessonById(state.activeLessonId);
    if (!lesson) return `<section class="gr-reader"><div class="gr-empty">Chưa có dữ liệu ngữ pháp.</div></section>`;

    const layer = layers.find((ly) => ly.id === lesson.layerId);
    const idx = lessons.findIndex((l) => l.id === lesson.id);
    const prevLesson = idx > 0 ? lessons[idx - 1] : null;
    const nextLesson = idx >= 0 && idx < lessons.length - 1 ? lessons[idx + 1] : null;
    const isDone = state.doneIds.has(lesson.id);

    const prereqHtml =
      lesson.prerequisites && lesson.prerequisites.length
        ? `<span>Nên biết trước:</span>` +
          lesson.prerequisites
            .map((pid) => {
              const p = lessons.find((l) => l.id === pid);
              if (!p) return '';
              return `<button type="button" class="gr-prereq-chip" data-gr-lesson="${escapeHtml(p.id)}">Bài ${p.order}: ${escapeHtml(p.title)}</button>`;
            })
            .join('')
        : `<span class="gr-prereq-none">✓ Không cần kiến thức trước — đọc được ngay!</span>`;

    const sectionsHtml = (lesson.sections || [])
      .map((sec) => {
        let html = `<div class="gr-section"><h3>${escapeHtml(sec.heading)}</h3>`;
        if (sec.body) html += `<p>${sec.body}</p>`;
        if (sec.points && sec.points.length) {
          html += `<ul>${sec.points.map((pt) => `<li>${pt}</li>`).join('')}</ul>`;
        }
        if (sec.examples && sec.examples.length) {
          html += `<div class="gr-examples">
            ${sec.examples
              .map(
                (ex) => `
                <div class="gr-ex-card">
                  <div class="gr-ex-main">
                    <div class="gr-ex-en">${highlightExample(ex.en, ex.hi)}</div>
                    <div class="gr-ex-vi">${escapeHtml(ex.vi)}</div>
                    ${ex.note ? `<div class="gr-ex-note">💡 ${escapeHtml(ex.note)}</div>` : ''}
                  </div>
                  <button type="button" class="gr-speak-btn" data-gr-speak="${escapeHtml(ex.en)}" title="Nghe phát âm">🔊</button>
                </div>
              `
              )
              .join('')}
          </div>`;
        }
        html += `</div>`;
        return html;
      })
      .join('');

    const quizHtml =
      lesson.quickCheck && lesson.quickCheck.length
        ? `
        <div class="gr-quiz-box">
          <h3 class="gr-quiz-title">⚡ Kiểm tra nhanh 10 giây</h3>
          ${lesson.quickCheck
            .map((item, qIdx) => {
              const key = `${lesson.id}:${qIdx}`;
              const chosen = state.quizAnswers[key];
              const answered = chosen !== undefined;
              return `
                <div class="gr-q-item">
                  <p class="gr-q-prompt">${qIdx + 1}. ${escapeHtml(item.q)}</p>
                  <div class="gr-q-opts">
                    ${item.options
                      .map((opt, oIdx) => {
                        let cls = 'gr-q-opt';
                        if (answered) {
                          if (oIdx === item.answer) cls += ' correct';
                          else if (oIdx === chosen) cls += ' wrong';
                        }
                        return `<button type="button" class="${cls}" data-gr-quiz="${escapeHtml(key)}" data-gr-opt="${oIdx}">${escapeHtml(opt)}</button>`;
                      })
                      .join('')}
                  </div>
                  ${answered ? `<div class="gr-q-explain">${chosen === item.answer ? '✅ Chính xác! ' : '💡 Chưa đúng: '}${escapeHtml(item.explain)}</div>` : ''}
                </div>
              `;
            })
            .join('')}
        </div>
      `
        : '';

    return `
      <article class="gr-reader">
        <div class="gr-breadcrumb">
          <span class="gr-badge">${escapeHtml(lesson.badge || (layer ? layer.shortTitle : ''))}</span>
          <span>${layer ? escapeHtml(layer.title) : ''}</span>
          <span>•</span>
          <span>Bài ${lesson.order}/${lessons.length}</span>
        </div>
        <h1 class="gr-title">${escapeHtml(lesson.title)}</h1>
        <p class="gr-en-term">${escapeHtml(lesson.englishTerm)}</p>

        <div class="gr-prereq-row">${prereqHtml}</div>

        <div class="gr-oneliner">
          <div class="gr-oneliner-lbl">Hiểu nhanh trong 1 câu</div>
          <p class="gr-oneliner-text">${escapeHtml(lesson.oneLiner)}</p>
        </div>

        ${sectionsHtml}
        ${quizHtml}

        <div class="gr-footer-nav">
          <button type="button" class="gr-nav-btn" ${prevLesson ? `data-gr-lesson="${escapeHtml(prevLesson.id)}"` : 'disabled'}>
            ← ${prevLesson ? escapeHtml(prevLesson.title) : 'Bài đầu tiên'}
          </button>
          <button type="button" class="gr-nav-btn ${isDone ? 'gr-nav-btn-done' : 'gr-nav-btn-primary'}" data-gr-toggle-done="${escapeHtml(lesson.id)}">
            ${isDone ? '✓ Đã hiểu bài này' : 'Đánh dấu đã hiểu'}
          </button>
          <button type="button" class="gr-nav-btn" ${nextLesson ? `data-gr-lesson="${escapeHtml(nextLesson.id)}"` : 'disabled'}>
            ${nextLesson ? escapeHtml(nextLesson.title) : 'Hoàn thành'} →
          </button>
        </div>
      </article>
    `;
  }

  function render() {
    if (!state.mounted || !state.container) return;
    state.container.innerHTML = `<div class="gr-shell">${renderSidebar()}${renderReader()}</div>`;
    bindEvents();
  }

  function bindEvents() {
    const root = state.container;
    if (!root) return;

    const searchInput = root.querySelector('#gr-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.search = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const nextInput = state.container.querySelector('#gr-search-input');
        if (nextInput) {
          nextInput.focus();
          try { nextInput.setSelectionRange(pos, pos); } catch (_) {}
        }
      });
    }

    root.querySelectorAll('[data-gr-lesson]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.grLesson;
        if (!id) return;
        state.showGlossary = false;
        state.activeLessonId = id;
        saveProgress();
        render();
        const reader = state.container.querySelector('.gr-reader');
        if (reader && typeof reader.scrollIntoView === 'function' && window.innerWidth <= 900) {
          reader.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });

    root.querySelectorAll('[data-gr-toggle-glossary]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.showGlossary = !state.showGlossary;
        render();
      });
    });

    root.querySelectorAll('[data-gr-toggle-done]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.grToggleDone;
        if (state.doneIds.has(id)) state.doneIds.delete(id);
        else state.doneIds.add(id);
        saveProgress();
        render();
      });
    });

    root.querySelectorAll('[data-gr-speak]').forEach((btn) => {
      btn.addEventListener('click', () => speakText(btn.dataset.grSpeak));
    });

    root.querySelectorAll('[data-gr-quiz]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.grQuiz;
        const opt = Number(btn.dataset.grOpt);
        state.quizAnswers[key] = opt;
        render();
      });
    });
  }

  global.VocabModules.grammar = {
    mount(container, ctx) {
      injectStyles();
      loadProgress();
      state.container = container;
      state.ctx = ctx || {};
      state.mounted = true;
      const { lessons } = getData();
      if (!state.activeLessonId || !lessons.some((l) => l.id === state.activeLessonId)) {
        state.activeLessonId = lessons[0] ? lessons[0].id : null;
      }
      render();
    },
    unmount() {
      state.mounted = false;
      state.container = null;
    },
  };
})(window);
