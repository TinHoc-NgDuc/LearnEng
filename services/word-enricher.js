'use strict';

const VALID_LEVELS = ['A1', 'A2', 'B1', 'B2'];
const DICT_TIMEOUT_MS = 4000;

const POS_MAP = {
  noun: 'n.',
  verb: 'v.',
  adjective: 'adj.',
  adverb: 'adv.',
  pronoun: 'pron.',
  preposition: 'prep.',
  conjunction: 'conj.',
  interjection: 'interj.',
  determiner: 'det.',
  abbreviation: 'abbr.',
  phrase: 'phr.',
  idiom: 'idm.'
};

function normalizePos(rawPos, cleanWord) {
  if (!rawPos || typeof rawPos !== 'string') {
    return cleanWord && cleanWord.includes(' ') ? 'phr.' : 'n.';
  }
  const lower = rawPos.trim().toLowerCase();
  if (POS_MAP[lower]) return POS_MAP[lower];
  return lower.endsWith('.') ? lower : `${lower}.`;
}

function normalizeLevel(rawLevel, fallback = 'B1') {
  const upper = String(rawLevel || '').trim().toUpperCase();
  if (VALID_LEVELS.includes(upper)) return upper;
  const fb = String(fallback || 'B1').trim().toUpperCase();
  return VALID_LEVELS.includes(fb) ? fb : 'B1';
}

function normalizeIpa(rawIpa) {
  const trimmed = String(rawIpa || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && trimmed.endsWith('/')) return trimmed;
  return `/${trimmed.replace(/^\/+|\/+$/g, '')}/`;
}

function buildFallbackExample(cleanWord, topicName) {
  const topicText = topicName && String(topicName).trim()
    ? String(topicName).trim()
    : 'this topic';
  return `We often use "${cleanWord}" when talking about ${topicText}.`;
}

function lookupLocalWord(db, cleanWord) {
  if (!db || !cleanWord) return null;
  try {
    const row = db.prepare(`
      SELECT ipa, pos, level, example
      FROM words
      WHERE LOWER(clean_word) = LOWER(?)
        AND (ipa != '' OR example != '')
      ORDER BY is_custom ASC, id ASC
      LIMIT 1
    `).get(cleanWord);
    return row || null;
  } catch (_) {
    return null;
  }
}

