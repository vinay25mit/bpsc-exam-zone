/**
 * Multi-Exam Year-wise & Subject-wise PYQ Catalog for AdhikariPrep
 * Covers: BPSC, SSC CGL, SSC CHSL, SSC MTS, Railway NTPC, Railway Group D,
 *         UPPSC, MPPSC, RPSC/RAS, JPSC, UKPSC, Bihar Daroga (SI), BSSC.
 * Every curated PYQ ships with native Hindi + accurate English (never "Gaya" -> "gone").
 */

export const PYQ_EXAMS = [
  { id: 'all', label: 'All Exams', short: 'All', category: 'All', officialCount: null, shiftsNote: 'All exams' },
  { id: 'bpsc', label: 'BPSC Prelims', short: 'BPSC', category: 'State PCS', officialCount: 150, shiftsNote: 'Single shift · 150 Qs' },
  { id: 'ssc-cgl', label: 'SSC CGL', short: 'SSC CGL', category: 'SSC', officialCount: 100, shiftsNote: 'Multi-shift · 100 Qs/shift' },
  { id: 'ssc-chsl', label: 'SSC CHSL', short: 'SSC CHSL', category: 'SSC', officialCount: 100, shiftsNote: 'Multi-shift · 100 Qs/shift' },
  { id: 'ssc-mts', label: 'SSC MTS / GD', short: 'SSC MTS', category: 'SSC', officialCount: 90, shiftsNote: 'Multi-shift · 90 Qs/shift' },
  { id: 'rrb-ntpc', label: 'Railway NTPC', short: 'RRB NTPC', category: 'Railways', officialCount: 100, shiftsNote: 'Multi-shift · 100 Qs/shift' },
  { id: 'rrb-group-d', label: 'Railway Group D / ALP', short: 'RRB Grp D', category: 'Railways', officialCount: 100, shiftsNote: 'Multi-shift · 100 Qs/shift' },
  { id: 'uppsc', label: 'UPPSC Prelims', short: 'UPPSC', category: 'State PCS', officialCount: 150, shiftsNote: 'Single shift · 150 Qs (GS-I)' },
  { id: 'mppsc', label: 'MPPSC Prelims', short: 'MPPSC', category: 'State PCS', officialCount: 100, shiftsNote: 'Single shift · 100 Qs (GS-I)' },
  { id: 'rpsc-ras', label: 'RPSC / RAS', short: 'RAS', category: 'State PCS', officialCount: 150, shiftsNote: 'Single shift · 150 Qs' },
  { id: 'jpsc', label: 'JPSC Prelims', short: 'JPSC', category: 'State PCS', officialCount: 100, shiftsNote: '2 Papers · 100 Qs each' },
  { id: 'ukpsc', label: 'UKPSC Prelims', short: 'UKPSC', category: 'State PCS', officialCount: 150, shiftsNote: 'Single shift · 150 Qs (GS-I)' },
  { id: 'bihar-si', label: 'Bihar Daroga (SI)', short: 'Bihar SI', category: 'State Police', officialCount: 100, shiftsNote: '2 Shifts · 100 Qs/shift' },
  { id: 'bssc', label: 'BSSC Inter / CGL', short: 'BSSC', category: 'Bihar SSC', officialCount: 150, shiftsNote: 'Multi-shift · 150 Qs/shift' },
];

export const PYQ_YEARS = [
  2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017,
  2016, 2015, 2014, 2013, 2012, 2011, 2010, 2009, 2008, 2007,
];

export const PYQ_SUBJECTS = [
  { id: 'all', label: 'All Subjects', hi: 'सभी विषय' },
  { id: 'history', label: 'History', hi: 'इतिहास' },
  { id: 'polity', label: 'Indian Polity', hi: 'भारतीय राजव्यवस्था' },
  { id: 'geography', label: 'Geography', hi: 'भूगोल' },
  { id: 'science', label: 'General Science', hi: 'सामान्य विज्ञान' },
  { id: 'economy', label: 'Indian Economy', hi: 'भारतीय अर्थव्यवस्था' },
  { id: 'bihar-special', label: 'Bihar & State Special', hi: 'बिहार एवं राज्य विशेष' },
  { id: 'current-affairs', label: 'Current Affairs & GK', hi: 'समसामयिकी एवं GK' },
  { id: 'maths', label: 'Quantitative Aptitude', hi: 'गणित' },
  { id: 'reasoning', label: 'Reasoning', hi: 'तर्कशक्ति' },
  { id: 'environment', label: 'Environment & Ecology', hi: 'पर्यावरण एवं पारिस्थितिकी' },
  { id: 'hindi', label: 'General Hindi', hi: 'सामान्य हिन्दी' },
  { id: 'english-computer', label: 'English & Computer', hi: 'अंग्रेज़ी एवं कंप्यूटर' },
];

/**
 * Curated High-Yield Bilingual PYQs across SSC, Railways, BPSC & State PCS
 * Native Hindi + verified accurate English (proper nouns protected).
 */
