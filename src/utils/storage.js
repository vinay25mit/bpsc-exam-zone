import { getTodayKey } from './analytics';
import { getActiveScopeKey } from './auth';

export const MASTERY_UNLOCK_THRESHOLD = 75;

function scopedKey(baseName) {
  const scope = getActiveScopeKey();
  if (scope === 'guest') {
    if (baseName === 'mp_history') return 'bez_multiplayer_history_v1';
    return `bez_${baseName}_v1`;
  }
  return `bez_${scope}_${baseName}_v1`;
}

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
  const saved = readJson(scopedKey('progress'), null);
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
      bestAccuracy: 0,
      bestScore: -9999,
      maxScore: total,
    };
    completedSets[setId] = {
      attempts: prev.attempts + 1,
      bestPercent: Math.max(prev.bestPercent || 0, percent),
      bestAccuracy: Math.max(prev.bestAccuracy || 0, accuracy || percent),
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
  writeJson(scopedKey('progress'), next);
  return next;
}

export function loadFavorites() {
  return readJson(scopedKey('favorites'), []);
}

export function saveFavorites(list) {
  writeJson(scopedKey('favorites'), list);
}

export function loadRecentSets() {
  return readJson(scopedKey('recent'), []);
}

export function saveRecentSets(list) {
  writeJson(scopedKey('recent'), list);
}

export function getDisplayStreak(progress) {
  const s = progress?.streak;
  if (!s || !s.lastActiveDate) return 0;
  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  if (s.lastActiveDate === today || s.lastActiveDate === yesterday) return s.current || 0;
  return 0;
}

/* ============================================================================
 * 75% CHAPTER COMPLETION LOCK LOGIC
 * ============================================================================ */
export function getChapterCompletionPercent(chapter, progress) {
  const tests = chapter?.tests || [];
  if (!tests.length) return 100;
  const doneCount = tests.filter((t) => {
    const rec = progress?.completedSets?.[t.id];
    return Boolean(rec && (rec.bestPercent >= 50 || rec.attempts >= 1));
  }).length;
  return Math.round((doneCount / tests.length) * 100);
}

export function isChapterUnlocked(chapters, chIdx, progress) {
  if (chIdx <= 0) return { unlocked: true, prevPct: 100, prevName: '' };
  const prevChapter = chapters[chIdx - 1];
  const prevPct = getChapterCompletionPercent(prevChapter, progress);
  return {
    unlocked: prevPct >= MASTERY_UNLOCK_THRESHOLD,
    prevPct,
    prevName: prevChapter?.name || `Chapter ${chIdx}`,
  };
}

/* ============================================================================
 * LOCAL MULTIPLAYER STANDING & MATCH HISTORY (100% localStorage)
 * ============================================================================ */
