import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Brain,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Flame,
  FlaskConical,
  Gamepad2,
  Globe2,
  GraduationCap,
  Landmark,
  Languages,
  Laptop,
  Leaf,
  Loader2,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Moon,
  Newspaper,
  Play,
  Scale,
  Search,
  ShieldCheck,
  Shuffle,
  Star,
  Sun,
  TrendingUp,
  Trophy,
  User,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { SITE_CONFIG } from './config/siteConfig';
import { initExternalAnalytics, trackSiteVisit, trackToolOpen } from './utils/analytics';
import { buildDailyChallengeSet, loadManifest, loadQuestionSet } from './utils/mcqLoader';
import { buildOrganizedSyllabus } from './utils/syllabusOrganizer';
import {
  computeOverallPerformance,
  getDisplayStreak,
  isChapterUnlocked,
  loadFavorites,
  loadGameStats,
  loadMultiplayerHistory,
  loadProgress,
  loadRecentSets,
  MASTERY_UNLOCK_THRESHOLD,
  recordTestCompletion,
  saveFavorites,
  saveRecentSets,
} from './utils/storage';
import { getActiveUser } from './utils/auth';
import EmailAuthModal from './components/EmailAuthModal';
import MockTestEngine from './components/MockTestEngine';
import LiveAspirantChat from './components/LiveAspirantChat';
import LiveGroupBattle from './components/LiveGroupBattle';
import LearningGamesArcade from './components/LearningGamesArcade';
import LearnHub from './components/learn/LearnHub';
import PyqExplorer from './components/PyqExplorer';
import InstallAppBanner from './components/InstallAppBanner';
import {
  AffiliateBooksSection,
  LegalPage,
  YouTubeAndPdfPromoSection,
} from './components/MonetizationAndPages';

const SECTION_ICONS = {
  Landmark,
  Scale,
  Globe2,
  FlaskConical,
  TrendingUp,
  MapPin,
  Newspaper,
  Calculator,
  Brain,
  Leaf,
  Languages,
  Laptop,
};

