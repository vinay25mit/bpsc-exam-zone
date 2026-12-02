/**
 * 100% Free Client-Side Hindi -> English MCQ Translator
 * - Protects Indian places, Bihar districts, rivers, dynasties, rulers, and exam terms
 *   so words like "गया" ALWAYS translate to "Gaya" (never "gone"), "सोन" -> "Son" (never "gold"),
 *   "आरा" -> "Arrah" (never "saw"), "बक्सर" -> "Buxar" (never "boxer"), "पाल" -> "Pala", "गुप्त" -> "Gupta", etc.
 * - Uses Google Translate CORS-enabled endpoint with MyMemory fallback + persistent localStorage caching.
 */

const CACHE_KEY = 'bez_en_mcq_cache_v2';
const SEP = '\n[[[QSEP]]]\n';
const memoryCache = new Map();

/**
 * Canonical Hindi -> English dictionary for standalone MCQ options and proper nouns
 * that machine translation frequently mistranslates out of context.
 */
const EXACT_OPTION_GLOSSARY = {
  // Bihar Districts & Cities (38 districts + historic cities)
  'गया': 'Gaya',
  'बोधगया': 'Bodh Gaya',
  'बोध गया': 'Bodh Gaya',
  'पटना': 'Patna',
  'पाटलिपुत्र': 'Pataliputra',
  'आरा': 'Arrah',
  'बक्सर': 'Buxar',
  'बांका': 'Banka',
  'बाँका': 'Banka',
  'भोजपुर': 'Bhojpur',
  'नालंदा': 'Nalanda',
  'नालन्दा': 'Nalanda',
  'राजगीर': 'Rajgir',
  'राजगृह': 'Rajgriha',
  'वैशाली': 'Vaishali',
  'हाजीपुर': 'Hajipur',
  'मुंगेर': 'Munger',
  'भागलपुर': 'Bhagalpur',
  'दरभंगा': 'Darbhanga',
  'मधुबनी': 'Madhubani',
  'मुजफ्फरपुर': 'Muzaffarpur',
  'चंपारण': 'Champaran',
  'पूर्वी चंपारण': 'East Champaran',
  'पश्चिमी चंपारण': 'West Champaran',
  'मोतिहारी': 'Motihari',
  'बेतिया': 'Bettiah',
  'रोहतास': 'Rohtas',
  'सासाराम': 'Sasaram',
  'कैमूर': 'Kaimur',
  'भभुआ': 'Bhabua',
  'नवादा': 'Nawada',
  'औरंगाबाद': 'Aurangabad',
  'जहानाबाद': 'Jehanabad',
  'अरवल': 'Arwal',
  'सारण': 'Saran',
  'छपरा': 'Chhapra',
  'सीवान': 'Siwan',
  'गोपालगंज': 'Gopalganj',
  'सीतामढ़ी': 'Sitamarhi',
  'शिवहर': 'Sheohar',
  'समस्तीपुर': 'Samastipur',
  'बेगूसराय': 'Begusarai',
  'खगड़िया': 'Khagaria',
  'जमुई': 'Jamui',
  'लखीसराय': 'Lakhisarai',
  'शेखपुरा': 'Sheikhpura',
  'सहरसा': 'Saharsa',
  'सुपौल': 'Supaul',
  'मधेपुरा': 'Madhepura',
  'पूर्णिया': 'Purnia',
  'कटिहार': 'Katihar',
  'अररिया': 'Araria',
  'किशनगंज': 'Kishanganj',
  'दानापुर': 'Danapur',
  'जगदीशपुर': 'Jagdishpur',
  'विक्रमशिला': 'Vikramshila',
  'ओदंतपुरी': 'Odantapuri',

  // Rivers (often mistranslated like सोन -> gold, फलगु -> random)
  'सोन': 'Son',
  'सोन नदी': 'Son River',
  'गंगा': 'Ganga',
  'गंगा नदी': 'Ganga River',
  'कोसी': 'Kosi',
  'कोसी नदी': 'Kosi River',
  'गंडक': 'Gandak',
  'बूढ़ी गंडक': 'Burhi Gandak',
  'घाघरा': 'Ghaghara',
  'सरयू': 'Saryu',
  'पुनपुन': 'Punpun',
  'फल्गु': 'Falgu',
  'कर्मनाशा': 'Karmnasha',
  'बागमती': 'Bagmati',
  'कमला': 'Kamla',
  'महानंदा': 'Mahananda',
  'अजय': 'Ajay',
  'दामोदर': 'Damodar',
  'सुवर्णरेखा': 'Subarnarekha',
  'नर्मदा': 'Narmada',
  'ताप्ती': 'Tapti',
  'गोदावरी': 'Godavari',
  'कृष्णा': 'Krishna',
  'कावेरी': 'Kaveri',
  'महानदी': 'Mahanadi',
  'ब्रह्मपुत्र': 'Brahmaputra',
  'सिंधु': 'Indus',
  'झेलम': 'Jhelum',
  'चिनाब': 'Chenab',
  'रावी': 'Ravi',
  'ब्यास': 'Beas',
  'सतलुज': 'Sutlej',
  'चंबल': 'Chambal',
  'बेतवा': 'Betwa',
  'केन': 'Ken',
  'लूनी': 'Luni',
  'माही': 'Mahi',
  'साबरमती': 'Sabarmati',
  'पेरियार': 'Periyar',
  'तुंगभद्रा': 'Tungabhadra',
  'यमुना': 'Yamuna',
  'गोमती': 'Gomti',

  // Major Indian Historic Sites, States & Mahajanapadas
  'मगध': 'Magadh',
  'वज्जि': 'Vajji',
  'अंग': 'Anga',
  'मल्ल': 'Malla',
  'कोशल': 'Kosala',
  'काशी': 'Kashi',
  'वत्स': 'Vatsa',
  'अवंति': 'Avanti',
  'गांधार': 'Gandhara',
  'कुरु': 'Kuru',
  'पांचाल': 'Panchala',
  'मत्स्य': 'Matsya',
  'शूरसेन': 'Surasena',
  'चेदि': 'Chedi',
  'अश्मक': 'Asmaka',
  'कंबोज': 'Kamboja',
  'हड़प्पा': 'Harappa',
  'मोहनजोदड़ो': 'Mohenjo-daro',
  'लोथल': 'Lothal',
  'कालीबंगा': 'Kalibangan',
  'राखीगढ़ी': 'Rakhigarhi',
  'धोलावीरा': 'Dholavira',
  'बनावली': 'Banawali',
  'चन्हूदड़ो': 'Chanhudaro',
  'सारनाथ': 'Sarnath',
  'सांची': 'Sanchi',
  'अजंता': 'Ajanta',
  'एलोरा': 'Ellora',
  'हम्पी': 'Hampi',
  'कोणार्क': 'Konark',
  'खजुराहो': 'Khajuraho',
  'तक्षशिला': 'Takshashila',
  'उज्जैन': 'Ujjain',
  'कन्नौज': 'Kannauj',
  'प्रयागराज': 'Prayagraj',
  'मथुरा': 'Mathura',
  'अवध': 'Awadh',
  'पानीपत': 'Panipat',
  'प्लासी': 'Plassey',
  'हल्दीघाटी': 'Haldighati',
  'कलिंजर': 'Kalinjar',
  'चंपारन': 'Champaran',
  'चोरी चौरा': 'Chauri Chaura',
  'चौरी चौरा': 'Chauri Chaura',
  'बारदोली': 'Bardoli',
  'खेड़ा': 'Kheda',
  'दांडी': 'Dandi',

  // Dynasties & Empires (often mistranslated like गुप्त -> secret, पाल -> moment)
  'पाल': 'Pala',
  'पाल वंश': 'Pala Dynasty',
  'गुप्त': 'Gupta',
  'गुप्त वंश': 'Gupta Dynasty',
  'मौर्य': 'Maurya',
  'मौर्य वंश': 'Maurya Dynasty',
  'हर्यक': 'Haryanka',
  'हर्यक वंश': 'Haryanka Dynasty',
  'शिशुनाग': 'Shishunaga',
  'नंद': 'Nanda',
  'नंद वंश': 'Nanda Dynasty',
  'शुंग': 'Shunga',
  'कण्व': 'Kanva',
  'सातवाहन': 'Satavahana',
  'कुषाण': 'Kushana',
  'चोल': 'Chola',
  'चेर': 'Chera',
  'पांड्य': 'Pandya',
  'पल्लव': 'Pallava',
  'राष्ट्रकूट': 'Rashtrakuta',
  'चालुक्य': 'Chalukya',
  'प्रतिहार': 'Pratihara',
  'चौहान': 'Chauhan',
  'सोलंकी': 'Solanki',
  'परमार': 'Parmara',
  'चंदेल': 'Chandela',
  'गुलाम वंश': 'Slave Dynasty',
  'खिलजी': 'Khilji',
  'खिलजी वंश': 'Khilji Dynasty',
  'तुगलक': 'Tughlaq',
  'तुगलक वंश': 'Tughlaq Dynasty',
  'सैयद': 'Sayyid',
  'लोदी': 'Lodi',
  'मुगल': 'Mughal',
  'सूर वंश': 'Suri Dynasty',
  'विजयनगर': 'Vijayanagara',
  'बहमनी': 'Bahmani',
  'मराठा': 'Maratha',

  // Key Historical Figures & Bihar/India Personalities
  'अशोक': 'Ashoka',
  'चंद्रगुप्त मौर्य': 'Chandragupta Maurya',
  'बिंबिसार': 'Bimbisara',
  'अजातशत्रु': 'Ajatashatru',
  'उदायिन': 'Udayin',
  'कालाशोक': 'Kalashoka',
  'महापद्मनंद': 'Mahapadma Nanda',
  'धनानंद': 'Dhanananda',
  'समुद्रगुप्त': 'Samudragupta',
  'चंद्रगुप्त द्वितीय': 'Chandragupta II',
  'कुमारगुप्त': 'Kumaragupta',
  'स्कंदगुप्त': 'Skandagupta',
  'हर्षवर्धन': 'Harshavardhana',
  'कनिष्क': 'Kanishka',
  'धर्मपाल': 'Dharmapala',
  'देवपाल': 'Devapala',
  'गोपाल': 'Gopala',
  'शेरशाह सूरी': 'Sher Shah Suri',
  'अकबर': 'Akbar',
  'बाबर': 'Babur',
  'हुमायूँ': 'Humayun',
  'जहाँगीर': 'Jahangir',
  'शाहजहाँ': 'Shah Jahan',
  'औरंगजेब': 'Aurangzeb',
  'कुंवर सिंह': 'Kunwar Singh',
  'वीर कुंवर सिंह': 'Veer Kunwar Singh',
  'बिरसा मुंडा': 'Birsa Munda',
  'जयप्रकाश नारायण': 'Jayaprakash Narayan',
  'डॉ. राजेंद्र प्रसाद': 'Dr. Rajendra Prasad',
  'राजेंद्र प्रसाद': 'Rajendra Prasad',
  'कर्पूरी ठाकुर': 'Karpoori Thakur',
  'श्रीकृष्ण सिंह': 'Sri Krishna Sinha',
  'अनुग्रह नारायण सिन्हा': 'Anugrah Narayan Sinha',
  'स्वामी सहजानंद सरस्वती': 'Swami Sahajanand Saraswati',
  'विद्यापति': 'Vidyapati',
  'रामधारी सिंह दिनकर': 'Ramdhari Singh Dinkar',
  'फणीश्वर नाथ रेणु': 'Phanishwar Nath Renu',
  'चाणक्य': 'Chanakya',
  'कौटिल्य': 'Kautilya',
  'मेगस्थनीज': 'Megasthenes',
  'फाह्यान': 'Fa-Hien',
  'ह्वेनसांग': 'Hiuen Tsang',
  'आर्यभट्ट': 'Aryabhata',
  'कालिदास': 'Kalidasa',
  'बाणभट्ट': 'Banabhatta',
  'पाणिनि': 'Panini',
  'पतंजलि': 'Patanjali',

  // Polity, Economy & Exam Terms
  'लोकसभा': 'Lok Sabha',
  'राज्यसभा': 'Rajya Sabha',
  'विधानसभा': 'Vidhan Sabha',
  'विधान परिषद': 'Vidhan Parishad',
  'पंचायती राज': 'Panchayati Raj',
  'ग्राम पंचायत': 'Gram Panchayat',
  'मौलिक अधिकार': 'Fundamental Rights',
  'मौलिक कर्तव्य': 'Fundamental Duties',
  'नीति निदेशक तत्व': 'Directive Principles of State Policy (DPSP)',
  'प्रस्तावना': 'Preamble',
  'संविधान संशोधन': 'Constitutional Amendment',
  'समवर्ती सूची': 'Concurrent List',
  'संघ सूची': 'Union List',
  'राज्य सूची': 'State List',
  'नीति आयोग': 'NITI Aayog',
  'योजना आयोग': 'Planning Commission',
  'वित्त आयोग': 'Finance Commission',
  'चुनाव आयोग': 'Election Commission',
  'निर्वाचन आयोग': 'Election Commission',
  'सर्वोच्च न्यायालय': 'Supreme Court',
  'उच्च न्यायालय': 'High Court',
  'महान्यायवादी': 'Attorney General',
  'महाधिवक्ता': 'Advocate General',
  'उपरोक्त सभी': 'All of the above',
  'इनमें से कोई नहीं': 'None of the above',
  'उपर्युक्त में से कोई नहीं': 'None of the above',
  'उपर्युक्त में से एक से अधिक': 'More than one of the above',
  'दोनों A और B': 'Both A and B',
  'A और B दोनों': 'Both A and B',
};

