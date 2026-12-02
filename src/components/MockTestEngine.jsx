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
  Languages,
  Loader2,
  MessageCircle,
  Play,
  Printer,
  RotateCcw,
  ShieldAlert,
  Shuffle,
  Target,
  Type,
  XCircle,
  Youtube,
  Zap,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { shuffleWithRng } from '../utils/mcqLoader';
import { getCachedEnglishQuestion, translateQuestionToEnglish } from '../utils/translator';
import { DIFFICULTY_LEVELS, getAnswerGreeting, inferQuestionDifficulty } from '../data/gameContent';

const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E'];
const SLICE_OPTIONS = [10, 20, 25, 50];

function formatDuration(sec) {
  const s = Math.max(0, Math.floor(sec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (hrs > 0) return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function MockTestEngine({
  dataset,
  previousRecord,
  onBack,
  onComplete,
  onNewRandomChallenge,
  onDiscussQuestion,
  autoStartMode = null,
}) {
  const allQuestions = useMemo(
    () =>
      (dataset?.questions || []).map((q) => ({
        ...q,
        correctAnswer: String(q?.correctAnswer || q?.correctOption || q?.answer || '').trim().toUpperCase(),
      })),
    [dataset],
  );
  const totalAvailable = allQuestions.length;

  // 'setup' | 'active' | 'result'
  const [phase, setPhase] = useState(autoStartMode ? 'active' : 'setup');
  const [mode, setMode] = useState(autoStartMode || 'practice');
  const [questionLang, setQuestionLang] = useState(() => localStorage.getItem('bez_q_lang') || 'hi'); // 'hi' | 'en'
  const [enTranslations, setEnTranslations] = useState({});
  const [translatingIdx, setTranslatingIdx] = useState(false);
  const [negativeMarking, setNegativeMarking] = useState(true);
  const [sliceCount, setSliceCount] = useState(() => (totalAvailable > 50 ? 25 : totalAvailable));
  const [difficultyFilter, setDifficultyFilter] = useState('all'); // 'all' | 'easy' | 'medium' | 'hard'
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [shuffleOn, setShuffleOn] = useState(Boolean(dataset?.isDailyChallenge));
  const [fontSizeLevel, setFontSizeLevel] = useState(1); // 0 = compact, 1 = normal, 2 = large
  const [practiceStreak, setPracticeStreak] = useState(0);
  const [greetingBanner, setGreetingBanner] = useState(null);

  // Active CBT state
  const [questions, setQuestions] = useState(() => (autoStartMode ? [...allQuestions] : []));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [visited, setVisited] = useState({ 0: true });
  const [flagged, setFlagged] = useState({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timeLimitSec, setTimeLimitSec] = useState(0);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  // Result review filter
  const [reviewFilter, setReviewFilter] = useState('all');

  useEffect(() => {
    const count = (dataset?.questions || []).length;
    setSliceCount(count > 50 ? 25 : count);
    setShuffleOn(Boolean(dataset?.isDailyChallenge));
    setAnswers({});
    setVisited({ 0: true });
    setFlagged({});
    setCurrentIdx(0);
    setElapsedSec(0);
    setReviewFilter('all');
    setShowSubmitConfirm(false);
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

  const goToQuestion = (idx) => {
    const safe = Math.max(0, Math.min(questions.length - 1, idx));
    setCurrentIdx(safe);
    setVisited((prev) => (prev[safe] ? prev : { ...prev, [safe]: true }));
  };

  const startTest = (customQuestions = null, customMode = null) => {
    const chosenMode = customMode || mode;
    let pool = customQuestions ? [...customQuestions] : [...allQuestions];
    if (!customQuestions) {
      if (difficultyFilter !== 'all') {
        const byDiff = pool.filter((q) => inferQuestionDifficulty(q) === difficultyFilter);
        if (byDiff.length > 0) pool = byDiff;
      }
      if (shuffleOn) pool = shuffleWithRng(pool);
      const limit = sliceCount === 'all' ? pool.length : Math.min(Number(sliceCount) || pool.length, pool.length);
      pool = pool.slice(0, limit);
    }
    setMode(chosenMode);
    setQuestions(pool);
    setAnswers({});
    setVisited({ 0: true });
    setFlagged({});
    setCurrentIdx(0);
    setElapsedSec(0);
    setPracticeStreak(0);
    setGreetingBanner(null);
    setTimeLimitSec(chosenMode === 'exam' ? Math.max(60, pool.length * 45) : 0);
    setReviewFilter('all');
    setShowSubmitConfirm(false);
    setPhase('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const summary = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    let markedCount = 0;
    let notVisitedCount = 0;
    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i];
      const ans = answers[i];
      if (flagged[i]) markedCount += 1;
      if (!visited[i] && !ans) notVisitedCount += 1;
      if (!ans) skipped += 1;
      else if (ans === q.correctAnswer) correct += 1;
      else wrong += 1;
    }
    const attempted = correct + wrong;
    const applyNeg = mode === 'exam' && negativeMarking;
    const penalty = applyNeg ? Number((wrong * (1 / 3)).toFixed(2)) : 0;
    const score = Number((correct - penalty).toFixed(2));
    const maxScore = questions.length;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const percent = maxScore > 0 ? Math.max(0, Math.round((score / maxScore) * 100)) : 0;
    const visitedNotAnswered = Math.max(0, skipped - notVisitedCount);
    return {
      total: questions.length,
      correct,
      wrong,
      skipped,
      attempted,
      markedCount,
      notVisitedCount,
      visitedNotAnswered,
      penalty,
      score,
      maxScore,
      accuracy,
      percent,
      applyNeg,
    };
  }, [questions, answers, flagged, visited, mode, negativeMarking]);

  const finishTest = () => {
    setShowSubmitConfirm(false);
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

  useEffect(() => {
    if (phase !== 'active') return undefined;
    const id = setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        if (mode === 'exam' && timeLimitSec > 0 && next >= timeLimitSec) {
          clearInterval(id);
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

  const setLanguagePref = (lang) => {
    setQuestionLang(lang);
    try { localStorage.setItem('bez_q_lang', lang); } catch { /* ignore */ }
  };

  // Auto-translate active question + prefetch next 2 questions whenever English medium is selected
  useEffect(() => {
    if (questionLang !== 'en' || phase === 'setup' || !questions.length) return undefined;
    let active = true;

    const ensureTranslated = async (idx, isCurrent = false) => {
      const q = questions[idx];
      if (!q) return;
      const uid = q._uid || `idx-${idx}`;
      if (enTranslations[uid]) return;
      const cached = getCachedEnglishQuestion(q);
      if (cached) {
        if (active) setEnTranslations((prev) => ({ ...prev, [uid]: cached }));
        return;
      }
      if (isCurrent && active) setTranslatingIdx(true);
      try {
        const res = await translateQuestionToEnglish(q);
        if (active && res) {
          setEnTranslations((prev) => ({ ...prev, [uid]: res }));
        }
      } finally {
        if (isCurrent && active) setTranslatingIdx(false);
      }
    };

    (async () => {
      if (phase === 'active') {
        await ensureTranslated(currentIdx, true);
        // Prefetch next 2 questions smoothly in background
        ensureTranslated(currentIdx + 1, false);
        ensureTranslated(currentIdx + 2, false);
      } else if (phase === 'result') {
        for (let i = 0; i < Math.min(questions.length, 25); i += 1) {
          if (!active) break;
          await ensureTranslated(i, false);
        }
      }
    })();

    return () => { active = false; };
  }, [questionLang, phase, currentIdx, questions]);

  const getDisplayQuestion = (q, idx) => {
    if (!q) return null;
    if (questionLang !== 'en') {
      return {
        question: q.question,
        options: q.options || {},
        explanation: q.hindiExplanation || '',
        isEnglishReady: false,
      };
    }
    const uid = q._uid || `idx-${idx}`;
    const tr = enTranslations[uid] || getCachedEnglishQuestion(q);
    if (tr) {
      return {
        question: tr.question,
        options: tr.options || q.options || {},
        explanation: tr.explanation || q.hindiExplanation || '',
        isEnglishReady: true,
      };
    }
    return {
      question: q.question,
      options: q.options || {},
      explanation: q.hindiExplanation || '',
      isEnglishReady: false,
    };
  };

  const selectOption = (optKey) => {
    if (!currentQuestion) return;
    if (mode === 'practice' && answers[currentIdx]) return;
    setAnswers((prev) => ({ ...prev, [currentIdx]: optKey }));

    const isCorrect = optKey === currentQuestion.correctAnswer;
    if (mode === 'practice') {
      const nextStreak = isCorrect ? practiceStreak + 1 : 0;
      setPracticeStreak(nextStreak);
      setGreetingBanner({
        type: isCorrect ? 'correct' : 'wrong',
        text: getAnswerGreeting({
          type: isCorrect ? 'correct' : 'wrong',
          streak: nextStreak,
          lang: questionLang,
          seed: currentIdx,
        }),
      });
    } else if (autoAdvance && currentIdx < questions.length - 1) {
      window.setTimeout(() => {
        goToQuestion(currentIdx + 1);
      }, 320);
    }
  };

  const skipCurrentQuestion = () => {
    setGreetingBanner({
      type: 'skip',
      text: getAnswerGreeting({ type: 'skip', lang: questionLang, seed: currentIdx }),
    });
    if (currentIdx < questions.length - 1) {
      goToQuestion(currentIdx + 1);
    }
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

  const markForReviewAndNext = () => {
    setFlagged((prev) => ({ ...prev, [currentIdx]: true }));
    if (currentIdx < questions.length - 1) goToQuestion(currentIdx + 1);
  };

  useEffect(() => {
    if (phase !== 'active') return undefined;
    const onKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      const key = e.key.toLowerCase();
      if (key === 'a' || key === '1') { e.preventDefault(); selectOption('A'); }
      else if (key === 'b' || key === '2') { e.preventDefault(); selectOption('B'); }
      else if (key === 'c' || key === '3') { e.preventDefault(); selectOption('C'); }
      else if (key === 'd' || key === '4') { e.preventDefault(); selectOption('D'); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); goToQuestion(currentIdx + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goToQuestion(currentIdx - 1); }
      else if (key === 'f') { e.preventDefault(); toggleFlag(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, currentIdx, questions.length, answers, mode]);

  const remainingSec = mode === 'exam' ? Math.max(0, timeLimitSec - elapsedSec) : elapsedSec;
  const isUrgent = mode === 'exam' && remainingSec <= 60;
  const fontScaleClass = fontSizeLevel === 0 ? 'font-sm' : fontSizeLevel === 2 ? 'font-lg' : 'font-md';

  /* ============================================================================
   * 1. PRE-TEST BRIEF & CONFIGURATION SCREEN (Testbook / Official Instructions Style)
   * ============================================================================ */
  if (phase === 'setup') {
    const validSlices = SLICE_OPTIONS.filter((n) => n < totalAvailable);
    const selectedLimit = sliceCount === 'all' ? totalAvailable : Math.min(Number(sliceCount) || totalAvailable, totalAvailable);
    const estMins = Math.max(1, Math.round((selectedLimit * 45) / 60));

    return (
      <div className="ez-setup-wrap">
        <div className="ez-setup-nav">
          <button type="button" className="ez-btn ez-btn-outline" onClick={onBack}>
            <ArrowLeft size={15} /> Back to Syllabus
          </button>
          <span className="ez-breadcrumb">
            {dataset?.meta?.sectionName || 'General Studies'} / {dataset?.meta?.chapterName || 'Practice Test'}
          </span>
        </div>

        <div className="ez-card ez-setup-card">
          <div className="ez-setup-header">
            <div>
              <span className="ez-chip">{dataset?.meta?.chapterName || 'Mock Test'}</span>
              <h1>{dataset?.title}</h1>
              <p className="ez-muted-copy">
                Official Hindi-medium CBT test interface with authentic BPSC/SSC negative marking &amp; detailed solutions.
              </p>
            </div>
            {previousRecord && (
              <div className="ez-prev-score-pill">
                <Award size={18} color="#059669" />
                <div>
                  <span>Your Best Score</span>
                  <strong>{previousRecord.bestAccuracy}% ({previousRecord.attempts} attempt{previousRecord.attempts > 1 ? 's' : ''})</strong>
                </div>
              </div>
            )}
          </div>

          <div className="ez-kpi-row">
            <div className="ez-kpi-box">
              <span>Questions</span>
              <strong>{selectedLimit} MCQs</strong>
            </div>
            <div className="ez-kpi-box">
              <span>Duration</span>
              <strong>{mode === 'exam' ? `${estMins} Mins` : 'Untimed'}</strong>
            </div>
            <div className="ez-kpi-box">
              <span>Marking Scheme</span>
              <strong>{mode === 'exam' && negativeMarking ? '+1.0 / -0.33' : '+1.0 / No Neg'}</strong>
            </div>
            <div className="ez-kpi-box">
              <span>Medium</span>
              <strong>{questionLang === 'en' ? 'English' : 'हिन्दी (Hindi)'}</strong>
            </div>
          </div>

          {/* Language Selection Before Test */}
          <div className="ez-setup-section">
            <label className="ez-label" style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Languages size={16} color="#2563eb" />
              1. Question Language / प्रश्न की भाषा चुनें
            </label>
            <div className="ez-mode-grid">
              <button
                type="button"
                className={`ez-mode-card${questionLang === 'hi' ? ' active' : ''}`}
                onClick={() => setLanguagePref('hi')}
              >
                <div className="ez-mode-title">
                  <Languages size={17} />
                  <strong>हिन्दी (Hindi Medium)</strong>
                </div>
                <p>Original verified Hindi questions, options &amp; explanations — ideal for BPSC, Bihar SI &amp; Hindi-medium SSC.</p>
              </button>
              <button
                type="button"
                className={`ez-mode-card${questionLang === 'en' ? ' active' : ''}`}
                onClick={() => setLanguagePref('en')}
              >
                <div className="ez-mode-title">
                  <Languages size={17} />
                  <strong>English Medium</strong>
                </div>
                <p>Instant bilingual English translation of every question, option &amp; explanation (switchable anytime mid-test!).</p>
              </button>
            </div>
          </div>

          {/* Mode Selection */}
          <div className="ez-setup-section">
            <label className="ez-label">2. Select Test Mode</label>
            <div className="ez-mode-grid">
              <button
                type="button"
                className={`ez-mode-card${mode === 'practice' ? ' active' : ''}`}
                onClick={() => setMode('practice')}
              >
                <div className="ez-mode-title">
                  <BookOpen size={18} />
                  <strong>Practice &amp; Learn Mode</strong>
                </div>
                <p>Instant answer reveal with detailed Hindi explanation right after every question. Best for chapter revision.</p>
              </button>
              <button
                type="button"
                className={`ez-mode-card${mode === 'exam' ? ' active' : ''}`}
                onClick={() => setMode('exam')}
              >
                <div className="ez-mode-title">
                  <Clock size={18} />
                  <strong>Real CBT Exam Mode</strong>
                </div>
                <p>Official countdown timer, NTA/BPSC question palette, mark-for-review, and full scorecard on submit.</p>
              </button>
            </div>
          </div>

          {/* Question Count & Options */}
          <div className="ez-setup-section">
            <label className="ez-label">3. Question Count &amp; Preferences</label>
            <div className="ez-slice-bar">
              {validSlices.map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`ez-chip-btn${sliceCount === n ? ' active' : ''}`}
                  onClick={() => setSliceCount(n)}
                >
                  {n} Questions
                </button>
              ))}
              <button
                type="button"
                className={`ez-chip-btn${sliceCount === 'all' || sliceCount === totalAvailable ? ' active' : ''}`}
                onClick={() => setSliceCount('all')}
              >
                All {totalAvailable} Questions
              </button>
            </div>

            <div className="ez-toggle-row" style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--muted)' }}>Difficulty:</span>
                {[{ id: 'all', label: 'All Levels' }, ...DIFFICULTY_LEVELS].map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    className={`ez-chip-btn${difficultyFilter === d.id ? ' active' : ''}`}
                    onClick={() => setDifficultyFilter(d.id)}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="ez-toggle-row">
              <label className="ez-checkbox">
                <input type="checkbox" checked={shuffleOn} onChange={(e) => setShuffleOn(e.target.checked)} />
                <Shuffle size={14} />
                <span>Shuffle question order</span>
              </label>
              {mode === 'exam' && (
                <>
                  <label className="ez-checkbox">
                    <input type="checkbox" checked={negativeMarking} onChange={(e) => setNegativeMarking(e.target.checked)} />
                    <ShieldAlert size={14} />
                    <span>Enable BPSC Negative Marking (−0.33 per wrong answer)</span>
                  </label>
                  <label className="ez-checkbox">
                    <input type="checkbox" checked={autoAdvance} onChange={(e) => setAutoAdvance(e.target.checked)} />
                    <Zap size={14} />
                    <span>Auto-advance to next question (zero-scroll mobile)</span>
                  </label>
                </>
              )}
            </div>
          </div>

          <div className="ez-setup-footer">
            <button type="button" className="ez-btn ez-btn-primary ez-btn-lg" onClick={() => startTest()}>
              <Play size={18} />
              Start {mode === 'exam' ? 'CBT Mock Exam' : 'Practice Test'} ({selectedLimit} Qs)
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ============================================================================
   * 2. ACTIVE CBT EXAM SCREEN (70% Question Canvas + 30% Sticky Palette Sidebar)
   * ============================================================================ */
  if (phase === 'active' && currentQuestion) {
    const displayQ = getDisplayQuestion(currentQuestion, currentIdx);
    const sharePromptText = `❓ Doubt from ${dataset?.title} (Q${currentIdx + 1}): "${displayQ.question}" — Options: (A) ${displayQ.options?.A} (B) ${displayQ.options?.B} (C) ${displayQ.options?.C} (D) ${displayQ.options?.D}. Can someone explain the correct answer?`;

    return (
      <div className="ez-cbt-shell">
        {/* Official Top CBT Bar */}
        <div className="ez-cbt-topbar">
          <div className="ez-cbt-top-left">
            <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={onBack} title="Exit test">
              <ArrowLeft size={14} /> Exit
            </button>
            <div className="ez-cbt-exam-title">
              <strong>{dataset?.title}</strong>
              <span>{dataset?.meta?.sectionName || 'Exam Series'} · {mode === 'exam' ? 'CBT Exam Mode' : 'Practice Mode'}</span>
            </div>
          </div>

          <div className="ez-cbt-top-right">
            <div className="ez-font-ctrl" role="group" aria-label="Question language">
              <Languages size={13} />
              <button type="button" className={questionLang === 'hi' ? 'active' : ''} onClick={() => setLanguagePref('hi')}>हिन्दी</button>
              <button type="button" className={questionLang === 'en' ? 'active' : ''} onClick={() => setLanguagePref('en')}>EN</button>
            </div>

            <div className="ez-font-ctrl" role="group" aria-label="Text size">
              <Type size={13} />
              <button type="button" className={fontSizeLevel === 0 ? 'active' : ''} onClick={() => setFontSizeLevel(0)}>A-</button>
              <button type="button" className={fontSizeLevel === 1 ? 'active' : ''} onClick={() => setFontSizeLevel(1)}>A</button>
              <button type="button" className={fontSizeLevel === 2 ? 'active' : ''} onClick={() => setFontSizeLevel(2)}>A+</button>
            </div>

            <div className={`ez-cbt-timer${isUrgent ? ' urgent' : ''}`}>
              <Clock size={15} />
              <span>{formatDuration(remainingSec)}</span>
            </div>

            <button
              type="button"
              className="ez-btn ez-btn-emerald ez-btn-sm"
              onClick={() => (mode === 'exam' ? setShowSubmitConfirm(true) : finishTest())}
            >
              Submit Test
            </button>
          </div>
        </div>

        {/* Submit Confirmation Bar */}
        {showSubmitConfirm && (
          <div className="ez-submit-confirm">
            <div>
              <strong>Ready to submit your test?</strong>
              <span>
                Answered: <strong>{summary.attempted}</strong> · Unanswered: <strong>{summary.skipped}</strong> · Marked for Review: <strong>{summary.markedCount}</strong>
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => setShowSubmitConfirm(false)}>
                Continue Test
              </button>
              <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={finishTest}>
                Confirm Submit
              </button>
            </div>
          </div>
        )}

        {/* Split-Screen CBT Body */}
        <div className="ez-cbt-grid">
          {/* LEFT: Question Panel (Zero-Scroll Mobile Focused Card) */}
          <div className={`ez-card ez-cbt-question-panel ez-animate-slide ${fontScaleClass}`} key={`cbt-q-${currentIdx}`}>
            <div className="ez-progress-rail" aria-hidden="true">
              <div className="ez-progress-fill" style={{ width: `${Math.round(((currentIdx + 1) / Math.max(1, questions.length)) * 100)}%` }} />
            </div>

            {greetingBanner && isRevealed && (
              <div className={`ez-greeting-banner ${greetingBanner.type} ez-animate-pop`} style={{ marginBottom: 10 }}>
                <span>{greetingBanner.text}</span>
              </div>
            )}

            <div className="ez-q-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span className="ez-q-badge">Question {currentIdx + 1} of {questions.length}</span>
                <span className="ez-marking-pill">
                  <span className="pos">+1.0</span>
                  {mode === 'exam' && negativeMarking && <span className="neg">−0.33</span>}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {onDiscussQuestion && (
                  <button
                    type="button"
                    className="ez-btn ez-btn-outline ez-btn-sm"
                    onClick={() => onDiscussQuestion({ text: sharePromptText, sectionId: dataset?.meta?.sectionId })}
                    title="Share this question to the free Live Aspirant Chat"
                  >
                    <MessageCircle size={14} /> Ask in Live Chat
                  </button>
                )}
                <button
                  type="button"
                  className={`ez-btn ez-btn-sm ${flagged[currentIdx] ? 'ez-btn-purple' : 'ez-btn-outline'}`}
                  onClick={toggleFlag}
                >
                  <Flag size={14} /> {flagged[currentIdx] ? 'Marked' : 'Review'}
                </button>
              </div>
            </div>

            <div className="ez-q-stem">
              {translatingIdx && questionLang === 'en' && !displayQ.isEnglishReady && (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--primary)', marginBottom: 6 }}>
                  <Loader2 size={13} className="ez-spin" /> Translating to English…
                </div>
              )}
              <div>{displayQ.question}</div>
            </div>

            <div className="ez-options-list">
              {OPTION_KEYS.map((key) => {
                const text = displayQ.options?.[key];
                if (!text) return null;
                const isSelected = currentAnswer === key;
                const isCorrect = currentQuestion.correctAnswer === key;
                let stateCls = '';
                if (isRevealed) {
                  if (isCorrect) stateCls = ' correct';
                  else if (isSelected && !isCorrect) stateCls = ' wrong';
                } else if (isSelected) {
                  stateCls = ' selected';
                }
                return (
                  <button
                    key={key}
                    type="button"
                    className={`ez-option-card${stateCls}`}
                    onClick={() => selectOption(key)}
                  >
                    <span className="ez-opt-key">{key}</span>
                    <span className="ez-opt-text">{text}</span>
                    {isRevealed && isCorrect && <CheckCircle2 size={18} color="#059669" className="ez-opt-icon" />}
                    {isRevealed && isSelected && !isCorrect && <XCircle size={18} color="#dc2626" className="ez-opt-icon" />}
                  </button>
                );
              })}
            </div>

            {/* Instant Explanation in Practice Mode */}
            {isRevealed && (
              <div className={`ez-explanation-box ${currentAnswer === currentQuestion.correctAnswer ? 'ok' : 'err'}`}>
                <div className="ez-exp-head">
                  {currentAnswer === currentQuestion.correctAnswer ? (
                    <><CheckCircle2 size={17} /> <strong>{questionLang === 'en' ? `Correct! (Option ${currentQuestion.correctAnswer})` : `सही उत्तर! (Option ${currentQuestion.correctAnswer})`}</strong></>
                  ) : (
                    <><AlertCircle size={17} /> <strong>{questionLang === 'en' ? `Correct Answer: Option ${currentQuestion.correctAnswer}` : `सही उत्तर: Option ${currentQuestion.correctAnswer}`}</strong></>
                  )}
                </div>
                {displayQ.explanation && (
                  <p className="ez-exp-body">{displayQ.explanation}</p>
                )}
              </div>
            )}

            {/* Sticky Mobile-First CBT Bottom Action Bar (Zero Scroll to Next Question!) */}
            <div className="ez-cbt-footer ez-sticky-mobile-bar">
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={skipCurrentQuestion} title="Skip without deducting marks">
                  Skip (0)
                </button>
                <button type="button" className="ez-btn ez-btn-outline ez-btn-sm ez-hide-xs" onClick={markForReviewAndNext}>
                  <Flag size={14} /> Review &amp; Next
                </button>
                {mode === 'exam' && currentAnswer && (
                  <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={clearResponse}>
                    Clear
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="ez-btn ez-btn-outline ez-btn-sm"
                  disabled={currentIdx === 0}
                  onClick={() => { setGreetingBanner(null); goToQuestion(currentIdx - 1); }}
                >
                  <ArrowLeft size={15} /> Prev
                </button>
                {currentIdx < questions.length - 1 ? (
                  <button
                    type="button"
                    className="ez-btn ez-btn-primary ez-btn-sm"
                    onClick={() => { setGreetingBanner(null); goToQuestion(currentIdx + 1); }}
                  >
                    Next <ArrowRight size={15} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="ez-btn ez-btn-emerald ez-btn-sm"
                    onClick={() => (mode === 'exam' ? setShowSubmitConfirm(true) : finishTest())}
                  >
                    Finish &amp; Score
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Official Sticky Question Palette Sidebar */}
          <aside className="ez-card ez-cbt-palette">
            <div className="ez-palette-head">
              <strong>Question Palette</strong>
              <span className="ez-mono-tag">{summary.attempted}/{questions.length} Done</span>
            </div>

            <div className="ez-palette-legend">
              <div><span className="dot answered" /> Answered ({summary.attempted})</div>
              <div><span className="dot visited" /> Not Answered ({summary.visitedNotAnswered})</div>
              <div><span className="dot marked" /> Marked ({summary.markedCount})</div>
              <div><span className="dot unvisited" /> Not Visited ({summary.notVisitedCount})</div>
            </div>

            <div className="ez-palette-grid">
              {questions.map((q, idx) => {
                const ans = answers[idx];
                const isCurr = idx === currentIdx;
                let cls = 'unvisited';
                if (flagged[idx]) cls = 'marked';
                else if (ans) {
                  if (mode === 'practice') cls = ans === q.correctAnswer ? 'answered' : 'wrong-ans';
                  else cls = 'answered';
                } else if (visited[idx]) {
                  cls = 'visited';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`ez-pal-btn ${cls}${isCurr ? ' current' : ''}`}
                    onClick={() => goToQuestion(idx)}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="ez-palette-foot">
              <div className="ez-shortcut-hint">Shortcuts: Keys A–D · ← / → · F (Flag)</div>
              <button
                type="button"
                className="ez-btn ez-btn-emerald"
                style={{ width: '100%' }}
                onClick={() => (mode === 'exam' ? setShowSubmitConfirm(true) : finishTest())}
              >
                Submit Final Test
              </button>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  /* ============================================================================
   * 3. REALISTIC SCORECARD & SOLUTION REVIEW SCREEN
   * ============================================================================ */
  const filteredReview = questions
    .map((q, idx) => ({ q, idx, ans: answers[idx], isFlag: Boolean(flagged[idx]) }))
    .filter(({ q, ans, isFlag }) => {
      if (reviewFilter === 'wrong') return Boolean(ans) && ans !== q.correctAnswer;
      if (reviewFilter === 'skipped') return !ans;
      if (reviewFilter === 'correct') return ans === q.correctAnswer;
      if (reviewFilter === 'flagged') return isFlag;
      return true;
    });

  const wrongQuestions = questions.filter((q, idx) => answers[idx] && answers[idx] !== q.correctAnswer);
  const ringRadius = 52;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringDash = ringCirc - (Math.min(100, Math.max(0, summary.percent)) / 100) * ringCirc;

  return (
    <div className="ez-result-wrap">
      <div className="ez-setup-nav no-print">
        <button type="button" className="ez-btn ez-btn-outline" onClick={onBack}>
          <ArrowLeft size={15} /> Back to Syllabus
        </button>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="ez-btn ez-btn-outline" onClick={() => window.print()}>
            <Printer size={15} /> Print Revision Sheet
          </button>
          <button type="button" className="ez-btn ez-btn-primary" onClick={() => startTest(questions, mode)}>
            <RotateCcw size={15} /> Retake Test
          </button>
          {wrongQuestions.length > 0 && (
            <button type="button" className="ez-btn ez-btn-danger" onClick={() => startTest(wrongQuestions, 'practice')}>
              <Target size={15} /> Practice {wrongQuestions.length} Wrong Qs
            </button>
          )}
          {dataset?.isDailyChallenge && onNewRandomChallenge && (
            <button type="button" className="ez-btn ez-btn-emerald" onClick={onNewRandomChallenge}>
              <Zap size={15} /> New 20-Q Mix
            </button>
          )}
        </div>
      </div>

      {/* Scorecard Hero */}
      <div className="ez-card ez-score-hero">
        <div className="ez-score-ring-wrap">
          <svg width="132" height="132" viewBox="0 0 132 132">
            <circle cx="66" cy="66" r={ringRadius} fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="11" />
            <circle
              cx="66"
              cy="66"
              r={ringRadius}
              fill="none"
              stroke={summary.percent >= 70 ? '#059669' : summary.percent >= 45 ? '#d97706' : '#dc2626'}
              strokeWidth="11"
              strokeLinecap="round"
              strokeDasharray={ringCirc}
              strokeDashoffset={ringDash}
              transform="rotate(-90 66 66)"
            />
          </svg>
          <div className="ez-score-ring-label">
            <strong>{summary.percent}%</strong>
            <span>Score</span>
          </div>
        </div>

        <div className="ez-score-summary">
          <span className="ez-chip">{dataset?.meta?.sectionName || 'Performance Analysis'}</span>
          <h1>{dataset?.title}</h1>
          <div className="ez-kpi-row">
            <div className="ez-kpi-box">
              <span>Final Marks</span>
              <strong>{summary.score} / {summary.maxScore}</strong>
            </div>
            <div className="ez-kpi-box">
              <span>Accuracy</span>
              <strong style={{ color: '#2563eb' }}>{summary.accuracy}%</strong>
            </div>
            <div className="ez-kpi-box">
              <span>Correct / Wrong</span>
              <strong><span style={{ color: '#059669' }}>{summary.correct}</span> / <span style={{ color: '#dc2626' }}>{summary.wrong}</span></strong>
            </div>
            <div className="ez-kpi-box">
              <span>Time Taken</span>
              <strong>{formatDuration(elapsedSec)}</strong>
            </div>
          </div>
          {summary.applyNeg && summary.penalty > 0 && (
            <p className="ez-muted-copy" style={{ marginTop: 8 }}>
              Negative marking applied: <strong>−{summary.penalty} marks</strong> ({summary.wrong} wrong × 0.33).
            </p>
          )}
        </div>
      </div>

      {/* Organic Free Video Revision & YouTube Subscribe Strip */}
      <div className="ez-card ez-result-yt-banner no-print">
        <div className="ez-result-yt-left">
          <span className="ez-icon-pill red">
            <Youtube size={19} />
          </span>
          <div>
            <strong>Daily Free Hindi MCQ Videos &amp; 1-Min Shorts Revisions</strong>
            <span>Join aspirants preparing for 71st/72nd BPSC, Bihar SI &amp; SSC on {SITE_CONFIG.youtube.handle}</span>
          </div>
        </div>
        <a
          href={SITE_CONFIG.youtube.subscribeUrl || SITE_CONFIG.youtube.url}
          target="_blank"
          rel="noreferrer"
          className="ez-btn ez-btn-danger ez-btn-sm"
        >
          <Youtube size={15} /> Subscribe Free
        </a>
      </div>

      {/* Solution Review */}
      <div className="ez-card">
        <div className="ez-review-head no-print">
          <h2>Detailed Solutions &amp; Review ({filteredReview.length})</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div className="ez-font-ctrl" role="group" aria-label="Review language">
              <Languages size={13} />
              <button type="button" className={questionLang === 'hi' ? 'active' : ''} onClick={() => setLanguagePref('hi')}>हिन्दी</button>
              <button type="button" className={questionLang === 'en' ? 'active' : ''} onClick={() => setLanguagePref('en')}>EN</button>
            </div>
            <div className="ez-slice-bar">
              {[
                { id: 'all', label: `All (${questions.length})` },
                { id: 'wrong', label: `Wrong (${summary.wrong})` },
                { id: 'skipped', label: `Skipped (${summary.skipped})` },
                { id: 'correct', label: `Correct (${summary.correct})` },
                { id: 'flagged', label: `Marked (${summary.markedCount})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`ez-chip-btn${reviewFilter === tab.id ? ' active' : ''}`}
                  onClick={() => setReviewFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="ez-review-list">
          {filteredReview.map(({ q, idx, ans }) => {
            const isCorrect = ans === q.correctAnswer;
            const dq = getDisplayQuestion(q, idx);
            return (
              <div key={idx} className="ez-review-item">
                <div className="ez-review-q-top">
                  <strong>Q{idx + 1}. {dq.question}</strong>
                  <span className={`ez-status-pill ${!ans ? 'skip' : isCorrect ? 'ok' : 'err'}`}>
                    {!ans ? 'Skipped' : isCorrect ? 'Correct (+1)' : `Wrong (${summary.applyNeg ? '-0.33' : '0'})`}
                  </span>
                </div>
                <div className="ez-review-opts">
                  {OPTION_KEYS.map((k) => {
                    const txt = dq.options?.[k];
                    if (!txt) return null;
                    const cls = k === q.correctAnswer ? 'ok' : ans === k ? 'err' : '';
                    return (
                      <div key={k} className={`ez-review-opt ${cls}`}>
                        <strong>({k})</strong> {txt}
                      </div>
                    );
                  })}
                </div>
                {dq.explanation && (
                  <div className="ez-review-exp">
                    <strong>{questionLang === 'en' ? 'Explanation:' : 'व्याख्या:'}</strong> {dq.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
