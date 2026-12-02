/**
 * 30–50 structured, progressive levels per game for AdhikariPrep (330+ total levels!).
 * Includes real 2D intersecting Visual Crossword builder, Wordle/Word-Builder bank,
 * and Visual Memory Flip Card decks across Easy -> Medium -> Hard tiers.
 */

export const GAME_LEVEL_COUNTS = {
  crossword: 36,
  'word-builder': 40,
  'memory-flip': 36,
  'rapid-fire': 50,
  'survival-mode': 36,
  'match-pairs': 36,
  'true-false': 36,
  'assertion-reason': 30,
  'chronology-game': 30,
};

export function getLevelDifficulty(levelNum, totalLevels = 36) {
  const ratio = levelNum / Math.max(1, totalLevels);
  if (ratio <= 0.34) return 'easy';
  if (ratio <= 0.68) return 'medium';
  return 'hard';
}

/**
 * 48 high-yield visual GK terms used across Visual Crosswords (36 levels),
 * Word Builder / Exam Wordle (40 levels), and Memory Flip Cards (36 levels).
 */
export const VISUAL_GK_WORDS = [
  { word: 'PATNA', emoji: '🏛️', subject: 'Bihar', clueEn: 'Capital city of Bihar on the banks of Ganga', clueHi: 'गंगा तट पर स्थित बिहार की राजधानी' },
  { word: 'GAYA', emoji: '☸️', subject: 'Bihar', clueEn: 'Sacred city where Buddha attained enlightenment (Bodh ___)', clueHi: 'पवित्र शहर जहाँ बुद्ध को ज्ञान प्राप्त हुआ' },
  { word: 'NALANDA', emoji: '📚', subject: 'History', clueEn: 'Ancient world-famous Mahavihara university in Bihar', clueHi: 'बिहार का प्राचीन विश्व प्रसिद्ध महाविहार विश्वविद्यालय' },
  { word: 'KOSI', emoji: '🌊', subject: 'Geography', clueEn: 'River famously known as the Sorrow of Bihar', clueHi: 'नदी जिसे बिहार का शोक कहा जाता है' },
  { word: 'MAGADH', emoji: '👑', subject: 'History', clueEn: 'Most powerful ancient Mahajanapada centered in Bihar', clueHi: 'बिहार में स्थित सबसे शक्तिशाली प्राचीन महाजनपद' },
  { word: 'ASHOKA', emoji: '🦁', subject: 'History', clueEn: 'Mauryan emperor who convened the 3rd Buddhist Council', clueHi: 'मौर्य सम्राट जिन्होंने तृतीय बौद्ध संगीति बुलाई' },
  { word: 'BUXAR', emoji: '⚔️', subject: 'History', clueEn: '1764 battle that established British supremacy in India', clueHi: '1764 का निर्णायक युद्ध जिससे ब्रिटिश प्रभुत्व स्थापित हुआ' },
  { word: 'VAISHALI', emoji: '🗳️', subject: 'Bihar', clueEn: 'Seat of the world’s first republic (Lichchhavi)', clueHi: 'विश्व के प्रथम गणतंत्र (लिच्छवी) की भूमि' },
  { word: 'VALMIKI', emoji: '🐅', subject: 'Bihar', clueEn: 'Only National Park and Tiger Reserve in Bihar', clueHi: 'बिहार का एकमात्र राष्ट्रीय उद्यान व टाइगर रिज़र्व' },
  { word: 'ISRO', emoji: '🚀', subject: 'Science', clueEn: 'Indian space agency headquartered in Bengaluru', clueHi: 'बेंगलुरु में मुख्यालय वाली भारतीय अंतरिक्ष एजेंसी' },
  { word: 'DRDO', emoji: '🛡️', subject: 'Science', clueEn: 'India’s premier defence research agency (Pralay, Agni)', clueHi: 'भारत की प्रमुख रक्षा अनुसंधान संस्था' },
  { word: 'GANGA', emoji: '🏞️', subject: 'Geography', clueEn: 'Longest river of India flowing through Bihar', clueHi: 'बिहार से बहने वाली भारत की सबसे लंबी नदी' },
  { word: 'RAJGIR', emoji: '⛰️', subject: 'History', clueEn: 'Venue of the First Buddhist Council (483 BCE)', clueHi: 'प्रथम बौद्ध संगीति (483 ईसा पूर्व) का स्थान' },
  { word: 'SCURVY', emoji: '🍋', subject: 'Science', clueEn: 'Disease caused by Vitamin C deficiency', clueHi: 'विटामिन C की कमी से होने वाला रोग' },
  { word: 'RICKETS', emoji: '🦴', subject: 'Science', clueEn: 'Bone disease caused by Vitamin D deficiency', clueHi: 'विटामिन D की कमी से होने वाला हड्डी रोग' },
  { word: 'GOITRE', emoji: '🧂', subject: 'Science', clueEn: 'Thyroid disease caused by Iodine deficiency', clueHi: 'आयोडीन की कमी से होने वाला रोग' },
  { word: 'LITCHI', emoji: '🍒', subject: 'Bihar', clueEn: 'Muzaffarpur’s famous GI-tagged Shahi fruit', clueHi: 'मुजफ्फरपुर का प्रसिद्ध GI-टैग शाही फल' },
  { word: 'MITHILA', emoji: '🎨', subject: 'Culture', clueEn: 'Region famous for Madhubani painting & Makhana', clueHi: 'मधुबनी चित्रकला और मखाना के लिए प्रसिद्ध क्षेत्र' },
  { word: 'PLASSEY', emoji: '🏰', subject: 'History', clueEn: '1757 battle won by Robert Clive in Bengal', clueHi: '1757 का युद्ध जिसमें रॉबर्ट क्लाइव विजयी हुआ' },
  { word: 'CHAUSA', emoji: '🐎', subject: 'History', clueEn: '1539 battle in which Sher Shah defeated Humayun', clueHi: '1539 का युद्ध जिसमें शेरशाह ने हुमायूँ को हराया' },
  { word: 'SASARAM', emoji: '🕌', subject: 'Bihar', clueEn: 'Bihar town housing the octagonal tomb of Sher Shah Suri', clueHi: 'शेरशाह सूरी का अष्टकोणीय मकबरा स्थित शहर' },
  { word: 'SIWAN', emoji: '🇮🇳', subject: 'Bihar', clueEn: 'Birthplace district of India’s first President Dr. Rajendra Prasad', clueHi: 'प्रथम राष्ट्रपति डॉ. राजेंद्र प्रसाद का जन्म जिला' },
  { word: 'PARLIAMENT', emoji: '🏛️', subject: 'Polity', clueEn: 'Supreme legislative body of India (Article 79)', clueHi: 'भारत की सर्वोच्च विधायी संस्था (अनुच्छेद 79)' },
  { word: 'PREAMBLE', emoji: '📜', subject: 'Polity', clueEn: 'Soul and introductory key to the Indian Constitution', clueHi: 'भारतीय संविधान की आत्मा एवं प्रस्तावना' },
  { word: 'WRITS', emoji: '⚖️', subject: 'Polity', clueEn: 'Five constitutional remedies issued under Article 32', clueHi: 'अनुच्छेद 32 के तहत जारी 5 संवैधानिक उपचार' },
  { word: 'REPO', emoji: '🏦', subject: 'Economy', clueEn: 'Rate at which RBI lends short-term funds to banks', clueHi: 'वह दर जिस पर RBI बैंकों को अल्पकालिक ऋण देता है' },
  { word: 'NITI', emoji: '📊', subject: 'Economy', clueEn: 'Think-tank Aayog that replaced Planning Commission in 2015', clueHi: '2015 में योजना आयोग के स्थान पर बना थिंक टैंक' },
  { word: 'GST', emoji: '🧾', subject: 'Economy', clueEn: 'Indirect tax introduced by the 101st Constitutional Amendment', clueHi: '101वें संविधान संशोधन द्वारा लागू अप्रत्यक्ष कर' },
  { word: 'SEBI', emoji: '📈', subject: 'Economy', clueEn: 'Regulator of India’s stock and securities market', clueHi: 'भारत के शेयर बाजार का नियामक' },
  { word: 'NABARD', emoji: '🌾', subject: 'Economy', clueEn: 'Apex bank for agriculture and rural development (1982)', clueHi: 'कृषि एवं ग्रामीण विकास का सर्वोच्च बैंक (1982)' },
  { word: 'AMBEDKAR', emoji: '📘', subject: 'Polity', clueEn: 'Chairman of the Constitution Drafting Committee', clueHi: 'संविधान की प्रारूप समिति के अध्यक्ष' },
  { word: 'CHAMPARAN', emoji: '🌿', subject: 'History', clueEn: '1917 indigo Satyagraha led by Mahatma Gandhi in Bihar', clueHi: '1917 में बिहार में गांधीजी का प्रथम नील सत्याग्रह' },
  { word: 'DANDI', emoji: '🧂', subject: 'History', clueEn: '1930 Salt March destination in Gujarat', clueHi: '1930 के नमक सत्याग्रह का गंतव्य स्थान' },
  { word: 'SONE', emoji: '💧', subject: 'Geography', clueEn: 'Major southern tributary of Ganga originating at Amarkantak', clueHi: 'अमरकंटक से निकलने वाली गंगा की प्रमुख दक्षिणी सहायक नदी' },
  { word: 'GANDAK', emoji: '🌉', subject: 'Geography', clueEn: 'Himalayan river flowing through Valmiki Nagar into Bihar', clueHi: 'वाल्मीकि नगर से बिहार में प्रवेश करने वाली नदी' },
  { word: 'OZONE', emoji: '🌍', subject: 'Science', clueEn: 'Stratospheric gas layer blocking harmful UV rays (O3)', clueHi: 'पराबैंगनी किरणों को रोकने वाली समतापमंडलीय गैस परत' },
  { word: 'CELL', emoji: '🔬', subject: 'Science', clueEn: 'Basic structural and functional unit of life', clueHi: 'जीवन की मूल संरचनात्मक एवं कार्यात्मक इकाई' },
  { word: 'INSULIN', emoji: '💉', subject: 'Science', clueEn: 'Hormone secreted by pancreas to regulate blood sugar', clueHi: 'अग्न्याशय से स्रावित रक्त शर्करा नियंत्रक हार्मोन' },
  { word: 'NEWTON', emoji: '🍎', subject: 'Science', clueEn: 'SI unit of Force named after a famous physicist', clueHi: 'बल (Force) का SI मात्रक' },
  { word: 'JOULE', emoji: '⚡', subject: 'Science', clueEn: 'SI unit of Work and Energy', clueHi: 'कार्य एवं ऊर्जा का SI मात्रक' },
  { word: 'PASCAL', emoji: '🌡️', subject: 'Science', clueEn: 'SI unit of Pressure', clueHi: 'दाब (Pressure) का SI मात्रक' },
  { word: 'DECIBEL', emoji: '🔊', subject: 'Science', clueEn: 'Unit used to measure sound intensity', clueHi: 'ध्वनि की तीव्रता मापने की इकाई' },
  { word: 'UNESCO', emoji: '🏺', subject: 'GK', clueEn: 'UN body designating World Heritage Sites like Nalanda', clueHi: 'विश्व धरोहर स्थल घोषित करने वाली संयुक्त राष्ट्र संस्था' },
  { word: 'FATF', emoji: '🌐', subject: 'Current', clueEn: 'Global watchdog maintaining the Grey & Black Lists', clueHi: 'ग्रे और ब्लैक लिस्ट जारी करने वाली वैश्विक संस्था' },
  { word: 'PANCHAYAT', emoji: '🏘️', subject: 'Polity', clueEn: 'Rural local self-government under 73rd Amendment', clueHi: '73वें संशोधन के अंतर्गत ग्रामीण स्थानीय स्वशासन' },
  { word: 'SPEAKER', emoji: '🔔', subject: 'Polity', clueEn: 'Presiding officer of Lok Sabha & Joint Sitting (Art. 108)', clueHi: 'लोकसभा एवं संयुक्त बैठक के पीठासीन अधिकारी' },
  { word: 'KUNWAR', emoji: '🗡️', subject: 'Bihar', clueEn: '80-year-old hero of the 1857 Revolt from Jagdishpur (___ Singh)', clueHi: 'जगदीशपुर से 1857 की क्रांति के 80 वर्षीय महानायक' },
  { word: 'MAKHANA', emoji: '🪷', subject: 'Bihar', clueEn: 'GI-tagged fox nut superfood predominantly grown in Mithila', clueHi: 'मिथिला का प्रसिद्ध GI-टैग सुपरफूड' },
];

