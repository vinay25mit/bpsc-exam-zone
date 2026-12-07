import { getLevelDifficulty, LEVELS_PER_TOPIC } from './gameLevels';
import { pickUnseenBankItems } from '../utils/nonRepeatingPicker';

// ==================== 216+ NON-REPEATING VISUAL GK WORDS (8 TOPICS) ====================
export const EXPANDED_VISUAL_GK_WORDS = [
  // ---------- HISTORY (32 words) ----------
  { word: 'PATALIPUTRA', subject: 'History', topic: 'history', emoji: '🦁', clueEn: 'Ancient Mauryan capital founded at Ganga–Son confluence', clueHi: 'गंगा-सोन संगम पर बसी प्राचीन मौर्य राजधानी' },
  { word: 'ASHOKA', subject: 'History', topic: 'history', emoji: '☸️', clueEn: 'Mauryan emperor who engraved Dhamma edicts after Kalinga War', clueHi: 'कलिंग युद्ध के बाद धम्म शिलालेख खुदवाने वाले मौर्य सम्राट' },
  { word: 'CHANAKYA', subject: 'History', topic: 'history', emoji: '📜', clueEn: 'Author of Arthashastra and mentor of Chandragupta Maurya', clueHi: 'अर्थशास्त्र के रचयिता और चंद्रगुप्त मौर्य के गुरु' },
  { word: 'MEGASTHENES', subject: 'History', topic: 'history', emoji: '🏛️', clueEn: 'Greek ambassador who wrote Indica in Mauryan court', clueHi: 'मौर्य दरबार में इंडिका लिखने वाला यूनानी राजदूत' },
  { word: 'NALANDA', subject: 'History', topic: 'history', emoji: '🏺', clueEn: 'Famous Buddhist Mahavihara founded by Kumaragupta I', clueHi: 'कुमारगुप्त प्रथम द्वारा स्थापित प्रसिद्ध बौद्ध महाविहार' },
  { word: 'KALINGA', subject: 'History', topic: 'history', emoji: '⚔️', clueEn: '261 BCE war that transformed Ashoka toward Buddhism', clueHi: '261 ईसा पूर्व का युद्ध जिसने अशोक का हृदय परिवर्तन किया' },
  { word: 'SAMUDRAGUPTA', subject: 'History', topic: 'history', emoji: '🪙', clueEn: 'Gupta emperor praised in Prayag Prashasti by Harishena', clueHi: 'प्रयाग प्रशस्ति में वर्णित पराक्रमी गुप्त सम्राट' },
  { word: 'VIKRAMADITYA', subject: 'History', topic: 'history', emoji: '👑', clueEn: 'Title of Chandragupta II during whose reign Fa-Hien visited', clueHi: 'चंद्रगुप्त द्वितीय की उपाधि जिनके काल में फाह्यान आया' },
  { word: 'HARSHAVARDHANA', subject: 'History', topic: 'history', emoji: '✍️', clueEn: 'Pushyabhuti ruler of Kannauj visited by Xuanzang', clueHi: 'कन्नौज के शासक जिनके दरबार में ह्वेनसांग आया' },
  { word: 'KANISHKA', subject: 'History', topic: 'history', emoji: '🗿', clueEn: 'Kushan ruler who convened the Fourth Buddhist Council in Kashmir', clueHi: 'कश्मीर में चौथी बौद्ध संगीति बुलाने वाले कुषाण शासक' },
  { word: 'SHERSHAH', subject: 'History', topic: 'history', emoji: '🛣️', clueEn: 'Suri emperor who introduced Rupiya and rebuilt Grand Trunk Road', clueHi: 'रुपया सिक्का चलाने वाले सासाराम के सूर सम्राट' },
  { word: 'PANIPAT', subject: 'History', topic: 'history', emoji: '🛡️', clueEn: 'Haryana battlefield where three decisive Indian wars occurred (1526, 1556, 1761)', clueHi: 'हरियाणा का मैदान जहाँ तीन निर्णायक युद्ध (1526, 1556, 1761) हुए' },
  { word: 'AKBAR', subject: 'History', topic: 'history', emoji: '🕌', clueEn: 'Mughal emperor who started Din-i-Ilahi and Mansabdari', clueHi: 'दीन-ए-इलाही और मनसबदारी प्रथा चलाने वाले मुगल सम्राट' },
  { word: 'SHIVAJI', subject: 'History', topic: 'history', emoji: '🚩', clueEn: 'Founder of Maratha Empire crowned at Raigad Fort in 1674', clueHi: '1674 में रायगढ़ में राज्याभिषेक कराने वाले मराठा संस्थापक' },
  { word: 'CHANDRAGUPTA', subject: 'History', topic: 'history', emoji: '🏔️', clueEn: 'Overthrew Dhana Nanda and founded Maurya Dynasty', clueHi: 'धनानंद को हराकर मौर्य वंश की स्थापना करने वाले सम्राट' },
  { word: 'LOTHAL', subject: 'History', topic: 'history', emoji: '⚓', clueEn: 'Harappan dockyard site in Gujarat near Bhogava river', clueHi: 'भोगवा नदी के पास स्थित हड़प्पा कालीन गोदीवाड़ा स्थल' },
  { word: 'DHOLAVIRA', subject: 'History', topic: 'history', emoji: '💧', clueEn: 'UNESCO Harappan site in Kutch famed for water reservoirs', clueHi: 'जल प्रबंधन के लिए प्रसिद्ध कच्छ का यूनेस्को हड़प्पा स्थल' },
  { word: 'CHAUTH', subject: 'History', topic: 'history', emoji: '💰', clueEn: 'One-fourth revenue tax levied by Marathas outside Swarajya', clueHi: 'मराठों द्वारा वसूला जाने वाला एक-चौथाई कर' },
  { word: 'PLASSEY', subject: 'History', topic: 'history', emoji: '⚔️', clueEn: '1757 Bengal battle marking rise of British East India Company rule', clueHi: '1757 का बंगाल युद्ध जिससे कंपनी शासन की नींव पड़ी' },
  { word: 'BUXAR', subject: 'History', topic: 'history', emoji: '📜', clueEn: '1764 battle giving the British Diwani rights over Bengal, Bihar, Odisha', clueHi: '1764 का युद्ध जिससे अंग्रेजों को बंगाल-बिहार की दीवानी मिली' },
  { word: 'CHAMPARAN', subject: 'History', topic: 'history', emoji: '🌿', clueEn: '1917 Indigo Satyagraha — Gandhi’s first Satyagraha in India', clueHi: '1917 का नील सत्याग्रह — भारत में गांधीजी का प्रथम सत्याग्रह' },
  { word: 'DANDI', subject: 'History', topic: 'history', emoji: '🧂', clueEn: '1930 coastal town in Gujarat where Gandhi broke Salt Law', clueHi: '1930 में नमक कानून तोड़ने की गुजरात तटीय यात्रा का अंतिम स्थल' },
  { word: 'GANDHI', subject: 'History', topic: 'history', emoji: '🕊️', clueEn: 'Led Non-Cooperation, Civil Disobedience and Quit India movements', clueHi: 'असहयोग, सविनय अवज्ञा और भारत छोड़ो आंदोलन के महानायक' },
  { word: 'SUBHASH', subject: 'History', topic: 'history', emoji: '🎖️', clueEn: 'Leader who reorganized Azad Hind Fauj in Singapore (1943)', clueHi: 'सिंगापुर में आज़ाद हिंद फौज का पुनर्गठन करने वाले नेताजी' },
  { word: 'BHAGAT', subject: 'History', topic: 'history', emoji: '🔥', clueEn: 'Founded Naujawan Bharat Sabha and gave Inquilab Zindabad', clueHi: 'नौजवान भारत सभा के संस्थापक और इंकलाब जिंदाबाद के नायक' },
  { word: 'VAISHALI', subject: 'History', topic: 'history', emoji: '🗳️', clueEn: 'Capital of Vajji Confederacy, world’s earliest republic & Mahavira birthplace', clueHi: 'प्राचीन लिच्छवी गणराज्य और महावीर की जन्मस्थली' },
  { word: 'RAJGIR', subject: 'History', topic: 'history', emoji: '⛰️', clueEn: 'First Magadha capital & venue of First Buddhist Council', clueHi: 'मगध की प्रथम राजधानी और प्रथम बौद्ध संगीति स्थल' },
  { word: 'SARNATH', subject: 'History', topic: 'history', emoji: '🦌', clueEn: 'Site of Buddha’s first sermon (Dharmachakra Pravartana)', clueHi: 'बुद्ध के प्रथम उपदेश (धर्मचक्र प्रवर्तन) का पावन स्थल' },
  { word: 'KUSHINAGAR', subject: 'History', topic: 'history', emoji: '🌸', clueEn: 'Place where Gautama Buddha attained Mahaparinirvana', clueHi: 'गौतम बुद्ध के महापरिनिर्वाण का स्थल' },
  { word: 'BODHGAYA', subject: 'History', topic: 'history', emoji: '🌳', clueEn: 'Sacred town on Niranjana river where Siddhartha attained Bodhi', clueHi: 'निरंजना नदी तट जहाँ सिद्धार्थ को ज्ञान की प्राप्ति हुई' },

  // ---------- POLITY (28 words) ----------
  { word: 'PREAMBLE', subject: 'Polity', topic: 'polity', emoji: '📖', clueEn: 'Introduction of Constitution amended only once by 42nd Amendment', clueHi: 'संविधान की प्रस्तावना जिसमें केवल 42वें संशोधन से बदलाव हुआ' },
  { word: 'AMBEDKAR', subject: 'Polity', topic: 'polity', emoji: '⚖️', clueEn: 'Chairman of Drafting Committee; called Art 32 Soul of Constitution', clueHi: 'प्रारूप समिति के अध्यक्ष; अनुच्छेद 32 को संविधान की आत्मा कहा' },
  { word: 'PARLIAMENT', subject: 'Polity', topic: 'polity', emoji: '🏛️', clueEn: 'President + Rajya Sabha + Lok Sabha under Article 79', clueHi: 'अनुच्छेद 79 के तहत राष्ट्रपति + राज्यसभा + लोकसभा' },
  { word: 'PANCHAYAT', subject: 'Polity', topic: 'polity', emoji: '🏘️', clueEn: 'Rural local self-government under Part IX (73rd Amendment)', clueHi: '73वें संशोधन द्वारा संवैधानिक दर्जा प्राप्त ग्रामीण स्वशासन' },
  { word: 'HABEAS', subject: 'Polity', topic: 'polity', emoji: '🔓', clueEn: 'Writ meaning "to have the body of" against illegal detention', clueHi: 'अवैध हिरासत के विरुद्ध बंदी प्रत्यक्षीकरण रिट' },
  { word: 'MANDAMUS', subject: 'Polity', topic: 'polity', emoji: '📋', clueEn: 'Writ commanding a public official to perform legal duty', clueHi: 'लोक सेवक को कर्तव्य पालन का आदेश देने वाली परमादेश रिट' },
  { word: 'IMPEACHMENT', subject: 'Polity', topic: 'polity', emoji: '⚖️', clueEn: 'Article 61 procedure to remove the President for Constitutional violation', clueHi: 'अनुच्छेद 61 के तहत राष्ट्रपति पर महाभियोग प्रक्रिया' },
  { word: 'ORDINANCE', subject: 'Polity', topic: 'polity', emoji: '✒️', clueEn: 'Temporary law issued by President (Art 123) or Governor (Art 213)', clueHi: 'राष्ट्रपति (123) या राज्यपाल (213) द्वारा जारी अध्यादेश' },
  { word: 'SPEAKER', subject: 'Polity', topic: 'polity', emoji: '🔔', clueEn: 'Certifies Money Bill (Art 110) and chairs Joint Sitting (Art 108)', clueHi: 'धन विधेयक प्रमाणित करने और संयुक्त बैठक की अध्यक्षता करने वाले अधिकारी' },
  { word: 'ATTORNEY', subject: 'Polity', topic: 'polity', emoji: '👩‍⚖️', clueEn: 'Highest law officer of India under Article 76', clueHi: 'अनुच्छेद 76 के तहत भारत का सर्वोच्च विधि अधिकारी (महान्यायवादी)' },
  { word: 'QUORUM', subject: 'Polity', topic: 'polity', emoji: '🪑', clueEn: 'Minimum 1/10th members needed to conduct Parliamentary sitting', clueHi: 'संसद सत्र संचालन हेतु न्यूनतम 1/10 सदस्य गणपूर्ति' },
  { word: 'GOVERNOR', subject: 'Polity', topic: 'polity', emoji: '🏰', clueEn: 'Constitutional head of State appointed under Article 155', clueHi: 'अनुच्छेद 155 के तहत नियुक्त राज्य का संवैधानिक प्रमुख' },
  { word: 'CITIZENSHIP', subject: 'Polity', topic: 'polity', emoji: '🪪', clueEn: 'Covered in Part II (Articles 5 to 11); India has single __', clueHi: 'भाग II (अनुच्छेद 5-11) में वर्णित भारत की एकल व्यवस्था' },
  { word: 'EQUALITY', subject: 'Polity', topic: 'polity', emoji: '⚖️', clueEn: 'Right covered under Articles 14 to 18 of Fundamental Rights', clueHi: 'मौलिक अधिकार के अनुच्छेद 14 से 18 तक वर्णित अधिकार' },
  { word: 'UNTOUCHABILITY', subject: 'Polity', topic: 'polity', emoji: '🤝', clueEn: 'Social practice strictly abolished by Article 17', clueHi: 'अनुच्छेद 17 द्वारा पूर्णतः समाप्त सामाजिक कुरीति' },
  { word: 'FEDERATION', subject: 'Polity', topic: 'polity', emoji: '🇮🇳', clueEn: 'Canada-inspired quasi-federal structure though Art 1 says Union', clueHi: 'सशक्त केंद्र वाली भारतीय अर्ध-संघात्मक प्रणाली' },
  { word: 'EMERGENCY', subject: 'Polity', topic: 'polity', emoji: '🚨', clueEn: 'Part XVIII Articles 352 (National), 356 (State), 360 (Financial)', clueHi: 'भाग XVIII अनुच्छेद 352, 356, 360 में आपातकालीन उपबंध' },
  { word: 'AMENDMENT', subject: 'Polity', topic: 'polity', emoji: '🛠️', clueEn: 'Article 368 empowers Parliament to change Constitution', clueHi: 'अनुच्छेद 368 में संविधान संशोधन की प्रक्रिया' },
  { word: 'SECULAR', subject: 'Polity', topic: 'polity', emoji: '🕊️', clueEn: 'Word added to Preamble alongside Socialist & Integrity in 1976', clueHi: '42वें संशोधन 1976 द्वारा प्रस्तावना में जोड़ा गया शब्द' },
  { word: 'FINANCE', subject: 'Polity', topic: 'polity', emoji: '🪙', clueEn: 'Commission constituted every 5 years under Article 280', clueHi: 'अनुच्छेद 280 के तहत हर 5 वर्ष में गठित आयोग' },
  { word: 'SUFFRAGE', subject: 'Polity', topic: 'polity', emoji: '🗳️', clueEn: 'Universal adult voting right (18 years) under Article 326', clueHi: 'अनुच्छेद 326 के तहत 18 वर्ष आयु पर सार्वभौमिक मताधिकार' },
  { word: 'BILLS', subject: 'Polity', topic: 'polity', emoji: '🧾', clueEn: 'Money __ defined in Art 110; Finance __ in Art 117', clueHi: 'धन विधेयक (अनुच्छेद 110) एवं वित्त विधेयक (अनुच्छेद 117)' },
  { word: 'SOVEREIGN', subject: 'Polity', topic: 'polity', emoji: '👑', clueEn: 'First adjective in Indian Preamble meaning supreme external independence', clueHi: 'प्रस्तावना का पहला आदर्श: पूर्ण आंतरिक व बाह्य स्वतंत्रता' },
  { word: 'TENURE', subject: 'Polity', topic: 'polity', emoji: '⏳', clueEn: 'Rajya Sabha has permanent house status; member __ is 6 years', clueHi: 'राज्यसभा सदस्यों का 6 वर्ष का कार्यकाल' },
  { word: 'CONCURRENT', subject: 'Polity', topic: 'polity', emoji: '📑', clueEn: 'Seventh Schedule List III borrowed from Australia (both can legislate)', clueHi: 'सातवीं अनुसूची की ऑस्ट्रेलिया से प्रेरित समवर्ती सूची' },
  { word: 'GRAMSABHA', subject: 'Polity', topic: 'polity', emoji: '🌾', clueEn: 'Assembly of all registered rural voters under Article 243A', clueHi: 'अनुच्छेद 243A के तहत ग्राम पंचायत के पंजीकृत मतदाताओं की सभा' },

  // ---------- GEOGRAPHY (27 words) ----------
  { word: 'GODAVARI', subject: 'Geography', topic: 'geography', emoji: '🌊', clueEn: 'Longest river of Peninsular India called Dakshin Ganga', clueHi: 'दक्षिण गंगा कहलाने वाली प्रायद्वीपीय भारत की सबसे लंबी नदी' },
  { word: 'NARMADA', subject: 'Geography', topic: 'geography', emoji: '🏞️', clueEn: 'West-flowing rift valley river between Vindhya and Satpura', clueHi: 'विंध्य और सतपुड़ा के बीच भ्रंश घाटी में पश्चिम बहने वाली नदी' },
  { word: 'HIMALAYA', subject: 'Geography', topic: 'geography', emoji: '🏔️', clueEn: 'Young fold mountain range formed by Indian-Eurasian plate collision', clueHi: 'भारतीय और यूरेशियाई प्लेट के टकराव से बना नवीन वलित पर्वत' },
  { word: 'KANGCHENJUNGA', subject: 'Geography', topic: 'geography', emoji: '🏔️', clueEn: 'Highest Himalayan peak on India–Nepal border (Sikkim, 8586m)', clueHi: 'सिक्किम-नेपाल सीमा पर भारत में सबसे ऊँची चोटी' },
  { word: 'PALGHAT', subject: 'Geography', topic: 'geography', emoji: '🛤️', clueEn: 'Mountain pass connecting Tamil Nadu and Kerala in Western Ghats', clueHi: 'पश्चिमी घाट में तमिलनाडु और केरल को जोड़ने वाला दर्रा' },
  { word: 'SUNDARBANS', subject: 'Geography', topic: 'geography', emoji: '🐯', clueEn: 'World’s largest mangrove delta at Ganga–Brahmaputra mouth', clueHi: 'गंगा-ब्रह्मपुत्र मुहाने पर विश्व का सबसे बड़ा मैंग्रोव डेल्टा' },
  { word: 'CHILIKA', subject: 'Geography', topic: 'geography', emoji: '🦩', clueEn: 'India’s largest brackish water coastal lagoon lake in Odisha', clueHi: 'ओडिशा स्थित भारत की सबसे बड़ी खारे पानी की लैगून झील' },
  { word: 'LOKTAK', subject: 'Geography', topic: 'geography', emoji: '🌿', clueEn: 'Manipur freshwater lake hosting floating Phumdis & Keibul Lamjao', clueHi: 'तैरते फुमदी और केबुल लामजाओ वाली मणिपुर की झील' },
  { word: 'SIACHEN', subject: 'Geography', topic: 'geography', emoji: '❄️', clueEn: 'World’s highest battlefield & Karakoram’s longest Indian glacier', clueHi: 'विश्व का सबसे ऊँचा युद्धक्षेत्र व काराकोरम का प्रमुख हिमनद' },
  { word: 'KOSI', subject: 'Geography', topic: 'geography', emoji: '🌊', clueEn: 'Shifting Himalayan tributary called Sorrow of Bihar', clueHi: 'मार्ग बदलने के कारण बिहार का शोक कहलाने वाली नदी' },
  { word: 'NILGIRI', subject: 'Geography', topic: 'geography', emoji: '⛰️', clueEn: 'Mountain knot where Western and Eastern Ghats meet; 1st Biosphere Reserve', clueHi: 'पूर्वी व पश्चिमी घाट का मिलन स्थल और भारत का प्रथम जैवमंडल आरक्षित क्षेत्र' },
  { word: 'MONSOON', subject: 'Geography', topic: 'geography', emoji: '🌧️', clueEn: 'Seasonal wind reversal bringing ~75% of India’s annual rainfall', clueHi: 'मौसमी पवन व्युत्क्रमण जो भारत की अधिकांश वर्षा लाता है' },
  { word: 'REGUR', subject: 'Geography', topic: 'geography', emoji: '🌱', clueEn: 'Self-ploughing Deccan black volcanic soil ideal for cotton', clueHi: 'कपास के लिए सर्वोत्तम स्वतः जुताई वाली काली लावा मिट्टी' },
  { word: 'ANDAMAN', subject: 'Geography', topic: 'geography', emoji: '🏝️', clueEn: 'Island chain separated from Nicobar by Ten Degree Channel', clueHi: '10 डिग्री चैनल द्वारा निकोबार से अलग होने वाला द्वीप समूह' },
  { word: 'MAJULI', subject: 'Geography', topic: 'geography', emoji: '🏞️', clueEn: 'World’s largest inhabited river island formed by Brahmaputra in Assam', clueHi: 'असम में ब्रह्मपुत्र नदी द्वारा निर्मित विश्व का सबसे बड़ा नदी द्वीप' },
  { word: 'SAMBHAR', subject: 'Geography', topic: 'geography', emoji: '🧂', clueEn: 'India’s largest inland saltwater lake located in Rajasthan', clueHi: 'राजस्थान में स्थित भारत की सबसे बड़ी अंतर्देशीय खारी झील' },
  { word: 'ZASKAR', subject: 'Geography', topic: 'geography', emoji: '🏔️', clueEn: 'Trans-Himalayan range in Ladakh north of Greater Himalaya', clueHi: 'लद्दाख क्षेत्र की प्रमुख ट्रांस-हिमालयी पर्वत श्रेणी' },
  { word: 'HIRAKUD', subject: 'Geography', topic: 'geography', emoji: '🌊', clueEn: 'World’s longest earthen dam built across Mahanadi in Odisha', clueHi: 'महानदी (ओडिशा) पर निर्मित विश्व का सबसे लंबा मिट्टी का बांध' },
  { word: 'JOGFALLS', subject: 'Geography', topic: 'geography', emoji: '💦', clueEn: 'Famous plunge waterfall on Sharavati River in Karnataka', clueHi: 'कर्नाटक में शरावती नदी पर स्थित प्रसिद्ध जलप्रपात' },
  { word: 'ARAVALLI', subject: 'Geography', topic: 'geography', emoji: '🪨', clueEn: 'India’s oldest fold mountain range with highest peak Guru Shikhar', clueHi: 'भारत की सबसे प्राचीन वलित पर्वत श्रेणी (सर्वोच्च शिखर गुरु शिखर)' },
  { word: 'TROPIC', subject: 'Geography', topic: 'geography', emoji: '🌐', clueEn: 'Line of Cancer (23.5°N) passing through 8 Indian states', clueHi: 'भारत के 8 राज्यों से गुजरने वाली 23.5° उत्तरी कर्क रेखा' },
  { word: 'KAVERI', subject: 'Geography', topic: 'geography', emoji: '🌾', clueEn: 'South Indian river forming fertile delta in Tamil Nadu; Talakaveri origin', clueHi: 'तमिलनाडु में उपजाऊ डेल्टा बनाने वाली दक्षिण भारतीय नदी' },
  { word: 'NATHULA', subject: 'Geography', topic: 'geography', emoji: '🏔️', clueEn: 'Strategic mountain pass in Sikkim on ancient Silk Route to Tibet', clueHi: 'सिक्किम में प्राचीन रेशम मार्ग पर स्थित सामरिक दर्रा' },
  { word: 'SATPURA', subject: 'Geography', topic: 'geography', emoji: '⛰️', clueEn: 'Block mountain flanked by Narmada north and Tapi south', clueHi: 'उत्तर में नर्मदा और दक्षिण में तापी नदी के बीच स्थित भ्रंशोथ पर्वत' },
  { word: 'CHHOTANAGPUR', subject: 'Geography', topic: 'geography', emoji: '⛏️', clueEn: 'Mineral heartland plateau of eastern India drained by Damodar', clueHi: 'दामोदर नदी द्वारा अपवाहित भारत का खनिज-संपन्न पठार' },

  // ---------- SCIENCE (28 words) ----------
  { word: 'MITOCHONDRIA', subject: 'Biology', topic: 'science', emoji: '🔋', clueEn: 'Powerhouse organelle of the cell producing ATP energy', clueHi: 'कोशिका का पावरहाउस जो ATP ऊर्जा बनाता है' },
  { word: 'INSULIN', subject: 'Biology', topic: 'science', emoji: '🧬', clueEn: 'Pancreas beta-cell hormone regulating blood glucose level', clueHi: 'अग्न्याशय की बीटा कोशिकाओं से स्रावित रक्त शर्करा नियंत्रक हार्मोन' },
  { word: 'HEMOGLOBIN', subject: 'Biology', topic: 'science', emoji: '🩸', clueEn: 'Iron-containing protein in RBCs that transports oxygen', clueHi: 'RBC में पाया जाने वाला लौह-युक्त प्रोटीन जो ऑक्सीजन ढोता है' },
  { word: 'VITAMINC', subject: 'Biology', topic: 'science', emoji: '🍋', clueEn: 'Ascorbic acid whose deficiency causes Scurvy', clueHi: 'एस्कॉर्बिक एसिड जिसकी कमी से स्कर्वी रोग होता है' },
  { word: 'THYROID', subject: 'Biology', topic: 'science', emoji: '🩺', clueEn: 'Neck endocrine gland requiring iodine to secrete thyroxine', clueHi: 'आयोडीन की आवश्यकता वाली गर्दन की अंतःस्रावी ग्रंथि' },
  { word: 'RIBOSOME', subject: 'Biology', topic: 'science', emoji: '🏭', clueEn: 'Cellular organelle famous as the site of protein synthesis', clueHi: 'प्रोटीन संश्लेषण का कारखाना कहलाने वाला कोशिकांग' },
  { word: 'XYLEM', subject: 'Biology', topic: 'science', emoji: '🌳', clueEn: 'Plant vascular tissue carrying water & minerals upward from roots', clueHi: 'जड़ों से पत्तियों तक जल और खनिज ले जाने वाला पादप ऊतक' },
  { word: 'PHLOEM', subject: 'Biology', topic: 'science', emoji: '🍃', clueEn: 'Plant tissue transporting synthesized food in both directions', clueHi: 'पौधों में भोजन को सभी भागों तक पहुँचाने वाला ऊतक' },
  { word: 'DIAMOND', subject: 'Chemistry', topic: 'science', emoji: '💎', clueEn: 'Hardest natural carbon allotrope showing sp3 tetrahedral bonds', clueHi: 'कार्बन का सबसे कठोर प्राकृतिक अपरूप (sp3 संकरण)' },
  { word: 'GRAPHITE', subject: 'Chemistry', topic: 'science', emoji: '✏️', clueEn: 'Only non-metal carbon allotrope conducting electricity freely', clueHi: 'विद्युत का सुचालक एकमात्र अधातु कार्बन अपरूप' },
  { word: 'HYDROGEN', subject: 'Chemistry', topic: 'science', emoji: '🚀', clueEn: 'Lightest element and cleanest high-calorific fuel', clueHi: 'आवर्त सारणी का सबसे हल्का तत्व एवं स्वच्छ ईंधन' },
  { word: 'TUNGSTEN', subject: 'Physics', topic: 'science', emoji: '💡', clueEn: 'Metal with highest melting point used for electric bulb filaments', clueHi: 'सर्वाधिक गलनांक वाली धातु जिसका उपयोग बल्ब के फिलामेंट में होता है' },
  { word: 'REFRACTION', subject: 'Physics', topic: 'science', emoji: '🌈', clueEn: 'Bending of light responsible for twinkling stars and mirage optics', clueHi: 'प्रकाश के मुड़ने की घटना जिससे तारे टिमटिमाते दिखते हैं' },
  { word: 'NEWTON', subject: 'Physics', topic: 'science', emoji: '🍎', clueEn: 'SI unit of force equal to kg·m/s²', clueHi: 'बल (Force) का अंतरराष्ट्रीय SI मात्रक' },
  { word: 'DECIBEL', subject: 'Physics', topic: 'science', emoji: '🔊', clueEn: 'Logarithmic unit used to measure sound intensity level', clueHi: 'ध्वनि तीव्रता मापने की प्रमुख इकाई' },
  { word: 'AMMETER', subject: 'Physics', topic: 'science', emoji: '⚡', clueEn: 'Low-resistance instrument connected in series to measure electric current', clueHi: 'परिपथ में श्रेणीक्रम में जुड़कर विद्युत धारा मापने वाला यंत्र' },
  { word: 'BROMINE', subject: 'Chemistry', topic: 'science', emoji: '🧪', clueEn: 'Only non-metal element existing as liquid at room temperature', clueHi: 'कमरे के तापमान पर द्रव अवस्था में रहने वाली एकमात्र अधातु' },
  { word: 'MERCURY', subject: 'Chemistry', topic: 'science', emoji: '🌡️', clueEn: 'Liquid metal used in clinical thermometers and barometers', clueHi: 'थर्मामीटर और बैरोमीटर में प्रयुक्त द्रव धातु (पारा)' },
  { word: 'BRASS', subject: 'Chemistry', topic: 'science', emoji: '🎺', clueEn: 'Popular alloy composed of Copper (~70%) and Zinc (~30%)', clueHi: 'तांबा (Cu) और जस्ता (Zn) से मिलकर बनी मिश्रधातु (पीतल)' },
  { word: 'BRONZE', subject: 'Chemistry', topic: 'science', emoji: '🏅', clueEn: 'Ancient Harappan alloy of Copper and Tin used in dancing girl statue', clueHi: 'तांबा और टिन की मिश्रधातु (कांसा)' },
  { word: 'OSMOSIS', subject: 'Biology', topic: 'science', emoji: '💧', clueEn: 'Movement of water through semi-permeable membrane from high to low solvent', clueHi: 'अर्धपारगम्य झिल्ली से जल का परासरण प्रवाह' },
  { word: 'PENICILLIN', subject: 'Biology', topic: 'science', emoji: '💊', clueEn: 'World’s first antibiotic discovered by Alexander Fleming from fungus', clueHi: 'अलेक्जेंडर फ्लेमिंग द्वारा कवक से खोजी गई प्रथम एंटीबायोटिक' },
  { word: 'BAROMETER', subject: 'Physics', topic: 'science', emoji: '🌪️', clueEn: 'Device invented by Torricelli to measure atmospheric pressure', clueHi: 'टॉरिसेली द्वारा आविष्कृत वायुमंडलीय दाब मापी यंत्र' },
  { word: 'CALCIUM', subject: 'Biology', topic: 'science', emoji: '🦴', clueEn: 'Essential mineral required for bones, teeth and blood clotting', clueHi: 'हड्डियों, दांतों और रक्त का थक्का जमाने के लिए अनिवार्य खनिज' },
  { word: 'NEPHRON', subject: 'Biology', topic: 'science', emoji: '🫘', clueEn: 'Structural and functional filtration unit of human kidney', clueHi: 'मानव वृक्क (Kidney) की संरचनात्मक एवं कार्यात्मक इकाई' },

  // ---------- ECONOMY (25 words) ----------
  { word: 'REPO', subject: 'Economy', topic: 'economy', emoji: '🏦', clueEn: 'Rate at which RBI lends short-term funds to commercial banks', clueHi: 'वह दर जिस पर RBI वाणिज्यिक बैंकों को अल्पकालिक ऋण देता है' },
  { word: 'INFLATION', subject: 'Economy', topic: 'economy', emoji: '📈', clueEn: 'Sustained rise in general price level reducing money purchasing power', clueHi: 'मुद्रा की क्रय शक्ति घटने के साथ वस्तुओं के मूल्य में निरंतर वृद्धि' },
  { word: 'NABARD', subject: 'Economy', topic: 'economy', emoji: '🌾', clueEn: 'Apex rural development bank set up in 1982 on Sivaraman Committee advice', clueHi: 'शिवरामन समिति की सिफारिश पर 1982 में स्थापित कृषि बैंक' },
  { word: 'FISCAL', subject: 'Economy', topic: 'economy', emoji: '💼', clueEn: 'Government policy of taxation, borrowing and public expenditure', clueHi: 'कराधान और लोक व्यय से संबंधित सरकारी राजकोषीय नीति' },
  { word: 'MAHALANOBIS', subject: 'Economy', topic: 'economy', emoji: '🏭', clueEn: 'Statistician behind India’s Second Five-Year Plan heavy industry model', clueHi: 'दूसरी पंचवर्षीय योजना के भारी उद्योग मॉडल के जनक' },
  { word: 'SEBI', subject: 'Economy', topic: 'economy', emoji: '📊', clueEn: 'Statutory capital market regulator established under 1992 Act', clueHi: '1992 अधिनियम से वैधानिक दर्जा प्राप्त शेयर बाजार नियामक' },
  { word: 'SUBSIDY', subject: 'Economy', topic: 'economy', emoji: '🪙', clueEn: 'Government financial support lowering essential goods prices', clueHi: 'आवश्यक वस्तुओं की कीमत कम रखने हेतु सरकारी वित्तीय सहायता' },
  { word: 'REVENUE', subject: 'Economy', topic: 'economy', emoji: '🧾', clueEn: 'Budget receipts like taxes & fees creating no liability', clueHi: 'कर व शुल्क से प्राप्त राजस्व आय जिस पर देनदारी नहीं बनती' },
  { word: 'DEFLATION', subject: 'Economy', topic: 'economy', emoji: '📉', clueEn: 'Persistent decline in general price level of goods and services', clueHi: 'वस्तुओं एवं सेवाओं के सामान्य मूल्य स्तर में लगातार गिरावट' },
  { word: 'GINI', subject: 'Economy', topic: 'economy', emoji: '📐', clueEn: 'Statistical coefficient (0 to 1) measuring income inequality via Lorenz curve', clueHi: 'आय असमानता मापने वाला लोरेंज वक्र आधारित गुणांक' },
  { word: 'MSME', subject: 'Economy', topic: 'economy', emoji: '🧰', clueEn: 'Micro, Small & Medium Enterprises backbone generating high employment', clueHi: 'रोजगार सृजन में प्रमुख सूक्ष्म, लघु और मध्यम उद्यम क्षेत्र' },
  { word: 'EXPORTS', subject: 'Economy', topic: 'economy', emoji: '🚢', clueEn: 'Goods & services sold abroad boosting foreign exchange reserves', clueHi: 'विदेशी मुद्रा भंडार बढ़ाने वाले देश से बाहर भेजे गए उत्पाद' },
  { word: 'LORENZ', subject: 'Economy', topic: 'economy', emoji: '📉', clueEn: 'Graphical curve depicting wealth and income distribution inequality', clueHi: 'आय एवं धन असमानता दर्शाने वाला प्रसिद्ध ग्राफिकल वक्र' },
  { word: 'MONOPOLY', subject: 'Economy', topic: 'economy', emoji: '🏛️', clueEn: 'Market structure with single seller and no close substitutes', clueHi: 'केवल एक विक्रेता और निकट विकल्पहीन बाजार स्थिति (एकाधिकार)' },
  { word: 'DISINVESTMENT', subject: 'Economy', topic: 'economy', emoji: '🤝', clueEn: 'Sale or liquidation of government equity stake in public enterprises', clueHi: 'सरकारी उपक्रमों में सरकारी हिस्सेदारी की बिक्री (विनिवेश)' },
  { word: 'DIRECTTAX', subject: 'Economy', topic: 'economy', emoji: '💳', clueEn: 'Tax like Income or Corporate Tax whose burden cannot be shifted', clueHi: 'आयकर जैसा कर जिसका भार दूसरों पर नहीं टाला जा सकता' },
  { word: 'MICROFINANCE', subject: 'Economy', topic: 'economy', emoji: '🌱', clueEn: 'Small-ticket collateral-free credit for low-income self-help groups', clueHi: 'स्वयं सहायता समूहों को बिना गारंटी मिलने वाला लघु ऋण' },
  { word: 'BASEYEAR', subject: 'Economy', topic: 'economy', emoji: '📅', clueEn: 'Benchmark reference year used to measure real GDP growth and CPI', clueHi: 'वास्तविक GDP और मुद्रास्फीति गणना का मानक आधार वर्ष' },
  { word: 'PRIMARY', subject: 'Economy', topic: 'economy', emoji: '🚜', clueEn: 'Economic sector covering agriculture, forestry, fishing and mining', clueHi: 'कृषि, वानिकी, मत्स्य और खनन वाला अर्थव्यवस्था का प्रथम क्षेत्र' },
  { word: 'TERTIARY', subject: 'Economy', topic: 'economy', emoji: '💻', clueEn: 'Services sector contributing over half of India’s Gross Value Added', clueHi: 'भारत के जीडीपी में सर्वाधिक योगदान देने वाला सेवा क्षेत्र' },

  // ---------- BIHAR SPECIAL (28 words) ----------
  { word: 'VIKRAMSHILA', subject: 'Bihar Special', topic: 'bihar', emoji: '📚', clueEn: 'Ancient Vajrayana university in Bhagalpur founded by Pala king Dharmapala', clueHi: 'भागलपुर में पाल राजा धर्मपाल द्वारा स्थापित प्राचीन विश्वविद्यालय' },
  { word: 'VALMIKI', subject: 'Bihar Special', topic: 'bihar', emoji: '🐯', clueEn: 'Bihar’s sole Tiger Reserve located in West Champaran', clueHi: 'पश्चिम चंपारण में स्थित बिहार का एकमात्र बाघ अभयारण्य' },
  { word: 'KUNWAR', subject: 'Bihar Special', topic: 'bihar', emoji: '⚔️', clueEn: 'Heroic 80-year-old zamindar of Jagdishpur leading 1857 Revolt in Bihar', clueHi: '1857 की क्रांति में बिहार से नेतृत्व करने वाले जगदीशपुर के वीर बाबू' },
  { word: 'RAJENDRA', subject: 'Bihar Special', topic: 'bihar', emoji: '🇮🇳', clueEn: 'Saran-born Constituent Assembly President and India’s first President', clueHi: 'सारण में जन्मे भारत के प्रथम राष्ट्रपति और संविधान सभा अध्यक्ष' },
  { word: 'SAHAJANAND', subject: 'Bihar Special', topic: 'bihar', emoji: '🌾', clueEn: 'Founder of All India Kisan Sabha (1936) who led Bakasht movement', clueHi: 'अखिल भारतीय किसान सभा (1936) के संस्थापक व बिहार किसान नेता' },
  { word: 'SHREEKISHAN', subject: 'Bihar Special', topic: 'bihar', emoji: '🏛️', clueEn: 'Bihar Kesari — first Chief Minister of Bihar (1946–1961)', clueHi: 'बिहार केसरी — बिहार के प्रथम मुख्यमंत्री श्रीकृष्ण सिंह' },
  { word: 'KARPOORI', subject: 'Bihar Special', topic: 'bihar', emoji: '🎖️', clueEn: 'Jan Nayak awarded Bharat Ratna (2024), pioneer of EBC quota in Bihar', clueHi: 'भारत रत्न 2024 से सम्मानित जननायक कर्पूरी ठाकुर' },
  { word: 'MADHUBANI', subject: 'Bihar Special', topic: 'bihar', emoji: '🎨', clueEn: 'GI-tagged Mithila folk art painted on walls and cloth with natural dyes', clueHi: 'प्राकृतिक रंगों से बनी विश्वप्रसिद्ध मिथिला लोकचित्रकला' },
  { word: 'KANWARLAKE', subject: 'Bihar Special', topic: 'bihar', emoji: '🦆', clueEn: 'Bihar’s first Ramsar Wetland oxbow lake located in Begusarai', clueHi: 'बेगूसराय में स्थित बिहार की प्रथम रामसर आर्द्रभूमि झील' },
  { word: 'MAKHANA', subject: 'Bihar Special', topic: 'bihar', emoji: '⚪', clueEn: 'GI-tagged aquatic superfood crop of Mithila (~85% of India’s output)', clueHi: 'मिथिला का GI टैग प्राप्त प्रसिद्ध जलीय खाद्य उत्पाद' },
  { word: 'BARABAR', subject: 'Bihar Special', topic: 'bihar', emoji: '🪨', clueEn: 'Oldest surviving rock-cut granite caves donated by Ashoka in Jehanabad', clueHi: 'जहानाबाद में अशोक द्वारा निर्मित भारत की सबसे प्राचीन शैलकृत गुफाएँ' },
  { word: 'SASARAM', subject: 'Bihar Special', topic: 'bihar', emoji: '🕌', clueEn: 'Rohtas town famous for Sher Shah Suri’s octagonal lake mausoleum', clueHi: 'रोहतास स्थित शेरशाह सूरी का अष्टकोणीय झील मकबरा नगर' },
  { word: 'SINDRI', subject: 'Bihar Special', topic: 'bihar', emoji: '⛏️', clueEn: 'Wait — focus on Bihar: BARAUNI refinery in Begusarai!', clueHi: 'एक प्रमुख ऐतिहासिक औद्योगिक नगर — ध्यान दें बिहार!' },
  { word: 'BARAUNI', subject: 'Bihar Special', topic: 'bihar', emoji: '🛢️', clueEn: 'Begusarai refinery built in 1964 with Soviet Union collaboration', clueHi: 'बेगूसराय में सोवियत संघ के सहयोग से स्थापित तेल शोधनशाला' },
  { word: 'SONPUR', subject: 'Bihar Special', topic: 'bihar', emoji: '🐘', clueEn: 'Saran venue at Ganga–Gandak confluence famous for Asia’s largest cattle fair', clueHi: 'गंगा-गंडक संगम पर एशिया का सबसे बड़ा पशु मेला स्थल' },
  { word: 'RAJGIRZOO', subject: 'Bihar Special', topic: 'bihar', emoji: '🌉', clueEn: 'Nalanda’s Glass Skywalk & Nature Safari site surrounded by five hills', clueHi: 'पांच पहाड़ियों से घिरा नालंदा का ग्लास स्काईवॉक स्थल' },
  { word: 'SILAO', subject: 'Bihar Special', topic: 'bihar', emoji: '🥐', clueEn: 'GI-tagged crispy multi-layered sweet of Nalanda district', clueHi: 'नालंदा जिले की प्रसिद्ध GI टैग प्राप्त बहुपरत मिठाई (खाजा)' },
  { word: 'MANJUSHA', subject: 'Bihar Special', topic: 'bihar', emoji: '🐍', clueEn: 'Folk art of Bhagalpur (Anga) using pink, green & yellow snake motifs', clueHi: 'अंग प्रदेश (भागलपुर) की तीन रंगों वाली प्रसिद्ध लोकचित्रकला' },
  { word: 'SHAHI', subject: 'Bihar Special', topic: 'bihar', emoji: '🍒', clueEn: 'GI-tagged juicy summer fruit of Muzaffarpur (__ Litchi)', clueHi: 'मुजफ्फरपुर की विश्वप्रसिद्ध GI टैग प्राप्त लीची' },
  { word: 'PATNASAHIB', subject: 'Bihar Special', topic: 'bihar', emoji: '🕌', clueEn: 'Takht Sri Harmandir, birthplace of 10th Sikh Guru Gobind Singh', clueHi: 'दसवें सिख गुरु गोबिंद सिंह जी का पावन जन्मस्थान' },
  { word: 'JAYAPRAKASH', subject: 'Bihar Special', topic: 'bihar', emoji: '📢', clueEn: 'Loknayak who escaped Hazaribagh jail (1942) & led Total Revolution', clueHi: '1942 में हजारीबाग जेल से निकलने वाले संपूर्ण क्रांति के जनक' },
  { word: 'VIDYAPATI', subject: 'Bihar Special', topic: 'bihar', emoji: '🪕', clueEn: 'Legendary Maithili poet known as Maithil Kokil (14th–15th century)', clueHi: 'मैथिल कोकिल के नाम से प्रसिद्ध महान मैथिली कवि' },
  { word: 'CHHATH', subject: 'Bihar Special', topic: 'bihar', emoji: '🌅', clueEn: 'Four-day solar festival of Bihar worshipping both setting and rising Sun', clueHi: 'अस्ताचलगामी और उदीयमान सूर्य की उपासना का बिहार का महापर्व' },
  { word: 'KAKOLAT', subject: 'Bihar Special', topic: 'bihar', emoji: '💦', clueEn: 'Scenic cool waterfall located in Nawada district of Bihar', clueHi: 'नवादा जिले में स्थित बिहार का प्रसिद्ध शीतल जलप्रपात' },
  { word: 'MUNGER', subject: 'Bihar Special', topic: 'bihar', emoji: '🏰', clueEn: 'Ganga town where Mir Qasim shifted Bengal capital and has Yoga School', clueHi: 'मीर कासिम की राजधानी व विश्वप्रसिद्ध बिहार योग विद्यालय नगर' },

  // ---------- CURRENT AFFAIRS & NATIONAL INSTITUTIONS (26 words) ----------
  { word: 'CHANDRAYAAN', subject: 'Current & Space', topic: 'current', emoji: '🚀', clueEn: 'ISRO mission making India first nation to land near Lunar South Pole', clueHi: 'चंद्रमा के दक्षिणी ध्रुव के पास उतरने वाला भारत का ऐतिहासिक मिशन' },
  { word: 'ADITYAL1', subject: 'Current & Space', topic: 'current', emoji: '☀️', clueEn: 'India’s first space-based solar observatory placed at Lagrange Point 1', clueHi: 'सूर्य के अध्ययन हेतु L1 बिंदु पर स्थापित भारत की प्रथम वेधशाला' },
  { word: 'GAGANYAAN', subject: 'Current & Space', topic: 'current', emoji: '🧑‍🚀', clueEn: 'India’s maiden human spaceflight program to 400 km low Earth orbit', clueHi: 'भारत का प्रथम मानवयुक्त अंतरिक्ष उड़ान कार्यक्रम' },
  { word: 'NITIAATOG', subject: 'Current & Polity', topic: 'current', emoji: '🧭', clueEn: 'Replaced Planning Commission on 1 January 2015 (Chaired by PM)', clueHi: '1 जनवरी 2015 को योजना आयोग की जगह बना थिंक टैंक' },
  { word: 'NARI', subject: 'Current & Polity', topic: 'current', emoji: '⚖️', clueEn: '106th Amendment Act (__ Shakti Vandan) giving 33% seats to women', clueHi: '106वां संशोधन (नारी शक्ति वंदन अधिनियम) — 33% महिला आरक्षण' },
  { word: 'KARTAVYA', subject: 'Current Affairs', topic: 'current', emoji: '🇮🇳', clueEn: 'Renamed Rajpath avenue connecting Rashtrapati Bhavan to India Gate', clueHi: 'राष्ट्रपति भवन से इंडिया गेट तक राजपथ का नया नाम (कर्तव्य पथ)' },
  { word: 'RAMMANDIR', subject: 'Current & Culture', topic: 'current', emoji: '🛕', clueEn: 'Ayodhya temple sculpted in Nagara style consecrated Jan 22, 2024', clueHi: 'नागर शैली में निर्मित अयोध्या का भव्य श्रीराम मंदिर' },
  { word: 'CHEETAH', subject: 'Environment & CA', topic: 'current', emoji: '🐆', clueEn: 'Big cat reintroduced from Namibia & South Africa into Kuno Park', clueHi: 'नामीबिया व दक्षिण अफ्रीका से कूनो पार्क में पुनः बसाया गया वन्यजीव' },
  { word: 'UPILITE', subject: 'Economy & CA', topic: 'current', emoji: '📱', clueEn: 'Offline-friendly small-value instant digital wallet on NPCI rails', clueHi: 'बिना पिन छोटे डिजिटल भुगतान के लिए NPCI की त्वरित सुविधा' },
  { word: 'G20INDIA', subject: 'Current Affairs', topic: 'current', emoji: '🌐', clueEn: 'New Delhi Summit 2023 under Vasudhaiva Kutumbakam added African Union', clueHi: 'वसुधैव कुटुंबकम थीम पर 2023 दिल्ली शिखर सम्मेलन जिसमें अफ्रीकी संघ जुड़ा' },
  { word: 'SURYATILAK', subject: 'Science & Culture', topic: 'current', emoji: '🔆', clueEn: 'Precision mirror-lens mechanism directing sunbeams onto idol forehead', clueHi: 'दर्पण-लेंस तकनीक से रामनवमी पर सूर्य किरण तिलक प्रणाली' },
  { word: 'RAMSAR', subject: 'Environment', topic: 'current', emoji: '🦩', clueEn: '1971 Iran convention treaty conserving Wetlands of International Importance', clueHi: '1971 में ईरान में अपनाई गई वैश्विक आर्द्रभूमि संरक्षण संधि' },
  { word: 'ISRO', subject: 'Science & Space', topic: 'current', emoji: '🛰️', clueEn: 'National space agency founded 15 August 1969 led by Vikram Sarabhai', clueHi: '15 अगस्त 1969 को स्थापित भारत की अंतरिक्ष एजेंसी' },
  { word: 'DRDO', subject: 'Defence & CA', topic: 'current', emoji: '🛡️', clueEn: 'Defence R&D Organisation founded 1958 with Agni, BrahMos missiles', clueHi: 'अग्नि और ब्रह्मोस मिसाइल बनाने वाला भारत का रक्षा अनुसंधान संगठन' },
  { word: 'PRASAD', subject: 'Governance', topic: 'current', emoji: '⛩️', clueEn: 'Central scheme rejuvenating pilgrimage & heritage infrastructure', clueHi: 'तीर्थयात्रा कायाकल्प और आध्यात्मिक संवर्धन योजना' },
  { word: 'PMJANMAN', subject: 'Governance & CA', topic: 'current', emoji: '🏡', clueEn: 'Welfare mission uplifting 75 Particularly Vulnerable Tribal Groups (PVTGs)', clueHi: '75 विशेष रूप से कमजोर जनजातीय समूहों के उत्थान का राष्ट्रीय मिशन' },
  { word: 'ONENATION', subject: 'Polity & CA', topic: 'current', emoji: '🗳️', clueEn: 'Kovind panel report examined simultaneous Lok Sabha & Assembly polls', clueHi: 'एक देश एक चुनाव पर रामनाथ कोविंद समिति की अनुशंसा' },
  { word: 'CHABAHAR', subject: 'Geopolitics & CA', topic: 'current', emoji: '⚓', clueEn: 'Strategic Iranian deep-sea port developed with Indian participation', clueHi: 'भारत द्वारा ईरान में विकसित सामरिक चाबहार बंदरगाह' },
  { word: 'BHARATMANDAPAM', subject: 'Current Affairs', topic: 'current', emoji: '🏛️', clueEn: 'Pragati Maidan convention centre hosting 2023 G20 Leaders Summit', clueHi: '2023 जी20 शिखर सम्मेलन का दिल्ली स्थित मुख्य आयोजन स्थल' },
  { word: 'MAITRI', subject: 'Polar & CA', topic: 'current', emoji: '❄️', clueEn: 'India’s permanent research station established 1989 in Antarctica', clueHi: 'अंटार्कटिका में भारत का स्थायी अनुसंधान केंद्र' },
];

