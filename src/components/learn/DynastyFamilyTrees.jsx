import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Crown,
  Filter,
  GitFork,
  Lightbulb,
  Maximize2,
  RotateCcw,
  Search,
  Table2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { DYNASTY_TREES } from '../../data/dynastyTrees';

const TREE_ERAS = [
  { id: 'all', en: 'All 6 Dynasties', hi: 'सभी 6 वंश' },
  { id: 'ancient', en: 'Ancient & Bihar Empires', hi: 'प्राचीन व बिहार विशेष' },
  { id: 'medieval', en: 'Sultanate & Mughal', hi: 'दिल्ली सल्तनत व मुगल' },
  { id: 'regional', en: 'Marathas & Peshwas', hi: 'मराठा एवं पेशवा' },
];

function matchDynastyEra(slug, eraId) {
  if (eraId === 'all') return true;
  if (eraId === 'ancient') return slug === 'mauryan-dynasty' || slug === 'gupta-dynasty' || slug === 'ancient-magadha-pala';
  if (eraId === 'medieval') return slug === 'delhi-sultanate' || slug === 'mughal-dynasty';
  if (eraId === 'regional') return slug === 'maratha-empire';
  return true;
}

function flattenTreeNodes(node, id = '0', out = []) {
  out.push({ id, node });
  (node.children || []).forEach((ch, idx) => flattenTreeNodes(ch, `${id}.${idx}`, out));
  return out;
}

function hasOrderedDescendant(node) {
  return Boolean(node.order) || (node.children || []).some(hasOrderedDescendant);
}

function buildVisibleTree(node, id, expandedSet, hasOrderTree, depth) {
  const kidsRaw = node.children || [];
  const defaultIdx = kidsRaw
    .map((_, i) => i)
    .filter((i) => (hasOrderTree ? hasOrderedDescendant(kidsRaw[i]) : depth < 1));

  const isExpanded = expandedSet.has(id);
  const chosenIdx = isExpanded ? kidsRaw.map((_, i) => i) : defaultIdx;
  const kids = chosenIdx.map((i) => buildVisibleTree(kidsRaw[i], `${id}.${i}`, expandedSet, hasOrderTree, depth + 1));

  const extra = isExpanded ? 0 : Math.max(0, kidsRaw.length - defaultIdx.length);
  const canExpand = kidsRaw.length > defaultIdx.length;
  const hang = kids.length >= 3 && kids.every((k) => k.kids.length === 0);

  const NODE_W = 192;
  const GAP_X = 24;
  let w = NODE_W;
  if (kids.length > 0) {
    w = hang ? 236 : Math.max(NODE_W, kids.reduce((sum, k) => sum + k.w, 0) + GAP_X * (kids.length - 1));
  }
  return { id, node, kids, extra, canExpand, hang, w };
}

function layoutTree(rootTree) {
  const nodes = [];
  const edges = [];
  const NODE_W = 192;
  const NODE_H = 96;
  const GAP_X = 24;
  const GAP_Y = 64;

  function place(item, leftX, topY, parentId) {
    const base = { id: item.id, node: item.node, parent: parentId, extra: item.extra, canExpand: item.canExpand };
    if (item.kids.length === 0) {
      nodes.push({ ...base, x: leftX, y: topY });
      return { center: leftX + NODE_W / 2, bottom: topY + NODE_H };
    }

    if (item.hang) {
      nodes.push({ ...base, x: leftX, y: topY });
      const spineX = leftX + 18;
      let curY = topY + NODE_H + 18;
      let prevSpineY = topY + NODE_H;
      item.kids.forEach((child) => {
        nodes.push({
          id: child.id,
          node: child.node,
          x: leftX + 42,
          y: curY,
          parent: item.id,
          extra: child.extra,
          canExpand: child.canExpand,
        });
        const midY = curY + NODE_H / 2;
        edges.push({ from: item.id, to: child.id, d: `M${spineX} ${prevSpineY} V${midY} H${leftX + 42}` });
        prevSpineY = midY;
        curY += NODE_H + 16;
      });
      return { center: leftX + NODE_W / 2, bottom: curY - 10 };
    }

    const childrenSpan = item.kids.reduce((s, k) => s + k.w, 0) + GAP_X * (item.kids.length - 1);
    let cursorX = leftX + (item.w - childrenSpan) / 2;
    const childY = topY + NODE_H + GAP_Y;
    const centers = [];
    let maxBottom = topY + NODE_H;

    item.kids.forEach((child) => {
      const res = place(child, cursorX, childY, item.id);
      centers.push(res.center);
      maxBottom = Math.max(maxBottom, res.bottom);
      cursorX += child.w + GAP_X;
    });

    const parentCenter = (centers[0] + centers[centers.length - 1]) / 2;
    nodes.push({ ...base, x: parentCenter - NODE_W / 2, y: topY });

    const midElbowY = topY + NODE_H + GAP_Y / 2;
    item.kids.forEach((child, idx) => {
      edges.push({
        from: item.id,
        to: child.id,
        d: `M${parentCenter} ${topY + NODE_H} V${midElbowY} H${centers[idx]} V${childY}`,
      });
    });

    return { center: parentCenter, bottom: maxBottom };
  }

  const bounds = place(rootTree, 16, 16, null);
  return {
    nodes,
    edges,
    width: rootTree.w + 32,
    height: bounds.bottom + 28,
  };
}

