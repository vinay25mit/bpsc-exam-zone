// Modular Master Catalog for BPSC Exam Zone Visual Encyclopedia
// Lazy-loads per-subject datasets so only the selected subject downloads & mounts.

export const SUBJECT_CATALOG = [
  {
    id: 'polity',
    title: 'Polity & Constitution',
    titleHi: 'भारतीय राजव्यवस्था एवं संविधान',
    tagline: 'All Articles (Parts I–XXII), 1st–106th Amendments, 12 Schedules, Borrowed Sources, Bodies & Landmark SC Cases.',
    taglineHi: 'संपूर्ण अनुच्छेद (भाग I–XXII), 1–106वां संशोधन, 12 अनुसूचियाँ, स्रोत, संवैधानिक निकाय व प्रमुख SC निर्णय।',
    icon: 'Scale',
    color: '#1d4ed8',
    examWeight: '12–16 Qs/Yr',
    subSections: [
      { id: 'articles', roman: 'ARTS', title: 'All Constitution Articles', titleHi: 'संपूर्ण संविधान अनुच्छेद', range: 'Arts 1–395 · 16 Stations', defaultOpen: true },
      { id: 'amendments', roman: 'AMEND', title: 'Constitutional Amendments', titleHi: 'प्रमुख संविधान संशोधन (1–106)', range: '1951–2023 (1st–106th)' },
      { id: 'schedules-sources', roman: 'SCH', title: '12 Schedules & Sources', titleHi: '12 अनुसूचियाँ एवं विदेशी स्रोत', range: '12 Schedules · 11 Sources' },
      { id: 'bodies-cases', roman: 'BODIES', title: 'Bodies & Landmark Cases', titleHi: 'निकाय एवं प्रमुख SC निर्णय', range: '16 Bodies · 18 Cases' },
    ],
  },
  {
    id: 'history',
    title: 'Indian History',
    titleHi: 'भारतीय इतिहास',
    tagline: 'Dedicated War & Ruler Atlases alongside Ancient, Medieval, and Modern Freedom Struggle.',
    taglineHi: 'सभी प्रमुख युद्ध व शासक एक स्थान पर; साथ ही प्राचीन, मध्यकालीन व आधुनिक स्वाधीनता संग्राम।',
    icon: 'Landmark',
    color: '#b45309',
    examWeight: '25–32 Qs/Yr',
    subSections: [
      { id: 'wars', roman: 'WARS', title: 'All Major Wars & Battles', titleHi: 'सभी प्रमुख युद्ध एवं लड़ाइयाँ', range: 'Rigveda – 1858 (All Battles)', defaultOpen: true },
      { id: 'rulers', roman: 'KINGS', title: 'All Rulers & Famous Personalities', titleHi: 'सभी प्रमुख शासक एवं महान व्यक्तित्व', range: 'Bimbisara – Freedom Heroes' },
      { id: 'treaties', roman: 'TREATY', title: 'All Historic Treaties & British Acts', titleHi: 'सभी प्रमुख संधियाँ, समझौते एवं अधिनियम', range: '305 BCE – 1947 (Complete)' },
      { id: 'dates', roman: 'DATES', title: 'All Important Historical Dates & Eras', titleHi: 'सभी महत्वपूर्ण ऐतिहासिक तिथियाँ व संवत', range: 'Prehistory – 1947 Timeline' },
      { id: 'capitals-sites', roman: 'SITES', title: 'All Historic Capitals & Key Sites', titleHi: 'सभी ऐतिहासिक राजधानियाँ एवं पुरास्थल', range: 'IVC · Capitals · Monasteries' },
      { id: 'ancient', roman: 'ANC', title: 'Ancient Systems, Councils & Religions', titleHi: 'प्राचीन प्रणाली, संगीतियाँ, वेद व जनपद', range: 'Vedic · Maurya · Gupta Systems' },
      { id: 'medieval', roman: 'MED', title: 'Medieval Admin, Bhakti & Sufi Systems', titleHi: 'मध्यकालीन प्रशासन, मनसबदारी, भक्ति-सूफी', range: 'Diwans · Zabti · Sufis' },
      { id: 'modern', roman: 'MOD', title: 'Reforms, INC Sessions & Press/Slogans', titleHi: 'सुधार आंदोलन, INC अधिवेशन, 1857 व नारे', range: '1757 – 1947 Freedom Movements' },
    ],
  },
  {
    id: 'geography',
    title: 'World & Indian Geography',
    titleHi: 'विश्व एवं भारत का भूगोल',
    tagline: 'Rivers & Prayags, Mountain Ranges, Himalayan Passes & Straits, Grasslands, Dams, Soils & Minerals.',
    taglineHi: 'नदियाँ व प्रयाग, पर्वत व चोटियाँ, दर्रे व जलडमरूमध्य, घास के मैदान, बाँध, मृदा एवं खनिज।',
    icon: 'Globe2',
    color: '#0f766e',
    examWeight: '15–20 Qs/Yr',
    subSections: [
      { id: 'rivers', roman: 'RIVERS', title: 'All Major Rivers & Tributaries', titleHi: 'नदियाँ, सहायक नदियाँ व पंच प्रयाग', range: 'Himalayan, Peninsular & World', defaultOpen: true },
      { id: 'mountains', roman: 'MTNS', title: 'All Mountains, Ranges & Peaks', titleHi: 'प्रमुख पर्वत श्रृंखलाएँ व सर्वोच्च चोटियाँ', range: 'India & All 7 Continents' },
      { id: 'passes-straits', roman: 'PASS', title: 'Mountain Passes & Straits', titleHi: 'प्रमुख दर्रे, चैनल एवं जलडमरूमध्य', range: 'Passes · Channels · World Straits' },
      { id: 'grasslands-winds', roman: 'GRASS', title: 'Grasslands, Winds & Soils', titleHi: 'घास के मैदान, हवाएँ, मानसून एवं मृदा', range: 'World Grasslands · 8 ICAR Soils' },
      { id: 'dams-lakes', roman: 'DAMS', title: 'Dams, Lakes & Waterfalls', titleHi: 'प्रमुख बाँध, झीलें व जलप्रपात', range: 'Dams · Lakes · Falls' },
      { id: 'universe-ocean', roman: 'OCEAN', title: 'Earth, Trenches, Tides & Physical Geo', titleHi: 'पृथ्वी, सौरमंडल, सागरीय गर्त, ज्वार व कोरल', range: 'Discontinuities · Trenches · UNCLOS' },
      { id: 'frontiers-minerals', roman: 'MAPS', title: 'Borders, Crops & Minerals', titleHi: 'सीमाएँ, फसलें, खनिज, बंदरगाह व जनगणना', range: 'Resources · Ports · Census 2011' },
    ],
  },
  {
    id: 'environment',
    title: 'Environment, Parks & Ramsar',
    titleHi: 'पर्यावरण, राष्ट्रीय उद्यान एवं रामसर स्थल',
    tagline: 'National Parks, Tiger Reserves, 18 Biosphere Reserves, 6 Bihar Ramsar Sites & Environmental Treaties.',
    taglineHi: 'राष्ट्रीय उद्यान, बाघ अभयारण्य, 18 बायोस्फीयर रिजर्व, बिहार के 6 रामसर स्थल व पर्यावरण संधियाँ।',
    icon: 'Leaf',
    color: '#15803d',
    examWeight: '6–10 Qs/Yr',
    subSections: [
      { id: 'parks-tigers', roman: 'PARKS', title: 'National Parks & Tiger Reserves', titleHi: 'प्रमुख राष्ट्रीय उद्यान एवं बाघ अभयारण्य', range: 'Top NPs · 58 Tiger Reserves', defaultOpen: true },
      { id: 'biosphere-ramsar', roman: 'RAMSAR', title: 'Biosphere Reserves & Ramsar Sites', titleHi: '18 बायोस्फीयर रिजर्व एवं रामसर आर्द्रभूमि', range: '18 Reserves · 6 Bihar Ramsar' },
      { id: 'treaties-ecology', roman: 'ECO', title: 'Laws, Conventions & Pollution', titleHi: 'पर्यावरण अधिनियम, संधियाँ व प्रदूषण रोग', range: 'Acts · COPs · Diseases' },
    ],
  },
  {
    id: 'bihar',
    title: 'Bihar Special Encyclopedia',
    titleHi: 'बिहार विशेष विश्वकोश',
    tagline: 'All 38 Districts (9 Divisions), 24 Chief Ministers, Bihar Rivers, 1857 Kunwar Singh, GI Tags & Economy.',
    taglineHi: 'सभी 38 जिले (9 प्रमंडल), 24 मुख्यमंत्री, बिहार की नदियाँ, 1857 क्रांति, GI टैग व बजट।',
    icon: 'MapPin',
    color: '#0369a1',
    examWeight: '22–28 Qs/Yr',
    subSections: [
      { id: 'bihar-districts', roman: '38 DIST', title: 'All 38 Districts (9 Divisions)', titleHi: 'बिहार के सभी 38 जिले (9 प्रमंडल)', range: 'All 9 Divisions · Complete', defaultOpen: true },
      { id: 'bihar-polity-cms', roman: 'CMs', title: 'Chief Ministers, Admin & Symbols', titleHi: '24 मुख्यमंत्री, प्रशासन व राजकीय प्रतीक', range: '1946–2026 · 24 CMs' },
      { id: 'bihar-geo-rivers', roman: 'BIH-GEO', title: 'Bihar Geo, Rivers & Forests', titleHi: 'बिहार भूगोल, नदियाँ, मृदा व ISFR 2023', range: 'Rivers · Soils · Boundaries' },
      { id: 'bihar-history-revolt', roman: 'BIH-HIS', title: 'Bihar History & Freedom Fighters', titleHi: 'बिहार का इतिहास व स्वतंत्रता संग्राम', range: 'Ancient Bihar – 1942 Quit India' },
      { id: 'bihar-culture-econ', roman: 'GI-ART', title: 'GI Tags, Folk Art & Survey 2023', titleHi: 'GI टैग, लोक कला, मेले व जाति सर्वेक्षण 2023', range: 'GI Tags · Crafts · Schemes' },
    ],
  },
  {
    id: 'science',
    title: 'General Science & Tech',
    titleHi: 'सामान्य विज्ञान एवं प्रौद्योगिकी',
    tagline: 'Physics Units/Optics, Chemistry Salts/Ores/Alloys, Biology Glands/Vitamins/Diseases & ISRO/DRDO Tech.',
    taglineHi: 'भौतिकी मात्रक/प्रकाशिकी, रसायन लवण/अयस्क/मिश्रधातु, जीव विज्ञान विटामिन/रोग व ISRO/DRDO।',
    icon: 'FlaskConical',
    color: '#7c3aed',
    examWeight: '28–30 Qs/Yr',
    subSections: [
      { id: 'physics', roman: 'PHY', title: 'Physics: Units, Optics & Laws', titleHi: 'भौतिक विज्ञान: मात्रक, यंत्र एवं प्रकाशिकी', range: 'Units · Instruments · Optics', defaultOpen: true },
      { id: 'chemistry', roman: 'CHEM', title: 'Chemistry: Salts, Ores & Alloys', titleHi: 'रसायन विज्ञान: लवण, अम्ल, अयस्क व मिश्रधातु', range: 'Formulas · Ores · Alloys' },
      { id: 'biology', roman: 'BIO', title: 'Biology: Vitamins, Glands & Diseases', titleHi: 'जीव विज्ञान: कोशिका, हार्मोन, विटामिन व रोग', range: 'Cell · Body · Vitamins · Diseases' },
      { id: 'space-defence', roman: 'ISRO', title: 'ISRO Missions, DRDO & Nuclear', titleHi: 'ISRO अंतरिक्ष मिशन, DRDO व परमाणु कार्यक्रम', range: 'NISAR · SpaDeX · Agni · IGMDP' },
    ],
  },
  {
    id: 'economy',
    title: 'Indian & Bihar Economy',
    titleHi: 'भारतीय एवं बिहार अर्थव्यवस्था',
    tagline: 'All 12 Five-Year Plans, NITI Aayog, RBI Monetary Policy, GST/Taxation, Poverty Committees & Bihar Budget.',
    taglineHi: 'सभी 12 पंचवर्षीय योजनाएँ, नीति आयोग, RBI नीतियाँ, GST, गरीबी समितियाँ व बिहार बजट।',
    icon: 'TrendingUp',
    color: '#0e7490',
    examWeight: '10–14 Qs/Yr',
    subSections: [
      { id: 'five-year-plans', roman: 'PLANS', title: '12 Five-Year Plans & NITI Aayog', titleHi: 'सभी 12 पंचवर्षीय योजनाएँ व नीति आयोग', range: '1951–2017 Plans + NITI', defaultOpen: true },
      { id: 'banking-rbi', roman: 'RBI', title: 'RBI, Banking & Financial Markets', titleHi: 'RBI मौद्रिक नीति, बैंकिंग सुधार एवं SEBI', range: 'Repo/SDF/CRR · NABARD/IBC' },
      { id: 'fiscal-curves', roman: 'FISCAL', title: 'Tax, Economic Curves & World Bodies', titleHi: 'बजट, GST, आर्थिक वक्र एवं IMF/WTO', range: 'Curves · MSP · IMF/WB/WTO' },
      { id: 'poverty-bihar-budget', roman: 'POVERTY', title: 'Poverty Committees & Bihar Budget', titleHi: 'गरीबी समितियाँ, MSME व बिहार बजट', range: 'Committees · Bihar 2026-27' },
    ],
  },
  {
    id: 'culture',
    title: 'Art, Culture & Master DBs',
    titleHi: 'कला, संस्कृति एवं मास्टर डेटाबेस',
    tagline: 'All 44 UNESCO Sites, Temples & Classical Dances, Books & Authors, Travellers, Inscriptions & Treaties.',
    taglineHi: 'सभी 44 UNESCO स्थल, मंदिर व शास्त्रीय नृत्य, पुस्तकें व लेखक, विदेशी यात्री, अभिलेख व संधियाँ।',
    icon: 'Sparkles',
    color: '#c2410c',
    examWeight: '8–12 Qs/Yr',
    subSections: [
      { id: 'unesco-sites', roman: 'UNESCO', title: 'All 44 UNESCO World Heritage Sites', titleHi: 'भारत के सभी 44 यूनेस्को विश्व धरोहर स्थल', range: '36 Cultural · 7 Natural · 1 Mixed', defaultOpen: true },
      { id: 'temples-arts', roman: 'ARTS', title: 'Temples, Caves, Dances & Languages', titleHi: 'मंदिर शैलियाँ, गुफाएँ, नृत्य व 11 शास्त्रीय भाषाएँ', range: 'Architecture · Dances · Philosophy' },
      { id: 'books-travellers', roman: 'BOOKS', title: 'Books, Authors & Foreign Travellers', titleHi: 'प्रमुख पुस्तकें, लेखक एवं विदेशी यात्री', range: 'Ancient–Modern Books & Travellers' },
      { id: 'inscriptions-treaties', roman: 'EDICTS', title: 'Inscriptions, Treaties & Commissions', titleHi: 'अभिलेख, सिक्के, संधियाँ एवं ब्रिटिश आयोग', range: 'Inscriptions · Treaties · Commissions' },
    ],
  },
];

