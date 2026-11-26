import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Flame,
  GraduationCap,
  Layers,
  Loader2,
  Moon,
  Play,
  Search,
  Shuffle,
  Sparkles,
  Star,
  Sun,
  Trophy,
  X,
  Youtube,
  Zap,
} from 'lucide-react';
import { SITE_CONFIG } from './config/siteConfig';
import { getTodayKey, initExternalAnalytics, trackSiteVisit, trackToolOpen } from './utils/analytics';
import { buildDailyChallengeSet, loadManifest, loadQuestionSet } from './utils/mcqLoader';
import {
  getDisplayStreak,
  loadFavorites,
  loadProgress,
  loadRecentSets,
  recordTestCompletion,
  saveFavorites,
  saveRecentSets,
} from './utils/storage';
import MockTestEngine from './components/MockTestEngine';
import {
  AdSlotBanner,
  AffiliateBooksSection,
  LegalPage,
  TrafficAnalyticsPage,
  YouTubeAndPdfPromoSection,
} from './components/MonetizationAndPages';

const CATEGORY_TABS = [
  { id: 'all', label: 'All 141 Sets', shortLabel: 'All Sets' },
  { id: 'current-affairs', label: '2026 Current Affairs', shortLabel: '2026 CA' },
  { id: 'lucent', label: 'Lucent GK/GS (11 Topics)', shortLabel: 'Lucent GK' },
  { id: 'chapters', label: 'BPSC GK/GS Chapters', shortLabel: 'BPSC Chapters' },
];

function parseHashRoute() {
  const hash = window.location.hash || '';
  if (hash.startsWith('#test/')) {
    return { view: 'test', id: decodeURIComponent(hash.slice('#test/'.length)) };
  }
  if (hash === '#daily') {
    return { view: 'daily', id: 'daily-20-challenge' };
  }
  if (hash.startsWith('#page/')) {
    return { view: 'page', id: hash.slice('#page/'.length) };
  }
  return { view: 'home', id: '' };
}

function getCategoryIcon(category) {
  if (category === 'current-affairs') return Calendar;
  if (category === 'lucent') return BookOpen;
  return Layers;
}

