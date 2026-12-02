/**
 * Rich bilingual (English + Hindi) game content & greetings engine for AdhikariPrep.
 * Covers Easy (Foundation), Medium (BPSC/SSC Standard), and Hard (Officer/UPSC) levels.
 */

export const DIFFICULTY_LEVELS = [
  { id: 'easy', label: 'Easy', labelHi: 'आसान (Foundation)', color: '#10b981', xpMult: 1, badge: '🌱 Foundation' },
  { id: 'medium', label: 'Medium', labelHi: 'मध्यम (BPSC/SSC)', color: '#f59e0b', xpMult: 1.5, badge: '🎯 Exam Level' },
  { id: 'hard', label: 'Hard', labelHi: 'कठिन (Officer)', color: '#e11d48', xpMult: 2, badge: '🔥 Officer Pro' },
];

export const CORRECT_GREETINGS = [
  { en: 'Brilliant, Officer! 🎯 Spot on!', hi: 'शाबाश अधिकारी! 🎯 बिल्कुल सटीक जवाब!' },
  { en: 'Nailed it! 🚀 Keep that momentum!', hi: 'कमाल कर दिया! 🚀 यही रफ़्तार बनाए रखें!' },
  { en: 'Superb Accuracy! 🏅 Future Topper!', hi: 'लाजवाब सटीकता! 🏅 टॉपर वाली तैयारी!' },
  { en: 'Razor Sharp! ⚡ You know your facts!', hi: 'गज़ब का दिमाग़! ⚡ तथ्य बिल्कुल पक्के हैं!' },
  { en: 'Bullseye! 🌟 BPSC/SSC Ready!', hi: 'सटीक निशाना! 🌟 परीक्षा के लिए तैयार!' },
  { en: 'Outstanding! 🔥 Unstoppable Energy!', hi: 'अद्भुत प्रदर्शन! 🔥 कोई रोक नहीं सकता!' },
  { en: 'Smart Move! 🏆 +XP Earned!', hi: 'बेहतरीन! 🏆 शानदार अंक मिले!' },
];

export const STREAK_GREETINGS = [
  { min: 3, en: '🔥 On Fire! 3+ Streak — Combo Active!', hi: '🔥 शानदार हैट्रिक! लगातार 3+ सही जवाब!' },
  { min: 5, en: '⚡ Lightning Streak! 5+ in a Row!', hi: '⚡ बिजली जैसी रफ़्तार! लगातार 5+ सही!' },
  { min: 8, en: '👑 Grandmaster Mode! 8+ Unstoppable!', hi: '👑 ग्रैंडमास्टर मोड! लगातार 8+ सही जवाब!' },
];

export const WRONG_GREETINGS = [
  { en: 'Nice try! 💪 Review the concept & bounce back!', hi: 'कोई बात नहीं! 💪 व्याख्या पढ़ें और आगे बढ़ें!' },
  { en: 'Close call! 📖 Mistakes build strong memory.', hi: 'क़रीबी चूक! 📖 गलती से ही पक्की तैयारी होती है।' },
  { en: 'Keep going, Aspirant! 🌱 Every miss teaches a point.', hi: 'हिम्मत न हारें! 🌱 हर सवाल नया ज्ञान देता है।' },
  { en: 'Tricky one! 🧠 Now you will never forget this.', hi: 'मुश्किल सवाल था! 🧠 अब यह हमेशा याद रहेगा।' },
];

export const SKIP_GREETINGS = [
  { en: 'Smart Skip! 🛡️ 0 Marks Deducted — True Officer Strategy!', hi: 'समझदारी भरा Skip! 🛡️ कोई अंक नहीं कटा — सही रणनीति!' },
  { en: 'Saved negative marks! 🧠 Wise decision.', hi: 'निगेटिव मार्किंग से बचे! 🧠 बढ़िया निर्णय।' },
];