export const CURATED_PYQ_BANK = [
  // ======================== BPSC & BIHAR SPECIAL ========================
  {
    id: 'pyq-bpsc-2024-1',
    exam: 'bpsc',
    year: 2024,
    subject: 'bihar-special',
    question: 'बिहार का कौन-सा जिला बौद्ध धर्म के प्रसिद्ध तीर्थस्थल महाबोधि मंदिर के लिए विश्व प्रसिद्ध है?',
    questionEn: 'Which district of Bihar is world-famous for the Mahabodhi Temple, a renowned Buddhist pilgrimage site?',
    options: { A: 'गया', B: 'पटना', C: 'बक्सर', D: 'आरा' },
    optionsEn: { A: 'Gaya', B: 'Patna', C: 'Buxar', D: 'Arrah' },
    correctAnswer: 'A',
    hindiExplanation: 'महाबोधि मंदिर बिहार के गया जिले के बोधगया में स्थित है, जहाँ गौतम बुद्ध को ज्ञान की प्राप्ति हुई थी। इसे 2002 में यूनेस्को विश्व धरोहर स्थल घोषित किया गया।',
    explanationEn: 'The Mahabodhi Temple is located at Bodh Gaya in Gaya district of Bihar, where Gautama Buddha attained enlightenment. It was declared a UNESCO World Heritage Site in 2002.',
  },
  {
    id: 'pyq-bpsc-2024-2',
    exam: 'bpsc',
    year: 2024,
    subject: 'geography',
    question: 'निम्नलिखित में से कौन-सी नदी अमरकंटक पठार से निकलकर पटना के निकट गंगा नदी में मिलती है?',
    questionEn: 'Which of the following rivers originates from the Amarkantak Plateau and joins the Ganga near Patna?',
    options: { A: 'कोसी', B: 'सोन', C: 'गंडक', D: 'घाघरा' },
    optionsEn: { A: 'Kosi', B: 'Son', C: 'Gandak', D: 'Ghaghara' },
    correctAnswer: 'B',
    hindiExplanation: 'सोन नदी मध्य प्रदेश के अमरकंटक पठार से निकलती है और बिहार में दानापुर (पटना) के पास गंगा नदी में मिलती है।',
    explanationEn: 'The Son River originates from the Amarkantak Plateau in Madhya Pradesh and joins the Ganga River near Danapur (Patna) in Bihar.',
  },
  {
    id: 'pyq-bpsc-2023-1',
    exam: 'bpsc',
    year: 2023,
    subject: 'history',
    question: '1922 में भारतीय राष्ट्रीय कांग्रेस का गया अधिवेशन किसकी अध्यक्षता में आयोजित किया गया था?',
    questionEn: 'Under whose presidentship was the 1922 Gaya Session of the Indian National Congress held?',
    options: { A: 'चित्तरंजन दास', B: 'डॉ. राजेंद्र प्रसाद', C: 'मोतीलाल नेहरू', D: 'मदन मोहन मालवीय' },
    optionsEn: { A: 'Chittaranjan Das', B: 'Dr. Rajendra Prasad', C: 'Motilal Nehru', D: 'Madan Mohan Malaviya' },
    correctAnswer: 'A',
    hindiExplanation: '1922 के कांग्रेस के गया अधिवेशन की अध्यक्षता देशबंधु चित्तरंजन दास ने की थी, जिसके बाद स्वराज पार्टी की स्थापना हुई।',
    explanationEn: 'The 1922 Gaya Session of the INC was presided over by Deshbandhu Chittaranjan Das, following which the Swaraj Party was formed.',
  },
  {
    id: 'pyq-bpsc-2023-2',
    exam: 'bpsc',
    year: 2023,
    subject: 'history',
    question: 'विक्रमशिला विश्वविद्यालय की स्थापना किस पाल वंश के शासक ने की थी?',
    questionEn: 'Which ruler of the Pala Dynasty founded Vikramshila University?',
    options: { A: 'गोपाल', B: 'धर्मपाल', C: 'देवपाल', D: 'महिपाल' },
    optionsEn: { A: 'Gopala', B: 'Dharmapala', C: 'Devapala', D: 'Mahipala' },
    correctAnswer: 'B',
    hindiExplanation: 'पाल वंश के शासक धर्मपाल ने 8वीं शताब्दी में भागलपुर (बिहार) में विक्रमशिला विश्वविद्यालय की स्थापना की थी।',
    explanationEn: 'Pala Dynasty ruler Dharmapala founded Vikramshila University in Bhagalpur (Bihar) in the 8th century.',
  },
  {
    id: 'pyq-bpsc-2022-1',
    exam: 'bpsc',
    year: 2022,
    subject: 'history',
    question: '1857 के विद्रोह में बिहार के जगदीशपुर (आरा) से नेतृत्व किसने किया था?',
    questionEn: 'Who led the Revolt of 1857 from Jagdishpur (Arrah) in Bihar?',
    options: { A: 'वीर कुंवर सिंह', B: 'बिरसा मुंडा', C: 'तात्या टोपे', D: 'नाना साहेब' },
    optionsEn: { A: 'Veer Kunwar Singh', B: 'Birsa Munda', C: 'Tantia Tope', D: 'Nana Saheb' },
    correctAnswer: 'A',
    hindiExplanation: 'जगदीशपुर (आरा, भोजपुर) के जमींदार वीर कुंवर सिंह ने 80 वर्ष की आयु में 1857 के विद्रोह का सफल नेतृत्व किया।',
    explanationEn: 'Veer Kunwar Singh, the zamindar of Jagdishpur (Arrah, Bhojpur), led the Revolt of 1857 in Bihar at the age of 80.',
  },
  {
    id: 'pyq-bpsc-2020-1',
    exam: 'bpsc',
    year: 2020,
    subject: 'history',
    question: '1764 का प्रसिद्ध बक्सर का युद्ध अंग्रेजों और किनकी संयुक्त सेना के बीच लड़ा गया था?',
    questionEn: 'The famous Battle of Buxar (1764) was fought between the British and the combined forces of whom?',
    options: { A: 'मीर कासिम, शुजाउद्दौला और शाह आलम द्वितीय', B: 'सिराजुद्दौला और मीर जाफर', C: 'टीपू सुल्तान और निजाम', D: 'मराठा और अहमद शाह अब्दाली' },
    optionsEn: { A: 'Mir Qasim, Shuja-ud-Daula and Shah Alam II', B: 'Siraj-ud-Daulah and Mir Jafar', C: 'Tipu Sultan and Nizam', D: 'Marathas and Ahmad Shah Abdali' },
    correctAnswer: 'A',
    hindiExplanation: '22 अक्टूबर 1764 को बक्सर के युद्ध में हेक्टर मुनरो के नेतृत्व में अंग्रेजों ने मीर कासिम, अवध के नवाब शुजाउद्दौला और मुगल सम्राट शाह आलम द्वितीय की संयुक्त सेना को पराजित किया।',
    explanationEn: 'On 22 October 1764, British forces under Hector Munro defeated the combined armies of Mir Qasim, Nawab Shuja-ud-Daula of Awadh, and Mughal Emperor Shah Alam II at Buxar.',
  },

  // ======================== SSC CGL ========================
  {
    id: 'pyq-ssccgl-2024-1',
    exam: 'ssc-cgl',
    year: 2024,
    subject: 'polity',
    question: 'भारतीय संविधान के किस अनुच्छेद के अंतर्गत भारत के नियंत्रक एवं महालेखा परीक्षक (CAG) की नियुक्ति की जाती है?',
    questionEn: 'Under which Article of the Indian Constitution is the Comptroller and Auditor General (CAG) of India appointed?',
    options: { A: 'अनुच्छेद 148', B: 'अनुच्छेद 76', C: 'अनुच्छेद 280', D: 'अनुच्छेद 324' },
    optionsEn: { A: 'Article 148', B: 'Article 76', C: 'Article 280', D: 'Article 324' },
    correctAnswer: 'A',
    hindiExplanation: 'अनुच्छेद 148 में CAG, अनुच्छेद 76 में महान्यायवादी, अनुच्छेद 280 में वित्त आयोग तथा अनुच्छेद 324 में निर्वाचन आयोग का प्रावधान है।',
    explanationEn: 'Article 148 provides for the CAG, Article 76 for the Attorney General, Article 280 for the Finance Commission, and Article 324 for the Election Commission.',
  },
  {
    id: 'pyq-ssccgl-2024-2',
    exam: 'ssc-cgl',
    year: 2024,
    subject: 'history',
    question: 'गुप्त वंश के किस शासक को "भारत का नेपोलियन" कहा जाता है?',
    questionEn: 'Which ruler of the Gupta Dynasty is called the "Napoleon of India"?',
    options: { A: 'चंद्रगुप्त प्रथम', B: 'समुद्रगुप्त', C: 'कुमारगुप्त', D: 'स्कंदगुप्त' },
    optionsEn: { A: 'Chandragupta I', B: 'Samudragupta', C: 'Kumaragupta', D: 'Skandagupta' },
    correctAnswer: 'B',
    hindiExplanation: 'इतिहासकार विंसेंट स्मिथ ने समुद्रगुप्त की सैन्य विजयों के कारण उन्हें "भारत का नेपोलियन" कहा था। प्रयाग प्रशस्ति उनके दरबारी कवि हरिषेण ने लिखी थी।',
    explanationEn: 'Historian Vincent Smith called Samudragupta the "Napoleon of India" for his military conquests. The Prayag Prashasti was composed by his court poet Harisena.',
  },
  {
    id: 'pyq-ssccgl-2023-1',
    exam: 'ssc-cgl',
    year: 2023,
    subject: 'science',
    question: 'निम्नलिखित में से किस विटामिन की कमी से स्कर्वी (Scurvy) रोग होता है?',
    questionEn: 'Deficiency of which of the following vitamins causes Scurvy?',
    options: { A: 'विटामिन A', B: 'विटामिन B12', C: 'विटामिन C', D: 'विटामिन D' },
    optionsEn: { A: 'Vitamin A', B: 'Vitamin B12', C: 'Vitamin C', D: 'Vitamin D' },
    correctAnswer: 'C',
    hindiExplanation: 'विटामिन C (एस्कॉर्बिक अम्ल) की कमी से स्कर्वी रोग होता है, जिसमें मसूड़ों से खून आता है।',
    explanationEn: 'Deficiency of Vitamin C (Ascorbic Acid) causes Scurvy, characterized by bleeding gums and poor wound healing.',
  },
  {
    id: 'pyq-ssccgl-2023-2',
    exam: 'ssc-cgl',
    year: 2023,
    subject: 'economy',
    question: 'भारत में मौद्रिक नीति (Monetary Policy) का निर्धारण कौन करता है?',
    questionEn: 'Who formulates the Monetary Policy in India?',
    options: { A: 'वित्त मंत्रालय', B: 'भारतीय रिज़र्व बैंक (RBI)', C: 'नीति आयोग', D: 'सेबी (SEBI)' },
    optionsEn: { A: 'Ministry of Finance', B: 'Reserve Bank of India (RBI)', C: 'NITI Aayog', D: 'SEBI' },
    correctAnswer: 'B',
    hindiExplanation: 'भारत में मौद्रिक नीति भारतीय रिज़र्व बैंक (RBI) की मौद्रिक नीति समिति (MPC) द्वारा तय की जाती है, जबकि राजकोषीय नीति वित्त मंत्रालय बनाता है।',
    explanationEn: 'Monetary policy in India is formulated by the Monetary Policy Committee (MPC) of the Reserve Bank of India (RBI), while fiscal policy is handled by the Ministry of Finance.',
  },
  {
    id: 'pyq-ssccgl-2022-1',
    exam: 'ssc-cgl',
    year: 2022,
    subject: 'geography',
    question: 'लोकटक झील, जो तैरते हुए केबुल लामजाओ राष्ट्रीय उद्यान के लिए प्रसिद्ध है, किस राज्य में स्थित है?',
    questionEn: 'Loktak Lake, famous for the floating Keibul Lamjao National Park, is located in which state?',
    options: { A: 'असम', B: 'मणिपुर', C: 'मेघालय', D: 'मिजोरम' },
    optionsEn: { A: 'Assam', B: 'Manipur', C: 'Meghalaya', D: 'Mizoram' },
    correctAnswer: 'B',
    hindiExplanation: 'लोकटक झील मणिपुर में स्थित पूर्वोत्तर भारत की सबसे बड़ी मीठे पानी की झील है, जहाँ विश्व का एकमात्र तैरता राष्ट्रीय उद्यान केबुल लामजाओ है।',
    explanationEn: 'Loktak Lake in Manipur is the largest freshwater lake in Northeast India and hosts Keibul Lamjao, the world’s only floating national park.',
  },
  {
    id: 'pyq-ssccgl-2021-1',
    exam: 'ssc-cgl',
    year: 2021,
    subject: 'maths',
    question: 'यदि किसी वस्तु को ₹720 में बेचने पर 20% का लाभ होता है, तो वस्तु का क्रय मूल्य (Cost Price) क्या है?',
    questionEn: 'If selling an article for ₹720 yields a 20% profit, what is its Cost Price?',
    options: { A: '₹580', B: '₹600', C: '₹620', D: '₹640' },
    optionsEn: { A: '₹580', B: '₹600', C: '₹620', D: '₹640' },
    correctAnswer: 'B',
    hindiExplanation: 'क्रय मूल्य = (720 × 100) / 120 = ₹600।',
    explanationEn: 'Cost Price = (720 × 100) / 120 = ₹600.',
  },

  // ======================== SSC CHSL & MTS ========================
  {
    id: 'pyq-sscchsl-2024-1',
    exam: 'ssc-chsl',
    year: 2024,
    subject: 'polity',
    question: '42वें संविधान संशोधन अधिनियम (1976) द्वारा प्रस्तावना में कौन-से तीन शब्द जोड़े गए?',
    questionEn: 'Which three words were added to the Preamble by the 42nd Constitutional Amendment Act (1976)?',
    options: { A: 'समाजवादी, धर्मनिरपेक्ष, अखंडता', B: 'गणराज्य, न्याय, स्वतंत्रता', C: 'संघीय, लोकतांत्रिक, समानता', D: 'न्याय, बंधुत्व, संप्रभु' },
    optionsEn: { A: 'Socialist, Secular, Integrity', B: 'Republic, Justice, Liberty', C: 'Federal, Democratic, Equality', D: 'Justice, Fraternity, Sovereign' },
    correctAnswer: 'A',
    hindiExplanation: '42वें संविधान संशोधन (1976) को "मिनी संविधान" कहा जाता है; इसने प्रस्तावना में समाजवादी, पंथनिरपेक्ष (धर्मनिरपेक्ष) और अखंडता शब्द जोड़े।',
    explanationEn: 'The 42nd Constitutional Amendment (1976), known as the Mini-Constitution, added Socialist, Secular, and Integrity to the Preamble.',
  },
  {
    id: 'pyq-sscchsl-2023-1',
    exam: 'ssc-chsl',
    year: 2023,
    subject: 'english-computer',
    question: 'कंप्यूटर में HTTP का पूर्ण रूप (Full Form) क्या है?',
    questionEn: 'What is the full form of HTTP in computing?',
    options: { A: 'Hyper Text Transfer Protocol', B: 'High Transfer Text Program', C: 'Hyper Terminal Transport Path', D: 'Host Text Transmission Protocol' },
    optionsEn: { A: 'Hyper Text Transfer Protocol', B: 'High Transfer Text Program', C: 'Hyper Terminal Transport Path', D: 'Host Text Transmission Protocol' },
    correctAnswer: 'A',
    hindiExplanation: 'HTTP का पूर्ण रूप Hyper Text Transfer Protocol है, जो वेब ब्राउज़र और सर्वर के बीच डेटा संचार का आधार है।',
    explanationEn: 'HTTP stands for Hyper Text Transfer Protocol, the foundation of data communication on the World Wide Web.',
  },
  {
    id: 'pyq-sscmts-2024-1',
    exam: 'ssc-mts',
    year: 2024,
    subject: 'history',
    question: 'हड़प्पा सभ्यता का प्रमुख बंदरगाह नगर (Dockyard) कौन-सा था?',
    questionEn: 'Which was the major dockyard/port city of the Harappan Civilization?',
    options: { A: 'लोथल', B: 'कालीबंगा', C: 'बनावली', D: 'राखीगढ़ी' },
    optionsEn: { A: 'Lothal', B: 'Kalibangan', C: 'Banawali', D: 'Rakhigarhi' },
    correctAnswer: 'A',
    hindiExplanation: 'गुजरात में भोगवा नदी के किनारे स्थित लोथल सिंधु घाटी सभ्यता का प्रसिद्ध बंदरगाह नगर था।',
    explanationEn: 'Lothal, situated on the banks of the Bhogava River in Gujarat, was the famous dockyard city of the Indus Valley Civilization.',
  },
  {
    id: 'pyq-sscmts-2023-1',
    exam: 'ssc-mts',
    year: 2023,
    subject: 'geography',
    question: 'भारत की सबसे लंबी तटीय रेखा (Coastline) वाला राज्य कौन-सा है?',
    questionEn: 'Which Indian state has the longest coastline?',
    options: { A: 'महाराष्ट्र', B: 'गुजरात', C: 'तमिलनाडु', D: 'आंध्र प्रदेश' },
    optionsEn: { A: 'Maharashtra', B: 'Gujarat', C: 'Tamil Nadu', D: 'Andhra Pradesh' },
    correctAnswer: 'B',
    hindiExplanation: 'गुजरात की तटीय रेखा लगभग 1,214.7 किमी लंबी है, जो भारत के सभी राज्यों में सर्वाधिक है।',
    explanationEn: 'Gujarat has the longest coastline among all Indian states at approximately 1,214.7 km.',
  },

  // ======================== RAILWAY NTPC & GROUP D ========================
  {
    id: 'pyq-rrbntpc-2024-1',
    exam: 'rrb-ntpc',
    year: 2024,
    subject: 'science',
    question: 'विद्युत धारा (Electric Current) का SI मात्रक क्या होता है?',
    questionEn: 'What is the SI unit of Electric Current?',
    options: { A: 'वोल्ट (Volt)', B: 'एम्पीयर (Ampere)', C: 'ओम (Ohm)', D: 'वाट (Watt)' },
    optionsEn: { A: 'Volt', B: 'Ampere', C: 'Ohm', D: 'Watt' },
    correctAnswer: 'B',
    hindiExplanation: 'विद्युत धारा का SI मात्रक एम्पीयर (A) है, जिसे अमीटर (Ammeter) से मापा जाता है।',
    explanationEn: 'The SI unit of electric current is the Ampere (A), measured using an ammeter.',
  },
  {
    id: 'pyq-rrbntpc-2022-1',
    exam: 'rrb-ntpc',
    year: 2022,
    subject: 'geography',
    question: 'भारत में पहली यात्री रेलगाड़ी 1853 में किन दो स्टेशनों के बीच चली थी?',
    questionEn: 'Between which two stations did India’s first passenger train run in 1853?',
    options: { A: 'बंबई (बोरीबंदर) से ठाणे', B: 'हावड़ा से हुगली', C: 'दिल्ली से आगरा', D: 'चेन्नई से अरक्कोणम' },
    optionsEn: { A: 'Bombay (Bori Bunder) to Thane', B: 'Howrah to Hooghly', C: 'Delhi to Agra', D: 'Chennai to Arakkonam' },
    correctAnswer: 'A',
    hindiExplanation: '16 अप्रैल 1853 को लॉर्ड डलहौजी के शासनकाल में भारत की पहली यात्री ट्रेन बोरीबंदर (मुंबई) से ठाणे (34 किमी) के बीच चली थी।',
    explanationEn: 'On 16 April 1853, during Lord Dalhousie’s tenure, India’s first passenger train ran 34 km from Bori Bunder (Bombay) to Thane.',
  },
  {
    id: 'pyq-rrbntpc-2021-1',
    exam: 'rrb-ntpc',
    year: 2021,
    subject: 'science',
    question: 'कोशिका का "पावरहाउस" (Powerhouse of the Cell) किसे कहा जाता है?',
    questionEn: 'Which organelle is known as the "Powerhouse of the Cell"?',
    options: { A: 'राइबोसोम', B: 'माइटोकॉन्ड्रिया', C: 'लाइसोसोम', D: 'गॉल्जीकाय' },
    optionsEn: { A: 'Ribosome', B: 'Mitochondria', C: 'Lysosome', D: 'Golgi Apparatus' },
    correctAnswer: 'B',
    hindiExplanation: 'माइटोकॉन्ड्रिया कोशिकीय श्वसन के माध्यम से ATP के रूप में ऊर्जा उत्पन्न करता है, इसलिए इसे कोशिका का पावरहाउस कहते हैं।',
    explanationEn: 'Mitochondria generate cellular energy in the form of ATP via aerobic respiration, earning the title "Powerhouse of the Cell".',
  },
  {
    id: 'pyq-rrbgroupd-2022-1',
    exam: 'rrb-group-d',
    year: 2022,
    subject: 'science',
    question: 'धोने के सोडे (Washing Soda) का रासायनिक सूत्र क्या है?',
    questionEn: 'What is the chemical formula of Washing Soda?',
    options: { A: 'NaHCO₃', B: 'Na₂CO₃·10H₂O', C: 'CaOCl₂', D: 'NaOH' },
    optionsEn: { A: 'NaHCO₃', B: 'Na₂CO₃·10H₂O', C: 'CaOCl₂', D: 'NaOH' },
    correctAnswer: 'B',
    hindiExplanation: 'धोने का सोडा सोडियम कार्बोनेट डेकाहाइड्रेट (Na₂CO₃·10H₂O) होता है, जबकि बेकिंग सोडा NaHCO₃ होता है।',
    explanationEn: 'Washing soda is Sodium Carbonate Decahydrate (Na₂CO₃·10H₂O), whereas Baking Soda is NaHCO₃.',
  },
  {
    id: 'pyq-rrbgroupd-2018-1',
    exam: 'rrb-group-d',
    year: 2018,
    subject: 'reasoning',
    question: 'श्रृंखला को पूरा कीजिए: 3, 7, 15, 31, 63, ?',
    questionEn: 'Complete the number series: 3, 7, 15, 31, 63, ?',
    options: { A: '125', B: '127', C: '129', D: '131' },
    optionsEn: { A: '125', B: '127', C: '129', D: '131' },
    correctAnswer: 'B',
    hindiExplanation: 'प्रत्येक पद पिछले पद का दोगुना + 1 है: 63 × 2 + 1 = 127।',
    explanationEn: 'Each term follows (previous × 2) + 1: 63 × 2 + 1 = 127.',
  },

  // ======================== UPPSC, MPPSC, RAS, JPSC, UKPSC ========================
  {
    id: 'pyq-uppsc-2024-1',
    exam: 'uppsc',
    year: 2024,
    subject: 'polity',
    question: 'भारत में पंचायती राज व्यवस्था को संवैधानिक दर्जा किस संविधान संशोधन अधिनियम से प्राप्त हुआ?',
    questionEn: 'Which Constitutional Amendment Act granted constitutional status to the Panchayati Raj system in India?',
    options: { A: '71वाँ संशोधन', B: '73वाँ संशोधन', C: '74वाँ संशोधन', D: '86वाँ संशोधन' },
    optionsEn: { A: '71st Amendment', B: '73rd Amendment', C: '74th Amendment', D: '86th Amendment' },
    correctAnswer: 'B',
    hindiExplanation: '73वें संविधान संशोधन अधिनियम (1992) द्वारा भाग IX एवं 11वीं अनुसूची जोड़कर पंचायती राज को संवैधानिक दर्जा दिया गया।',
    explanationEn: 'The 73rd Constitutional Amendment Act (1992) added Part IX and the 11th Schedule, giving constitutional status to Panchayati Raj.',
  },
  {
    id: 'pyq-uppsc-2023-1',
    exam: 'uppsc',
    year: 2023,
    subject: 'environment',
    question: 'ओज़ोन परत के क्षरण को रोकने के लिए 1987 में कौन-सा अंतरराष्ट्रीय समझौता हुआ था?',
    questionEn: 'Which international treaty was signed in 1987 to protect the ozone layer?',
    options: { A: 'क्योटो प्रोटोकॉल', B: 'मॉन्ट्रियल प्रोटोकॉल', C: 'पेरिस समझौता', D: 'रामसर सम्मेलन' },
    optionsEn: { A: 'Kyoto Protocol', B: 'Montreal Protocol', C: 'Paris Agreement', D: 'Ramsar Convention' },
    correctAnswer: 'B',
    hindiExplanation: '16 सितंबर 1987 को मॉन्ट्रियल प्रोटोकॉल पर हस्ताक्षर हुए थे, इसलिए 16 सितंबर को विश्व ओज़ोन दिवस मनाया जाता है।',
    explanationEn: 'The Montreal Protocol was signed on 16 September 1987 to phase out ozone-depleting substances; 16 September is observed as World Ozone Day.',
  },
  {
    id: 'pyq-mppsc-2024-1',
    exam: 'mppsc',
    year: 2024,
    subject: 'geography',
    question: 'नर्मदा और ताप्ती नदियाँ किस सागर में गिरती हैं?',
    questionEn: 'Into which sea do the Narmada and Tapti rivers drain?',
    options: { A: 'बंगाल की खाड़ी', B: 'अरब सागर', C: 'हिंद महासागर', D: 'लाल सागर' },
    optionsEn: { A: 'Bay of Bengal', B: 'Arabian Sea', C: 'Indian Ocean', D: 'Red Sea' },
    correctAnswer: 'B',
    hindiExplanation: 'नर्मदा और ताप्ती पश्चिम की ओर भ्रंश घाटी (Rift Valley) से होकर बहती हैं और अरब सागर में एश्चुअरी (ज्वारनदमुख) बनाती हैं।',
    explanationEn: 'Narmada and Tapti flow westward through rift valleys and form estuaries as they drain into the Arabian Sea.',
  },
  {
    id: 'pyq-ras-2023-1',
    exam: 'rpsc-ras',
    year: 2023,
    subject: 'history',
    question: 'हल्दीघाटी का प्रसिद्ध युद्ध 1576 ई. में महाराणा प्रताप और किस मुगल शासक की सेना के बीच हुआ था?',
    questionEn: 'The famous Battle of Haldighati (1576 CE) was fought between Maharana Pratap and the forces of which Mughal Emperor?',
    options: { A: 'बाबर', B: 'अकबर', C: 'जहाँगीर', D: 'औरंगजेब' },
    optionsEn: { A: 'Babur', B: 'Akbar', C: 'Jahangir', D: 'Aurangzeb' },
    correctAnswer: 'B',
    hindiExplanation: '18 जून 1576 को हल्दीघाटी का युद्ध मेवाड़ के महाराणा प्रताप और अकबर की मुगल सेना (मान सिंह के नेतृत्व में) के बीच हुआ था।',
    explanationEn: 'The Battle of Haldighati was fought on 18 June 1576 between Maharana Pratap of Mewar and Emperor Akbar’s forces led by Raja Man Singh.',
  },
  {
    id: 'pyq-jpsc-2024-1',
    exam: 'jpsc',
    year: 2024,
    subject: 'history',
    question: 'छोटानागपुर क्षेत्र में 1899-1900 का "उलगुलान" (महाविद्रोह) किसके नेतृत्व में हुआ था?',
    questionEn: 'Under whose leadership did the "Ulgulan" (Great Tumult) revolt of 1899–1900 take place in Chotanagpur?',
    options: { A: 'सिदो-कान्हू', B: 'बिरसा मुंडा', C: 'तिलका मांझी', D: 'जतरा भगत' },
    optionsEn: { A: 'Sido-Kanhu', B: 'Birsa Munda', C: 'Tilka Manjhi', D: 'Jatra Bhagat' },
    correctAnswer: 'B',
    hindiExplanation: 'धरती आबा बिरसा मुंडा ने 1899-1900 में मुंडा उलगुलान का नेतृत्व किया, जिसके परिणामस्वरूप छोटानागपुर काश्तकारी अधिनियम (1908) बना।',
    explanationEn: 'Birsa Munda led the Munda Ulgulan (1899–1900), which led to the enactment of the Chotanagpur Tenancy Act of 1908.',
  },
  {
    id: 'pyq-ukpsc-2023-1',
    exam: 'ukpsc',
    year: 2023,
    subject: 'environment',
    question: 'भारत का पहला राष्ट्रीय उद्यान "जिम कॉर्बेट राष्ट्रीय उद्यान" (1936) किस राज्य में स्थित है?',
    questionEn: 'India’s first National Park, Jim Corbett National Park (1936), is located in which state?',
    options: { A: 'हिमाचल प्रदेश', B: 'उत्तराखंड', C: 'उत्तर प्रदेश', D: 'मध्य प्रदेश' },
    optionsEn: { A: 'Himachal Pradesh', B: 'Uttarakhand', C: 'Uttar Pradesh', D: 'Madhya Pradesh' },
    correctAnswer: 'B',
    hindiExplanation: '1936 में हैली नेशनल पार्क के रूप में स्थापित जिम कॉर्बेट राष्ट्रीय उद्यान उत्तराखंड में स्थित है।',
    explanationEn: 'Established in 1936 as Hailey National Park, Jim Corbett National Park is located in Uttarakhand.',
  },

  // ======================== BIHAR SI & BSSC ========================
  {
    id: 'pyq-biharsi-2024-1',
    exam: 'bihar-si',
    year: 2024,
    subject: 'polity',
    question: 'मौलिक कर्तव्यों को भारतीय संविधान में किस समिति की सिफारिश पर शामिल किया गया था?',
    questionEn: 'On the recommendation of which committee were Fundamental Duties incorporated into the Indian Constitution?',
    options: { A: 'बलवंत राय मेहता समिति', B: 'सरदार स्वर्ण सिंह समिति', C: 'सरकारिया आयोग', D: 'मंडल आयोग' },
    optionsEn: { A: 'Balwant Rai Mehta Committee', B: 'Sardar Swaran Singh Committee', C: 'Sarkaria Commission', D: 'Mandal Commission' },
    correctAnswer: 'B',
    hindiExplanation: 'सरदार स्वर्ण सिंह समिति की सिफारिश पर 42वें संशोधन (1976) द्वारा भाग IV-A (अनुच्छेद 51A) में मौलिक कर्तव्य जोड़े गए।',
    explanationEn: 'On the recommendation of the Sardar Swaran Singh Committee, Fundamental Duties were added in Part IV-A (Article 51A) via the 42nd Amendment (1976).',
  },
  {
    id: 'pyq-bssc-2024-1',
    exam: 'bssc',
    year: 2024,
    subject: 'bihar-special',
    question: 'बिहार का सर्वाधिक साक्षरता दर वाला जिला (2011 जनगणना के अनुसार) कौन-सा है?',
    questionEn: 'Which district of Bihar has the highest literacy rate according to the 2011 Census?',
    options: { A: 'पटना', B: 'रोहतास', C: 'गया', D: 'मुंगेर' },
    optionsEn: { A: 'Patna', B: 'Rohtas', C: 'Gaya', D: 'Munger' },
    correctAnswer: 'B',
    hindiExplanation: '2011 की जनगणना के अनुसार बिहार में सर्वाधिक साक्षरता दर रोहतास जिले (73.37%) की है, जबकि सबसे कम पूर्णिया की है।',
    explanationEn: 'According to the 2011 Census, Rohtas district has the highest literacy rate in Bihar (73.37%), while Purnia has the lowest.',
  },
  {
    id: 'pyq-bssc-2023-1',
    exam: 'bssc',
    year: 2023,
    subject: 'hindi',
    question: '"कमल" का पर्यायवाची शब्द निम्नलिखित में से कौन-सा नहीं है?',
    questionEn: 'Which of the following is NOT a synonym of "Kamal" (Lotus) in Hindi?',
    options: { A: 'पंकज', B: 'जलज', C: 'नीरज', D: 'जलद' },
    optionsEn: { A: 'Pankaj', B: 'Jalaj', C: 'Neeraj', D: 'Jalad' },
    correctAnswer: 'D',
    hindiExplanation: 'पंकज, जलज और नीरज कमल के पर्यायवाची हैं, जबकि "जलद" बादल (Cloud) का पर्यायवाची है।',
    explanationEn: 'Pankaj, Jalaj, and Neeraj are synonyms of Lotus, whereas "Jalad" means Cloud.',
  },
];

