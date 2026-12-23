const path = require('path');
const fs = require('fs');
const express = require('express');
const { getDatabase } = require('./db/database');

const VALID_LEVELS = ['A1', 'A2', 'B1', 'B2'];
const VALID_STATUSES = ['new', 'learning', 'mastered'];
const SINGLE_ALPHA_RE = /^[a-zA-Z]+$/;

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
          COALESCE(wp.status, 'new') AS status,
          COALESCE(wp.correct_count, 0) AS correct_count,
          COALESCE(wp.wrong_count, 0) AS wrong_count,
          COALESCE(wp.streak, 0) AS streak,
          wp.last_reviewed
        FROM words w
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
          w.ipa.toLowerCase().includes(search)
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