export function getAnswerGreeting({ type = 'correct', streak = 0, fast = false, lang = 'en', seed = 0 }) {
  const isHi = lang === 'hi';
  if (type === 'skip') {
    const item = SKIP_GREETINGS[Math.abs(seed) % SKIP_GREETINGS.length];
    return isHi ? item.hi : item.en;
  }
  if (type === 'wrong') {
    const item = WRONG_GREETINGS[Math.abs(seed) % WRONG_GREETINGS.length];
    return isHi ? item.hi : item.en;
  }
  const streakHit = [...STREAK_GREETINGS].reverse().find((s) => streak >= s.min);
  if (streakHit) {
    return isHi ? streakHit.hi : streakHit.en;
  }
  if (fast) {
    return isHi ? '⚡ बिजली जैसी तेज़ी! सबसे तेज़ सही जवाब!' : '⚡ Lightning Fast! Speed Bonus Unlocked!';
  }
  const item = CORRECT_GREETINGS[Math.abs(seed) % CORRECT_GREETINGS.length];
  return isHi ? item.hi : item.en;
}

/**
 * Classifies any MCQ into easy / medium / hard heuristically if no explicit difficulty exists.
 */
export function inferQuestionDifficulty(q) {
  if (q?.difficulty && ['easy', 'medium', 'hard'].includes(String(q.difficulty).toLowerCase())) {
    return String(q.difficulty).toLowerCase();
  }
  const text = `${q?.question || ''} ${q?.options?.A || ''} ${q?.options?.B || ''}`;
  if (/कथन|statement|assertion|निम्नलिखित में से कौन-से सही|chronolog|सुमेलित|match the|उपरोक्त में से/i.test(text) || text.length > 175) {
    return 'hard';
  }
  if (text.length > 95 || /\d{4}|अनुच्छेद|संशोधन|article|amendment|समिति|committee/i.test(text)) {
    return 'medium';
  }
  return 'easy';
}

