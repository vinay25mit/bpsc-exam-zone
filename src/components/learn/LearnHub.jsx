import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Compass,
  Crown,
  Filter,
  Flame,
  Gamepad2,
  GitFork,
  Languages,
  Lightbulb,
  Map as MapIcon,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  ALL_ARTICLES,
  CONSTITUTION_PARTS,
  MOST_ASKED_ARTICLES,
  MOST_SEARCHED_NOS,
} from '../../data/constitutionArticles';
import { DYNASTY_TREES } from '../../data/dynastyTrees';
import { EMPIRES_DATA } from '../../data/empireMapData';
import {
  getArenaRank,
  loadArenaProgress,
  loadKnownArticles,
  loadLearnPrefs,
  recordArenaResult,
  saveLearnPrefs,
  setKnownArticle,
  toggleKnownArticle,
} from '../../utils/learnStorage';
import ConstitutionDirectory from './ConstitutionDirectory';
import ArticleArena from './ArticleArena';
import DynastyFamilyTrees from './DynastyFamilyTrees';
import EmpireMapExplorer from './EmpireMapExplorer';

function collectRulersForSearch(node, dyn, out = []) {
  out.push({ node, dynasty: dyn });
  (node.children || []).forEach((ch) => collectRulersForSearch(ch, dyn, out));
  return out;
}

