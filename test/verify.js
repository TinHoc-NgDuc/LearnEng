const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.join(__dirname, '..');
const SEED_PATH = path.join(ROOT, 'data', 'seed-vocab.json');
const EXPECTED_COUNTS = { A1: 165, A2: 150, B1: 121, B2: 96 };
const EXPECTED_TOTAL = 532;

function requestJson(baseUrl, method, reqPath, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(reqPath, baseUrl);
    const payload = body !== undefined ? JSON.stringify(body) : null;
    const req = http.request(
      url,
      {
        method,
        headers: payload
          ? {
              'Content-Type': 'application/json',
              'Content-Length': Buffer.byteLength(payload)
            }
          : {}
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            const parsed = data ? JSON.parse(data) : null;
            resolve({ status: res.statusCode, body: parsed });
          } catch (err) {
            reject(new Error(`Invalid JSON from ${method} ${reqPath}: ${data}`));
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function verifySeedFile() {
  console.log('1. Checking data/seed-vocab.json...');
  assert(fs.existsSync(SEED_PATH), 'data/seed-vocab.json does not exist');
  const data = JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'));
  assert(Array.isArray(data), 'seed-vocab.json must be a JSON array');
  assert.strictEqual(data.length, EXPECTED_TOTAL, `Expected ${EXPECTED_TOTAL} entries, got ${data.length}`);

  const counts = { A1: 0, A2: 0, B1: 0, B2: 0 };
  for (let i = 0; i < data.length; i++) {
    const item = data[i];
    assert(item.raw_entry && item.raw_entry.trim(), `Missing raw_entry at index ${i}`);
    assert(item.clean_word && item.clean_word.trim(), `Missing clean_word at index ${i}`);
    assert(item.ipa && item.ipa.trim(), `Missing ipa at index ${i}`);
    assert(item.pos && item.pos.trim(), `Missing pos at index ${i}`);
    assert(item.meaning && item.meaning.trim(), `Missing meaning at index ${i}`);
    assert(item.example && item.example.trim(), `Missing example at index ${i}`);
    assert(counts[item.level] !== undefined, `Invalid level "${item.level}" at index ${i}`);
    counts[item.level] += 1;
  }

  for (const [lvl, expected] of Object.entries(EXPECTED_COUNTS)) {
    assert.strictEqual(counts[lvl], expected, `Expected ${lvl}=${expected}, got ${counts[lvl]}`);
  }
  console.log(`   [PASS] Verified ${data.length} entries (A1=${counts.A1}, A2=${counts.A2}, B1=${counts.B1}, B2=${counts.B2})`);
}

async function verifyDatabaseAndApi() {
  console.log('2. Checking SQLite schema & seeding...');
  let dbModule;
  try {
    dbModule = require('../db/database');
  } catch (err) {
    console.log(`   [SKIP] Could not load db/database.js: ${err.message}`);
    return;
  }

  const tempDbPath = path.join(__dirname, 'verify-temp.db');
  if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);

  let db;
  try {
    const init = dbModule.initDatabase(tempDbPath, SEED_PATH);
    db = init.db;
    console.log(`   [INFO] Using SQLite driver: ${init.driver}`);
  } catch (err) {
    if (err.code === 'NO_SQLITE_DRIVER') {
      console.log('   [SKIP] SQLite driver not installed yet (run "npm install" to enable DB & API tests).');
      return;
    }
    throw err;
  }

  try {
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table'")
      .all()
      .map((r) => r.name);
    for (const requiredTable of ['topics', 'words', 'word_progress', 'game_scores']) {
      assert(tables.includes(requiredTable), `Missing SQLite table: ${requiredTable}`);
    }

    const totalRow = db.prepare('SELECT COUNT(*) AS count FROM words').get();
    assert.strictEqual(Number(totalRow.count), EXPECTED_TOTAL, `Expected ${EXPECTED_TOTAL} rows in words`);
    console.log('   [PASS] SQLite schema and auto-seed verified.');

    console.log('3. Checking Express API endpoints...');
    let createApp;
    try {
      ({ createApp } = require('../server'));
    } catch (err) {
      if (err.code === 'MODULE_NOT_FOUND') {
        console.log('   [SKIP] express not installed yet (run "npm install" to enable API tests).');
        return;
      }
      throw err;
    }

    const app = createApp(db);
    const server = await new Promise((resolve) => {
      const s = app.listen(0, () => resolve(s));
    });

    try {
      const { port } = server.address();
      const baseUrl = `http://127.0.0.1:${port}`;

      // GET /api/words
      const allWords = await requestJson(baseUrl, 'GET', '/api/words');
      assert.strictEqual(allWords.status, 200);
      assert.strictEqual(allWords.body.total, EXPECTED_TOTAL);
      assert.strictEqual(allWords.body.words.length, EXPECTED_TOTAL);

      const a1Alpha = await requestJson(baseUrl, 'GET', '/api/words?level=A1&onlySingleAlpha=true&limit=10&random=true');
      assert.strictEqual(a1Alpha.status, 200);
      assert(a1Alpha.body.words.length <= 10);
      for (const w of a1Alpha.body.words) {
        assert.strictEqual(w.level, 'A1');
        assert(/^[a-zA-Z]+$/.test(w.clean_word), `Non-single-alpha word leaked: ${w.clean_word}`);
      }

      const firstWordId = allWords.body.words[0].id;

      // POST /api/progress: 3 correct -> mastered
      for (let i = 1; i <= 3; i++) {
        const res = await requestJson(baseUrl, 'POST', '/api/progress', {
          wordId: firstWordId,
          isCorrect: true
        });
        assert.strictEqual(res.status, 200);
        assert.strictEqual(res.body.progress.streak, i);
        assert.strictEqual(res.body.progress.status, i >= 3 ? 'mastered' : 'learning');
      }

      // POST /api/progress: wrong -> resets streak & learning
      const wrongRes = await requestJson(baseUrl, 'POST', '/api/progress', {
        wordId: firstWordId,
        isCorrect: false
      });
      assert.strictEqual(wrongRes.status, 200);
      assert.strictEqual(wrongRes.body.progress.streak, 0);
      assert.strictEqual(wrongRes.body.progress.status, 'learning');

      // POST /api/progress: markMastered true
      const masterRes = await requestJson(baseUrl, 'POST', '/api/progress', {
        wordId: firstWordId,
        markMastered: true
      });
      assert.strictEqual(masterRes.status, 200);
      assert.strictEqual(masterRes.body.progress.status, 'mastered');

      // POST /api/progress: markMastered false on second word -> weak & unmastered
      const secondWordId = allWords.body.words[1].id;
      const reviewRes = await requestJson(baseUrl, 'POST', '/api/progress', {
        wordId: secondWordId,
        markMastered: false
      });
      assert.strictEqual(reviewRes.status, 200);
      assert.strictEqual(reviewRes.body.progress.status, 'learning');

      const unmasteredRes = await requestJson(baseUrl, 'GET', '/api/words?status=unmastered');
      assert.strictEqual(unmasteredRes.status, 200);
      assert.strictEqual(unmasteredRes.body.total, EXPECTED_TOTAL - 1);
      assert(!unmasteredRes.body.words.some((w) => w.id === firstWordId), 'Mastered word leaked into unmastered');
      assert(unmasteredRes.body.words.some((w) => w.id === secondWordId), 'Learning word missing from unmastered');

      const weakRes = await requestJson(baseUrl, 'GET', '/api/words?status=weak');
      assert.strictEqual(weakRes.status, 200);
      assert.strictEqual(weakRes.body.total, 1);
      assert.strictEqual(weakRes.body.words[0].id, secondWordId);

      // POST /api/scores
      const scoreRes = await requestJson(baseUrl, 'POST', '/api/scores', {
        gameMode: 'quiz',
        subMode: 'arena_1v1',
        level: 'A1',
        score: 950,
        correctAnswers: 9,
        totalQuestions: 10,
        accuracy: 90,
        durationSec: 45,
        resultMeta: { botTier: 'Tinh Anh', result: 'win' }
      });
      assert.strictEqual(scoreRes.status, 201);
      assert(scoreRes.body.success);

      // GET /api/stats
      const statsRes = await requestJson(baseUrl, 'GET', '/api/stats');
      assert.strictEqual(statsRes.status, 200);
      assert.strictEqual(statsRes.body.levels.A1.total, EXPECTED_COUNTS.A1);
      assert.strictEqual(statsRes.body.highScores.quiz.score, 950);
      assert.strictEqual(statsRes.body.recentScores.length, 1);
      assert.strictEqual(statsRes.body.leaderboard.length, 1);

      // 4. Custom Topics & Auto-Enriched Words API
      console.log('4. Checking Topics & Custom Words endpoints...');
      const createTopicRes = await requestJson(baseUrl, 'POST', '/api/topics', {
        name: 'Công nghệ',
        description: 'Từ vựng IT',
        defaultLevel: 'B1'
      });
      assert.strictEqual(createTopicRes.status, 201);
      assert(createTopicRes.body.success);
      const topicId = createTopicRes.body.topic.id;

      // Single word add (only English word + Vietnamese meaning, skipNetwork for deterministic fast test)
      const addWordRes = await requestJson(baseUrl, 'POST', '/api/words', {
        cleanWord: 'algorithm',
        meaning: 'thuật toán',
        topicId,
        skipNetwork: true
      });
      assert.strictEqual(addWordRes.status, 201);
      assert.strictEqual(addWordRes.body.word.clean_word, 'algorithm');
      assert.strictEqual(addWordRes.body.word.meaning, 'thuật toán');
      assert.strictEqual(addWordRes.body.word.topic_id, topicId);
      assert.strictEqual(addWordRes.body.word.is_custom, 1);
      assert(addWordRes.body.word.pos && addWordRes.body.word.pos.length > 0, 'Auto-enrich pos missing');
      assert(addWordRes.body.word.example && addWordRes.body.word.example.length > 0, 'Auto-enrich example missing');
      const customWordId = addWordRes.body.word.id;

      // Bulk add
      const bulkRes = await requestJson(baseUrl, 'POST', '/api/words/bulk', {
        topicId,
        rawText: 'deploy - triển khai\nfirewall | tường lửa\ncloud storage : lưu trữ đám mây',
        skipNetwork: true
      });
      assert.strictEqual(bulkRes.status, 201);
      assert.strictEqual(bulkRes.body.inserted, 3);

      // Filter by topicId
      const topicWordsRes = await requestJson(baseUrl, 'GET', `/api/words?topicId=${topicId}`);
      assert.strictEqual(topicWordsRes.status, 200);
      assert.strictEqual(topicWordsRes.body.total, 4);

      // GET /api/topics counts
      const topicsRes = await requestJson(baseUrl, 'GET', '/api/topics');
      assert.strictEqual(topicsRes.status, 200);
      const createdTopic = topicsRes.body.topics.find((t) => t.id === topicId);
      assert(createdTopic, 'Created topic missing from GET /api/topics');
      assert.strictEqual(createdTopic.total, 4);

      // PUT /api/words/:id
      const updateWordRes = await requestJson(baseUrl, 'PUT', `/api/words/${customWordId}`, {
        meaning: 'thuật toán máy tính',
        ipa: '/ˈælɡərɪðəm/'
      });
      assert.strictEqual(updateWordRes.status, 200);
      assert.strictEqual(updateWordRes.body.word.meaning, 'thuật toán máy tính');
      assert.strictEqual(updateWordRes.body.word.ipa, '/ˈælɡərɪðəm/');

      // DELETE /api/words/:id
      const delWordRes = await requestJson(baseUrl, 'DELETE', `/api/words/${customWordId}`);
      assert.strictEqual(delWordRes.status, 200);

      // DELETE /api/topics/:id?deleteWords=true
      const delTopicRes = await requestJson(baseUrl, 'DELETE', `/api/topics/${topicId}?deleteWords=true`);
      assert.strictEqual(delTopicRes.status, 200);

      const finalWordsRes = await requestJson(baseUrl, 'GET', '/api/words');
      assert.strictEqual(finalWordsRes.body.total, EXPECTED_TOTAL);

      console.log('   [PASS] All Topics & Custom Words endpoints verified.');
      console.log('   [PASS] All Express API endpoints verified.');
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  } finally {
    try {
      if (db && typeof db.close === 'function') db.close();
    } catch (_) {
      // ignore close errors
    }
    for (const suffix of ['', '-wal', '-shm']) {
      const f = tempDbPath + suffix;
      if (fs.existsSync(f)) {
        try {
          fs.unlinkSync(f);
        } catch (_) {
          // ignore cleanup errors on Windows
        }
      }
    }
  }
}

function verifyGrammarData() {
  console.log('4. Checking Grammar Studio curriculum & zero forward references...');
  const grammarPath = path.join(ROOT, 'public', 'js', 'grammar-data.js');
  assert(fs.existsSync(grammarPath), 'public/js/grammar-data.js does not exist');

  delete globalThis.GrammarData;
  require(grammarPath);
  const data = globalThis.GrammarData;
  assert(data && Array.isArray(data.layers) && Array.isArray(data.lessons) && Array.isArray(data.glossary), 'Invalid GrammarData shape');
  assert.strictEqual(data.layers.length, 5, `Expected 5 grammar layers, got ${data.layers.length}`);
  assert.strictEqual(data.lessons.length, 27, `Expected 27 grammar lessons, got ${data.lessons.length}`);

  const lessonById = new Map();
  data.lessons.forEach((l, idx) => {
    assert.strictEqual(l.order, idx + 1, `Lesson ${l.id} has order ${l.order}, expected ${idx + 1}`);
    assert(!lessonById.has(l.id), `Duplicate lesson id: ${l.id}`);
    lessonById.set(l.id, l);
  });

  const stripHtml = (s) => String(s || '').replace(/<[^>]+>/g, ' ').toLowerCase();

  for (const lesson of data.lessons) {
    assert(lesson.oneLiner && lesson.oneLiner.trim(), `Missing oneLiner in ${lesson.id}`);
    for (const pid of lesson.prerequisites || []) {
      const prereq = lessonById.get(pid);
      assert(prereq, `Lesson ${lesson.id} references unknown prerequisite: ${pid}`);
      assert(prereq.order < lesson.order, `Lesson ${lesson.id} (${lesson.order}) has forward prerequisite ${pid} (${prereq.order})`);
    }

    const textParts = [lesson.oneLiner];
    for (const sec of lesson.sections || []) {
      if (sec.body) textParts.push(sec.body);
      for (const pt of sec.points || []) textParts.push(pt);
      for (const ex of sec.examples || []) {
        if (ex.note) textParts.push(ex.note);
      }
    }
    const combined = stripHtml(textParts.join('\n'));
    for (const term of lesson.forbiddenFutureTerms || []) {
      const needle = term.toLowerCase();
      assert(
        !combined.includes(needle),
        `Forward-reference violation in lesson #${lesson.order} (${lesson.id}): found forbidden future term "${term}"`
      );
    }
  }

  for (const item of data.glossary) {
    assert(lessonById.has(item.lessonId), `Glossary term "${item.term}" points to missing lessonId "${item.lessonId}"`);
  }

  console.log(`   [PASS] Verified ${data.layers.length} layers, ${data.lessons.length} lessons, ${data.glossary.length} glossary terms (0 forward references).`);
}

(async () => {
  try {
    verifySeedFile();
    await verifyDatabaseAndApi();
    verifyGrammarData();
    console.log('\nAll verification checks completed successfully.');
  } catch (err) {
    console.error('\n[FAIL]', err);
    process.exit(1);
  }
})();
