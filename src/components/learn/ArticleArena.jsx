import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Filter,
  HelpCircle,
  Home,
  Image,
  Layers,
  Lightbulb,
  RefreshCw,
  RotateCcw,
  Route,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import {
  ALL_ARTICLES,
  buildSorterHouses,
  CONSTITUTION_PARTS,
  MOST_ASKED_ARTICLES,
  PICTURE_DECODE_PUZZLES,
  ROAD_REPAIR_SECTIONS,
} from '../../data/constitutionArticles';
import { ARENA_RANKS, getArenaRank } from '../../utils/learnStorage';
import { pickUnseenBankItems } from '../../utils/nonRepeatingPicker';
import {
  flattenSubjectItems,
  getSubjectMeta,
  loadSubjectModule,
  SUBJECT_CATALOG,
} from '../../data/subjects/subjectCatalog';

function buildSubjectHouses(subjectMod) {
  if (!subjectMod?.subSections) return [];
  const palette = ['#0369a1', '#0f766e', '#b45309', '#7c3aed', '#be185d'];
  return [
    {
      id: `mix_${subjectMod.id}`,
      name: `All Sub-Sections (${subjectMod.title})`,
      nameHi: `सभी उप-खंड (${subjectMod.titleHi})`,
      rooms: subjectMod.subSections.flatMap((sub, sIdx) =>
        (sub.clusters || []).map((cl) => ({
          id: cl.id,
          title: cl.title,
          titleHi: cl.titleHi,
          rangeLabel: cl.rangeLabel,
          color: sub.color || palette[sIdx % palette.length],
          articles: (cl.items || []).map((it) => ({
            ...it,
            no: String(it.no || it.id),
            displayNo: it.displayNo || String(it.no || it.id),
          })),
        })),
      ),
    },
  ];
}

function shuffleList(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function StarRow({ stars, max = 3, size = 16 }) {
  return (
    <span className="ezl-stars-row" aria-label={`${stars} of ${max} stars`}>
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          size={size}
          fill={i < stars ? '#f59e0b' : 'none'}
          color={i < stars ? '#d97706' : '#a8a29e'}
        />
      ))}
    </span>
  );
}

const ARENA_GAMES = [
  {
    id: 'sorter',
    icon: Home,
    title: 'Room Sorter',
    titleHi: 'रूम सॉर्टर',
    tagline: 'Classify Articles into matching Constitution groups.',
    taglineHi: 'अनुच्छेदों को सही संवैधानिक समूह कक्ष में व्यवस्थित करें।',
  },
  {
    id: 'repair',
    icon: Route,
    title: 'Road Repair',
    titleHi: 'रोड रिपेयर',
    tagline: 'Restore missing numerical Article milestones in order.',
    taglineHi: 'क्रमिक अनुच्छेद सड़क के रिक्त पड़ाव भरें।',
  },
  {
    id: 'decode',
    icon: Image,
    title: 'Picture Decode',
    titleHi: 'चित्र डिकोड',
    tagline: 'Identify exact Article numbers from visual clues.',
    taglineHi: 'दृश्य संकेत देखकर सही अनुच्छेद संख्या पहचानें।',
  },
  {
    id: 'flash',
    icon: Layers,
    title: 'Flash Cards',
    titleHi: 'फ्लैश कार्ड्स',
    tagline: 'Active-recall flip cards with spaced re-queueing.',
    taglineHi: 'मेमोरी ट्रिक सहित त्वरित फ्लैश कार्ड अभ्यास।',
  },
];

const ARENA_PART_FILTERS = [
  { id: 'all', en: 'All Constitution Parts', hi: 'सभी भाग' },
  ...CONSTITUTION_PARTS.map((p) => ({
    id: p.id,
    en: `Part ${p.roman}: ${p.title}`,
    hi: `भाग ${p.roman}: ${p.titleHi}`,
  })),
];

