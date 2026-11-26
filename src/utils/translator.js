/**
 * 100% Free Client-Side Hindi -> English MCQ Translator
 * Uses Google Translate's CORS-enabled free endpoint with MyMemory fallback
 * and persistent localStorage caching so translated questions appear instantly.
 */

const CACHE_KEY = 'bez_en_mcq_cache_v1';
const SEP = '\n[[[QSEP]]]\n';
const memoryCache = new Map();

function loadPersistedCache() {
  if (memoryCache.size > 0) return;
  try {
    const raw = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    if (raw && typeof raw === 'object') {
      for (const [k, v] of Object.entries(raw)) {
        memoryCache.set(k, v);
      }
    }
  } catch {
    // ignore storage errors
  }
}

function savePersistedCache() {
  try {
    // Keep cache bounded to most recent 400 questions (~200KB)
    const entries = [...memoryCache.entries()].slice(-400);
    const obj = Object.fromEntries(entries);
    localStorage.setItem(CACHE_KEY, JSON.stringify(obj));
  } catch {
    // ignore quota errors
  }
}

function getQuestionCacheKey(q) {
  return String(q?._uid || q?.question || '').slice(0, 120);
}

async function translateChunkHiToEn(text) {
  const clean = String(text || '').trim();
  if (!clean) return '';

  // Primary: Google Translate public free endpoint (verified CORS *)
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=hi&tl=en&dt=t&q=${encodeURIComponent(clean)}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.[0])) {
        const joined = data[0].map((part) => (Array.isArray(part) ? part[0] : '')).join('');
        if (joined.trim()) return joined.trim();
      }
    }
  } catch {
    // fall through to MyMemory
  }

  // Fallback: MyMemory free translation API
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean.slice(0, 480))}&langpair=hi|en`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const translated = data?.responseData?.translatedText;
      if (translated && typeof translated === 'string') return translated.trim();
    }
  } catch {
    // fall through to original text
  }

  return clean;
}

export function getCachedEnglishQuestion(q) {
  loadPersistedCache();
  const key = getQuestionCacheKey(q);
  return key ? memoryCache.get(key) || null : null;
}

/**
 * Translates a single MCQ (question, options A-D, explanation) from Hindi to English in 1 batched request!
 */
export async function translateQuestionToEnglish(q) {
  if (!q) return null;
  loadPersistedCache();
  const key = getQuestionCacheKey(q);
  if (key && memoryCache.has(key)) {
    return memoryCache.get(key);
  }

  const parts = [
    q.question || '',
    q.options?.A || '',
    q.options?.B || '',
    q.options?.C || '',
    q.options?.D || '',
    q.hindiExplanation || '',
  ];

  // Join with unique delimiter so the entire question translates in a single ~120ms request
  const combined = parts.join(SEP);
  const rawTranslated = await translateChunkHiToEn(combined);
  let split = rawTranslated.split(/\s*\[\[\[?\s*QSEP\s*\]?\]\]\s*/i);

  // If delimiter got altered, translate fields cleanly in parallel
  if (split.length < 5) {
    split = await Promise.all(parts.map((p) => (p ? translateChunkHiToEn(p) : Promise.resolve(''))));
  }

  const translatedObj = {
    question: (split[0] || q.question || '').trim(),
    options: {
      A: (split[1] || q.options?.A || '').trim(),
      B: (split[2] || q.options?.B || '').trim(),
      C: (split[3] || q.options?.C || '').trim(),
      D: (split[4] || q.options?.D || '').trim(),
    },
    explanation: (split[5] || q.hindiExplanation || '').trim(),
  };

  if (key) {
    memoryCache.set(key, translatedObj);
    savePersistedCache();
  }
  return translatedObj;
}
