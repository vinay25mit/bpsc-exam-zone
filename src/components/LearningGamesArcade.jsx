import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Flame,
  Gamepad2,
  Grid,
  Heart,
  HelpCircle,
  Languages,
  Layers,
  ListOrdered,
  Lock,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Trophy,
  Type,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  DIFFICULTY_LEVELS,
  getAnswerGreeting,
  inferQuestionDifficulty,
} from '../data/gameContent';
import {
  buildNonRepeatingCrosswordLevel,
  buildNonRepeatingMemoryFlipLevel,
  buildNonRepeatingWordleLevel,
  pickNonRepeatingAssertionReason,
  pickNonRepeatingChronology,
  pickNonRepeatingMatchDeck,
  pickNonRepeatingTrueFalse,
} from '../data/expandedGameBanks';
import {
  GAME_LEVEL_COUNTS,
  GAME_TOPICS,
  getLevelDifficulty,
  getProgressGameKey,
  LEVEL_TIERS,
  LEVELS_PER_TOPIC,
} from '../data/gameLevels';
import { loadNonRepeatingTopicQuestions } from '../utils/nonRepeatingPicker';
import {
  getGameHighestUnlockedLevel,
  isGameLevelUnlocked,
  loadGameStats,
  MASTERY_UNLOCK_THRESHOLD,
  recordGameSession,
} from '../utils/storage';
import { trackToolOpen } from '../utils/analytics';

const GAME_MODES = [
  {
    id: 'crossword',
    title: 'Visual Exam Crossword',
    titleHi: 'विजुअल वर्ग पहेली (Crossword)',
    desc: 'Interactive 2D letter grid with emoji clues across Bihar, Polity, History & Science',
    icon: Grid,
    accent: '#0e7c3a',
    badge: `🧩 ${GAME_LEVEL_COUNTS.crossword} Levels`,
  },
  {
    id: 'word-builder',
    title: 'Exam Wordle / Spell GK',
    titleHi: 'शब्द पहेली (Exam Wordle)',
    desc: 'Visual clue + tap letter tiles to spell high-yield BPSC & SSC terms',
    icon: Type,
    accent: '#2563eb',
    badge: `🔤 ${GAME_LEVEL_COUNTS['word-builder']} Levels`,
  },
  {
    id: 'memory-flip',
    title: 'Visual Memory Flip',
    titleHi: 'मेमोरी फ्लिप कार्ड्स',
    desc: 'Flip visual cards to pair icons, articles, rivers & vitamins in minimum moves',
    icon: Sparkles,
    accent: '#d97706',
    badge: `🃏 ${GAME_LEVEL_COUNTS['memory-flip']} Levels`,
  },
  {
    id: 'rapid-fire',
    title: 'Rapid-Fire Blitz',
    titleHi: '60-सेकंड रैपिड फायर',
    desc: '60-second MCQ sprint · Streak combos & speed XP',
    icon: Zap,
    accent: '#ea580c',
    badge: `⚡ ${GAME_LEVEL_COUNTS['rapid-fire']} Levels`,
  },
  {
    id: 'survival-mode',
    title: 'Survival (3 Hearts)',
    titleHi: 'सर्वाइवल मोड (3 लाइफ)',
    desc: 'Keep going until 3 wrong · Skip safely with 0 penalty',
    icon: Heart,
    accent: '#be123c',
    badge: `❤️ ${GAME_LEVEL_COUNTS['survival-mode']} Levels`,
  },
  {
    id: 'match-pairs',
    title: 'Match the Pairs',
    titleHi: 'जोड़ी मिलाओ (Match Pairs)',
    desc: 'Connect Articles, Bihar Districts, Battles & Vitamins',
    icon: Layers,
    accent: '#0369a1',
    badge: `🔗 ${GAME_LEVEL_COUNTS['match-pairs']} Levels`,
  },
  {
    id: 'true-false',
    title: 'True / False Flash',
    titleHi: 'सही या गलत (True/False)',
    desc: 'One-tap high-yield fact verification with explanations',
    icon: CheckCircle2,
    accent: '#059669',
    badge: `✅ ${GAME_LEVEL_COUNTS['true-false']} Levels`,
  },
  {
    id: 'assertion-reason',
    title: 'Assertion & Reason',
    titleHi: 'कथन एवं कारण (Officer)',
    desc: 'BPSC / UPSC analytical statement reasoning challenge',
    icon: Shield,
    accent: '#7c3aed',
    badge: `🧠 ${GAME_LEVEL_COUNTS['assertion-reason']} Levels`,
  },
  {
    id: 'chronology-game',
    title: 'Chronology Builder',
    titleHi: 'कालक्रम सजाओ (Timeline)',
    desc: 'Tap historic & constitutional events in exact year order',
    icon: ListOrdered,
    accent: '#0284c7',
    badge: `⏳ ${GAME_LEVEL_COUNTS['chronology-game']} Levels`,
  },
];

const AR_OPTION_LABELS = {
  en: {
    A: 'Both A & R are true, and R correctly explains A',
    B: 'Both A & R are true, but R does not explain A',
    C: 'A is true, but R is false',
    D: 'A is false, but R is true',
  },
  hi: {
    A: 'A और R दोनों सत्य हैं, तथा R, A की सही व्याख्या है',
    B: 'A और R दोनों सत्य हैं, परंतु R, A की व्याख्या नहीं है',
    C: 'A सत्य है, परंतु R असत्य है',
    D: 'A असत्य है, परंतु R सत्य है',
  },
};

