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

/* ============================================================================
 * LOCAL MULTIPLAYER STANDING & MATCH HISTORY (100% localStorage)
 * ============================================================================ */
const MP_HISTORY_KEY = 'bez_multiplayer_history_v1';
const GAME_STATS_KEY = 'bez_game_stats_v1';

export function loadMultiplayerHistory() {
  const list = readJson(MP_HISTORY_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function recordMultiplayerMatch({
  roomCode,
  roundId,
  topicLabel,
  playerName,
  rank,
  totalPlayers,
  score,
  correct,
  wrong,
  skipped,
  totalQuestions,
  firstAnswerCount = 0,
  accuracy = 0,
  leaderboard = [],
}) {
  const existing = loadMultiplayerHistory();
  const dedupKey = `${roomCode}_${roundId}`;
  const filtered = existing.filter((m) => m.key !== dedupKey);
  const entry = {
    key: dedupKey,
    roomCode,
    roundId,
    topicLabel: topicLabel || 'Live Group Quiz',
    playerName: playerName || 'Aspirant',
    rank: Number(rank) || 1,
    totalPlayers: Math.max(1, Number(totalPlayers) || 1),
    score: Number(score) || 0,
    correct: Number(correct) || 0,
    wrong: Number(wrong) || 0,
    skipped: Number(skipped) || 0,
    totalQuestions: Number(totalQuestions) || 0,
    firstAnswerCount: Number(firstAnswerCount) || 0,
    accuracy: Number(accuracy) || 0,
    top3: (leaderboard || []).slice(0, 3).map((p, idx) => ({
      rank: idx + 1,
      name: p.name,
      score: p.score,
      correct: p.correct,
    })),
    playedAt: new Date().toISOString(),
  };
  const next = [entry, ...filtered].slice(0, 50);
  writeJson(MP_HISTORY_KEY, next);
  return next;
}

export function getMultiplayerStanding(history = loadMultiplayerHistory()) {
  const matches = history.length;
  const wins = history.filter((m) => m.rank === 1).length;
  const podiums = history.filter((m) => m.rank <= 3).length;
  const totalPoints = Number(history.reduce((s, m) => s + (Number(m.score) || 0), 0).toFixed(1));
  const bestRank = matches > 0 ? Math.min(...history.map((m) => Number(m.rank) || 99)) : null;
  const firstBonuses = history.reduce((s, m) => s + (Number(m.firstAnswerCount) || 0), 0);
  const avgAccuracy = matches > 0
    ? Math.round(history.reduce((s, m) => s + (Number(m.accuracy) || 0), 0) / matches)
    : 0;
  let tier = 'Cadet Aspirant';
  if (totalPoints >= 500 || wins >= 5) tier = '👑 Officer Legend';
  else if (totalPoints >= 250 || wins >= 3) tier = '🏅 SDM Ranker';
  else if (totalPoints >= 100 || wins >= 1) tier = '⚡ Rising Officer';
  return { matches, wins, podiums, totalPoints, bestRank, firstBonuses, avgAccuracy, tier };
}

export function loadGameStats() {
  const saved = readJson(GAME_STATS_KEY, null);
  return {
    totalXp: Number(saved?.totalXp) || 0,
    sessionsPlayed: Number(saved?.sessionsPlayed) || 0,
    bestStreak: Number(saved?.bestStreak) || 0,
    highScores: saved?.highScores || {},
  };
}

export function recordGameSession({ gameId, score = 0, xpEarned = 0, maxStreak = 0 }) {
  const prev = loadGameStats();
  const nextHigh = { ...(prev.highScores || {}) };
  if (gameId) {
    nextHigh[gameId] = Math.max(Number(nextHigh[gameId]) || 0, Number(score) || 0);
  }
  const next = {
    totalXp: prev.totalXp + Math.max(0, Math.round(Number(xpEarned) || 0)),
    sessionsPlayed: prev.sessionsPlayed + 1,
    bestStreak: Math.max(prev.bestStreak, Number(maxStreak) || 0),
    highScores: nextHigh,
  };
  writeJson(GAME_STATS_KEY, next);
  return next;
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
