import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  Flame,
  Gamepad2,
  Lightbulb,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { ALL_ARTICLES, CONSTITUTION_PARTS } from '../../data/constitutionArticles';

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
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'hot' | 'known' | 'unlearned'
  const [selectedPartId, setSelectedPartId] = useState('all');
  const [readerNo, setReaderNo] = useState(initialArticleNo || null);

  React.useEffect(() => {
    if (initialArticleNo) setReaderNo(initialArticleNo);
  }, [initialArticleNo]);

  const activeReaderIdx = useMemo(
    () => (readerNo ? ALL_ARTICLES.findIndex((a) => a.no.toLowerCase() === String(readerNo).toLowerCase()) : -1),
    [readerNo],
  );
  const activeArticle = activeReaderIdx >= 0 ? ALL_ARTICLES[activeReaderIdx] : null;

  const filteredParts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CONSTITUTION_PARTS
      .filter((part) => selectedPartId === 'all' || part.id === selectedPartId)
      .map((part) => {
        const filteredClusters = part.clusters
          .map((cl) => {
            const matchedItems = cl.items.filter((art) => {
              const isKnown = knownSet.has(art.no);
              if (filterMode === 'hot' && !art.hot) return false;
              if (filterMode === 'known' && !isKnown) return false;
              if (filterMode === 'unlearned' && isKnown) return false;
              if (!q) return true;
              const hay = `${art.no} ${art.title} ${art.titleHi} ${art.summary} ${art.summaryHi} ${art.trick} ${part.title}`.toLowerCase();
              return hay.includes(q);
            });
            return { ...cl, items: matchedItems };
          })
          .filter((cl) => cl.items.length > 0);
        return { ...part, clusters: filteredClusters };
      })
      .filter((part) => part.clusters.length > 0);
  }, [search, filterMode, selectedPartId, knownSet]);

  const totalCount = ALL_ARTICLES.length;
  const knownCount = useMemo(
    () => ALL_ARTICLES.filter((a) => knownSet.has(a.no)).length,
    [knownSet],
  );
  const pct = totalCount > 0 ? Math.round((knownCount / totalCount) * 100) : 0;

  const jumpToPart = (partId) => {
    setSelectedPartId(partId);
  };

  const closeReader = () => {
    setReaderNo(null);
    if (onClearInitialArticle) onClearInitialArticle();
  };

  return (
    <div className="ezl-dir-wrap">
      {/* Header & Mastery Progress Bar */}
      <section className="ezl-paper-hero">
        <div className="ezl-hero-top">
          <div>
            <span className="ezl-eyebrow">
              <Sparkles size={13} /> {isHi ? 'संविधान रोडमैप · 16 पड़ाव' : 'Constitution Roadmap · 16 Stations'}
            </span>
            <h2>
              {isHi
                ? 'अनुच्छेद निर्देशिका एवं मेमोरी ट्रिक मानचित्र'
                : 'Article Roadmap of the Indian Constitution'}
            </h2>
            <p className="ezl-subcopy">
              {isHi
                ? 'भाग I से भाग XXII तक हर समूह की मुख्य ट्रिक पहले पढ़ें, फिर प्रत्येक अनुच्छेद पर "मुझे याद है" टिक करें।'
                : 'Walk every constitutional station from Part I to XXII. Read each room’s Group Trick first, tick what you master, then drill inside Article Arena.'}
            </p>
          </div>
          <div className="ezl-progress-box">
            <div className="ezl-progress-numbers">
              <strong>{knownCount}</strong>
              <span> / {totalCount} {isHi ? 'याद हुए' : 'known'}</span>
              <span className="ezl-pct-pill">{pct}%</span>
            </div>
            <div className="ezl-progress-track">
              <div className="ezl-progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={onOpenArena}>
              <Gamepad2 size={14} /> {isHi ? 'Article Arena खेलें' : 'Practice in Article Arena'}
            </button>
          </div>
        </div>

        {/* 16 Station Quick Jump Pills */}
        <div className="ezl-station-strip" role="tablist" aria-label="Constitution Stations">
          <button
            type="button"
            className={`ezl-station-chip${selectedPartId === 'all' ? ' active' : ''}`}
            onClick={() => jumpToPart('all')}
          >
            {isHi ? 'सभी 16 भाग' : 'All 16 Stations'}
          </button>
          {CONSTITUTION_PARTS.map((p) => {
            const pItems = p.clusters.flatMap((c) => c.items);
            const pKnown = pItems.filter((a) => knownSet.has(a.no)).length;
            const allDone = pItems.length > 0 && pKnown === pItems.length;
            return (
              <button
                key={p.id}
                type="button"
                className={`ezl-station-chip${selectedPartId === p.id ? ' active' : ''}${allDone ? ' completed' : ''}`}
                onClick={() => jumpToPart(p.id)}
              >
                <span className="ezl-dot" style={{ background: allDone ? 'var(--emerald)' : p.color }} />
                Part {p.roman}
                <span className="ezl-mini-count">{pKnown}/{pItems.length}</span>
              </button>
            );
          })}
        </div>

        {/* Search & Filter Row */}
        <div className="ezl-toolbar-row">
          <label className="ezl-search-box">
            <Search size={16} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isHi ? 'अनुच्छेद संख्या (जैसे 21A, 356) या विषय खोजें...' : 'Search Art. 21A, 356, Panchayat, Writ, Governor...'}
            />
            {search && (
              <button type="button" className="ezl-clear-btn" onClick={() => setSearch('')} aria-label="Clear">
                <X size={14} />
              </button>
            )}
          </label>
          <div className="ezl-filter-pills">
            {[
              { id: 'all', en: 'All Articles', hi: 'सभी' },
              { id: 'hot', en: 'Asked Often', hi: 'परीक्षा में बार-बार' },
              { id: 'unlearned', en: 'To Revise', hi: 'पढ़ने बाकी' },
              { id: 'known', en: 'Known', hi: 'याद हो चुके' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`ezl-filter-btn${filterMode === f.id ? ' active' : ''}`}
                onClick={() => setFilterMode(f.id)}
              >
                {f.id === 'hot' && <Flame size={13} color="#d97706" />}
                {isHi ? f.hi : f.en}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Stations Roadmap List */}
      {filteredParts.length === 0 ? (
        <div className="ezl-empty-card">
          <p>{isHi ? 'इस खोज से कोई अनुच्छेद नहीं मिला।' : 'No matching Constitution articles found. Try clearing your filter.'}</p>
          <button
            type="button"
            className="ez-btn ez-btn-outline ez-btn-sm"
            onClick={() => { setSearch(''); setFilterMode('all'); setSelectedPartId('all'); }}
          >
            {isHi ? 'फ़िल्टर रीसेट करें' : 'Reset Filters'}
          </button>
        </div>
      ) : (
        <div className="ezl-stations-list">
          {filteredParts.map((part) => {
            const pTotal = part.clusters.reduce((sum, c) => sum + c.items.length, 0);
            const pKnown = part.clusters.reduce((sum, c) => sum + c.items.filter((a) => knownSet.has(a.no)).length, 0);
            return (
              <article key={part.id} className="ezl-station-card" style={{ '--st-color': part.color }}>
                <header className="ezl-station-head">
                  <div className="ezl-station-title">
                    <span className="ezl-st-emoji" aria-hidden="true">{part.emoji}</span>
                    <div>
                      <div className="ezl-st-meta">
                        <span className="ezl-part-pill" style={{ background: part.color }}>Part {part.roman}</span>
                        <span>Articles {part.range}</span>
                      </div>
                      <h3>
                        {isHi ? part.titleHi : part.title}
                        <span className="ezl-title-alt">{isHi ? part.title : part.titleHi}</span>
                      </h3>
                      <p className="ezl-st-desc">{isHi ? part.summaryHi : part.summary}</p>
                    </div>
                  </div>
                  <div className="ezl-st-score">
                    <strong>{pKnown} / {pTotal}</strong>
                    <span>{isHi ? 'ज्ञात' : 'known'}</span>
                  </div>
                </header>

                <div className="ezl-clusters-stack">
                  {part.clusters.map((cluster) => (
                    <div key={cluster.id} className="ezl-cluster-block">
                      <div className="ezl-cluster-banner">
                        <div className="ezl-cluster-heading">
                          <span>{cluster.emoji}</span>
                          <strong>{isHi ? cluster.titleHi : cluster.title}</strong>
                          <span className="ezl-cluster-range">{cluster.rangeLabel}</span>
                        </div>
                        <div className="ezl-group-trick">
                          <Lightbulb size={15} />
                          <div>
                            <strong>{isHi ? 'समूह ट्रिक:' : 'Group trick:'}</strong>{' '}
                            <span>{isHi ? cluster.hookHi : cluster.hook}</span>
                          </div>
                        </div>
                      </div>

                      <div className="ezl-articles-grid">
                        {cluster.items.map((art) => {
                          const isKnown = knownSet.has(art.no);
                          return (
                            <div
                              key={art.no}
                              className={`ezl-art-card${isKnown ? ' known' : ''}`}
                              onClick={() => setReaderNo(art.no)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setReaderNo(art.no); }}
                            >
                              <div className="ezl-art-top">
                                <div className="ezl-art-badges">
                                  <span className="ezl-art-no" style={{ borderColor: part.color, color: part.color }}>
                                    Art. {art.no}
                                  </span>
                                  {art.hot && (
                                    <span className="ezl-hot-badge">
                                      <Flame size={11} /> {isHi ? 'बार-बार पूछा गया' : 'Asked Often'}
                                    </span>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  className={`ezl-know-btn${isKnown ? ' checked' : ''}`}
                                  onClick={(e) => { e.stopPropagation(); onToggleKnown(art.no); }}
                                  aria-label={isKnown ? 'Known' : 'Mark as known'}
                                  title={isHi ? 'मुझे याद है चिह्नित करें' : 'Toggle "I know this"'}
                                >
                                  {isKnown ? <CheckCircle2 size={17} /> : <Circle size={17} />}
                                  <span>{isKnown ? (isHi ? 'याद है' : 'Known') : (isHi ? 'चिह्नित करें' : 'Mark')}</span>
                                </button>
                              </div>

                              <h4 className="ezl-art-title">{isHi ? art.titleHi : art.title}</h4>
                              <p className="ezl-art-summary">{isHi ? art.summaryHi : art.summary}</p>
                              <div className="ezl-art-trick">
                                <span aria-hidden="true">💡</span>
                                <span>{isHi ? art.trickHi : art.trick}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Article Detail Reader Drawer / Modal */}
      {activeArticle && (
        <div className="ezl-modal-backdrop" onClick={closeReader}>
          <div className="ezl-reader-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="ezl-reader-head">
              <div className="ezl-reader-crumbs">
                <span className="ezl-part-pill" style={{ background: activeArticle.partColor }}>
                  Part {activeArticle.partRoman}
                </span>
                <span>{isHi ? activeArticle.clusterTitleHi : activeArticle.clusterTitle}</span>
              </div>
              <button type="button" className="ezl-icon-close" onClick={closeReader} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="ezl-reader-body">
              <div className="ezl-reader-no-row">
                <h1>Article {activeArticle.no}</h1>
                {activeArticle.hot && (
                  <span className="ezl-hot-badge"><Flame size={13} /> {isHi ? 'अत्यधिक संभावित PYQ' : 'High-Yield PYQ'}</span>
                )}
              </div>
              <h2 className="ezl-reader-title">{isHi ? activeArticle.titleHi : activeArticle.title}</h2>
              <p className="ezl-reader-alt">{isHi ? activeArticle.title : activeArticle.titleHi}</p>

              <div className="ezl-reader-section">
                <h3>{isHi ? 'सरल अर्थ एवं संवैधानिक महत्व' : 'Constitutional Meaning & Exam Key'}</h3>
                <p>{isHi ? activeArticle.summaryHi : activeArticle.summary}</p>
                {!isHi && <p className="ezl-hi-note">{activeArticle.summaryHi}</p>}
              </div>

              <div className="ezl-reader-trick-box">
                <div className="ezl-trick-label">
                  <Lightbulb size={16} /> {isHi ? 'याद रखने की स्मार्ट ट्रिक' : 'Memory Trick'}
                </div>
                <p>{isHi ? activeArticle.trickHi : activeArticle.trick}</p>
                <div className="ezl-cluster-hook-mini">
                  <strong>{isHi ? 'पूरे समूह की ट्रिक:' : 'Group context:'}</strong>{' '}
                  {isHi ? activeArticle.clusterHookHi : activeArticle.clusterHook}
                </div>
              </div>
            </div>

            <div className="ezl-reader-foot">
              <button
                type="button"
                className={`ez-btn ez-btn-sm ${knownSet.has(activeArticle.no) ? 'ez-btn-emerald' : 'ez-btn-outline'}`}
                onClick={() => onToggleKnown(activeArticle.no)}
              >
                <CheckCircle2 size={15} />
                {knownSet.has(activeArticle.no)
                  ? (isHi ? 'याद हो चुका ✓' : 'Marked as Known ✓')
                  : (isHi ? 'मुझे यह अनुच्छेद याद है' : 'I know this Article')}
              </button>

              <div className="ezl-reader-nav">
                <button
                  type="button"
                  className="ez-btn ez-btn-outline ez-btn-sm"
                  disabled={activeReaderIdx <= 0}
                  onClick={() => setReaderNo(ALL_ARTICLES[activeReaderIdx - 1]?.no)}
                >
                  <ChevronLeft size={15} /> Prev
                </button>
                <button
                  type="button"
                  className="ez-btn ez-btn-outline ez-btn-sm"
                  disabled={activeReaderIdx >= ALL_ARTICLES.length - 1}
                  onClick={() => setReaderNo(ALL_ARTICLES[activeReaderIdx + 1]?.no)}
                >
                  Next <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