const CUSTOM_PYQ_STORAGE_KEY = 'bez_custom_pyq_packs_v1';

export function loadCustomPyqQuestions() {
  try {
    const raw = JSON.parse(localStorage.getItem(CUSTOM_PYQ_STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveCustomPyqQuestions(list) {
  try {
    localStorage.setItem(CUSTOM_PYQ_STORAGE_KEY, JSON.stringify(list.slice(0, 5000)));
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Maps an existing manifest set (5,450 curated questions) to applicable Exams & Subject ID
 * so users can practice both Year-wise and Subject-wise across BPSC, SSC, Railways & State PCS!
 */
export function inferExamsForManifestSet(setMeta) {
  const txt = `${setMeta?.title || ''} ${setMeta?.subject || ''} ${setMeta?.topic || ''} ${setMeta?.category || ''}`.toLowerCase();
  if (/bihar|बिहार|magadh|patna|champaran/.test(txt)) {
    return ['bpsc', 'bihar-si', 'bssc'];
  }
  if (/hindi|हिन्दी|व्याकरण/.test(txt)) {
    return ['bpsc', 'uppsc', 'mppsc', 'rpsc-ras', 'bihar-si', 'bssc', 'ssc-mts'];
  }
  if (/english|computer|कंप्यूटर/.test(txt)) {
    return ['ssc-cgl', 'ssc-chsl', 'ssc-mts', 'rrb-ntpc', 'bssc'];
  }
  if (/quant|math|गणित|reason|तर्कशक्ति/.test(txt)) {
    return ['ssc-cgl', 'ssc-chsl', 'ssc-mts', 'rrb-ntpc', 'rrb-group-d', 'bssc', 'bpsc'];
  }
  if (/current|समसामयिकी|2026/.test(txt)) {
    return ['bpsc', 'ssc-cgl', 'ssc-chsl', 'rrb-ntpc', 'uppsc', 'mppsc', 'rpsc-ras', 'jpsc', 'ukpsc', 'bihar-si', 'bssc'];
  }
  // Core GS (History, Polity, Geography, Science, Economy, Environment) is common to all major Indian exams
  return ['bpsc', 'ssc-cgl', 'ssc-chsl', 'ssc-mts', 'rrb-ntpc', 'rrb-group-d', 'uppsc', 'mppsc', 'rpsc-ras', 'jpsc', 'ukpsc', 'bihar-si', 'bssc'];
}

export function inferSubjectIdForManifestSet(setMeta) {
  const txt = `${setMeta?.title || ''} ${setMeta?.subject || ''} ${setMeta?.topic || ''} ${setMeta?.category || ''}`.toLowerCase();
  if (/current|समसामयिकी|2026/.test(txt)) return 'current-affairs';
  if (/bihar|बिहार/.test(txt)) return 'bihar-special';
  if (/polity|राजव्यवस्था|संविधान|constitution/.test(txt)) return 'polity';
  if (/geo|भूगोल|river|climate|soil/.test(txt)) return 'geography';
  if (/science|विज्ञान|physics|chem|bio|भौतिक|रसायन|जीव/.test(txt)) return 'science';
  if (/econ|अर्थव्यवस्था|budget|rbi|bank/.test(txt)) return 'economy';
  if (/math|quant|गणित/.test(txt)) return 'maths';
  if (/reason|तर्कशक्ति/.test(txt)) return 'reasoning';
  if (/env|पर्यावरण|eco/.test(txt)) return 'environment';
  if (/hindi|हिन्दी/.test(txt)) return 'hindi';
  if (/english|computer|कंप्यूटर/.test(txt)) return 'english-computer';
  return 'history';
}
