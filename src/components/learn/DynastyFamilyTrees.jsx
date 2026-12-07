import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Crown, Lightbulb, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import { DYNASTY_TREES } from '../../data/dynastyTrees';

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

  useEffect(() => {
    if (initialSlug && DYNASTY_TREES.some((t) => t.slug === initialSlug)) {
      setSlug(initialSlug);
    }
  }, [initialSlug]);

  const activeDynasty = useMemo(
    () => DYNASTY_TREES.find((d) => d.slug === slug) || DYNASTY_TREES[0],
    [slug],
  );

  const chooseDynasty = (nextSlug) => {
    setSlug(nextSlug);
    if (onSelectSlug) onSelectSlug(nextSlug);
  };

  return (
    <div className="ezl-trees-wrap">
      {/* Dynasty Selector Strip */}
      <div className="ezl-dynasty-tabs" role="tablist" aria-label="Dynasty Family Trees">
        {DYNASTY_TREES.map((d) => {
          const active = d.slug === activeDynasty.slug;
          return (
            <button
              key={d.slug}
              type="button"
              role="tab"
              aria-selected={active}
              className={`ezl-dynasty-pill${active ? ' active' : ''}`}
              style={active ? { borderColor: d.color, background: `${d.color}14` } : undefined}
              onClick={() => chooseDynasty(d.slug)}
            >
              <span>{d.emoji}</span>
              <div>
                <strong>{isHi ? d.titleHi : d.title}</strong>
                <small>{d.period}</small>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Tree Card */}
      <DynastyTreeViewer key={activeDynasty.slug} dynasty={activeDynasty} isHi={isHi} />
    </div>
  );
}

function DynastyTreeViewer({ dynasty, isHi }) {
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
    fitToScreen();
  }, [fitToScreen]);

  const focusNode = (nid) => {
    // Expand ancestors if selected ordered node is currently hidden inside collapsed family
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
    <div className="ezl-tree-stage">
      {/* Header & Order Mnemonic */}
      <section className="ezl-paper-hero">
        <div className="ezl-tree-head">
          <div>
            <span className="ezl-part-pill" style={{ background: color }}>{dynasty.period}</span>
            <h2>{dynasty.emoji} {isHi ? dynasty.titleHi : `${dynasty.title} (${dynasty.titleHi})`}</h2>
            <p className="ezl-subcopy">{isHi ? dynasty.blurbHi : dynasty.blurb}</p>
          </div>
        </div>

        <div className="ezl-order-trick-banner">
          <Lightbulb size={17} />
          <div>
            <strong>{isHi ? 'क्रम याद रखने की ट्रिक:' : 'Order trick:'}</strong>{' '}
            <span>{isHi ? dynasty.orderTrickHi : dynasty.orderTrick}</span>
          </div>
        </div>

        {/* Horizontal Rulers Sequence Strip */}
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

      {/* Active Ruler Details Banner */}
      <div className="ezl-selected-ruler-card" style={{ borderColor: `${color}66` }} aria-live="polite">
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
        <p>{isHi ? (selectedNode.noteHi || selectedNode.note) : selectedNode.note}</p>
      </div>

      {/* Tree Mode & Zoom Controls */}
      <div className="ezl-tree-toolbar">
        <div className="ezl-mode-switch" role="group" aria-label="Chart View Mode">
          <button
            type="button"
            className={isRulersMode ? 'active' : ''}
            onClick={() => setExpanded(new Set())}
          >
            {isHi ? 'प्रमुख शासक' : 'Rulers'}
          </button>
          <button
            type="button"
            className={isFullFamily ? 'active' : ''}
            onClick={() => setExpanded(new Set(allExpandable))}
          >
            {isHi ? 'संपूर्ण वंश परिवार' : 'Full family'}
          </button>
        </div>

        <span className="ezl-tree-tip">
          {isHi ? 'किसी भी कार्ड पर टैप करें। +N से अन्य संबंधी खोलें।' : 'Tap any card for details. Tap +N under a card to reveal siblings & relatives.'}
        </span>

        <div className="ezl-zoom-btns">
          <button type="button" onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))))} aria-label="Zoom out">
            <ZoomOut size={16} />
          </button>
          <button type="button" onClick={fitToScreen} aria-label="Fit to screen">
            <Maximize2 size={15} />
          </button>
          <button type="button" onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.15).toFixed(2))))} aria-label="Zoom in">
            <ZoomIn size={16} />
          </button>
        </div>
      </div>

      {/* Dotted Graph-Paper Interactive Chart Canvas */}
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
                    strokeWidth={hot ? 3.5 : 2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                );
              })}
            </svg>

            {layout.nodes.map((item) => {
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
                      boxShadow: isSelected ? `0 0 0 3px ${color}44` : undefined,
                    }}
                    onClick={() => setSelectedId(item.id)}
                  >
                    {item.node.order && (
                      <span className="ezl-node-badge" style={{ background: color }}>{item.node.order}</span>
                    )}
                    {item.node.key && (
                      <Crown size={14} color={color} className="ezl-node-crown" aria-label="Key Ruler" />
                    )}
                    <span className="ezl-node-avatar" style={{ background: `${color}1f`, color }}>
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
                      title={item.extra > 0 ? 'Show relatives' : 'Hide extra relatives'}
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

      {/* Facts to Remember Card */}
      <section className="ezl-facts-box">
        <h4>📌 {isHi ? 'परीक्षा हेतु मुख्य स्मरणीय तथ्य' : 'Facts to Remember for Exam Day'}</h4>
        <ul>
          {(isHi ? dynasty.factsHi : dynasty.facts).map((fact, idx) => (
            <li key={idx}>{fact}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