export default function ArticleArena({
  lang = 'en',
  arenaProgress,
  knownSet = new Set(),
  initialSubjectId = 'polity',
  onSaveStars,
  onMarkKnown,
}) {
  const isHi = lang === 'hi';
  const [subjectId, setSubjectId] = useState(() => (getSubjectMeta(initialSubjectId) ? initialSubjectId : 'polity'));
  const [subjectPayload, setSubjectPayload] = useState(null);
  const [activeMode, setActiveMode] = useState('flash');
  const [partFilter, setPartFilter] = useState('all');
  const [hotOnly, setHotOnly] = useState(false);
  const [showHowTo, setShowHowTo] = useState(false);

  React.useEffect(() => {
    if (initialSubjectId && getSubjectMeta(initialSubjectId)) {
      setSubjectId(initialSubjectId);
    }
  }, [initialSubjectId]);

  React.useEffect(() => {
    setPartFilter('all');
    if (subjectId === 'polity') {
      setSubjectPayload(null);
      return;
    }
    let cancelled = false;
    loadSubjectModule(subjectId).then((mod) => {
      if (!cancelled) setSubjectPayload(mod);
    });
    return () => { cancelled = true; };
  }, [subjectId]);

  const subjectMeta = useMemo(() => getSubjectMeta(subjectId) || SUBJECT_CATALOG[0], [subjectId]);
  const arenaScopeFilters = useMemo(() => {
    if (subjectId === 'polity') return ARENA_PART_FILTERS;
    return [
      { id: 'all', en: `All ${subjectMeta.title}`, hi: `सभी ${subjectMeta.titleHi}` },
      ...subjectMeta.subSections.map((s) => ({
        id: s.id,
        en: `${s.roman}: ${s.title}`,
        hi: `${s.roman}: ${s.titleHi}`,
      })),
    ];
  }, [subjectId, subjectMeta]);

  const subjectFlatItems = useMemo(
    () => (subjectId === 'polity' ? ALL_ARTICLES.map((a) => ({ ...a, displayNo: `Art. ${a.no}` })) : flattenSubjectItems(subjectPayload)),
    [subjectId, subjectPayload],
  );
  const subjectHouses = useMemo(
    () => (subjectId === 'polity' ? buildSorterHouses() : buildSubjectHouses(subjectPayload)),
    [subjectId, subjectPayload],
  );

  const totalStars = Object.values(arenaProgress.stars || {}).reduce((s, n) => s + (Number(n) || 0), 0);
  const rank = getArenaRank(totalStars);
  const nextRank = ARENA_RANKS.find((r) => r.minStars > totalStars) || null;
  const activeMeta = ARENA_GAMES.find((m) => m.id === activeMode) || ARENA_GAMES[0];
  const ActiveIcon = activeMeta.icon;

  return (
    <div className="ezl-section-stack">
      {/* Arena Header matching .ez-card */}
      <section className="ez-card ezl-filter-hero">
        <div className="ez-pyq-hero-head">
          <div>
            <span className="ez-aqi-pill warn">
              <Trophy size={13} /> {isHi ? 'प्रैक्टिस अखाड़ा · शून्य दोहराव' : 'Practice Arena · Non-Repeating Constitution Drills'}
            </span>
            <h1 className="ez-pyq-title">
              {isHi ? 'आर्टिकल अखाड़ा एवं मेमोरी गेम्स' : 'Constitution Article Practice Arena'}
            </h1>
            <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.86rem' }}>
              {isHi
                ? 'भाग चुनें, फ़िल्टर लगाएँ और 4 गेम मोड में 12 सितारे अर्जित करें।'
                : 'Filter drills by Constitution Part or High-Yield status. Wrong choices immediately reveal the exact memory trick.'}
            </p>
          </div>

          <div className="ez-pyq-hero-stats">
            <div className="ez-pyq-stat">
              <strong>{totalStars}/12</strong>
              <span>{isHi ? 'सितारे' : 'Stars'}</span>
            </div>
            <div className="ez-pyq-stat" style={{ minWidth: 145 }}>
              <strong style={{ fontSize: '1rem', color: 'var(--text)' }}>{isHi ? rank.titleHi : rank.title}</strong>
              <span>{nextRank ? `${nextRank.minStars - totalStars} ★ to ${nextRank.title}` : 'Max Rank'}</span>
            </div>
          </div>
        </div>

        {/* Segmented Mode Selector matching .ez-pyq-tabs style */}
        <div className="ezl-arena-mode-bar" role="tablist">
          {ARENA_GAMES.map((g) => {
            const Icon = g.icon;
            const st = arenaProgress.stars?.[g.id] || 0;
            const active = activeMode === g.id;
            return (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`ezl-mode-card${active ? ' active' : ''}`}
                onClick={() => setActiveMode(g.id)}
              >
                <div className="ezl-mc-head">
                  <span className="ezl-mc-icon"><Icon size={16} /></span>
                  <StarRow stars={st} size={13} />
                </div>
                <strong>{isHi ? g.titleHi : g.title}</strong>
                <span>{isHi ? g.taglineHi : g.tagline}</span>
              </button>
            );
          })}
        </div>

        {/* Subject Selector + Scope Filters */}
        <div className="ezl-arena-filter-row">
          <div className="ezl-af-label">
            <Filter size={14} /> <strong>{isHi ? 'विषय व उप-खंड चुनें:' : 'Subject & Scope:'}</strong>
          </div>
          <select
            className="ez-pyq-select"
            style={{ maxWidth: 260 }}
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            aria-label="Select Subject for Arena"
          >
            {SUBJECT_CATALOG.map((s) => (
              <option key={s.id} value={s.id}>{isHi ? s.titleHi : s.title}</option>
            ))}
          </select>

          <select
            className="ez-pyq-select"
            style={{ maxWidth: 300 }}
            value={partFilter}
            onChange={(e) => setPartFilter(e.target.value)}
            aria-label="Filter Arena drills by Part or Sub-Section"
          >
            {arenaScopeFilters.map((opt) => (
              <option key={opt.id} value={opt.id}>{isHi ? opt.hi : opt.en}</option>
            ))}
          </select>

          <label className="ezl-checkbox-chip">
            <input type="checkbox" checked={hotOnly} onChange={(e) => setHotOnly(e.target.checked)} />
            <span>{isHi ? 'केवल हाई-ईल्ड PYQs' : 'High-Yield PYQs Only'}</span>
          </label>

          {(partFilter !== 'all' || hotOnly) && (
            <button
              type="button"
              className="ezl-text-reset-btn"
              onClick={() => { setPartFilter('all'); setHotOnly(false); }}
            >
              <RotateCcw size={12} /> {isHi ? 'रीसेट' : 'Reset'}
            </button>
          )}
        </div>
      </section>

      {/* Active Arena Play Stage */}
      <section className="ez-card ezl-stage-card">
        <div className="ezl-stage-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <ActiveIcon size={18} color="var(--emerald)" />
            <strong style={{ fontSize: '1.04rem' }}>{isHi ? activeMeta.titleHi : activeMeta.title}</strong>
          </div>
          <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => setShowHowTo((s) => !s)}>
            <HelpCircle size={14} /> {isHi ? (showHowTo ? 'मदद बंद करें' : 'नियम देखें') : (showHowTo ? 'Hide Guide' : 'How to play')}
          </button>
        </div>

        {showHowTo && <HowToPlayCard mode={activeMode} isHi={isHi} />}

        {activeMode === 'sorter' && (
          <RoomSorterGame
            key={subjectId}
            isHi={isHi}
            subjectId={subjectId}
            customHouses={subjectHouses}
            partFilter={partFilter}
            hotOnly={hotOnly}
            onFinish={(st) => onSaveStars('sorter', st)}
          />
        )}
        {activeMode === 'repair' && (
          <>
            {subjectId !== 'polity' && (
              <div className="ez-greeting-banner" style={{ marginBottom: 12 }}>
                <Lightbulb size={15} />
                <span>{isHi ? 'नोट: रोड रिपेयर विशेष रूप से संविधान अनुच्छेदों हेतु है (सीधे खेलें या ऊपर Polity चुनें)।' : 'Note: Road Repair tests numerical Constitution Article sequences (Polity deck loaded below).'}</span>
              </div>
            )}
            <RoadRepairGame
              isHi={isHi}
              onFinish={(st) => onSaveStars('repair', st)}
            />
          </>
        )}
        {activeMode === 'decode' && (
          <>
            {subjectId !== 'polity' && (
              <div className="ez-greeting-banner" style={{ marginBottom: 12 }}>
                <Lightbulb size={15} />
                <span>{isHi ? 'नोट: चित्र डिकोड संविधान अनुच्छेद संख्या पहचानने हेतु है (अन्य विषयों के लिए Flash Cards व Room Sorter चुनें)।' : 'Note: Picture Decode quizzes numerical Constitution Articles (choose Flash Cards or Room Sorter to drill any Subject!).'}</span>
              </div>
            )}
            <PictureDecodeGame
              isHi={isHi}
              partFilter={subjectId === 'polity' ? partFilter : 'all'}
              onFinish={(st) => onSaveStars('decode', st)}
            />
          </>
        )}
        {activeMode === 'flash' && (
          <FlashCardsGame
            key={subjectId}
            isHi={isHi}
            subjectId={subjectId}
            customPool={subjectFlatItems}
            partFilter={partFilter}
            hotOnly={hotOnly}
            knownSet={knownSet}
            onMarkKnown={onMarkKnown}
            onFinish={(st) => onSaveStars('flash', st)}
          />
        )}
      </section>
    </div>
  );
}