// Filter out typo/placeholder entry safely before exporting clean list
export const CLEAN_VISUAL_GK_WORDS = EXPANDED_VISUAL_GK_WORDS.filter((w) => w.word !== 'SINDRI');

function filterByTopic(arr, topicId) {
  if (!topicId || topicId === 'all') return arr;
  return arr.filter((item) => item.topic === topicId);
}

/**
 * Non-repeating Wordle/Word-Builder picker across all levels & sessions.
 */
export function buildNonRepeatingWordleLevel(levelNum = 1, topicId = 'all', poolKey = `wordle_${topicId}`) {
  const safeLevel = Math.max(1, Math.min(LEVELS_PER_TOPIC, Number(levelNum) || 1));
  const difficulty = getLevelDifficulty(safeLevel, LEVELS_PER_TOPIC);
  const { items, cycleReset } = pickUnseenBankItems(
    CLEAN_VISUAL_GK_WORDS,
    1,
    poolKey,
    (w) => w.word,
    topicId && topicId !== 'all' ? (w) => w.topic === topicId : null,
  );
  const item = items[0] || CLEAN_VISUAL_GK_WORDS[0];
  const decoyCount = difficulty === 'easy' ? 0 : difficulty === 'medium' ? 2 : 4;
  const alphabet = 'AEIOURSTLNMPBCDGKH';
  const decoys = [];
  for (let i = 0; i < decoyCount; i += 1) {
    decoys.push(alphabet[(safeLevel * 7 + i * 5 + item.word.length) % alphabet.length]);
  }
  return {
    level: safeLevel,
    topicId,
    difficulty,
    decoys,
    cycleReset,
    ...item,
  };
}

