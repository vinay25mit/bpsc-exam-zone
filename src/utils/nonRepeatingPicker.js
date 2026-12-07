import { loadQuestionSet, createRng, shuffleWithRng } from './mcqLoader';
import { loadSeenKeys, markSeenKeys, resetSeenKeys } from './learnStorage';

/**
 * Computes a compact, collision-resistant 64-bit key (two 32-bit FNV-1a hashes)
 * for any bilingual/Devanagari MCQ stem + correct answer so seen sets stay tiny.
 */
export function normalizeQuestionKey(q) {
  const stem = String(q?.question || q?.statement || q?.assertion || '')
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]+/gu, ' ')
    .trim();
  const optA = String(q?.options?.A || q?.options?.[0] || '').toLowerCase().trim().slice(0, 32);
  const input = `${stem}|${optA}`;

  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + ((i & 7) << 3);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `q_${(h1 >>> 0).toString(36)}_${(h2 >>> 0).toString(36)}`;
}

/**
 * Picks `count` unseen items from a static bank cleanly across sessions & reloads.
 * Resets the seen pool ONLY once all matching items have been exhausted.
 */
export function pickUnseenBankItems(bank, count, poolKey, getKey, filterFn = null) {
  const eligible = filterFn ? bank.filter(filterFn) : bank;
  const activePool = eligible.length >= count ? eligible : bank;
  const activePoolKey = eligible.length >= count ? poolKey : `${poolKey}__fallback`;

  let seen = loadSeenKeys(activePoolKey);
  let unseen = activePool.filter((item) => !seen.has(String(getKey(item))));

  let cycleReset = false;
  if (unseen.length < count && activePool.length > 0) {
    // Only reset once we truly run below one round's worth of unseen items
    // First take whatever unseen items remain, then reset and top up without duplicating this round
    const remainingUnseen = shuffleWithRng([...unseen]);
    const takenIds = new Set(remainingUnseen.map((item) => String(getKey(item))));
    resetSeenKeys(activePoolKey);
    cycleReset = true;
    const needed = Math.max(0, count - remainingUnseen.length);
    const freshPool = shuffleWithRng(
      activePool.filter((item) => !takenIds.has(String(getKey(item)))),
    ).slice(0, needed);
    const chosen = [...remainingUnseen, ...freshPool];
    markSeenKeys(activePoolKey, chosen.map((item) => String(getKey(item))));
    return { items: chosen, cycleReset, totalPool: activePool.length };
  }

  const chosen = shuffleWithRng(unseen).slice(0, count);
  markSeenKeys(activePoolKey, chosen.map((item) => String(getKey(item))));
  return { items: chosen, cycleReset, totalPool: activePool.length };
}

/**
 * Matches a manifest set metadata object against an arcade topic id.
 */
export function doesSetMatchTopic(setMeta, topicId) {
  if (!topicId || topicId === 'all') return true;
  const hay = `${setMeta.topic || ''} ${setMeta.subject || ''} ${setMeta.title || ''} ${setMeta.category || ''}`.toLowerCase();
  if (topicId === 'history') {
    return /history|इतिहास|ancient|medieval|modern|art and culture/.test(hay);
  }
  if (topicId === 'polity') {
    return /polity|constitution|संविधान|राजव्यवस्था/.test(hay);
  }
  if (topicId === 'geography') {
    return /geography|भूगोल/.test(hay);
  }
  if (topicId === 'science') {
    return /physics|chemistry|biology|science|विज्ञान|भौतिक|रसायन|जीव/.test(hay);
  }
  if (topicId === 'economy') {
    return /econom|अर्थव्यवस्था|budget|अर्थशास्त्र/.test(hay);
  }
  if (topicId === 'bihar') {
    return /bihar|बिहार/.test(hay) || setMeta.category === 'current-affairs';
  }
  if (topicId === 'current') {
    return setMeta.category === 'current-affairs' || /2026|current affairs|करंट अफेयर्स/.test(hay);
  }
  return true;
}