function HowToPlayCard({ mode, isHi }) {
  const tips = {
    sorter: isHi
      ? ['प्रत्येक कक्ष अनुच्छेदों का एक विषय समूह है।', 'कार्ड खींचें (Drag) या टैप करके सही कक्ष चुनें।', 'हार्ड मोड में शीर्षक छिप जाते हैं।']
      : ['Each column is a constitutional topic cluster.', 'Drag any card from the tray — or tap a card, then click its target room.', 'Enable Hard Mode to hide article titles and ranges.'],
    repair: isHi
      ? ['अनुच्छेद क्रमागत सड़क की तरह जुड़े हैं।', 'ट्रे से टुकड़ा चुनकर खाली स्थान पर लगाएँ।', 'पड़ोसी अनुच्छेद संख्याओं से सही क्रम पहचानें।']
      : ['Stations run in ascending Constitutional Article order.', 'Drag or tap a tile to fill each missing station slot.', 'Check neighbouring cards on both sides for clues.'],
    decode: isHi
      ? ['चित्र व कहानी एक प्रसिद्ध अनुच्छेद को दर्शाती है।', 'सही संख्या (जैसे 21 या 21A) दर्ज करें।', 'अधिकतम 3 प्रयास और 2 संकेत उपलब्ध हैं।']
      : ['Read the scenario card carefully — it encodes one Article.', 'Enter the number (e.g. 21 or 21A) and click Check.', 'You get 3 tries and up to 2 progressive hints.'],
    flash: isHi
      ? ['अनुच्छेद संख्या पढ़कर नियम याद करें, फिर कार्ड पलटें।', '"याद है" से कार्ड हटेगा; "फिर से देखें" से डेक में वापस जुड़ेगा।']
      : ['Recall the rule from the Article number, then click to flip.', 'Choose "I know it" to master it, or "Again" to review later.'],
  };
  return (
    <div className="ezl-howto-banner">
      <ul>
        {tips[mode].map((line, i) => <li key={i}>{line}</li>)}
      </ul>
    </div>
  );
}

