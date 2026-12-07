// Interactive Empires of India Map Data (400 BCE to 1857 CE) — 17 Empires, EN & HI

// Equirectangular cosine-corrected projection tailored for South Asia (6°N–37.5°N, 61°E–97.5°E)
const MIN_LON = 61.5;
const MAX_LON = 97.5;
const MAX_LAT = 37.5;
const MIN_LAT = 5.5;
export const MAP_WIDTH = 620;
export const MAP_HEIGHT = 600;

export function projectLatLng(lat, lng) {
  const x = ((lng - MIN_LON) / (MAX_LON - MIN_LON)) * (MAP_WIDTH - 40) + 20;
  const y = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * (MAP_HEIGHT - 30) + 15;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

export function polygonToPath(latLngList) {
  return `${latLngList.map(([lat, lng], i) => {
    const [x, y] = projectLatLng(lat, lng);
    return `${i === 0 ? 'M' : 'L'}${x} ${y}`;
  }).join(' ')} Z`;
}

export function polylineToPath(latLngList) {
  return latLngList.map(([lat, lng], i) => {
    const [x, y] = projectLatLng(lat, lng);
    return `${i === 0 ? 'M' : 'L'}${x} ${y}`;
  }).join(' ');
}

// High-detail geo silhouette of Indian Subcontinent & historical northwest/Indus core
export const INDIA_COAST_OUTLINE = [
  // Makran -> Indus delta -> Kutch -> Saurashtra -> Khambhat -> Konkan -> Malabar -> Kanyakumari
  [25.2, 62.0], [25.1, 64.5], [24.8, 66.9], [23.9, 67.6], [23.7, 68.7], [22.9, 69.0], [22.4, 69.0],
  [21.6, 69.6], [20.7, 70.9], [21.6, 72.1], [22.2, 72.6], [21.5, 72.7], [20.4, 72.8], [19.0, 72.8],
  [17.8, 73.0], [16.5, 73.3], [15.4, 73.8], [14.0, 74.4], [12.8, 74.8], [11.2, 75.8], [9.9, 76.2],
  [8.9, 76.6], [8.1, 77.5],
  // East Coast -> Coromandel -> Krishna/Godavari delta -> Odisha/Chilika -> Sundarbans -> Chittagong
  [8.7, 78.2], [9.3, 79.3], [10.3, 79.8], [11.9, 79.8], [13.1, 80.3], [14.8, 80.1], [15.9, 80.5],
  [16.3, 81.2], [17.0, 82.3], [18.0, 83.6], [19.5, 85.1], [20.2, 86.5], [21.5, 87.3], [21.8, 88.2],
  [22.0, 89.2], [22.3, 90.8], [22.2, 91.8], [20.8, 92.3],
  // Northeast Myanmar border -> Arunachal -> Sikkim/Nepal -> Uttarakhand -> Ladakh -> Kashmir -> Hindukush
  [22.8, 92.5], [23.8, 93.3], [24.2, 94.3], [25.8, 95.2], [27.5, 97.1], [28.4, 96.2], [28.1, 93.2],
  [27.6, 91.8], [26.8, 89.8], [27.1, 88.7], [27.7, 88.0], [27.8, 85.0], [28.9, 81.2], [30.1, 80.2],
  [31.3, 78.8], [32.7, 79.2], [34.2, 78.5], [35.6, 77.6], [37.0, 74.6], [36.2, 72.0], [34.6, 70.0],
  [33.8, 68.5], [32.2, 65.5], [30.0, 62.6], [26.8, 62.0],
];

export const EMPIRE_META_BY_ID = {
  nanda: { era: 'ancient', peakYear: -345, biharFocus: true },
  maurya: { era: 'ancient', peakYear: -261, biharFocus: true },
  satavahana: { era: 'ancient', peakYear: 106, biharFocus: false },
  kushan: { era: 'ancient', peakYear: 78, biharFocus: true },
  gupta: { era: 'ancient', peakYear: 400, biharFocus: true },
  harsha: { era: 'classical', peakYear: 606, biharFocus: true },
  chalukya: { era: 'classical', peakYear: 618, biharFocus: false },
  pallava: { era: 'classical', peakYear: 642, biharFocus: false },
  rashtrakuta: { era: 'classical', peakYear: 800, biharFocus: false },
  pala: { era: 'classical', peakYear: 810, biharFocus: true },
  chola: { era: 'classical', peakYear: 1025, biharFocus: false },
  delhi: { era: 'medieval', peakYear: 1320, biharFocus: true },
  vijayanagara: { era: 'medieval', peakYear: 1520, biharFocus: false },
  sur: { era: 'modern', peakYear: 1545, biharFocus: true },
  mughal: { era: 'modern', peakYear: 1605, biharFocus: true },
  maratha: { era: 'modern', peakYear: 1760, biharFocus: false },
  sikh: { era: 'modern', peakYear: 1820, biharFocus: false },
};

export const SRI_LANKA_OUTLINE = [
  [9.8, 80.1], [8.7, 81.2], [7.2, 81.8], [6.0, 80.5], [7.0, 79.8], [8.6, 79.9],
];

// Major historical rivers
export const HISTORICAL_RIVERS = [
  { id: 'indus', name: 'Indus (सिंधु)', pts: [[34.2, 77.6], [35.4, 74.2], [32.5, 71.3], [29.3, 70.6], [26.0, 68.4], [24.2, 67.6]] },
  { id: 'ganga', name: 'Ganga (गंगा)', pts: [[30.1, 78.3], [27.5, 79.6], [25.4, 81.8], [25.3, 83.0], [25.6, 85.1], [25.2, 87.3], [23.8, 89.0], [22.4, 90.3]] },
  { id: 'yamuna', name: 'Yamuna (यमुना)', pts: [[30.5, 77.5], [28.6, 77.2], [27.2, 78.0], [25.4, 81.8]] },
  { id: 'brahmaputra', name: 'Brahmaputra', pts: [[28.2, 95.3], [27.1, 93.8], [26.2, 91.7], [25.2, 89.8], [23.8, 89.0]] },
  { id: 'narmada', name: 'Narmada (नर्मदा)', pts: [[22.7, 81.7], [23.1, 79.9], [22.2, 76.2], [21.7, 72.7]] },
  { id: 'godavari', name: 'Godavari (गोदावरी)', pts: [[19.9, 73.6], [19.2, 76.8], [18.8, 80.0], [16.9, 82.1]] },
  { id: 'krishna', name: 'Krishna (कृष्णा)', pts: [[17.9, 73.7], [16.6, 76.2], [16.5, 79.5], [16.0, 80.9]] },
  { id: 'kaveri', name: 'Kaveri (कावेरी)', pts: [[12.4, 75.8], [12.1, 77.6], [10.8, 79.1], [11.1, 79.8]] },
];

// Clean polygonal sub-regions across the subcontinent (lat/lng blobs approximating real territories)
export const REGION_POLYGONS = {
  af_s: [[35.0, 63.0], [35.4, 70.5], [32.2, 70.2], [30.5, 65.5], [31.5, 62.5]],
  pk_nw: [[36.8, 71.0], [36.0, 74.2], [32.8, 73.2], [32.2, 70.0], [34.8, 70.2]],
  pk_pun: [[33.4, 71.4], [32.8, 74.6], [29.4, 73.6], [28.8, 70.2], [31.6, 70.6]],
  pk_sind: [[28.8, 67.5], [28.6, 70.8], [24.2, 70.5], [24.2, 67.2], [26.5, 66.8]],
  pk_bal: [[30.8, 62.5], [30.2, 67.4], [25.3, 66.8], [25.2, 62.2]],
  jk: [[36.8, 73.8], [35.8, 79.4], [32.6, 78.6], [32.4, 74.2], [34.4, 73.6]],
  hp: [[33.1, 75.8], [32.8, 78.8], [30.8, 78.6], [30.7, 76.2]],
  pb: [[32.4, 74.3], [32.2, 76.6], [29.9, 76.6], [29.8, 74.0]],
  hr: [[30.7, 74.8], [30.4, 77.5], [27.9, 77.5], [28.1, 74.9]],
  dl: [[28.9, 76.8], [28.9, 77.5], [28.3, 77.5], [28.3, 76.8]],
  uk: [[31.4, 77.8], [30.6, 80.9], [28.9, 80.2], [29.5, 77.8]],
  np: [[30.2, 80.6], [28.5, 88.0], [26.6, 88.0], [27.7, 81.2]],
  rj: [[30.0, 70.0], [29.8, 75.0], [27.0, 77.5], [24.0, 76.0], [24.5, 70.8]],
  gj_w: [[24.3, 68.5], [24.3, 72.0], [21.1, 72.0], [20.8, 69.2]],
  gj: [[24.6, 71.5], [24.4, 74.4], [20.4, 73.7], [21.1, 72.0]],
  up_w: [[30.0, 77.3], [29.0, 81.2], [25.6, 81.5], [26.4, 77.4]],
  up_e: [[28.5, 81.0], [27.5, 84.4], [24.4, 83.6], [25.2, 81.0]],
  br: [[27.4, 83.8], [26.6, 88.1], [24.3, 87.8], [24.5, 83.4]],
  jh: [[24.6, 83.4], [24.6, 87.7], [22.1, 86.8], [22.2, 83.5]],
  wb: [[27.1, 87.8], [26.7, 89.8], [21.6, 88.9], [21.6, 86.7], [24.4, 87.6]],
  bd: [[26.5, 88.2], [25.2, 92.4], [21.5, 92.2], [21.8, 88.9]],
  as: [[28.2, 90.0], [28.0, 96.8], [24.0, 94.8], [24.4, 89.8], [26.6, 89.8]],
  mp_w: [[26.5, 74.4], [26.2, 78.6], [21.5, 78.2], [21.8, 74.2]],
  mp_e: [[25.4, 78.4], [24.7, 83.4], [21.4, 82.4], [21.5, 78.2]],
  cg: [[24.0, 81.2], [23.8, 84.2], [18.5, 82.2], [19.5, 80.2]],
  od: [[22.4, 83.8], [21.7, 87.4], [18.1, 84.4], [18.5, 81.5]],
  mh_w: [[21.4, 72.7], [21.4, 75.8], [15.8, 74.4], [16.2, 73.4]],
  mh_c: [[21.5, 75.5], [21.4, 79.4], [17.4, 77.6], [16.4, 74.4]],
  mh_e: [[21.6, 79.0], [21.2, 80.8], [18.4, 80.5], [18.2, 77.6]],
  ts: [[19.5, 77.4], [18.8, 81.0], [16.0, 79.6], [16.4, 77.2]],
  ap: [[19.0, 81.2], [18.0, 84.5], [13.5, 80.3], [13.8, 77.0], [16.3, 79.2]],
  ka: [[18.0, 74.0], [17.5, 77.6], [12.0, 78.2], [11.8, 75.2], [15.2, 73.9]],
  kl: [[12.6, 74.8], [12.0, 76.6], [8.2, 77.5], [8.4, 76.7], [10.4, 76.0]],
  tn: [[13.5, 77.5], [13.2, 80.3], [8.1, 77.6], [9.5, 76.8], [11.6, 76.8]],
};

export const HISTORICAL_CITIES = [
  { name: 'Pataliputra (Patna)', nameHi: 'पाटलिपुत्र (पटना)', lat: 25.6, lng: 85.1, tag: 'Maurya/Gupta/Magadha Capital' },
  { name: 'Delhi', nameHi: 'दिल्ली', lat: 28.61, lng: 77.21, tag: 'Sultanate & Mughal Imperial Seat' },
  { name: 'Nalanda', nameHi: 'नालंदा', lat: 25.14, lng: 85.44, tag: 'Ancient Mahavihara' },
  { name: 'Sasaram', nameHi: 'सासाराम', lat: 24.95, lng: 84.03, tag: 'Sher Shah Suri Seat' },
  { name: 'Ujjain', nameHi: 'उज्जैन', lat: 23.18, lng: 75.78, tag: 'Gupta Second Capital' },
  { name: 'Kannauj', nameHi: 'कन्नौज', lat: 27.05, lng: 79.92, tag: 'Harsha / Tripartite Prize' },
  { name: 'Lahore', nameHi: 'लाहौर', lat: 31.55, lng: 74.36, tag: 'Sikh / Early Sultanate Seat' },
  { name: 'Pune (Raigad)', nameHi: 'पुणे / रायगढ़', lat: 18.52, lng: 73.86, tag: 'Maratha Swarajya Seat' },
  { name: 'Vijayanagara (Hampi)', nameHi: 'विजयनगर (हम्पी)', lat: 15.33, lng: 76.46, tag: 'Hampi Empire Capital' },
  { name: 'Thanjavur', nameHi: 'तंजौर', lat: 10.78, lng: 79.13, tag: 'Chola Imperial Capital' },
  { name: 'Purushapura (Peshawar)', nameHi: 'पुरुषपुर', lat: 34.01, lng: 71.52, tag: 'Kushan Seat' },
  { name: 'Gauda (Bengal)', nameHi: 'गौड़', lat: 24.88, lng: 88.14, tag: 'Pala Hub' },
];

export const MAP_ERAS = [
  { label: '321 BCE · Maurya', labelHi: '321 ई.पू. · मौर्य', year: -321 },
  { label: '261 BCE · Ashoka', labelHi: '261 ई.पू. · अशोक', year: -261 },
  { label: '120 CE · Kushan/Satavahana', labelHi: '120 ई. · कुषाण/सातवाहन', year: 120 },
  { label: '400 CE · Gupta Golden Age', labelHi: '400 ई. · गुप्त स्वर्ण युग', year: 400 },
  { label: '630 CE · Harsha & Chalukya', labelHi: '630 ई. · हर्ष व चालुक्य', year: 630 },
  { label: '850 CE · Pala–Pratihara–Rashtrakuta', labelHi: '850 ई. · त्रिपक्षीय काल', year: 850 },
  { label: '1025 CE · Chola Sea Power', labelHi: '1025 ई. · चोल नौशक्ति', year: 1025 },
  { label: '1320 CE · Delhi Sultanate', labelHi: '1320 ई. · दिल्ली सल्तनत', year: 1320 },
  { label: '1545 CE · Sher Shah Suri', labelHi: '1545 ई. · शेरशाह सूरी', year: 1545 },
  { label: '1605 CE · Akbar Mughal', labelHi: '1605 ई. · मुगल (अकबर)', year: 1605 },
  { label: '1760 CE · Maratha Zenith', labelHi: '1760 ई. · मराठा विस्तार', year: 1760 },
  { label: '1820 CE · Sikh & Decline', labelHi: '1820 ई. · सिख साम्राज्य', year: 1820 },
];

export const EMPIRES_DATA = [
  {
    id: 'nanda',
    name: 'Nanda Empire',
    nameHi: 'नंद साम्राज्य',
    color: '#8E6B3E',
    from: -345, to: -321,
    capital: { name: 'Pataliputra', nameHi: 'पाटलिपुत्र', at: [25.6, 85.1] },
    summary: 'Magadha’s formidable pre-Mauryan empire whose massive standing army halted Alexander’s troops at the Beas River.',
    summaryHi: 'मगध का शक्तिशाली राजवंश जिसकी विशाल सेना के भय से सिकंदर की सेना ब्यास नदी से आगे नहीं बढ़ी।',
    stages: [
      { year: -345, caption: 'Mahapadma Nanda unifies the Gangetic core', captionHi: 'महापद्मनंद द्वारा गंगा मैदान का एकीकरण', captured: 'All Gangetic plain & Kalinga belt ruled from Pataliputra.', capturedHi: 'पाटलिपुत्र से संपूर्ण गंगा घाटी व कलिंग के भागों पर शासन।', regions: ['hr', 'dl', 'up_w', 'up_e', 'br', 'jh', 'wb', 'od', 'mp_e'], event: { label: 'Nanda Capital Pataliputra', at: [25.6, 85.1] } },
    ],
    rulers: [
      { name: 'Mahapadma Nanda', nameHi: 'महापद्मनंद', from: -345, to: -329, fact: 'Founder called "Ekarat" & "Sarvakshatrantaka"; built Kalinga irrigation canal (Hathigumpha Inscription).', factHi: 'संस्थापक "एकराट" कहलाए; कलिंग में नहर बनवाई (हाथीगुम्फा अभिलेख)।' },
      { name: 'Dhana Nanda', nameHi: 'धनानंद', from: -329, to: -321, fact: 'Last Nanda king; contemporary of Alexander; overthrown by Chandragupta Maurya & Chanakya.', factHi: 'सिकंदर समकालीन अंतिम नंद सम्राट; चंद्रगुप्त मौर्य द्वारा पराजित।' },
    ],
  },
  {
    id: 'maurya',
    name: 'Maurya Empire',
    nameHi: 'मौर्य साम्राज्य',
    color: '#B7822F',
    from: -321, to: -185,
    capital: { name: 'Pataliputra', nameHi: 'पाटलिपुत्र (पटना)', at: [25.6, 85.1] },
    summary: 'India’s largest ancient empire stretching from Afghanistan & Baluchistan down to Karnataka — uniting India culturally and administratively from Bihar.',
    summaryHi: 'अफगानिस्तान से कर्नाटक तक फैला भारत का प्रथम अखिल भारतीय साम्राज्य — राजधानी पाटलिपुत्र (बिहार)।',
    stages: [
      { year: -321, caption: 'Chandragupta captures Pataliputra', captionHi: 'चंद्रगुप्त की पाटलिपुत्र विजय', captured: 'Magadha and the Ganga basin taken from Dhana Nanda.', capturedHi: 'मगध और गंगा का मैदानी क्षेत्र।', regions: ['dl', 'up_w', 'up_e', 'br', 'jh', 'wb'], event: { label: 'Magadha Taken, 321 BCE', at: [25.6, 85.1] } },
      { year: -305, caption: 'Treaty with Seleucus Nicator', captionHi: 'सेल्यूकस के साथ संधि (305 ई.पू.)', captured: 'Won Afghanistan, Makran & Indus frontier in return for 500 war elephants.', capturedHi: 'गांधार, काबुल, हेरात व बलूचिस्तान प्राप्त (बदले में 500 हाथी दिए)।', regions: ['af_s', 'pk_bal', 'pk_nw', 'pk_pun', 'pk_sind', 'pb', 'hr', 'dl', 'rj', 'gj_w', 'gj', 'mp_w', 'mp_e', 'up_w', 'up_e', 'br', 'jh', 'wb'], event: { label: 'Seleucus Treaty, 305 BCE', at: [34.5, 69.2] } },
      { year: -261, caption: 'Ashoka at Peak after Kalinga War', captionHi: 'कलिंग युद्ध (261 ई.पू.) व चरम विस्तार', captured: 'Annexed Kalinga (Odisha) in 261 BCE — greatest geographical reach before adopting Dhamma.', capturedHi: 'कलिंग विजय के बाद संपूर्ण भारत (सुदूर दक्षिण छोड़कर) एक छत्र में आया।', regions: ['af_s', 'pk_bal', 'pk_nw', 'pk_pun', 'pk_sind', 'jk', 'hp', 'pb', 'hr', 'dl', 'uk', 'np', 'rj', 'gj_w', 'gj', 'mp_w', 'mp_e', 'cg', 'up_w', 'up_e', 'br', 'jh', 'wb', 'bd', 'od', 'mh_w', 'mh_c', 'mh_e', 'ts', 'ap', 'ka'], event: { label: 'Kalinga War, 261 BCE', at: [20.3, 85.8] } },
      { year: -200, caption: 'Late Maurya contraction', captionHi: 'अंतिम मौर्य काल', captured: 'Outlying provinces broke off; later Mauryas held Ganga valley.', capturedHi: 'सीमावर्ती प्रांत स्वतंत्र होने लगे; मगध केंद्र शेष।', regions: ['up_w', 'up_e', 'br', 'jh', 'wb'] },
    ],
    rulers: [
      { name: 'Chandragupta Maurya', nameHi: 'चंद्रगुप्त मौर्य', from: -321, to: -297, fact: 'Founder advised by Kautilya (Arthashastra). Visited by Megasthenes (Indica).', factHi: 'कौटिल्य (अर्थशास्त्र) के शिष्य व संस्थापक; मेगस्थनीज (इंडिका) दरबार में आया।' },
      { name: 'Bindusara', nameHi: 'बिंदुसार', from: -297, to: -273, fact: 'Called Amitraghata; extended empire deep into Deccan.', factHi: 'अमित्रघात; दक्षिण भारत तक साम्राज्य बढ़ाया।' },
      { name: 'Ashoka the Great', nameHi: 'सम्राट अशोक', from: -268, to: -232, fact: 'Carved Pillar/Rock edicts across India (Lauriya Nandangarh, Areraj in Bihar).', factHi: 'धम्म प्रचार व बिहार में लौरिया-नंदनगढ़ व बराबर गुफा अभिलेख खुदवाए।' },
      { name: 'Brihadratha', nameHi: 'बृहद्रथ', from: -187, to: -185, fact: 'Last Maurya assassinated by Pushyamitra Shunga.', factHi: 'अंतिम मौर्य शासक; पुष्यमित्र शुंग द्वारा वध।' },
    ],
  },
  {
    id: 'satavahana',
    name: 'Satavahana Dynasty',
    nameHi: 'सातवाहन वंश (दक्कन)',
    color: '#2F8F8F',
    from: -230, to: 220,
    capital: { name: 'Pratishthana (Paithan)', nameHi: 'प्रतिष्ठान (पैठन)', at: [19.48, 75.38] },
    summary: 'Longest-lived Deccan power linking North Indian plains and Roman maritime spice trade; noted for matronyms & lead/potin coinage.',
    summaryHi: 'दक्कन का प्रमुख राजवंश — मातृसत्तात्मक नाम (गौतमीपुत्र), भूमि दान प्रथा व रोम से समृद्ध व्यापार।',
    stages: [
      { year: -230, caption: 'Simuka establishes Deccan base', captionHi: 'सिमुक द्वारा सातवाहन स्थापना', captured: 'Western Deccan Maharashtra core after Maurya decentralization.', capturedHi: 'पश्चिमी दक्कन क्षेत्र में राज्य की स्थापना।', regions: ['mh_w', 'mh_c'] },
      { year: 106, caption: 'Gautamiputra Satakarni’s peak', captionHi: 'गौतमीपुत्र शातकर्णी का चरम काल', captured: 'Defeated Shaka Kshatrapa Nahapana; controlled Malwa, Gujarat & both seas ("Trisamudratoyapitavahana").', capturedHi: 'शक शासक नहपान को हराकर मालवा, गुजरात व संपूर्ण दक्कन पर अधिकार।', regions: ['gj', 'mp_w', 'mh_w', 'mh_c', 'mh_e', 'ts', 'ap', 'ka'], event: { label: 'Nashik Prashasti, c. 120 CE', at: [19.99, 73.79] } },
    ],
    rulers: [
      { name: 'Simuka', nameHi: 'सिमुक', from: -230, to: -207, fact: 'Founder of Satavahana (Andhra) line.', factHi: 'सातवाहन वंश के संस्थापक।' },
      { name: 'Gautamiputra Satakarni', nameHi: 'गौतमीपुत्र शातकर्णी', from: 106, to: 130, fact: 'Greatest Satavahana king; destroyed Shaka ruler Nahapana.', factHi: 'महानतम शासक — नासिक अभिलेख में अद्वितीय ब्राह्मण व शक विजेता वर्णित।' },
    ],
  },
  {
    id: 'kushan',
    name: 'Kushan Empire',
    nameHi: 'कुषाण साम्राज्य',
    color: '#9B4D96',
    from: 30, to: 375,
    capital: { name: 'Purushapura & Mathura', nameHi: 'पुरुषपुर एवं मथुरा', at: [34.01, 71.52] },
    summary: 'Central Asian Silk-Route power introducing purest gold Dinars in India, Gandhara & Mathura art schools, and Shaka Era (78 CE).',
    summaryHi: 'रेशम मार्ग पर नियंत्रण, शुद्धतम स्वर्ण सिक्के, गांधार व मथुरा कला व शक संवत् (78 ई.) के प्रवर्तक।',
    stages: [
      { year: 78, caption: 'Kanishka’s Imperial Expansion & Fourth Buddhist Council', captionHi: 'कनिष्क का शासन व चौथी बौद्ध संगीति', captured: 'Controlled Gandhara, Kashmir, Punjab, Gangetic corridor up to Varanasi & Bihar links.', capturedHi: 'मध्य एशिया, कश्मीर, पंजाब, मथुरा व पूर्वी गंगा मैदान तक विस्तार।', regions: ['af_s', 'pk_nw', 'pk_pun', 'pk_sind', 'jk', 'hp', 'pb', 'hr', 'dl', 'up_w', 'up_e', 'rj'], event: { label: '4th Buddhist Council (Kashmir)', at: [34.08, 74.79] } },
    ],
    rulers: [
      { name: 'Kujula Kadphises', nameHi: 'कुजुल कडफिसेस', from: 30, to: 80, fact: 'United Yuezhi tribes across Bactria & Indus.', factHi: 'कुषाण वंश का संस्थापक।' },
      { name: 'Kanishka the Great', nameHi: 'कनिष्क महान', from: 78, to: 101, fact: 'Began Shaka Era (78 CE, India’s national calendar); patronized Ashvaghosha, Nagarjuna & Charaka.', factHi: '78 ई. में शक संवत् चलाया; चरक, नागार्जुन व अश्वघोष इनके दरबार में थे।' },
    ],
  },
  {
    id: 'gupta',
    name: 'Gupta Empire',
    nameHi: 'गुप्त साम्राज्य (स्वर्ण युग)',
    color: '#2E7D5B',
    from: 319, to: 550,
    capital: { name: 'Pataliputra & Ujjain', nameHi: 'पाटलिपुत्र व उज्जैन', at: [25.6, 85.1] },
    summary: 'Classical Golden Age of Sanskrit literature, astronomy (Aryabhata), rustless Iron Pillar, & foundation of Nalanda University.',
    summaryHi: 'संस्कृत साहित्य, आर्यभट्ट का गणित, महरौली लौह स्तंभ व बिहार में नालंदा विश्वविद्यालय की स्थापना का स्वर्ण काल।',
    stages: [
      { year: 320, caption: 'Chandragupta I in Magadha & Awadh', captionHi: 'चंद्रगुप्त प्रथम — मगध व अवध', captured: 'Magadha, Prayag & Saketa united after Lichchhavi alliance.', capturedHi: 'मगध, प्रयाग व साकेत (अयोध्या)।', regions: ['up_e', 'br', 'jh'] },
      { year: 365, caption: 'Samudragupta’s All-India Campaigns', captionHi: 'समुद्रगुप्त की दिग्विजय', captured: 'Direct rule over North India; 12 Southern kings defeated & reinstated as tributaries.', capturedHi: 'उत्तर भारत का प्रत्यक्ष विलय व दक्षिण के 12 राज्यों पर अधीनता (धर्मविजय)।', regions: ['pb', 'hr', 'dl', 'uk', 'rj', 'mp_w', 'mp_e', 'cg', 'up_w', 'up_e', 'br', 'jh', 'wb', 'bd', 'as', 'od', 'ap'], event: { label: 'Prayag Prashasti Pillar', at: [25.43, 81.84] } },
      { year: 400, caption: 'Chandragupta II (Vikramaditya) & Navaratnas', captionHi: 'चंद्रगुप्त द्वितीय — पश्चिम भारत विजय', captured: 'Defeated Western Shakas, gained Gujarat seaports & Malwa (Ujjain). Nalanda founded under son Kumaragupta!', capturedHi: 'गुजरात व मालवा के शक क्षत्रपों पर विजय; नालंदा की स्थापना आगामी काल में।', regions: ['pk_pun', 'pb', 'hr', 'dl', 'uk', 'rj', 'gj_w', 'gj', 'mp_w', 'mp_e', 'cg', 'up_w', 'up_e', 'br', 'jh', 'wb', 'bd', 'as', 'od'], event: { label: 'Ujjain Western Seat', at: [23.18, 75.78] } },
    ],
    rulers: [
      { name: 'Chandragupta I', nameHi: 'चंद्रगुप्त प्रथम', from: 319, to: 335, fact: 'Started Gupta Era (319 CE).', factHi: 'गुप्त संवत् प्रारंभ।' },
      { name: 'Samudragupta', nameHi: 'समुद्रगुप्त', from: 335, to: 375, fact: 'Conquered Aryavarta & Dakshinapatha; coined Ashvamedha & Veena types.', factHi: 'प्रयाग प्रशस्ति विजेता ("भारत का नेपोलियन")।' },
      { name: 'Chandragupta II (Vikramaditya)', nameHi: 'चंद्रगुप्त द्वितीय', from: 375, to: 415, fact: 'Visited by Fa-Hien; Kalidasa & Varahamihira at Ujjain/Pataliputra.', factHi: 'फाह्यान भारत आया; नवरत्न दरबार।' },
      { name: 'Kumaragupta I', nameHi: 'कुमारगुप्त प्रथम', from: 415, to: 455, fact: 'Founded Nalanda University in Bihar.', factHi: 'बिहार में नालंदा विश्वविद्यालय की नींव रखी।' },
    ],
  },
  {
    id: 'harsha',
    name: 'Empire of Harsha',
    nameHi: 'हर्षवर्धन साम्राज्य',
    color: '#D1632A',
    from: 606, to: 647,
    capital: { name: 'Kannauj (Kanyakubja)', nameHi: 'कन्नौज', at: [27.05, 79.92] },
    summary: 'Post-Gupta North Indian unification by Harshavardhana (Pushyabhuti dynasty) — patron of Nalanda, Xuanzang & author of 3 Sanskrit plays.',
    summaryHi: 'कन्नौज से उत्तर भारत का एकीकरण — ह्वेनसांग, बाणभट्ट व नालंदा विश्वविद्यालय को राज्याश्रय।',
    stages: [
      { year: 606, caption: 'Harsha consolidates North India & Eastern Magadha', captionHi: 'हर्षवर्धन द्वारा उत्तर व पूर्वी भारत का एकीकरण', captured: 'Thanesar, Kannauj, Awadh, Bihar & Bengal after Shashanka, stopped only at Narmada by Pulakeshin II.', capturedHi: 'थानेसर, कन्नौज, बिहार, ओडिशा व बंगाल तक; नर्मदा पर पुलकेशिन द्वितीय से युद्ध।', regions: ['pb', 'hr', 'dl', 'uk', 'np', 'up_w', 'up_e', 'br', 'jh', 'wb', 'od', 'mp_e'], event: { label: 'Narmada Clash vs Pulakeshin II', at: [22.1, 76.2] } },
    ],
    rulers: [
      { name: 'Harshavardhana', nameHi: 'हर्षवर्धन', from: 606, to: 647, fact: 'Wrote Priyadarsika, Ratnavali & Nagananda; Banabhatta wrote Harshacharita; Prayag Kumbh alms every 5 years.', factHi: 'रत्नावली व नागानंद नाटक लिखे; प्रयाग में हर 5 वर्ष पर महामोक्ष परिषद।' },
    ],
  },
  {
    id: 'chalukya',
    name: 'Badami Chalukyas',
    nameHi: 'बादामी के चालुक्य',
    color: '#C2A100',
    from: 543, to: 753,
    capital: { name: 'Vatapi (Badami)', nameHi: 'वातापी (बादामी, कर्नाटक)', at: [15.92, 75.68] },
    summary: 'Master builders of Vesara temple style (Pattadakal, Aihole) whose greatest ruler Pulakeshin II defeated Harshavardhana at the Narmada.',
    summaryHi: 'वेसर स्थापत्य शैली (ऐहोल, पट्टदकल) के निर्माता और नर्मदा तट पर हर्षवर्धन को रोकने वाले पुलकेशिन द्वितीय का वंश।',
    stages: [
      { year: 618, caption: 'Pulakeshin II controls Deccan from Ocean to Ocean', captionHi: 'पुलकेशिन द्वितीय का दक्कन प्रभुत्व', captured: 'Halted Harsha at Narmada (Aihole Inscription by Ravikirti) and raided Kanchi.', capturedHi: 'नर्मदा पर हर्ष को रोका व संपूर्ण दक्कन पर शासन किया।', regions: ['mh_w', 'mh_c', 'mh_e', 'ts', 'ka', 'ap'], event: { label: 'Aihole Inscription Seat', at: [16.02, 75.88] } },
    ],
    rulers: [
      { name: 'Pulakeshin II', nameHi: 'पुलकेशिन द्वितीय', from: 609, to: 642, fact: 'Exchanged embassy with Persian Shah Khusrau II; Xuanzang visited Vatapi.', factHi: 'ऐहोल अभिलेख (रविकीर्ति) — हर्षवर्धन को परास्त किया।' },
    ],
  },
  {
    id: 'pallava',
    name: 'Pallava Dynasty',
    nameHi: 'पल्लव वंश (कांचीपुरम)',
    color: '#7B5EA7',
    from: 575, to: 897,
    capital: { name: 'Kanchipuram', nameHi: 'कांचीपुरम', at: [12.83, 79.7] },
    summary: 'Pioneers of Dravidian stone-carved architecture: Mahabalipuram Pancha Rathas & Shore Temple.',
    summaryHi: 'महाबलीपुरम के सप्त पैगोडा (पंच रथ मंदिर) व शोर मंदिर बनाने वाले दक्षिण भारतीय शासक।',
    stages: [
      { year: 642, caption: 'Narasimhavarman I ("Vatapikonda") avenges Vatapi raid', captionHi: 'नरसिंहवर्मन प्रथम ("वातापीकोंड")', captured: 'Stormed Badami/Vatapi in 642 CE and built Mahabalipuram monoliths.', capturedHi: 'वातापी पर विजय प्राप्त कर "वातापीकोंड" उपाधि ली।', regions: ['tn', 'ap', 'kl'], event: { label: 'Mahabalipuram Shore Temples', at: [12.62, 80.19] } },
    ],
    rulers: [
      { name: 'Mahendravarman I', nameHi: 'महेंद्रवर्मन प्रथम', from: 600, to: 630, fact: 'Playwright of Mattavilasa Prahasana.', factHi: 'मत्तविलास प्रहसन के रचयिता।' },
      { name: 'Narasimhavarman I', nameHi: 'नरसिंहवर्मन प्रथम', from: 630, to: 668, fact: 'Built Pancha Rathas; called "Mamalla".', factHi: 'महाबलीपुरम (मामल्लपुरम) के रथ मंदिरों के निर्माता।' },
    ],
  },
  {
    id: 'rashtrakuta',
    name: 'Rashtrakuta Dynasty',
    nameHi: 'राष्ट्रकूट वंश (मान्यखेत)',
    color: '#B5446E',
    from: 753, to: 982,
    capital: { name: 'Manyakheta (Malkhed)', nameHi: 'मान्यखेत (कर्नाटक)', at: [17.19, 77.15] },
    summary: 'Builders of monolithic Kailasa Temple at Ellora; dominant Deccan player in Tripartite Struggle for Kannauj.',
    summaryHi: 'एलोरा के विश्वप्रसिद्ध अखंड कैलाश मंदिर के निर्माता व कन्नौज के त्रिपक्षीय संघर्ष में मुख्य भागीदार।',
    stages: [
      { year: 800, caption: 'Dhruva & Govinda III storm North India for Kannauj', captionHi: 'ध्रुव व गोविंद तृतीय का उत्तर अभियान', captured: 'First Deccan power to cross Vindhyas and defeat both Pratiharas & Palas for Kannauj.', capturedHi: 'विंध्य पार कर प्रतिहार व पाल दोनों को पराजित किया।', regions: ['gj', 'mp_w', 'mh_w', 'mh_c', 'mh_e', 'ts', 'ka', 'ap'], event: { label: 'Ellora Kailasa Monolith', at: [20.02, 75.18] } },
    ],
    rulers: [
      { name: 'Dantidurga', nameHi: 'दंतिदुर्ग', from: 735, to: 756, fact: 'Performed Hiranyagarbha; replaced Badami Chalukyas.', factHi: 'राष्ट्रकूट वंश का संस्थापक।' },
      { name: 'Krishna I', nameHi: 'कृष्ण प्रथम', from: 756, to: 774, fact: 'Carved Kailasanatha rock-cut temple at Ellora.', factHi: 'एलोरा के अद्वितीय कैलाश मंदिर का निर्माण कराया।' },
      { name: 'Amoghavarsha I', nameHi: 'अमोघवर्ष प्रथम', from: 814, to: 878, fact: 'Wrote Kavirajamarga (earliest Kannada poetics).', factHi: 'कविराजमार्ग लेखक व 64 वर्षीय शांतिप्रिय शासन।' },
    ],
  },
  {
    id: 'pala',
    name: 'Pala Empire',
    nameHi: 'पाल साम्राज्य (बिहार एवं बंगाल)',
    color: '#2E6FA7',
    from: 750, to: 1161,
    capital: { name: 'Munger / Vikramshila / Gauda', nameHi: 'मुंगेर व विक्रमशिला (बिहार-बंगाल)', at: [25.37, 86.47] },
    summary: 'Golden Bihar–Bengal dynasty nourishing Nalanda, Vikramshila & Odantapuri Mahaviharas and spreading Vajrayana Buddhism to Tibet.',
    summaryHi: 'बिहार-बंगाल का महान वंश — विक्रमशिला व ओदंतपुरी विश्वविद्यालय, नालंदा संरक्षण व तिब्बत तक बौद्ध धर्म प्रसार।',
    stages: [
      { year: 810, caption: 'Dharmapala & Devapala peak from Bihar to Bengal', captionHi: 'धर्मपाल व देवपाल काल — बिहार से बंगाल-असम तक', captured: 'United Bihar, Jharkhand, Bengal, Assam & briefly crowned Kannauj under Dharmapala.', capturedHi: 'बिहार, बंगाल, असम व कन्नौज तक प्रभुत्व; मुंगेर व भागलपुर प्रमुख केंद्र।', regions: ['up_e', 'br', 'jh', 'wb', 'bd', 'as', 'od'], event: { label: 'Vikramshila University, Bhagalpur', at: [25.32, 87.28] } },
    ],
    rulers: [
      { name: 'Gopala', nameHi: 'गोपाल', from: 750, to: 770, fact: 'Elected by elders to stop Matsyanyaya; built Odantapuri (Bihar Sharif).', factHi: 'बिहार शरीफ में ओदंतपुरी विहार के संस्थापक।' },
      { name: 'Dharmapala', nameHi: 'धर्मपाल', from: 770, to: 810, fact: 'Founded Vikramshila Mahavihara (Bhagalpur); built Somapura Mahavihara.', factHi: 'भागलपुर में विक्रमशिला विश्वविद्यालय की स्थापना की।' },
      { name: 'Devapala', nameHi: 'देवपाल', from: 810, to: 850, fact: 'Made Munger capital; gifted villages to Sumatra king for Nalanda.', factHi: 'मुंगेर को राजधानी बनाया; सुमात्रा के शैलेंद्र शासक से मित्रता।' },
    ],
  },
  {
    id: 'chola',
    name: 'Chola Empire',
    nameHi: 'चोल साम्राज्य (तामिलकम व दक्षिण-पूर्व एशिया)',
    color: '#C0392B',
    from: 850, to: 1279,
    capital: { name: 'Thanjavur & Gangaikonda Cholapuram', nameHi: 'तंजौर एवं गंगईकोंड चोलपुरम', at: [10.78, 79.13] },
    summary: 'India’s greatest blue-water maritime empire — Kudavolai village self-government (Uttaramerur), Nataraja bronzes & Brihadisvara Temple.',
    summaryHi: 'विशाल नौसेना, तंजौर का बृहदीश्वर मंदिर व ग्राम स्वशासन (उत्तरमेरुर अभिलेख) के लिए विश्वप्रसिद्ध।',
    stages: [
      { year: 1025, caption: 'Rajendra Chola I takes Ganga water & raids Srivijaya', captionHi: 'राजेंद्र चोल I — गंगा अभियान व समुद्री विजय', captured: 'Mastered Sri Lanka, Kalinga, Bengal Ganga raid ("Gangaikondachola") & overseas naval victory across Malacca.', capturedHi: 'संपूर्ण दक्षिण भारत, श्रीलंका, कलिंग व बंगाल तक विजय; मलेशिया-इंडोनेशिया समुद्री अभियान।', regions: ['tn', 'kl', 'ap', 'ka', 'od', 'wb'], event: { label: 'Brihadisvara & Gangaikonda', at: [10.78, 79.13] } },
    ],
    rulers: [
      { name: 'Rajaraja Chola I', nameHi: 'राजराज प्रथम', from: 985, to: 1014, fact: 'Built Brihadisvara Temple (Thanjavur, 1010 CE); started land survey.', factHi: 'तंजौर के प्रसिद्ध बृहदीश्वर (राजराजेश्वर) मंदिर का निर्माण।' },
      { name: 'Rajendra Chola I', nameHi: 'राजेंद्र चोल प्रथम', from: 1014, to: 1044, fact: 'Founded Gangaikondacholapuram; dominant Bay of Bengal navy ("Chola Lake").', factHi: 'पाल राजा महिपाल को हराकर "गंगईकोंड चोल" उपाधि ली।' },
    ],
  },
  {
    id: 'delhi',
    name: 'Delhi Sultanate',
    nameHi: 'दिल्ली सल्तनत',
    color: '#7A4E9C',
    from: 1206, to: 1526,
    capital: { name: 'Delhi', nameHi: 'दिल्ली', at: [28.61, 77.21] },
    summary: '320 years across 5 dynasties — blended Indo-Islamic arches/domes, Iqta administrative assignments, & halted Chagatai Mongol conquests.',
    summaryHi: 'पांच राजवंशों का 320 वर्षीय शासन — इंडो-इस्लामिक स्थापत्य, इक्ता व्यवस्था व मंगोल आक्रमणों से भारत की रक्षा।',
    stages: [
      { year: 1230, caption: 'Early Mamluk base across North Plains', captionHi: 'प्रारंभिक गुलाम वंश विस्तार', captured: 'Iltutmish consolidated Punjab, Delhi, Awadh, Bihar & Lakhnauti (Bengal).', capturedHi: 'इल्तुतमिश ने दिल्ली, बिहार (तिलहारा/मनेर क्षेत्र) व बंगाल तक शासन स्थिर किया।', regions: ['pk_pun', 'pk_sind', 'pb', 'hr', 'dl', 'up_w', 'up_e', 'br', 'wb'] },
      { year: 1320, caption: 'Peak under Khiljis & Early Tughlaqs', captionHi: 'अलाउद्दीन खिलजी व तुगलक का चरम विस्तार', captured: 'Malik Kafur’s southern raids + Muhammad bin Tughlaq’s 23 provinces covering nearly all India.', capturedHi: 'गुजरात, मालवा, बिहार (तिरहुत) से लेकर दक्कन व मदुरै तक सल्तनत का विस्तार।', regions: ['pk_pun', 'pk_sind', 'pb', 'hr', 'dl', 'uk', 'rj', 'gj_w', 'gj', 'mp_w', 'mp_e', 'cg', 'up_w', 'up_e', 'br', 'jh', 'wb', 'bd', 'od', 'mh_w', 'mh_c', 'mh_e', 'ts', 'ap', 'ka'], event: { label: 'Capital Shift Daulatabad, 1327', at: [19.94, 75.21] } },
      { year: 1451, caption: 'Lodi Restoration in Indo-Gangetic Belt', captionHi: 'लोदी काल — गंगा घाटी केंद्र', captured: 'After Timur 1398 sack, Lodis rebuilt rule from Punjab to Bihar border.', capturedHi: 'तैमूर के बाद लोदी सुल्तानों ने पंजाब से बिहार तक पुनः पकड़ बनाई।', regions: ['pb', 'hr', 'dl', 'up_w', 'up_e', 'br'] },
    ],
    rulers: [
      { name: 'Iltutmish', nameHi: 'इल्तुतमिश', from: 1211, to: 1236, fact: 'Appointed Malik Alauddin Jani as first Bihar Subedar (1225).', factHi: 'बिहार में प्रथम सूबेदार नियुक्त कर सल्तनत में मिलाया।' },
      { name: 'Alauddin Khilji', nameHi: 'अलाउद्दीन खिलजी', from: 1296, to: 1316, fact: 'Strict grain & cloth price ceilings; Alai Darwaza & Hauz Khas.', factHi: 'बाजार मूल्य नियंत्रण नीति एवं स्थायी नकद वेतन सेना।' },
      { name: 'Muhammad bin Tughlaq', nameHi: 'मुहम्मद बिन तुगलक', from: 1325, to: 1351, fact: 'Boldest territorial reach, capital move Daulatabad & token coins.', factHi: 'राजधानी परिवर्तन, सांकेतिक मुद्रा व दीवान-ए-कोही कृषि विभाग।' },
    ],
  },
  {
    id: 'vijayanagara',
    name: 'Vijayanagara Empire',
    nameHi: 'विजयनगर साम्राज्य (हम्पी)',
    color: '#D4A017',
    from: 1336, to: 1646,
    capital: { name: 'Hampi (Vijayanagara)', nameHi: 'हम्पी (तुंगभद्रा तट)', at: [15.33, 76.46] },
    summary: 'Magnificent South Indian bulwark founded by Harihara & Bukka; zenith under Krishnadevaraya ("Andhra Bhoja") with Ashtadiggajas poets.',
    summaryHi: 'हरिहर व बुक्का द्वारा स्थापित — कृष्णदेवराय के काल में स्थापत्य, तेलुगु-संस्कृत साहित्य व विदेशी व्यापार का उत्कर्ष।',
    stages: [
      { year: 1520, caption: 'Krishnadevaraya’s Golden Reign', captionHi: 'कृष्णदेवराय का स्वर्ण काल (1509–1529)', captured: 'Defeated Bahmani/Bijapur Sultan & Gajapatis of Odisha; controlled all South India below Krishna River.', capturedHi: 'कृष्णा नदी के दक्षिण में संपूर्ण प्रायद्वीप (रायचूर दोआब सहित) पर प्रभुत्व।', regions: ['ka', 'ap', 'tn', 'kl', 'ts'], event: { label: 'Battle of Raichur, 1520', at: [16.21, 77.35] } },
    ],
    rulers: [
      { name: 'Harihara I & Bukka I', nameHi: 'हरिहर व बुक्का', from: 1336, to: 1377, fact: 'Guided by Sage Vidyaranya to establish Sangama dynasty (1336).', factHi: 'संत विद्यारण्य के आशीर्वाद से 1336 में संगम वंश की स्थापना।' },
      { name: 'Krishnadevaraya', nameHi: 'कृष्णदेवराय (आंध्र भोज)', from: 1509, to: 1529, fact: 'Wrote Amuktamalyada; Vitthala temple stone chariot; Baburnama praised him.', factHi: 'अष्टदिग्गज कवियों के आश्रयदाता; "आमुक्तमाल्यद" ग्रंथ की रचना।' },
    ],
  },
  {
    id: 'sur',
    name: 'Sur Empire (Sher Shah Suri)',
    nameHi: 'सूर साम्राज्य (शेरशाह सूरी — सासाराम, बिहार)',
    color: '#52525B',
    from: 1540, to: 1555,
    capital: { name: 'Sasaram / Delhi', nameHi: 'सासाराम (बिहार) एवं दिल्ली', at: [24.95, 84.03] },
    summary: 'Brilliant administrative reformer from Sasaram (Bihar)! Ousted Humayun, minted silver Rupiya (precursor of modern Rupee), & built Grand Trunk Road.',
    summaryHi: 'बिहार के सासाराम से उभरे महान प्रशासक — हुमायूँ को हराया, "रुपया" सिक्का चलाया व ग्रैंड ट्रंक रोड (सड़क-ए-आज़म) बनवाई।',
    stages: [
      { year: 1545, caption: 'Bihar’s Lion rules Indus to Bengal', captionHi: 'सासाराम के शेरशाह का उत्तर भारत साम्राज्य', captured: 'Won Chausa (1539), Kannauj (1540), Malwa, Marwar & Bengal; died at Kalinjar siege (1545).', capturedHi: 'बंगाल से पंजाब तक सुदृढ़ प्रशासन, डाक प्रथा, पट्टा-कबूलियत व पटना को प्रांतीय राजधानी बनाया (1541)।', regions: ['pk_pun', 'pk_sind', 'pb', 'hr', 'dl', 'rj', 'mp_w', 'mp_e', 'up_w', 'up_e', 'br', 'jh', 'wb', 'bd'], event: { label: 'Rebuilt Patna Capital, 1541', at: [25.6, 85.1] } },
    ],
    rulers: [
      { name: 'Sher Shah Suri (Farid Khan)', nameHi: 'शेरशाह सूरी (फरीद खाँ)', from: 1540, to: 1545, fact: 'Refounded Patna City (1541); built Sasaram lake mausoleum; silver Rupiya & copper Dam.', factHi: '1541 में पटना नगर बसाया; सासाराम में भव्य अष्टकोणीय मकबरा।' },
    ],
  },
  {
    id: 'mughal',
    name: 'Mughal Empire',
    nameHi: 'मुगल साम्राज्य',
    color: '#991B1B',
    from: 1526, to: 1857,
    capital: { name: 'Agra & Delhi (Shahjahanabad)', nameHi: 'आगरा व दिल्ली', at: [28.65, 77.24] },
    summary: 'Early-modern imperial superpower famous for Mansabdari, Revenue Todar Mal Dahsala, Taj Mahal, & unified administrative provinces (Subahs incl. Subah Bihar).',
    summaryHi: 'मनसबदारी, टोडरमल की दहसाला व्यवस्था, ताजमहल स्थापत्य और सूबा बिहार सहित विशाल एकीकृत प्रांत।',
    stages: [
      { year: 1556, caption: 'Akbar wins 2nd Battle of Panipat', captionHi: 'अकबर की द्वितीय पानीपत विजय', captured: 'Reclaimed Delhi-Agra nucleus under Bairam Khan.', capturedHi: 'दिल्ली, आगरा व पंजाब पुनः प्राप्त।', regions: ['pk_pun', 'pb', 'hr', 'dl', 'up_w'] },
      { year: 1605, caption: 'Akbar’s Empire across North & Deccan (Patna 1574)', captionHi: 'अकबर का विशाल साम्राज्य (1574 में बिहार विलय)', captured: 'Unified Gujarat, Bengal-Bihar (Patna 1574), Kashmir, Kabul & Khandesh.', capturedHi: '1574 में अकबर ने स्वयं पटना आकर बिहार जीता; गुजरात से बंगाल तक एक साम्राज्य।', regions: ['af_s', 'pk_nw', 'pk_pun', 'pk_sind', 'pk_bal', 'jk', 'hp', 'pb', 'hr', 'dl', 'uk', 'rj', 'gj_w', 'gj', 'mp_w', 'mp_e', 'cg', 'up_w', 'up_e', 'br', 'jh', 'wb', 'bd', 'od', 'mh_c'], event: { label: 'Akbar Conquers Patna, 1574', at: [25.6, 85.1] } },
      { year: 1700, caption: 'Aurangzeb’s Peak Southern Reach', captionHi: 'औरंगजेब के समय सर्वाधिक भौगोलिक विस्तार', captured: 'Annexed Bijapur (1686) & Golconda (1687), stretching nearly end-to-end across India before swift post-1707 collapse.', capturedHi: 'बीजापुर व गोलकुंडा विलय के बाद भारत का अधिकांश भूभाग मुगल ध्वज के नीचे आया।', regions: ['af_s', 'pk_nw', 'pk_pun', 'pk_sind', 'pk_bal', 'jk', 'hp', 'pb', 'hr', 'dl', 'uk', 'rj', 'gj_w', 'gj', 'mp_w', 'mp_e', 'cg', 'up_w', 'up_e', 'br', 'jh', 'wb', 'bd', 'od', 'mh_w', 'mh_c', 'mh_e', 'ts', 'ap', 'ka'] },
      { year: 1820, caption: 'Late Mughal Twilight confined to Delhi', captionHi: 'उत्तर मुगल पतन — केवल दिल्ली लाल किला', captured: 'Company & Marathas controlled provinces; Emperor remained nominal Sovereign in Delhi till 1857.', capturedHi: 'ईस्ट इंडिया कंपनी शासन के भीतर दिल्ली तक सीमित नाममात्र सत्ता।', regions: ['dl'] },
    ],
    rulers: [
      { name: 'Babur', nameHi: 'बाबर', from: 1526, to: 1530, fact: 'Won Panipat (1526) & Ghaghra (1529 on Bihar border).', factHi: 'पानीपत (1526) व घाघरा (1529) विजेता।' },
      { name: 'Akbar', nameHi: 'अकबर', from: 1556, to: 1605, fact: 'Abolished Jizya, captured Patna (1574), Man Singh served Bihar Subedar.', factHi: '1574 में बिहार विजय; राजा मानसिंह ने रोहतासगढ़ से शासन किया।' },
      { name: 'Shah Jahan', nameHi: 'शाहजहाँ', from: 1628, to: 1658, fact: 'Golden Age of marble architecture (Taj Mahal, Red Fort).', factHi: 'ताजमहल व लाल किले का निर्माता।' },
      { name: 'Aurangzeb', nameHi: 'औरंगजेब', from: 1658, to: 1707, fact: 'Longest Mughal reign (~49 yrs), widest reach, yet rapid decline after death.', factHi: 'सर्वाधिक विस्तार पर मृत्यु (1707) के बाद तेजी से पतन।' },
    ],
  },
  {
    id: 'maratha',
    name: 'Maratha Empire',
    nameHi: 'मराठा साम्राज्य',
    color: '#E07B22',
    from: 1674, to: 1818,
    capital: { name: 'Raigad -> Pune', nameHi: 'रायगढ़ व पुणे', at: [18.52, 73.86] },
    summary: 'Founded by Chhatrapati Shivaji Maharaj; under Baji Rao I and Confederated houses (Scindia, Holkar, Bhonsle, Gaekwad), spanned Attock to Cuttack.',
    summaryHi: 'शिवाजी महाराज द्वारा स्थापित — पेशवा बाजीराव व मराठा संघ (सिंधिया, होलकर, भोंसले, गायकवाड़) ने कटक से अटक तक विस्तार किया।',
    stages: [
      { year: 1674, caption: 'Shivaji’s Swarajya Coronation at Raigad', captionHi: '1674 रायगढ़ राज्याभिषेक (हिंदवी स्वराज)', captured: 'Konkan & Sahyadri hill forts defending Western Ghats.', capturedHi: 'कोंकण व पश्चिमी घाट के अजेय दुर्ग।', regions: ['mh_w', 'mh_c'], event: { label: 'Raigad Coronation, 1674', at: [18.23, 73.44] } },
      { year: 1760, caption: 'Pan-India Confederacy Zenith ("Attock to Cuttack")', captionHi: 'अटक से कटक तक मराठा साम्राज्य का शिखर', captured: 'Collected Chauth across Gujarat, Malwa, Bundelkhand, Odisha (Bhonsles), Doab & Punjab up to Indus!', capturedHi: 'नागपुर के भोंसले ओडिशा से, और सिंधिया-होलकर दिल्ली व पंजाब (अटक) तक पहुँचे।', regions: ['pk_pun', 'pb', 'hr', 'dl', 'uk', 'rj', 'gj_w', 'gj', 'mp_w', 'mp_e', 'cg', 'up_w', 'od', 'mh_w', 'mh_c', 'mh_e', 'ka'], event: { label: 'Third Panipat Eve, 1760', at: [29.39, 76.96] } },
    ],
    rulers: [
      { name: 'Chhatrapati Shivaji', nameHi: 'छत्रपति शिवाजी', from: 1674, to: 1680, fact: 'Ashtapradhan ministers, Navy pioneer & Raigad coronation.', factHi: 'अष्टप्रधान मंत्रिपरिषद व नौसेना जनक।' },
      { name: 'Peshwa Baji Rao I', nameHi: 'पेशवा बाजीराव I', from: 1720, to: 1740, fact: 'Cavalry lightning raids northward; unmatched undefeated record.', factHi: '40 से अधिक युद्धों में अपराजेय मराठा पेशवा।' },
      { name: 'Madhav Rao I', nameHi: 'पेशवा माधवराव I', from: 1761, to: 1772, fact: 'Rebuilt Maratha prestige rapidly after 1761 Panipat.', factHi: 'पानीपत हार के बाद पुनः मराठा शक्ति स्थापित की।' },
    ],
  },
  {
    id: 'sikh',
    name: 'Sikh Empire',
    nameHi: 'सिख साम्राज्य (शेर-ए-पंजाब)',
    color: '#D97706',
    from: 1799, to: 1849,
    capital: { name: 'Lahore', nameHi: 'लाहौर', at: [31.55, 74.36] },
    summary: 'Powerful secular northwest empire welded from 12 Misls by Maharaja Ranjit Singh — stopped British advance west of Sutlej (Treaty of Amritsar 1809).',
    summaryHi: 'महाराजा रणजीत सिंह द्वारा 12 मिसलों को मिलाकर गठित — कश्मीर, मुल्तान व पेशावर तक अजेय राज्य।',
    stages: [
      { year: 1820, caption: 'Maharaja Ranjit Singh unifies Punjab, Kashmir & Peshawar', captionHi: 'महाराजा रणजीत सिंह — लाहौर, कश्मीर, मुल्तान व पेशावर', captured: 'Golden-plated Harmandir Sahib; built modernized Fauj-i-Khas army trained with European officers before 1849 British annexation.', capturedHi: '1809 की अमृतसर संधि से सतलुज पार शांति; स्वर्ण मंदिर पर स्वर्ण पत्र चढ़वाया; कश्मीर व पेशावर जीता।', regions: ['pk_nw', 'pk_pun', 'jk', 'hp', 'pb'], event: { label: 'Treaty of Amritsar, 1809', at: [31.63, 74.87] } },
    ],
    rulers: [
      { name: 'Maharaja Ranjit Singh', nameHi: 'महाराजा रणजीत सिंह', from: 1799, to: 1839, fact: 'Sukerchakia Misl chief; "Sher-e-Punjab"; donated gold foil for Harmandir Sahib & Kashi Vishwanath.', factHi: 'सुकरचकिया मिसल के प्रमुख, "शेर-ए-पंजाब" कहलाए।' },
      { name: 'Maharaja Duleep Singh', nameHi: 'महाराजा दलीप सिंह', from: 1843, to: 1849, fact: 'Minor ruler during Anglo-Sikh Wars; British took Punjab & Kohinoor diamond in 1849.', factHi: 'द्वितीय आंग्ल-सिख युद्ध (1849) के बाद ब्रिटिश विलय व कोहिनूर इंग्लैंड गया।' },
    ],
  },
];
