import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Home,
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
  MOST_ASKED_ARTICLES,
  PICTURE_DECODE_PUZZLES,
  ROAD_REPAIR_SECTIONS,
} from '../../data/constitutionArticles';
import { ARENA_RANKS, getArenaRank } from '../../utils/learnStorage';
import { pickUnseenBankItems } from '../../utils/nonRepeatingPicker';

function shuffleList(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function StarRow({ stars, max = 3, size = 18 }) {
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
    emoji: '🏠',
    title: 'Room Sorter',
    titleHi: 'रूम सॉर्टर (सही कक्ष चुनें)',
    tagline: 'Drop each Article into its Constitutional group room. Toggle Hard Mode for pure number discipline.',
    taglineHi: 'प्रत्येक अनुच्छेद को सही संवैधानिक कमरे में रखें। हार्ड मोड में केवल संख्या से पहचानें।',
  },
  {
    id: 'repair',
    emoji: '🛣️',
    title: 'Road Repair',
    titleHi: 'रोड रिपेयर (क्रम भरें)',
    tagline: 'Stations follow Constitution number order. Fill every pothole by reading neighbours on both sides.',
    taglineHi: 'अनुच्छेदों की क्रमिक सड़क के गड्ढे भरें — दोनों तरफ के अनुच्छेद देखकर सही क्रम चुनें।',
  },
  {
    id: 'decode',
    emoji: '🖼️',
    title: 'Picture Decode',
    titleHi: 'चित्र पहचान (अनुच्छेद खोजें)',
    tagline: 'Every visual story encodes one landmark Article. Type the number (e.g. 21 or 21A) within 3 tries.',
    taglineHi: 'हर चित्र कहानी में एक प्रसिद्ध अनुच्छेद छिपा है — सही संख्या (जैसे 21 या 21A) दर्ज करें।',
  },
  {
    id: 'flash',
    emoji: '🗂️',
    title: 'Flash Cards',
    titleHi: 'फ्लैश कार्ड्स (रिवीजन डेक)',
    tagline: 'Recall the topic from the Article number, flip to verify trick & mark known or re-queue.',
    taglineHi: 'अनुच्छेद संख्या पढ़कर विषय सोचें, कार्ड पलटकर मेमोरी ट्रिक जांचें।',
  },
];

