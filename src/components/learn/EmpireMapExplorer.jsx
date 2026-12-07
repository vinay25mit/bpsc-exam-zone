import React, { useEffect, useMemo, useState } from 'react';
import { Compass, Crown, MapPin, Pause, Play, RotateCcw } from 'lucide-react';
import {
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
  const [year, setYear] = useState(-261); // Start right at Ashoka's Magadha-Maurya zenith!
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [selectedEmpireId, setSelectedEmpireId] = useState(null);
  const [hoveredEmpire, setHoveredEmpire] = useState(null);

  useEffect(() => {
    if (!playing) return undefined;
    const id = window.setInterval(() => {
      setYear((prev) => {
        const step = Math.round(12 * speed);
        const next = prev + step;
        return next > 1857 ? -345 : next;
      });
    }, 320);
    return () => window.clearInterval(id);
  }, [playing, speed]);

  // All empires flourishing at current year
  const activeEmpires = useMemo(() => {
    return EMPIRES_DATA.filter((emp) => year >= emp.from && year <= emp.to).map((emp) => {
      const stage = getLatestStage(emp, year);
      const currentRuler = emp.rulers.find((r) => year >= r.from && year <= r.to) || emp.rulers[emp.rulers.length - 1];
      return { ...emp, activeStage: stage, currentRuler };
    });
  }, [year]);

  // Choose inspector focus intelligently
  const inspectedEmpire = useMemo(() => {
    if (selectedEmpireId) {
      const hit = activeEmpires.find((e) => e.id === selectedEmpireId);
      if (hit) return hit;
    }
    return activeEmpires[0] || null;
  }, [activeEmpires, selectedEmpireId]);

  const coastPath = useMemo(() => polygonToPath(INDIA_COAST_OUTLINE), []);
  const slPath = useMemo(() => polygonToPath(SRI_LANKA_OUTLINE), []);

  return (
    <div className="ezl-map-wrap">
      {/* Timeline Control Deck */}
      <section className="ezl-paper-hero">
        <div className="ezl-hero-top">
          <div>
            <span className="ezl-eyebrow">
              <Compass size={13} /> {isHi ? 'भारत का ऐतिहासिक मानचित्र · 400 ई.पू. – 1857 ई.' : 'Empires of India Timeline · 400 BCE – 1857 CE'}
            </span>
            <h2>{isHi ? 'समयरेखा के साथ भारतीय साम्राज्यों का विस्तार' : 'Watch 17 Indian Empires Rise & Expand'}</h2>
            <p className="ezl-subcopy">
              {isHi
                ? 'प्ले दबाएँ या स्लाइडर खींचें — हर वर्ष सक्रिय साम्राज्य, राजधानी, शासक और विजित क्षेत्र देखें।'
                : 'Press Play or scrub across 2,200+ years. Click any colored region to inspect the ruler of that era and what he conquered.'}
            </p>
          </div>
          <div className="ezl-year-clock">
            <span className="ezl-year-lbl">{isHi ? 'चयनित वर्ष' : 'Timeline Year'}</span>
            <strong>{formatHistoricalYear(year, isHi)}</strong>
            <div className="ezl-play-controls">
              <button
                type="button"
                className="ez-btn ez-btn-emerald ez-btn-sm"
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? <Pause size={14} /> : <Play size={14} />}
                {playing ? (isHi ? 'रोकें' : 'Pause') : (isHi ? 'चलाएँ' : 'Play')}
              </button>
              <button
                type="button"
                className="ez-btn ez-btn-outline ez-btn-sm"
                onClick={() => setSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))}
                title="Playback Speed"
              >
                {speed}x
              </button>
              <button
                type="button"
                className="ez-btn ez-btn-outline ez-btn-sm"
                onClick={() => { setPlaying(false); setYear(-345); setSelectedEmpireId(null); }}
                aria-label="Reset timeline"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Scrubber Slider */}
        <div className="ezl-scrubber-box">
          <input
            type="range"
            min={-350}
            max={1857}
            value={year}
            onChange={(e) => { setPlaying(false); setYear(Number(e.target.value)); }}
            aria-label="Historical Year Timeline"
          />
          <div className="ezl-era-jumps">
            {MAP_ERAS.map((era) => (
              <button
                key={era.year}
                type="button"
                className={`ezl-era-chip${Math.abs(year - era.year) <= 15 ? ' active' : ''}`}
                onClick={() => { setPlaying(false); setYear(era.year); setSelectedEmpireId(null); }}
              >
                {isHi ? era.labelHi : era.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Split View: Vector Map + Empire Inspector */}
      <div className="ezl-map-grid">
        <div className="ezl-svg-card">
          <div className="ezl-map-badges-bar">
            {activeEmpires.length === 0 ? (
              <span className="ezl-map-empty-pill">
                {isHi ? `${formatHistoricalYear(year, true)}: क्षेत्रीय शक्तियों का संक्रमण काल` : `${formatHistoricalYear(year, false)}: Fragmented regional kingdoms interval`}
              </span>
            ) : (
              activeEmpires.map((emp) => (
                <button
                  key={emp.id}
                  type="button"
                  className={`ezl-emp-legend-pill${inspectedEmpire?.id === emp.id ? ' active' : ''}`}
                  style={{ '--emp-c': emp.color }}
                  onClick={() => setSelectedEmpireId(emp.id)}
                >
                  <span className="ezl-emp-swatch" style={{ background: emp.color }} />
                  <span>{isHi ? emp.nameHi : emp.name}</span>
                </button>
              ))
            )}
          </div>

          <div className="ezl-svg-viewport">
            <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="ezl-india-svg" role="img" aria-label="Historical Map of India">
              <defs>
                <radialGradient id="oceanGlow" cx="50%" cy="65%" r="60%">
                  <stop offset="0%" stopColor="rgba(14, 124, 58, 0.04)" />
                  <stop offset="100%" stopColor="rgba(37, 99, 235, 0.08)" />
                </radialGradient>
              </defs>
              <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#oceanGlow)" rx="16" />

              {/* Sea Labels */}
              <text x="85" y="470" className="ezl-sea-lbl">ARABIAN SEA</text>
              <text x="415" y="455" className="ezl-sea-lbl">BAY OF BENGAL</text>

              {/* Base Subcontinent Mass & Sri Lanka */}
              <path d={coastPath} className="ezl-land-base" />
              <path d={slPath} className="ezl-land-base" />

              {/* Empire Territory Layers */}
              {activeEmpires.map((emp) => {
                const isSelected = inspectedEmpire?.id === emp.id;
                const fillOpacity = isSelected ? 0.52 : 0.34;
                return (
                  <g
                    key={emp.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedEmpireId(emp.id)}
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
                          fillOpacity={fillOpacity}
                          stroke={emp.color}
                          strokeOpacity={isSelected ? 0.85 : 0.4}
                          strokeWidth={isSelected ? 1.5 : 0.8}
                        />
                      );
                    })}
                  </g>
                );
              })}

              {/* Rivers */}
              {HISTORICAL_RIVERS.map((riv) => (
                <path key={riv.id} d={polylineToPath(riv.pts)} className="ezl-river-line" />
              ))}

              {/* Historical Cities */}
              {HISTORICAL_CITIES.map((c) => {
                const [cx, cy] = projectLatLng(c.lat, c.lng);
                return (
                  <g key={c.name} className="ezl-city-marker">
                    <circle cx={cx} cy={cy} r="3" />
                    <text x={cx + 5} y={cy + 3}>{isHi ? c.nameHi.split(' ')[0] : c.name.split(' ')[0]}</text>
                  </g>
                );
              })}

              {/* Active Empire Capitals & Event Pins */}
              {activeEmpires.map((emp) => {
                const [capX, capY] = projectLatLng(emp.capital.at[0], emp.capital.at[1]);
                const evt = emp.activeStage?.event;
                const evtPos = evt ? projectLatLng(evt.at[0], evt.at[1]) : null;
                return (
                  <g key={`cap_${emp.id}`} onClick={() => setSelectedEmpireId(emp.id)} style={{ cursor: 'pointer' }}>
                    <circle cx={capX} cy={capY} r="7" fill={emp.color} stroke="#fff" strokeWidth="2" />
                    <circle cx={capX} cy={capY} r="12" fill="none" stroke={emp.color} strokeWidth="1.2" strokeOpacity="0.6" />
                    {evtPos && (
                      <g>
                        <circle cx={evtPos[0]} cy={evtPos[1]} r="5" fill="#f59e0b" stroke="#1c1917" strokeWidth="1.5" />
                        <rect
                          x={Math.min(MAP_WIDTH - 155, Math.max(8, evtPos[0] + 8))}
                          y={evtPos[1] - 13}
                          width={145}
                          height={20}
                          rx="6"
                          className="ezl-event-tag-bg"
                        />
                        <text
                          x={Math.min(MAP_WIDTH - 148, Math.max(15, evtPos[0] + 15))}
                          y={evtPos[1] + 1}
                          className="ezl-event-tag-txt"
                        >
                          {evt.label.slice(0, 22)}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
            {hoveredEmpire && (
              <div className="ezl-map-hover-tip">
                <strong style={{ color: hoveredEmpire.color }}>{isHi ? hoveredEmpire.nameHi : hoveredEmpire.name}</strong>
                <span> · {isHi ? hoveredEmpire.activeStage.captionHi : hoveredEmpire.activeStage.caption}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column Inspector */}
        <aside className="ezl-map-inspector">
          {inspectedEmpire ? (
            <div className="ezl-inspector-card" style={{ '--emp-c': inspectedEmpire.color }}>
              <div className="ezl-insp-head">
                <span className="ezl-part-pill" style={{ background: inspectedEmpire.color }}>
                  {formatHistoricalYear(inspectedEmpire.from, isHi)} – {formatHistoricalYear(inspectedEmpire.to, isHi)}
                </span>
                <h3>{isHi ? inspectedEmpire.nameHi : inspectedEmpire.name}</h3>
                <div className="ezl-insp-cap">
                  <MapPin size={14} color={inspectedEmpire.color} />
                  <strong>{isHi ? 'राजधानी:' : 'Capital:'}</strong>{' '}
                  <span>{isHi ? inspectedEmpire.capital.nameHi : inspectedEmpire.capital.name}</span>
                </div>
              </div>

              <p className="ezl-insp-summary">{isHi ? inspectedEmpire.summaryHi : inspectedEmpire.summary}</p>

              {/* Stage Captured Box */}
              <div className="ezl-stage-capture-box">
                <div className="ezl-cap-label">
                  ⚔️ {isHi ? inspectedEmpire.activeStage.captionHi : inspectedEmpire.activeStage.caption}
                </div>
                <p>{isHi ? inspectedEmpire.activeStage.capturedHi : inspectedEmpire.activeStage.captured}</p>
              </div>

              {/* Active Ruler Box */}
              {inspectedEmpire.currentRuler && (
                <div className="ezl-ruler-spotlight">
                  <div className="ezl-rs-head">
                    <Crown size={15} color={inspectedEmpire.color} />
                    <strong>
                      {isHi ? 'इस काल के शासक:' : 'Reigning Ruler:'}{' '}
                      {isHi ? inspectedEmpire.currentRuler.nameHi : inspectedEmpire.currentRuler.name}
                    </strong>
                  </div>
                  <small>
                    {formatHistoricalYear(inspectedEmpire.currentRuler.from, isHi)} – {formatHistoricalYear(inspectedEmpire.currentRuler.to, isHi)}
                  </small>
                  <p>{isHi ? inspectedEmpire.currentRuler.factHi : inspectedEmpire.currentRuler.fact}</p>
                </div>
              )}

              {/* All Notable Rulers of This Empire */}
              <div className="ezl-emp-rulers-list">
                <strong>{isHi ? 'प्रमुख शासक एवं मुख्य तथ्य' : 'Key Dynasty Rulers'}</strong>
                {inspectedEmpire.rulers.map((r) => {
                  const isCurrent = year >= r.from && year <= r.to;
                  return (
                    <div key={r.name} className={`ezl-emp-ruler-row${isCurrent ? ' current' : ''}`}>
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
            <div className="ezl-inspector-card">
              <h3>{formatHistoricalYear(year, isHi)}</h3>
              <p>
                {isHi
                  ? 'इस वर्ष कोई बड़ा एकीकृत साम्राज्य मानचित्र पर प्रमुख नहीं था — आगे या पीछे के कालखंड पर क्लिक करें।'
                  : 'Use the timeline bar or era buttons (e.g. 261 BCE Maurya, 400 CE Gupta, 1545 Suri, 1605 Akbar) to explore active Indian empires.'}
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