/**
 * Loads `count` strictly unseen, deduplicated MCQs for `topicId` across ALL matching
 * JSON files in `manifest.sets`. Tracks seen stems in persistent scoped storage AND
 * in-memory `sessionExclude` so repeated plays across levels NEVER repeat questions.
 */
export async function loadNonRepeatingTopicQuestions(
  manifest,
  {
    topicId = 'all',
    difficulty = null,
    count = 8,
    poolKey = `mcq_${topicId || 'all'}`,
    sessionExclude = null,
    inferDifficulty = null,
  } = {},
) {
  if (!manifest?.sets?.length) throw new Error('Question bank not ready');

  const matchingSets = manifest.sets.filter((s) => doesSetMatchTopic(s, topicId));
  const candidateSets = matchingSets.length > 0 ? matchingSets : manifest.sets;
  const seen = loadSeenKeys(poolKey);
  const localSeen = new Set(seen);
  if (sessionExclude) {
    for (const k of sessionExclude) localSeen.add(k);
  }

  const rng = createRng(`${Date.now()}_${Math.random()}`);
  const orderedSets = shuffleWithRng(candidateSets, rng);

  const preferred = [];
  const secondary = [];
  const roundStemGuard = new Set();

  // Scan sets in small parallel batches until we have plenty of unseen items
  const BATCH_SIZE = 4;
  for (let i = 0; i < orderedSets.length; i += BATCH_SIZE) {
    const batch = orderedSets.slice(i, i + BATCH_SIZE);
    const loaded = await Promise.all(batch.map((m) => loadQuestionSet(m).catch(() => null)));

    for (const ds of loaded) {
      if (!ds?.questions?.length) continue;
      for (const q of shuffleWithRng(ds.questions, rng)) {
        const key = normalizeQuestionKey(q);
        if (roundStemGuard.has(key) || localSeen.has(key)) continue;
        roundStemGuard.add(key);

        if (difficulty && inferDifficulty) {
          if (inferDifficulty(q) === difficulty) {
            preferred.push({ q, key });
          } else {
            secondary.push({ q, key });
          }
        } else {
          preferred.push({ q, key });
        }
      }
    }

    if (preferred.length >= count) break;
    // Also stop early once combined unseen items exceed 3x count after scanning >= 8 sets
    if (i >= 8 && preferred.length + secondary.length >= count * 2) break;
  }

  let picked = [...preferred.slice(0, count)];
  if (picked.length < count) {
    picked = [...picked, ...secondary.slice(0, count - picked.length)];
  }

  let cycleReset = false;
  if (picked.length < count) {
    // Pool genuinely exhausted! Reset persisted seen keys (keeping already-picked items this round out)
    const takenThisRound = new Set(picked.map((p) => p.key));
    resetSeenKeys(poolKey);
    cycleReset = true;

    const freshFallback = [];
    for (const meta of orderedSets.slice(0, 6)) {
      try {
        const ds = await loadQuestionSet(meta);
        for (const q of shuffleWithRng(ds?.questions || [], rng)) {
          const key = normalizeQuestionKey(q);
          if (takenThisRound.has(key)) continue;
          takenThisRound.add(key);
          freshFallback.push({ q, key });
          if (picked.length + freshFallback.length >= count) break;
        }
      } catch {
        // skip
      }
      if (picked.length + freshFallback.length >= count) break;
    }
    picked = [...picked, ...freshFallback].slice(0, count);
  }

  const chosenKeys = picked.map((p) => p.key);
  markSeenKeys(poolKey, chosenKeys);
  if (sessionExclude) {
    for (const k of chosenKeys) sessionExclude.add(k);
  }

  return {
    questions: picked.map((p) => p.q),
    chosenKeys,
    cycleReset,
    scannedSets: candidateSets.length,
  };
}