export default function ArticleArena({
  lang = 'en',
  arenaProgress,
  onSaveStars,
  onMarkKnown,
}) {
  const isHi = lang === 'hi';
  const [activeMode, setActiveMode] = useState('sorter');
  const [showHowTo, setShowHowTo] = useState(false);

  const totalStars = Object.values(arenaProgress.stars || {}).reduce((s, n) => s + (Number(n) || 0), 0);
  const rank = getArenaRank(totalStars);
  const nextRank = ARENA_RANKS.find((r) => r.minStars > totalStars) || null;

  return (
    <div className="ezl-arena-wrap">
      {/* Arena Hero & Star Rank Banner */}
      <section className="ezl-paper-hero ezl-arena-hero">
        <div className="ezl-hero-top">
          <div>
            <span className="ezl-eyebrow"><Trophy size={13} /> {isHi ? 'आर्टिकल अखाड़ा · 4 इंटरैक्टिव खेल' : 'Article Arena · Zero-Repeat Mastery Games'}</span>
            <h2>{isHi ? 'संविधान अभ्यास अखाड़ा' : 'Sort, Repair, Decode & Flip'}</h2>
            <p className="ezl-subcopy">
              {isHi
                ? 'गलत जवाब पर तुरंत मेमोरी ट्रिक दिखेगी। सभी खेल बिना दोहराव नए सेट लाते हैं।'
                : 'Wrong answers teach you the memory trick on the spot. Collect 3 stars in all 4 modes to unlock Chief Justice rank.'}
            </p>
          </div>
          <div className="ezl-rank-badge-card">
            <div className="ezl-rank-top">
              <span className="ezl-rank-crown">⚖️</span>
              <div>
                <div className="ezl-rank-label">{isHi ? 'आपकी वर्तमान रैंक' : 'Current Rank'}</div>
                <strong>{isHi ? rank.titleHi : rank.title}</strong>
              </div>
            </div>
            <div className="ezl-rank-stars">
              <Star size={16} fill="#f59e0b" color="#d97706" />
              <strong>{totalStars} / 12 {isHi ? 'सितारे' : 'Stars'}</strong>
              {nextRank && (
                <span className="ezl-next-rank">
                  · {nextRank.minStars - totalStars} {isHi ? 'आगे' : 'to'} {isHi ? nextRank.titleHi : nextRank.title}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Mode Selector Cards */}
        <div className="ezl-arena-tabs">
          {ARENA_GAMES.map((g) => {
            const st = arenaProgress.stars?.[g.id] || 0;
            const active = activeMode === g.id;
            return (
              <button
                key={g.id}
                type="button"
                className={`ezl-arena-tab${active ? ' active' : ''}`}
                onClick={() => setActiveMode(g.id)}
              >
                <div className="ezl-arena-tab-top">
                  <span className="ezl-arena-emoji">{g.emoji}</span>
                  <StarRow stars={st} size={15} />
                </div>
                <strong>{isHi ? g.titleHi : g.title}</strong>
                <p>{isHi ? g.taglineHi : g.tagline}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Mode Play Stage */}
      <div className="ezl-arena-stage">
        <div className="ezl-stage-header">
          <div className="ezl-stage-title">
            <span>{ARENA_GAMES.find((m) => m.id === activeMode)?.emoji}</span>
            <strong>{isHi ? ARENA_GAMES.find((m) => m.id === activeMode)?.titleHi : ARENA_GAMES.find((m) => m.id === activeMode)?.title}</strong>
          </div>
          <button type="button" className="ezl-howto-btn" onClick={() => setShowHowTo((s) => !s)}>
            <HelpCircle size={15} /> {isHi ? (showHowTo ? 'मदद छुपाएँ' : 'कैसे खेलें') : (showHowTo ? 'Hide Guide' : 'How to play')}
          </button>
        </div>

        {showHowTo && <HowToPlayCard mode={activeMode} isHi={isHi} />}

        {activeMode === 'sorter' && <RoomSorterGame isHi={isHi} onFinish={(st) => onSaveStars('sorter', st)} />}
        {activeMode === 'repair' && <RoadRepairGame isHi={isHi} onFinish={(st) => onSaveStars('repair', st)} />}
        {activeMode === 'decode' && <PictureDecodeGame isHi={isHi} onFinish={(st) => onSaveStars('decode', st)} />}
        {activeMode === 'flash' && (
          <FlashCardsGame
            isHi={isHi}
            onMarkKnown={onMarkKnown}
            onFinish={(st) => onSaveStars('flash', st)}
          />
        )}
      </div>
    </div>
  );
}

function HowToPlayCard({ mode, isHi }) {
  const tips = {
    sorter: isHi
      ? ['प्रत्येक कक्ष अनुच्छेदों का एक विषय समूह है (जैसे "समानता का अधिकार, 14–18")।', 'नीचे से कार्ड खींचकर (Drag) या टैप करके सही कक्ष में रखें।', 'हार्ड मोड चालू करने पर अनुच्छेद का शीर्षक व कक्ष सीमा छिप जाती है।']
      : ['Each room is one topic cluster (e.g. Right to Equality 14–18).', 'Drag any bottom card into its room — OR tap the card then tap the room.', 'Enable Hard Mode to hide titles & ranges and test raw number recall!'],
    repair: isHi
      ? ['सड़क पर अनुच्छेद क्रम से चलते हैं, बीच में कुछ गड्ढे खाली हैं।', 'ट्रे से सही कार्ड चुनकर या खींचकर खाली जगह (Pothole) भरें।', 'दोनों ओर लिखे अनुच्छेद पढ़ें — क्रम अपने-आप सही उत्तर बता देगा।']
      : ['Articles appear in increasing number order, with missing potholes.', 'Drag or tap a piece from the bottom tray into the matching pothole.', 'Look at the neighbour stations on left and right for instant clues!'],
    decode: isHi
      ? ['हर चित्र कहानी एक संवैधानिक अनुच्छेद की ओर इशारा करती है।', 'सही संख्या (जैसे 21, 21A, 32) बॉक्स में टाइप करके Check दबाएँ।', 'ज़रूरत पर Hint ले सकते हैं; हर पहेली पर अधिकतम 3 प्रयास मिलेंगे।']
      : ['Read the visual icon scene carefully — it portrays one famous Article.', 'Type the article number (e.g. 21, 21A, 356) and press Check.', 'Stuck? Tap Hint for memory clues. You get 3 tries per puzzle!'],
    flash: isHi
      ? ['सामने केवल अनुच्छेद संख्या दिखेगी — पहले मन में विषय बोलें।', 'कार्ड पलटने (Flip) के लिए टैप करें और पीछे दी गई मेमोरी ट्रिक पढ़ें।', '"याद है" दबाकर कार्ड हटाएँ या "फिर से देखें" से डेक में वापस रखें।']
      : ['Read the Article number first and try recalling its rule aloud.', 'Tap anywhere on the card to flip and read its full rule & memory trick.', 'Choose "I know it" to clear the card, or "Again" to review later!'],
  };
  return (
    <div className="ezl-howto-panel">
      <ul>
        {tips[mode].map((line, i) => <li key={i}>{line}</li>)}
      </ul>
    </div>
  );
}

// ---------- GAME 1: ROOM SORTER (Drag OR Tap + Hard Mode + Instant Trick Popup) ----------
function RoomSorterGame({ isHi, onFinish }) {
  const houses = useMemo(() => buildSorterHouses(), []);
  const [houseId, setHouseId] = useState('mixed');
  const [hardMode, setHardMode] = useState(false);
  const [roundNonce, setRoundNonce] = useState(1);

  const activeHouse = useMemo(() => houses.find((h) => h.id === houseId) || houses[0], [houses, houseId]);

  const roundSetup = useMemo(() => {
    const roomsPicked = shuffleList(activeHouse.rooms).slice(0, 4);
    const chosenArticles = [];
    const seenNos = new Set();
    // Pick up to 2 unseen/distinct articles per selected room (8 cards total)
    for (const room of roomsPicked) {
      const pool = shuffleList(room.articles);
      for (const a of pool.slice(0, 2)) {
        if (!seenNos.has(a.no)) {
          seenNos.add(a.no);
          chosenArticles.push({ ...a, targetRoomId: room.id });
        }
      }
    }
    return {
      rooms: roomsPicked,
      tray: shuffleList(chosenArticles).slice(0, 8),
    };
  }, [activeHouse, roundNonce]);

  const [placed, setPlaced] = useState({}); // { roomId: [article...] }
  const [selectedCardNo, setSelectedCardNo] = useState(null);
  const [mistakes, setMistakes] = useState(0);
  const [trickFeedback, setTrickFeedback] = useState(null);
  const [shakingRoom, setShakingRoom] = useState(null);

  const resetRound = (nextHouseId = houseId) => {
    if (nextHouseId !== houseId) setHouseId(nextHouseId);
    setPlaced({});
    setSelectedCardNo(null);
    setMistakes(0);
    setTrickFeedback(null);
    setShakingRoom(null);
    setRoundNonce((n) => n + 1);
  };

  const placedNos = useMemo(() => {
    const s = new Set();
    Object.values(placed).forEach((arr) => arr.forEach((a) => s.add(a.no)));
    return s;
  }, [placed]);

  const remainingCards = roundSetup.tray.filter((c) => !placedNos.has(c.no));
  const done = roundSetup.tray.length > 0 && remainingCards.length === 0;
  const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;

  React.useEffect(() => {
    if (done) onFinish(stars);
  }, [done, stars, onFinish]);

  const attemptPlace = (cardNo, roomId) => {
    const card = roundSetup.tray.find((c) => c.no === cardNo);
    if (!card || placedNos.has(cardNo)) return;

    if (card.targetRoomId === roomId) {
      setPlaced((prev) => ({
        ...prev,
        [roomId]: [...(prev[roomId] || []), card],
      }));
      setSelectedCardNo(null);
      setTrickFeedback({
        ok: true,
        text: `✓ Art. ${card.no}: ${isHi ? card.trickHi : card.trick}`,
      });
    } else {
      setMistakes((m) => m + 1);
      setShakingRoom(roomId);
      setTimeout(() => setShakingRoom(null), 500);
      setTrickFeedback({
        ok: false,
        text: isHi
          ? `गलत कक्ष! अनुच्छेद ${card.no} याद करें: ${card.trickHi}`
          : `Not that room! Remember Art. ${card.no}: ${card.trick}`,
      });
    }
  };

  return (
    <div className="ezl-sorter-body">
      <div className="ezl-sorter-controls">
        <div className="ezl-select-wrap">
          <Home size={15} />
          <select value={houseId} onChange={(e) => resetRound(e.target.value)} aria-label="Select Constitution House">
            {houses.map((h) => (
              <option key={h.id} value={h.id}>{isHi ? h.nameHi : h.name}</option>
            ))}
          </select>
        </div>

        <label className="ezl-hard-toggle">
          <input type="checkbox" checked={hardMode} onChange={(e) => setHardMode(e.target.checked)} />
          <span>{hardMode ? <EyeOff size={14} /> : <Eye size={14} />} {isHi ? 'हार्ड मोड' : 'Hard Mode'}</span>
        </label>

        <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => resetRound(houseId)}>
          <RefreshCw size={14} /> {isHi ? 'नया राउंड' : 'New Mix'}
        </button>
      </div>

      {/* Rooms Grid */}
      <div className="ezl-rooms-grid">
        {roundSetup.rooms.map((room) => {
          const cardsInRoom = placed[room.id] || [];
          return (
            <div
              key={room.id}
              className={`ezl-room-box${shakingRoom === room.id ? ' shake' : ''}${selectedCardNo ? ' targetable' : ''}`}
              style={{ '--rm-color': room.color }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const draggedNo = e.dataTransfer.getData('text/plain');
                if (draggedNo) attemptPlace(draggedNo, room.id);
              }}
              onClick={() => {
                if (selectedCardNo) attemptPlace(selectedCardNo, room.id);
              }}
            >
              <div className="ezl-room-head">
                <span className="ezl-room-emoji">{room.emoji}</span>
                <div>
                  <strong>{isHi ? room.titleHi : room.title}</strong>
                  {!hardMode && <div className="ezl-room-range">{room.rangeLabel}</div>}
                </div>
              </div>
              <div className="ezl-room-placed">
                {cardsInRoom.length === 0 ? (
                  <span className="ezl-room-hint">
                    {selectedCardNo
                      ? (isHi ? 'यहाँ टैप करें' : 'Tap here to place')
                      : (isHi ? 'कार्ड यहाँ रखें' : 'Drop Article cards here')}
                  </span>
                ) : (
                  cardsInRoom.map((c) => (
                    <span key={c.no} className="ezl-placed-pill">
                      ✓ Art. {c.no} {!hardMode && `· ${(isHi ? c.titleHi : c.title).slice(0, 26)}`}
                    </span>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {trickFeedback && (
        <div className={`ezl-feedback-toast ${trickFeedback.ok ? 'ok' : 'err'}`}>
          <Lightbulb size={15} />
          <span>{trickFeedback.text}</span>
        </div>
      )}

      {done ? (
        <div className="ezl-win-card">
          <StarRow stars={stars} size={24} />
          <h3>{isHi ? 'सभी कक्ष सही भर गए!' : 'House Sorted!'}</h3>
          <p>{mistakes === 0 ? (isHi ? 'बिना किसी गलती के पूर्ण 3 सितारे!' : 'Flawless sorting — 0 slips, full 3 stars!') : `${mistakes} slip(s) corrected.`}</p>
          <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={() => resetRound(houseId)}>
            <RefreshCw size={14} /> {isHi ? 'अगला नया राउंड' : 'Play Fresh House Round'}
          </button>
        </div>
      ) : (
        <div className="ezl-tray-section">
          <div className="ezl-tray-label">
            {isHi ? `कार्ड खींचें या टैप करके कक्ष चुनें (${remainingCards.length} शेष):` : `Drag a card or tap-to-place into a room (${remainingCards.length} left):`}
          </div>
          <div className="ezl-tray-cards">
            {remainingCards.map((card) => {
              const selected = selectedCardNo === card.no;
              return (
                <button
                  key={card.no}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', card.no);
                    setSelectedCardNo(card.no);
                  }}
                  onClick={() => setSelectedCardNo(selected ? null : card.no)}
                  className={`ezl-tray-card${selected ? ' selected' : ''}`}
                >
                  <strong>Art. {card.no}</strong>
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

// ---------- GAME 2: ROAD REPAIR (Ordered Stations with Non-Repeating Potholes) ----------
function RoadRepairGame({ isHi, onFinish }) {
  const [nonce, setNonce] = useState(1);
  const puzzle = useMemo(() => {
    const { items } = pickUnseenBankItems(ROAD_REPAIR_SECTIONS, 1, 'arena_repair_v1', (r) => r.id);
    const section = items[0] || ROAD_REPAIR_SECTIONS[0];
    const indices = section.stations.map((_, i) => i);
    // Punch 3 middle potholes (keep first anchor visible if helpful, or pick 3 well-spaced gaps)
    const gapSet = new Set(shuffleList(indices.slice(1)).slice(0, Math.min(3, section.stations.length - 1)));
    const tray = shuffleList(
      section.stations
        .map((st, idx) => ({ ...st, idx }))
        .filter((st) => gapSet.has(st.idx)),
    );
    return { section, gapSet, tray };
  }, [nonce]);

  const [filled, setFilled] = useState({}); // idx -> station
  const [pickedPieceIdx, setPickedPieceIdx] = useState(null);
  const [mistakes, setMistakes] = useState(0);
  const [hintMsg, setHintMsg] = useState('');

  const filledIdxSet = new Set(Object.keys(filled).map(Number));
  const usedPieceIdxs = new Set(Object.values(filled).map((v) => v.idx));
  const remainingTray = puzzle.tray.filter((p) => !usedPieceIdxs.has(p.idx));
  const done = remainingTray.length === 0;
  const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;

  React.useEffect(() => {
    if (done) onFinish(stars);
  }, [done, stars, onFinish]);

  const resetNext = () => {
    setFilled({});
    setPickedPieceIdx(null);
    setMistakes(0);
    setHintMsg('');
    setNonce((n) => n + 1);
  };

  const tryFill = (slotIdx, pieceIdx) => {
    const piece = puzzle.tray.find((t) => t.idx === Number(pieceIdx));
    if (!piece) return;
    if (piece.idx === slotIdx) {
      setFilled((prev) => ({ ...prev, [slotIdx]: piece }));
      setPickedPieceIdx(null);
      setHintMsg(`✓ Patched Art. ${piece.no} — ${piece.label}`);
    } else {
      setMistakes((m) => m + 1);
      const prevSt = puzzle.section.stations[slotIdx - 1];
      const nextSt = puzzle.section.stations[slotIdx + 1];
      setHintMsg(
        isHi
          ? `यह टुकड़ा यहाँ फिट नहीं बैठता! पड़ोसी देखें: ${prevSt ? `Art ${prevSt.no}` : 'Start'} → [ ? ] → ${nextSt ? `Art ${nextSt.no}` : 'End'}`
          : `Doesn’t match this order! Check neighbours: ${prevSt ? `Art. ${prevSt.no}` : 'Start'} → [ ? ] → ${nextSt ? `Art. ${nextSt.no}` : 'End'}`,
      );
    }
  };

  return (
    <div className="ezl-repair-body">
      <div className="ezl-repair-top">
        <div>
          <Route size={16} />
          <strong>{isHi ? puzzle.section.titleHi : puzzle.section.title}</strong>
        </div>
        <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={resetNext}>
          <RefreshCw size={14} /> {isHi ? 'अगली सड़क' : 'Next Road'}
        </button>
      </div>

      {/* Road Highway Track */}
      <div className="ezl-road-track">
        {puzzle.section.stations.map((st, idx) => {
          const isGap = puzzle.gapSet.has(idx);
          const repaired = filled[idx];
          if (!isGap) {
            return (
              <div key={st.no} className="ezl-road-node fixed">
                <span className="ezl-node-no">Art. {st.no}</span>
                <span className="ezl-node-lbl">{st.label}</span>
              </div>
            );
          }
          if (repaired) {
            return (
              <div key={st.no} className="ezl-road-node fixed repaired">
                <span className="ezl-node-no">✓ Art. {repaired.no}</span>
                <span className="ezl-node-lbl">{repaired.label}</span>
              </div>
            );
          }
          return (
            <button
              key={st.no}
              type="button"
              className={`ezl-road-node pothole${pickedPieceIdx !== null ? ' ready' : ''}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const pIdx = e.dataTransfer.getData('text/plain');
                if (pIdx !== '') tryFill(idx, pIdx);
              }}
              onClick={() => {
                if (pickedPieceIdx !== null) tryFill(idx, pickedPieceIdx);
              }}
            >
              <span className="ezl-pothole-icon">🕳️</span>
              <span className="ezl-pothole-txt">{pickedPieceIdx !== null ? (isHi ? 'यहाँ भरें' : 'Patch here') : 'Pothole'}</span>
            </button>
          );
        })}
      </div>

      {hintMsg && (
        <div className={`ezl-feedback-toast ${hintMsg.startsWith('✓') ? 'ok' : 'err'}`}>
          <Lightbulb size={15} />
          <span>{hintMsg}</span>
        </div>
      )}

      {done ? (
        <div className="ezl-win-card">
          <StarRow stars={stars} size={24} />
          <h3>{isHi ? 'सड़क पूरी तरह मरम्मत हो गई!' : 'Road Repaired Smoothly!'}</h3>
          <p>{mistakes === 0 ? (isHi ? 'एक ही प्रयास में सभी सही!' : 'Every station slotted without a slip!') : `${mistakes} misplacement(s) fixed.`}</p>
          <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={resetNext}>
            <RefreshCw size={14} /> {isHi ? 'नया क्रम खेलें' : 'Repair Next Highway'}
          </button>
        </div>
      ) : (
        <div className="ezl-tray-section">
          <div className="ezl-tray-label">{isHi ? 'खाली स्थानों के टुकड़े चुनें:' : 'Select or drag a piece into a pothole:'}</div>
          <div className="ezl-tray-cards">
            {remainingTray.map((piece) => {
              const sel = pickedPieceIdx === piece.idx;
              return (
                <button
                  key={piece.no}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', String(piece.idx));
                    setPickedPieceIdx(piece.idx);
                  }}
                  onClick={() => setPickedPieceIdx(sel ? null : piece.idx)}
                  className={`ezl-tray-card${sel ? ' selected' : ''}`}
                >
                  <strong>Art. {piece.no}</strong>
                  <span>{piece.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- GAME 3: PICTURE DECODE (Visual Scene -> Article Number, 3 Tries, Hints) ----------
function PictureDecodeGame({ isHi, onFinish }) {
  const [nonce, setNonce] = useState(1);
  const roundPuzzles = useMemo(() => {
    const { items } = pickUnseenBankItems(PICTURE_DECODE_PUZZLES, 4, 'arena_decode_v1', (p) => p.id);
    return items;
  }, [nonce]);

  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [triesLeft, setTriesLeft] = useState(3);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [roundFeedback, setRoundFeedback] = useState(null); // { ok, msg }
  const [roundDone, setRoundDone] = useState(false);

  const cur = roundPuzzles[idx];
  const sessionFinished = idx >= roundPuzzles.length;

  React.useEffect(() => {
    if (sessionFinished) {
      const stars = solvedCount >= 4 && hintsUsed <= 1 ? 3 : solvedCount >= 2 ? 2 : 1;
      onFinish(stars);
    }
  }, [sessionFinished, solvedCount, hintsUsed, onFinish]);

  const nextPuzzle = () => {
    setIdx((i) => i + 1);
    setInput('');
    setTriesLeft(3);
    setHintsUsed(0);
    setRoundFeedback(null);
    setRoundDone(false);
  };

  const resetSet = () => {
    setIdx(0);
    setInput('');
    setTriesLeft(3);
    setHintsUsed(0);
    setTotalScore(0);
    setSolvedCount(0);
    setRoundFeedback(null);
    setRoundDone(false);
    setNonce((n) => n + 1);
  };

  const handleCheck = (e) => {
    e.preventDefault();
    if (!cur || roundDone) return;
    const cleaned = input.trim().toUpperCase().replace(/^ART(?:ICLE)?\.?\s*/i, '').replace(/\s+/g, '');
    if (!cleaned) return;

    const matched = cur.accept.some((a) => a.toUpperCase() === cleaned);
    if (matched) {
      const pts = Math.max(40, 100 - (3 - triesLeft) * 20 - hintsUsed * 15);
      setTotalScore((s) => s + pts);
      setSolvedCount((c) => c + 1);
      setRoundFeedback({ ok: true, msg: `✓ Correct! Article ${cur.no} — ${cur.trick}` });
      setRoundDone(true);
    } else if (triesLeft > 1) {
      setTriesLeft((t) => t - 1);
      setRoundFeedback({
        ok: false,
        msg: isHi
          ? `"${cleaned}" सही नहीं है। ${triesLeft - 1} प्रयास बाकी हैं — संकेत (Hint) आज़माएँ!`
          : `Not "${cleaned}" — ${triesLeft - 1} try left! Check the visual clues or tap Hint.`,
      });
    } else {
      setTriesLeft(0);
      setRoundFeedback({ ok: false, msg: `Answer: Article ${cur.no} — ${cur.trick}` });
      setRoundDone(true);
    }
  };

  if (sessionFinished) {
    const stars = solvedCount >= 4 && hintsUsed <= 1 ? 3 : solvedCount >= 2 ? 2 : 1;
    return (
      <div className="ezl-win-card">
        <StarRow stars={stars} size={24} />
        <h3>{isHi ? `चित्र डिकोड पूरा (${solvedCount}/${roundPuzzles.length})` : `Picture Decode Complete (${solvedCount}/${roundPuzzles.length})`}</h3>
        <p>{isHi ? `कुल स्कोर: ${totalScore}` : `Round Score: ${totalScore} pts`}</p>
        <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={resetSet}>
          <RefreshCw size={14} /> {isHi ? 'अगली 4 पहेलियाँ (बिना दोहराव)' : 'Next 4 Unseen Pictures'}
        </button>
      </div>
    );
  }

  return (
    <div className="ezl-decode-card">
      <div className="ezl-decode-meta">
        <span>{isHi ? `पहेली ${idx + 1} / ${roundPuzzles.length}` : `Scene ${idx + 1} of ${roundPuzzles.length}`}</span>
        <span>{isHi ? `शेष प्रयास: ${triesLeft}` : `Tries left: ${triesLeft}`} · ⭐ {totalScore}</span>
      </div>

      {/* Visual Vignette Illustration */}
      <div className="ezl-scene-frame">
        <span className="ezl-scene-badge">{cur.sceneBadge}</span>
        <div className="ezl-scene-emojis" aria-hidden="true">{cur.sceneEmoji}</div>
        <h4>{isHi ? cur.titleHintHi : cur.titleHint}</h4>
        <p>{isHi ? cur.storyHi : cur.story}</p>
      </div>

      {/* Progressive Hints */}
      {hintsUsed >= 1 && (
        <div className="ezl-hint-pill">💡 {isHi ? cur.hint1Hi : cur.hint1}</div>
      )}
      {hintsUsed >= 2 && (
        <div className="ezl-hint-pill">🔑 {isHi ? cur.hint2Hi : cur.hint2}</div>
      )}

      {!roundDone ? (
        <form onSubmit={handleCheck} className="ezl-decode-form">
          <div className="ezl-decode-input-row">
            <span className="ezl-art-prefix">Art.</span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isHi ? 'जैसे 21 या 21A' : 'e.g. 21 or 21A'}
              autoComplete="off"
            />
            <button type="submit" className="ez-btn ez-btn-emerald ez-btn-sm">
              {isHi ? 'जांचें' : 'Check'}
            </button>
          </div>
          {hintsUsed < 2 && (
            <button type="button" className="ezl-hint-btn" onClick={() => setHintsUsed((h) => h + 1)}>
              <Sparkles size={13} /> {isHi ? `संकेत लें (${hintsUsed}/2)` : `Use Hint (${hintsUsed}/2)`}
            </button>
          )}
        </form>
      ) : (
        <div className="ezl-next-row">
          <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={nextPuzzle}>
            {idx + 1 < roundPuzzles.length ? (isHi ? 'अगला चित्र →' : 'Next Picture →') : (isHi ? 'परिणाम देखें' : 'See Stars')}
          </button>
        </div>
      )}

      {roundFeedback && (
        <div className={`ezl-feedback-toast ${roundFeedback.ok ? 'ok' : 'err'}`}>
          <Lightbulb size={15} />
          <span>{roundFeedback.msg}</span>
        </div>
      )}
    </div>
  );
}

// ---------- GAME 4: FLASH CARDS (Spaced Queue Flip Card with "I know it" & "Again") ----------
function FlashCardsGame({ isHi, onMarkKnown, onFinish }) {
  const [nonce, setNonce] = useState(1);
  const initialDeck = useMemo(() => {
    const source = MOST_ASKED_ARTICLES.length >= 10 ? MOST_ASKED_ARTICLES : ALL_ARTICLES;
    const { items } = pickUnseenBankItems(source, 8, 'arena_flash_v1', (a) => a.no);
    return items;
  }, [nonce]);

  const [queue, setQueue] = useState(initialDeck);
  const [flipped, setFlipped] = useState(false);
  const [requeuedCount, setRequeuedCount] = useState(0);
  const [clearedCount, setClearedCount] = useState(0);

  React.useEffect(() => {
    setQueue(initialDeck);
    setFlipped(false);
    setRequeuedCount(0);
    setClearedCount(0);
  }, [initialDeck]);

  const card = queue[0];
  const done = queue.length === 0;
  const stars = requeuedCount <= 1 ? 3 : requeuedCount <= 4 ? 2 : 1;

  React.useEffect(() => {
    if (done && clearedCount > 0) onFinish(stars);
  }, [done, clearedCount, stars, onFinish]);

  const handleKnow = () => {
    if (!card) return;
    if (onMarkKnown) onMarkKnown(card.no, true);
    setClearedCount((c) => c + 1);
    setQueue((prev) => prev.slice(1));
    setFlipped(false);
  };

  const handleAgain = () => {
    if (!card) return;
    setRequeuedCount((r) => r + 1);
    setQueue((prev) => {
      const rest = prev.slice(1);
      const insertAt = Math.min(rest.length, 3);
      return [...rest.slice(0, insertAt), card, ...rest.slice(insertAt)];
    });
    setFlipped(false);
  };

  if (done) {
    return (
      <div className="ezl-win-card">
        <StarRow stars={stars} size={24} />
        <h3>{isHi ? 'सभी फ्लैश कार्ड पूरे हुए!' : 'Deck Mastered!'}</h3>
        <p>{clearedCount} high-yield Constitution Articles recalled cleanly ({requeuedCount} spaced repeats).</p>
        <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={() => setNonce((n) => n + 1)}>
          <RefreshCw size={14} /> {isHi ? 'नए 8 कार्ड खोलें' : 'Load Fresh 8 Cards'}
        </button>
      </div>
    );
  }

  return (
    <div className="ezl-flash-wrap">
      <div className="ezl-flash-meta">
        <span>{isHi ? `शेष कार्ड: ${queue.length}` : `${queue.length} left in deck`}</span>
        <span>✓ {clearedCount} {isHi ? 'याद हुए' : 'known'}</span>
      </div>

      <div
        className={`ezl-flash-card${flipped ? ' flipped' : ''}`}
        onClick={() => setFlipped((f) => !f)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setFlipped((f) => !f); }}
      >
        {!flipped ? (
          <div className="ezl-flash-front">
            <span className="ezl-part-pill" style={{ background: card.partColor }}>
              Part {card.partRoman} · {isHi ? card.partTitleHi : card.partTitle}
            </span>
            <div className="ezl-flash-big">Art. {card.no}</div>
            <p className="ezl-flash-prompt">
              {isHi ? 'मन में याद करें, फिर कार्ड पलटने के लिए टैप करें...' : 'Say this Article’s rule out loud, then tap to flip & check...'}
            </p>
          </div>
        ) : (
          <div className="ezl-flash-back">
            <span className="ezl-art-no" style={{ borderColor: card.partColor, color: card.partColor }}>
              Article {card.no}
            </span>
            <h4>{isHi ? card.titleHi : card.title}</h4>
            <p className="ezl-flash-desc">{isHi ? card.summaryHi : card.summary}</p>
            <div className="ezl-art-trick">
              <span>💡</span>
              <span>{isHi ? card.trickHi : card.trick}</span>
            </div>
          </div>
        )}
      </div>

      <div className="ezl-flash-actions">
        <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={handleAgain}>
          <RotateCcw size={14} /> {isHi ? 'फिर से देखें (Again)' : 'Again'}
        </button>
        <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={handleKnow}>
          <CheckCircle2 size={14} /> {isHi ? 'मुझे याद है' : 'I know it'}
        </button>
      </div>
    </div>
  );
}