export const MATCH_PAIR_DECKS = [
  {
    id: 'bihar-heritage',
    title: 'Bihar Districts & Specialties',
    titleHi: 'बिहार के जिले एवं विशेषताएँ',
    difficulty: 'easy',
    pairs: [
      { id: 'p1', leftEn: 'Nalanda', leftHi: 'नालंदा', rightEn: 'Ancient Mahavihara University', rightHi: 'प्राचीन महाविहार विश्वविद्यालय' },
      { id: 'p2', leftEn: 'Gaya', leftHi: 'गया', rightEn: 'Bodh Gaya · Enlightenment of Buddha', rightHi: 'बोधगया · बुद्ध को ज्ञान प्राप्ति' },
      { id: 'p3', leftEn: 'Bhagalpur', leftHi: 'भागलपुर', rightEn: 'Silk City & Vikramshila', rightHi: 'सिल्क सिटी एवं विक्रमशिला' },
      { id: 'p4', leftEn: 'Vaishali', leftHi: 'वैशाली', rightEn: 'World’s First Republic (Lichchhavi)', rightHi: 'विश्व का प्रथम गणतंत्र (लिच्छवी)' },
      { id: 'p5', leftEn: 'Madhubani', leftHi: 'मधुबनी', rightEn: 'Mithila GI-Tagged Folk Painting', rightHi: 'मिथिला GI-टैग लोक चित्रकला' },
      { id: 'p6', leftEn: 'Muzaffarpur', leftHi: 'मुजफ्फरपुर', rightEn: 'Shahi Litchi (GI Tag)', rightHi: 'शाही लीची (GI टैग)' },
    ],
  },
  {
    id: 'polity-articles',
    title: 'Constitutional Articles & Provisions',
    titleHi: 'संविधान के प्रमुख अनुच्छेद',
    difficulty: 'medium',
    pairs: [
      { id: 'a1', leftEn: 'Article 17', leftHi: 'अनुच्छेद 17', rightEn: 'Abolition of Untouchability', rightHi: 'अस्पृश्यता का अंत' },
      { id: 'a2', leftEn: 'Article 32', leftHi: 'अनुच्छेद 32', rightEn: 'Right to Constitutional Remedies', rightHi: 'संवैधानिक उपचारों का अधिकार' },
      { id: 'a3', leftEn: 'Article 40', leftHi: 'अनुच्छेद 40', rightEn: 'Organisation of Village Panchayats', rightHi: 'ग्राम पंचायतों का गठन' },
      { id: 'a4', leftEn: 'Article 110', leftHi: 'अनुच्छेद 110', rightEn: 'Definition of Money Bill', rightHi: 'धन विधेयक की परिभाषा' },
      { id: 'a5', leftEn: 'Article 280', leftHi: 'अनुच्छेद 280', rightEn: 'Finance Commission', rightHi: 'वित्त आयोग' },
      { id: 'a6', leftEn: 'Article 324', leftHi: 'अनुच्छेद 324', rightEn: 'Election Commission of India', rightHi: 'भारत का निर्वाचन आयोग' },
    ],
  },
  {
    id: 'science-vitamins',
    title: 'Vitamins & Deficiency Diseases',
    titleHi: 'विटामिन एवं कमी से होने वाले रोग',
    difficulty: 'easy',
    pairs: [
      { id: 'v1', leftEn: 'Vitamin A (Retinol)', leftHi: 'विटामिन A (रेटिनॉल)', rightEn: 'Night Blindness', rightHi: 'रतौंधी' },
      { id: 'v2', leftEn: 'Vitamin B1 (Thiamine)', leftHi: 'विटामिन B1 (थायमिन)', rightEn: 'Beri-Beri', rightHi: 'बेरी-बेरी' },
      { id: 'v3', leftEn: 'Vitamin C (Ascorbic Acid)', leftHi: 'विटामिन C (एस्कॉर्बिक अम्ल)', rightEn: 'Scurvy', rightHi: 'स्कर्वी' },
      { id: 'v4', leftEn: 'Vitamin D (Calciferol)', leftHi: 'विटामिन D (कैल्सीफेरॉल)', rightEn: 'Rickets', rightHi: 'रिकेट्स (सूखा रोग)' },
      { id: 'v5', leftEn: 'Vitamin K (Phylloquinone)', leftHi: 'विटामिन K (फिलोक्विनोन)', rightEn: 'Delayed Blood Clotting', rightHi: 'रक्त का थक्का न जमना' },
      { id: 'v6', leftEn: 'Iodine Deficiency', leftHi: 'आयोडीन की कमी', rightEn: 'Goitre', rightHi: 'घेंघा रोग' },
    ],
  },
  {
    id: 'history-battles',
    title: 'Landmark Battles of Indian History',
    titleHi: 'भारतीय इतिहास के प्रमुख युद्ध',
    difficulty: 'hard',
    pairs: [
      { id: 'b1', leftEn: 'Battle of Plassey', leftHi: 'प्लासी का युद्ध', rightEn: '1757 · Siraj-ud-Daulah vs Clive', rightHi: '1757 · सिराजुद्दौला बनाम क्लाइव' },
      { id: 'b2', leftEn: 'Battle of Buxar', leftHi: 'बक्सर का युद्ध', rightEn: '1764 · Hector Munro Victory', rightHi: '1764 · हेक्टर मुनरो की विजय' },
      { id: 'b3', leftEn: 'Battle of Chausa', leftHi: 'चौसा का युद्ध', rightEn: '1539 · Sher Shah vs Humayun', rightHi: '1539 · शेरशाह बनाम हुमायूँ' },
      { id: 'b4', leftEn: 'Third Battle of Panipat', leftHi: 'पानीपत का तृतीय युद्ध', rightEn: '1761 · Abdali vs Marathas', rightHi: '1761 · अब्दाली बनाम मराठा' },
      { id: 'b5', leftEn: 'Battle of Wandiwash', leftHi: 'वांडीवाश का युद्ध', rightEn: '1760 · British vs French', rightHi: '1760 · अंग्रेज बनाम फ्रांसीसी' },
      { id: 'b6', leftEn: 'Battle of Haldighati', leftHi: 'हल्दीघाटी का युद्ध', rightEn: '1576 · Maharana Pratap vs Akbar', rightHi: '1576 · महाराणा प्रताप बनाम अकबर' },
    ],
  },
];