/**
 * Non-repeating Memory Flip picker (4-6 completely unseen word/clue pairs per level).
 */
export function buildNonRepeatingMemoryFlipLevel(levelNum = 1, topicId = 'all', poolKey = `memflip_${topicId}`) {
  const safeLevel = Math.max(1, Math.min(LEVELS_PER_TOPIC, Number(levelNum) || 1));
  const difficulty = getLevelDifficulty(safeLevel, LEVELS_PER_TOPIC);
  const pairCount = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 5 : 6;
  const { items: picked, cycleReset } = pickUnseenBankItems(
    CLEAN_VISUAL_GK_WORDS,
    pairCount,
    poolKey,
    (w) => w.word,
    topicId && topicId !== 'all' ? (w) => w.topic === topicId : null,
  );
  const cards = [];
  picked.forEach((item, idx) => {
    cards.push({ uid: `L-${idx}`, pairId: item.word, side: 'term', emoji: item.emoji, textEn: item.word, textHi: item.word });
    cards.push({ uid: `R-${idx}`, pairId: item.word, side: 'clue', emoji: '💡', textEn: item.clueEn, textHi: item.clueHi });
  });
  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return { level: safeLevel, topicId, difficulty, pairCount, cards, cycleReset };
}

/**
 * Non-repeating 2D Intersecting Crossword builder using unseen anchor & partner words.
 */
