import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Flame,
  Gamepad2,
  Heart,
  Languages,
  Layers,
  ListOrdered,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  ASSERTION_REASON_BANK,
  CHRONOLOGY_SETS,
  DIFFICULTY_LEVELS,
  getAnswerGreeting,
  inferQuestionDifficulty,
  MATCH_PAIR_DECKS,
  TRUE_FALSE_BANK,
} from '../data/gameContent';
import { buildDailyChallengeSet } from '../utils/mcqLoader';
import { loadGameStats, recordGameSession } from '../utils/storage';
import { trackToolOpen } from '../utils/analytics';

const GAME_MODES = [
  {
    id: 'rapid-fire',
    title: 'Rapid-Fire Blitz',
    titleHi: '60-सेकंड रैपिड फायर',
    desc: '60-second MCQ sprint · Streak combos & speed XP',
    icon: Zap,
    accent: '#f59e0b',
    badge: '⚡ 60s Sprint',
  },
  {
    id: 'survival-mode',
    title: 'Survival (3 Hearts)',
    titleHi: 'सर्वाइवल मोड (3 लाइफ)',
    desc: 'Keep going until 3 wrong · Skip safely with 0 penalty',
    icon: Heart,
    accent: '#e11d48',
    badge: '❤️ Endless',
  },
  {
    id: 'match-pairs',
    title: 'Match the Pairs',
    titleHi: 'जोड़ी मिलाओ (Match Pairs)',
    desc: 'Connect Articles, Bihar Districts, Battles & Vitamins',
    icon: Layers,
    accent: '#2563eb',
    badge: '🧩 Interactive',
  },
  {
    id: 'true-false',
    title: 'True / False Flash',
    titleHi: 'सही या गलत (True/False)',
    desc: 'One-tap high-yield fact verification with explanations',
    icon: CheckCircle2,
    accent: '#10b981',
    badge: '✅ Instant',
  },
  {
    id: 'assertion-reason',
    title: 'Assertion & Reason',
    titleHi: 'कथन एवं कारण (Officer)',
    desc: 'BPSC / UPSC analytical statement reasoning challenge',
    icon: Shield,
    accent: '#7c3aed',
    badge: '🧠 Officer Pro',
  },
  {
    id: 'chronology-game',
    title: 'Chronology Builder',
    titleHi: 'कालक्रम सजाओ (Timeline)',
    desc: 'Tap historic & constitutional events in exact year order',
    icon: ListOrdered,
    accent: '#0ea5e9',
    badge: '⏳ Timeline',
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

export default function LearningGamesArcade({ manifest, onBack }) {
  const [lang, setLang] = useState(() => localStorage.getItem('bez_q_lang') || 'hi');
  const [difficulty, setDifficulty] = useState('medium');
  const [activeGame, setActiveGame] = useState(null); // null | gameId
  const [stats, setStats] = useState(loadGameStats);

  // Shared game session state
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);
  const [greeting, setGreeting] = useState(null); // { type, text }
  const [finished, setFinished] = useState(false);

  // Rapid-Fire & Survival MCQ state
  const [mcqPool, setMcqPool] = useState([]);
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState('');
  const [timeLeft, setTimeLeft] = useState(60);
  const [hearts, setHearts] = useState(3);

  // Match Pairs state
  const [pairDeckIdx, setPairDeckIdx] = useState(0);
  const [leftItems, setLeftItems] = useState([]);
  const [rightItems, setRightItems] = useState([]);
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [wrongPairFlash, setWrongPairFlash] = useState(null);

  // True/False & Assertion-Reason state
  const [tfItems, setTfItems] = useState([]);
  const [arItems, setArItems] = useState([]);
  const [revealed, setRevealed] = useState(false);

  // Chronology state
  const [chronoIdx, setChronoIdx] = useState(0);
  const [chronoChoices, setChronoChoices] = useState([]);
  const [chronoPicked, setChronoPicked] = useState([]);
  const [chronoChecked, setChronoChecked] = useState(false);

  const qStartRef = useRef(Date.now());
  const diffMeta = useMemo(() => DIFFICULTY_LEVELS.find((d) => d.id === difficulty) || DIFFICULTY_LEVELS[1], [difficulty]);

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
    setSkippedCount(0);
    setGreeting(null);
    setFinished(false);
    setQIdx(0);
    setSelectedOpt('');
    setRevealed(false);
    setHearts(3);
    setTimeLeft(60);
    qStartRef.current = Date.now();
  };

  const finishGame = (finalScore = score, finalXp = xpEarned, finalMaxStreak = maxStreak) => {
    setFinished(true);
    const updated = recordGameSession({
      gameId: activeGame,
      score: finalScore,
      xpEarned: finalXp,
      maxStreak: finalMaxStreak,
    });
    setStats(updated);
  };

  const launchGame = async (gameId) => {
    trackToolOpen(gameId, GAME_MODES.find((g) => g.id === gameId)?.title || gameId);
    resetSession();
    setActiveGame(gameId);

    if (gameId === 'rapid-fire' || gameId === 'survival-mode') {
      setLoading(true);
      try {
        const ds = await buildDailyChallengeSet(manifest, { useDailySeed: false, count: 40 });
        const all = ds?.questions || [];
        const filtered = all.filter((q) => inferQuestionDifficulty(q) === difficulty);
        const pool = filtered.length >= 10 ? shuffleArr(filtered) : shuffleArr(all);
        setMcqPool(pool);
      } catch {
        setMcqPool([]);
      } finally {
        setLoading(false);
      }
      return;
    }

    if (gameId === 'match-pairs') {
      const matchingDecks = MATCH_PAIR_DECKS.filter((d) => d.difficulty === difficulty);
      const deck = matchingDecks[0] || MATCH_PAIR_DECKS[0];
      const dIdx = MATCH_PAIR_DECKS.indexOf(deck);
      loadPairDeck(dIdx >= 0 ? dIdx : 0);
      return;
    }

    if (gameId === 'true-false') {
      const byDiff = TRUE_FALSE_BANK.filter((item) => item.difficulty === difficulty);
      const rest = TRUE_FALSE_BANK.filter((item) => item.difficulty !== difficulty);
      setTfItems([...shuffleArr(byDiff), ...shuffleArr(rest)].slice(0, 10));
      return;
    }

    if (gameId === 'assertion-reason') {
      setArItems(shuffleArr(ASSERTION_REASON_BANK));
      return;
    }

    if (gameId === 'chronology-game') {
      loadChronoSet(0);
    }
  };

  const loadPairDeck = (idx) => {
    const safeIdx = idx % MATCH_PAIR_DECKS.length;
    const deck = MATCH_PAIR_DECKS[safeIdx];
    setPairDeckIdx(safeIdx);
    setLeftItems(shuffleArr(deck.pairs));
    setRightItems(shuffleArr(deck.pairs));
    setSelectedLeft(null);
    setMatchedIds([]);
    setWrongPairFlash(null);
  };

  const loadChronoSet = (idx) => {
    const safeIdx = idx % CHRONOLOGY_SETS.length;
    const set = CHRONOLOGY_SETS[safeIdx];
    setChronoIdx(safeIdx);
    setChronoChoices(shuffleArr(set.events));
    setChronoPicked([]);
    setChronoChecked(false);
  };

  // 60-second Rapid-Fire countdown
  useEffect(() => {
    if (activeGame !== 'rapid-fire' || finished || loading) return undefined;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          finishGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeGame, finished, loading]);

  const handleMcqAnswer = (optKey) => {
    if (selectedOpt || !mcqPool[qIdx]) return;
    const q = mcqPool[qIdx];
    const isCorrect = optKey === q.correctAnswer;
    const elapsedMs = Date.now() - qStartRef.current;
    const isFast = elapsedMs < 5500;
    setSelectedOpt(optKey);

    if (isCorrect) {
      const nextStreak = streak + 1;
      const nextMax = Math.max(maxStreak, nextStreak);
      const pts = Math.round((10 + (isFast ? 5 : 0) + Math.min(10, nextStreak * 2)) * diffMeta.xpMult);
      const nextScore = score + pts;
      const nextXp = xpEarned + pts;
      setStreak(nextStreak);
      setMaxStreak(nextMax);
      setCorrectCount((c) => c + 1);
      setScore(nextScore);
      setXpEarned(nextXp);
      setGreeting({
        type: 'correct',
        text: `${getAnswerGreeting({ type: 'correct', streak: nextStreak, fast: isFast, lang, seed: qIdx })} (+${pts} XP)`,
      });
      window.setTimeout(() => {
        if (qIdx + 1 >= mcqPool.length) {
          finishGame(nextScore, nextXp, nextMax);
        } else {
          setQIdx((i) => i + 1);
          setSelectedOpt('');
          qStartRef.current = Date.now();
        }
      }, activeGame === 'rapid-fire' ? 650 : 1050);
    } else {
      const nextScore = Math.max(0, score - 2);
      setStreak(0);
      setWrongCount((w) => w + 1);
      setScore(nextScore);
      setGreeting({
        type: 'wrong',
        text: `${getAnswerGreeting({ type: 'wrong', lang, seed: qIdx })} (−2 pts · Ans: ${q.correctAnswer})`,
      });
      if (activeGame === 'survival-mode') {
        const nextHearts = hearts - 1;
        setHearts(nextHearts);
        if (nextHearts <= 0) {
          window.setTimeout(() => finishGame(nextScore, xpEarned, maxStreak), 1100);
          return;
        }
      }
      window.setTimeout(() => {
        if (qIdx + 1 >= mcqPool.length) {
          finishGame(nextScore, xpEarned, maxStreak);
        } else {
          setQIdx((i) => i + 1);
          setSelectedOpt('');
          qStartRef.current = Date.now();
        }
      }, activeGame === 'rapid-fire' ? 850 : 1350);
    }
  };

  const handleMcqSkip = () => {
    if (selectedOpt || !mcqPool[qIdx]) return;
    setSkippedCount((s) => s + 1);
    setGreeting({ type: 'skip', text: getAnswerGreeting({ type: 'skip', lang, seed: qIdx }) });
    if (qIdx + 1 >= mcqPool.length) {
      finishGame();
    } else {
      setQIdx((i) => i + 1);
      setSelectedOpt('');
      qStartRef.current = Date.now();
    }
  };

  const handlePairRightTap = (rightItem) => {
    if (!selectedLeft || matchedIds.includes(rightItem.id)) return;
    if (selectedLeft.id === rightItem.id) {
      const nextMatched = [...matchedIds, rightItem.id];
      const nextStreak = streak + 1;
      const nextMax = Math.max(maxStreak, nextStreak);
      const pts = Math.round(15 * diffMeta.xpMult);
      const nextScore = score + pts;
      const nextXp = xpEarned + pts;
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      setStreak(nextStreak);
      setMaxStreak(nextMax);
      setCorrectCount((c) => c + 1);
      setScore(nextScore);
      setXpEarned(nextXp);
      setGreeting({
        type: 'correct',
        text: `${getAnswerGreeting({ type: 'correct', streak: nextStreak, lang, seed: nextMatched.length })} (+${pts} XP)`,
      });
      if (nextMatched.length >= leftItems.length) {
        window.setTimeout(() => finishGame(nextScore, nextXp, nextMax), 700);
      }
    } else {
      setStreak(0);
      setWrongCount((w) => w + 1);
      setScore((s) => Math.max(0, s - 3));
      setWrongPairFlash(rightItem.id);
      setGreeting({ type: 'wrong', text: getAnswerGreeting({ type: 'wrong', lang, seed: wrongCount }) });
      window.setTimeout(() => setWrongPairFlash(null), 500);
    }
  };

  const handleTrueFalse = (choice) => {
    if (revealed || !tfItems[qIdx]) return;
    const item = tfItems[qIdx];
    const ok = choice === item.answer;
    setRevealed(true);
    if (ok) {
      const nextStreak = streak + 1;
      const nextMax = Math.max(maxStreak, nextStreak);
      const pts = Math.round(12 * diffMeta.xpMult);
      setStreak(nextStreak);
      setMaxStreak(nextMax);
      setCorrectCount((c) => c + 1);
      setScore((s) => s + pts);
      setXpEarned((x) => x + pts);
      setGreeting({
        type: 'correct',
        text: `${getAnswerGreeting({ type: 'correct', streak: nextStreak, lang, seed: qIdx })} (+${pts} XP)`,
      });
    } else {
      setStreak(0);
      setWrongCount((w) => w + 1);
      setScore((s) => Math.max(0, s - 3));
      setGreeting({ type: 'wrong', text: getAnswerGreeting({ type: 'wrong', lang, seed: qIdx }) });
    }
  };

  const handleArSelect = (letter) => {
    if (revealed || !arItems[qIdx]) return;
    const item = arItems[qIdx];
    const ok = letter === item.correct;
    setSelectedOpt(letter);
    setRevealed(true);
    if (ok) {
      const nextStreak = streak + 1;
      const nextMax = Math.max(maxStreak, nextStreak);
      const pts = Math.round(20 * diffMeta.xpMult);
      setStreak(nextStreak);
      setMaxStreak(nextMax);
      setCorrectCount((c) => c + 1);
      setScore((s) => s + pts);
      setXpEarned((x) => x + pts);
      setGreeting({
        type: 'correct',
        text: `${getAnswerGreeting({ type: 'correct', streak: nextStreak, lang, seed: qIdx })} (+${pts} XP)`,
      });
    } else {
      setStreak(0);
      setWrongCount((w) => w + 1);
      setScore((s) => Math.max(0, s - 4));
      setGreeting({ type: 'wrong', text: getAnswerGreeting({ type: 'wrong', lang, seed: qIdx }) });
    }
  };

  const handleChronoTap = (ev) => {
    if (chronoChecked) return;
    if (chronoPicked.some((p) => p.id === ev.id)) {
      setChronoPicked((prev) => prev.filter((p) => p.id !== ev.id));
    } else {
      setChronoPicked((prev) => [...prev, ev]);
    }
  };

  const verifyChronology = () => {
    const set = CHRONOLOGY_SETS[chronoIdx];
    if (!set || chronoPicked.length < set.events.length) return;
    const expectedIds = set.events.map((e) => e.id);
    const pickedIds = chronoPicked.map((e) => e.id);
    const exactCorrect = expectedIds.every((id, i) => id === pickedIds[i]);
    setChronoChecked(true);
    if (exactCorrect) {
      const pts = Math.round(30 * diffMeta.xpMult);
      setCorrectCount((c) => c + 1);
      setScore((s) => s + pts);
      setXpEarned((x) => x + pts);
      setStreak((st) => {
        const next = st + 1;
        setMaxStreak((m) => Math.max(m, next));
        return next;
      });
      setGreeting({ type: 'correct', text: `${getAnswerGreeting({ type: 'correct', streak: streak + 1, lang, seed: chronoIdx })} (+${pts} XP)` });
    } else {
      setWrongCount((w) => w + 1);
      setStreak(0);
      setGreeting({ type: 'wrong', text: getAnswerGreeting({ type: 'wrong', lang, seed: chronoIdx }) });
    }
  };

  /* ============================================================================
   * 1. GAMES ARCADE LOBBY
   * ============================================================================ */
  if (!activeGame) {
    return (
      <div className="ez-arcade-wrap">
        <div className="ez-setup-nav">
          <button type="button" className="ez-btn ez-btn-outline" onClick={onBack}>
            <ArrowLeft size={15} /> Back to Home
          </button>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="ez-font-ctrl" role="group" aria-label="Game language">
              <Languages size={13} />
              <button type="button" className={lang === 'hi' ? 'active' : ''} onClick={() => toggleLang('hi')}>हिन्दी</button>
              <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => toggleLang('en')}>EN</button>
            </div>
            <span className="ez-aqi-pill good"><Trophy size={13} /> {stats.totalXp} XP</span>
            <span className="ez-aqi-pill warn"><Flame size={13} /> Best Streak: {stats.bestStreak}</span>
          </div>
        </div>

        <div className="ez-card ez-arcade-hero">
          <div className="ez-arcade-hero-top">
            <div>
              <span className="ez-aqi-pill info"><Gamepad2 size={13} /> AdhikariPrep Interactive Learning Arcade</span>
              <h1>Learn Faster with 6 Exam Game Patterns</h1>
              <p>Zero-scroll mobile cards, instant greetings, combo streaks, and 3 difficulty levels built for BPSC, Bihar SI &amp; SSC retention.</p>
            </div>
            <div className="ez-diff-picker">
              <span className="ez-diff-label">Choose Difficulty Level:</span>
              <div className="ez-diff-pills">
                {DIFFICULTY_LEVELS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    className={`ez-diff-btn${difficulty === d.id ? ' active' : ''}`}
                    style={difficulty === d.id ? { borderColor: d.color, background: `${d.color}18`, color: d.color } : undefined}
                    onClick={() => setDifficulty(d.id)}
                  >
                    <strong>{lang === 'hi' ? d.labelHi : d.label}</strong>
                    <small>{d.xpMult}x XP</small>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="ez-arcade-grid">
            {GAME_MODES.map((g) => {
              const IconComp = g.icon;
              const best = stats.highScores?.[g.id] || 0;
              return (
                <button
                  key={g.id}
                  type="button"
                  className="ez-game-card"
                  onClick={() => launchGame(g.id)}
                >
                  <div className="ez-game-card-top">
                    <span className="ez-game-icon" style={{ background: `${g.accent}1a`, color: g.accent }}>
                      <IconComp size={22} />
                    </span>
                    <span className="ez-game-badge" style={{ color: g.accent, background: `${g.accent}14` }}>{g.badge}</span>
                  </div>
                  <h3>{lang === 'hi' ? g.titleHi : g.title}</h3>
                  <p>{g.desc}</p>
                  <div className="ez-game-card-foot">
                    <span>{best > 0 ? `🏆 Best: ${best} pts` : 'New Challenge'}</span>
                    <span className="ez-game-play">Play <Play size={13} /></span>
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
   * 2. FINISHED SUMMARY CARD
   * ============================================================================ */
  if (finished) {
    const activeMeta = GAME_MODES.find((g) => g.id === activeGame);
    return (
      <div className="ez-arcade-wrap">
        <div className="ez-card ez-game-result ez-animate-pop">
          <div className="ez-game-result-icon">
            <Trophy size={38} />
          </div>
          <span className="ez-aqi-pill good">{activeMeta?.title} · {diffMeta.badge}</span>
          <h2>{lang === 'hi' ? 'शानदार प्रदर्शन, अधिकारी! 🎉' : 'Awesome Session, Officer! 🎉'}</h2>
          <div className="ez-kpi-row" style={{ justifyContent: 'center', margin: '14px 0' }}>
            <div className="ez-kpi-box"><span>Score</span><strong>{score}</strong></div>
            <div className="ez-kpi-box"><span>XP Earned</span><strong style={{ color: '#10b981' }}>+{xpEarned} XP</strong></div>
            <div className="ez-kpi-box"><span>Correct / Wrong</span><strong>{correctCount} / {wrongCount}</strong></div>
            <div className="ez-kpi-box"><span>Best Streak</span><strong style={{ color: '#f59e0b' }}>🔥 {maxStreak}</strong></div>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="ez-btn ez-btn-primary" onClick={() => launchGame(activeGame)}>
              <RotateCcw size={15} /> Play Again
            </button>
            <button type="button" className="ez-btn ez-btn-outline" onClick={() => setActiveGame(null)}>
              <Gamepad2 size={15} /> All Games
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ============================================================================
   * 3. ACTIVE ZERO-SCROLL GAME ARENA
   * ============================================================================ */
  const activeMeta = GAME_MODES.find((g) => g.id === activeGame);

  return (
    <div className="ez-game-stage">
      {/* Compact Sticky Top Bar */}
      <div className="ez-game-topbar">
        <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => setActiveGame(null)}>
          <ArrowLeft size={14} /> Games
        </button>
        <div className="ez-game-hud">
          <span className="ez-aqi-pill info">{activeMeta?.title}</span>
          {activeGame === 'rapid-fire' && (
            <span className={`ez-aqi-pill ${timeLeft <= 10 ? 'danger' : 'warn'}`}>
              <Clock size={13} /> {timeLeft}s
            </span>
          )}
          {activeGame === 'survival-mode' && (
            <span className="ez-aqi-pill danger">
              {'❤️'.repeat(Math.max(0, hearts))}{'🖤'.repeat(Math.max(0, 3 - hearts))}
            </span>
          )}
          <span className="ez-aqi-pill good">⭐ {score}</span>
          {streak >= 2 && <span className="ez-aqi-pill warn ez-animate-pop">🔥 {streak}x</span>}
        </div>
        <div className="ez-font-ctrl">
          <button type="button" className={lang === 'hi' ? 'active' : ''} onClick={() => toggleLang('hi')}>हिन्दी</button>
          <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => toggleLang('en')}>EN</button>
        </div>
      </div>

      {/* Live Greeting Banner */}
      {greeting && (
        <div key={`${greeting.type}-${qIdx}-${matchedIds.length}-${wrongCount}`} className={`ez-greeting-banner ${greeting.type} ez-animate-pop`}>
          <Sparkles size={15} />
          <span>{greeting.text}</span>
        </div>
      )}

      {/* GAME A & B: RAPID-FIRE / SURVIVAL */}
      {(activeGame === 'rapid-fire' || activeGame === 'survival-mode') && (
        <div className="ez-card ez-game-playcard ez-animate-slide" key={`mcq-${qIdx}`}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 36 }}>Loading questions…</div>
          ) : mcqPool[qIdx] ? (
            <>
              <div className="ez-game-qmeta">
                <span>Q{qIdx + 1} / {mcqPool.length}</span>
                <span className="ez-aqi-pill" style={{ background: `${diffMeta.color}18`, color: diffMeta.color }}>{diffMeta.badge}</span>
              </div>
              <div className="ez-game-qstem">{mcqPool[qIdx].question}</div>
              <div className="ez-options-list ez-compact-options">
                {['A', 'B', 'C', 'D'].map((k) => {
                  const txt = mcqPool[qIdx].options?.[k];
                  if (!txt) return null;
                  const isCorrect = mcqPool[qIdx].correctAnswer === k;
                  const isChosen = selectedOpt === k;
                  let cls = '';
                  if (selectedOpt) {
                    if (isCorrect) cls = ' correct';
                    else if (isChosen) cls = ' wrong ez-animate-shake';
                  }
                  return (
                    <button
                      key={k}
                      type="button"
                      className={`ez-option-card${cls}`}
                      disabled={Boolean(selectedOpt)}
                      onClick={() => handleMcqAnswer(k)}
                    >
                      <span className="ez-opt-key">{k}</span>
                      <span className="ez-opt-text">{txt}</span>
                    </button>
                  );
                })}
              </div>
              <div className="ez-game-bottom-bar">
                <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={handleMcqSkip} disabled={Boolean(selectedOpt)}>
                  Skip (0 pts) <ArrowRight size={14} />
                </button>
                <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={() => finishGame()}>
                  Finish Session
                </button>
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: 24 }}>No questions available.</div>
          )}
        </div>
      )}

      {/* GAME C: MATCH THE PAIRS */}
      {activeGame === 'match-pairs' && (
        <div className="ez-card ez-game-playcard">
          <div className="ez-game-qmeta">
            <strong>{lang === 'hi' ? MATCH_PAIR_DECKS[pairDeckIdx]?.titleHi : MATCH_PAIR_DECKS[pairDeckIdx]?.title}</strong>
            <div style={{ display: 'flex', gap: 6 }}>
              {MATCH_PAIR_DECKS.map((d, idx) => (
                <button
                  key={d.id}
                  type="button"
                  className={`ez-chip-btn${pairDeckIdx === idx ? ' active' : ''}`}
                  onClick={() => loadPairDeck(idx)}
                >
                  Deck {idx + 1}
                </button>
              ))}
            </div>
          </div>
          <p className="ez-muted-copy" style={{ margin: '0 0 10px' }}>
            {lang === 'hi' ? 'बाईं ओर से एक कार्ड चुनें, फिर दाईं ओर सही जोड़ी पर टैप करें।' : 'Tap an item on the left, then tap its matching fact on the right.'}
          </p>
          <div className="ez-match-grid">
            <div className="ez-match-col">
              {leftItems.map((item) => {
                const done = matchedIds.includes(item.id);
                const active = selectedLeft?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={done}
                    className={`ez-match-tile${done ? ' matched' : ''}${active ? ' active' : ''}`}
                    onClick={() => setSelectedLeft(item)}
                  >
                    {lang === 'hi' ? item.leftHi : item.leftEn}
                  </button>
                );
              })}
            </div>
            <div className="ez-match-col">
              {rightItems.map((item) => {
                const done = matchedIds.includes(item.id);
                const bad = wrongPairFlash === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={done}
                    className={`ez-match-tile${done ? ' matched' : ''}${bad ? ' wrong ez-animate-shake' : ''}`}
                    onClick={() => handlePairRightTap(item)}
                  >
                    {lang === 'hi' ? item.rightHi : item.rightEn}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* GAME D: TRUE / FALSE FLASH */}
      {activeGame === 'true-false' && tfItems[qIdx] && (
        <div className="ez-card ez-game-playcard ez-animate-slide" key={`tf-${qIdx}`}>
          <div className="ez-game-qmeta">
            <span>Fact {qIdx + 1} / {tfItems.length}</span>
            <span className="ez-aqi-pill info">{tfItems[qIdx].difficulty.toUpperCase()}</span>
          </div>
          <div className="ez-game-qstem" style={{ fontSize: '1.12rem', textAlign: 'center', padding: '14px 4px' }}>
            {lang === 'hi' ? tfItems[qIdx].hi : tfItems[qIdx].en}
          </div>
          <div className="ez-tf-actions">
            <button
              type="button"
              disabled={revealed}
              className={`ez-tf-btn true${revealed && tfItems[qIdx].answer ? ' correct' : ''}`}
              onClick={() => handleTrueFalse(true)}
            >
              <CheckCircle2 size={20} /> {lang === 'hi' ? 'सही (TRUE)' : 'TRUE'}
            </button>
            <button
              type="button"
              disabled={revealed}
              className={`ez-tf-btn false${revealed && !tfItems[qIdx].answer ? ' correct' : ''}`}
              onClick={() => handleTrueFalse(false)}
            >
              <XCircle size={20} /> {lang === 'hi' ? 'गलत (FALSE)' : 'FALSE'}
            </button>
          </div>
          {revealed && (
            <div className="ez-explanation-box ok" style={{ marginTop: 12 }}>
              <p className="ez-exp-body">{lang === 'hi' ? tfItems[qIdx].expHi : tfItems[qIdx].expEn}</p>
            </div>
          )}
          <div className="ez-game-bottom-bar">
            {!revealed ? (
              <button
                type="button"
                className="ez-btn ez-btn-outline ez-btn-sm"
                onClick={() => {
                  setSkippedCount((s) => s + 1);
                  setGreeting({ type: 'skip', text: getAnswerGreeting({ type: 'skip', lang, seed: qIdx }) });
                  if (qIdx + 1 >= tfItems.length) finishGame();
                  else setQIdx((i) => i + 1);
                }}
              >
                Skip (0 pts)
              </button>
            ) : (
              <button
                type="button"
                className="ez-btn ez-btn-primary"
                style={{ width: '100%' }}
                onClick={() => {
                  if (qIdx + 1 >= tfItems.length) finishGame();
                  else {
                    setQIdx((i) => i + 1);
                    setRevealed(false);
                  }
                }}
              >
                {qIdx + 1 >= tfItems.length ? 'Finish & View XP' : 'Next Fact →'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* GAME E: ASSERTION & REASON */}
      {activeGame === 'assertion-reason' && arItems[qIdx] && (
        <div className="ez-card ez-game-playcard ez-animate-slide" key={`ar-${qIdx}`}>
          <div className="ez-game-qmeta">
            <span>Officer Case {qIdx + 1} / {arItems.length}</span>
            <span className="ez-aqi-pill danger">🔥 Assertion &amp; Reason</span>
          </div>
          <div className="ez-ar-box">
            <div><strong>Assertion (A):</strong> {lang === 'hi' ? arItems[qIdx].assertionHi : arItems[qIdx].assertionEn}</div>
            <div><strong>Reason (R):</strong> {lang === 'hi' ? arItems[qIdx].reasonHi : arItems[qIdx].reasonEn}</div>
          </div>
          <div className="ez-options-list ez-compact-options">
            {['A', 'B', 'C', 'D'].map((k) => {
              const isCorrect = arItems[qIdx].correct === k;
              const isChosen = selectedOpt === k;
              let cls = '';
              if (revealed) {
                if (isCorrect) cls = ' correct';
                else if (isChosen) cls = ' wrong ez-animate-shake';
              }
              return (
                <button
                  key={k}
                  type="button"
                  disabled={revealed}
                  className={`ez-option-card${cls}`}
                  onClick={() => handleArSelect(k)}
                >
                  <span className="ez-opt-key">{k}</span>
                  <span className="ez-opt-text">{AR_OPTION_LABELS[lang === 'hi' ? 'hi' : 'en'][k]}</span>
                </button>
              );
            })}
          </div>
          {revealed && (
            <div className="ez-explanation-box ok" style={{ marginTop: 10 }}>
              <p className="ez-exp-body">{lang === 'hi' ? arItems[qIdx].expHi : arItems[qIdx].expEn}</p>
            </div>
          )}
          <div className="ez-game-bottom-bar">
            {!revealed ? (
              <button
                type="button"
                className="ez-btn ez-btn-outline ez-btn-sm"
                onClick={() => {
                  setSkippedCount((s) => s + 1);
                  setGreeting({ type: 'skip', text: getAnswerGreeting({ type: 'skip', lang, seed: qIdx }) });
                  if (qIdx + 1 >= arItems.length) finishGame();
                  else { setQIdx((i) => i + 1); setSelectedOpt(''); setRevealed(false); }
                }}
              >
                Skip (0 pts)
              </button>
            ) : (
              <button
                type="button"
                className="ez-btn ez-btn-primary"
                style={{ width: '100%' }}
                onClick={() => {
                  if (qIdx + 1 >= arItems.length) finishGame();
                  else { setQIdx((i) => i + 1); setSelectedOpt(''); setRevealed(false); }
                }}
              >
                {qIdx + 1 >= arItems.length ? 'Finish & View XP' : 'Next Case →'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* GAME F: CHRONOLOGY BUILDER */}
      {activeGame === 'chronology-game' && CHRONOLOGY_SETS[chronoIdx] && (
        <div className="ez-card ez-game-playcard ez-animate-slide" key={`ch-${chronoIdx}`}>
          <div className="ez-game-qmeta">
            <strong>{lang === 'hi' ? CHRONOLOGY_SETS[chronoIdx].titleHi : CHRONOLOGY_SETS[chronoIdx].title}</strong>
            <span>Set {chronoIdx + 1} / {CHRONOLOGY_SETS.length}</span>
          </div>
          <p className="ez-muted-copy" style={{ margin: '0 0 10px' }}>
            {lang === 'hi' ? 'सबसे पहले से सबसे बाद के क्रम में घटनाओं पर टैप करें:' : 'Tap events in chronological order (Earliest → Latest):'}
          </p>
          <div className="ez-options-list ez-compact-options">
            {chronoChoices.map((ev) => {
              const orderNum = chronoPicked.findIndex((p) => p.id === ev.id);
              const correctOrder = CHRONOLOGY_SETS[chronoIdx].events.findIndex((e) => e.id === ev.id);
              let cls = orderNum >= 0 ? ' selected' : '';
              if (chronoChecked) {
                cls = orderNum === correctOrder ? ' correct' : ' wrong';
              }
              return (
                <button
                  key={ev.id}
                  type="button"
                  className={`ez-option-card${cls}`}
                  onClick={() => handleChronoTap(ev)}
                >
                  <span className="ez-opt-key">{orderNum >= 0 ? orderNum + 1 : '•'}</span>
                  <span className="ez-opt-text">
                    {lang === 'hi' ? ev.hi : ev.en}
                    {chronoChecked && (
                      <strong style={{ marginLeft: 8, color: 'var(--primary)' }}>
                        ({ev.displayYear || ev.year})
                      </strong>
                    )}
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
                disabled={chronoPicked.length < CHRONOLOGY_SETS[chronoIdx].events.length}
                onClick={verifyChronology}
              >
                <Award size={15} /> Check Timeline Order ({chronoPicked.length}/{CHRONOLOGY_SETS[chronoIdx].events.length})
              </button>
            ) : (
              <button
                type="button"
                className="ez-btn ez-btn-emerald"
                style={{ width: '100%' }}
                onClick={() => {
                  if (chronoIdx + 1 >= CHRONOLOGY_SETS.length) finishGame();
                  else loadChronoSet(chronoIdx + 1);
                }}
              >
                {chronoIdx + 1 >= CHRONOLOGY_SETS.length ? 'Finish & View XP' : 'Next Timeline →'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
