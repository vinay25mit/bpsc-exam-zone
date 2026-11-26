import { getTodayKey } from './analytics';

const PROGRESS_KEY = 'bez_progress_v1';
const FAVS_KEY = 'bez_favorites_v1';
const RECENT_KEY = 'bez_recent_v1';

const DEFAULT_PROGRESS = {
  completedSets: {},
  dailyChallenges: {},
  streak: {
    current: 0,
    longest: 0,
    lastActiveDate: null,
  },
  totals: {
    testsCompleted: 0,
    questionsAttempted: 0,
    questionsCorrect: 0,
  },
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function loadProgress() {
  const saved = readJson(PROGRESS_KEY, null);
  if (!saved) return { ...DEFAULT_PROGRESS };
  return {
    completedSets: saved.completedSets || {},
    dailyChallenges: saved.dailyChallenges || {},
    streak: { ...DEFAULT_PROGRESS.streak, ...(saved.streak || {}) },
    totals: { ...DEFAULT_PROGRESS.totals, ...(saved.totals || {}) },
  };
}

function getYesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function recordTestCompletion({
  setId,
  isDailyChallenge = false,
  correct,
  attempted,
  total,
  score,
  maxScore,
  accuracy,
  mode,
  negativeMarking,
  timeSpentSec,
}) {
  const progress = loadProgress();
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  // Update daily study streak
  const streak = { ...progress.streak };
  if (streak.lastActiveDate !== today) {
    if (streak.lastActiveDate === yesterday) {
      streak.current = (streak.current || 0) + 1;
    } else {
      streak.current = 1;
    }
    streak.longest = Math.max(streak.longest || 0, streak.current);
    streak.lastActiveDate = today;
  }

  // Update aggregate stats
  const totals = {
    testsCompleted: (progress.totals.testsCompleted || 0) + 1,
    questionsAttempted: (progress.totals.questionsAttempted || 0) + attempted,
    questionsCorrect: (progress.totals.questionsCorrect || 0) + correct,
  };

  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;

  const completedSets = { ...progress.completedSets };
  if (setId && !isDailyChallenge) {
    const prev = completedSets[setId] || {
      attempts: 0,
      bestPercent: 0,
      bestScore: -9999,
      maxScore: total,
    };
    completedSets[setId] = {
      attempts: prev.attempts + 1,
      bestPercent: Math.max(prev.bestPercent || 0, percent),
      bestScore: Math.max(prev.bestScore ?? -9999, score),
      maxScore,
      lastPercent: percent,
      lastScore: score,
      lastAccuracy: accuracy,
      lastMode: mode,
      negativeMarking,
      lastTimeSpentSec: timeSpentSec,
      lastPlayedAt: new Date().toISOString(),
    };
  }

  const dailyChallenges = { ...progress.dailyChallenges };
  if (isDailyChallenge) {
    const prev = dailyChallenges[today];
    dailyChallenges[today] = {
      attempts: (prev?.attempts || 0) + 1,
      bestPercent: Math.max(prev?.bestPercent || 0, percent),
      bestScore: Math.max(prev?.bestScore ?? -9999, score),
      total,
      completedAt: new Date().toISOString(),
    };
  }

  const next = { completedSets, dailyChallenges, streak, totals };
  writeJson(PROGRESS_KEY, next);
  return next;
}

export function loadFavorites() {
  return readJson(FAVS_KEY, []);
}

export function saveFavorites(list) {
  writeJson(FAVS_KEY, list);
}

export function loadRecentSets() {
  return readJson(RECENT_KEY, []);
}

export function saveRecentSets(list) {
  writeJson(RECENT_KEY, list);
}

export function getDisplayStreak(progress) {
  if (!progress?.streak?.lastActiveDate) return 0;
  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  if (progress.streak.lastActiveDate === today || progress.streak.lastActiveDate === yesterday) {
    return progress.streak.current || 0;
  }
  return 0;
}
