/**
 * API Client for A1-B2 English Vocabulary App
 * Exposes window.API
 */
(function (global) {
  'use strict';

  async function request(url, options = {}) {
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    };

    const response = await fetch(url, config);
    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      const message =
        (data && typeof data === 'object' && (data.error || data.message)) ||
        `HTTP ${response.status}: ${response.statusText}`;
      throw new Error(message);
    }

    return data;
  }

  const API = {
    /**
     * Fetch words with optional filters:
     * { level, status, topicId, onlySingleAlpha, search, limit, random }
     */
    getWords(params = {}) {
      const query = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          query.set(key, String(value));
        }
      });
      const qs = query.toString();
      return request(`/api/words${qs ? `?${qs}` : ''}`);
    },

    /**
     * Fetch user-created topics with progress counts
     */
    getTopics() {
      return request('/api/topics');
    },

    /**
     * Create a new topic
     */
    createTopic({ name, description = '', defaultLevel = 'B1' }) {
      return request('/api/topics', {
        method: 'POST',
        body: JSON.stringify({ name, description, defaultLevel }),
      });
    },

    /**
     * Update a topic
     */
    updateTopic(id, payload) {
      return request(`/api/topics/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
    },

    /**
     * Delete a topic (optionally deleting its custom words)
     */
    deleteTopic(id, deleteWords = false) {
      return request(`/api/topics/${id}?deleteWords=${deleteWords ? 'true' : 'false'}`, {
        method: 'DELETE',
      });
    },

    /**
     * Add a single custom word (auto-enriches IPA, POS, level, example)
     */
    addWord(payload) {
      return request('/api/words', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },

    /**
     * Bulk add custom words from rawText or items array
     */
    bulkAddWords(payload) {
      return request('/api/words/bulk', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },

    /**
     * Update an existing word
     */
    updateWord(id, payload) {
      return request(`/api/words/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    },

    /**
     * Delete a custom word
     */
    deleteWord(id) {
      return request(`/api/words/${id}`, {
        method: 'DELETE',
      });
    },

    /**
     * Fetch dashboard stats, level progress, high scores, recent scores, and leaderboard
     */
    getStats() {
      return request('/api/stats');
    },

    /**
     * Save learning progress for a word
     * @param {{ wordId: number, isCorrect?: boolean, markMastered?: boolean }} payload
     */
    saveProgress({ wordId, isCorrect, markMastered }) {
      const body = { wordId };
      if (isCorrect !== undefined) body.isCorrect = isCorrect;
      if (markMastered !== undefined) body.markMastered = markMastered;
      return request('/api/progress', {
        method: 'POST',
        body: JSON.stringify(body),
      });
    },

    /**
     * Save a completed game session score
     */
    saveScore({
      gameMode,
      subMode,
      level,
      score,
      correctAnswers,
      totalQuestions,
      accuracy,
      durationSec,
      resultMeta,
    }) {
      return request('/api/scores', {
        method: 'POST',
        body: JSON.stringify({
          gameMode,
          subMode,
          level,
          score,
          correctAnswers,
          totalQuestions,
          accuracy,
          durationSec,
          resultMeta,
        }),
      });
    },
  };

  global.API = API;
})(window);