/**
 * Multi-word / contextual Hindi phrases protected BEFORE calling Google Translate
 * so machine translation never mangles place names or dynasties inside full sentences.
 */
const PROTECTED_PHRASES = [
  ['बोधगया', 'Bodh Gaya'],
  ['बोध गया', 'Bodh Gaya'],
  ['गया जिले', 'Gaya district'],
  ['गया जिला', 'Gaya district'],
  ['गया शहर', 'Gaya city'],
  ['गया में', 'in Gaya'],
  ['गया से', 'from Gaya'],
  ['गया के', 'of Gaya'],
  ['गया का', 'of Gaya'],
  ['गया की', 'of Gaya'],
  ['गया अधिवेशन', 'Gaya Session'],
  ['सोन नदी', 'Son River'],
  ['सोन नहर', 'Son Canal'],
  ['पाल वंश', 'Pala Dynasty'],
  ['गुप्त वंश', 'Gupta Dynasty'],
  ['मौर्य वंश', 'Maurya Dynasty'],
  ['हर्यक वंश', 'Haryanka Dynasty'],
  ['नंद वंश', 'Nanda Dynasty'],
  ['शुंग वंश', 'Shunga Dynasty'],
  ['चोल वंश', 'Chola Dynasty'],
  ['अंग महाजनपद', 'Anga Mahajanapada'],
  ['वज्जि संघ', 'Vajji Confederacy'],
  ['मगध साम्राज्य', 'Magadh Empire'],
  ['बक्सर का युद्ध', 'Battle of Buxar'],
  ['प्लासी का युद्ध', 'Battle of Plassey'],
  ['आरा में', 'in Arrah'],
  ['बांका जिले', 'Banka district'],
  ['बाँका जिले', 'Banka district'],
  ['वीर कुंवर सिंह', 'Veer Kunwar Singh'],
  ['कुंवर सिंह', 'Kunwar Singh'],
  ['बिरसा मुंडा', 'Birsa Munda'],
  ['कर्पूरी ठाकुर', 'Karpoori Thakur'],
  ['जयप्रकाश नारायण', 'Jayaprakash Narayan'],
  ['शेरशाह सूरी', 'Sher Shah Suri'],
  ['लोकसभा', 'Lok Sabha'],
  ['राज्यसभा', 'Rajya Sabha'],
  ['विधानसभा', 'Vidhan Sabha'],
  ['विधान परिषद', 'Vidhan Parishad'],
  ['पंचायती राज', 'Panchayati Raj'],
  ['नीति आयोग', 'NITI Aayog'],
];

