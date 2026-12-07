import { getActiveScopeKey } from './auth';

function scopedLearnKey(baseName) {
  const scope = getActiveScopeKey();
  return scope === 'guest' ? `bez_learn_${baseName}_v1` : `bez_${scope}_learn_${baseName}_v1`;
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

// ---------- Non-Repeating Game Question Registry ----------

export function loadSeenRegistry() {
  return readJson(scopedLearnKey('seen_items'), {});
}

export function loadSeenKeys(poolKey) {
  const all = loadSeenRegistry();
  const list = Array.isArray(all[poolKey]) ? all[poolKey] : [];
  return new Set(list);
}

export function markSeenKeys(poolKey, newKeys = []) {
  if (!poolKey || !Array.isArray(newKeys) || newKeys.length === 0) return;
  const all = loadSeenRegistry();
  const existing = Array.isArray(all[poolKey]) ? all[poolKey] : [];
  const merged = new Set(existing);
  for (const k of newKeys) {
    if (k !== undefined && k !== null && k !== '') merged.add(String(k));
  }
  all[poolKey] = Array.from(merged).slice(-6000);
  writeJson(scopedLearnKey('seen_items'), all);
}

export function resetSeenKeys(poolKey) {
  if (!poolKey) return;
  const all = loadSeenRegistry();
  delete all[poolKey];
  writeJson(scopedLearnKey('seen_items'), all);
}

// ---------- Learn Hub: Constitution Roadmap & Article Mastery ----------

export function loadKnownArticles() {
  const data = readJson(scopedLearnKey('known_articles'), []);
  return new Set(Array.isArray(data) ? data.map(String) : []);
}

export function toggleKnownArticle(articleNo) {
  const key = String(articleNo);
  const current = loadKnownArticles();
  if (current.has(key)) current.delete(key);
  else current.add(key);
  const arr = Array.from(current);
  writeJson(scopedLearnKey('known_articles'), arr);
  return current;
}

export function setKnownArticle(articleNo, known) {
  const key = String(articleNo);
  const current = loadKnownArticles();
  if (known) current.add(key);
  else current.delete(key);
  writeJson(scopedLearnKey('known_articles'), Array.from(current));
  return current;
}

// ---------- Learn Hub: Article Arena Stars & Rank ----------

export const ARENA_RANKS = [
  { minStars: 0, title: 'Fresh Reader', titleHi: 'नया पाठक' },
  { minStars: 1, title: 'Article Spotter', titleHi: 'अनुच्छेद खोजी' },
  { minStars: 4, title: 'Constitution Scholar', titleHi: 'संविधान विद्वान' },
  { minStars: 7, title: 'Advocate', titleHi: 'अधिवक्ता' },
  { minStars: 10, title: 'Senior Advocate', titleHi: 'वरिष्ठ अधिवक्ता' },
  { minStars: 12, title: 'Chief Justice', titleHi: 'मुख्य न्यायाधीश' },
];

export function getArenaRank(totalStars) {
  let rank = ARENA_RANKS[0];
  for (const r of ARENA_RANKS) {
    if (totalStars >= r.minStars) rank = r;
  }
  return rank;
}

export function loadArenaProgress() {
  const def = {
    stars: { sorter: 0, repair: 0, decode: 0, flash: 0 },
    gamesPlayed: 0,
    lastPlayedMode: null,
    howToDismissed: {},
  };
  const saved = readJson(scopedLearnKey('arena'), def);
  return {
    ...def,
    ...saved,
    stars: { ...def.stars, ...(saved.stars || {}) },
    howToDismissed: { ...(saved.howToDismissed || {}) },
  };
}

export function recordArenaResult(modeId, earnedStars) {
  const cur = loadArenaProgress();
  const prev = Number(cur.stars?.[modeId]) || 0;
  const next = {
    ...cur,
    stars: {
      ...cur.stars,
      [modeId]: Math.max(prev, Math.min(3, Number(earnedStars) || 0)),
    },
    gamesPlayed: (Number(cur.gamesPlayed) || 0) + 1,
    lastPlayedMode: modeId,
  };
  writeJson(scopedLearnKey('arena'), next);
  return next;
}

// ---------- Learn Hub Preferences (Language, etc.) ----------

export function loadLearnPrefs() {
  return readJson(scopedLearnKey('prefs'), { lang: 'en' });
}

export function saveLearnPrefs(patch) {
  const cur = loadLearnPrefs();
  const next = { ...cur, ...patch };
  writeJson(scopedLearnKey('prefs'), next);
  return next;
}