export const TRUE_FALSE_BANK = [
  {
    id: 'tf1', difficulty: 'easy',
    en: 'The Kosi River is famously known as the "Sorrow of Bihar".',
    hi: 'कोसी नदी को प्रसिद्ध रूप से "बिहार का शोक" कहा जाता है।',
    answer: true,
    expEn: 'Kosi frequently changes its course causing severe floods in North Bihar.',
    expHi: 'कोसी नदी बार-बार मार्ग बदलने के कारण उत्तरी बिहार में बाढ़ लाती है।',
  },
  {
    id: 'tf2', difficulty: 'easy',
    en: 'The Indian Constitution was adopted on 26 January 1950.',
    hi: 'भारतीय संविधान को 26 जनवरी 1950 को अंगीकृत (Adopt) किया गया था।',
    answer: false,
    expEn: 'It was ADOPTED on 26 November 1949 and came into FORCE on 26 January 1950.',
    expHi: 'संविधान 26 नवंबर 1949 को अंगीकृत हुआ था और 26 जनवरी 1950 को लागू हुआ।',
  },
  {
    id: 'tf3', difficulty: 'easy',
    en: 'Dr. Rajendra Prasad, India’s first President, was born in Siwan district of Bihar.',
    hi: 'भारत के प्रथम राष्ट्रपति डॉ. राजेंद्र प्रसाद का जन्म बिहार के सीवान जिले में हुआ था।',
    answer: true,
    expEn: 'He was born at Ziradei in Siwan district, Bihar on 3 December 1884.',
    expHi: 'उनका जन्म 3 दिसंबर 1884 को बिहार के सीवान जिले के जीरादेई में हुआ था।',
  },
  {
    id: 'tf4', difficulty: 'medium',
    en: 'A Money Bill can be introduced in either the Lok Sabha or the Rajya Sabha.',
    hi: 'धन विधेयक (Money Bill) को लोकसभा या राज्यसभा किसी भी सदन में पेश किया जा सकता है।',
    answer: false,
    expEn: 'Under Article 109, a Money Bill can ONLY be introduced in the Lok Sabha with the President’s prior recommendation.',
    expHi: 'अनुच्छेद 109 के अनुसार धन विधेयक केवल लोकसभा में राष्ट्रपति की पूर्व अनुमति से पेश किया जा सकता है।',
  },
  {
    id: 'tf5', difficulty: 'medium',
    en: 'The Champaran Satyagraha of 1917 was Mahatma Gandhi’s first Satyagraha in India.',
    hi: '1917 का चंपारण सत्याग्रह भारत में महात्मा गांधी का पहला सत्याग्रह था।',
    answer: true,
    expEn: 'Raj Kumar Shukla invited Gandhi to Champaran (Bihar) to fight the Tinkathia indigo system.',
    expHi: 'राजकुमार शुक्ल के निमंत्रण पर गांधीजी तिनकठिया प्रणाली के विरुद्ध चंपारण आए थे।',
  },
  {
    id: 'tf6', difficulty: 'medium',
    en: 'The 73rd Constitutional Amendment Act gave constitutional status to Urban Municipalities.',
    hi: '73वें संविधान संशोधन अधिनियम ने शहरी नगरपालिकाओं को संवैधानिक दर्जा दिया।',
    answer: false,
    expEn: 'The 73rd Amendment deals with Panchayati Raj (Rural); the 74th Amendment deals with Urban Municipalities.',
    expHi: '73वाँ संशोधन पंचायती राज से और 74वाँ संशोधन शहरी नगरपालिकाओं से संबंधित है।',
  },
  {
    id: 'tf7', difficulty: 'medium',
    en: 'Valmiki National Park is the only National Park located in Bihar.',
    hi: 'वाल्मीकि राष्ट्रीय उद्यान बिहार में स्थित एकमात्र राष्ट्रीय उद्यान है।',
    answer: true,
    expEn: 'Located in West Champaran district along the India–Nepal border, it is also a Tiger Reserve.',
    expHi: 'यह पश्चिमी चंपारण जिले में स्थित है और बिहार का एकमात्र राष्ट्रीय उद्यान व टाइगर रिज़र्व है।',
  },
  {
    id: 'tf8', difficulty: 'hard',
    en: 'The Comptroller and Auditor General (CAG) of India is eligible for further government office after retirement.',
    hi: 'भारत के नियंत्रक एवं महालेखा परीक्षक (CAG) सेवानिवृत्ति के बाद किसी अन्य सरकारी पद के लिए पात्र होते हैं।',
    answer: false,
    expEn: 'Under Article 148(4), the CAG is NOT eligible for further office under the Government of India or any State.',
    expHi: 'अनुच्छेद 148(4) के तहत CAG सेवानिवृत्ति के बाद केंद्र या राज्य सरकार के किसी पद के पात्र नहीं होते।',
  },
  {
    id: 'tf9', difficulty: 'hard',
    en: 'The Third Buddhist Council was held at Pataliputra under the patronage of Emperor Ashoka.',
    hi: 'तृतीय बौद्ध संगीति सम्राट अशोक के संरक्षण में पाटलिपुत्र में आयोजित हुई थी।',
    answer: true,
    expEn: 'It was presided over by Moggaliputta Tissa around 250 BCE in Pataliputra.',
    expHi: 'इसकी अध्यक्षता मोग्गलिपुत्त तिस्स ने लगभग 250 ईसा पूर्व पाटलिपुत्र में की थी।',
  },
  {
    id: 'tf10', difficulty: 'hard',
    en: 'Repo Rate is the rate at which commercial banks lend money to the Reserve Bank of India.',
    hi: 'रेपो दर (Repo Rate) वह दर है जिस पर वाणिज्यिक बैंक भारतीय रिज़र्व बैंक को ऋण देते हैं।',
    answer: false,
    expEn: 'Repo Rate is the rate at which RBI lends short-term funds to commercial banks; Reverse Repo is the opposite.',
    expHi: 'रेपो दर पर RBI बैंकों को अल्पकालिक ऋण देता है; बैंकों द्वारा RBI के पास जमा पर रिवर्स रेपो मिलता है।',
  },
  {
    id: 'tf11', difficulty: 'easy',
    en: 'Mitochondria is known as the "Powerhouse of the Cell".',
    hi: 'माइटोकॉन्ड्रिया को "कोशिका का पावरहाउस" कहा जाता है।',
    answer: true,
    expEn: 'Mitochondria generate most of the cell’s ATP energy through cellular respiration.',
    expHi: 'माइटोकॉन्ड्रिया कोशिकीय श्वसन द्वारा ATP ऊर्जा उत्पन्न करता है।',
  },
  {
    id: 'tf12', difficulty: 'hard',
    en: 'The Joint Sitting of Parliament under Article 108 is presided over by the Vice President of India.',
    hi: 'अनुच्छेद 108 के अंतर्गत संसद की संयुक्त बैठक की अध्यक्षता भारत के उपराष्ट्रपति करते हैं।',
    answer: false,
    expEn: 'It is presided over by the Speaker of the Lok Sabha (never the Chairman of Rajya Sabha / Vice President).',
    expHi: 'संयुक्त बैठक की अध्यक्षता लोकसभा अध्यक्ष करते हैं, उपराष्ट्रपति नहीं।',
  },
];