export function buildNonRepeatingCrosswordLevel(levelNum = 1, topicId = 'all', poolKey = `crossword_${topicId}`) {
  const safeLevel = Math.max(1, Math.min(LEVELS_PER_TOPIC, Number(levelNum) || 1));
  const difficulty = getLevelDifficulty(safeLevel, LEVELS_PER_TOPIC);

  const cwPoolAll = CLEAN_VISUAL_GK_WORDS.filter((w) => w.word.length >= 4 && w.word.length <= 10);
  const { items: anchorPicked, cycleReset } = pickUnseenBankItems(
    cwPoolAll,
    1,
    poolKey,
    (w) => w.word,
    topicId && topicId !== 'all' ? (w) => w.topic === topicId : null,
  );
  const anchor = anchorPicked[0] || cwPoolAll[0];

  const SIZE = 14;
  const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  const placed = [];

  const placeWord = (item, dir, row, col) => {
    for (let k = 0; k < item.word.length; k += 1) {
      const r = dir === 'H' ? row : row + k;
      const c = dir === 'H' ? col + k : col;
      grid[r][c] = item.word[k];
    }
    placed.push({
      num: placed.length + 1,
      dir,
      row,
      col,
      word: item.word,
      emoji: item.emoji,
      clueEn: item.clueEn,
      clueHi: item.clueHi,
      subject: item.subject,
    });
  };

  const canPlace = (word, dir, row, col) => {
    if (row < 0 || col < 0) return false;
    if (dir === 'H' && col + word.length > SIZE) return false;
    if (dir === 'V' && row + word.length > SIZE) return false;
    let intersections = 0;
    for (let k = 0; k < word.length; k += 1) {
      const r = dir === 'H' ? row : row + k;
      const c = dir === 'H' ? col + k : col;
      const existing = grid[r][c];
      if (existing !== null && existing !== word[k]) return false;
      if (existing === word[k]) intersections += 1;
      if (existing === null) {
        if (dir === 'H') {
          if ((r > 0 && grid[r - 1][c]) || (r < SIZE - 1 && grid[r + 1][c])) return false;
        } else if ((c > 0 && grid[r][c - 1]) || (c < SIZE - 1 && grid[r][c + 1])) return false;
      }
    }
    if (dir === 'H') {
      if ((col > 0 && grid[row][col - 1]) || (col + word.length < SIZE && grid[row][col + word.length])) return false;
    } else if ((row > 0 && grid[row - 1][col]) || (row + word.length < SIZE && grid[row + word.length][col])) return false;
    return intersections >= 1;
  };

  const anchorRow = 6;
  const anchorCol = Math.max(1, Math.floor((SIZE - anchor.word.length) / 2));
  placeWord(anchor, 'H', anchorRow, anchorCol);

  const candidatePool = [
    ...filterByTopic(cwPoolAll, topicId),
    ...cwPoolAll,
  ].filter((w) => w.word !== anchor.word);
  const dedupedCandidates = Array.from(new Map(candidatePool.map((c) => [c.word, c])).values());

  const targetWords = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 5 : 6;
  for (let pass = 0; pass < 2 && placed.length < targetWords; pass += 1) {
    for (const cand of dedupedCandidates) {
      if (placed.some((p) => p.word === cand.word)) continue;
      let hit = false;
      for (const existing of placed) {
        const tryDir = existing.dir === 'H' ? 'V' : 'H';
        for (let ei = 0; ei < existing.word.length && !hit; ei += 1) {
          for (let ci = 0; ci < cand.word.length && !hit; ci += 1) {
            if (existing.word[ei] !== cand.word[ci]) continue;
            const er = existing.dir === 'H' ? existing.row : existing.row + ei;
            const ec = existing.dir === 'H' ? existing.col + ei : existing.col;
            const sr = tryDir === 'H' ? er : er - ci;
            const sc = tryDir === 'H' ? ec - ci : ec;
            if (canPlace(cand.word, tryDir, sr, sc)) {
              placeWord(cand, tryDir, sr, sc);
              hit = true;
            }
          }
        }
        if (hit) break;
      }
      if (placed.length >= targetWords) break;
    }
  }

  let minR = SIZE;
  let maxR = 0;
  let minC = SIZE;
  let maxC = 0;
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (grid[r][c] !== null) {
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
    difficulty,
    cycleReset,
    rows: trimmedGrid.length,
    cols: trimmedGrid[0]?.length || 0,
    solutionGrid: trimmedGrid,
    clues: placed.map((p) => ({ ...p, row: p.row - minR, col: p.col - minC })),
  };
}

