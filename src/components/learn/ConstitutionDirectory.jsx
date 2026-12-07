import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Filter,
  Flame,
  Gamepad2,
  LayoutGrid,
  Lightbulb,
  RotateCcw,
  Search,
  ShieldCheck,
  Table2,
  X,
} from 'lucide-react';
import { ALL_ARTICLES, CONSTITUTION_PARTS } from '../../data/constitutionArticles';

const TOPIC_TAGS = [
  { id: 'all', en: 'All Exam Topics', hi: 'सभी परीक्षा विषय' },
  { id: 'hot', en: 'High-Yield PYQs Only', hi: 'सर्वाधिक पूछे गए (PYQ)' },
  { id: 'amendments', en: 'Amendments (42nd, 44th, 73rd, 86th, 101st)', hi: 'प्रमुख संविधान संशोधन' },
  { id: 'judiciary', en: 'Writs, Supreme Court & High Courts', hi: 'रिट व न्यायपालिका' },
  { id: 'bihar_local', en: 'Panchayats, States & BPSC Focus', hi: 'पंचायत, राज्य व बिहार विशेष' },
  { id: 'emergency', en: 'Emergency, Finance & Commissions', hi: 'आपातकाल, वित्त व आयोग' },
];

function matchesTopicTag(art, tagId) {
  if (tagId === 'all') return true;
  if (tagId === 'hot') return Boolean(art.hot);
  const hay = `${art.no} ${art.title} ${art.summary} ${art.trick} ${art.partId}`.toLowerCase();
  if (tagId === 'amendments') return /amendment|संशोधन|21a|39a|43a|48a|51a|243|246a|279a|300a|338a|338b|368/.test(hay);
  if (tagId === 'judiciary') return /court|writ|judge|review|32|226|124|129|131|136|137|141|142|143|214|217|227|233/.test(hay);
  if (tagId === 'bihar_local') return /bihar|panchayat|municipal|243|40|47|168|169|170|171|315|332/.test(hay);
  if (tagId === 'emergency') return /emergency|finance|cag|gst|265|266|267|279a|280|352|356|358|359|360|148/.test(hay);
  return true;
}