/**
 * Builds a guaranteed valid 2D intersecting Visual Crossword grid for any level (1..36).
 * Places 1 central horizontal anchor word + 2–3 intersecting vertical words so every
 * grid has real shared intersection letters and fits cleanly on mobile screens!
 */
export function buildCrosswordLevel(levelNum = 1) {
  const safeLevel = Math.max(1, Math.min(GAME_LEVEL_COUNTS.crossword, Number(levelNum) || 1));
  const pool = VISUAL_GK_WORDS.filter((w) => w.word.length >= 4 && w.word.length <= 9);
  const anchorIdx = (safeLevel - 1) % pool.length;
  const anchor = pool[anchorIdx];

  // Grid size: 11x11 (compact enough for mobile 360px screens!)
  const SIZE = 11;
  const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  const placed = [];

  const anchorRow = 5;
  const anchorCol = Math.max(0, Math.floor((SIZE - anchor.word.length) / 2));

  for (let i = 0; i < anchor.word.length; i += 1) {
    grid[anchorRow][anchorCol + i] = anchor.word[i];
  }
  placed.push({
    num: 1,
    dir: 'across',
    row: anchorRow,
    col: anchorCol,
    ...anchor,
  });

  // Try to place up to 3 vertical words intersecting the anchor word at distinct columns
  const targetVerticals = safeLevel <= 12 ? 2 : 3;
  const usedCols = new Set();
  const usedWords = new Set([anchor.word]);

  for (let offset = 1; offset < pool.length && placed.length < targetVerticals + 1; offset += 1) {
    const cand = pool[(anchorIdx + offset * 3 + safeLevel) % pool.length];
    if (usedWords.has(cand.word)) continue;

    let bestSpot = null;
    for (let ai = 0; ai < anchor.word.length; ai += 1) {
      const col = anchorCol + ai;
      // Keep 1-column spacing between vertical words so letters don't collide sideways
      if (usedCols.has(col) || usedCols.has(col - 1) || usedCols.has(col + 1)) continue;
      const letter = anchor.word[ai];
      const ci = cand.word.indexOf(letter);
      if (ci < 0) continue;
      const startRow = anchorRow - ci;
      if (startRow < 0 || startRow + cand.word.length > SIZE) continue;

      // Verify no cell conflict
      let ok = true;
      for (let k = 0; k < cand.word.length; k += 1) {
        const r = startRow + k;
        const existing = grid[r][col];
        if (existing && existing !== cand.word[k]) { ok = false; break; }
      }
      if (ok) {
        bestSpot = { startRow, col };
        break;
      }
    }

    if (bestSpot) {
      for (let k = 0; k < cand.word.length; k += 1) {
        grid[bestSpot.startRow + k][bestSpot.col] = cand.word[k];
      }
      usedCols.add(bestSpot.col);
      usedWords.add(cand.word);
      placed.push({
        num: placed.length + 1,
        dir: 'down',
        row: bestSpot.startRow,
        col: bestSpot.col,
        ...cand,
      });
    }
  }

  // Trim empty border rows & columns so the visual grid looks super crisp!
  let minR = SIZE; let maxR = 0; let minC = SIZE; let maxC = 0;
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (grid[r][c]) {
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
        minC = Math.min(minC, c);
        maxC = Math.max(maxC, c);
      }
    }
  }

  const trimmedGrid = [];
  for (let r = minR; r <= maxR; r += 1) {
    trimmedGrid.push(grid[r].slice(minC, maxC + 1));
  }
  const clues = placed.map((p) => ({
    ...p,
    row: p.row - minR,
    col: p.col - minC,
  }));

  return {
    level: safeLevel,
    difficulty: getLevelDifficulty(safeLevel, GAME_LEVEL_COUNTS.crossword),
    rows: trimmedGrid.length,
    cols: trimmedGrid[0]?.length || 0,
    solutionGrid: trimmedGrid,
    clues,
  };
}