const POST_FIX_RULES = [
  [/\bgone district\b/gi, 'Gaya district'],
  [/\bgone city\b/gi, 'Gaya city'],
  [/\bgone session\b/gi, 'Gaya Session'],
  [/\bin gone\b/gi, 'in Gaya'],
  [/\bfrom gone\b/gi, 'from Gaya'],
  [/\bBodh\s+gone\b/gi, 'Bodh Gaya'],
  [/\bgold river\b/gi, 'Son River'],
  [/\bsleep river\b/gi, 'Son River'],
  [/\bsecret dynasty\b/gi, 'Gupta Dynasty'],
  [/\bmoment dynasty\b/gi, 'Pala Dynasty'],
  [/\bboxer war\b/gi, 'Battle of Buxar'],
  [/\bbattle of boxer\b/gi, 'Battle of Buxar'],
  [/\bsaw district\b/gi, 'Arrah district'],
  [/\bcrooked district\b/gi, 'Banka district'],
];

function loadPersistedCache() {
  if (memoryCache.size > 0) return;
  try {
    const raw = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    if (raw && typeof raw === 'object') {
      for (const [k, v] of Object.entries(raw)) {
        memoryCache.set(k, v);
      }
    }
  } catch {
    // ignore storage errors
  }
}

function savePersistedCache() {
  try {
    const entries = [...memoryCache.entries()].slice(-500);
    const obj = Object.fromEntries(entries);
    localStorage.setItem(CACHE_KEY, JSON.stringify(obj));
  } catch {
    // ignore quota errors
  }
}