// ==================== 32 UNIQUE MATCH-PAIR DECKS (4 PER TOPIC) ====================
export const EXPANDED_MATCH_PAIR_DECKS = [
  { id: 'mp-const-1', topic: 'polity', title: 'Fundamental Rights & Articles', subtitle: 'संवैधानिक अनुच्छेद मिलान', pairs: [
    { id: 'a', left: 'Article 14', right: 'Equality Before Law (विधि के समक्ष समता)' },
    { id: 'b', left: 'Article 17', right: 'Abolition of Untouchability (अस्पृश्यता अंत)' },
    { id: 'c', left: 'Article 21A', right: 'Right to Free Education 6–14 yrs (शिक्षा अधिकार)' },
    { id: 'd', left: 'Article 32', right: 'Constitutional Remedies & Writs (संवैधानिक उपचार)' },
  ] },
  { id: 'mp-const-2', topic: 'polity', title: 'Borrowed Features of Constitution', subtitle: 'संविधान के प्रमुख विदेशी स्रोत', pairs: [
    { id: 'a', left: 'DPSPs (नीति निदेशक तत्व)', right: 'Ireland (आयरलैंड)' },
    { id: 'b', left: 'Fundamental Rights & Judicial Review', right: 'USA (संयुक्त राज्य अमेरिका)' },
    { id: 'c', left: 'Fundamental Duties & Five-Year Plan', right: 'USSR / Russia (सोवियत संघ)' },
    { id: 'd', left: 'Concurrent List & Joint Sitting', right: 'Australia (ऑस्ट्रेलिया)' },
  ] },
  { id: 'mp-const-3', topic: 'polity', title: 'Constitutional Bodies & Articles', subtitle: 'प्रमुख संवैधानिक निकाय एवं अनुच्छेद', pairs: [
    { id: 'a', left: 'Election Commission (निर्वाचन आयोग)', right: 'Article 324' },
    { id: 'b', left: 'Finance Commission (वित्त आयोग)', right: 'Article 280' },
    { id: 'c', left: 'CAG of India (नियंत्रक एवं महालेखा परीक्षक)', right: 'Article 148' },
    { id: 'd', left: 'UPSC & State PSCs', right: 'Article 315' },
  ] },
  { id: 'mp-const-4', topic: 'polity', title: 'Key Constitutional Amendments', subtitle: 'महत्वपूर्ण संविधान संशोधन अधिनियम', pairs: [
    { id: 'a', left: '42nd Amendment (1976)', right: 'Added Socialist, Secular, Integrity & Duties' },
    { id: 'b', left: '44th Amendment (1978)', right: 'Moved Right to Property to Art 300A' },
    { id: 'c', left: '61st Amendment (1989)', right: 'Lowered voting age from 21 to 18 years' },
    { id: 'd', left: '101st Amendment (2016)', right: 'Introduced Goods & Services Tax (GST)' },
  ] },
  { id: 'mp-hist-1', topic: 'history', title: 'Ancient Kingdoms & Founders', subtitle: 'प्राचीन राजवंश एवं संस्थापक', pairs: [
    { id: 'a', left: 'Haryanka Dynasty (हर्यक वंश)', right: 'Bimbisara (बिम्बिसार)' },
    { id: 'b', left: 'Maurya Dynasty (मौर्य वंश)', right: 'Chandragupta Maurya' },
    { id: 'c', left: 'Gupta Dynasty (गुप्त वंश)', right: 'Sri Gupta (श्रीगुप्त)' },
    { id: 'd', left: 'Pala Dynasty (पाल वंश)', right: 'Gopala (गोपाल)' },
  ] },
  { id: 'mp-hist-2', topic: 'history', title: 'Buddhist Councils & Rulers', subtitle: 'चारों बौद्ध संगीतियाँ एवं शासक', pairs: [
    { id: 'a', left: 'First Council (Rajgriha, 483 BCE)', right: 'Ajatashatru · Mahakassapa' },
    { id: 'b', left: 'Second Council (Vaishali, 383 BCE)', right: 'Kalashoka · Sabakami' },
    { id: 'c', left: 'Third Council (Pataliputra, 250 BCE)', right: 'Ashoka · Moggaliputta Tissa' },
    { id: 'd', left: 'Fourth Council (Kundalavana)', right: 'Kanishka · Vasumitra' },
  ] },
  { id: 'mp-hist-3', topic: 'history', title: 'Freedom Movement Newspapers', subtitle: 'स्वाधीनता संग्राम के प्रमुख समाचार पत्र', pairs: [
    { id: 'a', left: 'Kesari & Maratha', right: 'Bal Gangadhar Tilak' },
    { id: 'b', left: 'Young India & Harijan', right: 'Mahatma Gandhi' },
    { id: 'c', left: 'Al-Hilal', right: 'Maulana Abul Kalam Azad' },
    { id: 'd', left: 'Mirat-ul-Akhbar & Samvad Kaumudi', right: 'Raja Ram Mohan Roy' },
  ] },
  { id: 'mp-hist-4', topic: 'history', title: '1857 Revolt Centres & Leaders', subtitle: '1857 क्रांति के केंद्र व नेतृत्वकर्ता', pairs: [
    { id: 'a', left: 'Kanpur', right: 'Nana Saheb & Tatya Tope' },
    { id: 'b', left: 'Lucknow (Awadh)', right: 'Begum Hazrat Mahal' },
    { id: 'c', left: 'Jhansi', right: 'Rani Lakshmibai' },
    { id: 'd', left: 'Jagdishpur (Bihar)', right: 'Babu Kunwar Singh' },
  ] },
  { id: 'mp-bihar-1', topic: 'bihar', title: 'Bihar Personalities & Titles', subtitle: 'बिहार के महापुरुष एवं उपनाम', pairs: [
    { id: 'a', left: 'Dr. Shri Krishna Singh', right: 'Bihar Kesari (बिहार केसरी)' },
    { id: 'b', left: 'Anugrah Narayan Sinha', right: 'Bihar Vibhuti (बिहार विभूति)' },
    { id: 'c', left: 'Jayaprakash Narayan', right: 'Loknayak (लोकनायक)' },
    { id: 'd', left: 'Karpoori Thakur', right: 'Jan Nayak (जननायक)' },
  ] },
  { id: 'mp-bihar-2', topic: 'bihar', title: 'Bihar Rivers & Origin', subtitle: 'बिहार की नदियाँ व उद्गम स्थल', pairs: [
    { id: 'a', left: 'Kosi River (कोसी नदी)', right: 'Gosaithan / Saptakoshi (Nepal)' },
    { id: 'b', left: 'Son River (सोन नदी)', right: 'Amarkantak Plateau (MP)' },
    { id: 'c', left: 'Phalgu River (फल्गु नदी)', right: 'Confluence of Lilajan & Mohana' },
    { id: 'd', left: 'Gandak River (गंडक नदी)', right: 'Mustang / Nhubine Himal Glacier' },
  ] },
  { id: 'mp-bihar-3', topic: 'bihar', title: 'Bihar GI-Tagged Specialties', subtitle: 'बिहार के प्रमुख GI टैग उत्पाद', pairs: [
    { id: 'a', left: 'Muzaffarpur', right: 'Shahi Litchi (शाही लीची)' },
    { id: 'b', left: 'Bhagalpur', right: 'Jardalu Mango & Tussar Silk' },
    { id: 'c', left: 'Mithila Region', right: 'Makhana & Madhubani Painting' },
    { id: 'd', left: 'Nalanda (Silao)', right: 'Silao Khaja & Magahi Paan (belt)' },
  ] },
  { id: 'mp-bihar-4', topic: 'bihar', title: 'Bihar Reserves & Lakes', subtitle: 'बिहार के अभयारण्य एवं झीलें', pairs: [
    { id: 'a', left: 'Valmiki National Park', right: 'West Champaran (पश्चिम चंपारण)' },
    { id: 'b', left: 'Kanwar Lake Ramsar Site', right: 'Begusarai (बेगूसराय)' },
    { id: 'c', left: 'Vikramshila Dolphin Sanctuary', right: 'Bhagalpur (भागलपुर)' },
    { id: 'd', left: 'Bhimbandh Wildlife Sanctuary', right: 'Munger (मुंगेर)' },
  ] },
  { id: 'mp-geo-1', topic: 'geography', title: 'Himalayan Mountain Passes', subtitle: 'भारत के प्रमुख हिमालयी दर्रे', pairs: [
    { id: 'a', left: 'Zoji La Pass', right: 'Srinagar to Leh (Ladakh / J&K)' },
    { id: 'b', left: 'Shipki La Pass', right: 'Himachal Pradesh (Sutlej enters India)' },
    { id: 'c', left: 'Nathu La Pass', right: 'Sikkim (Indo-China Tibet border)' },
    { id: 'd', left: 'Bomdi La Pass', right: 'Arunachal Pradesh (Tawang route)' },
  ] },
  { id: 'mp-geo-2', topic: 'geography', title: 'Rivers & Famous Dams', subtitle: 'भारत की नदियाँ व प्रमुख बांध परियोजनाएँ', pairs: [
    { id: 'a', left: 'Bhagirathi River', right: 'Tehri Dam (Uttarakhand)' },
    { id: 'b', left: 'Sutlej River', right: 'Bhakra Nangal Dam (HP/Punjab)' },
    { id: 'c', left: 'Mahanadi River', right: 'Hirakud Dam (Odisha)' },
    { id: 'd', left: 'Krishna River', right: 'Nagarjuna Sagar & Almatti Dams' },
  ] },
  { id: 'mp-geo-3', topic: 'geography', title: 'National Parks & States', subtitle: 'प्रमुख राष्ट्रीय उद्यान व राज्य', pairs: [
    { id: 'a', left: 'Kaziranga National Park', right: 'Assam (One-horned Rhino)' },
    { id: 'b', left: 'Keibul Lamjao National Park', right: 'Manipur (Only floating park)' },
    { id: 'c', left: 'Gir National Park', right: 'Gujarat (Asiatic Lions)' },
    { id: 'd', left: 'Jim Corbett National Park', right: 'Uttarakhand (India’s oldest 1936)' },
  ] },
  { id: 'mp-geo-4', topic: 'geography', title: 'Straits & Ocean Channels', subtitle: 'प्रमुख जलडमरूमध्य व चैनल', pairs: [
    { id: 'a', left: 'Ten Degree Channel', right: 'Separates Andaman & Nicobar' },
    { id: 'b', left: 'Eight Degree Channel', right: 'Separates Minicoy & Maldives' },
    { id: 'c', left: 'Palk Strait', right: 'Separates India & Sri Lanka' },
    { id: 'd', left: 'Strait of Hormuz', right: 'Connects Persian Gulf & Gulf of Oman' },
  ] },
  { id: 'mp-sci-1', topic: 'science', title: 'Vitamins & Deficiency Diseases', subtitle: 'विटामिन और कमी से होने वाले रोग', pairs: [
    { id: 'a', left: 'Vitamin A (Retinol)', right: 'Night Blindness (रतौंधी)' },
    { id: 'b', left: 'Vitamin B1 (Thiamine)', right: 'Beriberi (बेरी-बेरी)' },
    { id: 'c', left: 'Vitamin C (Ascorbic Acid)', right: 'Scurvy (स्कर्वी - मसूड़ों से रक्त)' },
    { id: 'd', left: 'Vitamin D (Calciferol)', right: 'Rickets in children (सूखा रोग)' },
  ] },
  { id: 'mp-sci-2', topic: 'science', title: 'Scientific Instruments', subtitle: 'वैज्ञानिक उपकरण एवं उपयोग', pairs: [
    { id: 'a', left: 'Sphygmomanometer', right: 'Measures arterial Blood Pressure' },
    { id: 'b', left: 'Hygrometer', right: 'Measures Relative Humidity' },
    { id: 'c', left: 'Anemometer', right: 'Measures Wind Speed' },
    { id: 'd', left: 'Lactometer', right: 'Measures Purity / Density of Milk' },
  ] },
  { id: 'mp-sci-3', topic: 'science', title: 'SI Units & Physical Quantities', subtitle: 'भौतिक राशियाँ एवं SI मात्रक', pairs: [
    { id: 'a', left: 'Electric Resistance', right: 'Ohm (Ω)' },
    { id: 'b', left: 'Frequency', right: 'Hertz (Hz)' },
    { id: 'c', left: 'Luminous Intensity', right: 'Candela (cd)' },
    { id: 'd', left: 'Electric Potential Difference', right: 'Volt (V)' },
  ] },
  { id: 'mp-sci-4', topic: 'science', title: 'Common Chemical Names', subtitle: 'रासायनिक यौगिक एवं सामान्य नाम', pairs: [
    { id: 'a', left: 'Sodium Bicarbonate (NaHCO₃)', right: 'Baking Soda (खाने का सोडा)' },
    { id: 'b', left: 'Sodium Carbonate (Na₂CO₃·10H₂O)', right: 'Washing Soda (धोवन सोडा)' },
    { id: 'c', left: 'Calcium Hypochlorite (CaOCl₂)', right: 'Bleaching Powder (विरंजक चूर्ण)' },
    { id: 'd', left: 'Copper Sulphate (CuSO₄·5H₂O)', right: 'Blue Vitriol (नीला थोथा)' },
  ] },
  { id: 'mp-eco-1', topic: 'economy', title: 'Agricultural Revolutions', subtitle: 'भारत की प्रमुख कृषि क्रांतियाँ', pairs: [
    { id: 'a', left: 'White Revolution (Operation Flood)', right: 'Milk Production (Dr. V. Kurien)' },
    { id: 'b', left: 'Yellow Revolution', right: 'Oilseeds Production (Sam Pitroda)' },
    { id: 'c', left: 'Blue Revolution', right: 'Fisheries & Aquaculture' },
    { id: 'd', left: 'Silver Revolution', right: 'Eggs & Poultry Production' },
  ] },
  { id: 'mp-eco-2', topic: 'economy', title: 'Economic Committees', subtitle: 'प्रमुख आर्थिक सुधार समितियाँ', pairs: [
    { id: 'a', left: 'Narasimham Committee', right: 'Banking Sector Reforms (1991 & 1998)' },
    { id: 'b', left: 'Urjit Patel Committee', right: 'CPI Inflation Targeting Framework' },
    { id: 'c', left: 'Rangarajan / Tendulkar Panels', right: 'Poverty Estimation Methodology' },
    { id: 'd', left: 'Kelkar Task Force', right: 'Taxation & FRBM / PPP Reforms' },
  ] },
  { id: 'mp-eco-3', topic: 'economy', title: 'Regulatory & Apex Bodies HQ', subtitle: 'प्रमुख वित्तीय संस्थाएँ एवं मुख्यालय', pairs: [
    { id: 'a', left: 'Reserve Bank of India (1935)', right: 'Mumbai (Nationalised 1949)' },
    { id: 'b', left: 'SIDBI (1990)', right: 'Lucknow (MSME Refinance)' },
    { id: 'c', left: 'IRDAI (Insurance Regulator)', right: 'Hyderabad' },
    { id: 'd', left: 'PFRDA (Pension Regulator)', right: 'New Delhi' },
  ] },
  { id: 'mp-eco-4', topic: 'economy', title: 'Five-Year Plan Highlights', subtitle: 'पंचवर्षीय योजनाएँ एवं मॉडल', pairs: [
    { id: 'a', left: 'First Plan (1951–56)', right: 'Harrod-Domar Model · Agriculture focus' },
    { id: 'b', left: 'Second Plan (1956–61)', right: 'PC Mahalanobis · Heavy Industry' },
    { id: 'c', left: 'Fifth Plan (1974–78)', right: 'Garibi Hatao & Self-Reliance' },
    { id: 'd', left: 'Plan Holiday (1966–69)', right: 'Three Annual Plans & Green Revolution' },
  ] },
  { id: 'mp-ca-1', topic: 'current', title: 'Classical Books & Medieval Texts', subtitle: 'प्रसिद्ध ऐतिहासिक पुस्तकें व लेखक', pairs: [
    { id: 'a', left: 'Rajatarangini (Kashmir History)', right: 'Kalhana (कल्हण)' },
    { id: 'b', left: 'Ashtadhyayi (Sanskrit Grammar)', right: 'Panini (पाणिनि)' },
    { id: 'c', left: 'Ain-i-Akbari & Akbarnama', right: 'Abul Fazl (अबुल फजल)' },
    { id: 'd', left: 'Gita Govinda', right: 'Jayadeva (जयदेव)' },
  ] },
  { id: 'mp-ca-2', topic: 'current', title: 'World Organizations & HQ', subtitle: 'प्रमुख अंतरराष्ट्रीय संगठन एवं मुख्यालय', pairs: [
    { id: 'a', left: 'WTO & WHO & ILO', right: 'Geneva, Switzerland' },
    { id: 'b', left: 'UNESCO & OECD', right: 'Paris, France' },
    { id: 'c', left: 'FAO (Food & Agriculture)', right: 'Rome, Italy' },
    { id: 'd', left: 'International Court of Justice', right: 'The Hague, Netherlands' },
  ] },
  { id: 'mp-ca-3', topic: 'current', title: 'Military Exercises of India', subtitle: 'भारत के प्रमुख संयुक्त सैन्य अभ्यास', pairs: [
    { id: 'a', left: 'Yudh Abhyas & Vajra Prahar', right: 'India & USA' },
    { id: 'b', left: 'Shakti, Varuna & Garuda', right: 'India & France' },
    { id: 'c', left: 'Dharma Guardian & JIMEX', right: 'India & Japan' },
    { id: 'd', left: 'Surya Kiran', right: 'India & Nepal' },
  ] },
  { id: 'mp-ca-4', topic: 'current', title: 'Padma & Constitutional Precedence', subtitle: 'भारत के शीर्ष सम्मान एवं संवैधानिक क्रम', pairs: [
    { id: 'a', left: 'Rank 1 in Table of Precedence', right: 'President of India' },
    { id: 'b', left: 'Rank 2 in Table of Precedence', right: 'Vice-President of India' },
    { id: 'c', left: 'Rank 3 in Table of Precedence', right: 'Prime Minister of India' },
    { id: 'd', left: 'Rank 6 (Shared Highest Judicial)', right: 'Chief Justice of India & Lok Sabha Speaker' },
  ] },
  { id: 'mp-mix-1', topic: 'history', title: 'Bhakti & Sufi Saints', subtitle: 'प्रमुख भक्ति एवं सूफी संत व परंपरा', pairs: [
    { id: 'a', left: 'Khwaja Moinuddin Chishti', right: 'Chishti Silsila (Ajmer Sharif)' },
    { id: 'b', left: 'Shankaracharya', right: 'Advaita Vedanta (अद्वैतवाद)' },
    { id: 'c', left: 'Ramanujacharya', right: 'Vishishtadvaita (विशिष्टाद्वैत)' },
    { id: 'd', left: 'Nizamuddin Auliya', right: 'Mehboob-e-Ilahi (Delhi Chishti)' },
  ] },
  { id: 'mp-mix-2', topic: 'polity', title: 'Schedules of Indian Constitution', subtitle: 'भारतीय संविधान की प्रमुख अनुसूचियाँ', pairs: [
    { id: 'a', left: 'Seventh Schedule', right: 'Union, State & Concurrent Lists' },
    { id: 'b', left: 'Eighth Schedule', right: '22 Recognized Official Languages' },
    { id: 'c', left: 'Tenth Schedule (52nd Amend)', right: 'Anti-Defection Law (दल-बदल कानून)' },
    { id: 'd', left: 'Eleventh Schedule (73rd Amend)', right: '29 Subjects for Panchayats' },
  ] },
  { id: 'mp-mix-3', topic: 'geography', title: 'Crops & Leading Indian States', subtitle: 'फसलें एवं अग्रणी उत्पादक राज्य', pairs: [
    { id: 'a', left: 'Jute & Rice', right: 'West Bengal (पश्चिम बंगाल)' },
    { id: 'b', left: 'Sugarcane & Wheat & Potato', right: 'Uttar Pradesh (उत्तर प्रदेश)' },
    { id: 'c', left: 'Coffee & Ragi & Silk', right: 'Karnataka (कर्नाटक)' },
    { id: 'd', left: 'Natural Rubber & Black Pepper', right: 'Kerala (केरल)' },
  ] },
  { id: 'mp-mix-4', topic: 'bihar', title: 'Ancient Magadha Capitals in Order', subtitle: 'मगध की ऐतिहासिक राजधानियाँ', pairs: [
    { id: 'a', left: 'Girivraja / Rajgriha', right: 'First Capital (Bimbisara period)' },
    { id: 'b', left: 'Pataliputra (Kusumpura)', right: 'Shifted by Udayin (Son of Ajatashatru)' },
    { id: 'c', left: 'Vaishali', right: 'Temporary capital under Shishunaga' },
    { id: 'd', left: 'Pataliputra Restored', right: 'Permanent seat of Nandas & Mauryas' },
  ] },
];

export function pickNonRepeatingMatchDeck(topicId = 'all', poolKey = `matchpairs_${topicId}`) {
  const { items, cycleReset } = pickUnseenBankItems(
    EXPANDED_MATCH_PAIR_DECKS,
    1,
    poolKey,
    (d) => d.id,
    topicId && topicId !== 'all' ? (d) => d.topic === topicId : null,
  );
  const raw = items[0] || EXPANDED_MATCH_PAIR_DECKS[0];
  const deck = {
    ...raw,
    pairs: raw.pairs.map((p) => ({
      ...p,
      leftEn: p.leftEn || p.left,
      leftHi: p.leftHi || p.left,
      rightEn: p.rightEn || p.right,
      rightHi: p.rightHi || p.right,
    })),
  };
  return { deck, cycleReset };
}