export function loadMultiplayerHistory() {
  const list = readJson(scopedKey('mp_history'), []);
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
  writeJson(scopedKey('mp_history'), next);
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

/* ============================================================================
 * GAMES ARCADE LEVEL MASTERY (30–50 LEVELS PER GAME + 75% UNLOCK GATE)
 * ============================================================================ */
export function loadGameStats() {
  const saved = readJson(scopedKey('game_stats'), null);
  return {
    totalXp: Number(saved?.totalXp) || 0,
    sessionsPlayed: Number(saved?.sessionsPlayed) || 0,
    bestStreak: Number(saved?.bestStreak) || 0,
    highScores: saved?.highScores || {},
    // levelProgress: { [gameId]: { [levelNumber]: { bestPercent, bestScore, attempts, passed } } }
    levelProgress: saved?.levelProgress || {},
  };
}

export function isGameLevelUnlocked(gameStats, gameId, levelNumber) {
  if (levelNumber <= 1) return true;
  const prevRec = gameStats?.levelProgress?.[gameId]?.[levelNumber - 1];
  return Boolean(prevRec && Number(prevRec.bestPercent) >= MASTERY_UNLOCK_THRESHOLD);
}

export function getGameHighestUnlockedLevel(gameStats, gameId, totalLevels = 36) {
  let highest = 1;
  for (let lv = 2; lv <= totalLevels; lv += 1) {
    if (isGameLevelUnlocked(gameStats, gameId, lv)) highest = lv;
    else break;
  }
  return highest;
}

export function recordGameSession({ gameId, level = 1, percent = 100, score = 0, xpEarned = 0, maxStreak = 0 }) {
  const prev = loadGameStats();
  const nextHigh = { ...(prev.highScores || {}) };
  if (gameId) {
    nextHigh[gameId] = Math.max(Number(nextHigh[gameId]) || 0, Number(score) || 0);
  }
  const nextLevelProgress = { ...(prev.levelProgress || {}) };
  if (gameId && level >= 1) {
    const gameLevels = { ...(nextLevelProgress[gameId] || {}) };
    const existing = gameLevels[level] || { bestPercent: 0, bestScore: 0, attempts: 0 };
    const bestPercent = Math.max(Number(existing.bestPercent) || 0, Math.min(100, Math.max(0, Math.round(Number(percent) || 0))));
    gameLevels[level] = {
      bestPercent,
      bestScore: Math.max(Number(existing.bestScore) || 0, Number(score) || 0),
      attempts: (existing.attempts || 0) + 1,
      passed: bestPercent >= MASTERY_UNLOCK_THRESHOLD,
      lastPlayedAt: new Date().toISOString(),
    };
    nextLevelProgress[gameId] = gameLevels;
  }

  const next = {
    totalXp: prev.totalXp + Math.max(0, Math.round(Number(xpEarned) || 0)),
    sessionsPlayed: prev.sessionsPlayed + 1,
    bestStreak: Math.max(prev.bestStreak, Number(maxStreak) || 0),
    highScores: nextHigh,
    levelProgress: nextLevelProgress,
  };
  writeJson(scopedKey('game_stats'), next);
  return next;
}

/* ============================================================================
 * OVERALL USER PERFORMANCE PERCENTAGE (CBT + GAMES + MULTIPLAYER)
 * ============================================================================ */
export function computeOverallPerformance(progress, gameStats, mpHistory = []) {
  const scores = [];

  // 1. CBT Test accuracy
  const cbtAttempted = Number(progress?.totals?.questionsAttempted) || 0;
  const cbtCorrect = Number(progress?.totals?.questionsCorrect) || 0;
  const cbtPct = cbtAttempted > 0 ? Math.round((cbtCorrect / cbtAttempted) * 100) : null;
  if (cbtPct !== null) scores.push(cbtPct);

  // 2. Games Arcade level average %
  const levelPcts = [];
  for (const gameObj of Object.values(gameStats?.levelProgress || {})) {
    for (const rec of Object.values(gameObj || {})) {
      if (rec && Number.isFinite(rec.bestPercent)) levelPcts.push(rec.bestPercent);
    }
  }
  const gamesPct = levelPcts.length > 0
    ? Math.round(levelPcts.reduce((a, b) => a + b, 0) / levelPcts.length)
    : null;
  if (gamesPct !== null) scores.push(gamesPct);

  // 3. Multiplayer average accuracy
  const mpPct = mpHistory.length > 0
    ? Math.round(mpHistory.reduce((s, m) => s + (Number(m.accuracy) || 0), 0) / mpHistory.length)
    : null;
  if (mpPct !== null) scores.push(mpPct);

  const overallPercent = scores.length > 0
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0;

  let verdict = 'Start Practicing';
  let tone = 'info';
  if (scores.length > 0) {
    if (overallPercent >= 90) { verdict = 'Top 1% Officer'; tone = 'good'; }
    else if (overallPercent >= 75) { verdict = 'Exam Ready'; tone = 'good'; }
    else if (overallPercent >= 50) { verdict = 'Developing'; tone = 'warn'; }
    else { verdict = 'Needs Focus'; tone = 'danger'; }
  }

  return {
    overallPercent,
    cbtPct: cbtPct ?? 0,
    gamesPct: gamesPct ?? 0,
    mpPct: mpPct ?? 0,
    levelsCleared: levelPcts.filter((p) => p >= MASTERY_UNLOCK_THRESHOLD).length,
    totalActivities: (progress?.totals?.testsCompleted || 0) + (gameStats?.sessionsPlayed || 0) + mpHistory.length,
    verdict,
    tone,
  };
}
