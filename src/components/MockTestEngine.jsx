import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Flag,
  Keyboard,
  Play,
  Printer,
  RotateCcw,
  ShieldAlert,
  Shuffle,
  Sparkles,
  Target,
  XCircle,
  Zap,
} from 'lucide-react';
import { shuffleWithRng } from '../utils/mcqLoader';

const OPTION_KEYS = ['A', 'B', 'C', 'D'];
const SLICE_OPTIONS = [10, 20, 25, 50];

function formatDuration(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function MockTestEngine({
  dataset,
  previousRecord,
  onBack,
  onComplete,
  onNewRandomChallenge,
  autoStartMode = null,
}) {
  const allQuestions = dataset?.questions || [];
  const totalAvailable = allQuestions.length;

  // Phase: 'setup' | 'active' | 'result'
  const [phase, setPhase] = useState(autoStartMode ? 'active' : 'setup');
  const [mode, setMode] = useState(autoStartMode || 'practice'); // 'practice' | 'exam'
  const [negativeMarking, setNegativeMarking] = useState(true); // BPSC -0.33
  const [sliceCount, setSliceCount] = useState(() => (totalAvailable > 50 ? 25 : totalAvailable));
  const [shuffleOn, setShuffleOn] = useState(Boolean(dataset?.isDailyChallenge));

  // Active test state
  const [questions, setQuestions] = useState(() =>
    autoStartMode ? [...allQuestions] : [],
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timeLimitSec, setTimeLimitSec] = useState(0);

  // Result review filter: 'all' | 'wrong' | 'skipped' | 'correct' | 'flagged'
  const [reviewFilter, setReviewFilter] = useState('all');

  // Reset when dataset changes
  useEffect(() => {
    const count = (dataset?.questions || []).length;
    setSliceCount(count > 50 ? 25 : count);
    setShuffleOn(Boolean(dataset?.isDailyChallenge));
    setAnswers({});
    setFlagged({});
    setCurrentIdx(0);
    setElapsedSec(0);
    setReviewFilter('all');
    if (autoStartMode) {
      const qs = [...(dataset?.questions || [])];
      setQuestions(qs);
      setMode(autoStartMode);
      setTimeLimitSec(autoStartMode === 'exam' ? Math.max(60, qs.length * 45) : 0);
      setPhase('active');
    } else {
      setQuestions([]);
      setPhase('setup');
    }
  }, [dataset?.id, dataset?.meta?.id, autoStartMode]);

  const startTest = (customQuestions = null, customMode = null) => {
    const chosenMode = customMode || mode;
    let pool = customQuestions ? [...customQuestions] : [...allQuestions];
    if (!customQuestions) {
      if (shuffleOn) {
        pool = shuffleWithRng(pool);
      }
      const limit = sliceCount === 'all' ? pool.length : Math.min(Number(sliceCount) || pool.length, pool.length);
      pool = pool.slice(0, limit);
    }
    setMode(chosenMode);
    setQuestions(pool);
    setAnswers({});
    setFlagged({});
    setCurrentIdx(0);
    setElapsedSec(0);
    // 45 seconds per question in Exam Mode (e.g. 20Q = 15 min, 50Q = 37.5 min, 200Q = 150 min)
    setTimeLimitSec(chosenMode === 'exam' ? Math.max(60, pool.length * 45) : 0);
    setReviewFilter('all');
    setPhase('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Compute score summary
  const summary = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i];
      const ans = answers[i];
      if (!ans) {
        skipped += 1;
      } else if (ans === q.correctAnswer) {
        correct += 1;
      } else {
        wrong += 1;
      }
    }
    const attempted = correct + wrong;
    const applyNeg = mode === 'exam' && negativeMarking;
    const penalty = applyNeg ? Number((wrong * (1 / 3)).toFixed(2)) : 0;
    const rawScore = Number((correct - penalty).toFixed(2));
    const maxScore = questions.length;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const percent = maxScore > 0 ? Math.max(0, Math.round((rawScore / maxScore) * 100)) : 0;
    return {
      total: questions.length,
      correct,
      wrong,
      skipped,
      attempted,
      penalty,
      score: rawScore,
      maxScore,
      accuracy,
      percent,
      applyNeg,
    };
  }, [questions, answers, mode, negativeMarking]);

  const finishTest = () => {
    setPhase('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (onComplete) {
      onComplete({
        setId: dataset?.meta?.id || dataset?.id,
        isDailyChallenge: Boolean(dataset?.isDailyChallenge),
        correct: summary.correct,
        attempted: summary.attempted,
        total: summary.total,
        score: summary.score,
        maxScore: summary.maxScore,
        accuracy: summary.accuracy,
        mode,
        negativeMarking: summary.applyNeg,
        timeSpentSec: elapsedSec,
      });
    }
  };

  // Timer tick during active test
  useEffect(() => {
    if (phase !== 'active') return undefined;
    const id = setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        if (mode === 'exam' && timeLimitSec > 0 && next >= timeLimitSec) {
          clearInterval(id);
          // Auto-submit when exam timer hits zero
          setTimeout(() => finishTest(), 0);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase, mode, timeLimitSec, summary]);

  const currentQuestion = questions[currentIdx] || null;
  const currentAnswer = answers[currentIdx];
  const isRevealed = mode === 'practice' && Boolean(currentAnswer);

  const selectOption = (optKey) => {
    if (!currentQuestion) return;
    if (mode === 'practice' && answers[currentIdx]) return; // lock after reveal in Practice Mode
    setAnswers((prev) => ({ ...prev, [currentIdx]: optKey }));
  };

  const clearResponse = () => {
    if (mode === 'practice') return;
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[currentIdx];
      return next;
    });
  };

  const toggleFlag = () => {
    setFlagged((prev) => ({ ...prev, [currentIdx]: !prev[currentIdx] }));
  };

  // Keyboard shortcuts during active quiz
  useEffect(() => {
    if (phase !== 'active') return undefined;
    const onKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      const key = e.key.toLowerCase();
      if (key === 'a' || key === '1') {
        e.preventDefault();
        selectOption('A');
      } else if (key === 'b' || key === '2') {
        e.preventDefault();
        selectOption('B');
      } else if (key === 'c' || key === '3') {
        e.preventDefault();
        selectOption('C');
      } else if (key === 'd' || key === '4') {
        e.preventDefault();
        selectOption('D');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIdx((i) => Math.max(0, i - 1));
      } else if (key === 'f') {
        e.preventDefault();
        toggleFlag();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, currentIdx, questions.length, answers, mode]);

  const remainingSec = mode === 'exam' ? Math.max(0, timeLimitSec - elapsedSec) : elapsedSec;
  const isUrgent = mode === 'exam' && remainingSec <= 60;

  /* ===================== 1. PRE-TEST CONFIGURATION SCREEN ===================== */
  if (phase === 'setup') {
    const validSlices = SLICE_OPTIONS.filter((n) => n < totalAvailable);
    const selectedLimit =
      sliceCount === 'all' ? totalAvailable : Math.min(Number(sliceCount) || totalAvailable, totalAvailable);

    return (
      <div style={{ maxWidth: 920, margin: '0 auto', display: 'grid', gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <button type="button" className="st-btn st-btn-outline st-btn-sm" onClick={onBack}>
            <ArrowLeft size={15} /> Back to MCQ Library
          </button>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="st-tool-badge">{dataset?.meta?.categoryLabel || 'MCQ Set'}</span>
            <span className="st-tool-badge">{totalAvailable} Verified Hindi MCQs</span>
          </div>
        </div>

        <div className="st-card" style={{ display: 'grid', gap: 20 }}>
          <div>
            <h1 className="hindi-text" style={{ margin: 0, fontSize: '1.55rem' }}>
              {dataset?.title || dataset?.meta?.title}
            </h1>
            <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: '0.9rem' }}>
              Subject: <strong>{dataset?.subject || dataset?.meta?.subject}</strong>
              {dataset?.sources?.length ? ` · Sources: ${dataset.sources.join(', ')}` : ''}
            </p>
          </div>

          {previousRecord && (
            <div className="st-alert success">
              <Award size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                Your Personal Best on this set: <strong>{previousRecord.bestPercent}%</strong> ({previousRecord.bestScore}/
                {previousRecord.maxScore}) across <strong>{previousRecord.attempts}</strong> attempt
                {previousRecord.attempts > 1 ? 's' : ''}. Beat your record today!
              </span>
            </div>
          )}

          {/* MODE SELECTOR */}
          <div>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              1. Choose Test Mode
            </div>
            <div className="st-grid-2">
              <button
                type="button"
                className={`bez-mode-card${mode === 'practice' ? ' active' : ''}`}
                onClick={() => setMode('practice')}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: '1rem' }}>
                    <BookOpen size={18} color="#10b981" /> Practice Mode
                  </span>
                  <span className="st-tool-badge done">Recommended for Learning</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted)', lineHeight: 1.55 }}>
                  Instant Green/Red answer reveal with full Hindi Explanation &amp; exam tagline right after every click.
                </p>
              </button>

              <button
                type="button"
                className={`bez-mode-card${mode === 'exam' ? ' active' : ''}`}
                onClick={() => setMode('exam')}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: '1rem' }}>
                    <Clock size={18} color="#2563eb" /> Timed Exam Mode
                  </span>
                  <span className="st-tool-badge">BPSC Pattern</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted)', lineHeight: 1.55 }}>
                  Countdown timer, optional <strong>-0.33 BPSC negative marking</strong>, question palette &amp; full scorecard on submit.
                </p>
              </button>
            </div>
          </div>

          {/* QUESTION SLICE & OPTIONS */}
          <div className="st-grid-2">
            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                2. Question Count Slice
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {validSlices.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`st-pill${sliceCount === n ? ' active' : ''}`}
                    onClick={() => setSliceCount(n)}
                  >
                    {n}Q
                  </button>
                ))}
                <button
                  type="button"
                  className={`st-pill${sliceCount === 'all' || sliceCount === totalAvailable ? ' active' : ''}`}
                  onClick={() => setSliceCount('all')}
                >
                  All ({totalAvailable}Q)
                </button>
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                3. Exam Rules &amp; Shuffle
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 9, cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={shuffleOn}
                    onChange={(e) => setShuffleOn(e.target.checked)}
                    style={{ width: 17, height: 17 }}
                  />
                  <Shuffle size={15} color="#2563eb" />
                  Shuffle Question Order
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 9,
                    cursor: mode === 'exam' ? 'pointer' : 'not-allowed',
                    opacity: mode === 'exam' ? 1 : 0.55,
                    fontSize: '0.9rem',
                    fontWeight: 600,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={negativeMarking}
                    disabled={mode !== 'exam'}
                    onChange={(e) => setNegativeMarking(e.target.checked)}
                    style={{ width: 17, height: 17 }}
                  />
                  <ShieldAlert size={15} color="#ef4444" />
                  BPSC Negative Marking (-0.33 per wrong answer)
                </label>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              paddingTop: 14,
              borderTop: '1px solid var(--border)',
            }}
          >
            <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
              Ready: <strong>{selectedLimit} Questions</strong>
              {mode === 'exam' ? ` · Time Limit: ${formatDuration(selectedLimit * 45)}` : ' · Untimed Practice'}
              {mode === 'exam' && negativeMarking ? ' · -0.33 Negative' : ''}
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="st-btn st-btn-primary" onClick={() => startTest()}>
                <Play size={16} /> Start {mode === 'exam' ? 'Timed Mock Test' : 'Practice Session'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ===================== 2. ACTIVE TEST INTERFACE ===================== */
  if (phase === 'active' && currentQuestion) {
    const answeredCount = Object.keys(answers).length;
    const flaggedCount = Object.values(flagged).filter(Boolean).length;
    const progressPct = questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

    return (
      <div style={{ display: 'grid', gap: 14 }}>
        {/* TOP EXAM BAR */}
        <div className="bez-exam-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="st-btn st-btn-outline st-btn-sm"
              onClick={() => {
                if (answeredCount === 0 || window.confirm('Exit current test? Unsubmitted progress will be lost.')) {
                  onBack();
                }
              }}
            >
              <ArrowLeft size={14} /> Exit
            </button>
            <div>
              <div className="hindi-text" style={{ fontWeight: 700, fontSize: '0.96rem', lineHeight: 1.3 }}>
                {dataset?.title || dataset?.meta?.title}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--muted)', fontWeight: 600 }}>
                {mode === 'exam' ? 'Timed Exam Mode' : 'Practice Mode (Instant Reveal)'}
                {mode === 'exam' && negativeMarking ? ' · BPSC -0.33 Negative' : ''} · {answeredCount}/{questions.length} Answered
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className={`bez-timer-pill${isUrgent ? ' urgent' : ''}`} title={mode === 'exam' ? 'Remaining Time' : 'Elapsed Time'}>
              <Clock size={15} />
              {formatDuration(remainingSec)}
            </span>
            <button type="button" className="st-btn st-btn-emerald st-btn-sm" onClick={finishTest}>
              Submit &amp; View Score
            </button>
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div className="bez-progress-bar" aria-label="Test completion progress">
          <div className="bez-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        {/* MAIN SPLIT: QUESTION + PALETTE */}
        <div className="bez-exam-layout">
          {/* LEFT: QUESTION CARD */}
          <div className="st-card" style={{ display: 'grid', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="st-tool-badge" style={{ fontFamily: 'var(--font-mono)' }}>
                  Q {currentIdx + 1} / {questions.length}
                </span>
                {currentQuestion.tagline && (
                  <span className="st-tool-badge done hindi-text">{currentQuestion.tagline}</span>
                )}
              </div>
              <button
                type="button"
                className={`st-btn st-btn-sm ${flagged[currentIdx] ? 'st-btn-amber' : 'st-btn-outline'}`}
                onClick={toggleFlag}
                title="Flag for review (Shortcut: F)"
              >
                <Flag size={14} />
                {flagged[currentIdx] ? 'Flagged' : 'Flag Review'}
              </button>
            </div>

            <div className="bez-question-text">{currentQuestion.question}</div>

            <div className="bez-options-grid">
              {OPTION_KEYS.map((key) => {
                const text = currentQuestion.options?.[key];
                if (!text) return null;
                const isSelected = currentAnswer === key;
                const isCorrectOpt = currentQuestion.correctAnswer === key;

                let stateClass = '';
                if (isRevealed) {
                  if (isCorrectOpt) stateClass = ' correct';
                  else if (isSelected) stateClass = ' wrong';
                } else if (isSelected) {
                  stateClass = ' selected';
                }

                return (
                  <button
                    key={key}
                    type="button"
                    className={`bez-option-btn${stateClass}`}
                    onClick={() => selectOption(key)}
                    disabled={isRevealed}
                  >
                    <span className="bez-opt-key">{key}</span>
                    <span style={{ flex: 1 }}>{text}</span>
                    {isRevealed && isCorrectOpt && <CheckCircle2 size={19} color="#10b981" style={{ flexShrink: 0 }} />}
                    {isRevealed && isSelected && !isCorrectOpt && <XCircle size={19} color="#ef4444" style={{ flexShrink: 0 }} />}
                  </button>
                );
              })}
            </div>

            {/* PRACTICE MODE INSTANT EXPLANATION */}
            {isRevealed && (
              <div
                className={`bez-explanation-box${currentAnswer === currentQuestion.correctAnswer ? '' : ' wrong-reveal'}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, marginBottom: 6 }}>
                  {currentAnswer === currentQuestion.correctAnswer ? (
                    <>
                      <CheckCircle2 size={18} color="#10b981" />
                      <span style={{ color: '#059669' }}>सही उत्तर! (Correct: Option {currentQuestion.correctAnswer})</span>
                    </>
                  ) : (
                    <>
                      <XCircle size={18} color="#ef4444" />
                      <span style={{ color: '#dc2626' }}>
                        गलत उत्तर · सही विकल्प है: Option {currentQuestion.correctAnswer} ({currentQuestion.options?.[currentQuestion.correctAnswer]})
                      </span>
                    </>
                  )}
                </div>
                {currentQuestion.hindiExplanation && (
                  <p style={{ margin: 0, fontSize: '0.94rem', color: 'var(--text-soft)' }}>
                    <strong>व्याख्या (Explanation):</strong> {currentQuestion.hindiExplanation}
                  </p>
                )}
              </div>
            )}

            {/* NAVIGATION CONTROLS */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                flexWrap: 'wrap',
                marginTop: 18,
                paddingTop: 14,
                borderTop: '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="st-btn st-btn-outline st-btn-sm"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                >
                  <ArrowLeft size={14} /> Previous
                </button>
                {mode === 'exam' && currentAnswer && (
                  <button type="button" className="st-btn st-btn-outline st-btn-sm" onClick={clearResponse}>
                    Clear
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                {currentIdx < questions.length - 1 ? (
                  <button
                    type="button"
                    className="st-btn st-btn-primary st-btn-sm"
                    onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  >
                    Next Question <ArrowRight size={14} />
                  </button>
                ) : (
                  <button type="button" className="st-btn st-btn-emerald st-btn-sm" onClick={finishTest}>
                    Finish &amp; View Scorecard <Award size={15} />
                  </button>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: 'var(--muted)', marginTop: 6 }}>
              <Keyboard size={14} />
              Shortcuts: <code>A / B / C / D</code> to answer · <code>← / →</code> Next/Prev · <code>F</code> Flag
            </div>
          </div>

          {/* RIGHT: QUESTION NAVIGATOR PALETTE */}
          <aside className="st-card" style={{ padding: 18, display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <strong style={{ fontSize: '0.94rem' }}>Question Palette</strong>
              <span className="st-mono">{answeredCount}/{questions.length}</span>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: '0.74rem', color: 'var(--muted)', fontWeight: 600 }}>
              <span>● Answered: {answeredCount}</span>
              <span>○ Left: {questions.length - answeredCount}</span>
              <span style={{ color: '#d97706' }}>● Flagged: {flaggedCount}</span>
            </div>

            <div className="bez-palette-grid">
              {questions.map((q, idx) => {
                const ans = answers[idx];
                const isFlag = Boolean(flagged[idx]);
                let cls = 'bez-pal-btn';
                if (idx === currentIdx) cls += ' current';
                if (isFlag) cls += ' flagged';
                if (ans) {
                  if (mode === 'practice') {
                    cls += ans === q.correctAnswer ? ' correct' : ' wrong';
                  } else {
                    cls += ' answered';
                  }
                }
                return (
                  <button key={q._uid || idx} type="button" className={cls} onClick={() => setCurrentIdx(idx)}>
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {mode === 'practice' && (
              <div className="st-file-row" style={{ fontSize: '0.82rem' }}>
                <span>Live Accuracy</span>
                <strong style={{ fontFamily: 'var(--font-mono)', color: '#10b981' }}>
                  {summary.correct}✓ / {summary.wrong}✗ ({summary.accuracy}%)
                </strong>
              </div>
            )}

            <button type="button" className="st-btn st-btn-emerald" style={{ width: '100%' }} onClick={finishTest}>
              Submit Test Now
            </button>
          </aside>
        </div>
      </div>
    );
  }

  /* ===================== 3. DETAILED SCORECARD & MISTAKE REVIEW ===================== */
  const wrongQuestions = questions.filter((q, i) => answers[i] && answers[i] !== q.correctAnswer);

  const reviewedItems = questions
    .map((q, idx) => {
      const userAns = answers[idx] || null;
      const isCorrect = userAns === q.correctAnswer;
      const isWrong = Boolean(userAns) && !isCorrect;
      const isSkipped = !userAns;
      const isFlagged = Boolean(flagged[idx]);
      return { q, idx, userAns, isCorrect, isWrong, isSkipped, isFlagged };
    })
    .filter((item) => {
      if (reviewFilter === 'wrong') return item.isWrong;
      if (reviewFilter === 'skipped') return item.isSkipped;
      if (reviewFilter === 'correct') return item.isCorrect;
      if (reviewFilter === 'flagged') return item.isFlagged;
      return true;
    });

  const performanceMsg =
    summary.percent >= 80
      ? 'शानदार प्रदर्शन! Selection-ready accuracy — keep this momentum going!'
      : summary.percent >= 60
        ? 'अच्छा प्रयास! Review your wrong questions below to push above 85%.'
        : 'बेहतरीन शुरुआत! Print the revision sheet or retry wrong questions to lock in these facts.';

  return (
    <div style={{ maxWidth: 1020, margin: '0 auto', display: 'grid', gap: 18 }}>
      {/* SCORECARD HERO */}
      <div className="st-card" style={{ display: 'grid', gap: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <span className="st-tool-badge done" style={{ marginBottom: 8 }}>
              <Award size={13} /> Test Completed · {mode === 'exam' ? 'Exam Mode' : 'Practice Mode'}
            </span>
            <h1 className="hindi-text" style={{ margin: '4px 0 0', fontSize: '1.55rem' }}>
              {dataset?.title || dataset?.meta?.title}
            </h1>
            <p className="hindi-text" style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: '0.92rem' }}>
              {performanceMsg}
            </p>
          </div>
          <div className="no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="st-btn st-btn-outline st-btn-sm" onClick={onBack}>
              <ArrowLeft size={14} /> Library
            </button>
            <button type="button" className="st-btn st-btn-primary st-btn-sm" onClick={() => window.print()}>
              <Printer size={15} /> Print / Save Revision Sheet
            </button>
          </div>
        </div>

        <div className="st-grid-4">
          <div className="st-stat-kpi">
            <span>Final Score</span>
            <strong style={{ color: '#2563eb' }}>
              {summary.score} / {summary.maxScore}
            </strong>
            {summary.applyNeg && (
              <div style={{ fontSize: '0.73rem', color: '#ef4444', fontWeight: 600, marginTop: 3 }}>
                -{summary.penalty} negative penalty (-0.33)
              </div>
            )}
          </div>
          <div className="st-stat-kpi">
            <span>Accuracy</span>
            <strong style={{ color: '#10b981' }}>{summary.accuracy}%</strong>
            <div style={{ fontSize: '0.73rem', color: 'var(--muted)', fontWeight: 600, marginTop: 3 }}>
              {summary.correct} Right · {summary.wrong} Wrong
            </div>
          </div>
          <div className="st-stat-kpi">
            <span>Attempted</span>
            <strong>
              {summary.attempted} / {summary.total}
            </strong>
            <div style={{ fontSize: '0.73rem', color: 'var(--muted)', fontWeight: 600, marginTop: 3 }}>
              {summary.skipped} Skipped
            </div>
          </div>
          <div className="st-stat-kpi">
            <span>Time Taken</span>
            <strong>{formatDuration(elapsedSec)}</strong>
            <div style={{ fontSize: '0.73rem', color: 'var(--muted)', fontWeight: 600, marginTop: 3 }}>
              ~{summary.total > 0 ? Math.round(elapsedSec / summary.total) : 0}s / Q
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="no-print" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 6 }}>
          <button type="button" className="st-btn st-btn-primary st-btn-sm" onClick={() => setPhase('setup')}>
            <RotateCcw size={15} /> Retake / Change Mode
          </button>
          {wrongQuestions.length > 0 && (
            <button
              type="button"
              className="st-btn st-btn-amber st-btn-sm"
              onClick={() => startTest(wrongQuestions, 'practice')}
            >
              <Target size={15} /> Retry Wrong Only ({wrongQuestions.length}Q)
            </button>
          )}
          {onNewRandomChallenge && (
            <button type="button" className="st-btn st-btn-emerald st-btn-sm" onClick={onNewRandomChallenge}>
              <Zap size={15} /> New 20-MCQ Random Mix
            </button>
          )}
        </div>
      </div>

      {/* MISTAKE & REVISION REVIEW LIST */}
      <div className="st-card" style={{ display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: '1.22rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={19} color="#2563eb" /> Detailed Solutions &amp; Mistake Review ({reviewedItems.length})
          </h2>

          <div className="no-print" style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`st-pill${reviewFilter === 'all' ? ' active' : ''}`}
              onClick={() => setReviewFilter('all')}
            >
              All <span className="st-pill-badge">{questions.length}</span>
            </button>
            <button
              type="button"
              className={`st-pill${reviewFilter === 'wrong' ? ' active' : ''}`}
              onClick={() => setReviewFilter('wrong')}
            >
              Show Wrong Only <span className="st-pill-badge">{summary.wrong}</span>
            </button>
            <button
              type="button"
              className={`st-pill${reviewFilter === 'skipped' ? ' active' : ''}`}
              onClick={() => setReviewFilter('skipped')}
            >
              Skipped <span className="st-pill-badge">{summary.skipped}</span>
            </button>
            <button
              type="button"
              className={`st-pill${reviewFilter === 'correct' ? ' active' : ''}`}
              onClick={() => setReviewFilter('correct')}
            >
              Correct <span className="st-pill-badge">{summary.correct}</span>
            </button>
          </div>
        </div>

        {reviewedItems.length === 0 ? (
          <div className="st-alert info">
            <AlertCircle size={17} />
            No questions match this filter! Great job — switch to &ldquo;All&rdquo; to revise every explanation.
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 14 }}>
            {reviewedItems.map(({ q, idx, userAns, isCorrect, isWrong }) => (
              <article key={q._uid || idx} className="bez-review-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="st-tool-badge" style={{ fontFamily: 'var(--font-mono)' }}>
                      Q{idx + 1}
                    </span>
                    {q.tagline && <span className="st-tool-badge hindi-text">{q.tagline}</span>}
                  </div>
                  {isCorrect ? (
                    <span className="st-tool-badge done">✓ Correct</span>
                  ) : isWrong ? (
                    <span
                      className="st-tool-badge"
                      style={{ background: 'rgba(239,68,68,0.13)', color: '#dc2626', borderColor: 'rgba(239,68,68,0.3)' }}
                    >
                      ✗ Wrong (You picked {userAns})
                    </span>
                  ) : (
                    <span className="st-tool-badge" style={{ color: 'var(--muted)' }}>
                      ○ Skipped
                    </span>
                  )}
                </div>

                <div className="hindi-text" style={{ fontWeight: 700, fontSize: '1.02rem' }}>
                  {q.question}
                </div>

                <div className="st-grid-2" style={{ gap: 8 }}>
                  {OPTION_KEYS.map((key) => {
                    const text = q.options?.[key];
                    if (!text) return null;
                    const right = q.correctAnswer === key;
                    const pickedWrong = userAns === key && !right;
                    return (
                      <div
                        key={key}
                        className="hindi-text"
                        style={{
                          padding: '9px 12px',
                          borderRadius: 11,
                          fontSize: '0.9rem',
                          border: right
                            ? '1.5px solid #10b981'
                            : pickedWrong
                              ? '1.5px solid #ef4444'
                              : '1px solid var(--border)',
                          background: right
                            ? 'rgba(16,185,129,0.12)'
                            : pickedWrong
                              ? 'rgba(239,68,68,0.11)'
                              : 'transparent',
                          fontWeight: right || pickedWrong ? 700 : 500,
                        }}
                      >
                        <strong>{key}.</strong> {text} {right ? ' ✓' : pickedWrong ? ' ✗' : ''}
                      </div>
                    );
                  })}
                </div>

                {q.hindiExplanation && (
                  <div
                    className="hindi-text"
                    style={{
                      padding: '10px 13px',
                      borderRadius: 11,
                      background: 'rgba(37, 99, 235, 0.06)',
                      border: '1px solid rgba(37, 99, 235, 0.16)',
                      fontSize: '0.9rem',
                      color: 'var(--text-soft)',
                    }}
                  >
                    <strong>व्याख्या:</strong> {q.hindiExplanation}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