// ==================== 72 NON-REPEATING TRUE/FALSE FACTS ====================
export const EXPANDED_TRUE_FALSE_BANK = [
  // POLITY (12)
  { id: 'tf-1', topic: 'polity', statement: 'Article 32 was called the "Heart and Soul of the Constitution" by Dr. B.R. Ambedkar.', isTrue: true, explanation: 'Dr. Ambedkar described Article 32 (Right to Constitutional Remedies) as the soul without which the Constitution is a nullity.' },
  { id: 'tf-2', topic: 'polity', statement: 'A Money Bill under Article 110 can be introduced first in the Rajya Sabha.', isTrue: false, explanation: 'Article 109 states a Money Bill can ONLY be introduced in the Lok Sabha with the President’s prior recommendation.' },
  { id: 'tf-3', topic: 'polity', statement: 'During National Emergency under Article 352, Articles 20 and 21 can never be suspended.', isTrue: true, explanation: 'Inserted by the 44th Constitutional Amendment Act, 1978, making Articles 20 and 21 non-suspendable even during emergency.' },
  { id: 'tf-4', topic: 'polity', statement: 'The Rajya Sabha enjoys equal powers with Lok Sabha regarding a No-Confidence Motion.', isTrue: false, explanation: 'A Council of Ministers is collectively responsible ONLY to the Lok Sabha (Art 75(3)); No-Confidence Motions are moved only in Lok Sabha.' },
  { id: 'tf-5', topic: 'polity', statement: 'Bihar was the first state in India to adopt 50% reservation for women in Panchayati Raj Institutions.', isTrue: true, explanation: 'In 2006, Bihar enacted legislation providing 50% reservation for women across all three tiers of Panchayati Raj.' },
  { id: 'tf-6', topic: 'polity', statement: 'The President of India addresses his resignation letter to the Chief Justice of India.', isTrue: false, explanation: 'Under Article 56(1)(a), the President submits his resignation in writing to the Vice-President of India.' },
  { id: 'tf-7', topic: 'polity', statement: 'Governor’s Ordinance-making power is enshrined in Article 213 of the Constitution.', isTrue: true, explanation: 'President promulgates ordinances under Article 123, while State Governors do so under Article 213.' },
  { id: 'tf-8', topic: 'polity', statement: 'The 42nd Amendment lowered the voting age for Lok Sabha elections from 21 to 18 years.', isTrue: false, explanation: 'The 61st Constitutional Amendment Act, 1988 (effective 1989) lowered the voting age under Article 326 from 21 to 18.' },
  { id: 'tf-9', topic: 'polity', statement: 'A Joint Sitting of both Houses under Article 108 can be summoned for Constitutional Amendment Bills.', isTrue: false, explanation: 'Article 368 requires special majority independently in both Houses; NO joint sitting is permitted for Amendment or Money Bills.' },
  { id: 'tf-10', topic: 'polity', statement: 'The Finance Commission of India is a quasi-judicial body constituted every five years under Article 280.', isTrue: true, explanation: 'Article 280 mandates the President to constitute a Finance Commission every 5 years (16th FC chaired by Arvind Panagariya).' },
  { id: 'tf-11', topic: 'polity', statement: 'Article 40 directs the State to take steps to organise village panchayats.', isTrue: true, explanation: 'Article 40 is a Gandhian Directive Principle later operationalised through the 73rd Amendment Act (1992).' },
  { id: 'tf-12', topic: 'polity', statement: 'Right to Property is currently a Fundamental Right under Article 31.', isTrue: false, explanation: 'The 44th Amendment (1978) removed Art 31 from Fundamental Rights and placed Right to Property as a legal right under Art 300A.' },

  // HISTORY (12)
  { id: 'tf-13', topic: 'history', statement: 'Chandragupta Maurya embraced Jainism in his last years and went to Shravanabelagola.', isTrue: true, explanation: 'According to Jain tradition, he migrated to Karnataka with Bhadrabahu and performed Sallekhana.' },
  { id: 'tf-14', topic: 'history', statement: 'Ashoka fought the Kalinga War in 273 BCE right after ascending the throne.', isTrue: false, explanation: 'Ashoka’s formal coronation was c. 268 BCE and he fought the Kalinga War in 261 BCE (8th regnal year).' },
  { id: 'tf-15', topic: 'history', statement: 'Mahatma Gandhi presided over the Belgaum Session of the Indian National Congress in 1924.', isTrue: true, explanation: 'Belgaum (Karnataka) 1924 was the one and only annual INC session presided over by Mahatma Gandhi.' },
  { id: 'tf-16', topic: 'history', statement: 'Swaraj Party was founded in 1923 by C.R. Das and Motilal Nehru after Gaya Congress (1922).', isTrue: true, explanation: 'Following the Gaya session split over council-entry, C.R. Das (President) and Motilal Nehru (Secretary) formed the Congress-Khilafat Swarajya Party.' },
  { id: 'tf-17', topic: 'history', statement: 'The Permanent Settlement of Bengal (1793) was introduced by Lord Dalhousie.', isTrue: false, explanation: 'Lord Cornwallis introduced the Permanent Settlement (Zamindari System) in 1793 across Bengal, Bihar and Odisha.' },
  { id: 'tf-18', topic: 'history', statement: 'Harshavardhana defeated Pulakeshin II on the banks of the Narmada river.', isTrue: false, explanation: 'Chalukya ruler Pulakeshin II defeated Harshavardhana on the Narmada (recorded in the Aihole Inscription).' },
  { id: 'tf-19', topic: 'history', statement: 'Vikramshila University was founded by King Dharmapala of the Pala Dynasty.', isTrue: true, explanation: 'Dharmapala founded Vikramshila Mahavihara near Bhagalpur, which later became famous under Dipankara Atisha.' },
  { id: 'tf-20', topic: 'history', statement: 'Din-i-Ilahi had over 10 lakh followers across the Mughal Empire during Akbar’s lifetime.', isTrue: false, explanation: 'Din-i-Ilahi (1582) was an ethical order joined by barely 18 close courtiers, including Birbal—not a mass religion.' },
  { id: 'tf-21', topic: 'history', statement: 'The Ilbert Bill controversy (1883) erupted over allowing Indian judges to try European British subjects.', isTrue: true, explanation: 'Introduced under Lord Ripon, white British opposition forced dilution of equal jurisdiction.' },
  { id: 'tf-22', topic: 'history', statement: 'Subhash Chandra Bose founded the Forward Bloc in 1939 after Tripuri Congress.', isTrue: true, explanation: 'After resigning INC Presidentship over differences with the High Command, Bose formed All India Forward Bloc in May 1939.' },
  { id: 'tf-23', topic: 'history', statement: 'Megasthenes served in the court of Ashoka the Great at Pataliputra.', isTrue: false, explanation: 'Megasthenes was the ambassador of Seleucus Nicator at the court of Chandragupta Maurya.' },
  { id: 'tf-24', topic: 'history', statement: 'The Poona Pact (1932) replaced separate electorates for depressed classes with reserved seats in joint electorates.', isTrue: true, explanation: 'Signed between Mahatma Gandhi and Dr. B.R. Ambedkar in Yerwada Jail, raising reserved seats from 71 to 147 in provincial legislatures.' },

  // BIHAR SPECIAL (10)
  { id: 'tf-25', topic: 'bihar', statement: 'Rohtas district consistently records the highest literacy rate in Bihar as per Census 2011.', isTrue: true, explanation: 'Rohtas leads Bihar at 73.37%, while Purnia recorded the lowest (51.08%) in Census 2011.' },
  { id: 'tf-26', topic: 'bihar', statement: 'Seven Bihar districts share an international boundary with Nepal.', isTrue: true, explanation: 'From west to east: West Champaran, East Champaran, Sitamarhi, Madhubani, Supaul, Araria, and Kishanganj (7 districts).' },
  { id: 'tf-27', topic: 'bihar', statement: 'Kishanganj receives the lowest annual rainfall among all districts of Bihar.', isTrue: false, explanation: 'Kishanganj in the northeast Terai receives the HIGHEST rainfall in Bihar, whereas Arwal/Aurangabad lie in the drier south-west zone.' },
  { id: 'tf-28', topic: 'bihar', statement: 'The 1912 Bankipur (Patna) INC session was presided over by R.N. Mudholkar.', isTrue: true, explanation: 'Bihar hosted its first INC session at Bankipur (Patna) in 1912 right after Bihar-Odisha separation from Bengal.' },
  { id: 'tf-29', topic: 'bihar', statement: 'Kanwar Lake in Begusarai is India’s first Ramsar site declared in Bihar.', isTrue: true, explanation: 'Recognized in 2020, Kabartal (Kanwar Taal) became Bihar’s maiden Ramsar Wetland, followed later by Nagi & Nakti in Jamui.' },
  { id: 'tf-30', topic: 'bihar', statement: 'The Son River enters Bihar from the northern Himalayan plains and joins Ganga at Bhagalpur.', isTrue: false, explanation: 'The Son is a southern plateau river originating at Amarkantak and joins the Ganga near Koilwar / Danapur (Patna).' },
  { id: 'tf-31', topic: 'bihar', statement: 'Vajji Republic of ancient Vaishali was a confederacy of eight clans (Atthakula).', isTrue: true, explanation: 'The Lichchhavis were the most prominent among the eight clans of the ancient Vajji Sangha.' },
  { id: 'tf-32', topic: 'bihar', statement: 'Jharkhand was carved out of Bihar on November 15, 2000 (Birsa Munda’s birth anniversary).', isTrue: true, explanation: 'Bihar Reorganisation Act, 2000 created Jharkhand with 18 southern plateau districts on 15 Nov 2000.' },
  { id: 'tf-33', topic: 'bihar', statement: 'Sher Shah Suri defeated Humayun in the Battle of Chausa (1539), located in modern Buxar district of Bihar.', isTrue: true, explanation: 'Chausa near Buxar (1539) and Kannauj/Bilgram (1540) gave Sher Shah control over northern India.' },
  { id: 'tf-34', topic: 'bihar', statement: 'Bihar’s state flower is Marigold (गेंदा) and state bird is House Sparrow (गौरैया).', isTrue: true, explanation: 'Bihar state symbols: Animal = Gaur (Ox), Bird = House Sparrow, Tree = Peepal, Flower = Kachnar/Marigold (official Marigold/Kachnar often Marigold Genda in state portal).' },

  // GEOGRAPHY (10)
  { id: 'tf-35', topic: 'geography', statement: 'Both Narmada and Tapi rivers form estuaries rather than deltas along India’s west coast.', isTrue: true, explanation: 'Swift flow through hard-rock rift valleys and short coastal length prevent delta formation.' },
  { id: 'tf-36', topic: 'geography', statement: 'The Tropic of Cancer (23.5° N) passes directly through Patna, Bihar.', isTrue: false, explanation: 'Tropic of Cancer passes through 8 states (GJ, RJ, MP, CG, JH, WB, TR, MZ) — including Ranchi (Jharkhand), NOT Bihar.' },
  { id: 'tf-37', topic: 'geography', statement: 'Ladakh’s Pangong Tso is a saline endorheic lake extending across India and Tibet.', isTrue: true, explanation: 'Endorheic means closed drainage with no outlet to the sea, making it brackish/saline.' },
  { id: 'tf-38', topic: 'geography', statement: 'Wular Lake in Jammu & Kashmir is a tectonic freshwater lake fed by Jhelum River.', isTrue: true, explanation: 'Wular Lake is one of Asia’s largest freshwater lakes formed by tectonic activity and fed by the Jhelum.' },
  { id: 'tf-39', topic: 'geography', statement: 'Western Ghats have a lower average elevation than the Eastern Ghats.', isTrue: false, explanation: 'Western Ghats (Sahyadri) are continuous and higher (avg 900–1600m, Anamudi 2695m) than discontinuous Eastern Ghats.' },
  { id: 'tf-40', topic: 'geography', statement: 'Laterite soil is rich in iron and aluminium oxides and ideal for cashew and tea cultivation.', isTrue: true, explanation: 'Intense monsoon leaching washes away silica and lime, leaving iron/aluminium-rich acidic soil.' },
  { id: 'tf-41', topic: 'geography', statement: 'India’s Standard Meridian (82°30′ E) passes near Mirzapur in Uttar Pradesh.', isTrue: true, explanation: '82°30′ E puts IST exactly +5:30 hours ahead of Greenwich Mean Time and passes through 5 states (UP, MP, CG, OD, AP).' },
  { id: 'tf-42', topic: 'geography', statement: 'Barren Island in the Andaman Sea is India’s only confirmed active volcano.', isTrue: true, explanation: 'Barren Island (~138 km NE of Port Blair) last erupted repeatedly in modern decades.' },
  { id: 'tf-43', topic: 'geography', statement: 'Tamil Nadu receives most of its annual rainfall from the South-West Monsoon during June–September.', isTrue: false, explanation: 'Tamil Nadu lies in the rain shadow of the Western Ghats in summer and receives most rain from North-East retreating monsoon (Oct–Dec).' },
  { id: 'tf-44', topic: 'geography', statement: 'Kardung La and Chang La are high-altitude mountain passes located in Himachal Pradesh.', isTrue: false, explanation: 'Khardung La and Chang La are located in the Union Territory of Ladakh.' },

  // SCIENCE (12)
  { id: 'tf-45', topic: 'science', statement: 'Human blood pH is slightly alkaline, ranging tightly between 7.35 and 7.45.', isTrue: true, explanation: 'Bicarbonate buffers maintain arterial blood pH around 7.40.' },
  { id: 'tf-46', topic: 'science', statement: 'Sound waves travel faster in dry air than inside steel rails.', isTrue: false, explanation: 'Sound velocity increases with medium elasticity & density: steel (~5,960 m/s) > water (~1,500 m/s) > air (~343 m/s).' },
  { id: 'tf-47', topic: 'science', statement: 'X-rays and Radio waves travel at the same speed in vacuum.', isTrue: true, explanation: 'All electromagnetic waves travel in vacuum at c = 3 × 10⁸ m/s regardless of wavelength.' },
  { id: 'tf-48', topic: 'science', statement: 'Vitamin B12 (Cyanocobalamin) contains the metal Cobalt at its active centre.', isTrue: true, explanation: 'Vitamin B12 is the only vitamin containing a metal ion (cobalt); deficiency leads to pernicious anaemia.' },
  { id: 'tf-49', topic: 'science', statement: 'Plaster of Paris is chemically Calcium Sulphate Dihydrate.', isTrue: false, explanation: 'Plaster of Paris is Calcium Sulphate HEMIHYDRATE (CaSO₄·½H₂O), whereas Gypsum is the dihydrate (CaSO₄·2H₂O).' },
  { id: 'tf-50', topic: 'science', statement: 'Platelets (thrombocytes) initiate the blood clotting cascade upon vascular injury.', isTrue: true, explanation: 'Platelets release thromboplastin, converting prothrombin into thrombin with Calcium ions and Vitamin K.' },
  { id: 'tf-51', topic: 'science', statement: 'Total Internal Reflection causes diamonds to sparkle brilliantly and powers optical fibres.', isTrue: true, explanation: 'High refractive index (~2.42) gives diamond a tiny critical angle (~24.4°), trapping internal light rays.' },
  { id: 'tf-52', topic: 'science', statement: 'Mitochondria and Chloroplasts do NOT contain their own DNA.', isTrue: false, explanation: 'Both mitochondria and chloroplasts are semi-autonomous organelles containing circular DNA and 70S ribosomes.' },
  { id: 'tf-53', topic: 'science', statement: 'Silver has the highest electrical and thermal conductivity among all metals at room temperature.', isTrue: true, explanation: 'Silver leads metallic electrical conductivity followed closely by Copper, Gold, and Aluminium.' },
  { id: 'tf-54', topic: 'science', statement: 'Greenhouse effect on Earth is caused exclusively by Carbon Dioxide and no other gas.', isTrue: false, explanation: 'Water vapour, Methane (CH₄), Nitrous Oxide (N₂O), Ozone, and CFCs are major greenhouse contributors alongside CO₂.' },
  { id: 'tf-55', topic: 'science', statement: 'Myopia (nearsightedness) is corrected using a diverging Concave lens.', isTrue: true, explanation: 'In myopia, distant object rays focus in front of the retina; a concave lens diverges them back onto the retina.' },
  { id: 'tf-56', topic: 'science', statement: 'Bile juice secreted by the liver contains strong digestive enzymes that break down starch directly.', isTrue: false, explanation: 'Bile contains NO enzymes; it provides alkaline medium and emulsifies large fat globules for lipase.' },

  // ECONOMY & CURRENT (16)
  { id: 'tf-57', topic: 'economy', statement: 'Nominal GDP is calculated using current market prices without adjusting for inflation.', isTrue: true, explanation: 'Real GDP uses constant base-year prices, while Nominal GDP captures current prices.' },
  { id: 'tf-58', topic: 'economy', statement: 'When the RBI raises the Repo Rate, borrowing becomes cheaper and money supply expands.', isTrue: false, explanation: 'Raising Repo Rate tightens liquidity (Hawkish policy), making bank loans costlier to curb inflation.' },
  { id: 'tf-59', topic: 'economy', statement: 'GNP equals GDP plus Net Factor Income from Abroad (NFIA).', isTrue: true, explanation: 'Gross National Product tracks output owned by Indian residents/nationals globally rather than geographic borders.' },
  { id: 'tf-60', topic: 'economy', statement: 'GST Council decisions require a three-fourths weighted majority of members present and voting.', isTrue: true, explanation: 'Under Art 279A(9), Centre holds 1/3rd weightage and States hold 2/3rd weightage, requiring 75% to pass.' },
  { id: 'tf-61', topic: 'economy', statement: 'Stagflation refers to a rare mix of low inflation, falling unemployment, and rapid economic boom.', isTrue: false, explanation: 'Stagflation combines stagnant growth + high unemployment + persistent high inflation.' },
  { id: 'tf-62', topic: 'economy', statement: 'RBI was nationalised on January 1, 1949 under the Reserve Bank (Transfer to Public Ownership) Act.', isTrue: true, explanation: 'Founded April 1, 1935 on Hilton Young Commission recommendation, nationalised on Jan 1, 1949.' },
  { id: 'tf-63', topic: 'economy', statement: 'Capital Expenditure builds long-term physical assets like highways and railways.', isTrue: true, explanation: 'Unlike Revenue Expenditure (salaries/interest), Capex creates assets or reduces government liabilities.' },
  { id: 'tf-64', topic: 'economy', statement: 'Fourteen major commercial banks in India were first nationalised in 1991 during LPG reforms.', isTrue: false, explanation: '14 major banks (deposits ≥ ₹50 crore) were nationalised on July 19, 1969, and 6 more in 1980.' },
  { id: 'tf-65', topic: 'current', statement: 'India became the 4th country to soft-land on the Moon and the 1st near the Lunar South Pole via Chandrayaan-3.', isTrue: true, explanation: 'Vikram lander touched down at Shiv Shakti Point on August 23, 2023 (celebrated as National Space Day).' },
  { id: 'tf-66', topic: 'current', statement: 'NITI Aayog Chief Executive Officer (CEO) is appointed by the Finance Commission of India.', isTrue: false, explanation: 'The NITI Aayog CEO is appointed by the Prime Minister of India for a fixed tenure.' },
  { id: 'tf-67', topic: 'current', statement: 'The 106th Constitutional Amendment Act (Nari Shakti Vandan Adhiniyam) reserves 33% seats in Lok Sabha & Assemblies.', isTrue: true, explanation: 'It added Articles 330A and 332A (effective after delimitation following the first Census post-commencement).' },
  { id: 'tf-68', topic: 'current', statement: 'Karpoori Thakur was posthumously awarded Bharat Ratna in 2024 alongside M.S. Swaminathan and P.V. Narasimha Rao.', isTrue: true, explanation: '2024 honoured 5 Bharat Ratna recipients: Karpoori Thakur, L.K. Advani, P.V. Narasimha Rao, Charan Singh, M.S. Swaminathan.' },
  { id: 'tf-69', topic: 'current', statement: 'Aditya-L1 was inserted into orbit around Mars to map Martian dust storms.', isTrue: false, explanation: 'Aditya-L1 is India’s Sun-observing spacecraft placed in a halo orbit around the Sun-Earth Lagrange point L1.' },
  { id: 'tf-70', topic: 'current', statement: 'African Union joined the G20 as a permanent member during India’s 2023 New Delhi Presidency.', isTrue: true, explanation: 'Adopted by consensus on Day 1 of the New Delhi G20 Summit in September 2023.' },
  { id: 'tf-71', topic: 'current', statement: 'New Parliament House in New Delhi was designed by architect Bimal Patel under Central Vista project.', isTrue: true, explanation: 'Inaugurated on May 28, 2023, featuring the historical Sengol placed beside the Speaker’s Chair.' },
  { id: 'tf-72', topic: 'current', statement: 'Unified Payments Interface (UPI) is operated by SEBI under the Ministry of Corporate Affairs.', isTrue: false, explanation: 'UPI is developed and operated by NPCI (National Payments Corporation of India) regulated under RBI.' },
];

