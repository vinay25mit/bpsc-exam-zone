/**
 * Topic-wise 150-level progression engine for ALL 9 AdhikariPrep interactive games.
 * Supports 8 exam topics × 150 levels per topic per game (10,800+ structured levels!).
 */

export const LEVELS_PER_TOPIC = 150;

export const GAME_TOPICS = [
  { id: 'all', label: 'All Topics', labelHi: 'सभी विषय', emoji: '🎯', accent: '#0e7c3a', sectionIds: [] },
  { id: 'bihar', label: 'Bihar Special', labelHi: 'बिहार स्पेशल', emoji: '🏛️', accent: '#d97706', sectionIds: ['bihar', 'bihar-special'] },
  { id: 'history', label: 'History', labelHi: 'इतिहास', emoji: '⚔️', accent: '#b45309', sectionIds: ['history'] },
  { id: 'polity', label: 'Indian Polity', labelHi: 'राजव्यवस्था', emoji: '⚖️', accent: '#1d4ed8', sectionIds: ['polity'] },
  { id: 'geography', label: 'Geography', labelHi: 'भूगोल', emoji: '🌍', accent: '#047857', sectionIds: ['geography'] },
  { id: 'science', label: 'General Science', labelHi: 'सामान्य विज्ञान', emoji: '🔬', accent: '#7c3aed', sectionIds: ['science', 'biology', 'physics', 'chemistry'] },
  { id: 'economy', label: 'Economy', labelHi: 'अर्थव्यवस्था', emoji: '📈', accent: '#0369a1', sectionIds: ['economy', 'economics'] },
  { id: 'current', label: 'Current & GK', labelHi: 'करंट अफेयर्स & GK', emoji: '📰', accent: '#be123c', sectionIds: ['current-affairs', 'static-gk', 'art-culture'] },
];

export const LEVEL_TIERS = [
  { id: 0, start: 1, end: 30, label: 'Lv 1–30', badge: '🌱 Foundation', difficulty: 'easy', color: '#0e7c3a' },
  { id: 1, start: 31, end: 60, label: 'Lv 31–60', badge: '📘 Explorer', difficulty: 'easy', color: '#059669' },
  { id: 2, start: 61, end: 90, label: 'Lv 61–90', badge: '🎯 Challenger', difficulty: 'medium', color: '#d97706' },
  { id: 3, start: 91, end: 120, label: 'Lv 91–120', badge: '⚡ Specialist', difficulty: 'medium', color: '#ea580c' },
  { id: 4, start: 121, end: 150, label: 'Lv 121–150', badge: '👑 Officer Boss', difficulty: 'hard', color: '#be123c' },
];

export const GAME_LEVEL_COUNTS = {
  crossword: LEVELS_PER_TOPIC,
  'word-builder': LEVELS_PER_TOPIC,
  'memory-flip': LEVELS_PER_TOPIC,
  'rapid-fire': LEVELS_PER_TOPIC,
  'survival-mode': LEVELS_PER_TOPIC,
  'match-pairs': LEVELS_PER_TOPIC,
  'true-false': LEVELS_PER_TOPIC,
  'assertion-reason': LEVELS_PER_TOPIC,
  'chronology-game': LEVELS_PER_TOPIC,
};

export function getLevelDifficulty(levelNum, totalLevels = LEVELS_PER_TOPIC) {
  const ratio = levelNum / Math.max(1, totalLevels);
  if (ratio <= 0.34) return 'easy';
  if (ratio <= 0.68) return 'medium';
  return 'hard';
}

export function getProgressGameKey(gameId, topicId = 'all') {
  return topicId && topicId !== 'all' ? `${gameId}:${topicId}` : gameId;
}

/**
 * Rich topic-tagged visual GK word bank across all 7 exam topics (84+ high-yield exam terms).
 */