export default function LearnHub({
  routeId = '',
  onNavigateLearn,
  onBackHome,
}) {
  const parsed = useMemo(() => {
    const clean = String(routeId || '').replace(/^\/+/, '');
    if (!clean) return { tab: 'overview', param: '' };
    const [tabRaw, ...rest] = clean.split('/');
    const param = rest.join('/');
    if (tabRaw === 'articles') return { tab: 'articles', param };
    if (tabRaw === 'arena' || tabRaw === 'game') return { tab: 'arena', param };
    if (tabRaw === 'trees') return { tab: 'trees', param };
    if (tabRaw === 'map') return { tab: 'map', param };
    return { tab: 'overview', param: '' };
  }, [routeId]);

  const [prefs, setPrefs] = useState(() => loadLearnPrefs());
  const [knownSet, setKnownSet] = useState(() => loadKnownArticles());
  const [arenaProgress, setArenaProgress] = useState(() => loadArenaProgress());
  const [showMoreHot, setShowMoreHot] = useState(false);

  // Unified Overview Search & Quick Filter State
  const [globalQuery, setGlobalQuery] = useState('');
  const [globalScope, setGlobalScope] = useState('all'); // 'all' | 'articles' | 'trees' | 'map'
  const [hotFilter, setHotFilter] = useState('all'); // 'all' | 'fr' | 'exec' | 'local' | 'emerg'

  const lang = prefs.lang === 'hi' ? 'hi' : 'en';
  const isHi = lang === 'hi';

  const toggleLanguage = () => {
    setPrefs(saveLearnPrefs({ lang: lang === 'en' ? 'hi' : 'en' }));
  };

  const handleToggleKnown = (no) => setKnownSet(toggleKnownArticle(no));
  const handleMarkKnown = (no, val = true) => setKnownSet(setKnownArticle(no, val));
  const handleSaveArenaStars = (modeId, stars) => setArenaProgress(recordArenaResult(modeId, stars));

  const goTab = (tab, param = '') => {
    if (onNavigateLearn) onNavigateLearn(param ? `${tab}/${param}` : tab);
    else window.location.hash = tab === 'overview' ? '#learn' : `#learn/${tab}${param ? `/${param}` : ''}`;
  };

  const knownCount = useMemo(() => ALL_ARTICLES.filter((a) => knownSet.has(a.no)).length, [knownSet]);
  const masteryPct = ALL_ARTICLES.length > 0 ? Math.round((knownCount / ALL_ARTICLES.length) * 100) : 0;
  const totalArenaStars = Object.values(arenaProgress.stars || {}).reduce((s, n) => s + (Number(n) || 0), 0);
  const arenaRank = getArenaRank(totalArenaStars);

  const trickOfDayArticle = useMemo(() => {
    const pool = MOST_ASKED_ARTICLES.length ? MOST_ASKED_ARTICLES : ALL_ARTICLES;
    return pool[Math.floor(Date.now() / 86_400_000) % pool.length] || ALL_ARTICLES[0];
  }, []);

  // Build unified cross-module global search index
  const allTreeRulers = useMemo(
    () => DYNASTY_TREES.flatMap((d) => collectRulersForSearch(d.root, d, [])),
    [],
  );

  const unifiedResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return { total: 0, articles: [], rulers: [], empires: [] };

    const articles = globalScope === 'all' || globalScope === 'articles'
      ? ALL_ARTICLES.filter((a) => `${a.no} ${a.title} ${a.titleHi} ${a.summary} ${a.trick}`.toLowerCase().includes(q)).slice(0, 6)
      : [];
    const rulers = globalScope === 'all' || globalScope === 'trees'
      ? allTreeRulers.filter((r) => `${r.node.name} ${r.node.nameHi || ''} ${r.node.note || ''} ${r.dynasty.title}`.toLowerCase().includes(q)).slice(0, 5)
      : [];
    const empires = globalScope === 'all' || globalScope === 'map'
      ? EMPIRES_DATA.filter((e) => `${e.name} ${e.nameHi} ${e.capital.name} ${e.summary} ${e.rulers.map((u) => u.name).join(' ')}`.toLowerCase().includes(q)).slice(0, 5)
      : [];

    return {
      total: articles.length + rulers.length + empires.length,
      articles,
      rulers,
      empires,
    };
  }, [globalQuery, globalScope, allTreeRulers]);

  const filteredHotArticles = useMemo(() => {
    const base = MOST_ASKED_ARTICLES.filter((a) => {
      if (hotFilter === 'all') return true;
      if (hotFilter === 'fr') return a.partId === 'part-3' || a.partId === 'part-4' || a.partId === 'part-4a';
      if (hotFilter === 'exec') return a.partId === 'part-5' || a.partId === 'part-6';
      if (hotFilter === 'local') return a.partId === 'part-8' || a.partId === 'part-9' || a.partId === 'part-11';
      if (hotFilter === 'emerg') return ['part-12', 'part-13-14', 'part-15-16', 'part-17', 'part-18', 'part-20-22'].includes(a.partId);
      return true;
    });
    return showMoreHot ? base : base.slice(0, 12);
  }, [hotFilter, showMoreHot]);

  const navItems = [
    { id: 'overview', label: 'Overview', labelHi: 'मुख्य पृष्ठ', icon: Compass },
    { id: 'articles', label: 'Articles Directory', labelHi: 'अनुच्छेद निर्देशिका', icon: BookMarked },
    { id: 'arena', label: 'Practice Arena', labelHi: 'अभ्यास अखाड़ा', icon: Gamepad2 },
    { id: 'trees', label: 'Family Trees', labelHi: 'वंश वृक्ष', icon: GitFork },
    { id: 'map', label: 'Empire Map', labelHi: 'साम्राज्य मानचित्र', icon: MapIcon },
  ];

  return (
    <section className="ez-pyq-shell ezl-hub-root">
      {/* Top Bar matching PyqExplorer cleanly */}
      <div className="ez-pyq-topbar">
        <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={onBackHome}>
          <ArrowLeft size={14} /> {isHi ? 'परीक्षा होम' : 'Back to Home'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="ez-aqi-pill info" style={{ fontSize: '0.74rem' }}>
            {knownCount}/{ALL_ARTICLES.length} Art. · {totalArenaStars}/12 ★
          </span>
          <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={toggleLanguage}>
            <Languages size={14} /> {lang === 'hi' ? 'हिन्दी (Switch EN)' : 'English (हिंदी)'}
          </button>
        </div>
      </div>

      {/* Main Segmented Module Switcher matching .ez-pyq-tabs */}
      <nav className="ez-pyq-tabs ezl-main-tabs" aria-label="Learn Modules">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = parsed.tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={active ? 'active' : ''}
              onClick={() => goTab(item.id)}
            >
              <Icon size={15} />
              <span>{isHi ? item.labelHi : item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ACTIVE SUB-VIEW */}
      {parsed.tab === 'articles' && (
        <ConstitutionDirectory
          lang={lang}
          knownSet={knownSet}
          onToggleKnown={handleToggleKnown}
          initialArticleNo={parsed.param || null}
          onClearInitialArticle={() => goTab('articles')}
          onOpenArena={() => goTab('arena')}
        />
      )}

      {parsed.tab === 'arena' && (
        <ArticleArena
          lang={lang}
          arenaProgress={arenaProgress}
          knownSet={knownSet}
          onSaveStars={handleSaveArenaStars}
          onMarkKnown={handleMarkKnown}
        />
      )}

      {parsed.tab === 'trees' && (
        <DynastyFamilyTrees
          lang={lang}
          initialSlug={parsed.param || null}
          onSelectSlug={(slug) => goTab('trees', slug)}
        />
      )}

      {parsed.tab === 'map' && <EmpireMapExplorer lang={lang} />}

      {parsed.tab === 'overview' && (
        <div className="ezl-section-stack">
          {/* Native Portal Hero (.ez-hero) + Unified Search & Filters */}
          <section className="ez-hero ezl-overview-hero">
            <div className="ezl-hero-main">
              <span className="ez-hero-pill">
                <ShieldCheck size={14} /> {isHi ? 'BPSC · UPSC · राज्य PCS स्मार्ट विजुअल लर्निंग' : 'BPSC · UPSC · Structured Visual Revision Hub'}
              </span>
              <h1>
                {isHi
                  ? <>एक बार समझें, <span className="ez-grad">परीक्षा में सटीक याद रहे</span></>
                  : <>Master <span className="ez-grad">Articles, Dynasties &amp; Empires</span> Visually</>}
              </h1>
              <p className="ez-muted-copy" style={{ margin: '0 0 14px', fontSize: '0.92rem' }}>
                {isHi
                  ? 'संपूर्ण संविधान (16 भाग), मेमोरी ट्रिक्स, 4 अभ्यास गेम्स, 6 राजवंश चार्ट और 400 ई.पू.–1857 मानचित्र एक साथ खोजें व पढ़ें।'
                  : 'Explore the entire Constitution across 16 Stations with memory tricks, drill 4 non-repeating Arena modes, trace 6 Dynasty charts, and scrub 17 empires from 400 BCE to 1857 CE.'}
              </p>

              {/* Unified Search & Scope Bar right on Overview */}
              <div className="ezl-unified-searchbar">
                <div className="ez-search-box">
                  <Search size={15} />
                  <input
                    value={globalQuery}
                    onChange={(e) => setGlobalQuery(e.target.value)}
                    placeholder={isHi ? 'अनुच्छेद (21A, 356), राजा (अशोक, शेरशाह), या साम्राज्य खोजें…' : 'Search anything: Art. 21A, Panchayat, Sher Shah, Nalanda, Chola…'}
                  />
                  {globalQuery && (
                    <button type="button" className="ez-icon-btn" style={{ width: 26, height: 26 }} onClick={() => setGlobalQuery('')} aria-label="Clear">
                      <X size={13} />
                    </button>
                  )}
                </div>
                <select
                  className="ez-pyq-select"
                  value={globalScope}
                  onChange={(e) => setGlobalScope(e.target.value)}
                  aria-label="Global search scope"
                >
                  <option value="all">{isHi ? 'सभी अनुभाग' : 'All Modules'}</option>
                  <option value="articles">{isHi ? 'केवल अनुच्छेद' : 'Articles Only'}</option>
                  <option value="trees">{isHi ? 'केवल वंश/शासक' : 'Dynasty Rulers'}</option>
                  <option value="map">{isHi ? 'केवल साम्राज्य' : 'Map Empires'}</option>
                </select>
              </div>

              {/* Quick Searched Jump Strip */}
              <div className="ezl-quick-chips">
                <span>{isHi ? 'त्वरित खोज:' : 'Quick Jump:'}</span>
                {MOST_SEARCHED_NOS.slice(0, 9).map((no) => (
                  <button key={no} type="button" className="ezl-jump-chip" onClick={() => goTab('articles', no)}>
                    Art. {no}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Stats Column using native ez-hero-stats-card layout */}
            <div className="ez-card ezl-overview-stats">
              <div className="ezl-stat-head">
                <strong>{isHi ? 'आपकी तैयारी स्थिति' : 'Study Progress'}</strong>
                <span className="ez-aqi-pill good">{masteryPct}% Mastered</span>
              </div>
              <div className="ezl-track-bar">
                <div className="ezl-track-fill" style={{ width: `${masteryPct}%` }} />
              </div>

              <div className="ezl-kpi-grid-2x2">
                <div className="ez-pyq-stat">
                  <strong>{ALL_ARTICLES.length}</strong>
                  <span>{isHi ? 'अनुच्छेद' : 'Articles'}</span>
                </div>
                <div className="ez-pyq-stat">
                  <strong>{CONSTITUTION_PARTS.length}</strong>
                  <span>{isHi ? 'पड़ाव' : 'Stations'}</span>
                </div>
                <div className="ez-pyq-stat">
                  <strong>{DYNASTY_TREES.length}</strong>
                  <span>{isHi ? 'वंश वृक्ष' : 'Dynasty Trees'}</span>
                </div>
                <div className="ez-pyq-stat">
                  <strong>{EMPIRES_DATA.length}</strong>
                  <span>{isHi ? 'साम्राज्य' : 'Empires'}</span>
                </div>
              </div>

              <div className="ezl-stat-actions">
                <button type="button" className="ez-btn ez-btn-primary ez-btn-sm" onClick={() => goTab('articles')}>
                  <BookOpen size={14} /> {isHi ? 'रोडमैप खोलें' : 'Open Roadmap'}
                </button>
                <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={() => goTab('arena')}>
                  <Gamepad2 size={14} /> {isHi ? `अखाड़ा (${totalArenaStars}/12 ★)` : `Arena (${totalArenaStars}/12 ★)`}
                </button>
              </div>
            </div>
          </section>

          {/* Unified Global Search Results Drawer (when query typed) */}
          {globalQuery.trim() && (
            <section className="ez-card ezl-search-results-box">
              <div className="ezl-sr-head">
                <Filter size={14} />
                <strong>{unifiedResults.total} {isHi ? 'परिणाम मिले' : 'matching entries'}</strong>
                <button type="button" className="ezl-text-reset-btn" onClick={() => setGlobalQuery('')}>
                  <RotateCcw size={12} /> Clear
                </button>
              </div>
              {unifiedResults.total === 0 ? (
                <p className="ez-muted-copy" style={{ margin: '8px 0 0', fontSize: '0.86rem' }}>
                  No matching Article, Dynasty ruler, or Empire found for "{globalQuery}".
                </p>
              ) : (
                <div className="ezl-sr-grid">
                  {unifiedResults.articles.map((a) => (
                    <button key={`ga_${a.no}`} type="button" className="ezl-sr-item" onClick={() => goTab('articles', a.no)}>
                      <div className="ezl-sr-top">
                        <strong>Art. {a.no} · {isHi ? a.titleHi : a.title}</strong>
                        <span className="ez-pyq-exam-tag" style={{ background: `${a.partColor}1c`, color: a.partColor }}>Part {a.partRoman}</span>
                      </div>
                      <small>{isHi ? a.trickHi : a.trick}</small>
                    </button>
                  ))}
                  {unifiedResults.rulers.map((r, i) => (
                    <button key={`gr_${r.dynasty.slug}_${i}`} type="button" className="ezl-sr-item" onClick={() => goTab('trees', r.dynasty.slug)}>
                      <div className="ezl-sr-top">
                        <strong>{isHi && r.node.nameHi ? r.node.nameHi : r.node.name}</strong>
                        <span className="ez-pyq-exam-tag" style={{ background: `${r.dynasty.color}1c`, color: r.dynasty.color }}>
                          {isHi ? r.dynasty.titleHi : r.dynasty.title}
                        </span>
                      </div>
                      <small>{r.node.years || r.dynasty.period} · {(isHi ? (r.node.noteHi || r.node.note) : r.node.note || '').slice(0, 88)}</small>
                    </button>
                  ))}
                  {unifiedResults.empires.map((e) => (
                    <button key={`ge_${e.id}`} type="button" className="ezl-sr-item" onClick={() => goTab('map')}>
                      <div className="ezl-sr-top">
                        <strong>{isHi ? e.nameHi : e.name}</strong>
                        <span className="ez-pyq-exam-tag" style={{ background: `${e.color}1c`, color: e.color }}>Empire Map</span>
                      </div>
                      <small>{e.capital.name} · {e.summary.slice(0, 88)}</small>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Four Interactive Modules Grid using .ez-card with clean left border accent */}
          <div className="ezl-modules-grid">
            <button type="button" className="ez-card ez-pyq-paper-card ezl-module-tile" style={{ '--pyq-accent': '#1d4ed8' }} onClick={() => goTab('articles')}>
              <div className="ez-pyq-card-top">
                <span className="ezl-icon-badge" style={{ background: 'rgba(29,78,216,0.12)', color: '#1d4ed8' }}><BookMarked size={18} /></span>
                <span className="ez-aqi-pill info">{CONSTITUTION_PARTS.length} Stations</span>
              </div>
              <h3 className="ez-pyq-card-title">{isHi ? 'संविधान अनुच्छेद रोडमैप' : 'Constitution Article Directory'}</h3>
              <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.82rem' }}>
                {isHi ? '16 भाग, ग्रुप ट्रिक, तालिका व खोज फ़िल्टर के साथ।' : 'Searchable roadmap + Exam Table across all 16 Parts with memory tricks.'}
              </p>
              <span className="ezl-tile-link">{isHi ? 'रोडमैप खोलें' : 'Explore Directory'} <ArrowRight size={13} /></span>
            </button>

            <button type="button" className="ez-card ez-pyq-paper-card ezl-module-tile" style={{ '--pyq-accent': '#0e7c3a' }} onClick={() => goTab('arena')}>
              <div className="ez-pyq-card-top">
                <span className="ezl-icon-badge" style={{ background: 'rgba(14,124,58,0.12)', color: '#0e7c3a' }}><Gamepad2 size={18} /></span>
                <span className="ez-aqi-pill good"><Star size={11} fill="#f59e0b" color="#d97706" /> {totalArenaStars}/12 · {isHi ? arenaRank.titleHi : arenaRank.title}</span>
              </div>
              <h3 className="ez-pyq-card-title">{isHi ? 'आर्टिकल प्रैक्टिस अखाड़ा' : 'Article Practice Arena'}</h3>
              <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.82rem' }}>
                {isHi ? 'Room Sorter, Road Repair, Picture Decode और Flash Cards।' : '4 non-repeating interactive recall modes with part & high-yield filters.'}
              </p>
              <span className="ezl-tile-link">{isHi ? 'अखाड़ा शुरू करें' : 'Enter Arena'} <ArrowRight size={13} /></span>
            </button>

            <button type="button" className="ez-card ez-pyq-paper-card ezl-module-tile" style={{ '--pyq-accent': '#b45309' }} onClick={() => goTab('trees')}>
              <div className="ez-pyq-card-top">
                <span className="ezl-icon-badge" style={{ background: 'rgba(180,83,9,0.12)', color: '#b45309' }}><GitFork size={18} /></span>
                <span className="ez-aqi-pill warn">{DYNASTY_TREES.length} Dynasties</span>
              </div>
              <h3 className="ez-pyq-card-title">{isHi ? 'राजवंश परिवार वृक्ष चार्ट' : 'Dynasty Family Trees'}</h3>
              <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.82rem' }}>
                {isHi ? 'मौर्य, गुप्त, सल्तनत, मुगल, मराठा व प्राचीन मगध-पाल।' : 'Lineage graphs + ruler search & comparison tables across 6 major dynasties.'}
              </p>
              <span className="ezl-tile-link">{isHi ? 'वंश चार्ट देखें' : 'View Family Trees'} <ArrowRight size={13} /></span>
            </button>

            <button type="button" className="ez-card ez-pyq-paper-card ezl-module-tile" style={{ '--pyq-accent': '#be123c' }} onClick={() => goTab('map')}>
              <div className="ez-pyq-card-top">
                <span className="ezl-icon-badge" style={{ background: 'rgba(190,18,60,0.12)', color: '#be123c' }}><MapIcon size={18} /></span>
                <span className="ez-aqi-pill info">{EMPIRES_DATA.length} Empires</span>
              </div>
              <h3 className="ez-pyq-card-title">{isHi ? 'भारत का ऐतिहासिक मानचित्र' : 'Interactive Empire Map'}</h3>
              <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.82rem' }}>
                {isHi ? '400 ई.पू. से 1857 ई. तक साम्राज्यों और शासकों की लाइव टाइमलाइन।' : 'Scrub 400 BCE–1857 CE across filtered empires, capitals, and conquests.'}
              </p>
              <span className="ezl-tile-link">{isHi ? 'मानचित्र देखें' : 'Open Map Atlas'} <ArrowRight size={13} /></span>
            </button>
          </div>

          {/* Trick of the Day & Proven Study Guide */}
          <div className="ezl-two-col">
            <section className="ez-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', fontWeight: 800, color: 'var(--amber)', textTransform: 'uppercase', marginBottom: 6 }}>
                <Lightbulb size={15} /> {isHi ? 'आज की स्पेशल ट्रिक (Trick of the Day)' : 'Trick of the Day'}
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: '1.05rem' }}>
                Art. {trickOfDayArticle.no}: {isHi ? trickOfDayArticle.titleHi : trickOfDayArticle.title}
              </h3>
              <div className="ezl-reader-trick" style={{ marginBottom: 10 }}>
                <p style={{ margin: 0, fontWeight: 600, fontSize: '0.88rem' }}>{isHi ? trickOfDayArticle.trickHi : trickOfDayArticle.trick}</p>
              </div>
              <p className="ez-muted-copy" style={{ margin: '0 0 12px', fontSize: '0.84rem' }}>
                {isHi ? trickOfDayArticle.summaryHi : trickOfDayArticle.summary}
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => goTab('articles', trickOfDayArticle.no)}>
                  {isHi ? 'अनुच्छेद पढ़ें' : 'Read Article'}
                </button>
                <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={() => goTab('arena')}>
                  {isHi ? 'अखाड़े में हल करें' : 'Test in Arena'}
                </button>
              </div>
            </section>

            <section className="ez-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', fontWeight: 800, color: 'var(--emerald)', textTransform: 'uppercase', marginBottom: 8 }}>
                <Sparkles size={15} /> {isHi ? 'परीक्षा हेतु स्मार्ट अध्ययन क्रम' : 'Recommended 3-Step Workflow'}
              </div>
              <ol className="ezl-workflow-list">
                <li>
                  <span className="ezl-wf-num">1</span>
                  <div>
                    <strong>{isHi ? 'पड़ाव और ग्रुप ट्रिक पढ़ें' : 'Scan one Station & its Group Trick'}</strong>
                    <p>{isHi ? 'अलग-अलग अनुच्छेदों से पहले पूरे समूह की ट्रिक समझें।' : 'Anchor the cluster pattern before memorizing single articles.'}</p>
                  </div>
                </li>
                <li>
                  <span className="ezl-wf-num">2</span>
                  <div>
                    <strong>{isHi ? 'अखाड़े में 10 मिनट अभ्यास करें' : 'Drill with Part-Filtered Arena Games'}</strong>
                    <p>{isHi ? 'Room Sorter और Picture Decode से तुरंत याददाश्त पक्की होती है।' : 'Room Sorter & Picture Decode reinforce exact Article numbers without repetition.'}</p>
                  </div>
                </li>
                <li>
                  <span className="ezl-wf-num">3</span>
                  <div>
                    <strong>{isHi ? 'वंश वृक्ष और साम्राज्य मानचित्र जोड़ें' : 'Pair History via Trees & Atlas Map'}</strong>
                    <p>{isHi ? 'शासकों का क्रम व नक्शे पर क्षेत्र रटने से 3 गुना बेहतर रहते हैं।' : 'Spatial timelines lock Magadha, Gupta, Sultanate, Mughal & Sur chronology.'}</p>
                  </div>
                </li>
              </ol>
            </section>
          </div>

          {/* Filterable High-Yield Articles Shelf */}
          <section className="ez-card">
            <div className="ez-pyq-hero-head" style={{ marginBottom: 12 }}>
              <div>
                <h2 style={{ margin: '0 0 2px', fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Flame size={17} color="#d97706" />{' '}
                  {isHi ? `सर्वाधिक पूछे गए अनुच्छेद (${MOST_ASKED_ARTICLES.length})` : `High-Yield Exam Articles (${MOST_ASKED_ARTICLES.length})`}
                </h2>
                <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.82rem' }}>
                  {isHi ? 'विषय के अनुसार फ़िल्टर करें या किसी भी कार्ड से अनुच्छेद रीडर खोलें।' : 'Filter by Constitution cluster or click any card to open full explanation & memory trick.'}
                </p>
              </div>
              <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => setShowMoreHot((s) => !s)}>
                {showMoreHot ? (isHi ? 'कम दिखाएँ' : 'Show Less') : (isHi ? `सभी ${MOST_ASKED_ARTICLES.length} देखें` : 'Show All High-Yield')}
              </button>
            </div>

            <div className="ez-pyq-exam-strip" style={{ marginBottom: 12 }}>
              {[
                { id: 'all', en: 'All High-Yield', hi: 'सभी' },
                { id: 'fr', en: 'FRs, DPSP & Duties (Parts III–IVA)', hi: 'अधिकार, DPSP व कर्तव्य' },
                { id: 'exec', en: 'President, PM, Parliament & Courts', hi: 'राष्ट्रपति, संसद व न्यायालय' },
                { id: 'local', en: 'Panchayats, UTs & Centre–State', hi: 'पंचायत व केंद्र-राज्य' },
                { id: 'emerg', en: 'Finance, UPSC, Election & Emergency', hi: 'वित्त, UPSC, चुनाव व आपातकाल' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  className={`ez-pyq-exam-pill${hotFilter === pill.id ? ' active' : ''}`}
                  onClick={() => setHotFilter(pill.id)}
                >
                  {isHi ? pill.hi : pill.en}
                </button>
              ))}
            </div>

            <div className="ezl-hot-grid">
              {filteredHotArticles.map((a) => (
                <button key={a.no} type="button" className="ezl-hot-card" onClick={() => goTab('articles', a.no)}>
                  <div className="ezl-at-top">
                    <span className="ezl-art-badge" style={{ color: a.partColor, borderColor: `${a.partColor}55` }}>
                      Art. {a.no}
                    </span>
                    {knownSet.has(a.no) && <span className="ez-aqi-pill good" style={{ padding: '1px 7px', fontSize: '0.68rem' }}>Known</span>}
                  </div>
                  <strong>{isHi ? a.titleHi : a.title}</strong>
                  <small>{isHi ? a.trickHi : a.trick}</small>
                </button>
              ))}
            </div>
          </section>

          {/* Compact 16 Stations Directory Index + Dynasty Quick Jump */}
          <section className="ez-card">
            <h2 style={{ margin: '0 0 12px', fontSize: '1.08rem' }}>
              {isHi ? 'सभी 16 संवैधानिक पड़ाव (भाग I से XXII)' : 'All 16 Constitution Stations'}
            </h2>
            <div className="ezl-stations-index-grid">
              {CONSTITUTION_PARTS.map((p) => {
                const items = p.clusters.flatMap((c) => c.items);
                const done = items.filter((a) => knownSet.has(a.no)).length;
                return (
                  <button
                    key={p.id}
                    type="button"
                    className="ezl-station-mini-card"
                    style={{ borderLeft: `4px solid ${p.color}` }}
                    onClick={() => goTab('articles', items[0]?.no)}
                  >
                    <div className="ezl-smc-top">
                      <span className="ez-pyq-exam-tag" style={{ background: `${p.color}18`, color: p.color }}>Part {p.roman}</span>
                      <span className="ez-muted-copy" style={{ fontSize: '0.75rem', fontWeight: 700 }}>{done}/{items.length}</span>
                    </div>
                    <strong>{isHi ? p.titleHi : p.title}</strong>
                    <small>Articles {p.range}</small>
                  </button>
                );
              })}
            </div>

            <div className="ezl-dynasty-footer-strip">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: 'var(--muted)' }}>
                <Crown size={14} color="#b45309" /> {isHi ? 'राजवंश चार्ट:' : 'Quick Family Trees:'}
              </span>
              {DYNASTY_TREES.map((d) => (
                <button key={d.slug} type="button" className="ezl-jump-chip" onClick={() => goTab('trees', d.slug)}>
                  {isHi ? d.titleHi : d.title}
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
