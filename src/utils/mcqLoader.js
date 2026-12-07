import { getTodayKey } from './analytics';

let manifestPromise = null;
const setCache = new Map();

function resolveDataUrl(relativePath) {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = String(relativePath || '').replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

export async function loadManifest() {
  if (!manifestPromise) {
    manifestPromise = fetch(resolveDataUrl('data/manifest.json'))
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load MCQ manifest (HTTP ${res.status})`);
        return res.json();
      })
      .catch((err) => {
        manifestPromise = null;
        throw err;
      });
  }
  return manifestPromise;
}

export async function loadQuestionSet(setMeta) {
  if (!setMeta?.path) throw new Error('Invalid set path');
  if (setCache.has(setMeta.id)) {
    return setCache.get(setMeta.id);
  }
  const res = await fetch(resolveDataUrl(setMeta.path));
  if (!res.ok) throw new Error(`Failed to load set "${setMeta.title}" (HTTP ${res.status})`);
  const data = await res.json();
  const normalized = {
    ...data,
    meta: setMeta,
    questions: (data.questions || []).map((q, idx) => ({
      ...q,
      _uid: `${setMeta.id}-q${idx + 1}`,
      _sourceSetTitle: setMeta.title,
      _sourceCategory: setMeta.categoryLabel,
      _sourceSubject: setMeta.subject,
    })),
  };
  setCache.set(setMeta.id, normalized);
  return normalized;
}

// Mulberry32 deterministic PRNG so all participants in Daily Challenge or Live Group Test get identical questions & order
export function createRng(seedStr) {
  const s = String(seedStr || 'bpsc-seed');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleWithRng(arr, rng = Math.random) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Deterministically builds the EXACT same question list for every player in a Live Group Test room,
 * using only the shared `setIds`, `seed`, and `count` (zero heavy question payloads sent over MQTT!).
 */
export async function buildDeterministicGroupSet(manifest, { setIds = [], seed = 'live-1', count = 15, title = 'Live Group Test' } = {}) {
  if (!manifest?.sets?.length) throw new Error('Question bank not ready');
  const rng = createRng(seed);
  const byId = new Map(manifest.sets.map((s) => [s.id, s]));

  let selectedMetas = (Array.isArray(setIds) ? setIds : [])
    .map((id) => byId.get(id))
    .filter(Boolean);

  if (selectedMetas.length === 0) {
    selectedMetas = shuffleWithRng(manifest.sets, rng).slice(0, 6);
  }

  const loaded = await Promise.all(selectedMetas.map((meta) => loadQuestionSet(meta)));
  const rawPool = loaded.flatMap((d) => d.questions || []);
  const seenStems = new Set();
  const pool = [];
  for (const q of rawPool) {
    const key = String(q?.question || '').trim().toLowerCase().slice(0, 120);
    if (!key || seenStems.has(key)) continue;
    seenStems.add(key);
    pool.push(q);
  }
  const safeCount = Math.max(5, Math.min(Number(count) || 15, pool.length));
  const questions = shuffleWithRng(pool, rng).slice(0, safeCount);

  return {
    id: `group-${seed}`,
    title,
    questionCount: questions.length,
    questions,
  };
}

/**
 * Generates a balanced 20-MCQ Challenge pulling across Current Affairs, General Studies, and Chapters.
 * When `useDailySeed` is true, every student gets the exact same "Daily 20 Challenge" for today's date.
 */
export async function buildDailyChallengeSet(manifest, { useDailySeed = true, count = 20 } = {}) {
  const todayKey = getTodayKey();
  const rng = useDailySeed ? createRng(`bpsc-daily-${todayKey}`) : Math.random;

  const byCategory = {
    'current-affairs': manifest.sets.filter((s) => s.category === 'current-affairs'),
    lucent: manifest.sets.filter((s) => s.category === 'lucent'),
    chapters: manifest.sets.filter((s) => s.category === 'chapters'),
  };

  const chosenSets = [
    ...shuffleWithRng(byCategory['current-affairs'], rng).slice(0, 2),
    ...shuffleWithRng(byCategory.lucent, rng).slice(0, 3),
    ...shuffleWithRng(byCategory.chapters, rng).slice(0, 2),
  ];

  const loaded = await Promise.all(chosenSets.map((meta) => loadQuestionSet(meta)));

  const caPool = shuffleWithRng(
    loaded.filter((d) => d.meta.category === 'current-affairs').flatMap((d) => d.questions),
    rng,
  ).slice(0, 7);
  const gsPool = shuffleWithRng(
    loaded.filter((d) => d.meta.category === 'lucent').flatMap((d) => d.questions),
    rng,
  ).slice(0, 7);
  const chapterPool = shuffleWithRng(
    loaded.filter((d) => d.meta.category === 'chapters').flatMap((d) => d.questions),
    rng,
  ).slice(0, 6);

  const combined = shuffleWithRng([...caPool, ...gsPool, ...chapterPool], rng).slice(0, count);

  return {
    id: useDailySeed ? `daily-challenge-${todayKey}` : `random-challenge-${Date.now()}`,
    isDailyChallenge: useDailySeed,
    title: useDailySeed
      ? `Daily 20-MCQ Challenge (${todayKey}) · All-Subject Mix`
      : 'Quick 20-MCQ Random Practice Mix · GS & Current Affairs',
    subject: 'Mixed Exam Booster',
    categoryLabel: useDailySeed ? 'Daily Challenge' : 'Random Mix',
    questionCount: combined.length,
    questions: combined,
    meta: {
      id: 'daily-20-challenge',
      title: useDailySeed ? `Daily 20-MCQ Challenge (${todayKey})` : 'Random 20-MCQ Mix',
      sectionName: 'Daily Booster',
      chapterName: 'All-Subject Mixed Test',
      category: 'daily',
      categoryLabel: 'Daily Challenge',
      subject: 'GS, Bihar Special & Current Affairs 2026',
      questionCount: combined.length,
    },
  };
}