export const ASSERTION_REASON_BANK = [
  {
    id: 'ar1', difficulty: 'hard',
    assertionEn: 'The Preamble is considered a part of the Basic Structure of the Indian Constitution.',
    reasonEn: 'In the Kesavananda Bharati case (1973), the Supreme Court held that the Preamble is an integral part of the Constitution.',
    assertionHi: 'प्रस्तावना को भारतीय संविधान की मूल संरचना (Basic Structure) का हिस्सा माना जाता है।',
    reasonHi: 'केशवानंद भारती मामले (1973) में सर्वोच्च न्यायालय ने कहा कि प्रस्तावना संविधान का अभिन्न अंग है।',
    correct: 'A', // A: Both true & R explains A | B: Both true, R doesn't explain A | C: A true, R false | D: A false, R true
    expEn: 'Both A and R are true, and the 1973 Kesavananda Bharati judgment directly established this principle.',
    expHi: 'A और R दोनों सत्य हैं तथा 1973 का केशवानंद भारती निर्णय ही इसका आधार है।',
  },
  {
    id: 'ar2', difficulty: 'medium',
    assertionEn: 'North Bihar plains experience recurrent floods almost every monsoon season.',
    reasonEn: 'Himalayan rivers like Kosi, Gandak, and Bagmati carry heavy silt and descend abruptly onto the flat Bihar plains.',
    assertionHi: 'उत्तरी बिहार के मैदानों में लगभग हर मानसून में बाढ़ आती है।',
    reasonHi: 'कोसी, गंडक और बागमती जैसी हिमालयी नदियाँ भारी गाद लेकर अचानक समतल मैदान में प्रवेश करती हैं।',
    correct: 'A',
    expEn: 'Heavy siltation raises riverbeds and causes braided channels to overflow and shift course.',
    expHi: 'अत्यधिक गाद के जमाव से नदियों का तल ऊपर उठ जाता है और वे तटबंध तोड़कर बाढ़ लाती हैं।',
  },
  {
    id: 'ar3', difficulty: 'hard',
    assertionEn: 'The President of India can promulgate an Ordinance when either House of Parliament is not in session.',
    reasonEn: 'An Ordinance promulgated under Article 123 remains permanently in force without needing parliamentary approval.',
    assertionHi: 'संसद के किसी एक सदन के सत्र में न होने पर भी भारत के राष्ट्रपति अध्यादेश जारी कर सकते हैं।',
    reasonHi: 'अनुच्छेद 123 के तहत जारी अध्यादेश बिना संसद की स्वीकृति के स्थायी रूप से लागू रहता है।',
    correct: 'C',
    expEn: 'A is true, but R is false: an Ordinance must be approved by Parliament within 6 weeks of reassembly.',
    expHi: 'A सत्य है किंतु R असत्य है — अध्यादेश को संसद के पुनः सत्र शुरू होने के 6 सप्ताह के भीतर पारित होना आवश्यक है।',
  },
  {
    id: 'ar4', difficulty: 'medium',
    assertionEn: 'Kunwar Singh of Jagdishpur played a heroic leadership role in the Revolt of 1857 in Bihar.',
    reasonEn: 'He was 80 years old and led guerrilla resistance against British forces across Arrah, Azamgarh, and Ballia.',
    assertionHi: 'जगदीशपुर के कुँवर सिंह ने बिहार में 1857 की क्रांति का वीरतापूर्ण नेतृत्व किया।',
    reasonHi: 'वे 80 वर्ष की आयु में आरा, आज़मगढ़ और बलिया में अंग्रेजों के विरुद्ध छापामार युद्ध लड़ते रहे।',
    correct: 'A',
    expEn: 'Veer Kunwar Singh is celebrated as the foremost hero of the 1857 uprising in Bihar.',
    expHi: 'वीर कुँवर सिंह बिहार में 1857 की क्रांति के सबसे प्रमुख महानायक थे।',
  },
  {
    id: 'ar5', difficulty: 'hard',
    assertionEn: 'Sound travels faster in steel than in air.',
    reasonEn: 'Sound waves are electromagnetic waves that travel fastest in vacuum.',
    assertionHi: 'ध्वनि की चाल वायु की अपेक्षा इस्पात (Steel) में अधिक होती है।',
    reasonHi: 'ध्वनि तरंगें विद्युत-चुंबकीय तरंगें हैं जो निर्वात में सबसे तेज़ चलती हैं।',
    correct: 'C',
    expEn: 'A is true (high elasticity of steel), but R is false: sound is a mechanical wave and cannot travel in vacuum.',
    expHi: 'A सत्य है किंतु R असत्य है — ध्वनि एक यांत्रिक तरंग है जो निर्वात में नहीं चल सकती।',
  },
];

