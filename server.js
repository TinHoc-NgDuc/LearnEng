const path = require('path');
const fs = require('fs');
const express = require('express');
const { getDatabase } = require('./db/database');
const {
  normalizeLevel,
  normalizeIpa,
  normalizePos,
  enrichWordData,
  enrichBatch,
  parseBulkText
} = require('./services/word-enricher');

const VALID_LEVELS = ['A1', 'A2', 'B1', 'B2'];
const VALID_STATUSES = ['new', 'learning', 'mastered'];
const SINGLE_ALPHA_RE = /^[a-zA-Z]+$/;

function buildUniqueRawEntry(db, cleanWord, topicId) {
  const base = topicId ? `${cleanWord} [topic:${topicId}]` : `${cleanWord} [custom]`;
  const checkStmt = db.prepare('SELECT id FROM words WHERE raw_entry = ?');
  if (!checkStmt.get(base)) return base;

  let suffix = 2;
  while (suffix < 1000) {
    const candidate = `${base} #${suffix}`;
    if (!checkStmt.get(candidate)) return candidate;
    suffix += 1;
  }
  return `${base} #${Date.now()}`;
}

function getTopicById(db, topicId) {
  const id = Number(topicId);
  if (!Number.isInteger(id) || id <= 0) return null;
  return db.prepare('SELECT id, name, description, default_level, created_at FROM topics WHERE id = ?').get(id) || null;
}

function getWordWithMeta(db, wordId) {
  return db.prepare(`
    SELECT
      w.id,
      w.raw_entry,
      w.clean_word,
      w.sense_note,
      w.level,
      w.ipa,
      w.pos,
      w.meaning,
      w.example,
      w.topic_id,
      w.is_custom,
      t.name AS topic_name,
      COALESCE(wp.status, 'new') AS status,
      COALESCE(wp.correct_count, 0) AS correct_count,
      COALESCE(wp.wrong_count, 0) AS wrong_count,
      COALESCE(wp.streak, 0) AS streak,
      wp.last_reviewed
    FROM words w
    LEFT JOIN topics t ON t.id = w.topic_id
    LEFT JOIN word_progress wp ON wp.word_id = w.id
    WHERE w.id = ?
  `).get(wordId);
}

function parseMetaSafe(raw) {
  if (!raw || typeof raw !== 'string') return {};
  try {
    return JSON.parse(raw);
  } catch (_) {
    return {};
  }
}