export const VISUAL_GK_WORDS = [
  // BIHAR SPECIAL
  { word: 'PATNA', topic: 'bihar', emoji: '🏛️', subject: 'Bihar Special', clueEn: 'Capital city of Bihar situated on the southern bank of Ganga', clueHi: 'गंगा के दक्षिणी तट पर स्थित बिहार की राजधानी' },
  { word: 'GAYA', topic: 'bihar', emoji: '☸️', subject: 'Bihar Special', clueEn: 'Sacred city where Buddha attained enlightenment (Bodh ___)', clueHi: 'पवित्र शहर जहाँ बुद्ध को ज्ञान प्राप्त हुआ' },
  { word: 'VAISHALI', topic: 'bihar', emoji: '🗳️', subject: 'Bihar Special', clueEn: 'Ancient seat of the world’s first republic (Lichchhavi)', clueHi: 'विश्व के प्रथम गणतंत्र (लिच्छवी) की भूमि' },
  { word: 'VALMIKI', topic: 'bihar', emoji: '🐅', subject: 'Bihar Special', clueEn: 'Only National Park and Tiger Reserve in Bihar', clueHi: 'बिहार का एकमात्र राष्ट्रीय उद्यान व टाइगर रिज़र्व' },
  { word: 'LITCHI', topic: 'bihar', emoji: '🍒', subject: 'Bihar Special', clueEn: 'Muzaffarpur’s famous GI-tagged Shahi fruit', clueHi: 'मुजफ्फरपुर का प्रसिद्ध GI-टैग शाही फल' },
  { word: 'MITHILA', topic: 'bihar', emoji: '🎨', subject: 'Bihar Special', clueEn: 'Region famous for Madhubani painting & GI-tagged Makhana', clueHi: 'मधुबनी चित्रकला और मखाना के लिए प्रसिद्ध क्षेत्र' },
  { word: 'SASARAM', topic: 'bihar', emoji: '🕌', subject: 'Bihar Special', clueEn: 'Bihar town housing the octagonal tomb of Sher Shah Suri', clueHi: 'शेरशाह सूरी का अष्टकोणीय मकबरा स्थित शहर' },
  { word: 'SIWAN', topic: 'bihar', emoji: '🇮🇳', subject: 'Bihar Special', clueEn: 'Birthplace district of India’s first President Dr. Rajendra Prasad', clueHi: 'प्रथम राष्ट्रपति डॉ. राजेंद्र प्रसाद का जन्म जिला' },
  { word: 'KUNWAR', topic: 'bihar', emoji: '🗡️', subject: 'Bihar Special', clueEn: '80-year-old hero of the 1857 Revolt from Jagdishpur (___ Singh)', clueHi: 'जगदीशपुर से 1857 की क्रांति के 80 वर्षीय महानायक' },
  { word: 'MAKHANA', topic: 'bihar', emoji: '🪷', subject: 'Bihar Special', clueEn: 'GI-tagged fox nut superfood predominantly grown in North Bihar', clueHi: 'उत्तरी बिहार का प्रसिद्ध GI-टैग सुपरफूड' },
  { word: 'BHAGALPUR', topic: 'bihar', emoji: '🧵', subject: 'Bihar Special', clueEn: 'Silk City of Bihar and home to ancient Vikramshila University', clueHi: 'बिहार की सिल्क सिटी और विक्रमशिला विश्वविद्यालय का स्थान' },
  { word: 'KAKOLAT', topic: 'bihar', emoji: '💦', subject: 'Bihar Special', clueEn: 'Famous scenic waterfall located in Nawada district of Bihar', clueHi: 'बिहार के नवादा जिले में स्थित प्रसिद्ध जलप्रपात' },

  // HISTORY
  { word: 'NALANDA', topic: 'history', emoji: '📚', subject: 'History', clueEn: 'Ancient world-famous Mahavihara university founded by Kumaragupta I', clueHi: 'कुमारगुप्त प्रथम द्वारा स्थापित प्राचीन महाविहार विश्वविद्यालय' },
  { word: 'MAGADH', topic: 'history', emoji: '👑', subject: 'History', clueEn: 'Most powerful ancient Mahajanapada of India', clueHi: 'भारत का सबसे शक्तिशाली प्राचीन महाजनपद' },
  { word: 'ASHOKA', topic: 'history', emoji: '🦁', subject: 'History', clueEn: 'Mauryan emperor who convened the 3rd Buddhist Council', clueHi: 'मौर्य सम्राट जिन्होंने तृतीय बौद्ध संगीति बुलाई' },
  { word: 'BUXAR', topic: 'history', emoji: '⚔️', subject: 'History', clueEn: '1764 battle that established British supremacy in India', clueHi: '1764 का निर्णायक युद्ध जिससे ब्रिटिश प्रभुत्व स्थापित हुआ' },
  { word: 'RAJGIR', topic: 'history', emoji: '⛰️', subject: 'History', clueEn: 'Venue of the First Buddhist Council (483 BCE)', clueHi: 'प्रथम बौद्ध संगीति (483 ईसा पूर्व) का स्थान' },
  { word: 'PLASSEY', topic: 'history', emoji: '🏰', subject: 'History', clueEn: '1757 battle won by Robert Clive against Siraj-ud-Daulah', clueHi: '1757 का युद्ध जिसमें रॉबर्ट क्लाइव ने सिराजुद्दौला को हराया' },
  { word: 'CHAUSA', topic: 'history', emoji: '🐎', subject: 'History', clueEn: '1539 battle in which Sher Shah Suri defeated Humayun', clueHi: '1539 का युद्ध जिसमें शेरशाह सूरी ने हुमायूँ को हराया' },
  { word: 'CHAMPARAN', topic: 'history', emoji: '🌿', subject: 'History', clueEn: '1917 indigo Satyagraha led by Mahatma Gandhi in Bihar', clueHi: '1917 में बिहार में गांधीजी का प्रथम नील सत्याग्रह' },
  { word: 'DANDI', topic: 'history', emoji: '🧂', subject: 'History', clueEn: '1930 Salt March destination in Gujarat', clueHi: '1930 के नमक सत्याग्रह का गंतव्य स्थान' },
  { word: 'HARAPPA', topic: 'history', emoji: '🏺', subject: 'History', clueEn: 'First excavated Indus Valley site on the Ravi river (1921)', clueHi: 'रावी नदी के तट पर 1921 में खोजा गया प्रथम हड़प्पा स्थल' },
  { word: 'LOTHAL', topic: 'history', emoji: '⚓', subject: 'History', clueEn: 'Famous ancient dockyard city of the Indus Valley Civilization', clueHi: 'सिंधु घाटी सभ्यता का प्रसिद्ध प्राचीन बंदरगाह नगर' },
  { word: 'CHANAKYA', topic: 'history', emoji: '📜', subject: 'History', clueEn: 'Author of Arthashastra and mentor of Chandragupta Maurya', clueHi: 'अर्थशास्त्र के रचयिता एवं चंद्रगुप्त मौर्य के गुरु' },

  // INDIAN POLITY
  { word: 'PARLIAMENT', topic: 'polity', emoji: '🏛️', subject: 'Indian Polity', clueEn: 'Supreme legislative body of India under Article 79', clueHi: 'अनुच्छेद 79 के अंतर्गत भारत की सर्वोच्च विधायी संस्था' },
  { word: 'PREAMBLE', topic: 'polity', emoji: '📜', subject: 'Indian Polity', clueEn: 'Introductory soul and key to the Indian Constitution', clueHi: 'भारतीय संविधान की आत्मा एवं प्रस्तावना' },
  { word: 'WRITS', topic: 'polity', emoji: '⚖️', subject: 'Indian Polity', clueEn: 'Five constitutional remedies issued under Article 32', clueHi: 'अनुच्छेद 32 के तहत जारी 5 संवैधानिक उपचार' },
  { word: 'AMBEDKAR', topic: 'polity', emoji: '📘', subject: 'Indian Polity', clueEn: 'Chairman of the Constitution Drafting Committee', clueHi: 'संविधान की प्रारूप समिति के अध्यक्ष' },
  { word: 'PANCHAYAT', topic: 'polity', emoji: '🏘️', subject: 'Indian Polity', clueEn: 'Rural local self-government under 73rd Amendment', clueHi: '73वें संशोधन के अंतर्गत ग्रामीण स्थानीय स्वशासन' },
  { word: 'SPEAKER', topic: 'polity', emoji: '🔔', subject: 'Indian Polity', clueEn: 'Presiding officer of Lok Sabha & Joint Sitting (Art. 108)', clueHi: 'लोकसभा एवं संयुक्त बैठक के पीठासीन अधिकारी' },
  { word: 'ORDINANCE', topic: 'polity', emoji: '📑', subject: 'Indian Polity', clueEn: 'Temporary law issued by the President under Article 123', clueHi: 'अनुच्छेद 123 के तहत राष्ट्रपति द्वारा जारी अस्थायी कानून' },
  { word: 'SECULAR', topic: 'polity', emoji: '🕊️', subject: 'Indian Polity', clueEn: 'Word added to the Preamble by the 42nd Amendment (1976)', clueHi: '42वें संशोधन (1976) द्वारा प्रस्तावना में जोड़ा गया शब्द' },
  { word: 'QUORUM', topic: 'polity', emoji: '👥', subject: 'Indian Polity', clueEn: 'Minimum 1/10th attendance required to hold a Parliamentary sitting', clueHi: 'संसद की बैठक हेतु आवश्यक न्यूनतम 1/10 उपस्थिति' },
  { word: 'GOVERNOR', topic: 'polity', emoji: '🏛️', subject: 'Indian Polity', clueEn: 'Constitutional head of a State appointed by the President (Art. 155)', clueHi: 'राष्ट्रपति द्वारा नियुक्त राज्य का संवैधानिक प्रमुख' },
  { word: 'FEDERAL', topic: 'polity', emoji: '🗺️', subject: 'Indian Polity', clueEn: 'Division of powers between Union and States in Schedule 7', clueHi: 'सातवीं अनुसूची में केंद्र और राज्यों के बीच शक्तियों का विभाजन' },
  { word: 'FINANCE', topic: 'polity', emoji: '💰', subject: 'Indian Polity', clueEn: 'Constitutional Commission constituted under Article 280', clueHi: 'अनुच्छेद 280 के तहत गठित संवैधानिक आयोग' },

  // GEOGRAPHY
  { word: 'KOSI', topic: 'geography', emoji: '🌊', subject: 'Geography', clueEn: 'River famously known as the Sorrow of Bihar', clueHi: 'नदी जिसे बिहार का शोक कहा जाता है' },
  { word: 'GANGA', topic: 'geography', emoji: '🏞️', subject: 'Geography', clueEn: 'Longest river of India flowing from Gangotri to Bay of Bengal', clueHi: 'गंगोत्री से बंगाल की खाड़ी तक बहने वाली भारत की सबसे लंबी नदी' },
  { word: 'SONE', topic: 'geography', emoji: '💧', subject: 'Geography', clueEn: 'Major southern tributary of Ganga originating at Amarkantak', clueHi: 'अमरकंटक से निकलने वाली गंगा की प्रमुख दक्षिणी सहायक नदी' },
  { word: 'GANDAK', topic: 'geography', emoji: '🌉', subject: 'Geography', clueEn: 'Himalayan river entering Bihar near Valmiki Nagar', clueHi: 'वाल्मीकि नगर से बिहार में प्रवेश करने वाली हिमालयी नदी' },
  { word: 'HIMALAYA', topic: 'geography', emoji: '🏔️', subject: 'Geography', clueEn: 'Young fold mountain range forming India’s northern frontier', clueHi: 'भारत की उत्तरी सीमा बनाने वाली नवीन वलित पर्वत श्रृंखला' },
  { word: 'MONSOON', topic: 'geography', emoji: '🌧️', subject: 'Geography', clueEn: 'Seasonal wind system bringing major rainfall to India', clueHi: 'भारत में प्रमुख वर्षा लाने वाली मौसमी पवन प्रणाली' },
  { word: 'DECCAN', topic: 'geography', emoji: '🪨', subject: 'Geography', clueEn: 'Volcanic basalt plateau rich in Black Cotton (Regur) soil', clueHi: 'काली कपास मिट्टी से समृद्ध ज्वालामुखीय पठार' },
  { word: 'NARMADA', topic: 'geography', emoji: '🏞️', subject: 'Geography', clueEn: 'West-flowing rift valley river emptying into the Arabian Sea', clueHi: 'भ्रंश घाटी से बहकर अरब सागर में गिरने वाली पश्चिम-वाहिनी नदी' },
  { word: 'CHILIKA', topic: 'geography', emoji: '🦩', subject: 'Geography', clueEn: 'India’s largest brackish water lagoon located in Odisha', clueHi: 'ओडिशा में स्थित भारत की सबसे बड़ी खारे पानी की लैगून झील' },
  { word: 'WULAR', topic: 'geography', emoji: '❄️', subject: 'Geography', clueEn: 'Largest freshwater lake in India located in Jammu & Kashmir', clueHi: 'जम्मू-कश्मीर में स्थित भारत की सबसे बड़ी मीठे पानी की झील' },
  { word: 'ALLUVIAL', topic: 'geography', emoji: '🌱', subject: 'Geography', clueEn: 'Most fertile river-deposited soil covering the Indo-Gangetic plain', clueHi: 'गंगा के मैदानों में पाई जाने वाली सबसे उपजाऊ जलोढ़ मिट्टी' },
  { word: 'PASSES', topic: 'geography', emoji: '🛣️', subject: 'Geography', clueEn: 'Mountain corridors like Nathu La, Zoji La & Shipki La', clueHi: 'नाथू ला, ज़ोजिला और शिपकी ला जैसे पर्वतीय दर्रे' },

  // GENERAL SCIENCE
  { word: 'ISRO', topic: 'science', emoji: '🚀', subject: 'General Science', clueEn: 'Indian space agency headquartered in Bengaluru', clueHi: 'बेंगलुरु में मुख्यालय वाली भारतीय अंतरिक्ष एजेंसी' },
  { word: 'DRDO', topic: 'science', emoji: '🛡️', subject: 'General Science', clueEn: 'India’s premier defence research agency (Pralay, Agni)', clueHi: 'भारत की प्रमुख रक्षा अनुसंधान संस्था' },
  { word: 'SCURVY', topic: 'science', emoji: '🍋', subject: 'General Science', clueEn: 'Disease caused by Vitamin C deficiency', clueHi: 'विटामिन C की कमी से होने वाला रोग' },
  { word: 'RICKETS', topic: 'science', emoji: '🦴', subject: 'General Science', clueEn: 'Bone disease caused by Vitamin D deficiency', clueHi: 'विटामिन D की कमी से होने वाला हड्डी रोग' },
  { word: 'GOITRE', topic: 'science', emoji: '🧂', subject: 'General Science', clueEn: 'Thyroid disease caused by Iodine deficiency', clueHi: 'आयोडीन की कमी से होने वाला रोग' },
  { word: 'OZONE', topic: 'science', emoji: '🌍', subject: 'General Science', clueEn: 'Stratospheric gas layer blocking harmful UV rays (O3)', clueHi: 'पराबैंगनी किरणों को रोकने वाली समतापमंडलीय गैस परत' },
  { word: 'CELL', topic: 'science', emoji: '🔬', subject: 'General Science', clueEn: 'Basic structural and functional unit of life', clueHi: 'जीवन की मूल संरचनात्मक एवं कार्यात्मक इकाई' },
  { word: 'INSULIN', topic: 'science', emoji: '💉', subject: 'General Science', clueEn: 'Hormone secreted by pancreas to regulate blood sugar', clueHi: 'अग्न्याशय से स्रावित रक्त शर्करा नियंत्रक हार्मोन' },
  { word: 'NEWTON', topic: 'science', emoji: '🍎', subject: 'General Science', clueEn: 'SI unit of Force named after a famous physicist', clueHi: 'बल (Force) का SI मात्रक' },
  { word: 'JOULE', topic: 'science', emoji: '⚡', subject: 'General Science', clueEn: 'SI unit of Work and Energy', clueHi: 'कार्य एवं ऊर्जा का SI मात्रक' },
  { word: 'PASCAL', topic: 'science', emoji: '🌡️', subject: 'General Science', clueEn: 'SI unit of Pressure', clueHi: 'दाब (Pressure) का SI मात्रक' },
  { word: 'DECIBEL', topic: 'science', emoji: '🔊', subject: 'General Science', clueEn: 'Unit used to measure sound intensity', clueHi: 'ध्वनि की तीव्रता मापने की इकाई' },

  // ECONOMY
  { word: 'REPO', topic: 'economy', emoji: '🏦', subject: 'Economy', clueEn: 'Rate at which RBI lends short-term funds to commercial banks', clueHi: 'वह दर जिस पर RBI बैंकों को अल्पकालिक ऋण देता है' },
  { word: 'NITI', topic: 'economy', emoji: '📊', subject: 'Economy', clueEn: 'Think-tank Aayog that replaced Planning Commission in 2015', clueHi: '2015 में योजना आयोग के स्थान पर बना थिंक टैंक' },
  { word: 'GST', topic: 'economy', emoji: '🧾', subject: 'Economy', clueEn: 'Indirect tax introduced by the 101st Constitutional Amendment', clueHi: '101वें संविधान संशोधन द्वारा लागू अप्रत्यक्ष कर' },
  { word: 'SEBI', topic: 'economy', emoji: '📈', subject: 'Economy', clueEn: 'Regulator of India’s stock and securities market', clueHi: 'भारत के शेयर बाजार का नियामक' },
  { word: 'NABARD', topic: 'economy', emoji: '🌾', subject: 'Economy', clueEn: 'Apex bank for agriculture and rural development (1982)', clueHi: 'कृषि एवं ग्रामीण विकास का सर्वोच्च बैंक (1982)' },
  { word: 'INFLATION', topic: 'economy', emoji: '💸', subject: 'Economy', clueEn: 'Sustained rise in general price level reducing purchasing power', clueHi: 'कीमतों में निरंतर वृद्धि जिससे क्रय शक्ति घटती है' },
  { word: 'FISCAL', topic: 'economy', emoji: '🏛️', subject: 'Economy', clueEn: 'Government taxation and spending policy (___ Deficit)', clueHi: 'सरकार की कर एवं व्यय से संबंधित राजकोषीय नीति' },
  { word: 'BUDGET', topic: 'economy', emoji: '📑', subject: 'Economy', clueEn: 'Annual Financial Statement presented under Article 112', clueHi: 'अनुच्छेद 112 के अंतर्गत वार्षिक वित्तीय विवरण' },
  { word: 'RUPEE', topic: 'economy', emoji: '₹', subject: 'Economy', clueEn: 'Official currency of India symbolized by Udaya Kumar’s ₹', clueHi: 'भारत की आधिकारिक मुद्रा' },
  { word: 'EXPORTS', topic: 'economy', emoji: '🚢', subject: 'Economy', clueEn: 'Goods and services sold by a country to foreign markets', clueHi: 'किसी देश द्वारा विदेशों को बेची जाने वाली वस्तुएँ व सेवाएँ' },
  { word: 'DIRECT', topic: 'economy', emoji: '💼', subject: 'Economy', clueEn: 'Category of taxes like Income Tax and Corporate Tax', clueHi: 'आयकर और निगम कर जैसी प्रत्यक्ष कर श्रेणी' },
  { word: 'MSME', topic: 'economy', emoji: '🏭', subject: 'Economy', clueEn: 'Micro, Small and Medium Enterprises driving Indian jobs', clueHi: 'सूक्ष्म, लघु और मध्यम उद्यम क्षेत्र' },

  // CURRENT AFFAIRS & STATIC GK
  { word: 'UNESCO', topic: 'current', emoji: '🏺', subject: 'Current & GK', clueEn: 'UN body designating World Heritage Sites like Nalanda', clueHi: 'विश्व धरोहर स्थल घोषित करने वाली संयुक्त राष्ट्र संस्था' },
  { word: 'FATF', topic: 'current', emoji: '🌐', subject: 'Current & GK', clueEn: 'Global anti-money-laundering watchdog maintaining the Grey List', clueHi: 'ग्रे और ब्लैक लिस्ट जारी करने वाली वैश्विक संस्था' },
  { word: 'BRICS', topic: 'current', emoji: '🤝', subject: 'Current & GK', clueEn: 'Major emerging economies bloc including India & Brazil', clueHi: 'भारत और ब्राज़ील सहित उभरती अर्थव्यवस्थाओं का समूह' },
  { word: 'ASEAN', topic: 'current', emoji: '🌏', subject: 'Current & GK', clueEn: 'Association of Southeast Asian Nations headquartered in Jakarta', clueHi: 'जकार्ता में मुख्यालय वाला दक्षिण-पूर्व एशियाई देशों का संगठन' },
  { word: 'NOBEL', topic: 'current', emoji: '🏅', subject: 'Current & GK', clueEn: 'Prestigious international prize awarded annually in Stockholm & Oslo', clueHi: 'स्टॉकहोम और ओस्लो में प्रतिवर्ष दिया जाने वाला प्रतिष्ठित पुरस्कार' },
  { word: 'BOOKER', topic: 'current', emoji: '📖', subject: 'Current & GK', clueEn: 'Renowned international literary award for English fiction', clueHi: 'अंग्रेजी साहित्य का प्रसिद्ध अंतरराष्ट्रीय पुरस्कार' },
  { word: 'PADMA', topic: 'current', emoji: '🎖️', subject: 'Current & GK', clueEn: 'Civilian honours (Vibhushan, Bhushan, Shri) announced on Republic Day', clueHi: 'गणतंत्र दिवस पर घोषित भारत के नागरिक सम्मान' },
  { word: 'OLYMPICS', topic: 'current', emoji: '🏅', subject: 'Current & GK', clueEn: 'World’s premier quadrennial multi-sport athletic event', clueHi: 'हर चार वर्ष में आयोजित विश्व का सबसे बड़ा खेल महाकुंभ' },
  { word: 'CHESS', topic: 'current', emoji: '♟️', subject: 'Current & GK', clueEn: 'Board game in which India crossed 100 Grandmasters', clueHi: 'बोर्ड खेल जिसमें भारत ने ग्रैंडमास्टर्स की ऐतिहासिक उपलब्धि पाई' },
  { word: 'HOCKEY', topic: 'current', emoji: '🏑', subject: 'Current & GK', clueEn: 'Sport in which India won the Asian Champions Trophy', clueHi: 'खेल जिसमें भारत ने एशियन चैंपियंस ट्रॉफी का खिताब जीता' },
  { word: 'SOLAR', topic: 'current', emoji: '☀️', subject: 'Current & GK', clueEn: 'Clean renewable energy promoted by the International ___ Alliance', clueHi: 'अंतरराष्ट्रीय सौर गठबंधन द्वारा बढ़ावा दी जाने वाली स्वच्छ ऊर्जा' },
  { word: 'DIGITAL', topic: 'current', emoji: '💻', subject: 'Current & GK', clueEn: 'Paperless e-Cabinet & UPI governance transformation in India', clueHi: 'पेपरलेस ई-कैबिनेट और UPI डिजिटल शासन पहल' },
];