export default function App() {
  const [route, setRoute] = useState(parseHashRoute);
  const [theme, setTheme] = useState(() => localStorage.getItem('bez_theme') || 'light');

  // Manifest & Active Dataset
  const [manifest, setManifest] = useState(null);
  const [manifestError, setManifestError] = useState('');
  const [activeDataset, setActiveDataset] = useState(null);
  const [loadingSet, setLoadingSet] = useState(false);
  const [loadError, setLoadError] = useState('');

  // Library Explorer Filters
  const [category, setCategory] = useState('all');
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('order');

  // Local Progress, Favorites, Recent & Visits
  const [progress, setProgress] = useState(loadProgress);
  const [favorites, setFavorites] = useState(loadFavorites);
  const [recentIds, setRecentIds] = useState(loadRecentSets);
  const [visitStats, setVisitStats] = useState({ totalVisits: 0, todayVisits: 0, online: false });

  useEffect(() => {
    initExternalAnalytics();
    trackSiteVisit()
      .then((res) => setVisitStats(res))
      .catch(() => {});
    loadManifest()
      .then((data) => setManifest(data))
      .catch((err) => setManifestError(err.message || 'Could not load MCQ library manifest.'));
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

  // Load dataset whenever route points to #test/<id> or #daily
  useEffect(() => {
    if (!manifest) return;
    if (route.view === 'test' && route.id) {
      const setMeta = manifest.sets.find((s) => s.id === route.id);
      if (!setMeta) {
        setLoadError('Requested MCQ set was not found.');
        return;
      }
      if (activeDataset?.meta?.id === setMeta.id && !activeDataset?.isDailyChallenge) return;
      setLoadingSet(true);
      setLoadError('');
      loadQuestionSet(setMeta)
        .then((data) => setActiveDataset(data))
        .catch((err) => setLoadError(err.message || 'Failed to load MCQ set'))
        .finally(() => setLoadingSet(false));
    } else if (route.view === 'daily') {
      if (activeDataset?.isDailyChallenge) return;
      setLoadingSet(true);
      setLoadError('');
      buildDailyChallengeSet(manifest, { useDailySeed: true, count: 20 })
        .then((data) => setActiveDataset(data))
        .catch((err) => setLoadError(err.message || 'Failed to build Daily Challenge'))
        .finally(() => setLoadingSet(false));
    }
  }, [route.view, route.id, manifest]);

  useEffect(() => {
    if ((route.view === 'test' || route.view === 'daily') && activeDataset) {
      document.title = `${activeDataset.title} | ${SITE_CONFIG.name}`;
    } else {
      document.title = `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`;
    }
  }, [route.view, activeDataset]);

  const openHome = (nextCat = null) => {
    if (nextCat) {
      setCategory(nextCat);
      setSelectedTopic('all');
    }
    setActiveDataset(null);
    setLoadError('');
    window.location.hash = '';
    setRoute({ view: 'home', id: '' });
  };

  const openPage = (pageId) => {
    window.location.hash = `#page/${pageId}`;
  };

  const openSet = (setMeta) => {
    if (!setMeta) return;
    trackToolOpen(setMeta.id, setMeta.title);
    setRecentIds((prev) => {
      const next = [setMeta.id, ...prev.filter((x) => x !== setMeta.id)].slice(0, 6);
      saveRecentSets(next);
      return next;
    });
    window.location.hash = `#test/${encodeURIComponent(setMeta.id)}`;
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

  const toggleFavorite = (e, setId) => {
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(setId) ? prev.filter((x) => x !== setId) : [...prev, setId];
      saveFavorites(next);
      return next;
    });
  };

  const handleTestComplete = (stats) => {
    const updated = recordTestCompletion(stats);
    setProgress(updated);
  };

  // Dynamic Topic list for current category
  const availableTopics = useMemo(() => {
    if (!manifest?.sets) return [];
    const setsInScope =
      category === 'all'
        ? manifest.sets
        : category === 'favorites'
          ? manifest.sets.filter((s) => favorites.includes(s.id))
          : manifest.sets.filter((s) => s.category === category);

    const map = new Map();
    for (const s of setsInScope) {
      const label = s.topic || s.subject;
      if (!label) continue;
      const prev = map.get(label) || { label, sets: 0, questions: 0 };
      prev.sets += 1;
      prev.questions += s.questionCount;
      map.set(label, prev);
    }
    return [...map.values()];
  }, [manifest, category, favorites]);

  const filteredSets = useMemo(() => {
    if (!manifest?.sets) return [];
    const q = search.trim().toLowerCase();

    const list = manifest.sets.filter((s) => {
      if (category === 'favorites') {
        if (!favorites.includes(s.id)) return false;
      } else if (category !== 'all' && s.category !== category) {
        return false;
      }
      if (selectedTopic !== 'all') {
        const label = s.topic || s.subject;
        if (label !== selectedTopic) return false;
      }
      if (q) {
        const hay = `${s.title} ${s.subject} ${s.topic} ${s.categoryLabel} ${s.month || ''} ${s.searchHint || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'questions') return b.questionCount - a.questionCount || a.order - b.order;
      if (sortBy === 'az') return a.title.localeCompare(b.title, 'hi');
      if (sortBy === 'completed') {
        const recA = progress.completedSets[a.id];
        const recB = progress.completedSets[b.id];
        const scoreA = recA ? 1000 + (recA.bestPercent || 0) : 0;
        const scoreB = recB ? 1000 + (recB.bestPercent || 0) : 0;
        return scoreB - scoreA || a.order - b.order;
      }
      return a.order - b.order;
    });
  }, [manifest, category, selectedTopic, search, sortBy, favorites, progress.completedSets]);

  const completedCount = Object.keys(progress.completedSets || {}).length;
  const totalSetsCount = manifest?.totalSets || 141;
  const totalQuestionsCount = manifest?.totalQuestions || 5250;
  const completionPct = totalSetsCount > 0 ? Math.round((completedCount / totalSetsCount) * 100) : 0;
  const displayStreak = getDisplayStreak(progress);
  const overallAccuracy =
    progress.totals.questionsAttempted > 0
      ? Math.round((progress.totals.questionsCorrect / progress.totals.questionsAttempted) * 100)
      : 0;
  const todayDailyRecord = progress.dailyChallenges?.[getTodayKey()] || null;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* STICKY GLASS NAVBAR */}
      <header className="st-navbar">
        <div className="st-nav-inner">
          <button type="button" className="st-brand" onClick={() => openHome('all')}>
            <span className="st-brand-mark">
              <GraduationCap size={21} />
            </span>
            <span>
              <span className="st-brand-name">{SITE_CONFIG.name}</span>
              <span className="st-brand-tag">{totalQuestionsCount.toLocaleString()}+ Verified Hindi MCQs</span>
            </span>
          </button>

          <nav className="st-nav-links" aria-label="Exam Categories">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`st-nav-pill${route.view === 'home' && category === tab.id ? ' active' : ''}`}
                onClick={() => openHome(tab.id)}
              >
                {tab.shortLabel}
              </button>
            ))}
          </nav>

          <div className="st-nav-actions">
            <span className="st-streak-pill" title="Your daily study streak">
              <Flame size={14} />
              {displayStreak}d Streak
            </span>

            <button
              type="button"
              className="st-btn st-btn-outline st-btn-sm"
              onClick={() => openPage('analytics')}
              title="View live online website visits & popular sets"
            >
              <BarChart3 size={15} color="#2563eb" />
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                {visitStats.totalVisits > 0 ? `${visitStats.totalVisits.toLocaleString()} Visits` : 'Visits'}
              </span>
            </button>

            <button
              type="button"
              className="st-btn st-btn-outline st-btn-sm"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title="Switch Light / Dark theme"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      <main className="st-container" style={{ flex: 1, width: '100%' }}>
        {route.view === 'page' && route.id === 'analytics' ? (
          <TrafficAnalyticsPage
            manifest={manifest}
            onBack={() => openHome()}
            onOpenSet={openSet}
            onStartDaily={() => launchDailyChallenge(true)}
          />
        ) : route.view === 'page' ? (
          <LegalPage page={route.id} onBack={() => openHome()} />
        ) : route.view === 'test' || route.view === 'daily' ? (
          /* ===================== MOCK TEST WORKSPACE ===================== */
          loadingSet ? (
            <div className="st-card" style={{ textAlign: 'center', padding: 48 }}>
              <Loader2 size={32} color="#2563eb" style={{ animation: 'spin 1s linear infinite' }} />
              <p style={{ marginTop: 12, fontWeight: 600 }}>Loading verified Hindi MCQs…</p>
            </div>
          ) : loadError ? (
            <div className="st-card" style={{ maxWidth: 680, margin: '0 auto', textAlign: 'center', display: 'grid', gap: 14 }}>
              <div className="st-alert error">{loadError}</div>
              <div>
                <button type="button" className="st-btn st-btn-outline" onClick={() => openHome()}>
                  ← Return to Library
                </button>
              </div>
            </div>
          ) : activeDataset ? (
            <MockTestEngine
              dataset={activeDataset}
              previousRecord={progress.completedSets?.[activeDataset?.meta?.id]}
              onBack={() => openHome()}
              onComplete={handleTestComplete}
              onNewRandomChallenge={() => launchDailyChallenge(false)}
            />
          ) : null
        ) : (
          /* ===================== HOME LIBRARY EXPLORER ===================== */
          <div>
            {/* HERO */}
            <section className="st-hero">
              <span className="st-hero-eyebrow">
                <Sparkles size={14} />
                BPSC 71st/72nd · Bihar SI · SSC CGL/CHSL · 100% Free Hindi Mock Portal
              </span>
              <h1>
                Master <span className="st-hero-grad">{totalQuestionsCount.toLocaleString()}+ Verified Hindi MCQs</span>
                <br />
                with Real Exam Timer &amp; Explanations
              </h1>
              <p>
                Practice all <strong>11 Months of 2026 Current Affairs</strong> (2,200Q),{' '}
                <strong>100 Lucent GK/GS Sets</strong> (2,000Q), and{' '}
                <strong>30 BPSC GK/GS &amp; Bihar Special Chapters</strong> (1,050Q) — with instant Practice reveal,
                BPSC <code>-0.33</code> negative marking, and printable revision sheets.
              </p>

              <div className="st-hero-search">
                <Search size={19} className="search-ico" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search 141 sets… e.g. January 2026, Bihar, Polity, Modern History, Biology, संविधान, बिहार"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    style={{
                      position: 'absolute',
                      right: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      border: 'none',
                      background: 'transparent',
                      color: 'var(--muted)',
                    }}
                    aria-label="Clear search"
                  >
                    <X size={17} />
                  </button>
                )}
              </div>

              <div className="st-hero-cta-row">
                <button
                  type="button"
                  className="st-btn st-btn-primary"
                  disabled={!manifest}
                  onClick={() => launchDailyChallenge(true)}
                >
                  <Zap size={16} /> Daily 20-MCQ Challenge
                </button>
                <button
                  type="button"
                  className="st-btn st-btn-emerald"
                  disabled={!manifest}
                  onClick={() => launchDailyChallenge(false)}
                >
                  <Shuffle size={15} /> Random 20-MCQ Mix
                </button>
                <a
                  href={SITE_CONFIG.youtube.url}
                  target="_blank"
                  rel="noreferrer"
                  className="st-btn st-btn-youtube"
                >
                  <Youtube size={16} /> Watch on YouTube
                </a>
              </div>

              <div className="st-hero-stats">
                <span>
                  <CheckCircle2 size={15} color="#10b981" /> {totalSetsCount} Structured Sets
                </span>
                <span>
                  <Award size={15} color="#2563eb" /> Hindi Explanations Included
                </span>
                <span>
                  <Trophy size={15} color="#f59e0b" /> BPSC -0.33 Negative Marking Mode
                </span>
              </div>
            </section>

            {/* DAILY CHALLENGE + LOCAL PROGRESS / STREAK TRACKER */}
            <section className="bez-dashboard-strip" aria-label="Daily Challenge and Student Progress">
              <div className="bez-daily-card">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <span className="st-tool-badge">
                    <Zap size={13} /> Daily 20-MCQ Booster ({getTodayKey()})
                  </span>
                  {todayDailyRecord ? (
                    <span className="st-tool-badge done">
                      ✓ Done Today · Best {todayDailyRecord.bestPercent}%
                    </span>
                  ) : (
                    <span className="st-tool-badge" style={{ color: '#d97706' }}>
                      ● Ready to Play
                    </span>
                  )}
                </div>
                <div>
                  <h2 style={{ margin: '0 0 6px', fontSize: '1.22rem' }}>
                    Today&apos;s Mixed BPSC &amp; SSC 20-Question Challenge
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-soft)', lineHeight: 1.55 }}>
                    Hand-picked blend of <strong>2026 Current Affairs (7Q)</strong> + <strong>Lucent GK/GS (7Q)</strong> +{' '}
                    <strong>BPSC Chapters (6Q)</strong>. Takes 8 minutes to keep your study streak alive!
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="st-btn st-btn-primary st-btn-sm"
                    disabled={!manifest}
                    onClick={() => launchDailyChallenge(true)}
                  >
                    <Play size={14} /> {todayDailyRecord ? 'Replay Today’s Challenge' : 'Start Daily 20-MCQ'}
                  </button>
                  <button
                    type="button"
                    className="st-btn st-btn-outline st-btn-sm"
                    disabled={!manifest}
                    onClick={() => launchDailyChallenge(false)}
                  >
                    <Shuffle size={14} /> Fresh Random 20
                  </button>
                </div>
              </div>

              <div className="st-card" style={{ padding: 20, display: 'grid', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Trophy size={18} color="#f59e0b" /> Your Preparation Progress
                  </strong>
                  <span className="st-mono">{completionPct}% Done</span>
                </div>
                <div className="bez-progress-bar">
                  <div className="bez-progress-fill" style={{ width: `${completionPct}%` }} />
                </div>
                <div className="st-grid-3" style={{ gap: 9 }}>
                  <div className="st-stat-kpi" style={{ padding: '10px 12px' }}>
                    <span>Streak</span>
                    <strong style={{ fontSize: '1.15rem', color: '#f59e0b' }}>🔥 {displayStreak}d</strong>
                  </div>
                  <div className="st-stat-kpi" style={{ padding: '10px 12px' }}>
                    <span>Sets Done</span>
                    <strong style={{ fontSize: '1.15rem' }}>
                      {completedCount}/{totalSetsCount}
                    </strong>
                  </div>
                  <div className="st-stat-kpi" style={{ padding: '10px 12px' }}>
                    <span>Accuracy</span>
                    <strong style={{ fontSize: '1.15rem', color: '#10b981' }}>{overallAccuracy}%</strong>
                  </div>
                </div>
              </div>
            </section>

            {/* RECENTLY PRACTICED STRIP */}
            {recentIds.length > 0 && manifest && !search && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--muted)' }}>Jump Back In:</span>
                {recentIds.map((rid) => {
                  const found = manifest.sets.find((s) => s.id === rid);
                  if (!found) return null;
                  return (
                    <button
                      key={rid}
                      type="button"
                      className="st-pill hindi-text"
                      style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                      onClick={() => openSet(found)}
                    >
                      {found.title.length > 42 ? `${found.title.slice(0, 42)}…` : found.title}
                    </button>
                  );
                })}
              </div>
            )}

            {/* CATEGORY TABS & SORT */}
            <div className="st-cat-bar">
              <div className="st-cat-pills">
                {CATEGORY_TABS.map((tab) => {
                  const count =
                    tab.id === 'all'
                      ? manifest?.totalSets || 141
                      : manifest?.categories?.[tab.id]?.sets || 0;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      className={`st-pill${category === tab.id ? ' active' : ''}`}
                      onClick={() => {
                        setCategory(tab.id);
                        setSelectedTopic('all');
                      }}
                    >
                      {tab.label}
                      <span className="st-pill-badge">{count}</span>
                    </button>
                  );
                })}
                {favorites.length > 0 && (
                  <button
                    type="button"
                    className={`st-pill${category === 'favorites' ? ' active' : ''}`}
                    onClick={() => {
                      setCategory('favorites');
                      setSelectedTopic('all');
                    }}
                  >
                    <Star size={13} /> Pinned
                    <span className="st-pill-badge">{favorites.length}</span>
                  </button>
                )}
              </div>

              <label className="st-field" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <span>Sort:</span>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ width: 'auto', padding: '7px 12px' }}>
                  <option value="order">Set Order</option>
                  <option value="questions">Questions (High → Low)</option>
                  <option value="az">Title (A → Z)</option>
                  <option value="completed">Completed &amp; Best Score</option>
                </select>
              </label>
            </div>

            {/* DYNAMIC SUBJECT / TOPIC FILTER CHIPS */}
            {availableTopics.length > 1 && (
              <div className="bez-topic-bar" aria-label="Filter by subject or topic">
                <button
                  type="button"
                  className={`bez-topic-chip${selectedTopic === 'all' ? ' active' : ''}`}
                  onClick={() => setSelectedTopic('all')}
                >
                  All Topics ({availableTopics.length})
                </button>
                {availableTopics.map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    className={`bez-topic-chip${selectedTopic === t.label ? ' active' : ''}`}
                    onClick={() => setSelectedTopic(t.label)}
                  >
                    {t.label} ({t.sets})
                  </button>
                ))}
              </div>
            )}

            {/* MANIFEST LOAD STATE OR SETS GRID */}
            {manifestError ? (
              <div className="st-alert error">{manifestError}</div>
            ) : !manifest ? (
              <div className="st-card" style={{ textAlign: 'center', padding: 40 }}>
                Loading 141 MCQ Sets (5,250+ Hindi Questions)…
              </div>
            ) : (
              <>
                <div style={{ marginBottom: 12, fontSize: '0.84rem', color: 'var(--muted)', fontWeight: 600 }}>
                  Showing <strong>{filteredSets.length}</strong> sets (
                  <strong>{filteredSets.reduce((acc, s) => acc + s.questionCount, 0).toLocaleString()}</strong> verified MCQs)
                </div>

                <div className="st-tools-grid">
                  {filteredSets.map((setItem) => {
                    const IconComp = getCategoryIcon(setItem.category);
                    const isFav = favorites.includes(setItem.id);
                    const rec = progress.completedSets?.[setItem.id];

                    return (
                      <div
                        key={setItem.id}
                        className="st-tool-card"
                        role="button"
                        tabIndex={0}
                        onClick={() => openSet(setItem)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') openSet(setItem);
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                          <span
                            className="st-tool-icon-wrap"
                            style={{ background: setItem.accent, '--tool-accent': `${setItem.accent}66` }}
                          >
                            <IconComp size={20} />
                          </span>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                            <span className="st-tool-badge">{setItem.badge}</span>
                            {rec && (
                              <span className="st-tool-badge done">
                                ✓ Best {rec.bestPercent}%
                              </span>
                            )}
                          </div>
                        </div>

                        <h3>{setItem.title}</h3>

                        <div className="st-tool-meta">
                          <span>{setItem.subject}</span>
                          <span>·</span>
                          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--primary)' }}>
                            {setItem.questionCount} MCQs
                          </span>
                          {rec && (
                            <>
                              <span>·</span>
                              <span>{rec.attempts}x played</span>
                            </>
                          )}
                        </div>

                        <div className="st-tool-foot">
                          <span>Start Mock Test →</span>
                          <button
                            type="button"
                            onClick={(e) => toggleFavorite(e, setItem.id)}
                            style={{
                              border: 'none',
                              background: 'transparent',
                              padding: 4,
                              color: isFav ? '#f59e0b' : 'var(--muted)',
                            }}
                            title={isFav ? 'Remove bookmark' : 'Bookmark set'}
                            aria-label="Bookmark set"
                          >
                            <Star size={16} fill={isFav ? '#f59e0b' : 'none'} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {filteredSets.length === 0 && (
                  <div className="st-card" style={{ textAlign: 'center', marginTop: 18 }}>
                    <p style={{ margin: '0 0 12px' }}>No MCQ sets matched &ldquo;{search}&rdquo;.</p>
                    <button
                      type="button"
                      className="st-btn st-btn-outline st-btn-sm"
                      onClick={() => {
                        setSearch('');
                        setCategory('all');
                        setSelectedTopic('all');
                      }}
                    >
                      Reset Filters &amp; Show All {manifest.totalSets} Sets
                    </button>
                  </div>
                )}
              </>
            )}

            <AdSlotBanner slotLabel="Homepage Study Leaderboard Banner" />
            <YouTubeAndPdfPromoSection />
            <AffiliateBooksSection />
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="st-footer">
        <div className="st-footer-inner">
          <div>
            <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}>{SITE_CONFIG.name}</strong>
            <p style={{ margin: '6px 0 0', fontSize: '0.84rem', color: 'var(--muted)', maxWidth: 460 }}>
              Free Hindi MCQ Mock Test Portal for BPSC 71st/72nd, Bihar SI, SSC CGL/CHSL &amp; Railway exams. 100% browser-based,
              lazy-loaded &amp; zero server cost.
            </p>
          </div>
          <div className="st-footer-links">
            <a href={SITE_CONFIG.youtube.url} target="_blank" rel="noreferrer" style={{ color: '#dc2626', fontWeight: 700 }}>
              YouTube ({SITE_CONFIG.youtube.handle})
            </a>
            <button type="button" onClick={() => openPage('analytics')}>
              Live Visits ({visitStats.totalVisits.toLocaleString()})
            </button>
            <button type="button" onClick={() => openPage('about')}>About</button>
            <button type="button" onClick={() => openPage('privacy')}>Privacy Policy</button>
            <button type="button" onClick={() => openPage('terms')}>Terms</button>
            <button type="button" onClick={() => openPage('contact')}>Contact</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