export const CHRONOLOGY_SETS = [
  {
    id: 'ch-freedom',
    title: 'Indian Freedom Movement Milestones',
    titleHi: 'भारतीय स्वतंत्रता संग्राम का कालक्रम',
    difficulty: 'medium',
    events: [
      { id: 'e1', year: 1917, en: 'Champaran Satyagraha (Bihar)', hi: 'चंपारण सत्याग्रह (बिहार)' },
      { id: 'e2', year: 1920, en: 'Non-Cooperation Movement', hi: 'असहयोग आंदोलन' },
      { id: 'e3', year: 1930, en: 'Dandi March & Civil Disobedience', hi: 'दांडी मार्च एवं सविनय अवज्ञा आंदोलन' },
      { id: 'e4', year: 1942, en: 'Quit India Movement', hi: 'भारत छोड़ो आंदोलन' },
    ],
  },
  {
    id: 'ch-constitution',
    title: 'Making of the Indian Constitution',
    titleHi: 'भारतीय संविधान निर्माण का कालक्रम',
    difficulty: 'easy',
    events: [
      { id: 'c1', year: 1946, en: 'First Sitting of Constituent Assembly (Dec 9)', hi: 'संविधान सभा की प्रथम बैठक (9 दिसंबर)' },
      { id: 'c2', year: 1947, en: 'Formation of Drafting Committee (Aug 29)', hi: 'प्रारूप समिति का गठन (29 अगस्त)' },
      { id: 'c3', year: 1949, en: 'Adoption of Constitution (Nov 26)', hi: 'संविधान का अंगीकरण (26 नवंबर)' },
      { id: 'c4', year: 1950, en: 'Constitution Enforced · Republic Day (Jan 26)', hi: 'संविधान लागू · गणतंत्र दिवस (26 जनवरी)' },
    ],
  },
  {
    id: 'ch-bihar-history',
    title: 'Ancient & Medieval Bihar Timeline',
    titleHi: 'प्राचीन एवं मध्यकालीन बिहार का कालक्रम',
    difficulty: 'hard',
    events: [
      { id: 'bh1', year: -483, displayYear: '483 BCE', en: 'First Buddhist Council at Rajgir', hi: 'राजगीर में प्रथम बौद्ध संगीति' },
      { id: 'bh2', year: -250, displayYear: '250 BCE', en: 'Third Buddhist Council at Pataliputra', hi: 'पाटलिपुत्र में तृतीय बौद्ध संगीति' },
      { id: 'bh3', year: 1539, displayYear: '1539 CE', en: 'Battle of Chausa (Sher Shah Suri)', hi: 'चौसा का युद्ध (शेरशाह सूरी)' },
      { id: 'bh4', year: 1764, displayYear: '1764 CE', en: 'Battle of Buxar', hi: 'बक्सर का युद्ध' },
    ],
  },
  {
    id: 'ch-amendments',
    title: 'Key Constitutional Amendments',
    titleHi: 'प्रमुख संविधान संशोधन कालक्रम',
    difficulty: 'hard',
    events: [
      { id: 'am1', year: 1976, en: '42nd Amendment (Mini Constitution)', hi: '42वाँ संशोधन (लघु संविधान)' },
      { id: 'am2', year: 1978, en: '44th Amendment (Right to Property moved)', hi: '44वाँ संशोधन (संपत्ति का अधिकार)' },
      { id: 'am3', year: 1992, en: '73rd Amendment (Panchayati Raj)', hi: '73वाँ संशोधन (पंचायती राज)' },
      { id: 'am4', year: 2016, en: '101st Amendment (GST Introduced)', hi: '101वाँ संशोधन (GST लागू)' },
    ],
  },
];
