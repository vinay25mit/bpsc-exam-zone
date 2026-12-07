import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Crown,
  Filter,
  List,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  EMPIRE_META_BY_ID,
  EMPIRES_DATA,
  HISTORICAL_CITIES,
  HISTORICAL_RIVERS,
  INDIA_COAST_OUTLINE,
  MAP_ERAS,
  MAP_HEIGHT,
  MAP_WIDTH,
  polygonToPath,
  polylineToPath,
  projectLatLng,
  REGION_POLYGONS,
  SRI_LANKA_OUTLINE,
} from '../../data/empireMapData';

const ERA_FILTERS = [
  { id: 'all', en: 'All Historical Eras (350 BCE–1857)', hi: 'सभी कालखंड (350 ई.पू.–1857)' },
  { id: 'ancient', en: 'Ancient India (Nanda, Maurya, Gupta...)', hi: 'प्राचीन भारत (नंद, मौर्य, गुप्त)' },
  { id: 'classical', en: 'Classical & Regional (Harsha, Pala, Chola...)', hi: 'पूर्व-मध्यकाल (हर्ष, पाल, चोल)' },
  { id: 'medieval', en: 'Sultanate & Vijayanagara', hi: 'दिल्ली सल्तनत व विजयनगर' },
  { id: 'modern', en: 'Sur (Sher Shah), Mughal, Maratha & Sikh', hi: 'सूर, मुगल, मराठा व सिख' },
];

function formatHistoricalYear(year, isHi) {
  if (year < 0) return isHi ? `${Math.abs(year)} ई.पू.` : `${Math.abs(year)} BCE`;
  return isHi ? `${year} ई.` : `${year} CE`;
}

function getLatestStage(empire, year) {
  let active = empire.stages[0];
  for (const st of empire.stages) {
    if (st.year <= year) active = st;
  }
  return active;
}