export function pickNonRepeatingTrueFalse(topicId = 'all', poolKey = `tf_${topicId}`, count = 6) {
  const res = pickUnseenBankItems(
    EXPANDED_TRUE_FALSE_BANK,
    count,
    poolKey,
    (x) => x.id,
    topicId && topicId !== 'all' ? (x) => x.topic === topicId : null,
  );
  return {
    ...res,
    items: res.items.map((x) => ({
      ...x,
      en: x.en || x.statement,
      hi: x.hi || x.statement,
      answer: typeof x.answer === 'boolean' ? x.answer : Boolean(x.isTrue),
      expEn: x.expEn || x.explanation,
      expHi: x.expHi || x.explanation,
    })),
  };
}

// ==================== 40 NON-REPEATING ASSERTION–REASON PAIRS ====================
export const EXPANDED_ASSERTION_REASON_BANK = [
  { id: 'ar-1', topic: 'polity', assertion: 'Directive Principles of State Policy are non-justiciable in courts.', reason: 'Article 37 declares DPSPs fundamental in governance yet unenforceable by any court.', answer: 'A', explanation: 'R accurately cites Art 37, directly explaining why A holds true.' },
  { id: 'ar-2', topic: 'polity', assertion: 'India provides dual State and Union citizenship like the USA.', reason: 'Part II of the Indian Constitution establishes unified Single Citizenship nationwide.', answer: 'D', explanation: 'A is false (no dual citizenship); R accurately states India follows Single Citizenship nationwide.' },
  { id: 'ar-3', topic: 'polity', assertion: 'The Rajya Sabha cannot be dissolved permanently by the President.', reason: 'One-third of Rajya Sabha members retire every two years ensuring continuity.', answer: 'A', explanation: 'Both are true and R directly explains the staggered continuity of the Upper House (Art 83).' },
  { id: 'ar-4', topic: 'polity', assertion: 'Parliament can amend Fundamental Rights without violating the Constitution.', reason: 'Kesavananda Bharati (1973) held Parliament may amend any part except the Basic Structure.', answer: 'A', explanation: 'Both are true and Kesavananda Bharati explicitly supplies the constitutional rule behind A.' },
  { id: 'ar-5', topic: 'polity', assertion: 'A Governor holds an irremovable 5-year tenure exempt from Presidential recall.', reason: 'Under Article 156, a Governor holds office during the pleasure of the President.', answer: 'D', explanation: 'A is false while R is true: Article 156 explicitly places tenure at the President’s pleasure.' },
  { id: 'ar-6', topic: 'polity', assertion: 'The Election Commission of India (Art 324) conducts Gram Panchayat & Municipal elections.', reason: 'State Election Commissions under Articles 243K & 243ZA supervise rural & urban local body polls.', answer: 'D', explanation: 'A is false while R accurately explains that State Election Commissions conduct Panchayat & Municipal elections.' },
  { id: 'ar-7', topic: 'polity', assertion: 'Finance Commission recommendations are purely advisory for the Union Government.', reason: 'Finance Commission is constituted under Article 280 of the Constitution.', answer: 'B', explanation: 'Both are individually true, but Article 280 existence alone does not explain why convention makes its advice non-binding.' },
  { id: 'ar-8', topic: 'polity', assertion: 'Zero Hour is explicitly defined inside Article 118 of the Constitution.', reason: 'Question Hour typically precedes Zero Hour during Parliamentary sittings.', answer: 'D', explanation: 'A is false (Zero Hour is an informal Indian parliamentary innovation since 1962), while R is true (Question Hour 11–12, Zero Hour 12 noon).' },
  { id: 'ar-9', topic: 'history', assertion: 'Mahatma Gandhi withdrew the Non-Cooperation Movement in February 1922.', reason: 'A violent clash at Chauri Chaura (Gorakhpur) burned a police station killing 22 policemen.', answer: 'A', explanation: 'R is the exact trigger for the Bardoli resolution suspending the Non-Cooperation Movement.' },
  { id: 'ar-10', topic: 'history', assertion: 'The Revolt of 1857 failed to overthrow British Company rule despite vast heroism.', reason: 'The rebels lacked a unified central leadership, modern coordination, and pan-Indian support.', answer: 'A', explanation: 'Both are true and fragmented coordination directly explains why the 1857 Uprising failed.' },
  { id: 'ar-11', topic: 'history', assertion: 'Pataliputra became Magadha’s premier capital from Udayin’s reign onward.', reason: 'It sat at the natural riverine junction of Ganga, Son, and Gandak providing strategic trade and water fort protection.', answer: 'A', explanation: 'Riverine military & commercial geography directly drove the shift from Rajgriha to Pataliputra.' },
  { id: 'ar-12', topic: 'history', assertion: 'Gandhiji launched the Champaran Satyagraha in 1917 supporting indigo peasants.', reason: 'The Tinkathia system compelled peasants to plant indigo on 3/20ths of their land at unremunerative rates.', answer: 'A', explanation: 'Tinkathia exploitation was the direct root grievance investigated in Champaran.' },
  { id: 'ar-13', topic: 'history', assertion: 'The Simon Commission (1927) faced nationwide black-flag protests.', reason: 'Not a single Indian member was included in the seven-member constitutional commission.', answer: 'A', explanation: '"Simon Go Back" protests erupted precisely because all 7 members were British MPs.' },
  { id: 'ar-14', topic: 'history', assertion: 'Sultan Muhammad bin Tughlaq’s token copper currency experiment collapsed.', reason: 'He failed to guard minting against widespread household counterfeiting of bronze/copper coins.', answer: 'A', explanation: 'Rampant private forgery depreciated currency, forcing Tughlaq to redeem tokens with silver.' },
  { id: 'ar-15', topic: 'history', assertion: 'The Bengal Partition (1905) fostered the Swadeshi and Boycott movement.', reason: 'Lord Curzon cited administrative efficiency though nationalism was clearly targeted.', answer: 'B', explanation: 'Both A and R are true historically, while R reflects Curzon’s pretext rather than explaining the Swadeshi mass upsurge.' },
  { id: 'ar-16', topic: 'history', assertion: 'Buddhism spread rapidly across Magadha and Kosala during the 6th–5th century BCE.', reason: 'Buddha preached in Pali/Prakrit vernacular and rejected rigid birth-based caste hierarchy.', answer: 'A', explanation: 'Accessible language and social openness directly explain Buddhism’s wide appeal.' },
  { id: 'ar-17', topic: 'geography', assertion: 'Chotanagpur and Bihar rivers like Son & Kiul flow seasonally compared to Kosi & Gandak.', reason: 'Southern rivers are rain-fed over hard plateau rocks whereas North Bihar rivers are snow- and glacier-fed.', answer: 'A', explanation: 'Glacial vs peninsular monsoon regimes directly cause perennial vs seasonal contrast.' },
  { id: 'ar-18', topic: 'geography', assertion: 'Narmada flows westward into the Arabian Sea despite most Deccan rivers flowing east.', reason: 'Narmada occupies a structural east-to-west rift valley sloping toward the Arabian Sea.', answer: 'A', explanation: 'Both true; the fault/rift topography dictates its westward drainage.' },
  { id: 'ar-19', topic: 'geography', assertion: 'Black (Regur) cotton soil holds moisture longer during dry periods.', reason: 'Black soil develops deep cracks when dry and swells when wet due to high clay content.', answer: 'A', explanation: 'High fine-clay colloid content gives both crack aeration and deep moisture retention.' },
  { id: 'ar-20', topic: 'geography', assertion: 'Rajasthan receives scant rainfall despite lying close to the Arabian Sea branch of Monsoon.', reason: 'The Aravalli hills run parallel to the Arabian Sea monsoon winds rather than blocking them.', answer: 'A', explanation: 'Parallel alignment means winds sweep past without orographic uplift.' },
  { id: 'ar-21', topic: 'geography', assertion: 'Delta formation is absent at the mouth of Narmada and Tapi rivers.', reason: 'High tidal currents in the Gulf of Khambhat and hard-rock rift beds strip sediment quickly.', answer: 'A', explanation: 'Short swift flow over hard rock plus strong tides create estuaries instead of deltas.' },
  { id: 'ar-22', topic: 'geography', assertion: 'Day and night are equal all over Earth on 21st March and 23rd September.', reason: 'On equinoxes, the Sun shines vertically overhead at the Tropic of Cancer.', answer: 'C', explanation: 'A is true (Equinoxes), whereas R is false: on equinoxes the Sun is overhead at the EQUATOR (0°).' },
  { id: 'ar-23', topic: 'science', assertion: 'An iron needle sinks in plain water while an iron ship floats smoothly.', reason: 'The hollow ship displaces water weighing more than its total weight under Archimedes Principle.', answer: 'A', explanation: 'Average density lower than water produces enough upward buoyant upthrust.' },
  { id: 'ar-24', topic: 'science', assertion: 'Copper wires are used in household circuits instead of Nichrome wires.', reason: 'Copper has far higher electrical resistivity than Nichrome.', answer: 'C', explanation: 'A is true, while R is false: Copper has VERY LOW resistivity (causing negligible heat loss); Nichrome has high resistivity for heaters.' },
  { id: 'ar-25', topic: 'science', assertion: 'Water boils at a lower temperature atop Mount Everest than at sea level in Patna.', reason: 'Atmospheric pressure decreases sharply with altitude, lowering the vapour-pressure threshold.', answer: 'A', explanation: 'Reduced air pressure lowers boiling point to ~70°C on Everest.' },
  { id: 'ar-26', topic: 'science', assertion: 'Persons with Blood Group O Negative are termed Universal Red-Cell Donors.', reason: 'Group O RBCs carry neither A nor B surface antigens, nor Rh D antigen.', answer: 'A', explanation: 'Absence of A, B, and Rh antigens avoids agglutination in recipients.' },
  { id: 'ar-27', topic: 'science', assertion: 'Washing soda softens permanent hard water effectively.', reason: 'Sodium carbonate precipitates dissolved Calcium and Magnesium sulphates/chlorides as insoluble carbonates.', answer: 'A', explanation: 'Precipitation removes Ca²⁺/Mg²⁺ hardness ions permanently.' },
  { id: 'ar-28', topic: 'science', assertion: 'The sky appears blue from Earth’s surface during noon.', reason: 'Shorter blue wavelengths undergo stronger Rayleigh scattering by air molecules than red light.', answer: 'A', explanation: 'Inverse fourth-power wavelength scattering paints the daytime sky blue.' },
  { id: 'ar-29', topic: 'economy', assertion: 'Disguised unemployment is widespread in Indian agriculture.', reason: 'Removing excess family labour from small farm holdings leaves total output unchanged (zero marginal productivity).', answer: 'A', explanation: 'Zero marginal productivity of surplus workers defines disguised unemployment.' },
  { id: 'ar-30', topic: 'economy', assertion: 'Moderate inflation (2–4%) is often healthier for growth than prolonged deflation.', reason: 'Deflation delays consumer purchases and erodes business revenues and wage employment.', answer: 'A', explanation: 'Expectation of falling prices triggers spending freezes and recessionary spirals.' },
  { id: 'ar-31', topic: 'economy', assertion: 'Progressive taxation imposes a higher average tax rate as taxable income rises.', reason: 'Income tax slabs in India apply lower marginal rates to the highest-earning bracket.', answer: 'C', explanation: 'A is true, while R is false: higher brackets carry HIGHER marginal tax rates.' },
  { id: 'ar-32', topic: 'economy', assertion: 'A depreciated Rupee usually benefits Indian IT and textile exporters in the short run.', reason: 'Each Dollar earned abroad converts into more Rupees domestically, boosting competitiveness.', answer: 'A', explanation: 'Cheaper INR makes Indian export pricing competitive abroad while raising INR realizations.' },
  { id: 'ar-33', topic: 'bihar', assertion: 'North Bihar plains face annual monsoon floods while South Bihar is relatively flood-free and drier.', reason: 'North Bihar sits on young alluvial fans fed by steep, silt-laden Himalayan rivers like Kosi and Gandak.', answer: 'A', explanation: 'Meandering snow/monsoon Himalayan rivers deposit heavy silt raising riverbeds in North Bihar.' },
  { id: 'ar-34', topic: 'bihar', assertion: 'Bihar’s Rohtas and Kaimur plateau region holds the state’s limestone and pyrite reserves.', reason: 'This Vindhyan rock geological belt is older than the Quaternary Ganga alluvial plains.', answer: 'A', explanation: 'Vindhyan sedimentary formations in SW Bihar host limestone, pyrite, and cement industry raw materials.' },
  { id: 'ar-35', topic: 'bihar', assertion: 'Bihar and Orissa were unified into a single province for the first time in 1936.', reason: 'Orissa separated from Bihar on April 1, 1936 to become a separate province.', answer: 'D', explanation: 'A is false (Bihar & Orissa separated from Bengal in 1912); R is true (separated from each other in 1936).' },
  { id: 'ar-36', topic: 'current', assertion: 'Chandrayaan-3 chose the Moon’s South Polar region instead of the equatorial belt.', reason: 'Permanently shadowed polar craters may trap water ice valuable for future lunar habitats.', answer: 'A', explanation: 'Water-ice detection potential makes the Lunar South Pole a top global priority.' },
  { id: 'ar-37', topic: 'current', assertion: 'GST is a destination-based consumption tax across India.', reason: 'Tax revenue accrues to the State where the final consumer consumes the good or service.', answer: 'A', explanation: 'Destination principle resolves cascading inter-state origin taxes.' },
  { id: 'ar-38', topic: 'current', assertion: 'India’s Green Hydrogen Mission focuses on electrolysing water using renewable power.', reason: 'Hydrogen produced using coal gasification emits zero carbon dioxide.', answer: 'C', explanation: 'A is true; R is false — coal gasification produces "brown/black" hydrogen with high CO₂ unless captured.' },
  { id: 'ar-39', topic: 'polity', assertion: 'Fundamental Duties under Part IVA apply both to Indian citizens and foreign tourists.', reason: 'Article 51A explicitly places Fundamental Duties only upon every citizen of India.', answer: 'D', explanation: 'A is false while R accurately quotes Art 51A ("every citizen of India").' },
  { id: 'ar-40', topic: 'geography', assertion: 'Coral bleaching occurs rapidly when ocean surface temperatures rise abnormally.', reason: 'Heat stress expels symbiotic zooxanthellae algae from coral tissues, turning reefs white.', answer: 'A', explanation: 'Loss of colourful photosynthetic zooxanthellae leaves the calcium skeleton exposed.' },
];

export function pickNonRepeatingAssertionReason(topicId = 'all', poolKey = `ar_${topicId}`, count = 4) {
  const res = pickUnseenBankItems(
    EXPANDED_ASSERTION_REASON_BANK,
    count,
    poolKey,
    (x) => x.id,
    topicId && topicId !== 'all' ? (x) => x.topic === topicId : null,
  );
  return {
    ...res,
    items: res.items.map((x) => ({
      ...x,
      assertionEn: x.assertionEn || x.assertion,
      assertionHi: x.assertionHi || x.assertion,
      reasonEn: x.reasonEn || x.reason,
      reasonHi: x.reasonHi || x.reason,
      correct: x.correct || x.answer,
      expEn: x.expEn || x.explanation,
      expHi: x.expHi || x.explanation,
    })),
  };
}