export default function ConstitutionDirectory({
  lang = 'en',
  knownSet,
  onToggleKnown,
  initialArticleNo = null,
  onClearInitialArticle,
  onOpenArena,
}) {
  const isHi = lang === 'hi';
  const [search, setSearch] = useState('');
  const [selectedPartId, setSelectedPartId] = useState('all');
  const [topicTag, setTopicTag] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'known'
  const [sortBy, setSortBy] = useState('order'); // 'order' | 'hot' | 'pending'
  const [viewLayout, setViewLayout] = useState('cards'); // 'cards' | 'table'
  const [collapsedParts, setCollapsedParts] = useState(() => new Set());
  const [readerNo, setReaderNo] = useState(initialArticleNo || null);

  React.useEffect(() => {
    if (initialArticleNo) setReaderNo(initialArticleNo);
  }, [initialArticleNo]);

  const activeReaderIdx = useMemo(
    () => (readerNo ? ALL_ARTICLES.findIndex((a) => a.no.toLowerCase() === String(readerNo).toLowerCase()) : -1),
    [readerNo],
  );
  const activeArticle = activeReaderIdx >= 0 ? ALL_ARTICLES[activeReaderIdx] : null;

  const hasActiveFilters = Boolean(search.trim() || selectedPartId !== 'all' || topicTag !== 'all' || statusFilter !== 'all' || sortBy !== 'order');

  const clearFilters = () => {
    setSearch('');
    setSelectedPartId('all');
    setTopicTag('all');
    setStatusFilter('all');
    setSortBy('order');
  };

  // Filtered flat list (drives count, table mode, and sorted views)
  const filteredFlat = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = ALL_ARTICLES.filter((art) => {
      if (selectedPartId !== 'all' && art.partId !== selectedPartId) return false;
      if (!matchesTopicTag(art, topicTag)) return false;
      const isKnown = knownSet.has(art.no);
      if (statusFilter === 'known' && !isKnown) return false;
      if (statusFilter === 'pending' && isKnown) return false;
      if (q) {
        const hay = `${art.no} ${art.title} ${art.titleHi} ${art.summary} ${art.summaryHi} ${art.trick} ${art.trickHi} ${art.partTitle} ${art.clusterTitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'hot') {
      return [...list].sort((a, b) => Number(Boolean(b.hot)) - Number(Boolean(a.hot)));
    }
    if (sortBy === 'pending') {
      return [...list].sort((a, b) => Number(knownSet.has(a.no)) - Number(knownSet.has(b.no)));
    }
    return list;
  }, [search, selectedPartId, topicTag, statusFilter, sortBy, knownSet]);

  // Grouped hierarchical list (for Cards Station View)
  const filteredParts = useMemo(() => {
    const allowedNos = new Set(filteredFlat.map((a) => a.no));
    return CONSTITUTION_PARTS
      .filter((p) => selectedPartId === 'all' || p.id === selectedPartId)
      .map((part) => {
        const clusters = part.clusters
          .map((cl) => {
            let items = cl.items.filter((a) => allowedNos.has(a.no));
            if (sortBy === 'hot') items = [...items].sort((a, b) => Number(Boolean(b.hot)) - Number(Boolean(a.hot)));
            if (sortBy === 'pending') items = [...items].sort((a, b) => Number(knownSet.has(a.no)) - Number(knownSet.has(b.no)));
            return { ...cl, items };
          })
          .filter((cl) => cl.items.length > 0);
        return { ...part, clusters };
      })
      .filter((p) => p.clusters.length > 0);
  }, [filteredFlat, selectedPartId, sortBy, knownSet]);

  const knownCount = useMemo(() => ALL_ARTICLES.filter((a) => knownSet.has(a.no)).length, [knownSet]);
  const pct = ALL_ARTICLES.length > 0 ? Math.round((knownCount / ALL_ARTICLES.length) * 100) : 0;

  const togglePartCollapse = (partId) => {
    setCollapsedParts((prev) => {
      const next = new Set(prev);
      if (next.has(partId)) next.delete(partId);
      else next.add(partId);
      return next;
    });
  };

  const closeReader = () => {
    setReaderNo(null);
    if (onClearInitialArticle) onClearInitialArticle();
  };

  return (
    <div className="ezl-section-stack">
      {/* Main Controls Header Card matching PYQExplorer layout */}
      <section className="ez-card ezl-filter-hero">
        <div className="ez-pyq-hero-head">
          <div>
            <span className="ez-aqi-pill good">
              <ShieldCheck size={13} /> {isHi ? 'भारतीय संविधान · 16 भाग एवं मेमोरी ट्रिक' : 'Constitution Directory · 16 Stations & Memory Tricks'}
            </span>
            <h1 className="ez-pyq-title">
              {isHi ? 'अनुच्छेद रोडमैप एवं त्वरित पुनरावृत्ति' : 'Constitution Articles Explorer'}
            </h1>
            <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.86rem' }}>
              {isHi
                ? 'संख्या, संशोधन या विषय के अनुसार अनुच्छेद खोजें, फिल्टर करें और याद हुए अनुच्छेदों को ट्रैक करें।'
                : 'Search and filter across all 16 constitutional stations by Part, PYQ relevance, amendments, or revision status.'}
            </p>
          </div>

          <div className="ez-pyq-hero-stats">
            <div className="ez-pyq-stat">
              <strong>{knownCount}/{ALL_ARTICLES.length}</strong>
              <span>{isHi ? 'याद हुए' : 'Mastered'} ({pct}%)</span>
            </div>
            <div className="ez-pyq-stat" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6 }}>
              <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={onOpenArena}>
                <Gamepad2 size={14} /> {isHi ? 'अखाड़ा अभ्यास' : 'Practice Arena'}
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Station Pill Filter Strip */}
        <div className="ez-pyq-exam-strip" role="tablist" aria-label="Filter by Constitution Part">
          <button
            type="button"
            className={`ez-pyq-exam-pill${selectedPartId === 'all' ? ' active' : ''}`}
            onClick={() => setSelectedPartId('all')}
          >
            <span>{isHi ? 'सभी 16 भाग' : 'All 16 Parts'}</span>
            <span className="ez-pyq-pill-badge">{ALL_ARTICLES.length}</span>
          </button>
          {CONSTITUTION_PARTS.map((p) => {
            const pItems = p.clusters.flatMap((c) => c.items);
            const pKnown = pItems.filter((a) => knownSet.has(a.no)).length;
            const active = selectedPartId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                className={`ez-pyq-exam-pill${active ? ' active' : ''}`}
                onClick={() => setSelectedPartId(p.id)}
              >
                <span>Part {p.roman}</span>
                <span className="ez-pyq-pill-badge">{pKnown}/{pItems.length}</span>
              </button>
            );
          })}
        </div>

        {/* Multi-Facet Search & Dropdown Filter Row */}
        <div className="ezl-facet-filters">
          <div className="ez-search-box">
            <Search size={15} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isHi ? 'अनुच्छेद संख्या (21A, 356), संशोधन, या कीवर्ड खोजें…' : 'Search Art. 21A, 356, Panchayat, Writ, Amendment…'}
            />
            {search && (
              <button type="button" className="ez-icon-btn" style={{ width: 26, height: 26 }} onClick={() => setSearch('')} aria-label="Clear">
                <X size={13} />
              </button>
            )}
          </div>

          <select
            className="ez-pyq-select"
            value={topicTag}
            onChange={(e) => setTopicTag(e.target.value)}
            aria-label="Filter by Exam Topic"
          >
            {TOPIC_TAGS.map((t) => (
              <option key={t.id} value={t.id}>{isHi ? t.hi : t.en}</option>
            ))}
          </select>

          <select
            className="ez-pyq-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by Mastery Status"
          >
            <option value="all">{isHi ? 'स्थिति: सभी अनुच्छेद' : 'Status: All Articles'}</option>
            <option value="pending">{isHi ? 'अभ्यास बाकी (To Revise)' : 'Status: Pending Revision'}</option>
            <option value="known">{isHi ? 'याद हो चुके (Mastered)' : 'Status: Mastered ✓'}</option>
          </select>

          <select
            className="ez-pyq-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort Articles"
          >
            <option value="order">{isHi ? 'क्रम: अनुच्छेद 1 → 395' : 'Sort: Article Order (1 → 395)'}</option>
            <option value="hot">{isHi ? 'क्रम: परीक्षा में बार-बार पहले' : 'Sort: High-Yield PYQs First'}</option>
            <option value="pending">{isHi ? 'क्रम: पढ़ने बाकी पहले' : 'Sort: Unlearned First'}</option>
          </select>
        </div>

        {/* Results Meta + View Density Bar */}
        <div className="ezl-results-bar">
          <div className="ezl-results-info">
            <Filter size={14} />
            <span>
              {isHi
                ? `${ALL_ARTICLES.length} में से ${filteredFlat.length} अनुच्छेद दिख रहे हैं`
                : `Showing ${filteredFlat.length} of ${ALL_ARTICLES.length} Articles`}
            </span>
            {hasActiveFilters && (
              <button type="button" className="ezl-text-reset-btn" onClick={clearFilters}>
                <RotateCcw size={12} /> {isHi ? 'फ़िल्टर साफ़ करें' : 'Clear all'}
              </button>
            )}
          </div>

          <div className="ezl-bar-actions">
            {viewLayout === 'cards' && filteredParts.length > 1 && (
              <button
                type="button"
                className="ez-btn ez-btn-outline ez-btn-sm"
                onClick={() => {
                  if (collapsedParts.size >= filteredParts.length) setCollapsedParts(new Set());
                  else setCollapsedParts(new Set(filteredParts.map((p) => p.id)));
                }}
              >
                {collapsedParts.size >= filteredParts.length
                  ? (isHi ? 'सभी भाग खोलें' : 'Expand All')
                  : (isHi ? 'सभी भाग समेटें' : 'Collapse All')}
              </button>
            )}
            <div className="ezl-segmented-mini" role="group" aria-label="View Mode">
              <button
                type="button"
                className={viewLayout === 'cards' ? 'active' : ''}
                onClick={() => setViewLayout('cards')}
              >
                <LayoutGrid size={13} /> {isHi ? 'कार्ड्स' : 'Cards'}
              </button>
              <button
                type="button"
                className={viewLayout === 'table' ? 'active' : ''}
                onClick={() => setViewLayout('table')}
              >
                <Table2 size={13} /> {isHi ? 'तालिका' : 'Exam Table'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Empty State */}
      {filteredFlat.length === 0 ? (
        <div className="ez-card ez-pyq-empty">
          <BookOpen size={28} color="var(--muted)" />
          <strong>{isHi ? 'इस फ़िल्टर से कोई अनुच्छेद नहीं मिला' : 'No matching Constitution articles found'}</strong>
          <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.84rem' }}>
            {isHi ? 'अन्य भाग चुनें या सभी फ़िल्टर रीसेट करें।' : 'Try widening your Part, Topic, or Revision filter.'}
          </p>
          <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={clearFilters}>
            <RotateCcw size={13} /> {isHi ? 'सभी फ़िल्टर हटाएँ' : 'Reset Filters'}
          </button>
        </div>
      ) : viewLayout === 'table' ? (
        /* COMPACT EXAM TABLE VIEW */
        <div className="ez-card ezl-table-card">
          <div className="ezl-table-scroll">
            <table className="ezl-data-table">
              <thead>
                <tr>
                  <th style={{ width: 92 }}>Article</th>
                  <th style={{ width: 100 }}>Part</th>
                  <th>{isHi ? 'शीर्षक एवं मुख्य सार' : 'Title & Rule'}</th>
                  <th>{isHi ? 'मेमोरी ट्रिक' : 'Memory Trick'}</th>
                  <th style={{ width: 110, textAlign: 'right' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredFlat.map((art) => {
                  const isKnown = knownSet.has(art.no);
                  return (
                    <tr key={art.no} onClick={() => setReaderNo(art.no)} className="ezl-clickable-row">
                      <td>
                        <div className="ezl-tbl-art">
                          <strong>Art. {art.no}</strong>
                          {art.hot && <span className="ezl-pyq-mini-dot" title="High-Yield PYQ">PYQ</span>}
                        </div>
                      </td>
                      <td>
                        <span className="ez-pyq-exam-tag" style={{ background: `${art.partColor}18`, color: art.partColor }}>
                          Part {art.partRoman}
                        </span>
                      </td>
                      <td>
                        <strong className="ezl-tbl-title">{isHi ? art.titleHi : art.title}</strong>
                        <div className="ezl-tbl-sub">{isHi ? art.summaryHi : art.summary}</div>
                      </td>
                      <td className="ezl-tbl-trick">{isHi ? art.trickHi : art.trick}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className={`ezl-know-pill${isKnown ? ' checked' : ''}`}
                          onClick={(e) => { e.stopPropagation(); onToggleKnown(art.no); }}
                        >
                          {isKnown ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                          <span>{isKnown ? (isHi ? 'याद' : 'Known') : (isHi ? 'मार्क' : 'Mark')}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* STATION CARDS VIEW */
        <div className="ezl-stations-stack">
          {filteredParts.map((part) => {
            const pTotal = part.clusters.reduce((sum, c) => sum + c.items.length, 0);
            const pKnown = part.clusters.reduce((sum, c) => sum + c.items.filter((a) => knownSet.has(a.no)).length, 0);
            const isCollapsed = collapsedParts.has(part.id);
            return (
              <article
                key={part.id}
                className="ez-card ezl-station-panel"
                style={{ '--st-accent': part.color }}
              >
                <div
                  className="ezl-station-header"
                  role="button"
                  tabIndex={0}
                  onClick={() => togglePartCollapse(part.id)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') togglePartCollapse(part.id); }}
                >
                  <div className="ezl-sh-left">
                    <span className="ez-pyq-exam-tag" style={{ background: `${part.color}1a`, color: part.color }}>
                      Part {part.roman} · Arts {part.range}
                    </span>
                    <div>
                      <h3>
                        {isHi ? part.titleHi : part.title}
                        <span className="ezl-muted-alt"> · {isHi ? part.title : part.titleHi}</span>
                      </h3>
                      <p className="ez-muted-copy" style={{ margin: '2px 0 0', fontSize: '0.84rem' }}>
                        {isHi ? part.summaryHi : part.summary}
                      </p>
                    </div>
                  </div>
                  <div className="ezl-sh-right">
                    <span className="ez-aqi-pill info">{pKnown}/{pTotal} {isHi ? 'पूर्ण' : 'done'}</span>
                    {isCollapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
                  </div>
                </div>

                {!isCollapsed && (
                  <div className="ezl-clusters-body">
                    {part.clusters.map((cluster) => (
                      <div key={cluster.id} className="ezl-cluster-group">
                        <div className="ezl-cluster-strip">
                          <div className="ezl-cs-title">
                            <strong>{isHi ? cluster.titleHi : cluster.title}</strong>
                            <span>{cluster.rangeLabel}</span>
                          </div>
                          <div className="ezl-cs-trick">
                            <Lightbulb size={14} />
                            <span>
                              <strong>{isHi ? 'ग्रुप ट्रिक:' : 'Group Trick:'}</strong>{' '}
                              {isHi ? cluster.hookHi : cluster.hook}
                            </span>
                          </div>
                        </div>

                        <div className="ezl-articles-grid">
                          {cluster.items.map((art) => {
                            const isKnown = knownSet.has(art.no);
                            return (
                              <div
                                key={art.no}
                                className={`ezl-article-tile${isKnown ? ' known' : ''}`}
                                style={{ '--art-accent': part.color }}
                                onClick={() => setReaderNo(art.no)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setReaderNo(art.no); }}
                              >
                                <div className="ezl-at-top">
                                  <div className="ezl-at-badges">
                                    <span className="ezl-art-badge" style={{ color: part.color, borderColor: `${part.color}55` }}>
                                      Art. {art.no}
                                    </span>
                                    {art.hot && (
                                      <span className="ez-aqi-pill warn" style={{ fontSize: '0.68rem', padding: '2px 7px' }}>
                                        <Flame size={10} /> {isHi ? 'महत्वपूर्ण' : 'High-Yield'}
                                      </span>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    className={`ezl-know-pill${isKnown ? ' checked' : ''}`}
                                    onClick={(e) => { e.stopPropagation(); onToggleKnown(art.no); }}
                                  >
                                    {isKnown ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                                    <span>{isKnown ? (isHi ? 'याद है' : 'Known') : (isHi ? 'मार्क' : 'Mark')}</span>
                                  </button>
                                </div>

                                <h4 className="ezl-at-title">{isHi ? art.titleHi : art.title}</h4>
                                <p className="ezl-at-desc">{isHi ? art.summaryHi : art.summary}</p>
                                <div className="ezl-at-trick">
                                  <Lightbulb size={13} color="var(--amber)" style={{ flexShrink: 0, marginTop: 2 }} />
                                  <span>{isHi ? art.trickHi : art.trick}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Article Reader Detail Modal */}
      {activeArticle && (
        <div className="ezl-modal-backdrop" onClick={closeReader}>
          <div className="ez-card ezl-reader-dialog" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="ezl-reader-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="ez-pyq-exam-tag" style={{ background: `${activeArticle.partColor}1c`, color: activeArticle.partColor }}>
                  Part {activeArticle.partRoman} · {isHi ? activeArticle.partTitleHi : activeArticle.partTitle}
                </span>
                {activeArticle.hot && (
                  <span className="ez-aqi-pill warn"><Flame size={12} /> High-Yield PYQ</span>
                )}
              </div>
              <button type="button" className="ez-icon-btn" onClick={closeReader} aria-label="Close">
                <X size={16} />
              </button>
            </div>

            <div className="ezl-reader-body">
              <h2 style={{ fontSize: '1.55rem', marginBottom: 4 }}>Article {activeArticle.no}</h2>
              <h3 style={{ fontSize: '1.12rem', marginBottom: 2 }}>{isHi ? activeArticle.titleHi : activeArticle.title}</h3>
              <p className="ez-muted-copy" style={{ marginTop: 0, marginBottom: 14, fontSize: '0.88rem' }}>
                {isHi ? activeArticle.title : activeArticle.titleHi}
              </p>

              <div className="ezl-reader-box">
                <span className="ezl-rb-label">{isHi ? 'संवैधानिक प्रावधान एवं सार' : 'Constitutional Summary'}</span>
                <p>{isHi ? activeArticle.summaryHi : activeArticle.summary}</p>
                {!isHi && <p className="ez-muted-copy" style={{ fontSize: '0.86rem', margin: '6px 0 0' }}>{activeArticle.summaryHi}</p>}
              </div>

              <div className="ezl-reader-trick">
                <div className="ezl-rt-head">
                  <Lightbulb size={15} /> {isHi ? 'याद रखने की स्मार्ट ट्रिक' : 'Exam Memory Trick'}
                </div>
                <p style={{ margin: '4px 0 6px', fontWeight: 600 }}>{isHi ? activeArticle.trickHi : activeArticle.trick}</p>
                <div className="ez-muted-copy" style={{ fontSize: '0.82rem' }}>
                  <strong>{isHi ? 'समूह नियम:' : 'Cluster Context:'}</strong> {isHi ? activeArticle.clusterHookHi : activeArticle.clusterHook}
                </div>
              </div>
            </div>

            <div className="ezl-reader-footer">
              <button
                type="button"
                className={`ez-btn ez-btn-sm ${knownSet.has(activeArticle.no) ? 'ez-btn-emerald' : 'ez-btn-outline'}`}
                onClick={() => onToggleKnown(activeArticle.no)}
              >
                <CheckCircle2 size={14} />
                {knownSet.has(activeArticle.no)
                  ? (isHi ? 'याद हो चुका ✓' : 'Marked as Known ✓')
                  : (isHi ? 'मुझे याद है चिह्नित करें' : 'Mark as Known')}
              </button>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="ez-btn ez-btn-outline ez-btn-sm"
                  disabled={activeReaderIdx <= 0}
                  onClick={() => setReaderNo(ALL_ARTICLES[activeReaderIdx - 1]?.no)}
                >
                  <ChevronLeft size={14} /> Prev
                </button>
                <button
                  type="button"
                  className="ez-btn ez-btn-outline ez-btn-sm"
                  disabled={activeReaderIdx >= ALL_ARTICLES.length - 1}
                  onClick={() => setReaderNo(ALL_ARTICLES[activeReaderIdx + 1]?.no)}
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