function getQuestionCacheKey(q) {
  return String(q?._uid || q?.question || '').slice(0, 120);
}

function normalizeHindiOption(str) {
  return String(str || '')
    .trim()
    .replace(/^[A-D1-4][).:\-\s]+/i, '')
    .replace(/[।.,;:!?]+$/g, '')
    .trim();
}

/**
 * Checks if a short Hindi option directly matches a protected Indian place/term.
 * Handles exact matches and comma/parenthetical combinations like "गया (बिहार)" or "पटना, गया".
 */
function lookupDirectOptionTranslation(rawHindi) {
  const clean = normalizeHindiOption(rawHindi);
  if (!clean) return '';

  // Exact match
  if (EXACT_OPTION_GLOSSARY[clean]) return EXACT_OPTION_GLOSSARY[clean];

  // Parenthetical e.g. "गया (बिहार)"
  const parenMatch = clean.match(/^(.+?)\s*\((.+?)\)$/);
  if (parenMatch) {
    const main = EXACT_OPTION_GLOSSARY[parenMatch[1].trim()];
    const sub = EXACT_OPTION_GLOSSARY[parenMatch[2].trim()];
    if (main && sub) return `${main} (${sub})`;
    if (main && parenMatch[2].trim() === 'बिहार') return `${main} (Bihar)`;
  }

  // Comma / और separated list of known proper nouns e.g. "पटना, गया और नालंदा"
  if (/[,،]| और | एवं | तथा /.test(clean)) {
    const tokens = clean.split(/\s*(?:,|،| और | एवं | तथा )\s*/).filter(Boolean);
    if (tokens.length >= 2 && tokens.every((t) => EXACT_OPTION_GLOSSARY[t])) {
      return tokens.map((t) => EXACT_OPTION_GLOSSARY[t]).join(', ');
    }
  }

  return '';
}