export function getWordsForTopic(topicId = 'all') {
  if (!topicId || topicId === 'all') return VISUAL_GK_WORDS;
  const filtered = VISUAL_GK_WORDS.filter((w) => w.topic === topicId);
  return filtered.length >= 4 ? filtered : VISUAL_GK_WORDS;
}

/**
 * Builds a guaranteed valid 2D intersecting Visual Crossword grid for ANY topic & level (1..150).
 */
export function buildCrosswordLevel(levelNum = 1, topicId = 'all') {
  const safeLevel = Math.max(1, Math.min(LEVELS_PER_TOPIC, Number(levelNum) || 1));
  const topicWords = getWordsForTopic(topicId).filter((w) => w.word.length >= 4 && w.word.length <= 10);
  const allWords = VISUAL_GK_WORDS.filter((w) => w.word.length >= 4 && w.word.length <= 10);
  const pool = topicWords.length >= 4 ? topicWords : allWords;

  const anchorIdx = (safeLevel - 1) % pool.length;
  const anchor = pool[anchorIdx];

  const SIZE = 11;
  const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  const placed = [];

  const anchorRow = 5;
  const anchorCol = Math.max(0, Math.floor((SIZE - anchor.word.length) / 2));

  for (let i = 0; i < anchor.word.length; i += 1) {
    grid[anchorRow][anchorCol + i] = anchor.word[i];
  }
  placed.push({ num: 1, dir: 'across', row: anchorRow, col: anchorCol, ...anchor });

  const targetVerticals = safeLevel <= 50 ? 2 : 3;
  const usedCols = new Set();
  const usedWords = new Set([anchor.word]);
  // Prefer same-topic intersecting words first, then cross-topic backup so EVERY level 1..150 has real intersections
  const candidatePool = [...pool, ...allWords];

  for (let offset = 1; offset < candidatePool.length && placed.length < targetVerticals + 1; offset += 1) {
    const cand = candidatePool[(anchorIdx + offset * 3 + safeLevel * 5) % candidatePool.length];
    if (usedWords.has(cand.word)) continue;

    let bestSpot = null;
    for (let ai = 0; ai < anchor.word.length; ai += 1) {
      const col = anchorCol + ai;
      if (usedCols.has(col) || usedCols.has(col - 1) || usedCols.has(col + 1)) continue;
      const letter = anchor.word[ai];
      const ci = cand.word.indexOf(letter);
      if (ci < 0) continue;
      const startRow = anchorRow - ci;
      if (startRow < 0 || startRow + cand.word.length > SIZE) continue;

      let ok = true;
      for (let k = 0; k < cand.word.length; k += 1) {
        const existing = grid[startRow + k][col];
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
      placed.push({ num: placed.length + 1, dir: 'down', row: bestSpot.startRow, col: bestSpot.col, ...cand });
    }
  }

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

  return {
    level: safeLevel,
    topicId,
    difficulty: getLevelDifficulty(safeLevel, LEVELS_PER_TOPIC),
    rows: trimmedGrid.length,
    cols: trimmedGrid[0]?.length || 0,
    solutionGrid: trimmedGrid,
    clues: placed.map((p) => ({ ...p, row: p.row - minR, col: p.col - minC })),
  };
}

/**
 * Builds a Word-Builder / Exam Wordle level (1..150) for ANY topic.
 * Higher levels add decoy letters to increase challenge!
 */
export function buildWordleLevel(levelNum = 1, topicId = 'all') {
  const safeLevel = Math.max(1, Math.min(LEVELS_PER_TOPIC, Number(levelNum) || 1));
  const pool = getWordsForTopic(topicId);
  const item = pool[(safeLevel - 1) % pool.length];
  const difficulty = getLevelDifficulty(safeLevel, LEVELS_PER_TOPIC);
  const decoyCount = difficulty === 'easy' ? 0 : difficulty === 'medium' ? 2 : 4;
  const alphabet = 'AEIOURSTLNMPBCDGKH';
  const decoys = [];
  for (let i = 0; i < decoyCount; i += 1) {
    decoys.push(alphabet[(safeLevel * 7 + i * 5) % alphabet.length]);
  }
  return {
    level: safeLevel,
    topicId,
    difficulty,
    decoys,
    ...item,
  };
}

/**
 * Builds a Visual Memory Flip Card level (1..150) for ANY topic.
 */
export function buildMemoryFlipLevel(levelNum = 1, topicId = 'all') {
  const safeLevel = Math.max(1, Math.min(LEVELS_PER_TOPIC, Number(levelNum) || 1));
  const difficulty = getLevelDifficulty(safeLevel, LEVELS_PER_TOPIC);
  const pairCount = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 5 : 6;
  const pool = getWordsForTopic(topicId);

  const picked = [];
  const start = ((safeLevel - 1) * 3) % pool.length;
  for (let i = 0; i < pairCount; i += 1) {
    picked.push(pool[(start + i) % pool.length]);
  }

  const cards = [];
  picked.forEach((item, idx) => {
    cards.push({ uid: `L-${idx}`, pairId: item.word, side: 'term', emoji: item.emoji, textEn: item.word, textHi: item.word });
    cards.push({ uid: `R-${idx}`, pairId: item.word, side: 'clue', emoji: '💡', textEn: item.clueEn, textHi: item.clueHi });
  });

  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = (safeLevel * 7 + i * 13) % (i + 1);
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  return { level: safeLevel, topicId, difficulty, pairCount, cards };
}