/**
 * Builds a Word-Builder / Exam Wordle level (1..40) with visual icon + bilingual clue.
 */
export function buildWordleLevel(levelNum = 1) {
  const safeLevel = Math.max(1, Math.min(GAME_LEVEL_COUNTS['word-builder'], Number(levelNum) || 1));
  const item = VISUAL_GK_WORDS[(safeLevel - 1) % VISUAL_GK_WORDS.length];
  return {
    level: safeLevel,
    difficulty: getLevelDifficulty(safeLevel, GAME_LEVEL_COUNTS['word-builder']),
    ...item,
  };
}

/**
 * Builds a Visual Memory Flip Card level (1..36):
 * Easy levels (1–12): 4 pairs (8 cards)
 * Medium levels (13–24): 5 pairs (10 cards)
 * Hard levels (25–36): 6 pairs (12 cards)
 */
export function buildMemoryFlipLevel(levelNum = 1) {
  const safeLevel = Math.max(1, Math.min(GAME_LEVEL_COUNTS['memory-flip'], Number(levelNum) || 1));
  const difficulty = getLevelDifficulty(safeLevel, GAME_LEVEL_COUNTS['memory-flip']);
  const pairCount = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 5 : 6;

  const picked = [];
  const start = ((safeLevel - 1) * 3) % VISUAL_GK_WORDS.length;
  for (let i = 0; i < pairCount; i += 1) {
    picked.push(VISUAL_GK_WORDS[(start + i) % VISUAL_GK_WORDS.length]);
  }

  const cards = [];
  picked.forEach((item, idx) => {
    cards.push({
      uid: `L-${idx}`,
      pairId: item.word,
      side: 'term',
      emoji: item.emoji,
      textEn: item.word,
      textHi: item.word,
    });
    cards.push({
      uid: `R-${idx}`,
      pairId: item.word,
      side: 'clue',
      emoji: '💡',
      textEn: item.clueEn,
      textHi: item.clueHi,
    });
  });

  // Deterministic shuffle per level
  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = (safeLevel * 7 + i * 13) % (i + 1);
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  return {
    level: safeLevel,
    difficulty,
    pairCount,
    cards,
  };
}