function shuffleArr(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function LearningGamesArcade({ manifest, onBack, onStatsUpdated }) {
  const [lang, setLang] = useState(() => localStorage.getItem('bez_q_lang') || 'hi');
  const [selectedGameId, setSelectedGameId] = useState(null); // null -> Game Catalog | gameId -> Battle Arena Map
  const [selectedTopicId, setSelectedTopicId] = useState('all'); // 'all' | 'bihar' | 'history' | ...
  const [selectedSectorIdx, setSelectedSectorIdx] = useState(0); // 0..14 (15 Sectors × 10 Missions = 150 Levels!)
  const [focusedLevel, setFocusedLevel] = useState(1); // Mission currently highlighted in Briefing HUD
  const [activeLevel, setActiveLevel] = useState(null); // null -> Arena Map | number -> Playing Level!
  const [stats, setStats] = useState(loadGameStats);
  const [lockToast, setLockToast] = useState('');

  // Shared session state
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [greeting, setGreeting] = useState(null);
  const [finished, setFinished] = useState(false);
  const [finalPercent, setFinalPercent] = useState(0);

  // Visual Crossword state
  const [cwData, setCwData] = useState(null);
  const [cwInputs, setCwInputs] = useState({}); // { "r-c": "A" }
  const [cwChecked, setCwChecked] = useState(false);

  // Wordle / Word-Builder state
  const [wbData, setWbData] = useState(null);
  const [wbTiles, setWbTiles] = useState([]);
  const [wbPickedIdxs, setWbPickedIdxs] = useState([]);
  const [wbStatus, setWbStatus] = useState(''); // '' | 'won' | 'wrong'

  // Visual Memory Flip state
  const [mfData, setMfData] = useState(null);
  const [mfFlipped, setMfFlipped] = useState([]);
  const [mfMatched, setMfMatched] = useState([]);
  const [mfMoves, setMfMoves] = useState(0);

  // MCQ / Rapid-Fire / Survival state
  const [mcqPool, setMcqPool] = useState([]);
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState('');
  const [timeLeft, setTimeLeft] = useState(60);
  const [hearts, setHearts] = useState(3);

  // Match Pairs / True-False / AR / Chronology state
  const [leftItems, setLeftItems] = useState([]);
  const [rightItems, setRightItems] = useState([]);
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [wrongPairFlash, setWrongPairFlash] = useState(null);
  const [tfItems, setTfItems] = useState([]);
  const [arItems, setArItems] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const [chronoSet, setChronoSet] = useState(null);
  const [chronoChoices, setChronoChoices] = useState([]);
  const [chronoPicked, setChronoPicked] = useState([]);
  const [chronoChecked, setChronoChecked] = useState(false);

  const qStartRef = useRef(Date.now());
  const sessionSeenMcqRef = useRef(new Set());
  const progressKey = selectedGameId ? getProgressGameKey(selectedGameId, selectedTopicId) : '';
  const activeTopicMeta = useMemo(
    () => GAME_TOPICS.find((t) => t.id === selectedTopicId) || GAME_TOPICS[0],
    [selectedTopicId],
  );
  const totalLevelsForSelected = LEVELS_PER_TOPIC;
  const activeDiff = activeLevel ? getLevelDifficulty(activeLevel, totalLevelsForSelected) : 'medium';
  const diffMeta = useMemo(() => DIFFICULTY_LEVELS.find((d) => d.id === activeDiff) || DIFFICULTY_LEVELS[1], [activeDiff]);

  const toggleLang = (next) => {
    setLang(next);
    try { localStorage.setItem('bez_q_lang', next); } catch { /* ignore */ }
  };

  const resetSession = () => {
    setScore(0);
    setXpEarned(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrectCount(0);
    setWrongCount(0);
    setGreeting(null);
    setFinished(false);
    setFinalPercent(0);
    setQIdx(0);
    setSelectedOpt('');
    setRevealed(false);
    setHearts(3);
    setTimeLeft(60);
    qStartRef.current = Date.now();
  };

  const completeLevel = ({ pct, finalScore, finalXp, finalMaxStreak }) => {
    const safePct = Math.min(100, Math.max(0, Math.round(Number(pct) || 0)));
    setFinalPercent(safePct);
    setFinished(true);
    const updated = recordGameSession({
      gameId: getProgressGameKey(selectedGameId, selectedTopicId),
      level: activeLevel || 1,
      percent: safePct,
      score: finalScore ?? score,
      xpEarned: finalXp ?? xpEarned,
      maxStreak: finalMaxStreak ?? maxStreak,
    });
    setStats(updated);
    onStatsUpdated?.(updated);
  };

  const startGameLevel = async (gameId, lvNum, topicOverride = selectedTopicId) => {
    const pKey = getProgressGameKey(gameId, topicOverride);
    if (!isGameLevelUnlocked(stats, pKey, lvNum)) {
      setLockToast(`🔒 Level ${lvNum} is locked! Score at least ${MASTERY_UNLOCK_THRESHOLD}% on Level ${lvNum - 1} to unlock.`);
      window.setTimeout(() => setLockToast(''), 3200);
      return;
    }
    setLockToast('');
    trackToolOpen(gameId, `${GAME_MODES.find((g) => g.id === gameId)?.title || gameId} (${topicOverride}) Lv ${lvNum}`);
    resetSession();
    setSelectedGameId(gameId);
    setActiveLevel(lvNum);

    if (gameId === 'crossword') {
      const data = buildNonRepeatingCrosswordLevel(lvNum, topicOverride, `cw_${topicOverride}`);
      setCwData(data);
      const anchor = data.clues[0];
      setCwInputs(anchor ? { [`${anchor.row}-${anchor.col}`]: anchor.word[0] } : {});
      setCwChecked(false);
      return;
    }

    if (gameId === 'word-builder') {
      const data = buildNonRepeatingWordleLevel(lvNum, topicOverride, `wb_${topicOverride}`);
      setWbData(data);
      const allChars = [...data.word.split(''), ...(data.decoys || [])];
      const letters = allChars.map((ch, idx) => ({ id: idx, ch }));
      setWbTiles(shuffleArr(letters));
      setWbPickedIdxs([]);
      setWbStatus('');
      return;
    }

    if (gameId === 'memory-flip') {
      const data = buildNonRepeatingMemoryFlipLevel(lvNum, topicOverride, `mf_${topicOverride}`);
      setMfData(data);
      setMfFlipped([]);
      setMfMatched([]);
      setMfMoves(0);
      return;
    }

    if (gameId === 'rapid-fire' || gameId === 'survival-mode') {
      setLoading(true);
      try {
        const lvDiff = getLevelDifficulty(lvNum, GAME_LEVEL_COUNTS[gameId]);
        const res = await loadNonRepeatingTopicQuestions(manifest, {
          topicId: topicOverride,
          difficulty: lvDiff,
          count: 8,
          poolKey: `arcade_${gameId}_${topicOverride}`,
          sessionExclude: sessionSeenMcqRef.current,
          inferDifficulty: inferQuestionDifficulty,
        });
        setMcqPool(shuffleArr(res.questions || []));
      } catch {
        setMcqPool([]);
      } finally {
        setLoading(false);
      }
      return;
    }

    if (gameId === 'match-pairs') {
      const { deck } = pickNonRepeatingMatchDeck(topicOverride, `mp_${topicOverride}`);
      setLeftItems(shuffleArr(deck.pairs));
      setRightItems(shuffleArr(deck.pairs));
      setSelectedLeft(null);
      setMatchedIds([]);
      setWrongPairFlash(null);
      return;
    }

    if (gameId === 'true-false') {
      const { items } = pickNonRepeatingTrueFalse(topicOverride, `tf_${topicOverride}`, 6);
      setTfItems(items);
      return;
    }

    if (gameId === 'assertion-reason') {
      const { items } = pickNonRepeatingAssertionReason(topicOverride, `ar_${topicOverride}`, 4);
      setArItems(items);
      return;
    }

    if (gameId === 'chronology-game') {
      const { set } = pickNonRepeatingChronology(topicOverride, `ch_${topicOverride}`);
      setChronoSet(set);
      setChronoChoices(shuffleArr(set.events));
      setChronoPicked([]);
      setChronoChecked(false);
    }
  };

  // Rapid-Fire 60s countdown
  useEffect(() => {
    if (selectedGameId !== 'rapid-fire' || !activeLevel || finished || loading) return undefined;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          const pct = mcqPool.length > 0 ? Math.round((correctCount / mcqPool.length) * 100) : 0;
          completeLevel({ pct, finalScore: score, finalXp: xpEarned, finalMaxStreak: maxStreak });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [selectedGameId, activeLevel, finished, loading, correctCount, mcqPool.length, score, xpEarned, maxStreak]);

  /* ---------------- CROSSWORD HANDLERS ---------------- */
  const handleCwCellChange = (r, c, val) => {
    const ch = String(val || '').replace(/[^a-zA-Z]/g, '').slice(-1).toUpperCase();
    setCwInputs((prev) => ({ ...prev, [`${r}-${c}`]: ch }));
    setCwChecked(false);
  };

  const revealCwHint = () => {
    if (!cwData) return;
    for (let r = 0; r < cwData.rows; r += 1) {
      for (let c = 0; c < cwData.cols; c += 1) {
        const sol = cwData.solutionGrid[r][c];
        if (sol && cwInputs[`${r}-${c}`] !== sol) {
          setCwInputs((prev) => ({ ...prev, [`${r}-${c}`]: sol }));
          return;
        }
      }
    }
  };

  const checkCrossword = () => {
    if (!cwData) return;
    let totalCells = 0;
    let correctCells = 0;
    for (let r = 0; r < cwData.rows; r += 1) {
      for (let c = 0; c < cwData.cols; c += 1) {
        const sol = cwData.solutionGrid[r][c];
        if (!sol) continue;
        totalCells += 1;
        if ((cwInputs[`${r}-${c}`] || '').toUpperCase() === sol) correctCells += 1;
      }
    }
    setCwChecked(true);
    const pct = totalCells > 0 ? Math.round((correctCells / totalCells) * 100) : 0;
    const pts = Math.round(pct * diffMeta.xpMult);
    setCorrectCount(correctCells);
    setWrongCount(totalCells - correctCells);
    setScore(pts);
    setXpEarned(pts);
    if (pct >= MASTERY_UNLOCK_THRESHOLD) {
      setGreeting({ type: 'correct', text: `${getAnswerGreeting({ type: 'correct', streak: 3, lang, seed: activeLevel })} (${pct}%)` });
      window.setTimeout(() => completeLevel({ pct, finalScore: pts, finalXp: pts, finalMaxStreak: 3 }), 900);
    } else {
      setGreeting({ type: 'wrong', text: `You got ${pct}% — reach ${MASTERY_UNLOCK_THRESHOLD}% to unlock Level ${activeLevel + 1}! Use Hint if stuck.` });
    }
  };

  /* ---------------- WORD BUILDER / EXAM WORDLE HANDLERS ---------------- */
  const handleWbTapTile = (tileId) => {
    if (wbStatus === 'won') return;
    if (wbPickedIdxs.includes(tileId)) {
      setWbPickedIdxs((prev) => prev.filter((id) => id !== tileId));
    } else {
      setWbPickedIdxs((prev) => [...prev, tileId]);
    }
    setWbStatus('');
  };

  const checkWordBuilder = () => {
    if (!wbData) return;
    const guess = wbPickedIdxs.map((id) => wbTiles.find((t) => t.id === id)?.ch || '').join('');
    if (guess === wbData.word) {
      setWbStatus('won');
      const pts = Math.round(100 * diffMeta.xpMult);
      setScore(pts);
      setXpEarned(pts);
      setCorrectCount(1);
      setGreeting({ type: 'correct', text: `${getAnswerGreeting({ type: 'correct', streak: 3, lang, seed: activeLevel })} (+${pts} XP)` });
      window.setTimeout(() => completeLevel({ pct: 100, finalScore: pts, finalXp: pts, finalMaxStreak: 1 }), 850);
    } else {
      setWbStatus('wrong');
      setWrongCount((w) => w + 1);
      setGreeting({ type: 'wrong', text: getAnswerGreeting({ type: 'wrong', lang, seed: wrongCount }) });
    }
  };

  /* ---------------- VISUAL MEMORY FLIP HANDLERS ---------------- */
  const handleMemoryFlip = (uid) => {
    if (!mfData || mfMatched.includes(uid) || mfFlipped.includes(uid) || mfFlipped.length >= 2) return;
    const nextFlipped = [...mfFlipped, uid];
    setMfFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = mfMoves + 1;
      setMfMoves(nextMoves);
      const c1 = mfData.cards.find((c) => c.uid === nextFlipped[0]);
      const c2 = mfData.cards.find((c) => c.uid === nextFlipped[1]);
      if (c1 && c2 && c1.pairId === c2.pairId) {
        const nextMatched = [...mfMatched, c1.uid, c2.uid];
        setMfMatched(nextMatched);
        setMfFlipped([]);
        setCorrectCount((c) => c + 1);
        setGreeting({ type: 'correct', text: getAnswerGreeting({ type: 'correct', streak: nextMatched.length / 2, lang, seed: nextMoves }) });
        if (nextMatched.length >= mfData.cards.length) {
          // Score >= 75% easily achievable when moves <= pairCount * 2.5
          const ideal = mfData.pairCount;
          const pct = Math.max(60, Math.min(100, Math.round((ideal / Math.max(ideal, nextMoves * 0.65)) * 100)));
          const pts = Math.round(pct * diffMeta.xpMult);
          window.setTimeout(() => completeLevel({ pct, finalScore: pts, finalXp: pts, finalMaxStreak: ideal }), 650);
        }
      } else {
        setWrongCount((w) => w + 1);
        window.setTimeout(() => setMfFlipped([]), 750);
      }
    }
  };

  /* ---------------- MCQ (RAPID-FIRE / SURVIVAL) HANDLERS ---------------- */
  const handleMcqAnswer = (optKey) => {
    if (selectedOpt || !mcqPool[qIdx]) return;
    const q = mcqPool[qIdx];
    const ok = optKey === q.correctAnswer;
    setSelectedOpt(optKey);

    const nextCorrect = correctCount + (ok ? 1 : 0);
    const nextWrong = wrongCount + (ok ? 0 : 1);
    const nextStreak = ok ? streak + 1 : 0;
    const nextMax = Math.max(maxStreak, nextStreak);
    const pts = ok ? Math.round(15 * diffMeta.xpMult) : 0;
    const nextScore = ok ? score + pts : Math.max(0, score - 2);
    const nextXp = xpEarned + pts;

    setCorrectCount(nextCorrect);
    setWrongCount(nextWrong);
    setStreak(nextStreak);
    setMaxStreak(nextMax);
    setScore(nextScore);
    setXpEarned(nextXp);
    setGreeting({
      type: ok ? 'correct' : 'wrong',
      text: getAnswerGreeting({ type: ok ? 'correct' : 'wrong', streak: nextStreak, lang, seed: qIdx }),
    });

    if (!ok && selectedGameId === 'survival-mode') {
      const nextHearts = hearts - 1;
      setHearts(nextHearts);
      if (nextHearts <= 0) {
        const pct = mcqPool.length > 0 ? Math.round((nextCorrect / mcqPool.length) * 100) : 0;
        window.setTimeout(() => completeLevel({ pct, finalScore: nextScore, finalXp: nextXp, finalMaxStreak: nextMax }), 950);
        return;
      }
    }

    window.setTimeout(() => {
      if (qIdx + 1 >= mcqPool.length) {
        const pct = mcqPool.length > 0 ? Math.round((nextCorrect / mcqPool.length) * 100) : 0;
        completeLevel({ pct, finalScore: nextScore, finalXp: nextXp, finalMaxStreak: nextMax });
      } else {
        setQIdx((i) => i + 1);
        setSelectedOpt('');
        qStartRef.current = Date.now();
      }
    }, 750);
  };

  const handlePairRightTap = (rightItem) => {
    if (!selectedLeft || matchedIds.includes(rightItem.id)) return;
    if (selectedLeft.id === rightItem.id) {
      const nextMatched = [...matchedIds, rightItem.id];
      const nextCorrect = correctCount + 1;
      const pts = Math.round(15 * diffMeta.xpMult);
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      setCorrectCount(nextCorrect);
      setScore((s) => s + pts);
      setXpEarned((x) => x + pts);
      setGreeting({ type: 'correct', text: getAnswerGreeting({ type: 'correct', streak: nextMatched.length, lang, seed: nextMatched.length }) });
      if (nextMatched.length >= leftItems.length) {
        const pct = Math.round((nextCorrect / Math.max(1, nextCorrect + wrongCount)) * 100);
        window.setTimeout(() => completeLevel({ pct, finalScore: score + pts, finalXp: xpEarned + pts, finalMaxStreak: nextMatched.length }), 650);
      }
    } else {
      setWrongCount((w) => w + 1);
      setWrongPairFlash(rightItem.id);
      setGreeting({ type: 'wrong', text: getAnswerGreeting({ type: 'wrong', lang, seed: wrongCount }) });
      window.setTimeout(() => setWrongPairFlash(null), 500);
    }
  };

  /* ============================================================================
   * 1. GAME CATALOG SCREEN (ALL 9 GAMES WITH LEVEL PROGRESS COUNTS)
   * ============================================================================ */
  if (!selectedGameId) {
    return (
      <div className="ez-arcade-wrap">
        <div className="ez-setup-nav">
          <button type="button" className="ez-btn ez-btn-outline" onClick={onBack}>
            <ArrowLeft size={15} /> Back to Home
          </button>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="ez-font-ctrl">
              <Languages size={13} />
              <button type="button" className={lang === 'hi' ? 'active' : ''} onClick={() => toggleLang('hi')}>हिन्दी</button>
              <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => toggleLang('en')}>EN</button>
            </div>
            <span className="ez-aqi-pill good"><Trophy size={13} /> {stats.totalXp} XP</span>
            <span className="ez-aqi-pill warn"><Flame size={13} /> Streak: {stats.bestStreak}</span>
          </div>
        </div>

        <div className="ez-card ez-arcade-hero">
          <div className="ez-arcade-hero-top">
            <div>
              <span className="ez-aqi-pill info"><Gamepad2 size={13} /> 9 Visual Games · 8 Topics × 150 Levels Each</span>
              <h1>Visual Games Arcade (150 Levels / Topic)</h1>
              <p>Pick any game &amp; topic — follow the animated Skill-Tree Roadmap and score <strong>≥ {MASTERY_UNLOCK_THRESHOLD}%</strong> to unlock the next level!</p>
            </div>
          </div>

          <div className="ez-arcade-grid">
            {GAME_MODES.map((g) => {
              const IconComp = g.icon;
              const pKey = getProgressGameKey(g.id, selectedTopicId);
              const unlockedLv = getGameHighestUnlockedLevel(stats, pKey, LEVELS_PER_TOPIC);
              const clearedCount = Object.values(stats.levelProgress?.[pKey] || {}).filter((r) => r.passed).length;
              return (
                <button
                  key={g.id}
                  type="button"
                  className="ez-game-card"
                  onClick={() => {
                    const nextHigh = getGameHighestUnlockedLevel(stats, pKey, LEVELS_PER_TOPIC);
                    setSelectedGameId(g.id);
                    setSelectedSectorIdx(Math.min(14, Math.floor((nextHigh - 1) / 10)));
                    setFocusedLevel(nextHigh);
                    setActiveLevel(null);
                    setLockToast('');
                  }}
                >
                  <div className="ez-game-card-top">
                    <span className="ez-game-icon" style={{ background: `${g.accent}1a`, color: g.accent }}>
                      <IconComp size={22} />
                    </span>
                    <span className="ez-game-badge" style={{ color: g.accent, background: `${g.accent}14` }}>150 Levels / Topic</span>
                  </div>
                  <h3>{lang === 'hi' ? g.titleHi : g.title}</h3>
                  <p>{g.desc}</p>
                  <div className="ez-game-card-foot">
                    <span>🔓 Lv {unlockedLv}/{LEVELS_PER_TOPIC} · ✅ {clearedCount} cleared</span>
                    <span className="ez-game-play">Roadmap <Play size={13} /></span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  /* ============================================================================
   * 2. SNAKING BOARD-GAME LEVEL MAP (15 BOARDS × 10 TILES = 150 LEVELS · PAPER & INK THEME)
   * ============================================================================ */
  const activeMeta = GAME_MODES.find((g) => g.id === selectedGameId);
  if (!activeLevel) {
    const pKey = progressKey;
    const totalLv = LEVELS_PER_TOPIC;
    const highestUnlocked = getGameHighestUnlockedLevel(stats, pKey, totalLv);
    const clearedTotal = Object.values(stats.levelProgress?.[pKey] || {}).filter((r) => r.passed).length;
    const masteryPct = Math.round((clearedTotal / totalLv) * 100);

    const sectorCount = 15; // 15 Boards × 10 Snaking Tiles = 150 Levels
    const safeSector = Math.max(0, Math.min(sectorCount - 1, selectedSectorIdx));
    const sectorStart = safeSector * 10 + 1;
    // Row 1: Left -> Right (Lv 1..5), Row 2: Right -> Left (Lv 10..6) for authentic S-curve board game!
    const topRowLevels = Array.from({ length: 5 }, (_, i) => sectorStart + i);
    const bottomRowLevels = Array.from({ length: 5 }, (_, i) => sectorStart + 9 - i);

    const previewLv = (focusedLevel >= sectorStart && focusedLevel < sectorStart + 10)
      ? focusedLevel
      : (highestUnlocked >= sectorStart && highestUnlocked < sectorStart + 10 ? highestUnlocked : sectorStart);
    const previewUnlocked = isGameLevelUnlocked(stats, pKey, previewLv);
    const previewRec = stats.levelProgress?.[pKey]?.[previewLv];
    const previewDiff = getLevelDifficulty(previewLv, totalLv);
    const previewIsBoss = previewLv % 10 === 0;
    const previewXp = previewDiff === 'hard' ? 200 : previewDiff === 'medium' ? 150 : 100;

    const renderBoardTile = (lv, idxInRow, isBottomRow) => {
      const unlocked = isGameLevelUnlocked(stats, pKey, lv);
      const rec = stats.levelProgress?.[pKey]?.[lv];
      const isBoss = lv % 10 === 0;
      const isStart = lv === sectorStart;
      const isCurrent = lv === highestUnlocked;
      const isFocused = lv === previewLv;
      const tileTone = ['t1', 't2', 't3', 't4', 't5'][(lv - 1) % 5];
      const stars = rec?.bestPercent >= 95 ? '★★★' : rec?.bestPercent >= 85 ? '★★' : rec?.passed ? '★' : '';

      return (
        <div key={lv} className="ez-board-tile-slot">
          {isCurrent && (
            <span className="ez-board-pawn ez-animate-pop" title="Your current position">
              🎯 YOU
            </span>
          )}
          <button
            type="button"
            style={{ animationDelay: `${(isBottomRow ? 5 + (4 - idxInRow) : idxInRow) * 35}ms` }}
            className={[
              'ez-board-tile',
              tileTone,
              !unlocked ? 'locked' : '',
              rec?.passed ? 'passed' : '',
              isCurrent ? 'current' : '',
              isBoss ? 'boss' : '',
              isFocused ? 'focused' : '',
            ].filter(Boolean).join(' ')}
            onClick={() => {
              setFocusedLevel(lv);
              if (isFocused && unlocked) {
                startGameLevel(selectedGameId, lv, selectedTopicId);
              } else if (!unlocked) {
                setLockToast(`🔒 Level ${lv} locked — score ≥ ${MASTERY_UNLOCK_THRESHOLD}% on Level ${lv - 1} to unlock!`);
                window.setTimeout(() => setLockToast(''), 3000);
              }
            }}
            onDoubleClick={() => startGameLevel(selectedGameId, lv, selectedTopicId)}
          >
            <span className="ez-board-tile-badge">
              {isStart ? '🚩 START' : isBoss ? '🏆 GOAL' : !unlocked ? '🔒' : rec?.passed ? '✓' : '★'}
            </span>
            <strong className="ez-board-tile-num">{lv}</strong>
            <span className="ez-board-tile-sub">
              {rec?.passed ? `${stars} ${rec.bestPercent}%` : unlocked ? 'Play' : '75%'}
            </span>
          </button>
        </div>
      );
    };

    return (
      <div className="ez-arcade-wrap">
        <div className="ez-setup-nav">
          <button type="button" className="ez-btn ez-btn-outline" onClick={() => setSelectedGameId(null)}>
            <ArrowLeft size={15} /> All 9 Games
          </button>
          <span className="ez-aqi-pill good">
            {activeTopicMeta.emoji} {lang === 'hi' ? activeTopicMeta.labelHi : activeTopicMeta.label} · {clearedTotal}/{totalLv} Cleared ({masteryPct}%)
          </span>
        </div>

        {/* WARM PAPER & INK BOARD-GAME LEVEL MAP */}
        <div className="ez-card ez-board-shell ez-animate-slide">
          <div className="ez-board-header">
            <div>
              <span className="ez-aqi-pill info">{activeMeta?.title} · 150-Level Board Game</span>
              <h1 style={{ margin: '6px 0 2px', fontSize: 'clamp(1.25rem, 2.4vw, 1.65rem)' }}>
                {activeTopicMeta.emoji} {lang === 'hi' ? activeTopicMeta.labelHi : activeTopicMeta.label} — Board {safeSector + 1} of {sectorCount}
              </h1>
            </div>
            <div className="ez-board-mastery">
              <span>Mastery: <strong>{masteryPct}%</strong> ({clearedTotal}/150)</span>
              <div className="ez-progress-rail" style={{ margin: '5px 0 0', width: 170 }}>
                <div className="ez-progress-fill" style={{ width: `${Math.max(3, masteryPct)}%` }} />
              </div>
            </div>
          </div>

          {/* 8 Topic Selector Pills */}
          <div className="ez-topic-strip" role="tablist" aria-label="Choose Exam Topic">
            {GAME_TOPICS.map((t) => {
              const tKey = getProgressGameKey(selectedGameId, t.id);
              const tCleared = Object.values(stats.levelProgress?.[tKey] || {}).filter((r) => r.passed).length;
              const isSelected = selectedTopicId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`ez-topic-pill${isSelected ? ' active' : ''}`}
                  style={isSelected ? { borderColor: t.accent, background: `${t.accent}18`, color: t.accent } : undefined}
                  onClick={() => {
                    setSelectedTopicId(t.id);
                    const nextHigh = getGameHighestUnlockedLevel(stats, tKey, LEVELS_PER_TOPIC);
                    setSelectedSectorIdx(Math.min(14, Math.floor((nextHigh - 1) / 10)));
                    setFocusedLevel(nextHigh);
                    setLockToast('');
                  }}
                >
                  <span>{t.emoji}</span>
                  <strong>{lang === 'hi' ? t.labelHi : t.label}</strong>
                  <small>{tCleared}</small>
                </button>
              );
            })}
          </div>

          {/* 15 Compact Board Selector Tabs */}
          <div className="ez-board-tabs" aria-label="Choose Board">
            {Array.from({ length: sectorCount }, (_, sIdx) => {
              const start = sIdx * 10 + 1;
              const end = start + 9;
              const boardUnlocked = isGameLevelUnlocked(stats, pKey, start);
              const boardCleared = Array.from({ length: 10 }, (_, k) => stats.levelProgress?.[pKey]?.[start + k]?.passed).filter(Boolean).length;
              return (
                <button
                  key={sIdx}
                  type="button"
                  className={`ez-board-tab${safeSector === sIdx ? ' active' : ''}${boardCleared === 10 ? ' done' : ''}${!boardUnlocked ? ' locked' : ''}`}
                  onClick={() => {
                    setSelectedSectorIdx(sIdx);
                    setFocusedLevel(start);
                  }}
                >
                  <span>{!boardUnlocked ? '🔒' : boardCleared === 10 ? '🏆' : `B${sIdx + 1}`}</span>
                  <small>{start}–{end}</small>
                </button>
              );
            })}
          </div>

          {lockToast && <div className="ez-greeting-banner skip ez-animate-pop">{lockToast}</div>}

          {/* SNAKING S-CURVE BOARD GAME CANVAS */}
          <div className="ez-board-canvas">
            {/* SVG Winding S-Track Connecting Row 1 (L->R) -> Right U-Turn -> Row 2 (R->L) */}
            <svg className="ez-board-track-svg" viewBox="0 0 1000 320" preserveAspectRatio="none" aria-hidden="true">
              <path
                d="M 90 88 L 895 88 C 965 88, 965 232, 895 232 L 90 232"
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="26"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 90 88 L 895 88 C 965 88, 965 232, 895 232 L 90 232"
                fill="none"
                stroke="var(--emerald)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="12 12"
                className="ez-winding-flow"
              />
            </svg>

            {/* Row 1: Left -> Right (Lv 1 -> 2 -> 3 -> 4 -> 5) */}
            <div className="ez-board-row">
              {topRowLevels.map((lv, idx) => renderBoardTile(lv, idx, false))}
            </div>

            {/* Row 2: Right -> Left (Lv 10 <- 9 <- 8 <- 7 <- 6) */}
            <div className="ez-board-row">
              {bottomRowLevels.map((lv, idx) => renderBoardTile(lv, idx, true))}
            </div>
          </div>

          {/* Compact Selected-Tile Action Footer */}
          <div className="ez-board-footer">
            <div className="ez-board-footer-info">
              <span className={`ez-aqi-pill ${previewIsBoss ? 'warn' : previewUnlocked ? 'good' : 'info'}`}>
                {previewIsBoss ? '🏆 Boss Tile' : previewUnlocked ? `Level ${previewLv} Ready` : `Level ${previewLv} Locked`}
              </span>
              <span>
                Difficulty: <strong style={{ textTransform: 'capitalize' }}>{previewDiff}</strong> · Reward: <strong>+{previewXp} XP</strong>
                {previewRec?.bestPercent ? <> · Best: <strong>{previewRec.bestPercent}%</strong></> : null}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {previewLv !== highestUnlocked && (
                <button
                  type="button"
                  className="ez-btn ez-btn-outline ez-btn-sm"
                  onClick={() => {
                    setSelectedSectorIdx(Math.min(14, Math.floor((highestUnlocked - 1) / 10)));
                    setFocusedLevel(highestUnlocked);
                  }}
                >
                  Go to Current (Lv {highestUnlocked})
                </button>
              )}
              <button
                type="button"
                className={`ez-btn ${previewUnlocked ? 'ez-btn-emerald' : 'ez-btn-outline'}`}
                onClick={() => startGameLevel(selectedGameId, previewLv, selectedTopicId)}
              >
                {previewUnlocked ? <><Play size={16} /> Play Level {previewLv}</> : <><Lock size={15} /> Locked (Need 75% on Lv {previewLv - 1})</>}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ============================================================================
   * 3. LEVEL COMPLETE / RETRY CARD
   * ============================================================================ */
  if (finished) {
    const passed = finalPercent >= MASTERY_UNLOCK_THRESHOLD;
    const hasNext = activeLevel < (GAME_LEVEL_COUNTS[selectedGameId] || 36);
    return (
      <div className="ez-arcade-wrap">
        <div className="ez-card ez-game-result ez-animate-pop">
          <div className="ez-game-result-icon" style={!passed ? { background: 'rgba(190,18,60,0.12)', color: 'var(--danger)' } : undefined}>
            {passed ? <Trophy size={38} /> : <Lock size={34} />}
          </div>
          <span className={`ez-aqi-pill ${passed ? 'good' : 'danger'}`}>
            {activeMeta?.title} · Level {activeLevel} ({finalPercent}%)
          </span>
          <h2>
            {passed
              ? (hasNext ? `🎉 Level ${activeLevel + 1} Unlocked!` : '👑 All Levels Mastered!')
              : `Need ${MASTERY_UNLOCK_THRESHOLD}% to Unlock Level ${activeLevel + 1}`}
          </h2>
          <div className="ez-kpi-row" style={{ justifyContent: 'center', margin: '14px 0' }}>
            <div className="ez-kpi-box"><span>Accuracy</span><strong style={{ color: passed ? 'var(--emerald)' : 'var(--danger)' }}>{finalPercent}%</strong></div>
            <div className="ez-kpi-box"><span>XP Earned</span><strong style={{ color: 'var(--emerald)' }}>+{xpEarned} XP</strong></div>
            <div className="ez-kpi-box"><span>Score</span><strong>{score}</strong></div>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            {passed && hasNext && (
              <button type="button" className="ez-btn ez-btn-emerald" onClick={() => startGameLevel(selectedGameId, activeLevel + 1)}>
                Next: Level {activeLevel + 1} <ArrowRight size={15} />
              </button>
            )}
            <button type="button" className="ez-btn ez-btn-primary" onClick={() => startGameLevel(selectedGameId, activeLevel)}>
              <RotateCcw size={15} /> Retry Level {activeLevel}
            </button>
            <button type="button" className="ez-btn ez-btn-outline" onClick={() => setActiveLevel(null)}>
              Level Map
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ============================================================================
   * 4. ACTIVE GAME ARENA (ZERO-SCROLL MOBILE)
   * ============================================================================ */
  return (
    <div className="ez-game-stage">
      <div className="ez-game-topbar">
        <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => setActiveLevel(null)}>
          <ArrowLeft size={14} /> Levels
        </button>
        <div className="ez-game-hud">
          <span className="ez-ink-pill">Lv {activeLevel}</span>
          <span className="ez-aqi-pill info">{activeMeta?.title}</span>
          {selectedGameId === 'rapid-fire' && <span className={`ez-aqi-pill ${timeLeft <= 10 ? 'danger' : 'warn'}`}><Clock size={13} /> {timeLeft}s</span>}
          {selectedGameId === 'survival-mode' && <span className="ez-aqi-pill danger">{'❤️'.repeat(Math.max(0, hearts))}{'🖤'.repeat(Math.max(0, 3 - hearts))}</span>}
          <span className="ez-aqi-pill good">⭐ {score}</span>
        </div>
        <div className="ez-font-ctrl">
          <button type="button" className={lang === 'hi' ? 'active' : ''} onClick={() => toggleLang('hi')}>हिन्दी</button>
          <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => toggleLang('en')}>EN</button>
        </div>
      </div>

      {greeting && (
        <div className={`ez-greeting-banner ${greeting.type} ez-animate-pop`}>
          <Sparkles size={15} />
          <span>{greeting.text}</span>
        </div>
      )}

      {/* GAME 1: VISUAL EXAM CROSSWORD */}
      {selectedGameId === 'crossword' && cwData && (
        <div className="ez-card ez-game-playcard ez-animate-slide">
          <div className="ez-game-qmeta">
            <strong>🧩 Visual Crossword · Level {activeLevel}</strong>
            <span className="ez-aqi-pill warn">{diffMeta.badge}</span>
          </div>
          <div
            className="ez-cw-grid"
            style={{ gridTemplateColumns: `repeat(${cwData.cols}, minmax(26px, 38px))` }}
          >
            {cwData.solutionGrid.map((rowArr, r) => rowArr.map((sol, c) => {
              if (!sol) return <div key={`${r}-${c}`} className="ez-cw-blank" />;
              const val = cwInputs[`${r}-${c}`] || '';
              const clueNum = cwData.clues.find((cl) => cl.row === r && cl.col === c)?.num;
              const isOk = cwChecked && val.toUpperCase() === sol;
              const isErr = cwChecked && val.toUpperCase() !== sol;
              return (
                <div key={`${r}-${c}`} className={`ez-cw-cell${isOk ? ' ok' : isErr ? ' err' : ''}`}>
                  {clueNum && <span className="ez-cw-num">{clueNum}</span>}
                  <input
                    value={val}
                    maxLength={1}
                    aria-label={`Row ${r + 1} Column ${c + 1}`}
                    onChange={(e) => handleCwCellChange(r, c, e.target.value)}
                  />
                </div>
              );
            }))}
          </div>
          <div className="ez-cw-clues">
            {cwData.clues.map((cl) => (
              <div key={`${cl.num}-${cl.dir}`} className="ez-cw-clue-row">
                <span className="ez-cw-emoji">{cl.emoji}</span>
                <div>
                  <strong>{cl.num} {cl.dir === 'across' ? 'Across →' : 'Down ↓'} ({cl.word.length} letters)</strong>
                  <div>{lang === 'hi' ? cl.clueHi : cl.clueEn}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="ez-game-bottom-bar">
            <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={revealCwHint}>
              <HelpCircle size={14} /> Reveal 1 Letter
            </button>
            <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={checkCrossword}>
              <CheckCircle2 size={14} /> Check Crossword
            </button>
          </div>
        </div>
      )}

      {/* GAME 2: EXAM WORDLE / WORD BUILDER */}
      {selectedGameId === 'word-builder' && wbData && (
        <div className="ez-card ez-game-playcard ez-animate-slide" style={{ textAlign: 'center' }}>
          <div className="ez-game-qmeta">
            <span>{wbData.subject}</span>
            <span className="ez-aqi-pill info">{wbData.word.length} Letters</span>
          </div>
          <div style={{ fontSize: '3.2rem', lineHeight: 1.1 }}>{wbData.emoji}</div>
          <div className="ez-game-qstem">{lang === 'hi' ? wbData.clueHi : wbData.clueEn}</div>
          <div className="ez-wb-slots">
            {wbData.word.split('').map((_, idx) => {
              const tileId = wbPickedIdxs[idx];
              const ch = tileId !== undefined ? wbTiles.find((t) => t.id === tileId)?.ch : '';
              return (
                <button
                  key={idx}
                  type="button"
                  className={`ez-wb-slot${wbStatus === 'won' ? ' ok' : wbStatus === 'wrong' ? ' err ez-animate-shake' : ''}`}
                  onClick={() => tileId !== undefined && handleWbTapTile(tileId)}
                >
                  {ch}
                </button>
              );
            })}
          </div>
          <div className="ez-wb-keyboard">
            {wbTiles.map((t) => {
              const used = wbPickedIdxs.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  disabled={used}
                  className={`ez-wb-key${used ? ' used' : ''}`}
                  onClick={() => handleWbTapTile(t.id)}
                >
                  {t.ch}
                </button>
              );
            })}
          </div>
          <div className="ez-game-bottom-bar">
            <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => setWbPickedIdxs([])}>
              Clear
            </button>
            <button
              type="button"
              className="ez-btn ez-btn-emerald ez-btn-sm"
              disabled={wbPickedIdxs.length < wbData.word.length}
              onClick={checkWordBuilder}
            >
              Submit Word
            </button>
          </div>
        </div>
      )}

      {/* GAME 3: VISUAL MEMORY FLIP CARDS */}
      {selectedGameId === 'memory-flip' && mfData && (
        <div className="ez-card ez-game-playcard">
          <div className="ez-game-qmeta">
            <strong>🃏 Flip &amp; Match ({mfMatched.length / 2} / {mfData.pairCount} Pairs)</strong>
            <span>Moves: {mfMoves}</span>
          </div>
          <div className="ez-memory-grid">
            {mfData.cards.map((card) => {
              const isOpen = mfFlipped.includes(card.uid) || mfMatched.includes(card.uid);
              const isDone = mfMatched.includes(card.uid);
              return (
                <button
                  key={card.uid}
                  type="button"
                  className={`ez-memory-card${isOpen ? ' open' : ''}${isDone ? ' matched' : ''}`}
                  onClick={() => handleMemoryFlip(card.uid)}
                >
                  {isOpen ? (
                    <>
                      <span style={{ fontSize: '1.4rem' }}>{card.emoji}</span>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, lineHeight: 1.25 }}>
                        {lang === 'hi' ? card.textHi : card.textEn}
                      </span>
                    </>
                  ) : (
                    <span style={{ fontSize: '1.4rem', opacity: 0.55 }}>❓</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* GAMES 4 & 5: RAPID-FIRE & SURVIVAL */}
      {(selectedGameId === 'rapid-fire' || selectedGameId === 'survival-mode') && (
        <div className="ez-card ez-game-playcard ez-animate-slide" key={`mcq-${qIdx}`}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 30 }}>Loading Level {activeLevel}…</div>
          ) : mcqPool[qIdx] ? (
            <>
              <div className="ez-game-qmeta"><span>Q{qIdx + 1} / {mcqPool.length}</span><span>{diffMeta.badge}</span></div>
              <div className="ez-game-qstem">{mcqPool[qIdx].question}</div>
              <div className="ez-options-list ez-compact-options">
                {['A', 'B', 'C', 'D'].map((k) => {
                  const txt = mcqPool[qIdx].options?.[k];
                  if (!txt) return null;
                  let cls = '';
                  if (selectedOpt) {
                    if (mcqPool[qIdx].correctAnswer === k) cls = ' correct';
                    else if (selectedOpt === k) cls = ' wrong ez-animate-shake';
                  }
                  return (
                    <button key={k} type="button" disabled={Boolean(selectedOpt)} className={`ez-option-card${cls}`} onClick={() => handleMcqAnswer(k)}>
                      <span className="ez-opt-key">{k}</span>
                      <span className="ez-opt-text">{txt}</span>
                    </button>
                  );
                })}
              </div>
              <div className="ez-game-bottom-bar">
                <button
                  type="button"
                  className="ez-btn ez-btn-outline ez-btn-sm"
                  disabled={Boolean(selectedOpt)}
                  onClick={() => {
                    if (qIdx + 1 >= mcqPool.length) {
                      const pct = Math.round((correctCount / Math.max(1, mcqPool.length)) * 100);
                      completeLevel({ pct, finalScore: score, finalXp: xpEarned, finalMaxStreak: maxStreak });
                    } else {
                      setQIdx((i) => i + 1);
                    }
                  }}
                >
                  Skip (0 pts)
                </button>
                <button
                  type="button"
                  className="ez-btn ez-btn-emerald ez-btn-sm"
                  onClick={() => {
                    const pct = Math.round((correctCount / Math.max(1, mcqPool.length)) * 100);
                    completeLevel({ pct, finalScore: score, finalXp: xpEarned, finalMaxStreak: maxStreak });
                  }}
                >
                  Finish Level
                </button>
              </div>
            </>
          ) : <div>No questions available.</div>}
        </div>
      )}

      {/* GAME 6: MATCH THE PAIRS */}
      {selectedGameId === 'match-pairs' && (
        <div className="ez-card ez-game-playcard">
          <div className="ez-game-qmeta"><strong>Match the Pairs · Level {activeLevel}</strong><span>{matchedIds.length}/{leftItems.length}</span></div>
          <div className="ez-match-grid">
            <div className="ez-match-col">
              {leftItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={matchedIds.includes(item.id)}
                  className={`ez-match-tile${matchedIds.includes(item.id) ? ' matched' : ''}${selectedLeft?.id === item.id ? ' active' : ''}`}
                  onClick={() => setSelectedLeft(item)}
                >
                  {lang === 'hi' ? item.leftHi : item.leftEn}
                </button>
              ))}
            </div>
            <div className="ez-match-col">
              {rightItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={matchedIds.includes(item.id)}
                  className={`ez-match-tile${matchedIds.includes(item.id) ? ' matched' : ''}${wrongPairFlash === item.id ? ' wrong ez-animate-shake' : ''}`}
                  onClick={() => handlePairRightTap(item)}
                >
                  {lang === 'hi' ? item.rightHi : item.rightEn}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* GAME 7: TRUE / FALSE */}
      {selectedGameId === 'true-false' && tfItems[qIdx] && (
        <div className="ez-card ez-game-playcard ez-animate-slide" key={`tf-${qIdx}`}>
          <div className="ez-game-qmeta"><span>Fact {qIdx + 1} / {tfItems.length}</span><span>Level {activeLevel}</span></div>
          <div className="ez-game-qstem" style={{ textAlign: 'center', padding: '10px 4px' }}>{lang === 'hi' ? tfItems[qIdx].hi : tfItems[qIdx].en}</div>
          <div className="ez-tf-actions">
            <button
              type="button"
              disabled={revealed}
              className={`ez-tf-btn true${revealed && tfItems[qIdx].answer ? ' correct' : ''}`}
              onClick={() => {
                const ok = tfItems[qIdx].answer === true;
                setRevealed(true);
                if (ok) { setCorrectCount((c) => c + 1); setScore((s) => s + 15); setXpEarned((x) => x + 15); }
                else setWrongCount((w) => w + 1);
                setGreeting({ type: ok ? 'correct' : 'wrong', text: getAnswerGreeting({ type: ok ? 'correct' : 'wrong', lang, seed: qIdx }) });
              }}
            >
              <CheckCircle2 size={18} /> TRUE
            </button>
            <button
              type="button"
              disabled={revealed}
              className={`ez-tf-btn false${revealed && !tfItems[qIdx].answer ? ' correct' : ''}`}
              onClick={() => {
                const ok = tfItems[qIdx].answer === false;
                setRevealed(true);
                if (ok) { setCorrectCount((c) => c + 1); setScore((s) => s + 15); setXpEarned((x) => x + 15); }
                else setWrongCount((w) => w + 1);
                setGreeting({ type: ok ? 'correct' : 'wrong', text: getAnswerGreeting({ type: ok ? 'correct' : 'wrong', lang, seed: qIdx }) });
              }}
            >
              <XCircle size={18} /> FALSE
            </button>
          </div>
          {revealed && <div className="ez-explanation-box ok"><p className="ez-exp-body">{lang === 'hi' ? tfItems[qIdx].expHi : tfItems[qIdx].expEn}</p></div>}
          {revealed && (
            <div className="ez-game-bottom-bar">
              <button
                type="button"
                className="ez-btn ez-btn-primary"
                style={{ width: '100%' }}
                onClick={() => {
                  if (qIdx + 1 >= tfItems.length) {
                    const pct = Math.round((correctCount / Math.max(1, tfItems.length)) * 100);
                    completeLevel({ pct, finalScore: score, finalXp: xpEarned, finalMaxStreak: correctCount });
                  } else { setQIdx((i) => i + 1); setRevealed(false); }
                }}
              >
                {qIdx + 1 >= tfItems.length ? 'Finish Level' : 'Next Fact →'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* GAME 8: ASSERTION & REASON */}
      {selectedGameId === 'assertion-reason' && arItems[qIdx] && (
        <div className="ez-card ez-game-playcard ez-animate-slide" key={`ar-${qIdx}`}>
          <div className="ez-game-qmeta"><span>Case {qIdx + 1} / {arItems.length}</span><span>Level {activeLevel}</span></div>
          <div className="ez-ar-box">
            <div><strong>Assertion (A):</strong> {lang === 'hi' ? arItems[qIdx].assertionHi : arItems[qIdx].assertionEn}</div>
            <div><strong>Reason (R):</strong> {lang === 'hi' ? arItems[qIdx].reasonHi : arItems[qIdx].reasonEn}</div>
          </div>
          <div className="ez-options-list ez-compact-options">
            {['A', 'B', 'C', 'D'].map((k) => {
              let cls = '';
              if (revealed) {
                if (arItems[qIdx].correct === k) cls = ' correct';
                else if (selectedOpt === k) cls = ' wrong ez-animate-shake';
              }
              return (
                <button
                  key={k}
                  type="button"
                  disabled={revealed}
                  className={`ez-option-card${cls}`}
                  onClick={() => {
                    const ok = k === arItems[qIdx].correct;
                    setSelectedOpt(k);
                    setRevealed(true);
                    if (ok) { setCorrectCount((c) => c + 1); setScore((s) => s + 25); setXpEarned((x) => x + 25); }
                    else setWrongCount((w) => w + 1);
                    setGreeting({ type: ok ? 'correct' : 'wrong', text: getAnswerGreeting({ type: ok ? 'correct' : 'wrong', lang, seed: qIdx }) });
                  }}
                >
                  <span className="ez-opt-key">{k}</span>
                  <span className="ez-opt-text">{AR_OPTION_LABELS[lang === 'hi' ? 'hi' : 'en'][k]}</span>
                </button>
              );
            })}
          </div>
          {revealed && (
            <div className="ez-game-bottom-bar">
              <button
                type="button"
                className="ez-btn ez-btn-primary"
                style={{ width: '100%' }}
                onClick={() => {
                  if (qIdx + 1 >= arItems.length) {
                    const pct = Math.round((correctCount / Math.max(1, arItems.length)) * 100);
                    completeLevel({ pct, finalScore: score, finalXp: xpEarned, finalMaxStreak: correctCount });
                  } else { setQIdx((i) => i + 1); setSelectedOpt(''); setRevealed(false); }
                }}
              >
                {qIdx + 1 >= arItems.length ? 'Finish Level' : 'Next Case →'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* GAME 9: CHRONOLOGY BUILDER */}
      {selectedGameId === 'chronology-game' && chronoSet && (
        <div className="ez-card ez-game-playcard ez-animate-slide">
          <div className="ez-game-qmeta"><strong>{lang === 'hi' ? chronoSet.titleHi : chronoSet.title}</strong><span>Level {activeLevel}</span></div>
          <div className="ez-options-list ez-compact-options">
            {chronoChoices.map((ev) => {
              const orderNum = chronoPicked.findIndex((p) => p.id === ev.id);
              const correctOrder = chronoSet.events.findIndex((e) => e.id === ev.id);
              let cls = orderNum >= 0 ? ' selected' : '';
              if (chronoChecked) cls = orderNum === correctOrder ? ' correct' : ' wrong';
              return (
                <button
                  key={ev.id}
                  type="button"
                  className={`ez-option-card${cls}`}
                  onClick={() => {
                    if (chronoChecked) return;
                    setChronoPicked((prev) => (prev.some((p) => p.id === ev.id) ? prev.filter((p) => p.id !== ev.id) : [...prev, ev]));
                  }}
                >
                  <span className="ez-opt-key">{orderNum >= 0 ? orderNum + 1 : '•'}</span>
                  <span className="ez-opt-text">
                    {lang === 'hi' ? ev.hi : ev.en}
                    {chronoChecked && <strong style={{ marginLeft: 8, color: 'var(--primary)' }}>({ev.displayYear || ev.year})</strong>}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="ez-game-bottom-bar">
            {!chronoChecked ? (
              <button
                type="button"
                className="ez-btn ez-btn-primary"
                style={{ width: '100%' }}
                disabled={chronoPicked.length < chronoSet.events.length}
                onClick={() => {
                  const hits = chronoSet.events.filter((e, i) => chronoPicked[i]?.id === e.id).length;
                  const pct = Math.round((hits / chronoSet.events.length) * 100);
                  const pts = Math.round(pct * diffMeta.xpMult);
                  setChronoChecked(true);
                  setScore(pts);
                  setXpEarned(pts);
                  window.setTimeout(() => completeLevel({ pct, finalScore: pts, finalXp: pts, finalMaxStreak: hits }), 900);
                }}
              >
                <Award size={15} /> Verify Timeline ({chronoPicked.length}/{chronoSet.events.length})
              </button>
            ) : (
              <button type="button" className="ez-btn ez-btn-emerald" style={{ width: '100%' }} onClick={() => setActiveLevel(null)}>
                Back to Level Map
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