const LOADERS = {
  polity: () => import('./polityExtendedData.js'),
  history: () => import('./historySubjectData.js'),
  geography: () => import('./geographySubjectData.js'),
  environment: () => import('./environmentSubjectData.js'),
  bihar: () => import('./biharSubjectData.js'),
  science: () => import('./scienceSubjectData.js'),
  economy: () => import('./economySubjectData.js'),
  culture: () => import('./cultureMasterSubjectData.js'),
};

const MODULE_CACHE = new Map();

export async function loadSubjectModule(subjectId) {
  if (!subjectId || !LOADERS[subjectId]) return null;
  if (MODULE_CACHE.has(subjectId)) return MODULE_CACHE.get(subjectId);
  const mod = await LOADERS[subjectId]();
  const payload = mod.default || mod.SUBJECT_DATA || mod;
  MODULE_CACHE.set(subjectId, payload);
  return payload;
}

export function flattenSubjectItems(subjectPayload, onlySubSectionId = null) {
  if (!subjectPayload || !Array.isArray(subjectPayload.subSections)) return [];
  const out = [];
  for (const sub of subjectPayload.subSections) {
    if (onlySubSectionId && sub.id !== onlySubSectionId) continue;
    for (const cl of sub.clusters || []) {
      for (const item of cl.items || []) {
        const key = String(item.no || item.id);
        out.push({
          ...item,
          no: key,
          displayNo: item.displayNo || key,
          subSectionId: sub.id,
          partId: sub.id,
          partRoman: sub.roman,
          partTitle: sub.title,
          partTitleHi: sub.titleHi,
          partRange: sub.range,
          partColor: sub.color,
          clusterId: cl.id,
          clusterTitle: cl.title,
          clusterTitleHi: cl.titleHi,
          clusterHook: cl.hook,
          clusterHookHi: cl.hookHi,
        });
      }
    }
  }
  return out;
}

export function getSubjectMeta(subjectId) {
  return SUBJECT_CATALOG.find((s) => s.id === subjectId) || null;
}