function shuffleInPlace(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function createApp(dbInstance) {
  const app = express();
  const db = dbInstance || getDatabase();
  const publicDir = path.join(__dirname, 'public');

  app.use(express.json());
  app.use(express.static(publicDir));

  // GET /api/words
  app.get('/api/words', (req, res) => {
    try {
      const level = String(req.query.level || 'ALL').toUpperCase();
      const status = req.query.status ? String(req.query.status).toLowerCase() : '';
      const topicIdRaw = req.query.topicId !== undefined ? String(req.query.topicId).trim() : 'ALL';
      const onlySingleAlpha = String(req.query.onlySingleAlpha || '').toLowerCase() === 'true';
      const search = req.query.search ? String(req.query.search).trim().toLowerCase() : '';
      const random = String(req.query.random || '').toLowerCase() === 'true';
      const limitRaw = req.query.limit !== undefined ? parseInt(req.query.limit, 10) : null;
      const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? limitRaw : null;

      const conditions = [];
      const params = [];

      if (level !== 'ALL' && VALID_LEVELS.includes(level)) {
        conditions.push('w.level = ?');
        params.push(level);
      }

      if (topicIdRaw && topicIdRaw.toUpperCase() !== 'ALL') {
        const parsedTopicId = parseInt(topicIdRaw, 10);
        if (Number.isInteger(parsedTopicId) && parsedTopicId > 0) {
          conditions.push('w.topic_id = ?');
          params.push(parsedTopicId);
        }
      }

      if (status === 'unmastered') {
        conditions.push("COALESCE(wp.status, 'new') != 'mastered'");
      } else if (status === 'weak') {
        conditions.push(
          "COALESCE(wp.status, 'new') != 'mastered' AND (COALESCE(wp.wrong_count, 0) > 0 OR (COALESCE(wp.status, 'new') = 'learning' AND COALESCE(wp.streak, 0) = 0))"
        );
      } else if (status && VALID_STATUSES.includes(status)) {
        conditions.push("COALESCE(wp.status, 'new') = ?");
        params.push(status);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      const sql = `
        SELECT
          w.id,
          w.raw_entry,
          w.clean_word,
          w.sense_note,
          w.level,
          w.ipa,
          w.pos,
          w.meaning,
          w.example,
          w.topic_id,
          w.is_custom,
          t.name AS topic_name,
          COALESCE(wp.status, 'new') AS status,
          COALESCE(wp.correct_count, 0) AS correct_count,
          COALESCE(wp.wrong_count, 0) AS wrong_count,
          COALESCE(wp.streak, 0) AS streak,
          wp.last_reviewed
        FROM words w
        LEFT JOIN topics t ON t.id = w.topic_id
        LEFT JOIN word_progress wp ON wp.word_id = w.id
        ${whereClause}
        ORDER BY w.id ASC
      `;

      let words = db.prepare(sql).all(...params);

      if (onlySingleAlpha) {
        words = words.filter((w) => SINGLE_ALPHA_RE.test(w.clean_word));
      }

      if (search) {
        words = words.filter((w) =>
          w.clean_word.toLowerCase().includes(search) ||
          w.meaning.toLowerCase().includes(search) ||
          w.raw_entry.toLowerCase().includes(search) ||
          w.ipa.toLowerCase().includes(search) ||
          (w.topic_name && w.topic_name.toLowerCase().includes(search))
        );
      }

      const total = words.length;

      if (random) {
        shuffleInPlace(words);
      }

      if (limit !== null) {
        words = words.slice(0, limit);
      }

      res.json({ words, total });
    } catch (err) {
      console.error('GET /api/words error:', err);
      res.status(500).json({ error: 'Failed to fetch words' });
    }
  });

  // GET /api/topics
  app.get('/api/topics', (req, res) => {
    try {
      const topics = db.prepare(`
        SELECT
          t.id,
          t.name,
          t.description,
          t.default_level,
          t.created_at,
          COUNT(w.id) AS total,
          SUM(CASE WHEN COALESCE(wp.status, 'new') = 'mastered' THEN 1 ELSE 0 END) AS mastered,
          SUM(CASE WHEN COALESCE(wp.status, 'new') = 'learning' THEN 1 ELSE 0 END) AS learning,
          SUM(CASE WHEN w.id IS NOT NULL AND COALESCE(wp.status, 'new') = 'new' THEN 1 ELSE 0 END) AS new_count
        FROM topics t
        LEFT JOIN words w ON w.topic_id = t.id
        LEFT JOIN word_progress wp ON wp.word_id = w.id
        GROUP BY t.id
        ORDER BY t.created_at DESC, t.id DESC
      `).all().map((row) => ({
        id: Number(row.id),
        name: row.name,
        description: row.description || '',
        default_level: row.default_level || 'B1',
        created_at: row.created_at,
        total: Number(row.total) || 0,
        mastered: Number(row.mastered) || 0,
        learning: Number(row.learning) || 0,
        new: Number(row.new_count) || 0
      }));

      res.json({ topics });
    } catch (err) {
      console.error('GET /api/topics error:', err);
      res.status(500).json({ error: 'Failed to fetch topics' });
    }
  });

  // POST /api/topics
  app.post('/api/topics', (req, res) => {
    try {
      const name = String((req.body && req.body.name) || '').trim();
      const description = String((req.body && req.body.description) || '').trim();
      const defaultLevel = normalizeLevel(req.body && (req.body.defaultLevel || req.body.default_level), 'B1');

      if (!name) {
        return res.status(400).json({ error: 'Tên chủ đề không được để trống' });
      }

      const existing = db.prepare('SELECT id FROM topics WHERE LOWER(name) = LOWER(?)').get(name);
      if (existing) {
        return res.status(409).json({ error: 'Chủ đề này đã tồn tại' });
      }

      const info = db.prepare(`
        INSERT INTO topics (name, description, default_level)
        VALUES (?, ?, ?)
      `).run(name, description, defaultLevel);

      const topic = {
        id: Number(info.lastInsertRowid),
        name,
        description,
        default_level: defaultLevel,
        total: 0,
        mastered: 0,
        learning: 0,
        new: 0
      };

      res.status(201).json({ success: true, topic });
    } catch (err) {
      console.error('POST /api/topics error:', err);
      res.status(500).json({ error: 'Failed to create topic' });
    }
  });

  // PATCH /api/topics/:id
  app.patch('/api/topics/:id', (req, res) => {
    try {
      const topic = getTopicById(db, req.params.id);
      if (!topic) {
        return res.status(404).json({ error: 'Không tìm thấy chủ đề' });
      }

      const name = req.body && req.body.name !== undefined
        ? String(req.body.name).trim()
        : topic.name;
      const description = req.body && req.body.description !== undefined
        ? String(req.body.description).trim()
        : topic.description;
      const defaultLevel = req.body && (req.body.defaultLevel !== undefined || req.body.default_level !== undefined)
        ? normalizeLevel(req.body.defaultLevel || req.body.default_level, topic.default_level)
        : topic.default_level;

      if (!name) {
        return res.status(400).json({ error: 'Tên chủ đề không được để trống' });
      }

      const duplicate = db.prepare('SELECT id FROM topics WHERE LOWER(name) = LOWER(?) AND id != ?').get(name, topic.id);
      if (duplicate) {
        return res.status(409).json({ error: 'Tên chủ đề đã tồn tại' });
      }

      db.prepare(`
        UPDATE topics
        SET name = ?, description = ?, default_level = ?
        WHERE id = ?
      `).run(name, description, defaultLevel, topic.id);

      const updated = getTopicById(db, topic.id);
      res.json({ success: true, topic: updated });
    } catch (err) {
      console.error('PATCH /api/topics/:id error:', err);
      res.status(500).json({ error: 'Failed to update topic' });
    }
  });

  // DELETE /api/topics/:id
  app.delete('/api/topics/:id', (req, res) => {
    try {
      const topic = getTopicById(db, req.params.id);
      if (!topic) {
        return res.status(404).json({ error: 'Không tìm thấy chủ đề' });
      }

      const deleteWords = String(req.query.deleteWords || '').toLowerCase() === 'true';

      const runDelete = db.transaction(() => {
        if (deleteWords) {
          db.prepare('DELETE FROM words WHERE topic_id = ? AND is_custom = 1').run(topic.id);
        }
        db.prepare('UPDATE words SET topic_id = NULL WHERE topic_id = ?').run(topic.id);
        db.prepare('DELETE FROM topics WHERE id = ?').run(topic.id);
      });
      runDelete();

      res.json({ success: true });
    } catch (err) {
      console.error('DELETE /api/topics/:id error:', err);
      res.status(500).json({ error: 'Failed to delete topic' });
    }
  });

  // POST /api/words (auto-enriches IPA, POS, level, example)
  app.post('/api/words', async (req, res) => {
    try {
      const body = req.body || {};
      const cleanWord = String(body.cleanWord || body.clean_word || body.word || '').trim();
      const meaning = String(body.meaning || '').trim();

      if (!cleanWord || !meaning) {
        return res.status(400).json({ error: 'Vui lòng nhập từ tiếng Anh và nghĩa tiếng Việt' });
      }

      const topicId = body.topicId || body.topic_id || null;
      const topic = topicId ? getTopicById(db, topicId) : null;
      if (topicId && !topic) {
        return res.status(404).json({ error: 'Không tìm thấy chủ đề đã chọn' });
      }

      const enriched = await enrichWordData(
        {
          cleanWord,
          meaning,
          senseNote: body.senseNote || body.sense_note || '',
          ipa: body.ipa || '',
          pos: body.pos || '',
          level: body.level || '',
          example: body.example || '',
          topicName: topic ? topic.name : '',
          defaultLevel: topic ? topic.default_level : 'B1'
        },
        db,
        { skipNetwork: Boolean(body.skipNetwork) }
      );

      const rawEntry = buildUniqueRawEntry(db, enriched.clean_word, topic ? topic.id : null);

      const info = db.prepare(`
        INSERT INTO words (
          raw_entry, clean_word, sense_note, level, ipa, pos, meaning, example, topic_id, is_custom
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
      `).run(
        rawEntry,
        enriched.clean_word,
        enriched.sense_note,
        enriched.level,
        enriched.ipa,
        enriched.pos,
        enriched.meaning,
        enriched.example,
        topic ? topic.id : null
      );

      const savedWord = getWordWithMeta(db, Number(info.lastInsertRowid));
      res.status(201).json({
        success: true,
        word: savedWord,
        enriched_source: enriched.enriched_source
      });
    } catch (err) {
      console.error('POST /api/words error:', err);
      res.status(500).json({ error: 'Failed to add word' });
    }
  });

  // POST /api/words/bulk
  app.post('/api/words/bulk', async (req, res) => {
    try {
      const body = req.body || {};
      const topicId = body.topicId || body.topic_id || null;
      const topic = topicId ? getTopicById(db, topicId) : null;
      if (topicId && !topic) {
        return res.status(404).json({ error: 'Không tìm thấy chủ đề đã chọn' });
      }

      let rawItems = [];
      if (Array.isArray(body.items) && body.items.length > 0) {
        rawItems = body.items
          .map((item) => ({
            cleanWord: String(item.cleanWord || item.clean_word || item.word || '').trim(),
            meaning: String(item.meaning || '').trim(),
            ipa: item.ipa || '',
            pos: item.pos || '',
            level: item.level || '',
            example: item.example || '',
            senseNote: item.senseNote || item.sense_note || ''
          }))
          .filter((item) => item.cleanWord && item.meaning);
      } else if (body.rawText && typeof body.rawText === 'string') {
        rawItems = parseBulkText(body.rawText);
      }

      if (rawItems.length === 0) {
        return res.status(400).json({ error: 'Không tìm thấy dòng từ vựng hợp lệ nào (định dạng: từ - nghĩa)' });
      }

      const limitedItems = rawItems.slice(0, 150);
      const enrichInputs = limitedItems.map((item) => ({
        ...item,
        topicName: topic ? topic.name : '',
        defaultLevel: topic ? topic.default_level : 'B1'
      }));

      const enrichedList = await enrichBatch(enrichInputs, db, 5, {
        skipNetwork: Boolean(body.skipNetwork)
      });

      const insertStmt = db.prepare(`
        INSERT INTO words (
          raw_entry, clean_word, sense_note, level, ipa, pos, meaning, example, topic_id, is_custom
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
      `);

      const insertedIds = [];
      const insertAll = db.transaction((list) => {
        for (const item of list) {
          const rawEntry = buildUniqueRawEntry(db, item.clean_word, topic ? topic.id : null);
          const info = insertStmt.run(
            rawEntry,
            item.clean_word,
            item.sense_note,
            item.level,
            item.ipa,
            item.pos,
            item.meaning,
            item.example,
            topic ? topic.id : null
          );
          insertedIds.push(Number(info.lastInsertRowid));
        }
      });

      insertAll(enrichedList);
      const words = insertedIds.map((id) => getWordWithMeta(db, id));

      res.status(201).json({
        success: true,
        inserted: words.length,
        words
      });
    } catch (err) {
      console.error('POST /api/words/bulk error:', err);
      res.status(500).json({ error: 'Failed to bulk add words' });
    }
  });

  // PUT /api/words/:id
  app.put('/api/words/:id', (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid word id' });
      }

      const existing = db.prepare('SELECT * FROM words WHERE id = ?').get(id);
      if (!existing) {
        return res.status(404).json({ error: 'Không tìm thấy từ vựng' });
      }

      const body = req.body || {};
      const cleanWord = body.cleanWord !== undefined || body.clean_word !== undefined
        ? String(body.cleanWord ?? body.clean_word).trim()
        : existing.clean_word;
      const meaning = body.meaning !== undefined
        ? String(body.meaning).trim()
        : existing.meaning;

      if (!cleanWord || !meaning) {
        return res.status(400).json({ error: 'Từ tiếng Anh và nghĩa tiếng Việt không được để trống' });
      }

      const ipa = body.ipa !== undefined ? normalizeIpa(body.ipa) : existing.ipa;
      const pos = body.pos !== undefined ? normalizePos(body.pos, cleanWord) : existing.pos;
      const level = body.level !== undefined ? normalizeLevel(body.level, existing.level) : existing.level;
      const example = body.example !== undefined ? String(body.example).trim() : existing.example;
      const senseNote = body.senseNote !== undefined || body.sense_note !== undefined
        ? String(body.senseNote ?? body.sense_note).trim()
        : existing.sense_note;

      let topicId = existing.topic_id;
      if (body.topicId !== undefined || body.topic_id !== undefined) {
        const rawTid = body.topicId ?? body.topic_id;
        if (rawTid === null || rawTid === '' || String(rawTid).toUpperCase() === 'ALL') {
          topicId = null;
        } else {
          const topic = getTopicById(db, rawTid);
          if (!topic) {
            return res.status(404).json({ error: 'Không tìm thấy chủ đề' });
          }
          topicId = topic.id;
        }
      }

      db.prepare(`
        UPDATE words
        SET clean_word = ?, meaning = ?, ipa = ?, pos = ?, level = ?, example = ?, sense_note = ?, topic_id = ?
        WHERE id = ?
      `).run(cleanWord, meaning, ipa, pos, level, example, senseNote, topicId, id);

      const updated = getWordWithMeta(db, id);
      res.json({ success: true, word: updated });
    } catch (err) {
      console.error('PUT /api/words/:id error:', err);
      res.status(500).json({ error: 'Failed to update word' });
    }
  });

  // DELETE /api/words/:id
  app.delete('/api/words/:id', (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid word id' });
      }

      const existing = db.prepare('SELECT id, is_custom FROM words WHERE id = ?').get(id);
      if (!existing) {
        return res.status(404).json({ error: 'Không tìm thấy từ vựng' });
      }

      if (!existing.is_custom) {
        return res.status(403).json({ error: 'Chỉ có thể xóa từ vựng do bạn tự thêm' });
      }

      db.prepare('DELETE FROM words WHERE id = ?').run(id);
      res.json({ success: true });
    } catch (err) {
      console.error('DELETE /api/words/:id error:', err);
      res.status(500).json({ error: 'Failed to delete word' });
    }
  });

  // GET /api/stats
  app.get('/api/stats', (req, res) => {
    try {
      const levelRows = db.prepare(`
        SELECT
          w.level AS level,
          COALESCE(wp.status, 'new') AS status,
          COUNT(*) AS count
        FROM words w
        LEFT JOIN word_progress wp ON wp.word_id = w.id
        GROUP BY w.level, COALESCE(wp.status, 'new')
      `).all();

      const levels = {};
      for (const lvl of VALID_LEVELS) {
        levels[lvl] = { total: 0, new: 0, learning: 0, mastered: 0 };
      }

      for (const row of levelRows) {
        if (!levels[row.level]) continue;
        const count = Number(row.count);
        levels[row.level].total += count;
        if (VALID_STATUSES.includes(row.status)) {
          levels[row.level][row.status] += count;
        }
      }

      const highScoreRows = db.prepare(`
        SELECT game_mode, sub_mode, level, score, accuracy, played_at
        FROM game_scores
        ORDER BY score DESC, accuracy DESC, id DESC
      `).all();

      const highScores = {};
      for (const row of highScoreRows) {
        if (!highScores[row.game_mode]) {
          highScores[row.game_mode] = {
            score: Number(row.score),
            sub_mode: row.sub_mode,
            level: row.level,
            accuracy: Number(row.accuracy),
            played_at: row.played_at
          };
        }
      }

      const recentScores = db.prepare(`
        SELECT id, game_mode, sub_mode, level, score, correct_answers, total_questions, accuracy, duration_sec, result_meta, played_at
        FROM game_scores
        ORDER BY id DESC
        LIMIT 20
      `).all().map((row) => ({
        ...row,
        result_meta: parseMetaSafe(row.result_meta)
      }));

      const leaderboard = db.prepare(`
        SELECT id, game_mode, sub_mode, level, score, correct_answers, total_questions, accuracy, duration_sec, result_meta, played_at
        FROM game_scores
        WHERE sub_mode = 'arena_1v1'
        ORDER BY score DESC, accuracy DESC, id DESC
        LIMIT 10
      `).all().map((row) => ({
        ...row,
        result_meta: parseMetaSafe(row.result_meta)
      }));

      res.json({ levels, highScores, recentScores, leaderboard });
    } catch (err) {
      console.error('GET /api/stats error:', err);
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });

  // POST /api/progress
  app.post('/api/progress', (req, res) => {
    try {
      const { wordId, isCorrect, markMastered } = req.body || {};
      const id = Number(wordId);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid wordId' });
      }

      const wordExists = db.prepare('SELECT id FROM words WHERE id = ?').get(id);
      if (!wordExists) {
        return res.status(404).json({ error: 'Word not found' });
      }

      const existing = db.prepare(`
        SELECT word_id, status, correct_count, wrong_count, streak
        FROM word_progress
        WHERE word_id = ?
      `).get(id);

      let status = existing ? existing.status : 'new';
      let correctCount = existing ? Number(existing.correct_count) : 0;
      let wrongCount = existing ? Number(existing.wrong_count) : 0;
      let streak = existing ? Number(existing.streak) : 0;

      if (markMastered === true) {
        status = 'mastered';
      } else if (markMastered === false) {
        status = 'learning';
        streak = 0;
      } else if (isCorrect) {
        correctCount += 1;
        streak += 1;
        status = streak >= 3 ? 'mastered' : 'learning';
      } else {
        wrongCount += 1;
        streak = 0;
        status = 'learning';
      }

      const lastReviewed = new Date().toISOString();

      db.prepare(`
        INSERT INTO word_progress (word_id, status, correct_count, wrong_count, streak, last_reviewed)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(word_id) DO UPDATE SET
          status = excluded.status,
          correct_count = excluded.correct_count,
          wrong_count = excluded.wrong_count,
          streak = excluded.streak,
          last_reviewed = excluded.last_reviewed
      `).run(id, status, correctCount, wrongCount, streak, lastReviewed);

      res.json({
        success: true,
        progress: {
          word_id: id,
          status,
          correct_count: correctCount,
          wrong_count: wrongCount,
          streak,
          last_reviewed: lastReviewed
        }
      });
    } catch (err) {
      console.error('POST /api/progress error:', err);
      res.status(500).json({ error: 'Failed to update progress' });
    }
  });

  // POST /api/scores
  app.post('/api/scores', (req, res) => {
    try {
      const {
        gameMode,
        subMode = '',
        level = 'ALL',
        score = 0,
        correctAnswers = 0,
        totalQuestions = 0,
        accuracy = 0,
        durationSec = 0,
        resultMeta = {}
      } = req.body || {};

      if (!gameMode || typeof gameMode !== 'string') {
        return res.status(400).json({ error: 'gameMode is required' });
      }

      const metaString = typeof resultMeta === 'string'
        ? resultMeta
        : JSON.stringify(resultMeta || {});

      const info = db.prepare(`
        INSERT INTO game_scores (
          game_mode, sub_mode, level, score, correct_answers, total_questions, accuracy, duration_sec, result_meta
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        String(gameMode),
        String(subMode || ''),
        String(level || 'ALL'),
        Number(score) || 0,
        Number(correctAnswers) || 0,
        Number(totalQuestions) || 0,
        Number(accuracy) || 0,
        Number(durationSec) || 0,
        metaString
      );

      res.status(201).json({
        success: true,
        id: Number(info.lastInsertRowid)
      });
    } catch (err) {
      console.error('POST /api/scores error:', err);
      res.status(500).json({ error: 'Failed to save score' });
    }
  });

  // SPA fallback
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API endpoint not found' });
    }
    const indexPath = path.join(publicDir, 'index.html');
    if (fs.existsSync(indexPath)) {
      return res.sendFile(indexPath);
    }
    return next();
  });

  return app;
}

function startServer(port = process.env.PORT || 3000) {
  const db = getDatabase();
  const app = createApp(db);
  return app.listen(port, () => {
    console.log(`Vocab A1-B2 server running at http://localhost:${port}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { createApp, startServer };
