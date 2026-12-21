/**
 * Web Speech API Helper
 * Exposes window.SpeechHelper
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'vocab_accent';
  const VALID_ACCENTS = ['en-US', 'en-GB'];

  let currentAccent = 'en-US';
  try {
    const saved = global.localStorage.getItem(STORAGE_KEY);
    if (saved && VALID_ACCENTS.includes(saved)) {
      currentAccent = saved;
    }
  } catch (_) {
    // Ignore localStorage access errors
  }

  let cachedVoices = [];

  function loadVoices() {
    if (!('speechSynthesis' in global)) return [];
    cachedVoices = global.speechSynthesis.getVoices() || [];
    return cachedVoices;
  }

  if ('speechSynthesis' in global) {
    loadVoices();
    if (typeof global.speechSynthesis.addEventListener === 'function') {
      global.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    } else if ('onvoiceschanged' in global.speechSynthesis) {
      global.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  function pickVoice(accent) {
    const voices = cachedVoices.length ? cachedVoices : loadVoices();
    if (!voices.length) return null;

    const exact = voices.find((v) => v.lang && v.lang.toLowerCase() === accent.toLowerCase());
    if (exact) return exact;

    const langPrefix = accent.split('-')[0].toLowerCase();
    return voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(langPrefix)) || null;
  }

  const SpeechHelper = {
    setAccent(accent) {
      if (VALID_ACCENTS.includes(accent)) {
        currentAccent = accent;
        try {
          global.localStorage.setItem(STORAGE_KEY, accent);
        } catch (_) {
          // Ignore localStorage errors
        }
      }
      return currentAccent;
    },

    getAccent() {
      return currentAccent;
    },

    speak(text, rate = 1.0) {
      if (!text || !('speechSynthesis' in global) || typeof global.SpeechSynthesisUtterance !== 'function') {
        return false;
      }

      try {
        global.speechSynthesis.cancel();
        const utterance = new global.SpeechSynthesisUtterance(String(text).trim());
        utterance.lang = currentAccent;
        const parsedRate = Number(rate);
        utterance.rate = Number.isFinite(parsedRate) ? Math.min(2.0, Math.max(0.5, parsedRate)) : 1.0;

        const voice = pickVoice(currentAccent);
        if (voice) {
          utterance.voice = voice;
        }

        global.speechSynthesis.speak(utterance);
        return true;
      } catch (_) {
        return false;
      }
    },

    stop() {
      if ('speechSynthesis' in global) {
        try {
          global.speechSynthesis.cancel();
        } catch (_) {
          // Ignore cancel errors
        }
      }
    },
  };

  global.SpeechHelper = SpeechHelper;
})(window);