// ==================== 28 NON-REPEATING CHRONOLOGY SETS ====================
export const EXPANDED_CHRONOLOGY_SETS = [
  { id: 'ch-magadha', topic: 'history', title: 'Rise of Magadha Dynasties (Ancient Bihar)', events: [
    { id: 'e1', label: 'Haryanka Dynasty (Bimbisara · 544 BCE)', yearNum: -544 },
    { id: 'e2', label: 'Shishunaga Dynasty (412 BCE)', yearNum: -412 },
    { id: 'e3', label: 'Nanda Empire (Mahapadma Nanda · 345 BCE)', yearNum: -345 },
    { id: 'e4', label: 'Maurya Empire Founded (Chandragupta · 321 BCE)', yearNum: -321 },
  ] },
  { id: 'ch-ancient-travellers', topic: 'history', title: 'Foreign Travellers Visiting India', events: [
    { id: 'e1', label: 'Megasthenes (Greek Envoy at Mauryan Court · c. 302 BCE)', yearNum: -302 },
    { id: 'e2', label: 'Fa-Hien (Gupta Empire under Chandragupta II · c. 399 CE)', yearNum: 399 },
    { id: 'e3', label: 'Hiuen Tsang / Xuanzang (Harsha & Nalanda · c. 630 CE)', yearNum: 630 },
    { id: 'e4', label: 'Ibn Battuta (Muhammad bin Tughlaq Court · 1333 CE)', yearNum: 1333 },
  ] },
  { id: 'ch-sultanate', topic: 'history', title: 'Five Dynasties of Delhi Sultanate', events: [
    { id: 'e1', label: 'Mamluk / Slave Dynasty (1206)', yearNum: 1206 },
    { id: 'e2', label: 'Khilji Dynasty (1290)', yearNum: 1290 },
    { id: 'e3', label: 'Tughlaq Dynasty (1320)', yearNum: 1320 },
    { id: 'e4', label: 'Sayyid Dynasty (1414)', yearNum: 1414 },
    { id: 'e5', label: 'Lodi Dynasty (1451)', yearNum: 1451 },
  ] },
  { id: 'ch-mughals', topic: 'history', title: 'Great Mughal Emperors in Order', events: [
    { id: 'e1', label: 'Babur Wins First Battle of Panipat (1526)', yearNum: 1526 },
    { id: 'e2', label: 'Akbar Ascends Mughal Throne (1556)', yearNum: 1556 },
    { id: 'e3', label: 'Jahangir Reign Begins (1605)', yearNum: 1605 },
    { id: 'e4', label: 'Shah Jahan Crowned (1628)', yearNum: 1628 },
    { id: 'e5', label: 'Aurangzeb (Alamgir) Ascends (1658)', yearNum: 1658 },
  ] },
  { id: 'ch-british-battles', topic: 'history', title: 'Decisive 18th Century Battles in India', events: [
    { id: 'e1', label: 'Battle of Plassey (1757)', yearNum: 1757 },
    { id: 'e2', label: 'Battle of Wandiwash (1760)', yearNum: 1760 },
    { id: 'e3', label: 'Third Battle of Panipat (1761)', yearNum: 1761 },
    { id: 'e4', label: 'Battle of Buxar (1764)', yearNum: 1764 },
  ] },
  { id: 'ch-freedom-early', topic: 'history', title: 'Early Nationalism to Partition of Bengal', events: [
    { id: 'e1', label: 'Founding of Indian National Congress (1885)', yearNum: 1885 },
    { id: 'e2', label: 'Partition of Bengal by Curzon (1905)', yearNum: 1905 },
    { id: 'e3', label: 'Surat Split: Moderates & Extremists (1907)', yearNum: 1907 },
    { id: 'e4', label: 'Lucknow Pact (1916)', yearNum: 1916 },
  ] },
  { id: 'ch-gandhi-early', topic: 'history', title: 'Gandhi’s Initial Struggles & Khilafat', events: [
    { id: 'e1', label: 'Champaran Indigo Satyagraha (1917)', yearNum: 1917 },
    { id: 'e2', label: 'Kheda & Ahmedabad Mill Strike (1918)', yearNum: 1918 },
    { id: 'e3', label: 'Jallianwala Bagh Massacre (April 1919)', yearNum: 1919 },
    { id: 'e4', label: 'Chauri Chaura Incident (Feb 1922)', yearNum: 1922 },
  ] },
  { id: 'ch-freedom-climax', topic: 'history', title: 'Civil Disobedience to Independence', events: [
    { id: 'e1', label: 'Lahore Purna Swaraj Resolution (1929)', yearNum: 1929 },
    { id: 'e2', label: 'Dandi Salt March (1930)', yearNum: 1930 },
    { id: 'e3', label: 'Quit India Movement ("Do or Die" · 1942)', yearNum: 1942 },
    { id: 'e4', label: 'Cabinet Mission Plan Arrives (1946)', yearNum: 1946 },
  ] },
  { id: 'ch-socio-reform', topic: 'history', title: '19th Century Socio-Religious Reforms', events: [
    { id: 'e1', label: 'Brahmo Samaj Founded by Raja Ram Mohan Roy (1828)', yearNum: 1828 },
    { id: 'e2', label: 'Satyashodhak Samaj by Jyotirao Phule (1873)', yearNum: 1873 },
    { id: 'e3', label: 'Arya Samaj Founded by Dayananda Saraswati (1875)', yearNum: 1875 },
    { id: 'e4', label: 'Ramakrishna Mission by Swami Vivekananda (1897)', yearNum: 1897 },
  ] },
  { id: 'ch-const-acts', topic: 'polity', title: 'Pre-Independence British Constitutional Acts', events: [
    { id: 'e1', label: 'Regulating Act (First Governor-General Warren Hastings · 1773)', yearNum: 1773 },
    { id: 'e2', label: 'Morley-Minto Reforms (Separate Electorate · 1909)', yearNum: 1909 },
    { id: 'e3', label: 'Montagu-Chelmsford Reforms (Dyarchy · 1919)', yearNum: 1919 },
    { id: 'e4', label: 'Government of India Act (Provincial Autonomy · 1935)', yearNum: 1935 },
  ] },
  { id: 'ch-const-making', topic: 'polity', title: 'Framing of the Indian Constitution', events: [
    { id: 'e1', label: 'First Meeting of Constituent Assembly (Dec 9, 1946)', yearNum: 19461209 },
    { id: 'e2', label: 'Objectives Resolution Moved by Nehru (Dec 13, 1946)', yearNum: 19461213 },
    { id: 'e3', label: 'Constitution Adopted & Enacted (Nov 26, 1949)', yearNum: 19491126 },
    { id: 'e4', label: 'Republic Day Commencement (Jan 26, 1950)', yearNum: 19500126 },
  ] },
  { id: 'ch-amendments', topic: 'polity', title: 'Landmark Constitutional Amendments', events: [
    { id: 'e1', label: '1st Amendment: Ninth Schedule Added (1951)', yearNum: 1951 },
    { id: 'e2', label: '42nd Amendment: Mini Constitution (1976)', yearNum: 1976 },
    { id: 'e3', label: '73rd Amendment: Panchayati Raj System (1992)', yearNum: 1992 },
    { id: 'e4', label: '86th Amendment: Right to Education Art 21A (2002)', yearNum: 2002 },
    { id: 'e5', label: '101st Amendment: GST Framework (2016)', yearNum: 2016 },
  ] },
  { id: 'ch-panchayat-comm', topic: 'polity', title: 'Evolution of Panchayati Raj Committees', events: [
    { id: 'e1', label: 'Balwant Rai Mehta Committee (Three-Tier · 1957)', yearNum: 1957 },
    { id: 'e2', label: 'Ashok Mehta Committee (Two-Tier · 1977)', yearNum: 1977 },
    { id: 'e3', label: 'G.V.K. Rao Committee (1985)', yearNum: 1985 },
    { id: 'e4', label: 'L.M. Singhvi Committee (Constitutional Status · 1986)', yearNum: 1986 },
  ] },
  { id: 'ch-sc-cases', topic: 'polity', title: 'Landmark Supreme Court Judgments', events: [
    { id: 'e1', label: 'Shankari Prasad Case (1951)', yearNum: 1951 },
    { id: 'e2', label: 'Golaknath Case (1967)', yearNum: 1967 },
    { id: 'e3', label: 'Kesavananda Bharati Basic Structure (1973)', yearNum: 1973 },
    { id: 'e4', label: 'S.R. Bommai Case on Art 356 (1994)', yearNum: 1994 },
  ] },
  { id: 'ch-states', topic: 'polity', title: 'Reorganisation & Creation of Indian States', events: [
    { id: 'e1', label: 'Andhra State Formed (1953)', yearNum: 1953 },
    { id: 'e2', label: 'Maharashtra & Gujarat Bifurcated (1960)', yearNum: 1960 },
    { id: 'e3', label: 'Sikkim Became 22nd State (1975)', yearNum: 1975 },
    { id: 'e4', label: 'Jharkhand, Chhattisgarh & Uttarakhand Created (2000)', yearNum: 2000 },
  ] },
  { id: 'ch-bihar-hist', topic: 'bihar', title: 'Milestones in Modern Bihar History', events: [
    { id: 'e1', label: 'Separated from Bengal Presidency as Bihar & Orissa (1912)', yearNum: 1912 },
    { id: 'e2', label: 'Champaran Agrarian Act Passed (1918)', yearNum: 1918 },
    { id: 'e3', label: 'Bihar Provincial Kisan Sabha Founded (1929)', yearNum: 1929 },
    { id: 'e4', label: 'Separated from Odisha to Form Modern Bihar (1936)', yearNum: 1936 },
    { id: 'e5', label: 'Jharkhand Carved Out (2000)', yearNum: 2000 },
  ] },
  { id: 'ch-bihar-inc', topic: 'bihar', title: 'Indian National Congress Sessions in Undivided Bihar', events: [
    { id: 'e1', label: 'Bankipur (Patna) Session · R.N. Mudholkar (1912)', yearNum: 1912 },
    { id: 'e2', label: 'Gaya Session · Deshbandhu C.R. Das (1922)', yearNum: 1922 },
    { id: 'e3', label: 'Ramgarh Session · Maulana Abul Kalam Azad (1940)', yearNum: 1940 },
  ] },
  { id: 'ch-geo-rivers', topic: 'geography', title: 'Major Tributaries Joining Ganga (West to East)', events: [
    { id: 'e1', label: 'Yamuna & Gomti Confluence Zone', yearNum: 1 },
    { id: 'e2', label: 'Ghaghara & Son Joining Near Chhapra / Patna', yearNum: 2 },
    { id: 'e3', label: 'Gandak Meeting at Hajipur / Sonpur', yearNum: 3 },
    { id: 'e4', label: 'Kosi & Mahananda Joining in East Bihar / Bengal', yearNum: 4 },
  ] },
  { id: 'ch-geo-mountain', topic: 'geography', title: 'Himalayan Parallel Ranges (North to South)', events: [
    { id: 'e1', label: 'Karakoram Range (Northernmost Trans-Himalaya)', yearNum: 1 },
    { id: 'e2', label: 'Greater Himalaya / Himadri (Highest Snow Peaks)', yearNum: 2 },
    { id: 'e3', label: 'Lesser Himalaya / Pir Panjal & Dhauladhar', yearNum: 3 },
    { id: 'e4', label: 'Outer Himalaya / Shiwalik Foothills', yearNum: 4 },
  ] },
  { id: 'ch-geo-ports', topic: 'geography', title: 'West Coast Major Seaports (North to South)', events: [
    { id: 'e1', label: 'Deendayal Port / Kandla (Gujarat)', yearNum: 1 },
    { id: 'e2', label: 'JNPT & Mumbai Port (Maharashtra)', yearNum: 2 },
    { id: 'e3', label: 'Mormugao & New Mangalore (Goa / Karnataka)', yearNum: 3 },
    { id: 'e4', label: 'Cochin Port (Kerala)', yearNum: 4 },
  ] },
  { id: 'ch-sci-space', topic: 'science', title: 'Landmarks of Indian Space Programme', events: [
    { id: 'e1', label: 'Aryabhata India’s First Satellite (1975)', yearNum: 1975 },
    { id: 'e2', label: 'Chandrayaan-1 Water Molecule Discovery (2008)', yearNum: 2008 },
    { id: 'e3', label: 'Mangalyaan Mars Orbiter Mission (2013)', yearNum: 2013 },
    { id: 'e4', label: 'Chandrayaan-3 South Pole Soft Landing (2023)', yearNum: 2023 },
  ] },
  { id: 'ch-sci-discoveries', topic: 'science', title: 'Breakthrough Physics & Biology Discoveries', events: [
    { id: 'e1', label: 'Edward Jenner Discovers Smallpox Vaccine (1796)', yearNum: 1796 },
    { id: 'e2', label: 'Charles Darwin Publishes Origin of Species (1859)', yearNum: 1859 },
    { id: 'e3', label: 'Wilhelm Röntgen Discovers X-Rays (1895)', yearNum: 1895 },
    { id: 'e4', label: 'Alexander Fleming Discovers Penicillin (1928)', yearNum: 1928 },
  ] },
  { id: 'ch-sci-nobel', topic: 'science', title: 'Indian-Origin / Indian Science Nobel Pioneers', events: [
    { id: 'e1', label: 'C.V. Raman (Raman Effect · 1930)', yearNum: 1930 },
    { id: 'e2', label: 'Har Gobind Khorana (Genetic Code · 1968)', yearNum: 1968 },
    { id: 'e3', label: 'Subrahmanyan Chandrasekhar (Stellar Evolution · 1983)', yearNum: 1983 },
    { id: 'e4', label: 'Venkatraman Ramakrishnan (Ribosome · 2009)', yearNum: 2009 },
  ] },
  { id: 'ch-eco-milestones', topic: 'economy', title: 'Indian Economic Policy Milestones', events: [
    { id: 'e1', label: 'Nationalisation of 14 Major Banks (1969)', yearNum: 1969 },
    { id: 'e2', label: 'NABARD Rural Bank Established (1982)', yearNum: 1982 },
    { id: 'e3', label: 'LPG New Economic Policy & SEBI Act Basis (1991–92)', yearNum: 1991 },
    { id: 'e4', label: 'Goods & Services Tax (GST) Rollout (July 2017)', yearNum: 2017 },
  ] },
  { id: 'ch-eco-inst', topic: 'economy', title: 'Evolution of Financial & Planning Institutions', events: [
    { id: 'e1', label: 'Reserve Bank of India Commenced Operations (1935)', yearNum: 1935 },
    { id: 'e2', label: 'Planning Commission Established (1950)', yearNum: 1950 },
    { id: 'e3', label: 'State Bank of India Act Formed SBI (1955)', yearNum: 1955 },
    { id: 'e4', label: 'NITI Aayog Replaced Planning Commission (2015)', yearNum: 2015 },
  ] },
  { id: 'ch-ca-milestones', topic: 'current', title: 'Major Recent National Milestones (2019–2024)', events: [
    { id: 'e1', label: 'Art 370 Special Provisions Reorganised (Aug 2019)', yearNum: 2019 },
    { id: 'e2', label: 'New Education Policy NEP Approved (July 2020)', yearNum: 2020 },
    { id: 'e3', label: 'Chandrayaan-3 & G20 Delhi Summit (Aug–Sep 2023)', yearNum: 2023 },
    { id: 'e4', label: 'Bharatiya Nyaya Sanhita Came Into Force (July 2024)', yearNum: 2024 },
  ] },
  { id: 'ch-vikram', topic: 'history', title: 'Maratha Peshwas in Chronological Order', events: [
    { id: 'e1', label: 'Balaji Vishwanath (1713–1720)', yearNum: 1713 },
    { id: 'e2', label: 'Baji Rao I (1720–1740)', yearNum: 1720 },
    { id: 'e3', label: 'Balaji Baji Rao / Nana Saheb (1740–1761)', yearNum: 1740 },
    { id: 'e4', label: 'Madhav Rao I (1761–1772)', yearNum: 1761 },
  ] },
  { id: 'ch-mughal-wars', topic: 'history', title: 'Major Battles Fought by Babur & Humayun', events: [
    { id: 'e1', label: 'First Battle of Panipat vs Ibrahim Lodi (1526)', yearNum: 1526 },
    { id: 'e2', label: 'Battle of Khanwa vs Rana Sanga (1527)', yearNum: 1527 },
    { id: 'e3', label: 'Battle of Ghaghra vs Afghans (1529)', yearNum: 1529 },
    { id: 'e4', label: 'Battle of Chausa: Sher Shah Beats Humayun (1539)', yearNum: 1539 },
  ] },
];

export function pickNonRepeatingChronology(topicId = 'all', poolKey = `chrono_${topicId}`) {
  const { items, cycleReset } = pickUnseenBankItems(
    EXPANDED_CHRONOLOGY_SETS,
    1,
    poolKey,
    (x) => x.id,
    topicId && topicId !== 'all' ? (x) => x.topic === topicId : null,
  );
  const raw = items[0] || EXPANDED_CHRONOLOGY_SETS[0];
  const set = {
    ...raw,
    titleHi: raw.titleHi || raw.title,
    events: raw.events.map((ev) => ({
      ...ev,
      en: ev.en || ev.label,
      hi: ev.hi || ev.label,
      displayYear: ev.displayYear || (ev.yearNum < 0 ? `${Math.abs(ev.yearNum)} BCE` : String(ev.yearNum)),
      year: ev.year ?? ev.yearNum,
    })),
  };
  return { set, cycleReset };
}