function orderSortRank(orderStr) {
  const digits = Number(String(orderStr).replace(/\D/g, '')) || 0;
  return (/^[A-Za-z]/.test(String(orderStr)) ? 1000 : 0) + digits;
}

function collectExpandableIds(node, id = '0', out = []) {
  if (node.children?.length) {
    out.push(id);
    node.children.forEach((c, idx) => collectExpandableIds(c, `${id}.${idx}`, out));
  }
  return out;
}

function getInitials(name) {
  return String(name || '')
    .split(/\s+/)
    .filter((w) => w && !w.startsWith('('))
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

export default function DynastyFamilyTrees({
  lang = 'en',
  initialSlug = null,
  onSelectSlug,
}) {
  const isHi = lang === 'hi';
  const [slug, setSlug] = useState(initialSlug || DYNASTY_TREES[0].slug);
  const [eraFilter, setEraFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('chart'); // 'chart' | 'table'
  const [keyOnly, setKeyOnly] = useState(false);

  useEffect(() => {
    if (initialSlug && DYNASTY_TREES.some((t) => t.slug === initialSlug)) {
      setSlug(initialSlug);
    }
  }, [initialSlug]);

  const filteredDynasties = useMemo(
    () => DYNASTY_TREES.filter((d) => matchDynastyEra(d.slug, eraFilter)),
    [eraFilter],
  );

  const activeDynasty = useMemo(
    () => filteredDynasties.find((d) => d.slug === slug) || filteredDynasties[0] || DYNASTY_TREES[0],
    [filteredDynasties, slug],
  );

  // Global cross-dynasty ruler/fact search hits
  const globalSearchHits = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    const hits = [];
    for (const dyn of filteredDynasties) {
      const nodes = flattenTreeNodes(dyn.root, '0');
      for (const { id, node } of nodes) {
        if (keyOnly && !node.key) continue;
        const hay = `${node.name} ${node.nameHi || ''} ${node.years || ''} ${node.rel || ''} ${node.note || ''} ${node.noteHi || ''} ${dyn.title}`.toLowerCase();
        if (hay.includes(q)) {
          hits.push({ dynasty: dyn, nodeId: id, node });
        }
      }
    }
    return hits;
  }, [search, filteredDynasties, keyOnly]);

  const chooseDynasty = (nextSlug) => {
    setSlug(nextSlug);
    if (onSelectSlug) onSelectSlug(nextSlug);
  };

  return (
    <div className="ezl-section-stack">
      {/* Unified Search & Era Filter Header Card */}
      <section className="ez-card ezl-filter-hero">
        <div className="ez-pyq-hero-head">
          <div>
            <span className="ez-aqi-pill info">
              <GitFork size={13} /> {isHi ? 'राजवंश वंशावली व क्रमिक शासक चार्ट' : 'Interactive Lineage Charts · Chronological History'}
            </span>
            <h1 className="ez-pyq-title">
              {isHi ? 'भारतीय राजवंशों के परिवार वृक्ष' : 'Dynasty Family Trees & Rulers Explorer'}
            </h1>
            <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.86rem' }}>
              {isHi
                ? 'शासक का नाम, युद्ध (पानीपत, कलिंग, बक्सर) या कालखंड से खोजें — और वंशावली या तालिका में देखें।'
                : 'Search across any emperor, governor, battle, or university (Nalanda, Vikramshila, Panipat) or switch between Visual Chart & Exam Table.'}
            </p>
          </div>
          <div className="ezl-segmented-mini" role="group" aria-label="Dynasty View Switch">
            <button type="button" className={viewMode === 'chart' ? 'active' : ''} onClick={() => setViewMode('chart')}>
              <GitFork size={13} /> {isHi ? 'वंश चार्ट' : 'Tree Chart'}
            </button>
            <button type="button" className={viewMode === 'table' ? 'active' : ''} onClick={() => setViewMode('table')}>
              <Table2 size={13} /> {isHi ? 'तुलना तालिका' : 'Ruler Table'}
            </button>
          </div>
        </div>

        {/* Dynasty Filter Pills */}
        <div className="ez-pyq-exam-strip" role="tablist" aria-label="Filter Dynasties by Era">
          {filteredDynasties.map((d) => {
            const active = d.slug === activeDynasty.slug;
            return (
              <button
                key={d.slug}
                type="button"
                role="tab"
                aria-selected={active}
                className={`ez-pyq-exam-pill${active ? ' active' : ''}`}
                onClick={() => chooseDynasty(d.slug)}
              >
                <span>{isHi ? d.titleHi : d.title}</span>
                <span className="ez-pyq-pill-badge">{d.period.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Multi-Facet Search & Filter Controls */}
        <div className="ezl-facet-filters" style={{ gridTemplateColumns: '1.6fr 1fr auto' }}>
          <div className="ez-search-box">
            <Search size={15} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isHi ? 'शासक, युद्ध, नालंदा, बक्सर, चाणक्य खोजें…' : 'Search ruler, war, university, or keyword (e.g. Ashoka, Sher Shah, Panipat)…'}
            />
            {search && (
              <button type="button" className="ez-icon-btn" style={{ width: 26, height: 26 }} onClick={() => setSearch('')} aria-label="Clear">
                <X size={13} />
              </button>
            )}
          </div>

          <select
            className="ez-pyq-select"
            value={eraFilter}
            onChange={(e) => setEraFilter(e.target.value)}
            aria-label="Filter by Historical Period"
          >
            {TREE_ERAS.map((er) => (
              <option key={er.id} value={er.id}>{isHi ? er.hi : er.en}</option>
            ))}
          </select>

          <label className="ezl-checkbox-chip">
            <input type="checkbox" checked={keyOnly} onChange={(e) => setKeyOnly(e.target.checked)} />
            <span><Crown size={13} /> {isHi ? 'केवल मुख्य शासक' : 'Key Rulers Only'}</span>
          </label>
        </div>

        {/* Live Global Search Results Drawer if typing */}
        {search.trim() && (
          <div className="ezl-search-results-box">
            <div className="ezl-sr-head">
              <Filter size={13} />
              <span>
                {globalSearchHits.length} {isHi ? 'शासक मिले:' : 'matching ruler(s) across dynasties:'}
              </span>
              <button type="button" className="ezl-text-reset-btn" onClick={() => setSearch('')}>
                <RotateCcw size={12} /> Clear search
              </button>
            </div>
            {globalSearchHits.length === 0 ? (
              <p className="ez-muted-copy" style={{ margin: '6px 0 0', fontSize: '0.84rem' }}>
                No matching ruler or historical fact found.
              </p>
            ) : (
              <div className="ezl-sr-grid">
                {globalSearchHits.slice(0, 8).map((h) => (
                  <button
                    key={`${h.dynasty.slug}_${h.nodeId}`}
                    type="button"
                    className="ezl-sr-item"
                    onClick={() => {
                      chooseDynasty(h.dynasty.slug);
                      setSearch('');
                    }}
                  >
                    <div className="ezl-sr-top">
                      <strong>{isHi && h.node.nameHi ? h.node.nameHi : h.node.name}</strong>
                      <span className="ez-pyq-exam-tag" style={{ background: `${h.dynasty.color}1c`, color: h.dynasty.color }}>
                        {isHi ? h.dynasty.titleHi : h.dynasty.title}
                      </span>
                    </div>
                    <small>{h.node.years || h.node.rel} · {(isHi ? (h.node.noteHi || h.node.note) : h.node.note || '').slice(0, 90)}</small>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Main Active Dynasty Content */}
      <DynastyTreeViewer
        key={activeDynasty.slug}
        dynasty={activeDynasty}
        isHi={isHi}
        viewMode={viewMode}
        keyOnly={keyOnly}
      />
    </div>
  );
}

function DynastyTreeViewer({ dynasty, isHi, viewMode, keyOnly }) {
  const { root, color } = dynasty;
  const hasOrderTree = useMemo(() => hasOrderedDescendant(root), [root]);
  const allExpandable = useMemo(() => collectExpandableIds(root, '0'), [root]);

  const [expanded, setExpanded] = useState(() => new Set());
  const [selectedId, setSelectedId] = useState('0');
  const [zoom, setZoom] = useState(1);
  const scrollBoxRef = useRef(null);

  const visibleTree = useMemo(
    () => buildVisibleTree(root, '0', expanded, hasOrderTree, 0),
    [root, expanded, hasOrderTree],
  );
  const layout = useMemo(() => layoutTree(visibleTree), [visibleTree]);
  const nodeMap = useMemo(() => new Map(layout.nodes.map((n) => [n.id, n])), [layout]);

  const allFlatNodes = useMemo(() => {
    const raw = flattenTreeNodes(root, '0');
    return keyOnly ? raw.filter((r) => r.node.key || r.node.order) : raw;
  }, [root, keyOnly]);

  const orderedRulers = useMemo(() => {
    const arr = [];
    const walk = (n, nid) => {
      if (n.order) arr.push({ id: nid, node: n });
      (n.children || []).forEach((ch, idx) => walk(ch, `${nid}.${idx}`));
    };
    walk(root, '0');
    return arr.sort((a, b) => orderSortRank(a.node.order) - orderSortRank(b.node.order));
  }, [root]);

  const lineageSet = useMemo(() => {
    const s = new Set();
    let cur = nodeMap.get(selectedId);
    while (cur) {
      s.add(cur.id);
      cur = cur.parent ? nodeMap.get(cur.parent) : null;
    }
    return s;
  }, [selectedId, nodeMap]);

  const fitToScreen = useCallback(() => {
    const box = scrollBoxRef.current;
    if (!box || !box.clientWidth) return;
    const fit = Math.min(1, Math.max(0.65, (box.clientWidth - 16) / layout.width));
    setZoom(Number(fit.toFixed(2)));
    const rootNode = layout.nodes.find((n) => n.id === '0');
    if (rootNode) {
      box.scrollTo({ left: Math.max(0, (rootNode.x + 96) * fit - box.clientWidth / 2), top: 0 });
    }
  }, [layout]);

  useEffect(() => {
    if (viewMode === 'chart') fitToScreen();
  }, [fitToScreen, viewMode]);

  const focusNode = (nid) => {
    const parts = nid.split('.');
    const needed = new Set(expanded);
    let prefix = parts[0];
    let changed = false;
    for (let i = 1; i < parts.length; i += 1) {
      if (!needed.has(prefix)) {
        needed.add(prefix);
        changed = true;
      }
      prefix = `${prefix}.${parts[i]}`;
    }
    if (changed) setExpanded(needed);
    setSelectedId(nid);

    const pos = nodeMap.get(nid);
    const box = scrollBoxRef.current;
    if (pos && box) {
      box.scrollTo({
        left: Math.max(0, (pos.x + 96) * zoom - box.clientWidth / 2),
        top: Math.max(0, pos.y * zoom - 40),
        behavior: 'smooth',
      });
    }
  };

  const toggleNodeExpand = (nid) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(nid)) next.delete(nid);
      else next.add(nid);
      return next;
    });
  };

  const selectedNode = nodeMap.get(selectedId)?.node || root;
  const isRulersMode = expanded.size === 0;
  const isFullFamily = allExpandable.length > 0 && allExpandable.every((id) => expanded.has(id));

  return (
    <div className="ezl-section-stack">
      {/* Dynasty Summary & Order Trick Banner */}
      <section className="ez-card" style={{ borderLeft: `5px solid ${color}` }}>
        <div className="ez-pyq-hero-head">
          <div>
            <span className="ez-pyq-exam-tag" style={{ background: `${color}1a`, color }}>
              {dynasty.period}
            </span>
            <h2 style={{ margin: '6px 0 4px', fontSize: '1.28rem' }}>
              {isHi ? dynasty.titleHi : `${dynasty.title} (${dynasty.titleHi})`}
            </h2>
            <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.88rem', maxWidth: '72ch' }}>
              {isHi ? dynasty.blurbHi : dynasty.blurb}
            </p>
          </div>
        </div>

        <div className="ezl-reader-trick" style={{ marginTop: 12 }}>
          <div className="ezl-rt-head">
            <Lightbulb size={15} /> {isHi ? 'क्रम याद रखने की ट्रिक:' : 'Chronological Order Trick:'}
          </div>
          <p style={{ margin: '4px 0 0', fontWeight: 600, fontSize: '0.88rem' }}>
            {isHi ? dynasty.orderTrickHi : dynasty.orderTrick}
          </p>
        </div>

        {orderedRulers.length > 1 && (
          <div className="ezl-ruler-road-wrap">
            <div className="ezl-road-caption">{isHi ? dynasty.roadTitleHi : dynasty.roadTitle}</div>
            <div className="ezl-ruler-road">
              <ol className="ezl-ruler-ol">
                {orderedRulers.map((item, idx) => (
                  <li key={item.id} className="ezl-ruler-step">
                    {idx < orderedRulers.length - 1 && (
                      <span className="ezl-ruler-connector" style={{ background: `${color}55` }} aria-hidden="true" />
                    )}
                    <button
                      type="button"
                      className={`ezl-ruler-dot${selectedId === item.id ? ' active' : ''}`}
                      style={{ background: color }}
                      onClick={() => focusNode(item.id)}
                    >
                      {item.node.order}
                    </button>
                    <span className="ezl-ruler-name">
                      {(isHi && item.node.nameHi ? item.node.nameHi : item.node.name).replace(/\s*\(.*\)/, '')}
                    </span>
                    {item.node.years && <small className="ezl-ruler-yr">{item.node.years}</small>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </section>

      {viewMode === 'table' ? (
        /* COMPARISON TABLE VIEW */
        <section className="ez-card ezl-table-card">
          <div className="ezl-table-scroll">
            <table className="ezl-data-table">
              <thead>
                <tr>
                  <th style={{ width: 68 }}>Order</th>
                  <th style={{ width: 210 }}>{isHi ? 'शासक / सदस्य' : 'Ruler / Historical Figure'}</th>
                  <th style={{ width: 135 }}>{isHi ? 'शासन काल' : 'Period'}</th>
                  <th style={{ width: 145 }}>{isHi ? 'संबंध / भूमिका' : 'Lineage / Role'}</th>
                  <th>{isHi ? 'मुख्य परीक्षा तथ्य' : 'Exam Highlights'}</th>
                </tr>
              </thead>
              <tbody>
                {allFlatNodes.map(({ id, node }) => (
                  <tr
                    key={id}
                    className={`ezl-clickable-row${selectedId === id ? ' selected' : ''}`}
                    onClick={() => setSelectedId(id)}
                  >
                    <td>
                      {node.order ? (
                        <span className="ez-pyq-exam-tag" style={{ background: color, color: '#fff' }}>{node.order}</span>
                      ) : (
                        <span className="ez-muted-copy">—</span>
                      )}
                    </td>
                    <td>
                      <strong className="ezl-tbl-title">{isHi && node.nameHi ? node.nameHi : node.name}</strong>
                      {node.key && <span className="ezl-pyq-mini-dot" style={{ marginLeft: 6 }}>KEY</span>}
                    </td>
                    <td style={{ fontSize: '0.82rem', fontWeight: 600 }}>{node.years || '—'}</td>
                    <td style={{ fontSize: '0.81rem', color: 'var(--muted)' }}>{isHi ? (node.relHi || node.rel) : (node.rel || '—')}</td>
                    <td style={{ fontSize: '0.83rem' }}>{isHi ? (node.noteHi || node.note) : node.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        /* VISUAL INTERACTIVE LINEAGE CHART */
        <>
          <section className="ez-card" style={{ borderColor: `${color}66` }} aria-live="polite">
            <div className="ezl-src-top">
              {selectedNode.order && (
                <span className="ezl-src-order" style={{ background: color }}>{selectedNode.order}</span>
              )}
              <h3>{isHi && selectedNode.nameHi ? selectedNode.nameHi : selectedNode.name}</h3>
              {selectedNode.years && (
                <span className="ezl-src-years" style={{ background: color }}>{selectedNode.years}</span>
              )}
              {(isHi ? selectedNode.relHi || selectedNode.rel : selectedNode.rel) && (
                <span className="ezl-src-rel">{isHi ? (selectedNode.relHi || selectedNode.rel) : selectedNode.rel}</span>
              )}
            </div>
            <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.9rem' }}>
              {isHi ? (selectedNode.noteHi || selectedNode.note) : selectedNode.note}
            </p>
          </section>

          <div className="ezl-tree-toolbar">
            <div className="ezl-segmented-mini" role="group" aria-label="Chart View Mode">
              <button type="button" className={isRulersMode ? 'active' : ''} onClick={() => setExpanded(new Set())}>
                {isHi ? 'मुख्य शासक' : 'Rulers Focus'}
              </button>
              <button type="button" className={isFullFamily ? 'active' : ''} onClick={() => setExpanded(new Set(allExpandable))}>
                {isHi ? 'संपूर्ण परिवार' : 'Full Family'}
              </button>
            </div>

            <span className="ez-muted-copy" style={{ fontSize: '0.8rem' }}>
              {isHi ? 'कार्ड चुनें या +N से संबंधी खोलें।' : 'Select any node to trace lineage, or click +N to expand relatives.'}
            </span>

            <div className="ezl-zoom-btns">
              <button type="button" className="ez-icon-btn" onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))))} aria-label="Zoom out">
                <ZoomOut size={15} />
              </button>
              <button type="button" className="ez-icon-btn" onClick={fitToScreen} aria-label="Fit to screen">
                <Maximize2 size={14} />
              </button>
              <button type="button" className="ez-icon-btn" onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.15).toFixed(2))))} aria-label="Zoom in">
                <ZoomIn size={15} />
              </button>
            </div>
          </div>

          <div ref={scrollBoxRef} className="ezl-tree-canvas-box" tabIndex={0}>
            <div className="ezl-tree-sizer" style={{ width: layout.width * zoom, height: layout.height * zoom }}>
              <div
                className="ezl-tree-stage-inner"
                style={{ width: layout.width, height: layout.height, transform: `scale(${zoom})` }}
              >
                <svg className="ezl-tree-svg" width={layout.width} height={layout.height} fill="none" aria-hidden="true">
                  {layout.edges.map((edge) => {
                    const hot = lineageSet.has(edge.to);
                    return (
                      <path
                        key={edge.to}
                        d={edge.d}
                        stroke={hot ? color : `${color}55`}
                        strokeWidth={hot ? 3.5 : 2.2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    );
                  })}
                </svg>

                {layout.nodes.map((item) => {
                  if (keyOnly && !item.node.key && !item.node.order && item.id !== '0') return null;
                  const isSelected = selectedId === item.id;
                  const onLineage = lineageSet.has(item.id);
                  const labelName = isHi && item.node.nameHi ? item.node.nameHi : item.node.name;
                  const initials = getInitials(item.node.name);
                  return (
                    <div key={item.id} className="ezl-tree-node-slot" style={{ left: item.x, top: item.y, width: 192, height: 96 }}>
                      <button
                        type="button"
                        className={`ezl-tree-card${isSelected ? ' selected' : ''}${onLineage ? ' on-lineage' : ''}`}
                        style={{
                          borderColor: onLineage || item.node.key ? color : 'var(--border)',
                          boxShadow: isSelected ? `0 0 0 3px ${color}40` : undefined,
                        }}
                        onClick={() => setSelectedId(item.id)}
                      >
                        {item.node.order && (
                          <span className="ezl-node-badge" style={{ background: color }}>{item.node.order}</span>
                        )}
                        {item.node.key && (
                          <Crown size={13} color={color} className="ezl-node-crown" aria-label="Key Ruler" />
                        )}
                        <span className="ezl-node-avatar" style={{ background: `${color}1d`, color }}>
                          {initials}
                        </span>
                        <strong className="ezl-node-title">{labelName}</strong>
                        {item.node.years && <small className="ezl-node-years">{item.node.years}</small>}
                      </button>

                      {item.canExpand && (
                        <button
                          type="button"
                          className="ezl-node-expand-btn"
                          onClick={(e) => { e.stopPropagation(); toggleNodeExpand(item.id); }}
                        >
                          {item.extra > 0 ? `+${item.extra}` : '−'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Facts Summary Card */}
      <section className="ez-card">
        <h4 style={{ margin: '0 0 10px', fontSize: '0.96rem' }}>
          {isHi ? 'परीक्षा हेतु मुख्य स्मरणीय तथ्य' : 'Exam Highlights to Remember'}
        </h4>
        <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6, fontSize: '0.86rem', color: 'var(--text-soft)' }}>
          {(isHi ? dynasty.factsHi : dynasty.facts).map((fact, idx) => (
            <li key={idx}>{fact}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