function parseHashRoute() {
  const params = new URLSearchParams(window.location.search || '');
  const joinParam = (params.get('join') || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  const hash = window.location.hash || '';
  if (hash.startsWith('#live/')) return { view: 'live', id: decodeURIComponent(hash.slice('#live/'.length)) };
  if (hash === '#live') return { view: 'live', id: joinParam };
  if (!hash && joinParam) return { view: 'live', id: joinParam };
  if (hash.startsWith('#test/')) return { view: 'test', id: decodeURIComponent(hash.slice('#test/'.length)) };
  if (hash === '#daily') return { view: 'daily', id: 'daily-20-challenge' };
  if (hash === '#games') return { view: 'games', id: 'games-arcade' };
  if (hash === '#learn' || hash.startsWith('#learn/')) {
    return { view: 'learn', id: hash.slice('#learn'.length).replace(/^\/+/, '') };
  }
  if (hash === '#pyq') return { view: 'pyq', id: 'pyq-explorer' };
  if (hash === '#chat') return { view: 'chat', id: 'live-chat' };
  if (hash.startsWith('#page/')) return { view: 'page', id: hash.slice('#page/'.length) };
  return { view: 'home', id: '' };
}

export default function App() {
  const [route, setRoute] = useState(parseHashRoute);
  const [theme, setTheme] = useState(() => localStorage.getItem('bez_theme') || 'light');

  const [manifest, setManifest] = useState(null);
  const [manifestError, setManifestError] = useState('');
  const [activeDataset, setActiveDataset] = useState(null);
  const [loadingSet, setLoadingSet] = useState(false);
  const [loadError, setLoadError] = useState('');

  // Section & Chapter Browser state
  const [selectedSectionId, setSelectedSectionId] = useState('history');
  const [expandedChapters, setExpandedChapters] = useState({});
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'unattempted' | 'completed' | 'pinned'

  // Live Chat Drawer state
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);
  const [onlineChatCount, setOnlineChatCount] = useState(1);
  const [pendingQuestionShare, setPendingQuestionShare] = useState(null);

  // Student Progress, Free Email Auth & Overall Performance %
  const [currentUser, setCurrentUser] = useState(getActiveUser);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [chapterLockMsg, setChapterLockMsg] = useState('');
  const [progress, setProgress] = useState(loadProgress);
  const [favorites, setFavorites] = useState(loadFavorites);
  const [recentIds, setRecentIds] = useState(loadRecentSets);
  const [gameStats, setGameStats] = useState(loadGameStats);
  const [mpHistory, setMpHistory] = useState(loadMultiplayerHistory);

  const overallPerf = useMemo(
    () => computeOverallPerformance(progress, gameStats, mpHistory),
    [progress, gameStats, mpHistory],
  );

  const reloadUserScopedData = (nextUser) => {
    setCurrentUser(nextUser);
    setProgress(loadProgress());
    setFavorites(loadFavorites());
    setRecentIds(loadRecentSets());
    setGameStats(loadGameStats());
    setMpHistory(loadMultiplayerHistory());
  };

  useEffect(() => {
    initExternalAnalytics();
    trackSiteVisit().catch(() => {});
    loadManifest()
      .then((data) => setManifest(data))
      .catch((err) => setManifestError(err.message || 'Could not load test library.'));
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('bez_theme', theme);
  }, [theme]);

  useEffect(() => {
    const onHash = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const syllabus = useMemo(() => (manifest ? buildOrganizedSyllabus(manifest) : null), [manifest]);

  // Keep all chapter dropdowns collapsed by default; user clicks a chapter dropdown to reveal its tests
  useEffect(() => {
    if (!syllabus) return;
    setExpandedChapters({});
  }, [syllabus, selectedSectionId]);

  // Load dataset when route points to #test/<id> or #daily
  useEffect(() => {
    if (!syllabus || !manifest) return;
    if (route.view === 'test' && route.id) {
      const testMeta = syllabus.tests.find((t) => t.id === route.id);
      if (!testMeta) {
        setLoadError('Requested test was not found.');
        return;
      }
      if (activeDataset?.meta?.id === testMeta.id && !activeDataset?.isDailyChallenge) return;
      setLoadingSet(true);
      setLoadError('');
      loadQuestionSet(testMeta)
        .then((data) => setActiveDataset({ ...data, title: testMeta.title, meta: testMeta }))
        .catch((err) => setLoadError(err.message || 'Failed to load test questions'))
        .finally(() => setLoadingSet(false));
    } else if (route.view === 'daily') {
      if (activeDataset?.isDailyChallenge || activeDataset?.id?.startsWith('pyq-')) return;
      setLoadingSet(true);
      setLoadError('');
      buildDailyChallengeSet(manifest, { useDailySeed: true, count: 20 })
        .then((data) => setActiveDataset(data))
        .catch((err) => setLoadError(err.message || 'Failed to prepare Daily Challenge'))
        .finally(() => setLoadingSet(false));
    }
  }, [route.view, route.id, syllabus, manifest]);

  useEffect(() => {
    let nextTitle = `${SITE_CONFIG.name} — Free Chapter-Wise Hindi/English Mock Tests & Live Chat`;
    let nextDesc = 'Prepare for 71st/72nd BPSC, Bihar Daroga (SI), BSSC, SSC CGL/CHSL & Railway exams with official-pattern bilingual Hindi/English CBT mock tests across all 12 subjects.';
    if ((route.view === 'test' || route.view === 'daily' || route.view === 'pyq-test') && activeDataset) {
      nextTitle = `${activeDataset.title} | ${SITE_CONFIG.name}`;
      nextDesc = `Attempt ${activeDataset.title} free online CBT mock test in Hindi & English with detailed explanations and instant accuracy scorecard.`;
    } else if (route.view === 'live') {
      nextTitle = `Live Group Mock Test & Leaderboard | ${SITE_CONFIG.name}`;
      nextDesc = 'Create a free live group test room, share your 6-digit code, compete with BPSC & SSC aspirants in real time, and view instant rankings.';
    } else if (route.view === 'chat') {
      nextTitle = `Live Aspirant Study Chat | ${SITE_CONFIG.name}`;
      nextDesc = 'Join the free zero-server-storage live study lounge for 71st/72nd BPSC, Bihar SI, BSSC & SSC aspirants.';
    }
    document.title = nextTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', nextDesc);
  }, [route.view, activeDataset]);

  const openHome = () => {
    setActiveDataset(null);
    setLoadError('');
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    window.location.hash = '';
    setRoute({ view: 'home', id: '' });
  };

  const openLiveGroup = () => {
    trackToolOpen('live-group-battle', 'Live Group Mock Test');
    window.location.hash = '#live';
    setRoute({ view: 'live', id: '' });
  };

  const openGamesArcade = () => {
    trackToolOpen('games-arcade', 'AdhikariPrep Learning Games');
    window.location.hash = '#games';
    setRoute({ view: 'games', id: 'games-arcade' });
  };

  const openLearnHub = (subPath = '') => {
    const cleanSub = String(subPath || '').replace(/^\/+/, '');
    trackToolOpen('learn-hub', `Learn Hub ${cleanSub || 'overview'}`);
    window.location.hash = cleanSub ? `#learn/${cleanSub}` : '#learn';
    setRoute({ view: 'learn', id: cleanSub });
  };

  const [pyqInitialExam, setPyqInitialExam] = useState('all');

  const openPyqExplorer = (examId = 'all') => {
    const cleanExam = typeof examId === 'string' && examId ? examId : 'all';
    setPyqInitialExam(cleanExam);
    trackToolOpen('pyq-explorer', `Multi-Exam PYQ Bank (${cleanExam})`);
    window.location.hash = '#pyq';
    setRoute({ view: 'pyq', id: cleanExam });
  };

  const startCustomPyqDataset = (ds) => {
    if (!ds) return;
    trackToolOpen(ds.id || 'pyq-custom', ds.title || 'PYQ Practice');
    setActiveDataset({ ...ds, isCustomPyq: true });
    setLoadingSet(false);
    setLoadError('');
    setRoute({ view: 'pyq-test', id: ds.id || 'pyq-custom' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTest = (testMeta) => {
    if (!testMeta) return;
    trackToolOpen(testMeta.id, testMeta.title);
    setRecentIds((prev) => {
      const next = [testMeta.id, ...prev.filter((x) => x !== testMeta.id)].slice(0, 5);
      saveRecentSets(next);
      return next;
    });
    window.location.hash = `#test/${encodeURIComponent(testMeta.id)}`;
  };

  const launchDailyChallenge = async (useDailySeed = true) => {
    if (!manifest) return;
    trackToolOpen('daily-20-challenge', useDailySeed ? 'Daily 20-MCQ Challenge' : 'Random 20-MCQ Mix');
    setLoadingSet(true);
    setLoadError('');
    try {
      const ds = await buildDailyChallengeSet(manifest, { useDailySeed, count: 20 });
      setActiveDataset(ds);
      window.location.hash = '#daily';
      setRoute({ view: 'daily', id: ds.id });
    } catch (err) {
      setLoadError(err.message || 'Could not start Daily Challenge');
    } finally {
      setLoadingSet(false);
    }
  };

  const toggleFavorite = (e, testId) => {
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(testId) ? prev.filter((x) => x !== testId) : [...prev, testId];
      saveFavorites(next);
      return next;
    });
  };

  const handleDiscussQuestion = ({ text, sectionId }) => {
    const roomMap = {
      'current-affairs': 'current-affairs',
      history: 'history-polity',
      polity: 'history-polity',
      science: 'science-bihar',
      'bihar-static': 'science-bihar',
    };
    setPendingQuestionShare({ text, roomId: roomMap[sectionId] || 'general' });
    setChatDrawerOpen(true);
  };

  const completedCount = Object.keys(progress.completedSets || {}).length;
  const streakDays = getDisplayStreak(progress);
  const overallAccuracy = progress.totalAnswered > 0 ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100) : 0;

  const activeSection = useMemo(() => {
    if (!syllabus?.sections?.length) return null;
    return syllabus.sections.find((s) => s.id === selectedSectionId) || syllabus.sections[0];
  }, [syllabus, selectedSectionId]);

  // Search across ALL sections if user types a query; otherwise browse active Section -> Chapters
  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q || !syllabus) return null;
    return syllabus.tests.filter((t) => {
      const hay = `${t.title} ${t.sectionName} ${t.sectionHindi} ${t.chapterName} ${t.chapterHindi} ${t.searchHint || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [search, syllabus]);

  const filterTestsByStatus = (list) =>
    list.filter((t) => {
      if (statusFilter === 'completed') return Boolean(progress.completedSets?.[t.id]);
      if (statusFilter === 'unattempted') return !progress.completedSets?.[t.id];
      if (statusFilter === 'pinned') return favorites.includes(t.id);
      return true;
    });

  return (
    <div className={`ez-app${route.view === 'chat' ? ' is-chat-view' : ''}`}>
      {/* STICKY PROFESSIONAL EXAM PORTAL NAVBAR */}
      <header className="ez-navbar no-print">
        <div className="ez-nav-inner">
          <button type="button" className="ez-brand" onClick={openHome}>
            <img
              src="./icons/adhikariprep-192.png"
              alt="AdhikariPrep"
              width={36}
              height={36}
              style={{ borderRadius: '10px', flexShrink: 0 }}
            />
            <span>
              <span className="ez-brand-name">{SITE_CONFIG.name}</span>
              <span className="ez-brand-sub">BPSC · Bihar SI · BSSC · SSC CBT Portal</span>
            </span>
          </button>

          <nav className="ez-nav-links" aria-label="Primary">
            <button type="button" className={`ez-nav-link${route.view === 'home' ? ' active' : ''}`} onClick={openHome}>
              Test Series
            </button>
            <button type="button" className={`ez-nav-link${route.view === 'pyq' ? ' active' : ''}`} onClick={() => openPyqExplorer('all')}>
              <GraduationCap size={14} color="#2563eb" />
              PYQ Bank
            </button>
            <button type="button" className={`ez-nav-link${route.view === 'learn' ? ' active' : ''}`} onClick={() => openLearnHub('')}>
              <Compass size={14} color="#b45309" />
              Learn Hub
            </button>
            <button type="button" className={`ez-nav-link${route.view === 'games' ? ' active' : ''}`} onClick={openGamesArcade}>
              <Gamepad2 size={14} color="#0e7c3a" />
              Games Arcade
            </button>
            <button type="button" className={`ez-nav-link${route.view === 'live' ? ' active' : ''}`} onClick={openLiveGroup}>
              <Trophy size={14} color="#d97706" />
              Live Multiplayer
            </button>
            <button
              type="button"
              className={`ez-nav-link${route.view === 'chat' ? ' active' : ''}`}
              onClick={() => { window.location.hash = '#chat'; }}
            >
              <span className="ez-pulse-dot" />
              Live Chat ({onlineChatCount})
            </button>
          </nav>

          <div className="ez-nav-actions">
            <button
              type="button"
              className="ez-btn ez-btn-outline ez-btn-sm"
              onClick={() => setAuthModalOpen(true)}
              title="Open Profile, Overall Performance % & Free Email Account"
              style={{ gap: 6, borderRadius: 999 }}
            >
              <User size={14} />
              <span>{overallPerf.overallPercent}%</span>
              <span className="ez-hide-xs">· {currentUser ? currentUser.name.split(' ')[0] : 'Profile'}</span>
            </button>
            <button
              type="button"
              className="ez-icon-btn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title="Toggle Light / Night Study Mode"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </div>
      </header>

      <main className="ez-container">
        {route.view === 'pyq' ? (
          <PyqExplorer
            key={pyqInitialExam}
            manifest={manifest}
            initialExam={pyqInitialExam}
            onBack={openHome}
            onStartCustomDataset={startCustomPyqDataset}
          />
        ) : route.view === 'learn' ? (
          <LearnHub
            routeId={route.id}
            onNavigateLearn={openLearnHub}
            onBackHome={openHome}
          />
        ) : route.view === 'games' ? (
          <LearningGamesArcade manifest={manifest} onBack={openHome} onStatsUpdated={(st) => setGameStats(st)} />
        ) : route.view === 'live' ? (
          <LiveGroupBattle
            manifest={manifest}
            syllabus={syllabus}
            initialRoomCode={route.id}
            onBack={openHome}
          />
        ) : route.view === 'chat' ? (
          <LiveAspirantChat
            mode="page"
            isOpen
            pendingQuestionShare={pendingQuestionShare}
            onClearPendingShare={() => setPendingQuestionShare(null)}
            onOnlineCountChange={setOnlineChatCount}
          />
        ) : route.view === 'page' && route.id !== 'analytics' ? (
          <LegalPage page={route.id} onBack={openHome} />
        ) : route.view === 'test' || route.view === 'daily' || route.view === 'pyq-test' ? (
          loadingSet ? (
            <div className="ez-card ez-loading-box">
              <Loader2 size={28} className="ez-spin" />
              <strong>Loading Mock Test Questions…</strong>
            </div>
          ) : loadError ? (
            <div className="ez-card ez-loading-box">
              <p style={{ color: '#dc2626', fontWeight: 600 }}>{loadError}</p>
              <button type="button" className="ez-btn ez-btn-primary" onClick={openHome}>Back to Test Series</button>
            </div>
          ) : activeDataset ? (
            <MockTestEngine
              dataset={activeDataset}
              previousRecord={progress.completedSets?.[activeDataset?.meta?.id || activeDataset?.id] || null}
              onBack={route.view === 'pyq-test' ? () => openPyqExplorer(pyqInitialExam) : openHome}
              onComplete={(stats) => setProgress(recordTestCompletion(stats))}
              onNewRandomChallenge={() => launchDailyChallenge(false)}
              onDiscussQuestion={handleDiscussQuestion}
            />
          ) : null
        ) : (
          /* ===================== STRUCTURED EXAM PORTAL HOME ===================== */
          <div className="ez-home-stack">
            {/* AUTHENTIC BPSC & GOVT EXAM HERO */}
            <section className="ez-hero">
              <div className="ez-hero-left">
                <span className="ez-hero-pill">
                  <ShieldCheck size={14} /> BPSC · Bihar Daroga · BSSC · SSC · Railway
                </span>
                <h1>
                  Crack <span className="ez-grad">BPSC &amp; Govt Exams</span> with Real CBT Mock Tests
                </h1>
                <p>
                  Practice official-pattern bilingual tests (<strong>हिन्दी &amp; English</strong>) across all <strong>{syllabus?.sections?.length ?? 12} core exam subjects</strong> — featuring authentic −0.33 negative marking, live group contests with leaderboard rankings, and a protected aspirant study lounge.
                </p>
                <div className="ez-exam-targets">
                  <span>BPSC Prelims &amp; Mains</span>
                  <span>Bihar Daroga (SI)</span>
                  <span>BSSC Inter &amp; Grad</span>
                  <span>SSC CGL / CHSL</span>
                  <span>Railway NTPC</span>
                </div>
                <div className="ez-hero-ctas">
                  <button type="button" className="ez-btn ez-btn-primary ez-btn-lg" onClick={() => openPyqExplorer('all')}>
                    <GraduationCap size={17} /> Last 20 Years PYQ Bank (2007–2026)
                  </button>
                  <button type="button" className="ez-btn ez-btn-emerald ez-btn-lg" onClick={openLiveGroup}>
                    <Users size={17} /> Live Group Test
                  </button>
                  <button type="button" className="ez-btn ez-btn-outline ez-btn-lg" onClick={() => openLearnHub('')}>
                    <Compass size={17} /> Articles, Trees &amp; Empire Map
                  </button>
                  <button type="button" className="ez-btn ez-btn-outline ez-btn-lg" onClick={() => launchDailyChallenge(true)}>
                    <Zap size={17} color="#d97706" /> Today&apos;s 20-MCQ
                  </button>
                </div>
              </div>

              <div className="ez-hero-stats-card">
                <div className="ez-mini-stat">
                  <Flame size={18} color="#d97706" />
                  <div>
                    <strong>{streakDays} {streakDays === 1 ? 'Day' : 'Days'}</strong>
                    <span>Study Streak</span>
                  </div>
                </div>
                <div className="ez-mini-stat">
                  <Trophy size={18} color="#1d4ed8" />
                  <div>
                    <strong>{completedCount} / {syllabus?.totalTests ?? 151}</strong>
                    <span>Tests Completed</span>
                  </div>
                </div>
                <div className="ez-mini-stat">
                  <CheckCircle2 size={18} color="#059669" />
                  <div>
                    <strong>{overallAccuracy}%</strong>
                    <span>Avg Accuracy</span>
                  </div>
                </div>
                <div className="ez-mini-stat">
                  <Languages size={18} color="#7c3aed" />
                  <div>
                    <strong>हिन्दी / EN</strong>
                    <span>Bilingual CBT</span>
                  </div>
                </div>
              </div>
            </section>

            {/* PROMINENT LAST 20 YEARS PYQ SECTION ON HOME */}
            <section className="ez-card" style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div>
                  <span className="ez-aqi-pill good">📅 Last 20 Years PYQ Archive (2007–2026)</span>
                  <h2 style={{ margin: '6px 0 2px', fontSize: '1.2rem' }}>Previous Year Questions — Year-wise &amp; Subject-wise</h2>
                  <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.84rem' }}>
                    Practice SSC, Railways, BPSC &amp; State PCS PYQs by Exam, Year (2007–2026), and Subject with instant search.
                  </p>
                </div>
                <button type="button" className="ez-btn ez-btn-primary ez-btn-sm" onClick={() => openPyqExplorer('all')}>
                  <GraduationCap size={14} /> Open Full PYQ Bank →
                </button>
              </div>
              <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                {[
                  { id: 'bpsc', label: 'BPSC (2007–2026)' },
                  { id: 'ssc-cgl', label: 'SSC CGL' },
                  { id: 'ssc-chsl', label: 'SSC CHSL' },
                  { id: 'ssc-mts', label: 'SSC MTS' },
                  { id: 'rrb-ntpc', label: 'Railway NTPC' },
                  { id: 'rrb-group-d', label: 'Railway Group D' },
                  { id: 'uppsc', label: 'UPPSC' },
                  { id: 'mppsc', label: 'MPPSC' },
                  { id: 'rpsc-ras', label: 'RPSC / RAS' },
                  { id: 'jpsc', label: 'JPSC' },
                  { id: 'ukpsc', label: 'UKPSC' },
                  { id: 'bihar-si', label: 'Bihar SI' },
                  { id: 'bssc', label: 'BSSC' },
                ].map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    className="ez-btn ez-btn-outline ez-btn-sm"
                    style={{ borderRadius: 999 }}
                    onClick={() => openPyqExplorer(ex.id)}
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
            </section>

            {/* FREE ADHIKARIPREP ANDROID APP INSTALL & APK BANNER */}
            <InstallAppBanner />

            {/* RECENTLY ATTEMPTED STRIP */}
            {recentIds.length > 0 && syllabus && (
              <div className="ez-recent-strip">
                <span className="ez-recent-label">Continue Practicing:</span>
                {recentIds.map((rid) => {
                  const t = syllabus.tests.find((x) => x.id === rid);
                  if (!t) return null;
                  return (
                    <button key={rid} type="button" className="ez-recent-pill" onClick={() => openTest(t)}>
                      <Play size={12} /> {t.title.slice(0, 42)}{t.title.length > 42 ? '…' : ''}
                    </button>
                  );
                })}
              </div>
            )}

            {manifestError && <div className="ez-info-banner error">{manifestError}</div>}

            {syllabus && (
              <>
                {/* STEP 1: SELECT EXAM SECTION (7 CLEAN SUBJECT CARDS) */}
                <section className="ez-section-block">
                  <div className="ez-section-head">
                    <div>
                      <h2>1. Choose Exam Section</h2>
                      <p className="ez-muted-copy">Select a subject to browse its organized chapters and numbered practice tests.</p>
                    </div>
                    <div className="ez-search-box">
                      <Search size={16} />
                      <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search any chapter, topic, or month…"
                      />
                      {search && (
                        <button type="button" onClick={() => setSearch('')} aria-label="Clear search">
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="ez-sections-grid">
                    {syllabus.sections.map((sec) => {
                      const IconComp = SECTION_ICONS[sec.icon] || BookOpen;
                      const doneInSec = sec.chapters.reduce(
                        (acc, ch) => acc + ch.tests.filter((t) => progress.completedSets?.[t.id]).length,
                        0,
                      );
                      const pct = sec.totalTests > 0 ? Math.round((doneInSec / sec.totalTests) * 100) : 0;
                      const isActive = !searchResults && activeSection?.id === sec.id;
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          className={`ez-section-card${isActive ? ' active' : ''}`}
                          style={{ '--sec-accent': sec.accent }}
                          onClick={() => {
                            setSearch('');
                            setSelectedSectionId(sec.id);
                          }}
                        >
                          <div className="ez-sec-card-top">
                            <span className="ez-sec-icon" style={{ background: sec.softBg, color: sec.accent }}>
                              <IconComp size={20} />
                            </span>
                            <span className="ez-sec-count">{sec.totalTests} Tests</span>
                          </div>
                          <div className="ez-sec-title">
                            <strong>{sec.name}</strong>
                            <span>{sec.hindiName}</span>
                          </div>
                          <div className="ez-sec-meta">
                            <span>{sec.chapters.length} Chapters</span>
                            <div className="ez-progress-bar">
                              <span style={{ width: `${pct}%`, background: sec.accent }} />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* STEP 2: CHAPTERS & NUMBERED TESTS INSIDE ACTIVE SECTION (OR GLOBAL SEARCH RESULTS) */}
                <section className="ez-section-block">
                  {searchResults ? (
                    <div className="ez-card">
                      <div className="ez-chapter-bar">
                        <h2>Search Results for &ldquo;{search}&rdquo; ({searchResults.length} Tests)</h2>
                        <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => setSearch('')}>
                          Clear Search
                        </button>
                      </div>
                      {searchResults.length === 0 ? (
                        <p className="ez-muted-copy">No matching chapters or tests found. Try another keyword in Hindi or English.</p>
                      ) : (
                        <div className="ez-list-stack">
                          {searchResults.map((t) => {
                            const rec = progress.completedSets?.[t.id];
                            return (
                              <div key={t.id} className="ez-test-row" onClick={() => openTest(t)}>
                                <div className="ez-test-row-main">
                                  <span className="ez-test-num" style={{ background: t.sectionAccent }}>{t.displayNumber}</span>
                                  <div>
                                    <strong>{t.title}</strong>
                                    <div className="ez-sub-meta">
                                      {t.sectionName} → {t.chapterName} · {t.questionCount} Qs · ~{t.estMinutes} Min
                                    </div>
                                  </div>
                                </div>
                                <div className="ez-test-row-right">
                                  {rec && <span className="ez-score-tag">Best {rec.bestAccuracy}%</span>}
                                  <button type="button" className="ez-btn ez-btn-primary ez-btn-sm" onClick={() => openTest(t)}>
                                    {rec ? 'Retake' : 'Start Test'}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ) : activeSection && (
                    <div className="ez-chapters-wrap">
                      <div className="ez-section-head">
                        <div>
                          <span className="ez-kicker" style={{ color: activeSection.accent }}>
                            {activeSection.hindiName} · {activeSection.chapters.length} Chapters · {activeSection.totalTests} Tests
                          </span>
                          <h2>{activeSection.name} — Chapters &amp; Practice Tests</h2>
                        </div>
                        <div className="ez-slice-bar">
                          {[
                            { id: 'all', label: 'All' },
                            { id: 'unattempted', label: 'Remaining' },
                            { id: 'completed', label: 'Completed' },
                            { id: 'pinned', label: 'Saved' },
                          ].map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              className={`ez-chip-btn${statusFilter === f.id ? ' active' : ''}`}
                              onClick={() => setStatusFilter(f.id)}
                            >
                              {f.label}
                            </button>
                          ))}
                          <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => launchDailyChallenge(false)}>
                            <Shuffle size={13} /> Random 20 Mix
                          </button>
                        </div>
                      </div>

                      {chapterLockMsg && (
                        <div className="ez-greeting-banner skip ez-animate-pop" style={{ marginBottom: 12 }}>
                          <Lock size={15} /> <span>{chapterLockMsg}</span>
                        </div>
                      )}

                      <div className="ez-accordion-stack">
                        {activeSection.chapters.map((chapter, chIdx) => {
                          const visibleTests = filterTestsByStatus(chapter.tests);
                          const chDone = chapter.tests.filter((t) => progress.completedSets?.[t.id]).length;
                          const chPct = chapter.tests.length > 0 ? Math.round((chDone / chapter.tests.length) * 100) : 0;
                          const lockState = isChapterUnlocked(activeSection.chapters, chIdx, progress);
                          const isExpanded = lockState.unlocked && Boolean(expandedChapters[chapter.id]);

                          return (
                            <div key={chapter.id} className={`ez-card ez-chapter-card${!lockState.unlocked ? ' is-locked' : ''}`}>
                              <button
                                type="button"
                                className="ez-chapter-toggle"
                                onClick={() => {
                                  if (!lockState.unlocked) {
                                    setChapterLockMsg(`Chapter ${chIdx + 1} is locked! Complete at least ${MASTERY_UNLOCK_THRESHOLD}% of "${lockState.prevName}" first (currently ${lockState.prevPct}%).`);
                                    window.setTimeout(() => setChapterLockMsg(''), 3800);
                                    return;
                                  }
                                  setChapterLockMsg('');
                                  setExpandedChapters((prev) => ({ ...prev, [chapter.id]: !isExpanded }));
                                }}
                              >
                                <div className="ez-chapter-title-group">
                                  <span className="ez-chapter-index" style={{ background: lockState.unlocked ? activeSection.softBg : 'rgba(107,100,92,0.14)', color: lockState.unlocked ? activeSection.accent : 'var(--muted)' }}>
                                    {lockState.unlocked ? `Ch ${String(chIdx + 1).padStart(2, '0')}` : <Lock size={14} />}
                                  </span>
                                  <div>
                                    <h3>{chapter.name} <span className="ez-hindi-sub">({chapter.hindiName})</span></h3>
                                    <div className="ez-sub-meta">
                                      {!lockState.unlocked ? (
                                        <span style={{ color: 'var(--amber)', fontWeight: 600 }}>
                                          🔒 Locked — Reach {MASTERY_UNLOCK_THRESHOLD}% in Ch {String(chIdx).padStart(2, '0')} ({lockState.prevPct}% done)
                                        </span>
                                      ) : (
                                        <>
                                          {chapter.tests.length} Tests · {chapter.totalQuestions.toLocaleString()} MCQs · <strong>{chDone}/{chapter.tests.length} Completed ({chPct}%)</strong>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                  <div className="ez-progress-bar compact">
                                    <span style={{ width: `${chPct}%`, background: activeSection.accent }} />
                                  </div>
                                  {!lockState.unlocked ? <Lock size={16} color="var(--muted)" /> : isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                                </div>
                              </button>

                              {isExpanded && (
                                <div className="ez-chapter-body">
                                  {visibleTests.length === 0 ? (
                                    <p className="ez-muted-copy" style={{ padding: '8px 0' }}>
                                      No tests match the &ldquo;{statusFilter}&rdquo; filter in this chapter.
                                    </p>
                                  ) : (
                                    <div className="ez-tests-list">
                                      {visibleTests.map((t) => {
                                        const rec = progress.completedSets?.[t.id];
                                        const isFav = favorites.includes(t.id);
                                        return (
                                          <div key={t.id} className="ez-test-row" onClick={() => openTest(t)}>
                                            <div className="ez-test-row-main">
                                              <span className={`ez-test-num${rec ? ' done' : ''}`} style={!rec ? { background: activeSection.softBg, color: activeSection.accent } : undefined}>
                                                {rec ? <CheckCircle2 size={15} /> : String(t.displayNumber).padStart(2, '0')}
                                              </span>
                                              <div>
                                                <strong>{t.title}</strong>
                                                <div className="ez-sub-meta">
                                                  <span><BookOpen size={12} /> {t.questionCount} Questions</span>
                                                  <span><Clock size={12} /> {t.estMinutes} Mins</span>
                                                  <span>हिन्दी / EN</span>
                                                </div>
                                              </div>
                                            </div>
                                            <div className="ez-test-row-right">
                                              {rec && <span className="ez-score-tag">Best: {rec.bestAccuracy}%</span>}
                                              <button
                                                type="button"
                                                className="ez-star-btn"
                                                onClick={(e) => toggleFavorite(e, t.id)}
                                                title={isFav ? 'Remove from Saved' : 'Save test'}
                                                aria-label="Save test"
                                              >
                                                <Star size={15} fill={isFav ? '#f59e0b' : 'none'} color={isFav ? '#f59e0b' : 'currentColor'} />
                                              </button>
                                              <button
                                                type="button"
                                                className={`ez-btn ez-btn-sm ${rec ? 'ez-btn-outline' : 'ez-btn-primary'}`}
                                                onClick={(e) => { e.stopPropagation(); openTest(t); }}
                                              >
                                                <Play size={13} /> {rec ? 'Retake' : 'Start Test'}
                                              </button>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </section>
              </>
            )}

            <YouTubeAndPdfPromoSection />
            <AffiliateBooksSection />
          </div>
        )}
      </main>

      {/* FLOATING LIVE ASPIRANT CHAT LAUNCHER (Accessible on every page & inside active tests!) */}
      {route.view !== 'chat' && (
        <>
          <button
            type="button"
            className="ez-chat-fab no-print"
            onClick={() => setChatDrawerOpen(true)}
            title="Open Free Live Aspirant Study Chat"
          >
            <MessageCircle size={19} />
            <span>Live Chat</span>
            <span className="ez-fab-count">
              <span className="ez-pulse-dot" /> {onlineChatCount}
            </span>
          </button>

          <LiveAspirantChat
            mode="drawer"
            isOpen={chatDrawerOpen}
            onClose={() => setChatDrawerOpen(false)}
            pendingQuestionShare={pendingQuestionShare}
            onClearPendingShare={() => setPendingQuestionShare(null)}
            onOnlineCountChange={setOnlineChatCount}
          />
        </>
      )}

      {/* MOBILE STICKY BOTTOM TAB BAR (Single-Row 5-Tab Native Navigation on Phones) */}
      <nav className="ez-mobile-tabbar no-print" aria-label="Mobile Navigation">
        <button type="button" className={route.view === 'home' ? 'active' : ''} onClick={openHome}>
          <BookOpen size={18} />
          <span>Tests</span>
        </button>
        <button type="button" className={route.view === 'pyq' ? 'active' : ''} onClick={() => openPyqExplorer('all')}>
          <GraduationCap size={18} />
          <span>PYQs</span>
        </button>
        <button type="button" className={route.view === 'learn' ? 'active' : ''} onClick={() => openLearnHub('')}>
          <Compass size={18} />
          <span>Learn</span>
        </button>
        <button type="button" className={route.view === 'games' ? 'active' : ''} onClick={openGamesArcade}>
          <Gamepad2 size={18} />
          <span>Games</span>
        </button>
        <button type="button" className={route.view === 'live' ? 'active' : ''} onClick={openLiveGroup}>
          <Users size={18} />
          <span>Live 15s</span>
        </button>
        <button
          type="button"
          className={route.view === 'chat' ? 'active' : ''}
          onClick={() => { window.location.hash = '#chat'; }}
        >
          <span className="ez-mob-chat-icon">
            <MessageCircle size={18} />
            <span className="ez-mob-online-dot" />
          </span>
          <span>Chat</span>
        </button>
      </nav>

      {authModalOpen && (
        <EmailAuthModal
          user={currentUser}
          overallPerf={overallPerf}
          onClose={() => setAuthModalOpen(false)}
          onAuthChanged={reloadUserScopedData}
        />
      )}

      {/* CLEAN PROFESSIONAL FOOTER (Crawlable Static Links for Google SEO & AdSense Approval) */}
      <footer className="ez-footer no-print">
        <div className="ez-footer-inner">
          <div>
            <strong>{SITE_CONFIG.name}</strong>
            <p className="ez-muted-copy">
              Free chapter-wise Hindi &amp; English CBT mock tests, 6 interactive games &amp; 15s live multiplayer battles for BPSC, Bihar Daroga, BSSC, SSC &amp; Railway aspirants.
            </p>
          </div>
          <div className="ez-footer-links">
            <a href="./bpsc-syllabus-guide.html">BPSC Syllabus Guide</a>
            <a href="./about.html">About Us</a>
            <a href="./privacy-policy.html">Privacy Policy</a>
            <a href="./terms.html">Terms &amp; Disclaimer</a>
            <a href="./contact.html">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