function protectHindiTerms(text) {
  let out = String(text || '');
  const map = [];
  for (const [hi, en] of PROTECTED_PHRASES) {
    if (out.includes(hi)) {
      const token = `ZZPN${String(map.length).padStart(3, '0')}ZZ`;
      out = out.split(hi).join(token);
      map.push([token, en]);
    }
  }
  return { protectedText: out, map };
}

function restoreAndCleanEnglish(text, map = []) {
  let out = String(text || '').trim();
  for (const [token, en] of map) {
    out = out.replace(new RegExp(token, 'gi'), en);
  }
  for (const [pattern, replacement] of POST_FIX_RULES) {
    out = out.replace(pattern, replacement);
  }
  return out.replace(/\s{2,}/g, ' ').trim();
}

async function translateChunkHiToEn(text) {
  const clean = String(text || '').trim();
  if (!clean) return '';

  // Primary: Google Translate public free endpoint (verified CORS *)
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=hi&tl=en&dt=t&q=${encodeURIComponent(clean)}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.[0])) {
        const joined = data[0].map((part) => (Array.isArray(part) ? part[0] : '')).join('');
        if (joined.trim()) return joined.trim();
      }
    }
  } catch {
    // fall through to MyMemory
  }

  // Fallback: MyMemory free translation API
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean.slice(0, 480))}&langpair=hi|en`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const translated = data?.responseData?.translatedText;
      if (translated && typeof translated === 'string') return translated.trim();
    }
  } catch {
    // fall through to original text
  }

  return clean;
}

export function getCachedEnglishQuestion(q) {
  // If the question already carries curated native English fields, return them directly!
  if (q?.questionEn && q?.optionsEn) {
    return {
      question: q.questionEn,
      options: q.optionsEn,
      explanation: q.explanationEn || q.hindiExplanation || '',
    };
  }
  loadPersistedCache();
  const key = getQuestionCacheKey(q);
  return key ? memoryCache.get(key) || null : null;
}

/**
 * Translates a single MCQ (question, options A-D, explanation) from Hindi to English
 * with Indian proper-noun protection (Gaya, Son, Arrah, Buxar, Pala, Gupta, etc.).
 */
export async function translateQuestionToEnglish(q) {
  if (!q) return null;

  // Native bilingual PYQs don't need machine translation at all!
  if (q.questionEn && q.optionsEn) {
    return {
      question: q.questionEn,
      options: q.optionsEn,
      explanation: q.explanationEn || q.hindiExplanation || '',
    };
  }

  loadPersistedCache();
  const key = getQuestionCacheKey(q);
  if (key && memoryCache.has(key)) {
    return memoryCache.get(key);
  }

  const rawOptions = {
    A: q.options?.A || '',
    B: q.options?.B || '',
    C: q.options?.C || '',
    D: q.options?.D || '',
  };

  // Resolve any option that matches our curated Indian Proper-Noun Glossary immediately
  const directOptions = {};
  for (const k of ['A', 'B', 'C', 'D']) {
    directOptions[k] = lookupDirectOptionTranslation(rawOptions[k]);
  }

  const protectedQ = protectHindiTerms(q.question || '');
  const protectedOptA = directOptions.A ? { protectedText: '', map: [] } : protectHindiTerms(rawOptions.A);
  const protectedOptB = directOptions.B ? { protectedText: '', map: [] } : protectHindiTerms(rawOptions.B);
  const protectedOptC = directOptions.C ? { protectedText: '', map: [] } : protectHindiTerms(rawOptions.C);
  const protectedOptD = directOptions.D ? { protectedText: '', map: [] } : protectHindiTerms(rawOptions.D);
  const protectedExp = protectHindiTerms(q.hindiExplanation || '');

  const parts = [
    protectedQ.protectedText,
    protectedOptA.protectedText,
    protectedOptB.protectedText,
    protectedOptC.protectedText,
    protectedOptD.protectedText,
    protectedExp.protectedText,
  ];

  const combined = parts.join(SEP);
  const rawTranslated = await translateChunkHiToEn(combined);
  let split = rawTranslated.split(/\s*\[\[\[?\s*QSEP\s*\]?\]\]\s*/i);

  if (split.length < 5) {
    split = await Promise.all(parts.map((p) => (p ? translateChunkHiToEn(p) : Promise.resolve(''))));
  }

  const translatedObj = {
    question: restoreAndCleanEnglish(split[0] || q.question || '', protectedQ.map),
    options: {
      A: directOptions.A || restoreAndCleanEnglish(split[1] || rawOptions.A, protectedOptA.map),
      B: directOptions.B || restoreAndCleanEnglish(split[2] || rawOptions.B, protectedOptB.map),
      C: directOptions.C || restoreAndCleanEnglish(split[3] || rawOptions.C, protectedOptC.map),
      D: directOptions.D || restoreAndCleanEnglish(split[4] || rawOptions.D, protectedOptD.map),
    },
    explanation: restoreAndCleanEnglish(split[5] || q.hindiExplanation || '', protectedExp.map),
  };

  if (key) {
    memoryCache.set(key, translatedObj);
    savePersistedCache();
  }
  return translatedObj;
}