export default function EmpireMapExplorer({ lang = 'en' }) {
  const isHi = lang === 'hi';
  const [year, setYear] = useState(-261);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [selectedEmpireId, setSelectedEmpireId] = useState(null);
  const [hoveredEmpire, setHoveredEmpire] = useState(null);

  // Search & Filters
  const [search, setSearch] = useState('');
  const [eraFilter, setEraFilter] = useState('all');
  const [biharOnly, setBiharOnly] = useState(false);
  const [inspectorTab, setInspectorTab] = useState('active'); // 'active' | 'directory'

  useEffect(() => {
    if (!playing) return undefined;
    const id = window.setInterval(() => {
      setYear((prev) => {
        const next = prev + Math.round(12 * speed);
        return next > 1857 ? -345 : next;
      });
    }, 300);
    return () => window.clearInterval(id);
  }, [playing, speed]);

  // Filter directory of all 17 empires cleanly
  const matchingCatalogEmpires = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EMPIRES_DATA.filter((emp) => {
      const meta = EMPIRE_META_BY_ID[emp.id] || {};
      if (eraFilter !== 'all' && meta.era !== eraFilter) return false;
      if (biharOnly && !meta.biharFocus) return false;
      if (q) {
        const hay = `${emp.name} ${emp.nameHi} ${emp.capital.name} ${emp.summary} ${emp.summaryHi} ${emp.rulers.map((r) => `${r.name} ${r.fact}`).join(' ')} ${emp.stages.map((s) => `${s.caption} ${s.captured}`).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, eraFilter, biharOnly]);

  const allowedIds = useMemo(() => new Set(matchingCatalogEmpires.map((e) => e.id)), [matchingCatalogEmpires]);

  const activeEmpires = useMemo(() => {
    return EMPIRES_DATA
      .filter((emp) => year >= emp.from && year <= emp.to && allowedIds.has(emp.id))
      .map((emp) => {
        const stage = getLatestStage(emp, year);
        const currentRuler = emp.rulers.find((r) => year >= r.from && year <= r.to) || emp.rulers[emp.rulers.length - 1];
        return { ...emp, activeStage: stage, currentRuler };
      });
  }, [year, allowedIds]);

  const inspectedEmpire = useMemo(() => {
    if (selectedEmpireId) {
      const hit = activeEmpires.find((e) => e.id === selectedEmpireId);
      if (hit) return hit;
    }
    return activeEmpires[0] || null;
  }, [activeEmpires, selectedEmpireId]);

  const coastPath = useMemo(() => polygonToPath(INDIA_COAST_OUTLINE), []);
  const slPath = useMemo(() => polygonToPath(SRI_LANKA_OUTLINE), []);
  const tropicY = useMemo(() => projectLatLng(23.5, 78)[1], []);
  const gridLats = useMemo(() => [10, 15, 20, 25, 30, 35].map((lat) => ({ lat, y: projectLatLng(lat, 78)[1] })), []);
  const gridLngs = useMemo(() => [65, 70, 75, 80, 85, 90, 95].map((lng) => ({ lng, x: projectLatLng(20, lng)[0] })), []);

  const jumpToEmpire = (emp) => {
    setPlaying(false);
    const meta = EMPIRE_META_BY_ID[emp.id];
    setYear(meta?.peakYear ?? emp.from);
    setSelectedEmpireId(emp.id);
    setInspectorTab('active');
  };

  return (
    <div className="ezl-section-stack">
      {/* Control Header & Filter Toolbar */}
      <section className="ez-card ezl-filter-hero">
        <div className="ez-pyq-hero-head">
          <div>
            <span className="ez-aqi-pill good">
              <Compass size={13} /> {isHi ? 'ऐतिहासिक मानचित्र · 400 ई.पू. से 1857 ई.' : 'Interactive Cartography · 400 BCE – 1857 CE'}
            </span>
            <h1 className="ez-pyq-title">
              {isHi ? 'भारत का ऐतिहासिक साम्राज्य मानचित्र' : 'Empires of India Timeline Map'}
            </h1>
            <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.86rem' }}>
              {isHi
                ? 'समयरेखा स्लाइडर चलाएँ, राजधानी व विजित क्षेत्र क्लिक करें या किसी भी साम्राज्य/शासक को खोजें।'
                : 'Play the historical timeline, filter by era or Bihar heritage, and click any region to inspect rulers & conquests.'}
            </p>
          </div>

          <div className="ezl-clock-box">
            <span className="ez-muted-copy" style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase' }}>
              {isHi ? 'चयनित वर्ष' : 'Timeline Year'}
            </span>
            <strong className="ezl-clock-year">{formatHistoricalYear(year, isHi)}</strong>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={() => setPlaying((p) => !p)}>
                {playing ? <Pause size={13} /> : <Play size={13} />}
                {playing ? (isHi ? 'रोकें' : 'Pause') : (isHi ? 'चलाएँ' : 'Play')}
              </button>
              <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => setSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))}>
                {speed}x
              </button>
              <button
                type="button"
                className="ez-icon-btn"
                style={{ width: 32, height: 32 }}
                onClick={() => { setPlaying(false); setYear(-345); setSelectedEmpireId(null); }}
                aria-label="Reset Year"
              >
                <RotateCcw size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* Search & Filter Row */}
        <div className="ezl-facet-filters" style={{ gridTemplateColumns: '1.5fr 1.2fr auto' }}>
          <div className="ez-search-box">
            <Search size={15} />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (e.target.value.trim()) setInspectorTab('directory');
              }}
              placeholder={isHi ? 'साम्राज्य, शासक, राजधानी (जैसे सासाराम, पाटलिपुत्र, चोल) खोजें…' : 'Search empire, king, capital, or war (e.g. Sasaram, Pataliputra, Akbar)…'}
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
            onChange={(e) => {
              setEraFilter(e.target.value);
              const first = EMPIRES_DATA.find((emp) => e.target.value === 'all' || EMPIRE_META_BY_ID[emp.id]?.era === e.target.value);
              if (first && (year < first.from || year > first.to)) {
                setYear(EMPIRE_META_BY_ID[first.id]?.peakYear ?? first.from);
              }
            }}
            aria-label="Filter Empires by Era"
          >
            {ERA_FILTERS.map((ef) => (
              <option key={ef.id} value={ef.id}>{isHi ? ef.hi : ef.en}</option>
            ))}
          </select>

          <label className="ezl-checkbox-chip">
            <input type="checkbox" checked={biharOnly} onChange={(e) => setBiharOnly(e.target.checked)} />
            <span>{isHi ? 'बिहार केंद्रित साम्राज्य' : 'Bihar / Magadha Focus'}</span>
          </label>
        </div>

        {/* Scrubber + Era Milestones */}
        <div className="ezl-scrubber-panel">
          <input
            type="range"
            min={-350}
            max={1857}
            value={year}
            onChange={(e) => { setPlaying(false); setYear(Number(e.target.value)); }}
            aria-label="Historical Year Scrubber"
          />
          <div className="ez-pyq-exam-strip">
            {MAP_ERAS.map((era) => {
              const active = Math.abs(year - era.year) <= 15;
              return (
                <button
                  key={era.year}
                  type="button"
                  className={`ez-pyq-exam-pill${active ? ' active' : ''}`}
                  style={{ padding: '5px 11px', fontSize: '0.75rem' }}
                  onClick={() => { setPlaying(false); setYear(era.year); setSelectedEmpireId(null); setInspectorTab('active'); }}
                >
                  {isHi ? era.labelHi : era.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Split Cartographic Canvas + Inspector */}
      <div className="ezl-map-workspace">
        <section className="ez-card ezl-map-stage-card">
          <div className="ezl-map-badges-bar">
            {activeEmpires.length === 0 ? (
              <span className="ez-aqi-pill info">
                {formatHistoricalYear(year, isHi)} · {isHi ? 'कोई मेल खाता साम्राज्य सक्रिय नहीं — मानचित्र या डायरेक्टरी से वर्ष चुनें' : 'No matching empire active in this year — click Directory tab or scrub timeline'}
              </span>
            ) : (
              activeEmpires.map((emp) => (
                <button
                  key={emp.id}
                  type="button"
                  className={`ezl-emp-pill${inspectedEmpire?.id === emp.id ? ' active' : ''}`}
                  style={{ borderColor: inspectedEmpire?.id === emp.id ? emp.color : 'var(--border)' }}
                  onClick={() => { setSelectedEmpireId(emp.id); setInspectorTab('active'); }}
                >
                  <span className="ezl-emp-swatch" style={{ background: emp.color }} />
                  <span>{isHi ? emp.nameHi : emp.name}</span>
                </button>
              ))
            )}
          </div>

          <div className="ezl-svg-wrap">
            <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="ezl-atlas-svg" role="img" aria-label="Historical Atlas of India">
              <defs>
                <radialGradient id="atlasSea" cx="50%" cy="62%" r="65%">
                  <stop offset="0%" stopColor="rgba(59, 130, 246, 0.05)" />
                  <stop offset="100%" stopColor="rgba(30, 64, 175, 0.11)" />
                </radialGradient>
                <clipPath id="india-subcontinent-clip">
                  <path d={coastPath} />
                </clipPath>
              </defs>

              {/* Sea Backplate */}
              <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#atlasSea)" rx="14" />

              {/* Subtle Cartographic Graticule Grid */}
              {gridLats.map((g) => (
                <g key={`lat_${g.lat}`}>
                  <line x1="0" y1={g.y} x2={MAP_WIDTH} y2={g.y} className="ezl-graticule" />
                  <text x="10" y={g.y - 3} className="ezl-grat-lbl">{g.lat}°N</text>
                </g>
              ))}
              {gridLngs.map((g) => (
                <g key={`lng_${g.lng}`}>
                  <line x1={g.x} y1="0" x2={g.x} y2={MAP_HEIGHT} className="ezl-graticule" />
                  <text x={g.x + 3} y="14" className="ezl-grat-lbl">{g.lng}°E</text>
                </g>
              ))}

              {/* Tropic of Cancer Dashed Line */}
              <line x1="20" y1={tropicY} x2={MAP_WIDTH - 20} y2={tropicY} className="ezl-tropic-line" />
              <text x="26" y={tropicY - 5} className="ezl-tropic-lbl">23.5°N Tropic of Cancer</text>

              {/* Sea Legends */}
              <text x="72" y="476" className="ezl-sea-title">ARABIAN SEA</text>
              <text x="415" y="458" className="ezl-sea-title">BAY OF BENGAL</text>

              {/* Land Base */}
              <path d={coastPath} className="ezl-land-fill" />
              <path d={slPath} className="ezl-land-fill" />

              {/* Empire Territories Clipped Cleanly Inside Coastline */}
              <g clipPath="url(#india-subcontinent-clip)">
                {activeEmpires.map((emp) => {
                  const isSelected = inspectedEmpire?.id === emp.id;
                  return (
                    <g
                      key={emp.id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => { setSelectedEmpireId(emp.id); setInspectorTab('active'); }}
                      onMouseEnter={() => setHoveredEmpire(emp)}
                      onMouseLeave={() => setHoveredEmpire(null)}
                    >
                      {emp.activeStage.regions.map((regKey) => {
                        const pts = REGION_POLYGONS[regKey];
                        if (!pts) return null;
                        return (
                          <path
                            key={`${emp.id}_${regKey}`}
                            d={polygonToPath(pts)}
                            fill={emp.color}
                            fillOpacity={isSelected ? 0.52 : 0.32}
                            stroke={emp.color}
                            strokeOpacity={isSelected ? 0.45 : 0.16}
                            strokeWidth="0.7"
                          />
                        );
                      })}
                    </g>
                  );
                })}

                {/* Crisp Rivers inside landmass */}
                {HISTORICAL_RIVERS.map((riv) => (
                  <path key={riv.id} d={polylineToPath(riv.pts)} className="ezl-river-stroke" />
                ))}
              </g>

              {/* Crisp Outer Coastline Ink Contour Drawn On Top */}
              <path d={coastPath} fill="none" className="ezl-coast-stroke" />
              <path d={slPath} fill="none" className="ezl-coast-stroke" />

              {/* Major Cities */}
              {HISTORICAL_CITIES.map((c) => {
                const [cx, cy] = projectLatLng(c.lat, c.lng);
                return (
                  <g key={c.name} className="ezl-city-pin">
                    <circle cx={cx} cy={cy} r="2.8" />
                    <text x={cx + 5} y={cy + 3}>{isHi ? c.nameHi.split(' ')[0] : c.name.split(' ')[0]}</text>
                  </g>
                );
              })}

              {/* Capital Halo Pins + Event Markers */}
              {activeEmpires.map((emp) => {
                const [capX, capY] = projectLatLng(emp.capital.at[0], emp.capital.at[1]);
                const evt = emp.activeStage?.event;
                const evtPos = evt ? projectLatLng(evt.at[0], evt.at[1]) : null;
                return (
                  <g key={`cap_${emp.id}`} onClick={() => setSelectedEmpireId(emp.id)} style={{ cursor: 'pointer' }}>
                    <circle cx={capX} cy={capY} r="11" fill="none" stroke={emp.color} strokeWidth="1.4" strokeOpacity="0.6" />
                    <circle cx={capX} cy={capY} r="5.5" fill={emp.color} stroke="#ffffff" strokeWidth="1.8" />
                    {evtPos && (
                      <g>
                        <circle cx={evtPos[0]} cy={evtPos[1]} r="4.5" fill="#f59e0b" stroke="#1a1714" strokeWidth="1.4" />
                        <rect
                          x={Math.min(MAP_WIDTH - 156, Math.max(8, evtPos[0] + 8))}
                          y={evtPos[1] - 12}
                          width={148}
                          height={20}
                          rx="6"
                          className="ezl-evt-badge-bg"
                        />
                        <text
                          x={Math.min(MAP_WIDTH - 149, Math.max(14, evtPos[0] + 14))}
                          y={evtPos[1] + 2}
                          className="ezl-evt-badge-txt"
                        >
                          {evt.label.slice(0, 23)}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>

            {hoveredEmpire && (
              <div className="ezl-map-tooltip">
                <strong style={{ color: hoveredEmpire.color }}>{isHi ? hoveredEmpire.nameHi : hoveredEmpire.name}</strong>
                <span> · {isHi ? hoveredEmpire.activeStage.captionHi : hoveredEmpire.activeStage.caption}</span>
              </div>
            )}
          </div>
        </section>

        {/* Right Column Inspector with Active Year + All 17 Empires Directory Tabs */}
        <aside className="ez-card ezl-inspector-panel">
          <div className="ez-pyq-tabs" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 12 }}>
            <button type="button" className={inspectorTab === 'active' ? 'active' : ''} onClick={() => setInspectorTab('active')}>
              <Sparkles size={13} /> {isHi ? 'चयनित काल' : `Active (${activeEmpires.length})`}
            </button>
            <button type="button" className={inspectorTab === 'directory' ? 'active' : ''} onClick={() => setInspectorTab('directory')}>
              <List size={13} /> {isHi ? 'सूची' : `Directory (${matchingCatalogEmpires.length})`}
            </button>
          </div>

          {inspectorTab === 'directory' ? (
            <div className="ezl-dir-list">
              <div className="ez-muted-copy" style={{ fontSize: '0.78rem', marginBottom: 6 }}>
                <Filter size={12} style={{ verticalAlign: 'middle' }} /> Click any empire to jump straight to its peak year:
              </div>
              {matchingCatalogEmpires.map((emp) => {
                const isSelected = inspectedEmpire?.id === emp.id;
                return (
                  <button
                    key={emp.id}
                    type="button"
                    className={`ezl-emp-dir-row${isSelected ? ' active' : ''}`}
                    style={{ borderLeft: `4px solid ${emp.color}` }}
                    onClick={() => jumpToEmpire(emp)}
                  >
                    <div className="ezl-edr-top">
                      <strong>{isHi ? emp.nameHi : emp.name}</strong>
                      <span>{formatHistoricalYear(emp.from, isHi)} – {formatHistoricalYear(emp.to, isHi)}</span>
                    </div>
                    <small>{isHi ? emp.capital.nameHi : emp.capital.name} · {(isHi ? emp.summaryHi : emp.summary).slice(0, 76)}…</small>
                  </button>
                );
              })}
            </div>
          ) : inspectedEmpire ? (
            <div className="ezl-insp-content">
              <div className="ezl-insp-head">
                <span className="ez-pyq-exam-tag" style={{ background: `${inspectedEmpire.color}1e`, color: inspectedEmpire.color }}>
                  {formatHistoricalYear(inspectedEmpire.from, isHi)} – {formatHistoricalYear(inspectedEmpire.to, isHi)}
                </span>
                <h3 style={{ margin: '6px 0 4px', fontSize: '1.16rem' }}>{isHi ? inspectedEmpire.nameHi : inspectedEmpire.name}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.84rem' }}>
                  <MapPin size={14} color={inspectedEmpire.color} />
                  <strong>{isHi ? 'राजधानी:' : 'Capital:'}</strong>
                  <span>{isHi ? inspectedEmpire.capital.nameHi : inspectedEmpire.capital.name}</span>
                </div>
              </div>

              <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.85rem', lineHeight: 1.5 }}>
                {isHi ? inspectedEmpire.summaryHi : inspectedEmpire.summary}
              </p>

              <div className="ezl-stage-box" style={{ borderLeft: `3px solid ${inspectedEmpire.color}` }}>
                <strong style={{ display: 'block', fontSize: '0.85rem', marginBottom: 3 }}>
                  {isHi ? inspectedEmpire.activeStage.captionHi : inspectedEmpire.activeStage.caption}
                </strong>
                <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.82rem' }}>
                  {isHi ? inspectedEmpire.activeStage.capturedHi : inspectedEmpire.activeStage.captured}
                </p>
              </div>

              {inspectedEmpire.currentRuler && (
                <div className="ezl-reader-trick">
                  <div className="ezl-rt-head">
                    <Crown size={14} color={inspectedEmpire.color} />
                    <span>
                      {isHi ? 'इस समय के शासक:' : 'Reigning Monarch:'}{' '}
                      {isHi ? inspectedEmpire.currentRuler.nameHi : inspectedEmpire.currentRuler.name}
                    </span>
                  </div>
                  <small className="ez-muted-copy" style={{ display: 'block', margin: '2px 0 4px' }}>
                    {formatHistoricalYear(inspectedEmpire.currentRuler.from, isHi)} – {formatHistoricalYear(inspectedEmpire.currentRuler.to, isHi)}
                  </small>
                  <p style={{ margin: 0, fontSize: '0.82rem' }}>{isHi ? inspectedEmpire.currentRuler.factHi : inspectedEmpire.currentRuler.fact}</p>
                </div>
              )}

              <div className="ezl-rulers-index">
                <strong style={{ fontSize: '0.82rem' }}>{isHi ? 'वंश के प्रमुख शासक' : 'Key Rulers in This Empire'}</strong>
                {inspectedEmpire.rulers.map((r) => {
                  const current = year >= r.from && year <= r.to;
                  return (
                    <div key={r.name} className={`ezl-ruler-chip-row${current ? ' active' : ''}`}>
                      <div>
                        <strong>{isHi ? r.nameHi : r.name}</strong>
                        <span> ({formatHistoricalYear(r.from, isHi)}–{formatHistoricalYear(r.to, isHi)})</span>
                      </div>
                      <p>{isHi ? r.factHi : r.fact}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="ez-pyq-empty" style={{ padding: '18px 10px' }}>
              <Compass size={26} color="var(--muted)" />
              <strong>{formatHistoricalYear(year, isHi)}</strong>
              <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.82rem' }}>
                {isHi ? 'डायरेक्टरी टैब से कोई भी साम्राज्य चुनें या स्लाइडर खिसकाएँ।' : 'Open the Directory tab or click an era pill above to focus on a dynasty.'}
              </p>
              <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => setInspectorTab('directory')}>
                Browse All {matchingCatalogEmpires.length} Empires
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