function RoomSorterGame({ isHi, subjectId = 'polity', customHouses, partFilter, hotOnly, onFinish }) {
  const houses = useMemo(
    () => (customHouses && customHouses.length ? customHouses : buildSorterHouses()),
    [customHouses],
  );
  const initialHouse = houses.some((h) => h.id === partFilter) ? partFilter : (houses[0]?.id || 'mixed');
  const [houseId, setHouseId] = useState(initialHouse);
  const [hardMode, setHardMode] = useState(false);
  const [roundNonce, setRoundNonce] = useState(1);

  React.useEffect(() => {
    if (partFilter === 'all') setHouseId(houses[0]?.id || 'mixed');
    else if (houses.some((h) => h.id === partFilter)) setHouseId(partFilter);
  }, [partFilter, houses]);

  const activeHouse = useMemo(() => houses.find((h) => h.id === houseId) || houses[0] || { rooms: [] }, [houses, houseId]);

  const roundSetup = useMemo(() => {
    const roomsPicked = shuffleList(activeHouse.rooms).slice(0, 4);
    const chosenArticles = [];
    const seenNos = new Set();
    for (const room of roomsPicked) {
      let pool = hotOnly ? room.articles.filter((a) => a.hot) : room.articles;
      if (pool.length === 0) pool = room.articles;
      for (const a of shuffleList(pool).slice(0, 2)) {
        if (!seenNos.has(a.no)) {
          seenNos.add(a.no);
          chosenArticles.push({ ...a, targetRoomId: room.id });
        }
      }
    }
    return { rooms: roomsPicked, tray: shuffleList(chosenArticles).slice(0, 8) };
  }, [activeHouse, hotOnly, roundNonce]);

  const [placed, setPlaced] = useState({});
  const [selectedCardNo, setSelectedCardNo] = useState(null);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [shakingRoom, setShakingRoom] = useState(null);

  const resetRound = (nextH = houseId) => {
    if (nextH !== houseId) setHouseId(nextH);
    setPlaced({});
    setSelectedCardNo(null);
    setMistakes(0);
    setFeedback(null);
    setShakingRoom(null);
    setRoundNonce((n) => n + 1);
  };

  const placedNos = useMemo(() => {
    const s = new Set();
    Object.values(placed).forEach((arr) => arr.forEach((a) => s.add(a.no)));
    return s;
  }, [placed]);

  const remaining = roundSetup.tray.filter((c) => !placedNos.has(c.no));
  const done = roundSetup.tray.length > 0 && remaining.length === 0;
  const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;

  React.useEffect(() => {
    if (done) onFinish(stars);
  }, [done, stars, onFinish]);

  const attemptPlace = (cardNo, roomId) => {
    const card = roundSetup.tray.find((c) => c.no === cardNo);
    if (!card || placedNos.has(cardNo)) return;

    if (card.targetRoomId === roomId) {
      setPlaced((prev) => ({ ...prev, [roomId]: [...(prev[roomId] || []), card] }));
      setSelectedCardNo(null);
      setFeedback({ ok: true, text: `${card.displayNo || `Art. ${card.no}`}: ${isHi ? card.trickHi : card.trick}` });
    } else {
      setMistakes((m) => m + 1);
      setShakingRoom(roomId);
      setTimeout(() => setShakingRoom(null), 480);
      setFeedback({
        ok: false,
        text: isHi
          ? `गलत कक्ष! ${card.displayNo || `अनुच्छेद ${card.no}`} ट्रिक: ${card.trickHi}`
          : `Wrong group for ${card.displayNo || `Art. ${card.no}`} — Trick: ${card.trick}`,
      });
    }
  };

  return (
    <div className="ezl-game-inner">
      <div className="ezl-game-controls">
        <select
          className="ez-pyq-select"
          style={{ maxWidth: 340 }}
          value={houseId}
          onChange={(e) => resetRound(e.target.value)}
          aria-label="House selector"
        >
          {houses.map((h) => (
            <option key={h.id} value={h.id}>{isHi ? h.nameHi : h.name}</option>
          ))}
        </select>

        <label className="ezl-checkbox-chip">
          <input type="checkbox" checked={hardMode} onChange={(e) => setHardMode(e.target.checked)} />
          <span>{hardMode ? <EyeOff size={13} /> : <Eye size={13} />} {isHi ? 'हार्ड मोड' : 'Hard Mode (Hide Titles)'}</span>
        </label>

        <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => resetRound(houseId)}>
          <RefreshCw size={13} /> {isHi ? 'नया राउंड' : 'New Mix'}
        </button>
      </div>

      <div className="ezl-rooms-grid">
        {roundSetup.rooms.map((room) => {
          const cardsInRoom = placed[room.id] || [];
          return (
            <div
              key={room.id}
              className={`ezl-room-box${shakingRoom === room.id ? ' shake' : ''}${selectedCardNo ? ' targetable' : ''}`}
              style={{ '--rm-accent': room.color }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const draggedNo = e.dataTransfer.getData('text/plain');
                if (draggedNo) attemptPlace(draggedNo, room.id);
              }}
              onClick={() => { if (selectedCardNo) attemptPlace(selectedCardNo, room.id); }}
            >
              <div className="ezl-rb-head">
                <strong>{isHi ? room.titleHi : room.title}</strong>
                {!hardMode && <span className="ezl-rb-range">{room.rangeLabel}</span>}
              </div>
              <div className="ezl-rb-slots">
                {cardsInRoom.length === 0 ? (
                  <span className="ez-muted-copy" style={{ fontSize: '0.78rem' }}>
                    {selectedCardNo ? (isHi ? 'यहाँ टैप करें' : 'Click room to assign') : (isHi ? 'कार्ड यहाँ रखें' : 'Drop Article card here')}
                  </span>
                ) : (
                  cardsInRoom.map((c) => (
                    <span key={c.no} className="ez-aqi-pill good">
                      {c.displayNo || `Art. ${c.no}`} {!hardMode && `· ${(isHi ? c.titleHi : c.title).slice(0, 22)}`}
                    </span>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {feedback && (
        <div className={`ez-greeting-banner ${feedback.ok ? 'correct' : 'wrong'}`}>
          <Lightbulb size={15} /> <span>{feedback.text}</span>
        </div>
      )}

      {done ? (
        <div className="ezl-win-panel">
          <StarRow stars={stars} size={22} />
          <h3>{isHi ? 'सभी कक्ष सही पूर्ण हुए!' : 'All Rooms Sorted Cleanly!'}</h3>
          <p className="ez-muted-copy">{mistakes === 0 ? 'Perfect score — 0 slips!' : `${mistakes} correction(s) resolved.`}</p>
          <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={() => resetRound(houseId)}>
            <RefreshCw size={14} /> {isHi ? 'अगला राउंड खेलें' : 'Next House Mix'}
          </button>
        </div>
      ) : (
        <div className="ezl-tray-wrap">
          <div className="ezl-tray-head">
            {isHi ? `कार्ड खींचें या टैप करके कक्ष चुनें (${remaining.length} शेष)` : `Drag or select an Article card, then assign it (${remaining.length} left)`}
          </div>
          <div className="ezl-tray-grid">
            {remaining.map((card) => {
              const sel = selectedCardNo === card.no;
              return (
                <button
                  key={card.no}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', card.no);
                    setSelectedCardNo(card.no);
                  }}
                  onClick={() => setSelectedCardNo(sel ? null : card.no)}
                  className={`ezl-tray-item${sel ? ' selected' : ''}`}
                >
                  <strong>{card.displayNo || `Art. ${card.no}`}</strong>
                  {!hardMode && <span>{isHi ? card.titleHi : card.title}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function RoadRepairGame({ isHi, onFinish }) {
  const [selectedRoadId, setSelectedRoadId] = useState('auto');
  const [nonce, setNonce] = useState(1);

  const puzzle = useMemo(() => {
    let section;
    if (selectedRoadId !== 'auto') {
      section = ROAD_REPAIR_SECTIONS.find((r) => r.id === selectedRoadId) || ROAD_REPAIR_SECTIONS[0];
    } else {
      const { items } = pickUnseenBankItems(ROAD_REPAIR_SECTIONS, 1, 'arena_repair_v1', (r) => r.id);
      section = items[0] || ROAD_REPAIR_SECTIONS[0];
    }
    const indices = section.stations.map((_, i) => i);
    const gapSet = new Set(shuffleList(indices.slice(1)).slice(0, Math.min(3, section.stations.length - 1)));
    const tray = shuffleList(
      section.stations
        .map((st, idx) => ({ ...st, idx }))
        .filter((st) => gapSet.has(st.idx)),
    );
    return { section, gapSet, tray };
  }, [selectedRoadId, nonce]);

  const [filled, setFilled] = useState({});
  const [pickedIdx, setPickedIdx] = useState(null);
  const [mistakes, setMistakes] = useState(0);
  const [hint, setHint] = useState(null);

  const resetRoad = (nextId = selectedRoadId) => {
    setSelectedRoadId(nextId);
    setFilled({});
    setPickedIdx(null);
    setMistakes(0);
    setHint(null);
    setNonce((n) => n + 1);
  };

  const used = new Set(Object.values(filled).map((v) => v.idx));
  const remaining = puzzle.tray.filter((p) => !used.has(p.idx));
  const done = remaining.length === 0;
  const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;

  React.useEffect(() => {
    if (done) onFinish(stars);
  }, [done, stars, onFinish]);

  const tryFill = (slotIdx, pieceIdx) => {
    const piece = puzzle.tray.find((t) => t.idx === Number(pieceIdx));
    if (!piece) return;
    if (piece.idx === slotIdx) {
      setFilled((prev) => ({ ...prev, [slotIdx]: piece }));
      setPickedIdx(null);
      setHint({ ok: true, text: `Repaired Art. ${piece.no} — ${piece.label}` });
    } else {
      setMistakes((m) => m + 1);
      const prevSt = puzzle.section.stations[slotIdx - 1];
      const nextSt = puzzle.section.stations[slotIdx + 1];
      setHint({
        ok: false,
        text: `Check numerical order: ${prevSt ? `Art. ${prevSt.no}` : 'Start'} → [ ? ] → ${nextSt ? `Art. ${nextSt.no}` : 'End'}`,
      });
    }
  };

  return (
    <div className="ezl-game-inner">
      <div className="ezl-game-controls">
        <select
          className="ez-pyq-select"
          style={{ maxWidth: 360 }}
          value={selectedRoadId}
          onChange={(e) => resetRoad(e.target.value)}
          aria-label="Choose Road Sequence"
        >
          <option value="auto">{isHi ? 'स्वतः अगला अनदेखा मार्ग चुनें' : 'Auto (Non-Repeating Sequences)'}</option>
          {ROAD_REPAIR_SECTIONS.map((r) => (
            <option key={r.id} value={r.id}>{isHi ? r.titleHi : r.title}</option>
          ))}
        </select>

        <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => resetRoad(selectedRoadId)}>
          <RefreshCw size={13} /> {isHi ? 'अगला क्रम' : 'Next Road'}
        </button>
      </div>

      <h3 style={{ margin: '0 0 10px', fontSize: '0.98rem' }}>
        {isHi ? puzzle.section.titleHi : puzzle.section.title}
      </h3>

      <div className="ezl-road-grid">
        {puzzle.section.stations.map((st, idx) => {
          const isGap = puzzle.gapSet.has(idx);
          const repaired = filled[idx];
          if (!isGap) {
            return (
              <div key={st.no} className="ezl-road-step">
                <strong>Art. {st.no}</strong>
                <span>{st.label}</span>
              </div>
            );
          }
          if (repaired) {
            return (
              <div key={st.no} className="ezl-road-step repaired">
                <strong>✓ Art. {repaired.no}</strong>
                <span>{repaired.label}</span>
              </div>
            );
          }
          return (
            <button
              key={st.no}
              type="button"
              className={`ezl-road-step missing${pickedIdx !== null ? ' active-target' : ''}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const p = e.dataTransfer.getData('text/plain');
                if (p !== '') tryFill(idx, p);
              }}
              onClick={() => { if (pickedIdx !== null) tryFill(idx, pickedIdx); }}
            >
              <strong>Missing Milestone</strong>
              <span>{pickedIdx !== null ? (isHi ? 'यहाँ क्लिक करें' : 'Click to place') : 'Empty slot'}</span>
            </button>
          );
        })}
      </div>

      {hint && (
        <div className={`ez-greeting-banner ${hint.ok ? 'correct' : 'wrong'}`}>
          <Lightbulb size={15} /> <span>{hint.text}</span>
        </div>
      )}

      {done ? (
        <div className="ezl-win-panel">
          <StarRow stars={stars} size={22} />
          <h3>{isHi ? 'सड़क मार्ग पूरा हुआ!' : 'Sequence Restored!'}</h3>
          <p className="ez-muted-copy">{mistakes === 0 ? 'All missing milestones restored on first attempt!' : `${mistakes} misplacement(s) fixed.`}</p>
          <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={() => resetRoad(selectedRoadId)}>
            <RefreshCw size={14} /> {isHi ? 'नया अनुच्छेद क्रम' : 'Next Road Sequence'}
          </button>
        </div>
      ) : (
        <div className="ezl-tray-wrap">
          <div className="ezl-tray-head">{isHi ? 'सही कार्ड चुनें:' : 'Select or drag a piece into a missing slot:'}</div>
          <div className="ezl-tray-grid">
            {remaining.map((p) => (
              <button
                key={p.no}
                type="button"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', String(p.idx));
                  setPickedIdx(p.idx);
                }}
                onClick={() => setPickedIdx(pickedIdx === p.idx ? null : p.idx)}
                className={`ezl-tray-item${pickedIdx === p.idx ? ' selected' : ''}`}
              >
                <strong>Art. {p.no}</strong>
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function PictureDecodeGame({ isHi, partFilter, onFinish }) {
  const [nonce, setNonce] = useState(1);

  const partArticleNos = useMemo(() => {
    if (partFilter === 'all') return null;
    const part = CONSTITUTION_PARTS.find((p) => p.id === partFilter);
    return part ? new Set(part.clusters.flatMap((c) => c.items.map((a) => a.no))) : null;
  }, [partFilter]);

  const roundPuzzles = useMemo(() => {
    const { items } = pickUnseenBankItems(
      PICTURE_DECODE_PUZZLES,
      4,
      `arena_decode_${partFilter}`,
      (p) => p.id,
      partArticleNos ? (p) => partArticleNos.has(p.no) : null,
    );
    return items;
  }, [nonce, partFilter, partArticleNos]);

  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [triesLeft, setTriesLeft] = useState(3);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [solved, setSolved] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [donePuzzle, setDonePuzzle] = useState(false);

  const cur = roundPuzzles[idx];
  const sessionDone = idx >= roundPuzzles.length;

  React.useEffect(() => {
    if (sessionDone) {
      const stars = solved >= 4 && hintsUsed <= 1 ? 3 : solved >= 2 ? 2 : 1;
      onFinish(stars);
    }
  }, [sessionDone, solved, hintsUsed, onFinish]);

  const resetSet = () => {
    setIdx(0);
    setInput('');
    setTriesLeft(3);
    setHintsUsed(0);
    setSolved(0);
    setScore(0);
    setFeedback(null);
    setDonePuzzle(false);
    setNonce((n) => n + 1);
  };

  const handleCheck = (e) => {
    e.preventDefault();
    if (!cur || donePuzzle) return;
    const cleaned = input.trim().toUpperCase().replace(/^ART(?:ICLE)?\.?\s*/i, '').replace(/\s+/g, '');
    if (!cleaned) return;
    if (cur.accept.some((a) => a.toUpperCase() === cleaned)) {
      const pts = Math.max(40, 100 - (3 - triesLeft) * 20 - hintsUsed * 15);
      setScore((s) => s + pts);
      setSolved((c) => c + 1);
      setFeedback({ ok: true, text: `Correct! Article ${cur.no} — ${cur.trick}` });
      setDonePuzzle(true);
    } else if (triesLeft > 1) {
      setTriesLeft((t) => t - 1);
      setFeedback({ ok: false, text: `"${cleaned}" did not match. ${triesLeft - 1} attempt(s) remaining.` });
    } else {
      setTriesLeft(0);
      setFeedback({ ok: false, text: `Answer: Article ${cur.no} — ${cur.trick}` });
      setDonePuzzle(true);
    }
  };

  if (sessionDone) {
    const stars = solved >= 4 && hintsUsed <= 1 ? 3 : solved >= 2 ? 2 : 1;
    return (
      <div className="ezl-win-panel">
        <StarRow stars={stars} size={22} />
        <h3>{isHi ? `चित्र डिकोड पूर्ण (${solved}/${roundPuzzles.length})` : `Picture Decode Complete (${solved}/${roundPuzzles.length})`}</h3>
        <p className="ez-muted-copy">Round Score: {score} pts</p>
        <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={resetSet}>
          <RefreshCw size={14} /> {isHi ? 'अगले 4 नए दृश्य' : 'Load 4 Fresh Scenes'}
        </button>
      </div>
    );
  }

  return (
    <div className="ezl-decode-wrap">
      <div className="ezl-decode-header">
        <span>{isHi ? `पहेली ${idx + 1} / ${roundPuzzles.length}` : `Case ${idx + 1} of ${roundPuzzles.length}`}</span>
        <div style={{ display: 'flex', gap: 10 }}>
          <span className="ez-aqi-pill info">{triesLeft} tries left</span>
          <span className="ez-aqi-pill warn">{score} pts</span>
        </div>
      </div>

      <div className="ezl-decode-stage">
        <span className="ez-aqi-pill good">{cur.sceneBadge}</span>
        <div className="ezl-scene-symbol">{cur.sceneEmoji}</div>
        <h4>{isHi ? cur.titleHintHi : cur.titleHint}</h4>
        <p>{isHi ? cur.storyHi : cur.story}</p>
      </div>

      {hintsUsed >= 1 && <div className="ezl-hint-bar"><Lightbulb size={14} /> {isHi ? cur.hint1Hi : cur.hint1}</div>}
      {hintsUsed >= 2 && <div className="ezl-hint-bar"><Sparkles size={14} /> {isHi ? cur.hint2Hi : cur.hint2}</div>}

      {!donePuzzle ? (
        <form onSubmit={handleCheck} className="ezl-decode-form">
          <div className="ezl-decode-row">
            <span>Article</span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isHi ? 'जैसे 21 या 21A' : 'e.g. 21 or 21A'}
              autoComplete="off"
            />
            <button type="submit" className="ez-btn ez-btn-primary ez-btn-sm">{isHi ? 'जांचें' : 'Verify'}</button>
            {hintsUsed < 2 && (
              <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => setHintsUsed((h) => h + 1)}>
                Hint ({hintsUsed}/2)
              </button>
            )}
          </div>
        </form>
      ) : (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button
            type="button"
            className="ez-btn ez-btn-emerald ez-btn-sm"
            onClick={() => {
              setIdx((i) => i + 1);
              setInput('');
              setTriesLeft(3);
              setHintsUsed(0);
              setFeedback(null);
              setDonePuzzle(false);
            }}
          >
            {idx + 1 < roundPuzzles.length ? 'Next Scene →' : 'View Results'}
          </button>
        </div>
      )}

      {feedback && (
        <div className={`ez-greeting-banner ${feedback.ok ? 'correct' : 'wrong'}`}>
          <Lightbulb size={15} /> <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}

function FlashCardsGame({ isHi, subjectId = 'polity', customPool, partFilter, hotOnly, knownSet, onMarkKnown, onFinish }) {
  const [nonce, setNonce] = useState(1);
  const [excludeKnown, setExcludeKnown] = useState(false);

  const initialDeck = useMemo(() => {
    const base = customPool && customPool.length ? customPool : ALL_ARTICLES.map((a) => ({ ...a, displayNo: `Art. ${a.no}` }));
    let source = hotOnly ? base.filter((a) => a.hot) : base;
    if (source.length === 0) source = base;
    if (excludeKnown) {
      const unlearned = source.filter((a) => !knownSet.has(a.no));
      if (unlearned.length >= 2) source = unlearned;
    }
    const { items } = pickUnseenBankItems(
      source,
      Math.min(8, source.length),
      `arena_flash_${subjectId}_${partFilter}_${hotOnly}`,
      (a) => a.no,
      partFilter !== 'all' ? (a) => a.partId === partFilter : null,
    );
    return items;
  }, [nonce, subjectId, customPool, partFilter, hotOnly, excludeKnown, knownSet]);

  const [queue, setQueue] = useState(initialDeck);
  const [flipped, setFlipped] = useState(false);
  const [requeued, setRequeued] = useState(0);
  const [cleared, setCleared] = useState(0);

  React.useEffect(() => {
    setQueue(initialDeck);
    setFlipped(false);
    setRequeued(0);
    setCleared(0);
  }, [initialDeck]);

  const card = queue[0];
  const done = queue.length === 0;
  const stars = requeued <= 1 ? 3 : requeued <= 4 ? 2 : 1;

  React.useEffect(() => {
    if (done && cleared > 0) onFinish(stars);
  }, [done, cleared, stars, onFinish]);

  if (done) {
    return (
      <div className="ezl-win-panel">
        <StarRow stars={stars} size={22} />
        <h3>{isHi ? 'डेक पूर्ण हुआ!' : 'Flashcard Session Complete!'}</h3>
        <p className="ez-muted-copy">{cleared} {isHi ? 'कार्ड पूर्ण हुए' : 'cards reviewed cleanly'} ({requeued} repeated).</p>
        <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={() => setNonce((n) => n + 1)}>
          <RefreshCw size={14} /> {isHi ? 'नए 8 कार्ड खोलें' : 'Load Fresh 8 Cards'}
        </button>
      </div>
    );
  }

  return (
    <div className="ezl-flash-container">
      <div className="ezl-game-controls">
        <label className="ezl-checkbox-chip">
          <input type="checkbox" checked={excludeKnown} onChange={(e) => setExcludeKnown(e.target.checked)} />
          <span>{isHi ? 'सिर्फ अन-सीखे कार्ड दिखाएँ' : 'Focus on Unlearned Only'}</span>
        </label>
        <div style={{ display: 'flex', gap: 10, fontSize: '0.84rem', fontWeight: 700, color: 'var(--muted)' }}>
          <span>{queue.length} {isHi ? 'शेष' : 'left'}</span>
          <span style={{ color: 'var(--emerald)' }}>✓ {cleared} {isHi ? 'पूर्ण' : 'cleared'}</span>
        </div>
      </div>

      <div
        className={`ezl-flashcard${flipped ? ' flipped' : ''}`}
        onClick={() => setFlipped((f) => !f)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setFlipped((f) => !f); }}
      >
        {!flipped ? (
          <div className="ezl-fc-front">
            <span className="ez-pyq-exam-tag" style={{ background: `${card.partColor || '#1d4ed8'}1c`, color: card.partColor || '#1d4ed8' }}>
              {card.partRoman || ''} · {isHi ? card.partTitleHi : card.partTitle}
            </span>
            <div className="ezl-fc-number">{card.displayNo || `Art. ${card.no}`}</div>
            <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.88rem' }}>
              {isHi ? 'नियम व मुख्य तथ्य याद करें, फिर उत्तर देखने के लिए कार्ड पर क्लिक करें।' : 'Recall the key fact & memory rule, then click to flip the answer.'}
            </p>
          </div>
        ) : (
          <div className="ezl-fc-back">
            <span className="ezl-art-badge" style={{ color: card.partColor || '#1d4ed8', borderColor: `${card.partColor || '#1d4ed8'}55` }}>
              {card.displayNo || `Article ${card.no}`}
            </span>
            <h4 style={{ margin: '6px 0 4px', fontSize: '1.08rem' }}>{isHi ? card.titleHi : card.title}</h4>
            <p className="ez-muted-copy" style={{ margin: '0 0 10px', fontSize: '0.88rem', lineHeight: 1.5 }}>
              {isHi ? card.summaryHi : card.summary}
            </p>
            <div className="ezl-at-trick">
              <Lightbulb size={14} color="var(--amber)" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{isHi ? card.trickHi : card.trick}</span>
            </div>
          </div>
        )}
      </div>

      <div className="ezl-flash-btns">
        <button
          type="button"
          className="ez-btn ez-btn-outline ez-btn-sm"
          onClick={() => {
            setRequeued((r) => r + 1);
            setQueue((prev) => {
              const rest = prev.slice(1);
              return [...rest.slice(0, 3), card, ...rest.slice(3)];
            });
            setFlipped(false);
          }}
        >
          <RotateCcw size={14} /> {isHi ? 'फिर से देखें' : 'Review Again'}
        </button>
        <button
          type="button"
          className="ez-btn ez-btn-emerald ez-btn-sm"
          onClick={() => {
            if (onMarkKnown) onMarkKnown(card.no, true);
            setCleared((c) => c + 1);
            setQueue((prev) => prev.slice(1));
            setFlipped(false);
          }}
        >
          <CheckCircle2 size={14} /> {isHi ? 'याद हो गया ✓' : 'I Know This ✓'}
        </button>
      </div>
    </div>
  );
}
