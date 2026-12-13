import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Filter,
  Flame,
  FlaskConical,
  Gamepad2,
  Globe2,
  Landmark,
  Layers,
  LayoutGrid,
  Leaf,
  Lightbulb,
  Loader2,
  MapPin,
  RotateCcw,
  Scale,
  Search,
  Sparkles,
  Table2,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  flattenSubjectItems,
  getSubjectMeta,
  loadSubjectModule,
  SUBJECT_CATALOG,
} from '../../data/subjects/subjectCatalog';
import ConstitutionDirectory from './ConstitutionDirectory';

const SUBJECT_ICONS = {
  Scale,
  Landmark,
  Globe2,
  Leaf,
  MapPin,
  FlaskConical,
  TrendingUp,
  Sparkles,
};

export default function SubjectEncyclopedia({
  lang = 'en',
  knownSet,
  onToggleKnown,
  initialSubjectId = null, // null = Subject Selector Hub (no wall of items!)
  initialSubSectionId = null,
  initialItemNo = null, // e.g., '21A' for legacy #learn/articles/21A links
  onNavigateSubject, // (subjectId, subSectionId, itemNo?) => void
  onOpenArena, // (subjectId?) => void
}) {
  const isHi = lang === 'hi';

  const [subjectData, setSubjectData] = useState(null);
  const [loadingSubject, setLoadingSubject] = useState(false);
  const [selectedSubId, setSelectedSubId] = useState(() => {
    if (initialSubSectionId) return initialSubSectionId;
    if (initialSubjectId) {
      const m = getSubjectMeta(initialSubjectId);
      return m?.subSections?.[0]?.id || null;
    }
    return null;
  });

  // Faceted Toolbar inside an active Subject/Sub-Section
  const [search, setSearch] = useState('');
  const [clusterFilter, setClusterFilter] = useState('all');
  const [onlyHot, setOnlyHot] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'known'
  const [sortBy, setSortBy] = useState('order'); // 'order' | 'hot' | 'pending'
  const [viewLayout, setViewLayout] = useState('cards'); // 'cards' | 'table'
  const [collapsedClusters, setCollapsedClusters] = useState(() => new Set());
  const [tablePage, setTablePage] = useState(1);
  const [readerKey, setReaderKey] = useState(initialItemNo || null);

  // Sync URL prop changes cleanly
  useEffect(() => {
    if (initialItemNo) setReaderKey(initialItemNo);
  }, [initialItemNo]);

  useEffect(() => {
    if (!initialSubjectId) {
      setSubjectData(null);
      setSelectedSubId(null);
      return;
    }
    const meta = getSubjectMeta(initialSubjectId);
    const defaultSub = initialSubSectionId || meta?.subSections?.[0]?.id || null;
    setSelectedSubId(defaultSub);
    setClusterFilter('all');
    setSearch('');
    setOnlyHot(false);
    setStatusFilter('all');

    let cancelled = false;
    setLoadingSubject(true);
    loadSubjectModule(initialSubjectId)
      .then((mod) => {
        if (!cancelled) {
          setSubjectData(mod);
          setLoadingSubject(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadingSubject(false);
      });
    return () => { cancelled = true; };
  }, [initialSubjectId, initialSubSectionId]);

  const activeSubjectMeta = useMemo(
    () => (initialSubjectId ? getSubjectMeta(initialSubjectId) : null),
    [initialSubjectId],
  );

  // Delegate Polity -> Articles directly to full 16-Station ConstitutionDirectory
  const useConstitutionView = initialSubjectId === 'polity' && selectedSubId === 'articles';

  const activeSubSections = useMemo(() => {
    if (!subjectData?.subSections) return [];
    if (!selectedSubId || selectedSubId === 'all') {
      // Never mix Constitution 219 Articles with non-article sub-sections in 'all' unless user opts in cleanly
      return subjectData.subSections;
    }
    return subjectData.subSections.filter((s) => s.id === selectedSubId);
  }, [subjectData, selectedSubId]);

  const allItemsInScope = useMemo(
    () => (subjectData ? flattenSubjectItems(subjectData, selectedSubId === 'all' ? null : selectedSubId) : []),
    [subjectData, selectedSubId],
  );

  const clusterOptions = useMemo(() => {
    const list = [];
    for (const sub of activeSubSections) {
      for (const cl of sub.clusters || []) {
        list.push({
          id: cl.id,
          en: activeSubSections.length > 1 ? `${sub.roman}: ${cl.title}` : cl.title,
          hi: activeSubSections.length > 1 ? `${sub.roman}: ${cl.titleHi}` : cl.titleHi,
        });
      }
    }
    return list;
  }, [activeSubSections]);

  const filteredFlat = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = allItemsInScope.filter((item) => {
      if (clusterFilter !== 'all' && item.clusterId !== clusterFilter) return false;
      if (onlyHot && !item.hot) return false;
      const isKnown = knownSet.has(item.no);
      if (statusFilter === 'known' && !isKnown) return false;
      if (statusFilter === 'pending' && isKnown) return false;
      if (q) {
        const hay = `${item.displayNo} ${item.no} ${item.title} ${item.titleHi} ${item.summary} ${item.summaryHi} ${item.trick} ${item.trickHi} ${item.metaTag || ''} ${item.clusterTitle} ${item.clusterTitleHi}`.toLowerCase();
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
  }, [allItemsInScope, clusterFilter, onlyHot, statusFilter, sortBy, search, knownSet]);

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeSubSections
      .map((sub) => {
        const clusters = (sub.clusters || [])
          .filter((cl) => clusterFilter === 'all' || cl.id === clusterFilter)
          .map((cl) => {
            const items = (cl.items || []).filter((item) => {
              if (onlyHot && !item.hot) return false;
              const isKnown = knownSet.has(String(item.no || item.id));
              if (statusFilter === 'known' && !isKnown) return false;
              if (statusFilter === 'pending' && isKnown) return false;
              if (q) {
                const hay = `${item.displayNo || item.no} ${item.no} ${item.title} ${item.titleHi} ${item.summary} ${item.summaryHi} ${item.trick} ${item.trickHi} ${item.metaTag || ''} ${cl.title} ${cl.titleHi}`.toLowerCase();
                if (!hay.includes(q)) return false;
              }
              return true;
            });
            return { ...cl, items };
          })
          .filter((cl) => cl.items.length > 0);
        return { ...sub, clusters };
      })
      .filter((sub) => sub.clusters.length > 0);
  }, [activeSubSections, clusterFilter, onlyHot, statusFilter, search, knownSet]);

  const activeReaderIdx = useMemo(
    () => (readerKey ? allItemsInScope.findIndex((i) => String(i.no).toLowerCase() === String(readerKey).toLowerCase()) : -1),
    [allItemsInScope, readerKey],
  );
  const activeReaderItem = activeReaderIdx >= 0 ? allItemsInScope[activeReaderIdx] : null;

  const hasActiveFilters = Boolean(search.trim() || clusterFilter !== 'all' || onlyHot || statusFilter !== 'all' || sortBy !== 'order');

  // Auto-collapse trailing clusters on large sub-sections (>48 cards) unless searching/filtering
  useEffect(() => {
    setTablePage(1);
    if (!subjectData?.subSections) return;
    const scope = selectedSubId && selectedSubId !== 'all'
      ? subjectData.subSections.filter((s) => s.id === selectedSubId)
      : subjectData.subSections;
    const total = scope.reduce((n, s) => n + (s.clusters || []).reduce((cn, c) => cn + (c.items?.length || 0), 0), 0);
    if (total > 48) {
      const allIds = scope.flatMap((s) => (s.clusters || []).map((c) => c.id));
      setCollapsedClusters(new Set(allIds.slice(1)));
    } else {
      setCollapsedClusters(new Set());
    }
  }, [subjectData, selectedSubId]);

  useEffect(() => {
    setTablePage(1);
    if (hasActiveFilters) {
      setCollapsedClusters(new Set());
    }
  }, [search, clusterFilter, onlyHot, statusFilter, sortBy, hasActiveFilters]);

  const clearFilters = () => {
    setSearch('');
    setClusterFilter('all');
    setOnlyHot(false);
    setStatusFilter('all');
    setSortBy('order');
  };

  const toggleCluster = (clusterId) => {
    setCollapsedClusters((prev) => {
      const next = new Set(prev);
      if (next.has(clusterId)) next.delete(clusterId);
      else next.add(clusterId);
      return next;
    });
  };

  const allClusterIds = useMemo(
    () => filteredGroups.flatMap((s) => (s.clusters || []).map((c) => c.id)),
    [filteredGroups],
  );
  const expandAllClusters = () => setCollapsedClusters(new Set());
  const collapseAllClusters = () => setCollapsedClusters(new Set(allClusterIds));
  const TABLE_PAGE_SIZE = 60;
  const totalTablePages = Math.max(1, Math.ceil(filteredFlat.length / TABLE_PAGE_SIZE));
  const pagedTableItems = useMemo(() => {
    const safePage = Math.min(tablePage, totalTablePages);
    const start = (safePage - 1) * TABLE_PAGE_SIZE;
    return filteredFlat.slice(start, start + TABLE_PAGE_SIZE);
  }, [filteredFlat, tablePage, totalTablePages]);

  const selectSubject = (subjectId, subId = null) => {
    if (onNavigateSubject) onNavigateSubject(subjectId, subId);
  };

  const selectSubSection = (subId) => {
    setSelectedSubId(subId);
    setClusterFilter('all');
    setCollapsedClusters(new Set());
    if (onNavigateSubject && initialSubjectId) {
      onNavigateSubject(initialSubjectId, subId === 'all' ? '' : subId);
    }
  };

  // ==================== VIEW 1: SUBJECT SELECTOR GATE (DEFAULT — NEVER DUMPS ALL!) ====================
  if (!initialSubjectId || !activeSubjectMeta) {
    return (
      <div className="ezl-section-stack">
        <section className="ez-card ezl-filter-hero">
          <div className="ezl-dir-top">
            <div>
              <span className="ez-hero-pill" style={{ marginBottom: 8 }}>
                <Layers size={13} /> {isHi ? 'विषय चुनें · खंडवार स्मार्ट अध्ययन' : 'Choose a Subject · Focused Sub-Section Learning'}
              </span>
              <h2 style={{ fontSize: '1.42rem', marginBottom: 4 }}>
                {isHi ? 'संपूर्ण BPSC विषय ज्ञानकोश' : 'Complete BPSC & UPSC Subject Encyclopedia'}
              </h2>
              <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.88rem' }}>
                {isHi
                  ? 'भीड़ से बचने के लिए नीचे से केवल एक विषय या सीधा उप-खंड चुनें — प्रत्येक विषय छोटे यादगार समूहों, मेमोरी ट्रिक्स और परीक्षा तालिकाओं में विभाजित है।'
                  : 'Select any one Subject (or jump straight to a specific Sub-Section like Wars, Rulers, Amendments, Rivers, Passes, National Parks, or 38 Districts) to study cleanly without clutter.'}
              </p>
            </div>
            <button type="button" className="ez-btn ez-btn-primary ez-btn-sm" onClick={() => onOpenArena && onOpenArena('polity')}>
              <Gamepad2 size={14} /> {isHi ? 'प्रैक्टिस अखाड़ा खोलें' : 'Open Practice Arena'}
            </button>
          </div>
        </section>

        <div className="ezl-subjects-hub-grid">
          {SUBJECT_CATALOG.map((subj) => {
            const Icon = SUBJECT_ICONS[subj.icon] || BookOpen;
            return (
              <article
                key={subj.id}
                className="ez-card ezl-subject-gate-card"
                style={{ '--subj-accent': subj.color }}
              >
                <div className="ezl-sgc-head">
                  <span className="ezl-sgc-icon" style={{ background: `${subj.color}18`, color: subj.color }}>
                    <Icon size={20} />
                  </span>
                  <div className="ezl-sgc-titles">
                    <div className="ezl-sgc-meta-row">
                      <span className="ezl-sgc-weight" style={{ color: subj.color }}>{subj.examWeight}</span>
                      <span className="ezl-sgc-subcount">{subj.subSections.length} {isHi ? 'उप-खंड' : 'Sub-Sections'}</span>
                    </div>
                    <h3>{isHi ? subj.titleHi : subj.title}</h3>
                    <span className="ezl-muted-alt" style={{ fontSize: '0.78rem' }}>{isHi ? subj.title : subj.titleHi}</span>
                  </div>
                </div>

                <p className="ez-muted-copy" style={{ margin: '8px 0 12px', fontSize: '0.84rem', lineHeight: 1.5 }}>
                  {isHi ? subj.taglineHi : subj.tagline}
                </p>

                {/* Direct Sub-Section Quick Pills inside each Subject Card */}
                <div className="ezl-sgc-subpills">
                  {subj.subSections.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      className="ezl-jump-chip"
                      onClick={() => selectSubject(subj.id, sub.id)}
                    >
                      {isHi ? sub.titleHi.split(':')[0] : sub.title.split(':')[0]}
                    </button>
                  ))}
                </div>

                <div className="ezl-sgc-footer">
                  <button
                    type="button"
                    className="ez-btn ez-btn-outline ez-btn-sm"
                    style={{ width: '100%', justifyContent: 'space-between', borderColor: `${subj.color}55` }}
                    onClick={() => selectSubject(subj.id, subj.subSections[0]?.id)}
                  >
                    <span>{isHi ? `${subj.titleHi} खोलें` : `Open ${subj.title}`}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== VIEW 2: SELECTED SUBJECT -> SELECTED SUB-SECTION ====================
  const SubjIcon = SUBJECT_ICONS[activeSubjectMeta.icon] || BookOpen;
  const knownInScope = allItemsInScope.filter((i) => knownSet.has(i.no)).length;

  return (
    <div className="ezl-section-stack">
      {/* Top Subject Header + Switcher Bar */}
      <section className="ez-card ezl-filter-hero" style={{ borderTop: `3px solid ${activeSubjectMeta.color}` }}>
        <div className="ezl-subject-top-nav">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="ez-btn ez-btn-outline ez-btn-sm"
              onClick={() => onNavigateSubject && onNavigateSubject(null, null)}
            >
              <ArrowLeft size={14} /> {isHi ? 'सभी विषय चुनें' : 'All Subjects'}
            </button>

            <span className="ezl-subj-active-pill" style={{ background: `${activeSubjectMeta.color}18`, color: activeSubjectMeta.color }}>
              <SubjIcon size={15} />
              <strong>{isHi ? activeSubjectMeta.titleHi : activeSubjectMeta.title}</strong>
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {!useConstitutionView && allItemsInScope.length > 0 && (
              <span className="ez-aqi-pill info" style={{ fontSize: '0.74rem' }}>
                {knownInScope}/{allItemsInScope.length} {isHi ? 'याद' : 'Known'}
              </span>
            )}
            <button
              type="button"
              className="ez-btn ez-btn-primary ez-btn-sm"
              onClick={() => onOpenArena && onOpenArena(initialSubjectId)}
            >
              <Gamepad2 size={14} /> {isHi ? 'इस विषय का अभ्यास करें' : 'Drill This Subject'}
            </button>
          </div>
        </div>

        {/* Fast Subject Switcher Strip */}
        <div className="ezl-quick-subj-strip" role="navigation" aria-label="Switch Subject">
          {SUBJECT_CATALOG.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`ez-pyq-exam-pill${s.id === initialSubjectId ? ' active' : ''}`}
              onClick={() => selectSubject(s.id, s.subSections[0]?.id)}
            >
              {isHi ? s.titleHi.split(' ')[0] : s.title.split('&')[0].trim()}
            </button>
          ))}
        </div>

        {/* SUB-SECTION SELECTOR PILLS (ONLY 1 Sub-Section displayed by default!) */}
        <div className="ezl-subsec-strip">
          <span className="ezl-subsec-label">
            {isHi ? 'उप-खंड चुनें:' : 'Select Sub-Section:'}
          </span>
          <div className="ezl-subsec-pills">
            {activeSubjectMeta.subSections.map((sub) => {
              const isAct = selectedSubId === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  className={`ezl-subsec-pill${isAct ? ' active' : ''}`}
                  style={isAct ? { background: activeSubjectMeta.color, borderColor: activeSubjectMeta.color, color: '#fff' } : {}}
                  onClick={() => selectSubSection(sub.id)}
                >
                  <span className="ezl-subsec-code">{sub.roman}</span>
                  <span>{isHi ? sub.titleHi : sub.title}</span>
                </button>
              );
            })}
            {initialSubjectId !== 'polity' && (
              <button
                type="button"
                className={`ezl-subsec-pill${selectedSubId === 'all' ? ' active' : ''}`}
                style={selectedSubId === 'all' ? { background: activeSubjectMeta.color, borderColor: activeSubjectMeta.color, color: '#fff' } : {}}
                onClick={() => selectSubSection('all')}
              >
                <span>{isHi ? `सभी ${activeSubjectMeta.subSections.length} उप-खंड` : `All ${activeSubjectMeta.subSections.length} Sub-Sections`}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Delegate Polity -> Articles cleanly to ConstitutionDirectory */}
      {useConstitutionView ? (
        <ConstitutionDirectory
          lang={lang}
          knownSet={knownSet}
          onToggleKnown={onToggleKnown}
          initialArticleNo={initialItemNo}
          onClearInitialArticle={() => selectSubSection('articles')}
          onOpenArena={() => onOpenArena && onOpenArena('polity')}
        />
      ) : loadingSubject && !subjectData ? (
        <div className="ez-card" style={{ padding: 36, textAlign: 'center' }}>
          <Loader2 size={24} className="spin" style={{ margin: '0 auto 8px' }} />
          <p className="ez-muted-copy" style={{ margin: 0 }}>
            {isHi ? 'विषय सामग्री लोड हो रही है…' : 'Loading verified study modules…'}
          </p>
        </div>
      ) : (
        <>
          {/* Faceted Filter Bar for the Active Sub-Section */}
          <section className="ez-card ezl-filter-hero">
            <div className="ezl-facet-bar">
              <div className="ez-search-box">
                <Search size={15} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={isHi ? 'इस उप-खंड में कीवर्ड, वर्ष, व्यक्ति, स्थान या ट्रिक खोजें…' : 'Search facts, dates, rivers, passes, parks, or memory tricks…'}
                />
                {search && (
                  <button type="button" className="ez-icon-btn" onClick={() => setSearch('')} aria-label="Clear search">
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="ezl-facet-filters">
                <select
                  className="ez-pyq-select"
                  value={clusterFilter}
                  onChange={(e) => setClusterFilter(e.target.value)}
                  aria-label="Filter by cluster"
                >
                  <option value="all">{isHi ? 'सभी विषय समूह (Clusters)' : 'All Thematic Clusters'}</option>
                  {clusterOptions.map((c) => (
                    <option key={c.id} value={c.id}>{isHi ? c.hi : c.en}</option>
                  ))}
                </select>

                <select
                  className="ez-pyq-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by mastery"
                >
                  <option value="all">{isHi ? 'स्थिति: सभी विषय' : 'Status: All Topics'}</option>
                  <option value="pending">{isHi ? 'शेष (अभी सीखना है)' : 'To Learn Only'}</option>
                  <option value="known">{isHi ? 'पूर्ण (याद है ✓)' : 'Known Only ✓'}</option>
                </select>

                <select
                  className="ez-pyq-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort order"
                >
                  <option value="order">{isHi ? 'क्रम: पाठ्यक्रम क्रम' : 'Sort: Syllabus Order'}</option>
                  <option value="hot">{isHi ? 'क्रम: सर्वाधिक महत्वपूर्ण पहले' : 'Sort: High-Yield First'}</option>
                  <option value="pending">{isHi ? 'क्रम: बिना पढ़े पहले' : 'Sort: Unmarked First'}</option>
                </select>

                <button
                  type="button"
                  className={`ez-btn ez-btn-sm ${onlyHot ? 'ez-btn-primary' : 'ez-btn-outline'}`}
                  onClick={() => setOnlyHot((v) => !v)}
                >
                  <Flame size={14} /> {isHi ? 'केवल PYQ/महत्वपूर्ण' : 'High-Yield Only'}
                </button>
              </div>

              <div className="ezl-view-controls">
                <div className="ezl-count-label">
                  <Filter size={13} />
                  <span>
                    <strong>{filteredFlat.length}</strong> / {allItemsInScope.length} {isHi ? 'विषय प्रदर्शित' : 'topics shown'}
                  </span>
                  {hasActiveFilters && (
                    <button type="button" className="ezl-reset-link" onClick={clearFilters}>
                      <RotateCcw size={12} /> {isHi ? 'रीसेट' : 'Reset'}
                    </button>
                  )}
                </div>

                <div className="ezl-layout-switch">
                  {viewLayout === 'cards' && allClusterIds.length > 1 && (
                    <button
                      type="button"
                      className="ezl-toggle-pill"
                      onClick={collapsedClusters.size >= allClusterIds.length / 2 ? expandAllClusters : collapseAllClusters}
                    >
                      {collapsedClusters.size >= allClusterIds.length / 2
                        ? (isHi ? 'सभी खोलें' : 'Expand All Chapters')
                        : (isHi ? 'सभी समेटें' : 'Collapse All')}
                    </button>
                  )}
                  <button
                    type="button"
                    className={`ezl-toggle-pill${viewLayout === 'cards' ? ' active' : ''}`}
                    onClick={() => setViewLayout('cards')}
                  >
                    <LayoutGrid size={13} /> {isHi ? 'कार्ड्स' : 'Cards'}
                  </button>
                  <button
                    type="button"
                    className={`ezl-toggle-pill${viewLayout === 'table' ? ' active' : ''}`}
                    onClick={() => setViewLayout('table')}
                  >
                    <Table2 size={13} /> {isHi ? 'परीक्षा तालिका' : 'Exam Table'}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Content Presentation: Empty / Exam Table / Sub-Section Clusters */}
          {filteredFlat.length === 0 ? (
            <div className="ez-card ezl-empty-box">
              <p>{isHi ? 'चयनित फ़िल्टर से कोई परिणाम नहीं मिला।' : 'No study cards match the active filters.'}</p>
              <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={clearFilters}>
                {isHi ? 'सभी फ़िल्टर हटाएँ' : 'Clear All Filters'}
              </button>
            </div>
          ) : viewLayout === 'table' ? (
            <div className="ez-card ezl-table-card">
              <div className="ezl-table-wrap">
                <table className="ezl-compact-table">
                  <thead>
                    <tr>
                      <th style={{ width: 120 }}>{isHi ? 'कोड/वर्ष' : 'Key / Era'}</th>
                      <th style={{ width: '28%' }}>{isHi ? 'शीर्षक' : 'Topic'}</th>
                      <th>{isHi ? 'परीक्षा मुख्य बिंदु एवं ट्रिक' : 'Key Facts & Exam Trick'}</th>
                      <th style={{ width: 96, textAlign: 'right' }}>{isHi ? 'स्थिति' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedTableItems.map((item) => {
                      const isKnown = knownSet.has(item.no);
                      return (
                        <tr key={item.no} onClick={() => setReaderKey(item.no)} className="ezl-table-row">
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                              <strong style={{ color: item.partColor || activeSubjectMeta.color }}>{item.displayNo}</strong>
                              {item.hot && <span className="ezl-hot-mini"><Flame size={10} /> PYQ</span>}
                            </div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 700 }}>{isHi ? item.titleHi : item.title}</div>
                            <div className="ez-muted-copy" style={{ fontSize: '0.76rem', marginTop: 2 }}>
                              {isHi ? item.clusterTitleHi : item.clusterTitle}
                            </div>
                          </td>
                          <td>
                            <div style={{ fontSize: '0.84rem' }}>{isHi ? item.summaryHi : item.summary}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--amber)', marginTop: 3, fontWeight: 600 }}>
                              💡 {isHi ? item.trickHi : item.trick}
                            </div>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <button
                              type="button"
                              className={`ezl-know-pill${isKnown ? ' checked' : ''}`}
                              onClick={(e) => { e.stopPropagation(); onToggleKnown(item.no); }}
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
              {totalTablePages > 1 && (
                <div className="ezl-table-pager">
                  <button
                    type="button"
                    className="ez-btn ez-btn-outline ez-btn-sm"
                    disabled={tablePage <= 1}
                    onClick={() => setTablePage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft size={14} /> {isHi ? 'पिछला' : 'Prev'}
                  </button>
                  <span className="ez-muted-copy" style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                    {isHi ? `पृष्ठ ${tablePage} / ${totalTablePages}` : `Page ${tablePage} of ${totalTablePages} (${filteredFlat.length} topics)`}
                  </span>
                  <button
                    type="button"
                    className="ez-btn ez-btn-outline ez-btn-sm"
                    disabled={tablePage >= totalTablePages}
                    onClick={() => setTablePage((p) => Math.min(totalTablePages, p + 1))}
                  >
                    {isHi ? 'अगला' : 'Next'} <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="ezl-stations-stack">
              {filteredGroups.map((sub) => {
                const subTotal = sub.clusters.reduce((sum, c) => sum + c.items.length, 0);
                const subKnown = sub.clusters.reduce((sum, c) => sum + c.items.filter((i) => knownSet.has(String(i.no || i.id))).length, 0);
                return (
                  <article
                    key={sub.id}
                    className="ez-card ezl-station-panel"
                    style={{ '--st-accent': sub.color || activeSubjectMeta.color }}
                  >
                    <div className="ezl-station-header">
                      <div className="ezl-sh-left">
                        <span className="ez-pyq-exam-tag" style={{ background: `${sub.color}1a`, color: sub.color }}>
                          {sub.roman} · {sub.range}
                        </span>
                        <div>
                          <h3>
                            {isHi ? sub.titleHi : sub.title}
                            <span className="ezl-muted-alt"> · {isHi ? sub.title : sub.titleHi}</span>
                          </h3>
                          <p className="ez-muted-copy" style={{ margin: '2px 0 0', fontSize: '0.84rem' }}>
                            {isHi ? sub.summaryHi : sub.summary}
                          </p>
                        </div>
                      </div>
                      <div className="ezl-sh-right">
                        <span className="ez-aqi-pill info">{subKnown}/{subTotal} {isHi ? 'पूर्ण' : 'done'}</span>
                      </div>
                    </div>

                    <div className="ezl-clusters-body">
                      {sub.clusters.map((cluster) => {
                        const isCollapsed = collapsedClusters.has(cluster.id);
                        return (
                          <div key={cluster.id} className="ezl-cluster-group">
                            <div
                              className="ezl-cluster-strip ezl-cluster-clickable"
                              role="button"
                              tabIndex={0}
                              onClick={() => toggleCluster(cluster.id)}
                              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleCluster(cluster.id); }}
                            >
                              <div className="ezl-cs-title">
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                  <strong>{isHi ? cluster.titleHi : cluster.title}</strong>
                                  <span>{cluster.rangeLabel} · {cluster.items.length} {isHi ? 'टॉपिक' : 'topics'}</span>
                                </div>
                                {isCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                              </div>
                              <div className="ezl-cs-trick">
                                <Lightbulb size={14} />
                                <span>
                                  <strong>{isHi ? 'ग्रुप ट्रिक:' : 'Group Hook:'}</strong>{' '}
                                  {isHi ? cluster.hookHi : cluster.hook}
                                </span>
                              </div>
                            </div>

                            {!isCollapsed && (
                              <div className="ezl-articles-grid">
                                {cluster.items.map((item) => {
                                  const itemKey = String(item.no || item.id);
                                  const isKnown = knownSet.has(itemKey);
                                  return (
                                    <div
                                      key={itemKey}
                                      className={`ezl-article-tile${isKnown ? ' known' : ''}`}
                                      style={{ '--art-accent': sub.color }}
                                      onClick={() => setReaderKey(itemKey)}
                                      role="button"
                                      tabIndex={0}
                                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setReaderKey(itemKey); }}
                                    >
                                      <div className="ezl-at-top">
                                        <div className="ezl-at-badges">
                                          <span className="ezl-art-badge" style={{ color: sub.color, borderColor: `${sub.color}55` }}>
                                            {item.displayNo || itemKey}
                                          </span>
                                          {item.hot && (
                                            <span className="ez-aqi-pill warn" style={{ fontSize: '0.68rem', padding: '2px 7px' }}>
                                              <Flame size={10} /> {isHi ? 'प्रमुख' : 'High-Yield'}
                                            </span>
                                          )}
                                          {item.metaTag && (
                                            <span className="ezl-meta-chip">{item.metaTag}</span>
                                          )}
                                        </div>
                                        <button
                                          type="button"
                                          className={`ezl-know-pill${isKnown ? ' checked' : ''}`}
                                          onClick={(e) => { e.stopPropagation(); onToggleKnown(itemKey); }}
                                        >
                                          {isKnown ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                                          <span>{isKnown ? (isHi ? 'याद है' : 'Known') : (isHi ? 'मार्क' : 'Mark')}</span>
                                        </button>
                                      </div>

                                      <h4 className="ezl-at-title">{isHi ? item.titleHi : item.title}</h4>
                                      <p className="ezl-at-desc">{isHi ? item.summaryHi : item.summary}</p>
                                      <div className="ezl-at-trick">
                                        <Lightbulb size={13} color="var(--amber)" style={{ flexShrink: 0, marginTop: 2 }} />
                                        <span>{isHi ? item.trickHi : item.trick}</span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Topic Reader Detail Modal */}
          {activeReaderItem && (
            <div className="ezl-modal-backdrop" onClick={() => setReaderKey(null)}>
              <div className="ez-card ezl-reader-dialog" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
                <div className="ezl-reader-head">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="ez-pyq-exam-tag" style={{ background: `${activeReaderItem.partColor || activeSubjectMeta.color}1c`, color: activeReaderItem.partColor || activeSubjectMeta.color }}>
                      {activeReaderItem.partRoman} · {isHi ? activeReaderItem.partTitleHi : activeReaderItem.partTitle}
                    </span>
                    {activeReaderItem.hot && (
                      <span className="ez-aqi-pill warn"><Flame size={12} /> High-Yield BPSC/UPSC</span>
                    )}
                  </div>
                  <button type="button" className="ez-icon-btn" onClick={() => setReaderKey(null)} aria-label="Close">
                    <X size={16} />
                  </button>
                </div>

                <div className="ezl-reader-body">
                  <h2 style={{ fontSize: '1.35rem', marginBottom: 4 }}>
                    {activeReaderItem.displayNo}
                  </h2>
                  <h3 style={{ fontSize: '1.12rem', marginBottom: 2 }}>
                    {isHi ? activeReaderItem.titleHi : activeReaderItem.title}
                  </h3>
                  <p className="ez-muted-copy" style={{ marginTop: 0, marginBottom: 14, fontSize: '0.88rem' }}>
                    {isHi ? activeReaderItem.title : activeReaderItem.titleHi}
                  </p>

                  <div className="ezl-reader-box">
                    <span className="ezl-rb-label">{isHi ? 'परीक्षा विश्लेषण एवं तथ्य' : 'Detailed Exam Fact Sheet'}</span>
                    <p>{isHi ? activeReaderItem.summaryHi : activeReaderItem.summary}</p>
                    {!isHi && (
                      <p className="ez-muted-copy" style={{ fontSize: '0.86rem', margin: '8px 0 0' }}>
                        {activeReaderItem.summaryHi}
                      </p>
                    )}
                  </div>

                  <div className="ezl-reader-trick">
                    <div className="ezl-rt-head">
                      <Lightbulb size={15} /> {isHi ? 'स्मार्ट मेमोरी ट्रिक' : 'Exam Memory Trick'}
                    </div>
                    <p style={{ margin: '4px 0 6px', fontWeight: 600 }}>
                      {isHi ? activeReaderItem.trickHi : activeReaderItem.trick}
                    </p>
                    <div className="ez-muted-copy" style={{ fontSize: '0.82rem' }}>
                      <strong>{isHi ? 'समूह संदर्भ:' : 'Cluster Hook:'}</strong>{' '}
                      {isHi ? activeReaderItem.clusterHookHi : activeReaderItem.clusterHook}
                    </div>
                  </div>
                </div>

                <div className="ezl-reader-footer">
                  <button
                    type="button"
                    className={`ez-btn ez-btn-sm ${knownSet.has(activeReaderItem.no) ? 'ez-btn-emerald' : 'ez-btn-outline'}`}
                    onClick={() => onToggleKnown(activeReaderItem.no)}
                  >
                    <CheckCircle2 size={14} />
                    {knownSet.has(activeReaderItem.no)
                      ? (isHi ? 'याद हो चुका ✓' : 'Marked as Known ✓')
                      : (isHi ? 'मुझे याद है चिह्नित करें' : 'Mark as Known')}
                  </button>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="ez-btn ez-btn-outline ez-btn-sm"
                      disabled={activeReaderIdx <= 0}
                      onClick={() => setReaderKey(allItemsInScope[activeReaderIdx - 1]?.no)}
                    >
                      <ChevronLeft size={14} /> Prev
                    </button>
                    <button
                      type="button"
                      className="ez-btn ez-btn-outline ez-btn-sm"
                      disabled={activeReaderIdx >= allItemsInScope.length - 1}
                      onClick={() => setReaderKey(allItemsInScope[activeReaderIdx + 1]?.no)}
                    >
                      Next <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