async function fetchFromDictionaryApi(cleanWord) {
  if (!cleanWord || /\s/.test(cleanWord)) return null;
  if (typeof fetch !== 'function') return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DICT_TIMEOUT_MS);

  try {
    const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleanWord.toLowerCase())}`;
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) return null;

    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) return null;

    let ipa = '';
    let pos = '';
    let example = '';

    for (const entry of data) {
      if (!ipa) {
        if (entry.phonetic && String(entry.phonetic).trim()) {
          ipa = String(entry.phonetic).trim();
        } else if (Array.isArray(entry.phonetics)) {
          const withText = entry.phonetics.find((p) => p && p.text && String(p.text).trim());
          if (withText) ipa = String(withText.text).trim();
        }
      }

      if (Array.isArray(entry.meanings)) {
        for (const meaning of entry.meanings) {
          if (!pos && meaning && meaning.partOfSpeech) {
            pos = String(meaning.partOfSpeech).trim();
          }
          if (!example && Array.isArray(meaning.definitions)) {
            const withExample = meaning.definitions.find((d) => d && d.example && String(d.example).trim());
            if (withExample) example = String(withExample.example).trim();
          }
        }
      }

      if (ipa && pos && example) break;
    }

    if (!ipa && !pos && !example) return null;
    return {
      ipa: ipa ? normalizeIpa(ipa) : '',
      pos: pos ? normalizePos(pos, cleanWord) : '',
      example
    };
  } catch (_) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Enrich a vocabulary entry by filling missing ipa, pos, level, and example.
 * Priority: user-provided > local DB cache > dictionaryapi.dev > smart fallback.
 */
async function enrichWordData(input, db, options = {}) {
  const skipNetwork = Boolean(options.skipNetwork);
  const cleanWord = String(input.cleanWord || input.word || '').trim();
  const meaning = String(input.meaning || '').trim();
  const senseNote = String(input.senseNote || input.sense_note || '').trim();
  const topicName = String(input.topicName || '').trim();
  const defaultLevel = normalizeLevel(input.defaultLevel, 'B1');

  let ipa = normalizeIpa(input.ipa);
  let pos = input.pos ? normalizePos(input.pos, cleanWord) : '';
  let level = input.level ? normalizeLevel(input.level, defaultLevel) : '';
  let example = String(input.example || '').trim();

  let source = 'user';

  // 1. Check local SQLite cache if any field is missing
  if (!ipa || !pos || !level || !example) {
    const local = lookupLocalWord(db, cleanWord);
    if (local) {
      if (!ipa && local.ipa) ipa = normalizeIpa(local.ipa);
      if (!pos && local.pos) pos = String(local.pos).trim();
      if (!level && local.level) level = normalizeLevel(local.level, defaultLevel);
      if (!example && local.example) example = String(local.example).trim();
      source = 'local';
    }
  }

  // 2. Fetch from dictionaryapi.dev if still missing ipa/pos/example
  if (!skipNetwork && (!ipa || !pos || !example)) {
    const remote = await fetchFromDictionaryApi(cleanWord);
    if (remote) {
      if (!ipa && remote.ipa) ipa = remote.ipa;
      if (!pos && remote.pos) pos = remote.pos;
      if (!example && remote.example) example = remote.example;
      source = source === 'local' ? 'local+dict' : 'dict';
    }
  }

  // 3. Smart fallbacks so all games (including cloze/IPA) keep working cleanly
  if (!level) level = defaultLevel;
  if (!pos) pos = normalizePos('', cleanWord);
  if (!example) example = buildFallbackExample(cleanWord, topicName);

  return {
    clean_word: cleanWord,
    sense_note: senseNote,
    meaning,
    ipa,
    pos,
    level,
    example,
    enriched_source: source
  };
}

/**
 * Enrich an array of word items with bounded concurrency.
 */
async function enrichBatch(items, db, concurrency = 5, options = {}) {
  if (!Array.isArray(items) || items.length === 0) return [];
  const results = new Array(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const idx = cursor;
      cursor += 1;
      results[idx] = await enrichWordData(items[idx], db, options);
    }
  }

  const workerCount = Math.min(Math.max(1, concurrency), items.length);
  const workers = [];
  for (let i = 0; i < workerCount; i++) {
    workers.push(worker());
  }
  await Promise.all(workers);
  return results;
}

/**
 * Parse raw pasted bulk text into [{ cleanWord, meaning }] items.
 * Supports: JSON array, tab-separated, "word - meaning", "word : meaning", "word | meaning".
 */
function parseBulkText(rawText) {
  const text = String(rawText || '').trim();
  if (!text) return [];

  if (text.startsWith('[')) {
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => ({
            cleanWord: String(item.cleanWord || item.clean_word || item.word || '').trim(),
            meaning: String(item.meaning || item.vietnamese || '').trim(),
            ipa: item.ipa || '',
            pos: item.pos || '',
            level: item.level || '',
            example: item.example || '',
            senseNote: item.senseNote || item.sense_note || ''
          }))
          .filter((item) => item.cleanWord && item.meaning);
      }
    } catch (_) {
      // fall through to line-by-line parser
    }
  }

  const lines = text.split(/\r?\n/);
  const items = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    let parts = null;
    if (line.includes('\t')) {
      parts = line.split('\t');
    } else if (line.includes('|')) {
      parts = line.split('|');
    } else if (/\s+[-–—]\s+/.test(line)) {
      parts = line.split(/\s+[-–—]\s+/);
    } else if (line.includes(':')) {
      parts = line.split(':');
    } else if (line.includes('-')) {
      parts = line.split('-');
    }

    if (!parts || parts.length < 2) continue;
    const cleanWord = parts[0].trim();
    const meaning = parts.slice(1).join(' - ').trim();
    if (cleanWord && meaning) {
      items.push({ cleanWord, meaning });
    }
  }

  return items;
}

module.exports = {
  normalizePos,
  normalizeLevel,
  normalizeIpa,
  buildFallbackExample,
  enrichWordData,
  enrichBatch,
  parseBulkText
};
