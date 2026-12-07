import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Compass,
  Crown,
  Flame,
  Gamepad2,
  GitFork,
  Globe,
  Languages,
  Lightbulb,
  Map as MapIcon,
  Sparkles,
  Star,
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

export default function LearnHub({
  routeId = '',
  onNavigateLearn,
  onBackHome,
}) {
  // Parse sub-route cleanly: '' | 'articles' | 'articles/21' | 'arena' | 'trees' | 'trees/slug' | 'map'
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
  const [showMoreMostAsked, setShowMoreMostAsked] = useState(false);

  const lang = prefs.lang === 'hi' ? 'hi' : 'en';
  const isHi = lang === 'hi';

  const toggleLanguage = () => {
    const next = lang === 'en' ? 'hi' : 'en';
    setPrefs(saveLearnPrefs({ lang: next }));
  };

  const handleToggleKnown = (articleNo) => {
    setKnownSet(toggleKnownArticle(articleNo));
  };

  const handleMarkKnown = (articleNo, val = true) => {
    setKnownSet(setKnownArticle(articleNo, val));
  };

  const handleSaveArenaStars = (modeId, stars) => {
    setArenaProgress(recordArenaResult(modeId, stars));
  };

  const goTab = (tab, param = '') => {
    if (onNavigateLearn) {
      onNavigateLearn(param ? `${tab}/${param}` : tab);
    } else {
      window.location.hash = tab === 'overview' ? '#learn' : `#learn/${tab}${param ? `/${param}` : ''}`;
    }
  };

  // KPI computations
  const knownCount = useMemo(() => ALL_ARTICLES.filter((a) => knownSet.has(a.no)).length, [knownSet]);
  const masteryPct = ALL_ARTICLES.length > 0 ? Math.round((knownCount / ALL_ARTICLES.length) * 100) : 0;
  const totalArenaStars = Object.values(arenaProgress.stars || {}).reduce((s, n) => s + (Number(n) || 0), 0);
  const arenaRank = getArenaRank(totalArenaStars);

  // Trick of the day deterministic index
  const trickOfDayArticle = useMemo(() => {
    const pool = MOST_ASKED_ARTICLES.length ? MOST_ASKED_ARTICLES : ALL_ARTICLES;
    const dayNum = Math.floor(Date.now() / 86_400_000);
    return pool[dayNum % pool.length] || ALL_ARTICLES[0];
  }, []);

  const navItems = [
    { id: 'overview', label: 'Overview', labelHi: 'मुख्य पृष्ठ', icon: Compass },
    { id: 'articles', label: 'Articles', labelHi: 'अनुच्छेद', icon: BookMarked },
    { id: 'arena', label: 'Arena', labelHi: 'अखाड़ा', icon: Gamepad2 },
    { id: 'trees', label: 'Family Trees', labelHi: 'वंश वृक्ष', icon: GitFork },
    { id: 'map', label: 'Empire Map', labelHi: 'साम्राज्य मानचित्र', icon: MapIcon },
  ];

  const previewMostAsked = showMoreMostAsked ? MOST_ASKED_ARTICLES : MOST_ASKED_ARTICLES.slice(0, 12);

  return (
    <div className="ez-wrap ezl-shell">
      {/* Top Learn Sub-Nav Bar */}
      <div className="ezl-subnav-bar">
        <div className="ezl-subnav-left">
          <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={onBackHome}>
            <ArrowLeft size={14} /> {isHi ? 'परीक्षा होम' : 'Exam Home'}
          </button>
          <div className="ezl-subnav-tabs" role="navigation" aria-label="Learn Sections">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = parsed.tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`ezl-subnav-pill${active ? ' active' : ''}`}
                  onClick={() => goTab(item.id)}
                >
                  <Icon size={14} />
                  <span>{isHi ? item.labelHi : item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          className="ezl-lang-switch"
          onClick={toggleLanguage}
          title="Switch English / Hindi"
        >
          <Languages size={15} />
          <span>{lang === 'en' ? 'English · हिंदी में बदलें' : 'हिन्दी · Switch to EN'}</span>
        </button>
      </div>

      {/* SECTION SWITCHER */}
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
        <div className="ezl-overview-wrap">
          {/* Editorial Hero Card */}
          <section className="ezl-paper-hero ezl-main-hero">
            <div className="ezl-hero-split">
              <div className="ezl-hero-copy">
                <span className="ezl-eyebrow">
                  <Sparkles size={13} /> {isHi ? 'BPSC · UPSC · राज्य PCS स्मार्ट लर्निंग हब' : 'BPSC · UPSC · Visual Memory Learn Hub'}
                </span>
                <h1>
                  {isHi
                    ? 'एक बार समझें। परीक्षा के दिन हर तथ्य याद रहे।'
                    : 'Learn it once. Remember it on exam day.'}
                </h1>
                <p className="ezl-subcopy">
                  {isHi
                    ? 'संपूर्ण संविधान 16 पड़ावों के रोडमैप के रूप में, हर समूह की आसान मेमोरी ट्रिक, 4 इंटरैक्टिव गेम, 6 राजवंश वृक्ष व 400 ई.पू. से 1857 तक भारत का लाइव साम्राज्य मानचित्र।'
                    : 'Walk the entire Constitution in 16 clear stations, lock articles into memory via four Arena games, explore 6 interactive Indian dynasty trees, and scrub 17 empires across 2,200 years on our timeline map.'}
                </p>

                {/* Most Searched Jump Pills */}
                <div className="ezl-most-searched">
                  <span>{isHi ? 'सर्वाधिक खोजे गए:' : 'Most searched:'}</span>
                  <div className="ezl-ms-pills">
                    {MOST_SEARCHED_NOS.slice(0, 10).map((no) => (
                      <button key={no} type="button" className="ezl-ms-chip" onClick={() => goTab('articles', no)}>
                        Art. {no}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Road Progress Widget */}
              <div className="ezl-road-widget">
                <div className="ezl-rw-header">
                  <span>{isHi ? 'आपकी तैयारी यात्रा' : 'Your road so far'}</span>
                  <strong className="ezl-pct-pill">{masteryPct}%</strong>
                </div>
                <div className="ezl-progress-track">
                  <div className="ezl-progress-fill" style={{ width: `${masteryPct}%` }} />
                </div>
                <div className="ezl-rw-stats">
                  <div>
                    <strong>{knownCount}</strong>
                    <span> / {ALL_ARTICLES.length} Articles</span>
                  </div>
                  <div>
                    <strong>{totalArenaStars}</strong>
                    <span> / 12 Arena Stars ({isHi ? arenaRank.titleHi : arenaRank.title})</span>
                  </div>
                </div>
                <div className="ezl-rw-cta-row">
                  <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={() => goTab('articles')}>
                    <BookOpen size={14} /> {isHi ? 'रोडमैप खोलें' : 'Open Roadmap'}
                  </button>
                  <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => goTab('arena')}>
                    <Gamepad2 size={14} /> {isHi ? 'अखाड़ा खेलें' : 'Play Arena'}
                  </button>
                </div>
              </div>
            </div>

            {/* KPI Strip */}
            <div className="ezl-kpi-row">
              <div className="ezl-kpi-pill">
                <strong>{ALL_ARTICLES.length}+</strong>
                <span>{isHi ? 'संविधान अनुच्छेद' : 'Constitution Articles'}</span>
              </div>
              <div className="ezl-kpi-pill">
                <strong>{CONSTITUTION_PARTS.length}</strong>
                <span>{isHi ? 'प्रमुख पड़ाव (भाग)' : 'Roadmap Stations'}</span>
              </div>
              <div className="ezl-kpi-pill">
                <strong>{DYNASTY_TREES.length}</strong>
                <span>{isHi ? 'राजवंश चार्ट' : 'Dynasty Family Trees'}</span>
              </div>
              <div className="ezl-kpi-pill">
                <strong>{EMPIRES_DATA.length}</strong>
                <span>{isHi ? 'ऐतिहासिक साम्राज्य' : 'Empires on Map'}</span>
              </div>
            </div>
          </section>

          {/* Four Ways to Learn Grid */}
          <section className="ezl-section">
            <h2 className="ezl-section-title">{isHi ? 'सीखने के चार इंटरैक्टिव माध्यम' : 'Four Ways to Master Exam Facts'}</h2>
            <div className="ezl-features-grid">
              <button type="button" className="ezl-feature-card" onClick={() => goTab('articles')}>
                <div className="ezl-fc-top">
                  <span className="ezl-fc-icon" style={{ background: '#e0f2fe', color: '#0369a1' }}>🗺️</span>
                  <span className="ezl-fc-badge">{CONSTITUTION_PARTS.length} Stations</span>
                </div>
                <h3>{isHi ? 'संविधान अनुच्छेद रोडमैप' : 'Article Roadmap'}</h3>
                <p>
                  {isHi
                    ? 'भाग I से XXII तक हर समूह की मेमोरी ट्रिक के साथ अनुच्छेद पढ़ें और प्रगति ट्रैक करें।'
                    : 'Group tricks first, then crystal-clear bilingual explanations and "I know this" tracking.'}
                </p>
                <span className="ezl-fc-cta">{isHi ? 'रोडमैप खोलें' : 'Open Roadmap'} <ArrowRight size={14} /></span>
              </button>

              <button type="button" className="ezl-feature-card" onClick={() => goTab('arena')}>
                <div className="ezl-fc-top">
                  <span className="ezl-fc-icon" style={{ background: '#dcfce7', color: '#0e7c3a' }}>🏟️</span>
                  <span className="ezl-fc-badge">
                    <Star size={12} fill="#f59e0b" color="#d97706" /> {totalArenaStars}/12 · {isHi ? arenaRank.titleHi : arenaRank.title}
                  </span>
                </div>
                <h3>{isHi ? 'आर्टिकल अखाड़ा (4 खेल)' : 'Article Arena (4 Games)'}</h3>
                <p>
                  {isHi
                    ? '🏠 रूम सॉर्टर · 🛣️ रोड रिपेयर · 🖼️ चित्र डिकोड · 🗂️ फ्लैश कार्ड्स — गलत जवाब पर तुरंत ट्रिक!'
                    : '🏠 Sorter · 🛣️ Repair · 🖼️ Decode · 🗂️ Flash Cards — non-repeating drills with instant tricks.'}
                </p>
                <span className="ezl-fc-cta">{isHi ? 'अखाड़ा खेलें' : 'Enter Arena'} <ArrowRight size={14} /></span>
              </button>

              <button type="button" className="ezl-feature-card" onClick={() => goTab('trees')}>
                <div className="ezl-fc-top">
                  <span className="ezl-fc-icon" style={{ background: '#fef3c7', color: '#b45309' }}>🌳</span>
                  <span className="ezl-fc-badge">{DYNASTY_TREES.length} Dynasties</span>
                </div>
                <h3>{isHi ? 'राजवंश परिवार वृक्ष (Family Trees)' : 'Dynasty Family Trees'}</h3>
                <p>
                  {isHi
                    ? 'मौर्य, गुप्त, दिल्ली सल्तनत, मुगल, मराठा-पेशवा और मगध-पाल वंश क्रम ट्रिक के साथ।'
                    : 'Maurya, Gupta, Sultanate, Mughal, Marathas & Magadha-Pala interactive charts with order tricks.'}
                </p>
                <span className="ezl-fc-cta">{isHi ? 'वंश वृक्ष देखें' : 'View Family Trees'} <ArrowRight size={14} /></span>
              </button>

              <button type="button" className="ezl-feature-card" onClick={() => goTab('map')}>
                <div className="ezl-fc-top">
                  <span className="ezl-fc-icon" style={{ background: '#ffe4e6', color: '#be123c' }}>🧭</span>
                  <span className="ezl-fc-badge">400 BCE – 1857 CE</span>
                </div>
                <h3>{isHi ? 'भारत का ऐतिहासिक साम्राज्य मानचित्र' : 'Interactive Empire Map'}</h3>
                <p>
                  {isHi
                    ? 'टाइमलाइन चलाएँ और देखें किस वर्ष किस शासक ने कौन-सा क्षेत्र जीता।'
                    : 'Scrub 2,200+ years to watch territories shift, capitals shine, and conquests unfold.'}
                </p>
                <span className="ezl-fc-cta">{isHi ? 'मानचित्र खोलें' : 'Explore Map'} <ArrowRight size={14} /></span>
              </button>
            </div>
          </section>

          {/* Trick of the Day + 3-Step Recommended Order */}
          <div className="ezl-two-col-strip">
            <section className="ezl-trick-day-card">
              <div className="ezl-td-head">
                <Lightbulb size={18} color="#d97706" />
                <span>{isHi ? 'आज की स्पेशल ट्रिक (Trick of the Day)' : 'Trick of the Day'}</span>
              </div>
              <h3>Art. {trickOfDayArticle.no}: {isHi ? trickOfDayArticle.titleHi : trickOfDayArticle.title}</h3>
              <p className="ezl-td-trick">{isHi ? trickOfDayArticle.trickHi : trickOfDayArticle.trick}</p>
              <p className="ezl-td-sum">{isHi ? trickOfDayArticle.summaryHi : trickOfDayArticle.summary}</p>
              <div className="ezl-td-actions">
                <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => goTab('articles', trickOfDayArticle.no)}>
                  {isHi ? 'पूरा अनुच्छेद पढ़ें' : 'Read Full Article'}
                </button>
                <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={() => goTab('arena')}>
                  {isHi ? 'अखाड़े में आज़माएँ' : 'Test in Arena'}
                </button>
              </div>
            </section>

            <section className="ezl-steps-guide-card">
              <h3>{isHi ? 'तैयारी का सबसे प्रभावी 3-चरणीय क्रम' : 'A Proven 3-Step Study Flow'}</h3>
              <ol className="ezl-study-steps">
                <li>
                  <span className="ezl-step-num">1</span>
                  <div>
                    <strong>{isHi ? 'एक पड़ाव (Station) पढ़ें' : 'Read one station first'}</strong>
                    <p>{isHi ? 'एकल अनुच्छेद पढ़ने से पहले समूह की मुख्य ट्रिक जोर से बोलें।' : 'Say the room’s Group Trick out loud before reading individual articles.'}</p>
                  </div>
                </li>
                <li>
                  <span className="ezl-step-num">2</span>
                  <div>
                    <strong>{isHi ? 'अखाड़े में अभ्यास से पक्का करें' : 'Lock it in with 10 min in Arena'}</strong>
                    <p>{isHi ? 'रूम सॉर्टर और पिक्चर डिकोड से नंबर हमेशा के लिए याद हो जाते हैं।' : 'Room Sorter & Picture Decode turn passive reading into active exam recall.'}</p>
                  </div>
                </li>
                <li>
                  <span className="ezl-step-num">3</span>
                  <div>
                    <strong>{isHi ? 'इतिहास के वृक्ष और मानचित्र जोड़ें' : 'Add Family Trees & Empire Map'}</strong>
                    <p>{isHi ? 'शासकों का क्रम और भौगोलिक सीमाएँ रटने की बजाय दृश्य रूप से याद रखें।' : 'Ruler chronology & spatial conquest maps stick 3x better than static lists.'}</p>
                  </div>
                </li>
              </ol>
            </section>
          </div>

          {/* Most Asked High-Yield Articles Quick Grid */}
          <section className="ezl-section">
            <div className="ezl-section-head">
              <div>
                <h2 className="ezl-section-title">
                  <Flame size={18} color="#d97706" />{' '}
                  {isHi ? `सर्वाधिक पूछे जाने वाले ${MOST_ASKED_ARTICLES.length} अनुच्छेद` : `Most Asked Exam Articles (${MOST_ASKED_ARTICLES.length})`}
                </h2>
                <p className="ezl-subcopy">
                  {isHi ? 'BPSC व राज्य PCS में बार-बार आने वाले अनुच्छेद तुरंत दोहराएँ।' : 'Click any card for instant explanation, or expand to view all high-yield articles.'}
                </p>
              </div>
              <button
                type="button"
                className="ez-btn ez-btn-outline ez-btn-sm"
                onClick={() => setShowMoreMostAsked((s) => !s)}
              >
                {showMoreMostAsked
                  ? (isHi ? 'कम दिखाएँ' : 'Show Fewer')
                  : (isHi ? `सभी ${MOST_ASKED_ARTICLES.length} देखें` : `Show All ${MOST_ASKED_ARTICLES.length}`)}
              </button>
            </div>

            <div className="ezl-hot-strip-grid">
              {previewMostAsked.map((a) => (
                <button key={a.no} type="button" className="ezl-hot-mini-card" onClick={() => goTab('articles', a.no)}>
                  <div className="ezl-hmc-top">
                    <span className="ezl-art-no" style={{ borderColor: a.partColor, color: a.partColor }}>Art. {a.no}</span>
                    {knownSet.has(a.no) && <span className="ezl-known-dot">✓</span>}
                  </div>
                  <strong>{isHi ? a.titleHi : a.title}</strong>
                  <p>{isHi ? a.trickHi : a.trick}</p>
                </button>
              ))}
            </div>
          </section>

          {/* Browse by All 16 Stations */}
          <section className="ezl-section">
            <h2 className="ezl-section-title">{isHi ? 'भागों के अनुसार संविधान (16 पड़ाव)' : 'Browse All 16 Constitutional Stations'}</h2>
            <div className="ezl-parts-overview-grid">
              {CONSTITUTION_PARTS.map((p) => {
                const items = p.clusters.flatMap((c) => c.items);
                const done = items.filter((a) => knownSet.has(a.no)).length;
                return (
                  <button
                    key={p.id}
                    type="button"
                    className="ezl-part-overview-card"
                    style={{ '--st-color': p.color }}
                    onClick={() => goTab('articles', items[0]?.no)}
                  >
                    <div className="ezl-poc-head">
                      <span className="ezl-part-pill" style={{ background: p.color }}>Part {p.roman}</span>
                      <span className="ezl-poc-cnt">{done}/{items.length}</span>
                    </div>
                    <strong>{p.emoji} {isHi ? p.titleHi : p.title}</strong>
                    <small>Articles {p.range} · {items.length} key entries</small>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Dynasty Quick Shelf */}
          <section className="ezl-section">
            <h2 className="ezl-section-title">
              <Crown size={18} color="#b7822f" /> {isHi ? 'प्रमुख राजवंश चार्ट सीधे खोलें' : 'Jump Directly to a Dynasty Tree'}
            </h2>
            <div className="ezl-dynasty-tabs">
              {DYNASTY_TREES.map((d) => (
                <button
                  key={d.slug}
                  type="button"
                  className="ezl-dynasty-pill"
                  onClick={() => goTab('trees', d.slug)}
                >
                  <span>{d.emoji}</span>
                  <div>
                    <strong>{isHi ? d.titleHi : d.title}</strong>
                    <small>{d.period}</small>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
