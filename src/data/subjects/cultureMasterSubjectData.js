// Art, Culture, 44 UNESCO Sites & Master Revision Databases (Books, Travellers, Inscriptions, Treaties)
// Prefix keys: CULT-

const UNESCO_SITES_SUBSECTION = {
  id: 'unesco-sites',
  roman: 'UNESCO',
  title: 'All 44 UNESCO World Heritage Sites & 15 Intangible Heritage Elements',
  titleHi: 'भारत के सभी 44 यूनेस्को विश्व धरोहर स्थल (36 सांस्कृतिक, 7 प्राकृतिक, 1 मिश्रित) व 15 अमूर्त विरासत',
  range: '44 Sites (6th Globally) · 2 in Bihar',
  color: '#c2410c',
  summary: 'Updated through 47th WHC July 2025: All 36 Cultural (including #42 Hoysalas, #43 Charaideo Moidams, #44 Maratha Military Landscapes!), 7 Natural, 1 Mixed (Khangchendzonga) & Bihar’s 2 UNESCO Sites!',
  summaryHi: 'जुलाई 2025 तक सभी 44 यूनेस्को स्थल: बिहार के 2 (महाबोधि 2002 व नालंदा 2016), भारत का 1मात्र मिश्रित स्थल (कंचनजंगा), तथा नवीनतम #43 चराईदेव मोइदम्स (2024) व #44 मराठा सैन्य परिदृश्य (2025)!',
  clusters: [
    {
      id: 'cult-unesco-recent-bihar',
      title: 'Bihar’s 2 UNESCO Sites, Latest Additions (#39–#44, 2021–25) & First Cultural Cities',
      titleHi: 'बिहार के 2 UNESCO स्थल (बोधगया/नालंदा), नवीनतम 40–44वां स्थल व दोनों विरासत शहर',
      rangeLabel: 'Bihar + 2016–2025 Peak',
      hook: 'Bihar Duo: Mahabodhi (2002) & Nalanda (2016)! Heritage Cities: 1st Ahmedabad (2017), 2nd Jaipur (2019)! Latest 6: 39 Ramappa(21), 40 Dholavira(21), 41 Santiniketan(23), 42 Hoysalas(23), 43 Moidams Assam(24), 44 Maratha Forts(25)!',
      hookHi: 'बिहार (2): महाबोधि(2002) व नालंदा(2016)! शहर: अहमदाबाद(2017), जयपुर(2019)! नवीनतम: 39 रामप्पा, 40 धोलावीरा, 41 शांतिनिकेतन, 42 होयसल, 43 मोइदम्स (असम), 44 मराठा किले (2025)!',
      items: [
        { no: 'CULT-UNESCO-BIHAR', displayNo: 'Bihar 2 UNESCO', hot: true, metaTag: '2002 & 2016', title: 'Mahabodhi Temple Bodh Gaya (2002) & Nalanda Mahavihara (2016)', titleHi: 'महाबोधि मंदिर परिसर बोधगया (2002 — बिहार प्रथम) एवं नालंदा महाविहार (2016 — बिहार द्वितीय)', summary: 'Bihar holds TWO Cultural UNESCO World Heritage Sites: 1) Mahabodhi Temple Complex, Bodh Gaya (2002 — site of Buddha’s Enlightenment under Bodhi Tree; brick pyramidal Gupta/Pala shrine built originally by Ashoka); 2) Nalanda Mahavihara, Nalanda (2016 — oldest planned monastic university, founded by Gupta Emperor Kumaragupta I in 5th c. CE)!', summaryHi: 'बिहार में 2 UNESCO विश्व धरोहर हैं: 1) महाबोधि मंदिर बोधगया (2002 — बुद्ध ज्ञानोदय स्थल, गुप्तकालीन ईंट मंदिर); 2) नालंदा महाविहार (2016 — कुमारगुप्त प्रथम द्वारा 5वीं सदी में स्थापित प्राचीन विवि)।', trick: 'Bihar UNESCO Math: 2002 Mahabodhi -> +14 yrs -> 2016 Nalanda University!', trickHi: 'बिहार UNESCO (2 स्थल): 2002 महाबोधि मंदिर (गया) + 2016 नालंदा महाविहार!' },
        { no: 'CULT-UNESCO-LATEST-39-44', displayNo: '#39 to #44 (2021–25)', hot: true, metaTag: 'Recent Additions', title: 'Ramappa (39), Dholavira (40), Santiniketan (41), Hoysalas (42), Moidams (43) & Maratha Forts (44)', titleHi: '39 रामप्पा (तेलंगाना), 40 धोलावीरा (गुजरात), 41 शांतिनिकेतन (WB), 42 होयसल (KA), 43 मोइदम्स (असम) व 44 मराठा किले (2025)', summary: '39) Kakatiya Rudreshwara/Ramappa Temple, Telangana (2021 — floating bricks); 40) Dholavira, Gujarat (2021 — Harappan water city); 41) Santiniketan, WB (2023 — Tagore’s Visva-Bharati); 42) Sacred Ensembles of Hoysalas, KA (2023 — Belur, Halebidu, Somnathpur); 43) Charaideo Moidams of Ahom Dynasty, Assam (July 2024 — "Pyramids of Assam", 1st cultural site from NE!); 44) Maratha Military Landscapes of India (July 2025 — 11 forts in Maharashtra incl. Raigad/Shivneri/Sindhudurg + Gingee Fort in Tamil Nadu)!', summaryHi: '43वां: असम के अहोम राजवंश के चराईदेव मोइदम्स (जुलाई 2024 — पूर्वोत्तर का प्रथम सांस्कृतिक स्थल); 44वां: मराठा सैन्य परिदृश्य (जुलाई 2025 पेरिस — 12 किले: 11 महाराष्ट्र में + जिंजी किला तमिलनाडु)!', trick: 'Latest Pair: #43 = Assam Ahom Pyramids (Moidams 2024) | #44 = 12 Maratha Forts (11 MH + 1 Gingee TN, 2025)!', trickHi: '#43=असम अहोम मोइदम्स (2024) | #44=मराठा सैन्य किले (11 MH + 1 जिंजी TN, जुलाई 2025)!' },
      ],
    },
    {
      id: 'cult-unesco-all-44-overview',
      title: 'First 1983 Cohort, 7 Natural + 1 Mixed Site & 15 Intangible Heritage Elements',
      titleHi: 'प्रथम 1983 स्थल, सभी 7 प्राकृतिक + 1 मिश्रित (कंचनजंगा) एवं 15 अमूर्त सांस्कृतिक विरासत (गरबा 2023)',
      rangeLabel: '1983–2023 Complete',
      hook: '1983 Fab-4: Ajanta, Ellora, Agra Fort, Taj Mahal! Only MIXED = Khangchendzonga (Sikkim 2016)! Latest ICH = #14 Durga Puja(2021) & #15 Garba Gujarat(2023) — Chhath Puja nominated!',
      hookHi: '1983 प्रथम 4: अजंता, एलोरा, आगरा किला, ताजमहल! एकमात्र मिश्रित = कंचनजंगा (सिक्किम)! अमूर्त विरासत (ICH): 14वां दुर्गा पूजा (2021), 15वां गरबा (2023)!',
      items: [
        { no: 'CULT-UNESCO-1983-CLASSIC', displayNo: '30 Cultural Core', hot: true, metaTag: 'Cultural Landmarks', title: '1983 Quartet (Ajanta/Ellora/Agra/Taj), Konark, Khajuraho, Hampi, Chola Temples, Rani-ki-Vav & Cities', titleHi: 'अजंता-एलोरा-आगरा-ताज (1983), कोणार्क, खजुराहो, हम्पी, चोल मंदिर, रानी की वाव व हेरिटेज सिटी', summary: '1983 Founders: Ajanta, Ellora, Agra Fort, Taj Mahal (Maharashtra holds max total UNESCO sites in India!). Highlights: Sun Temple Konark (OD 1984), Mahabalipuram (TN), Khajuraho (MP Chandelas), Hampi (KA), Fatehpur Sikri (UP), Pattadakal (KA Vesara), Great Living Chola Temples (Brihadisvara+Gangaikondacholapuram+Airavatesvara), Sanchi (MP), Humayun Tomb & Qutb & Red Fort (Delhi), Bhimbetka (MP), Rani-ki-Vav (₹100 note, Patan GJ), Le Corbusier (Chandigarh). Two UNESCO Heritage Cities: Ahmedabad (1st, 2017) & Jaipur (2nd, 2019)!', summaryHi: '1983 में सर्वप्रथम अजंता, एलोरा, आगरा किला व ताजमहल शामिल; रानी की वाव (पाटन, ₹100 नोट); 2 विश्व धरोहर शहर: अहमदाबाद (2017 पहला) व जयपुर (2019 दूसरा)!', trick: '1983 Fab 4 = 2 in MH (Ajanta/Ellora) + 2 in Agra (Fort/Taj)! Two Cities = Ahmedabad (2017) & Jaipur (2019)!', trickHi: '1983 प्रथम 4: अजंता-एलोरा (MH) व आगरा किला-ताजमहल (UP)! 2 शहर: अहमदाबाद व जयपुर!' },
        { no: 'CULT-UNESCO-NAT-MIX-ICH', displayNo: '7 Natural + 1 Mixed', hot: true, metaTag: 'Nature & ICH 15', title: 'All 7 Natural Sites, 1 Mixed (Khangchendzonga) & 15 Intangible Heritage Elements (Garba 2023)', titleHi: 'सभी 7 प्राकृतिक, 1 मिश्रित (कंचनजंगा 2016) एवं 15 अमूर्त विरासत (दुर्गा पूजा/गरबा)', summary: '7 NATURAL Sites: Kaziranga (1985 Assam), Keoladeo (1985 RJ), Manas (1985 Assam), Sundarbans (1987 WB), Nanda Devi & Valley of Flowers (1988/2005 UK), Western Ghats (2012), Great Himalayan NP (2014 HP)! 1 MIXED SITE: Khangchendzonga National Park (Sikkim, 2016 — India’s ONLY Mixed WHS!). 15 ICH Elements: Vedic Chanting, Ramlila, Kutiyattam, Ramman, Mudiyettu, Kalbelia, Chhau (JH/WB/OD), Ladakh Buddhist Chanting, Sankirtana (Manipur), Thatheras, Yoga (2016), Nowruz, Kumbh Mela (2017), Durga Puja Kolkata (2021), Garba of Gujarat (2023 — 15th & latest!).', summaryHi: '7 प्राकृतिक: काजीरंगा, केवलादेव, मानस (1985), सुंदरबन (1987), नंदा देवी (1988/2005), पश्चिमी घाट (2012), ग्रेट हिमालयन (2014)। 1मात्र मिश्रित: कंचनजंगा NP (सिक्किम 2016)! नवीनतम अमूर्त (ICH): 14वां दुर्गा पूजा (2021), 15वां गुजरात का गरबा (2023)!', trick: '36 Cultural + 7 Natural + 1 Mixed (Khangchendzonga) = 44! Latest ICH = Garba (2023) after Durga Puja (2021)!', trickHi: '36 सांस्कृतिक + 7 प्राकृतिक + 1 मिश्रित (कंचनजंगा) = 44 कुल UNESCO स्थल!' },
      ],
    },
  ],
};

const TEMPLES_ARTS_SUBSECTION = {
  id: 'temples-arts',
  roman: 'ARTS',
  title: 'Temples (Nagara/Dravida/Vesara), Caves, Sculptures, 8 Dances, 6 Philosophies & 11 Classical Languages',
  titleHi: 'मंदिर शैलियाँ, गुफाएँ, मूर्ति-चित्रकला, 8 शास्त्रीय नृत्य, षड्दर्शन एवं 11 शास्त्रीय भाषाएँ (अक्टू 2024)',
  range: 'Architecture · Dances · 11 Languages',
  color: '#be185d',
  summary: 'Complete Art & Culture reference: Nagara vs Dravida vs Vesara, Gandhara vs Mathura vs Amaravati sculpture, 6 Orthodox + 3 Heterodox Philosophies, and ALL 11 Classical Languages (added Oct 2024!).',
  summaryHi: 'नागर/द्रविड़/बेसर मंदिर; गांधार/मथुरा/अमरावती मूर्तियाँ; 8 शास्त्रीय नृत्य; षड्दर्शन एवं भारत की सभी 11 शास्त्रीय भाषाएँ (अक्टू 2024 में मराठी-पाली-प्राकृत-असमिया-बंगाली शामिल)!',
  clusters: [
    {
      id: 'cult-arch-sculpt-dance',
      title: 'Temple Architecture, Caves, Sculpture Schools & 8 Classical Dances',
      titleHi: 'मंदिर शैलियाँ (नागर/द्रविड़/बेसर), गुफाएँ, मूर्तिकला एवं 8 शास्त्रीय नृत्य',
      rangeLabel: 'Arch · Sculpt · Dance',
      hook: 'Nagara(Curvilinear Shikhara+Amalaka, Khajuraho/Konark) vs Dravida(Stepped Vimana+Gopuram+Tank, Brihadisvara/Meenakshi) vs Vesara(Star Hoysala Soapstone)!',
      hookHi: 'नागर (शिखर+आमलक: खजुराहो, कोणार्क, देवगढ़) | द्रविड़ (विमान+गोपुरम: बृहदीश्वर, मीनाक्षी) | बेसर (तारा आकार होयसल)!',
      items: [
        { no: 'CULT-TEMPLE-STYLES', displayNo: '3 Temple Styles', hot: true, metaTag: 'Nagara/Dravida/Vesara', title: 'Nagara (North — Shikhara), Dravida (South — Vimana & Gopuram) & Vesara (Deccan)', titleHi: 'नागर (उत्तरी — शिखर), द्रविड़ (दक्षिणी — विमान व गोपुरम) तथा बेसर (दक्कन संकर) शैली', summary: 'NAGARA: Raised platform (Jagati), curvilinear Shikhara topped by Amalaka & Kalasha, usually no boundary walls/Gopurams (Dashavatara Deogarh UP earliest Gupta Shikhara, Khajuraho MP, Konark Black Pagoda, Modhera Sun). DRAVIDA: Boundary walls with towering GOPURAMS, stepped pyramid Vimana with octagonal Shikhara, inner water tank (Brihadisvara Thanjavur, Shore Temple Mahabalipuram, Meenakshi Madurai, Vittala Hampi). VESARA (Chalukya/Hoysala): Hybrid stellate star-plan in carved soapstone (Pattadakal, Belur, Halebidu). BIHAR GEM: Mahabodhi (earliest Gupta brick tower) & Mundeshwari Devi Kaimur (oldest octagonal functional Hindu temple!).', summaryHi: 'नागर: जगत (चबूतरा), वक्र शिखर+आमलक (खजुराहो, कोणार्क); द्रविड़: ऊंचे प्रवेशद्वार गोपुरम, सीढ़ीदार पिरामिड विमान (बृहदीश्वर); बेसर: तारकीय सोपस्टोन (पट्टदकल/बेलूर); बिहार: मुंडेश्वरी मंदिर (कैमूर, प्राचीनतम अष्टकोणीय)।', trick: 'Nagara=Curved Shikhara+Amalaka (No Gate) | Dravida=Stepped Vimana+Tall Gopuram+Pool | Vesara=Star Hoysala!', trickHi: 'नागर=शिखर+आमलक; द्रविड़=गोपुरम+तालाब+विमान; बेसर=होयसल ताराकार!' },
        { no: 'CULT-SCULPTURE-3', displayNo: '3 Sculpture Schools', hot: true, metaTag: 'Gandhara/Mathura', title: 'Gandhara (Greco-Roman Schist), Mathura (Red Sandstone Smiling) & Amaravati (White Marble)', titleHi: 'मूर्तिकला: गांधार (ग्रीको-रोमन स्लेटी शिस्ट), मथुरा (स्वदेशी लाल बलुआ) व अमरावती (सफेद संगमरमर)', summary: '1) Gandhara (NW Kushana): Greco-Roman Apollo features, wavy hair, moustache, draped toga, BLUISH-GREY SCHIST stone, exclusively Buddhist! 2) Mathura (UP Kushana/Gupta): 100% Indigenous, SPOTTED RED SANDSTONE, shaven smiling Yogi Buddha + Hindu + Jain images! 3) Amaravati (Satavahana Andhra): 100% Indigenous, WHITE MARBLE, dynamic narrative Jataka relief panels! Plus Pala Black Basalt & Chola Bronze Nataraja (Lost-wax)!', summaryHi: 'गांधार (यूनानी प्रभाव, नीला-भूरा शिस्ट, केवल बौद्ध); मथुरा (पूर्ण स्वदेशी, चित्तीदार लाल बलुआ पत्थर, बौद्ध-जैन-हिंदू); अमरावती (सफेद संगमरमर, सातवाहन, जातक कथा पैनल); चोल कांस्य नटराज (मोम ढलाई)।', trick: 'Grey Schist = Gandhara (Greek) | Red Sandstone = Mathura (3 Religions) | White Marble = Amaravati (Satavahana)!', trickHi: 'गांधार=भूरा पत्थर (यूनानी); मथुरा=लाल बलुआ (त्रिवेणी); अमरावती=सफेद संगमरमर!' },
        { no: 'CULT-8-DANCES', displayNo: '8 Dances + Folk', hot: true, metaTag: 'Sangeet Natak', title: 'All 8 Classical Dances of Sangeet Natak Akademi (+ Chhau 9th Semi-Classical & Regional Paintings)', titleHi: 'भारत के 8 शास्त्रीय नृत्य (असम सत्तरिया 2000 नवीनतम) व लोक नृत्य/चित्रकला (वारली, कलमकारी, गोंड)', summary: '8 Classical Dances (SNA): Bharatanatyam (Tamil Nadu), Kathak (North India — Birju Maharaj), Kathakali (Kerala — men/green-red makeup), Mohiniyattam (Kerala — feminine lasya), Kuchipudi (Andhra — brass plate Tarangam), Odissi (Odisha — Tribhanga), Manipuri (Manipur — Raslila), SATTRIYA (Assam — Srimanta Sankardeva, 8th added in 2000!). Note Ministry of Culture also recognizes Chhau (Seraikela/Purulia/Mayurbhanj). Folk Painting Match: Warli (Maharashtra rice-paste geometry), Pattachitra (Odisha cloth), Kalamkari (AP bamboo pen), Bani Thani (Kishangarh Rajasthan — "Mona Lisa of India"), Phad (RJ), Kalamkari (AP)!', summaryHi: '8 शास्त्रीय नृत्य: भरतनाट्यम (TN), कथक (उ. भारत), कथकली व मोहिनीअट्टम (केरल), कुचिपुड़ी (आंध्र), ओडिसी (ओडिशा), मणिपुरी (मणिपुर), सत्तरिया (असम — शंकरदेव, 2000 में 8वां)! चित्रकला: बणी-ठणी (किशनगढ़), वारली (MH), पट्टचित्र (OD), कलमकारी (AP)।', trick: 'Assam’s SATTRIYA (Sankardeva, added 2000) is the 8th SNA Classical Dance! Kuchipudi=Andhra; Kathakali+Mohini=Kerala!', trickHi: 'सत्तरिया (असम, शंकरदेव 2000) = 8वां शास्त्रीय नृत्य! केरल के दो = कथकली व मोहिनीअट्टम!' },
      ],
    },
    {
      id: 'cult-philosophy-11lang',
      title: '6 Orthodox Philosophies (Shad-Darshana) & All 11 Classical Languages (Oct 2024)',
      titleHi: 'षड्दर्शन (6 आस्तिक व 3 नास्तिक) तथा भारत की सभी 11 शास्त्रीय भाषाएँ (अक्टूबर 2024 अद्यतन)',
      rangeLabel: '6+3 Schools · 11 Languages',
      hook: 'Shad-Darshana Founders: Samkhya(Kapila Oldest!), Yoga(Patanjali), Nyaya(Gautama), Vaisheshika(Kanada Atom!), Purva Mimamsa(Jaimini), Vedanta(Badarayana)! 11 Classical Languages: 6 Old + 5 Added 3 Oct 2024 ("Ma-P-P-A-B": Marathi, Pali, Prakrit, Assamese, Bengali)!',
      hookHi: 'षड्दर्शन: सांख्य(कपिल), योग(पतंजलि), न्याय(गौतम), वैशेषिक(कणाद), पूर्व मीमांसा(जैमिनी), उत्तर मीमांसा(बादरायण)! 11 शास्त्रीय भाषाएँ: पुरानी 6 + अक्टू 2024 में 5 (मराठी, पाली, प्राकृत, असमिया, बंगाली)!',
      items: [
        { no: 'CULT-6-PHILOSOPHY', displayNo: 'Shad-Darshana', hot: true, metaTag: 'Indian Philosophy', title: '6 Orthodox (Samkhya-Kapila to Vedanta) & 3 Heterodox (Charvaka, Buddhism, Jainism)', titleHi: 'षड्दर्शन: सांख्य (कपिल मुनि), योग (पतंजलि), न्याय (गौतम), वैशेषिक (कणाद), मीमांसा व चार्वाक', summary: 'ORTHODOX (Accept Vedas): 1) Samkhya (Kapila — OLDEST! Dualistic Purusha+Prakriti); 2) Yoga (Patanjali — Ashtanga 8 limbs); 3) Nyaya (Akshapada Gautama — Logic & 4 Pramanas); 4) Vaisheshika (Kanada — Atomic Theory Anu!); 5) Purva Mimamsa (Jaimini — Vedic rituals/Dharma); 6) Uttara Mimamsa / Vedanta (Badarayana — Upanishads). HETERODOX (Reject Vedas): Charvaka/Lokayata (Materialism — Perception ONLY), Buddhism, Jainism!', summaryHi: 'सांख्य (कपिल — प्राचीनतम, पुरुष-प्रकृति), योग (पतंजलि), न्याय (गौतम — तर्क), वैशेषिक (कणाद — परमाणुवाद!), पूर्व मीमांसा (जैमिनी), वेदांत (बादरायण)। नास्तिक: चार्वाक (भौतिकवाद), बौद्ध, जैन!', trick: 'Samkhya=Kapila(Oldest) | Vaisheshika=Kanada(Atomic) | Nyaya=Gautama(Logic) | Yoga=Patanjali | Mimamsa=Jaimini!', trickHi: 'सांख्य=कपिल(प्राचीनतम); वैशेषिक=कणाद(परमाणु); न्याय=गौतम(तर्क); योग=पतंजलि!' },
        { no: 'CULT-11-CLASSICAL-LANG', displayNo: '11 Classical Langs', hot: true, metaTag: 'Oct 2024 Expansion', title: 'All 11 Classical Languages: 6 Prior + 5 Added Oct 3, 2024 (Marathi, Pali, Prakrit, Assamese, Bengali)', titleHi: 'सभी 11 शास्त्रीय भाषाएँ (अक्टू 2024 में 5 नई: मराठी, पाली, प्राकृत, असमिया, बंगाली — मगध की पाली भी!)', summary: 'Previously 6: Tamil (2004 — 1st!), Sanskrit (2005), Kannada (2008), Telugu (2008), Malayalam (2013), Odia (2014). On 3 October 2024 Cabinet added 5 NEW LANGUAGES -> Total = 11: MARATHI, PALI (Buddhism canonical rooted in Magadha Bihar!), PRAKRIT (Jain Agamas & Ashokan Edicts!), ASSAMESE, and BENGALI! Criterion requires 1,500–2,000 years antiquity!', summaryHi: 'पुरानी 6: तमिल(2004 प्रथम), संस्कृत(2005), कन्नड़(2008), तेलुगु(2008), मलयालम(2013), ओडिया(2014)! 3 अक्टू 2024 को 5 नई जुड़ीं -> कुल 11: मराठी, पाली (मगध/बौद्ध भाषा!), प्राकृत (अशोक/जैन!), असमिया, बंगाली!', trick: 'Old 6 ("Ta-S-K-T-M-O") + Oct 2024 Fab-5 ("B-A-M-P-P": Bengali, Assamese, Marathi, PALI, PRAKRIT) = 11 Classical Languages!', trickHi: 'पुरानी 6 + अक्टू 2024 में 5 नई = 11: "प-प्र-म-अ-ब" (पाली, प्राकृत, मराठी, असमिया, बंगाली)!' },
      ],
    },
  ],
};

const BOOKS_TRAVELLERS_SUBSECTION = {
  id: 'books-travellers',
  roman: 'BOOKS',
  title: 'Famous Books & Authors (Ancient–Modern) + All Foreign Travellers',
  titleHi: 'प्रमुख ऐतिहासिक व आधुनिक पुस्तकें-लेखक एवं सभी विदेशी यात्री (मेगास्थनीज से बर्नियर तक)',
  range: 'Books (Antiquity–1947) · 13 Travellers',
  color: '#7c3aed',
  summary: 'Unfailing BPSC Match-the-Pairs zone: Classical Sanskrit/Tamil/Medieval Chronicles, Nationalist/Revolutionary Books & Newspapers, and All 13 Foreign Travellers with Monarch & Book.',
  summaryHi: 'अर्थशास्त्र, राजतरंगिणी, इंडिका, किताब-उल-हिंद, गीता रहस्य, अनहैप्पी इंडिया, इंडिया विंस फ्रीडम तथा मेगास्थनीज, फाहियान, ह्वेनसांग, अलबरूनी, इब्नबतूता, निकोली कोंटी व बर्नियर।',
  clusters: [
    {
      id: 'cult-books-ancient-medieval',
      title: 'Ancient, Sangam & Medieval Classics (Panini to Dara Shikoh)',
      titleHi: 'प्राचीन, संगम व मध्यकालीन प्रमुख पुस्तकें एवं लेखक',
      rangeLabel: 'Ancient & Medieval Books',
      hook: 'Mudrarakshasa=Vishakhadatta | Mrichchhakatika=Shudraka | Rajatarangini=Kalhana (Kashmir) | Silappadikaram=Ilango Adigal | Mahabhashya=Patanjali | Arthashastra=Kautilya!',
      hookHi: 'मुद्राराक्षस=विशाखदत्त; मृच्छकटिकम=शूद्रक; राजतरंगिणी=कल्हण (कश्मीर); शिलप्पादिकारम=इलंगो अडिगल; इंडिका=मेगास्थनीज!',
      items: [
        { no: 'CULT-BOOKS-ANCIENT', displayNo: 'Ancient Books', hot: true, metaTag: 'Match Favourite', title: 'Arthashastra, Ashtadhyayi, Mudrarakshasa, Kalidasa, Mrichchhakatika, Tirukkural & Rajatarangini', titleHi: 'अर्थशास्त्र (कौटिल्य), अष्टाध्यायी (पाणिनी), मुद्राराक्षस (विशाखदत्त), मृच्छकटिकम व राजतरंगिणी (कल्हण)', summary: 'Ashtadhyayi (Panini — 1st Sanskrit grammar); Mahabhashya (Patanjali); Arthashastra (Kautilya — Saptanga polity); Indica (Megasthenes); Mudrarakshasa (Vishakhadatta — Chandragupta Maurya’s rise!); Mrichchhakatika (Shudraka); Kalidasa plays (Abhijnanasakuntalam, Meghadutam, Malavikagnimitram); Buddhacharita (Ashvaghosha — Sanskrit!); Harshacharita (Banabhatta); Gita Govinda (Jayadeva); RAJATARANGINI (Kalhana, 1148 CE — 1st true history of Kashmir); Sangam: Tolkappiyam, Tirukkural (Tiruvalluvar), Silappadikaram (Ilango Adigal), Manimekalai!', summaryHi: 'अष्टाध्यायी=पाणिनी; महाभाष्य=पतंजलि; मुद्राराक्षस=विशाखदत्त; मृच्छकटिकम=शूद्रक; बुद्धचरित=अश्वघोष; गीतगोविंद=जयदेव; राजतरंगिणी=कल्हण (कश्मीर का इतिहास); तिरुक्कुरल=तिरुवल्लुवर; शिलप्पादिकारम=इलंगो अडिगल।', trick: 'Buddhacharita is SANSKRIT (by Ashvaghosha, NOT Pali)! Rajatarangini = Kalhana (Kashmir History)!', trickHi: 'बुद्धचरित संस्कृत में (अश्वघोष); राजतरंगिणी = कल्हण (कश्मीर इतिहास); मुद्राराक्षस = विशाखदत्त!' },
        { no: 'CULT-BOOKS-MEDIEVAL', displayNo: 'Medieval Chronicles', hot: true, metaTag: 'Persian / Arabic', title: 'Al-Biruni, Minhaj (Bihar!), Amir Khusrau, Baburnama, Ain-i-Akbari & Dara Shikoh', titleHi: 'किताब-उल-हिंद (अलबरूनी), तबकात-ए-नासिरी (मिन्हाज), बाबरनामा, अकबरनामा व सिरे-ए-अकबर (दारा शिकोह)', summary: 'Kitab-ul-Hind (Al-Biruni, Arabic); Chachnama (Arab conquest of Sindh); Tabaqat-i-Nasiri (Minhaj-us-Siraj — records Bakhtiyar Khalji in Bihar!); Khazain-ul-Futuh & Tughlaqnama (Amir Khusrau — "Tuti-i-Hind" invented Sitar/Tabla/Qawwali); Tarikh-i-Firoz Shahi (Barani); Tuzuk-i-Baburi (Babur, Chagatai Turkish — Abdul Rahim translated to Persian); Humayunnama (sister Gulbadan Begum!); Akbarnama & Ain-i-Akbari (Abul Fazl); Muntakhab-ut-Tawarikh (Badauni); Padmavat (Malik Muhammad Jayasi 1540); Sirr-i-Akbar (Dara Shikoh — 52 Upanishads into Persian!).', summaryHi: 'किताब-उल-हिंद=अलबरूनी (अरबी); तबकात-ए-नासिरी=मिन्हाज (बख्तियार का बिहार आक्रमण); बाबरनामा=बाबर (तुर्की भाषा!); हुमायूँनामा=गुलबदन बेगम; अकबरनामा=अबुल फजल; पद्मावत=मलिक मु. जायसी; उपनिषद अनुवाद=दारा शिकोह!', trick: 'Babur wrote in TURKISH (Not Persian!) | Gulbadan Begum wrote Humayunnama | Minhaj documented Bakhtiyar in Bihar!', trickHi: 'बाबरनामा तुर्की भाषा में (अकबर/हुमायूँनामा फारसी); तबकात-ए-नासिरी (मिन्हाज) = बिहार का बख्तियार हमला!' },
      ],
    },
    {
      id: 'cult-books-modern-travellers',
      title: 'Modern Freedom Struggle Books, Newspapers & All 13 Foreign Travellers',
      titleHi: 'आधुनिक भारत की पुस्तकें/समाचार पत्र (1857–1947) एवं सभी 13 प्रमुख विदेशी यात्री',
      rangeLabel: 'Modern Books & 13 Travellers',
      hook: 'Modern Stars: Poverty & Un-British Rule (Naoroji) | Gita Rahasya (Tilak) | Unhappy India (Lala) | Indian Struggle (Bose) | Discovery of India (Nehru) | India Wins Freedom (Azad) | India Divided (Rajendra Prasad Bihar!)!',
      hookHi: 'नौरोजी (ड्रेन थ्योरी), तिलक (गीता रहस्य/केसरी), लाजपत राय (अनहैप्पी इंडिया), बोस (इंडियन स्ट्रगल), डॉ. राजेंद्र प्रसाद (इंडिया डिवाइडेड)!',
      items: [
        { no: 'CULT-BOOKS-MODERN', displayNo: 'Modern Classics', hot: true, metaTag: 'Authors & Papers', title: 'Naoroji, Tilak, Savarkar, Lajpat Rai, Gandhi, Bose, Rajendra Prasad & Ambedkar Works', titleHi: 'स्वतंत्रता संग्राम की पुस्तकें व पत्र: नौरोजी, तिलक, लाजपत राय, सावरकर, गांधी, बोस व डॉ. राजेंद्र प्रसाद', summary: 'Dadabhai Naoroji: "Poverty & Un-British Rule in India" (Drain Theory), Rast Goftar; Tilak: Gita Rahasya (Mandalay jail), Kesari (Marathi) & Mahratta (English); R.C. Dutt: "Economic History of India"; Lala Lajpat Rai: "Unhappy India"; Savarkar: "The Indian War of Independence 1857"; Gandhi: "Hind Swaraj" (1909), "My Experiments with Truth", Young India, Harijan; Subhas Bose: "The Indian Struggle"; JL Nehru: "Discovery of India"; Maulana Azad: "India Wins Freedom", Al-Hilal; Dr. RAJENDRA PRASAD (Bihar): "India Divided", "Satyagraha at Champaran"; Sachin Sanyal: "Bandi Jiwan"; Ambedkar: "Annihilation of Caste", Mooknayak!', summaryHi: 'नौरोजी (पावर्टी & अन-ब्रिटिश रूल); तिलक (गीता रहस्य, केसरी/मराठा); सावरकर (1857 युद्ध); गांधी (हिंद स्वराज, यंग इंडिया, हरिजन); बोस (इंडियन स्ट्रगल); नेहरू (डिस्कवरी ऑफ इंडिया); डॉ. राजेंद्र प्रसाद (इंडिया डिवाइडेड)!', trick: 'Note Language Swap: Tilak’s KESARI = Marathi, MAHRATTA = English! Bose = Indian Struggle | Rajendra Prasad = India Divided!', trickHi: 'तिलक उलटफेर: "केसरी = मराठी" & "मराठा = अंग्रेजी"! राजेंद्र प्रसाद = इंडिया डिवाइडेड; शचींद्र सान्याल = बंदी जीवन!' },
        { no: 'CULT-13-TRAVELLERS', displayNo: '13 Travellers', hot: true, metaTag: 'Ruler-Country Match', title: 'Megasthenes, Fa-Hien, Hiuen Tsang, Al-Biruni, Ibn Battuta, Nicolo Conti, Abdur Razzaq, Hawkins, Roe, Tavernier & Bernier', titleHi: 'प्रमुख विदेशी यात्री: मेगास्थनीज (मौर्य), फाहियान (गुप्त), ह्वेनसांग (हर्ष), इब्नबतूता (MBT), कोंटी/रज्जाक (विजयनगर), बर्नियर', summary: 'Greek: Megasthenes (Chandragupta Maurya — Indica). Chinese: Fa-Hien (399-414 CE CG II — Fo-Kwo-Ki), Hiuen Tsang (629-645 CE Harsha — Nalanda, Si-Yu-Ki), I-Tsing (671-695 Nalanda!). Tibetan: Dharmasvamin (1234 — Karnats of Bihar!), Taranatha. Arab/African: Al-Biruni (with Mahmud Ghazni), Ibn Battuta (Morocco 1333 — MBT’s Qazi, Rihla). Vijayanagara: Marco Polo (1292 Pandyas), Nicolo Conti (Italy — Deva Raya I), Abdur Razzaq (Persia — Deva Raya II), Domingo Paes & Duarte Barbosa (Portugal — Krishnadevaraya). Mughal Europeans: Ralph Fitch (Akbar), Hawkins & Thomas Roe (Jahangir), Francois Bernier (French physician — Aurangzeb/Dara) & Tavernier (French jeweller)!', summaryHi: 'मेगास्थनीज (चंद्रगुप्त मौर्य), फाहियान (चंद्रगुप्त II), ह्वेनसांग (हर्षवर्धन/नालंदा), धर्मस्वामी (बिहार कर्णाट), अलबरूनी (गजनवी), इब्नबतूता (मोरक्को — MBT), निकोली कोंटी (देवराय I), अब्दुर रज्जाक (फारस — देवराय II), डोमिंगो पायस (कृष्णदेवराय), थॉमस रो (जहांगीर), बर्नियर व टैवर्नियर (शाहजहां/औरंगजेब)!', trick: 'Vijayanagara Sequence: Conti (DevaRaya I) -> Razzaq (DevaRaya II) -> Paes/Barbosa (Krishnadevaraya)! Bihar Special: Dharmasvamin (1234)!', trickHi: 'विजयनगर क्रम: कोंटी (देवराय I) -> रज्जाक (देवराय II) -> पायस (कृष्णदेवराय)! बिहार = धर्मस्वामी (1234), मेगास्थनीज!' },
      ],
    },
  ],
};

const INSCRIPTIONS_TREATIES_SUBSECTION = {
  id: 'inscriptions-treaties',
  roman: 'EDICTS',
  title: 'Famous Inscriptions, Historic Treaties, Coinage & British Commissions',
  titleHi: 'प्रमुख अभिलेख (हाथीगुम्फा से ऐहोल), भारतीय सिक्के, ऐतिहासिक संधियाँ एवं ब्रिटिश आयोग',
  range: '12 Inscriptions · 10 Treaties · Commissions',
  color: '#b45309',
  summary: 'Epigraphic anchors (Bogazkoi 1400 BCE, Hathigumpha, Junagadh, Allahabad, Mehrauli, Eran Sati 510 CE, Aihole, Uttaramerur), Punch-marked to Rupee coins, Major Treaties & Commissions.',
  summaryHi: 'बोगजकोई (1400 BCE), हाथीगुम्फा (खारवेल), जूनागढ़ (रुद्रदामन), प्रयाग प्रशस्ति, एरण (510 ई. प्रथम सती), ऐहोल, उत्तरमेरुर, सिक्कों का इतिहास व प्रमुख ब्रिटिश आयोग।',
  clusters: [
    {
      id: 'cult-inscriptions-coins',
      title: '12 Landmark Inscriptions & Evolution of Indian Coinage',
      titleHi: '12 ऐतिहासिक अभिलेख एवं भारतीय सिक्कों का विकास क्रम (आहत से रुपया)',
      rangeLabel: 'Epigraphy & Coins',
      hook: 'Rudradaman Junagadh=1st Chaste Sanskrit! | Kharavela Hathigumpha=Prakrit/Kalinga Nanda Canal | Bhanugupta Eran (510 CE)=1st Sati Epigraph | Parantaka I Uttaramerur=Chola Village Democracy!',
      hookHi: 'जूनागढ़ (रुद्रदामन)=प्रथम विशुद्ध संस्कृत! एरण (510 ई., भानुगुप्त)=सती प्रथा का प्रथम अभिलेख! उत्तरमेरुर=चोल ग्राम स्वशासन! हाथीगुम्फा=खारवेल!',
      items: [
        { no: 'CULT-INSCRIPTIONS', displayNo: '12 Inscriptions', hot: true, metaTag: 'Match Favourite', title: 'Bogazkoi, Sohgaura (Maurya Famine), Hathigumpha, Junagadh, Prayag, Eran (Sati), Aihole & Uttaramerur', titleHi: 'प्रमुख अभिलेख: बोगजकोई, सोहगौरा, हाथीगुम्फा (खारवेल), जूनागढ़, प्रयाग, एरण (सती 510), ऐहोल व उत्तरमेरुर', summary: 'Bogazkoi (1400 BCE Turkey — Indra/Varuna/Mitra/Nasatya!); Sohgaura & Mahasthan (earliest Mauryan famine relief copper-plates); Ashokan Rummindei (Lumbini tax cut 1/8th) & RE XIII (Kalinga); Besnagar Garuda Pillar (Heliodorus — Bhagavata); Hathigumpha (Kharavela of Kalinga, 1st c. BCE Prakrit); Junagadh/Girnar (Rudradaman I, 150 CE — 1st long pure SANSKRIT, Sudarshana Lake!); Nasik Prashasti (Gautami Balasri — Gautamiputra Satakarni); Prayag Prashasti (Harisena — Samudragupta); Bhitari (Skandagupta — Hunas); ERAN Pillar (510 CE Bhanugupta — 1st epigraphic SATI!); Aihole (Ravikirti — Pulakeshin II beats Harsha); Uttaramerur (Parantaka I — Chola village elections)!', summaryHi: 'बोगजकोई (1400 ई.पू. वैदिक देवता); रुम्मिनदेई (बुद्ध जन्म/कर 1/8); जूनागढ़ (रुद्रदामन — प्रथम विशुद्ध संस्कृत, सुदर्शन झील); एरण (510 ई., भानुगुप्त — प्रथम सती अभिलेख); ऐहोल (रविकीर्ति — पुलकेशिन II); उत्तरमेरुर (चोल चुनाव)!', trick: '1st Sanskrit=Junagadh(Rudradaman) | 1st Sati=Eran 510 CE(Bhanugupta) | Chola Democracy=Uttaramerur | Harsha defeated=Aihole!', trickHi: 'प्रथम संस्कृत=जूनागढ़; प्रथम सती=एरण (510); चोल ग्राम सभा=उत्तरमेरुर; हर्ष पराजय=ऐहोल!' },
        { no: 'CULT-COINAGE', displayNo: 'Coin Evolution', hot: false, metaTag: 'Numismatics', title: 'Punch-Marked (6th c. BCE), Indo-Greek Portraits, Kushana Gold, Gupta Dinara & Sher Shah Rupiya', titleHi: 'भारतीय मुद्रा: आहत/पञ्चमार्क, इंडो-ग्रीक (लिखित/राजा चित्र), कुषाण (शुद्ध स्वर्ण), गुप्त (सर्वाधिक स्वर्ण) व शेरशाह (रुपया)', summary: '6th c. BCE: Punch-marked silver Karshapanas (5 symbols, NO legends). Indo-Greeks: 1st to issue gold coins & coins with ruler portraits/names in India! Kushanas (Vima Kadphises/Kanishka): purest gold Dinars. Satavahanas: LEAD & Potin coins! Guptas: LARGEST number of gold coins (Dinara) + Rupaka silver! Iltutmish: Silver Tanka & Copper Jital. SHER SHAH SURI (Bihar!): Silver RUPIYA (178 grains — ancestor of modern Indian Rupee)!', summaryHi: 'आहत/पञ्चमार्क (प्राचीनतम चांदी, बिना लेख); इंडो-ग्रीक (नाम व चित्र वाले पहले सिक्के); सातवाहन (सीसा/पोटिन सिक्के); कुषाण (शुद्धतम स्वर्ण); गुप्त (सर्वाधिक स्वर्ण सिक्के); इल्तुतमिश (टंका-जीतल); शेरशाह (चांदी का रुपया 178 ग्रेन)!', trick: '1st Gold+Portraits=Indo-Greeks | Purest Gold=Kushanas | Lead=Satavahanas | Most Gold=Guptas | Modern Rupee Father=SHER SHAH!', trickHi: 'प्रथम नाम/सोना=इंडो-ग्रीक; शुद्धतम स्वर्ण=कुषाण; सर्वाधिक स्वर्ण=गुप्त; आधुनिक रुपया जनक=शेरशाह सूरी!' },
      ],
    },
    {
      id: 'cult-treaties-commissions',
      title: 'Decisive Historic Treaties (1665–1932) & Landmark British Commissions',
      titleHi: 'प्रमुख ऐतिहासिक संधियाँ (पुरंदर 1665 से पूना पैक्ट 1932) एवं प्रमुख ब्रिटिश आयोग (शिक्षा/अकाल/पुलिस)',
      rangeLabel: 'Treaties & Commissions',
      hook: 'Purandar (1665 Shivaji-JaiSingh) -> Allahabad (1765 Diwani) -> Salbai (1782) -> Bassein (1802) -> Amritsar (1809 Sutlej) -> Sugauli (1816 Bihar!) -> Lahore (1846) -> Lucknow Pact (1916) -> Gandhi-Irwin (1931) -> Poona Pact (1932)!',
      hookHi: 'संधियाँ: पुरंदर(1665) -> इलाहाबाद(1765) -> सालबाई(1782) -> बसीन(1802) -> अमृतसर(1809) -> सुगौली(1816 बिहार) -> गांधी-इरविन(1931) -> पूना पैक्ट(1932)!',
      items: [
        { no: 'CULT-TREATIES-10', displayNo: '10 Key Treaties', hot: true, metaTag: 'Chronology Match', title: 'Purandar (1665), Allahabad (1765), Salbai (1782), Bassein (1802), Sugauli (1816) & Poona Pact (1932)', titleHi: 'पुरंदर (1665), इलाहाबाद (1765), सालबाई (1782), बसीन (1802), सुगौली (1816 बिहार), गांधी-इरविन (1931) व पूना पैक्ट (1932)', summary: 'Purandar (1665): Shivaji ceded 23 forts to Jai Singh I; Allahabad (Aug 1765): Clive got Bengal-Bihar-Orissa Diwani from Shah Alam II; Seringapatam (1792): Tipu ceded half Mysore; Bassein (1802): Baji Rao II accepted Subsidiary Alliance; Amritsar (1809): Ranjit Singh & Metcalfe (Sutlej frontier); SUGAULI (1816, Champaran Bihar): Anglo-Nepal war ended; Yandabo (1826): 1st Burmese War; Gandhi-Irwin (5 Mar 1931); Poona Pact (24 Sept 1932 Yerwada — Gandhi & Ambedkar gave joint electorates with 148 reserved seats vs 71 in Communal Award)!', summaryHi: 'पुरंदर(1665 शिवाजी-जयसिंह); इलाहाबाद(1765 बिहार-बंगाल दीवानी); सालबाई(1782); अमृतसर(1809 रणजीत सिंह-मेटकॉफ); सुगौली(1816 चंपारण-नेपाल); गांधी-इरविन(5 मार्च 1931); पूना पैक्ट(24 सितं 1932 गांधी-अंबेडकर — 71 से बढ़ाकर 148 आरक्षित सीटें)!', trick: '1765 Allahabad=Diwani | 1809 Amritsar=Sutlej | 1816 Sugauli=Champaran Bihar! Poona Pact = 1932 (148 seats, joint electorate)!', trickHi: '1765 इलाहाबाद(दीवानी) | 1809 अमृतसर(सतलुज) | 1816 सुगौली(नेपाल/चंपारण) | 1932 पूना पैक्ट(148 सीटें)!' },
        { no: 'CULT-BRITISH-COMMISSIONS', displayNo: 'British Commissions', hot: true, metaTag: 'Edu / Police / Famine', title: 'Wood’s Despatch (1854), Hunter (1882), Strachey (1880), Fraser (1902), Saddler (1917) & Simon/Royal Commissions', titleHi: 'प्रमुख ब्रिटिश आयोग: वुड डिस्पैच (1854), हंटर (1882), स्ट्रेची (अकाल 1880), फ्रेजर (पुलिस 1902), सैडलर व बटलर', summary: 'EDUCATION: Macaulay Minute (1835), Wood’s Despatch (1854 — "Magna Carta of Indian Education", 3 Universities 1857), Hunter Commission (1882 — primary edu under Ripon!), Raleigh/Univ Act (1902-04 Curzon), Saddler (1917 Calcutta Univ), Hartog (1929), Wardha/Nai Talim (1937 Zakir Husain), Sargent (1944). OTHERS: Campbell/Strachey (1880) & MacDonnell (1900) Famine; Frazer Commission (1902–03 Police CID under Curzon); Aitchison (1886) & Islington/Lee (1923 ICS); Butler Committee (1927 Paramountcy with Princely States); Whitley (1929 Labour); Muddiman (1924 Dyarchy); Peel (1858 Army)!', summaryHi: 'शिक्षा: वुड्स डिस्पैच (1854 मैग्नाकार्टा), हंटर (1882 प्राथमिक), सैडलर (1917), वर्धा (1937)! अकाल: स्ट्रेची (1880) व मैकडॉनेल (1900); पुलिस सुधार: फ्रेजर (1902 कर्जन); देसी रियासत: बटलर (1927); श्रम: व्हिटली (1929); द्वैध शासन: मुडीमैन (1924)!', trick: 'Edu="W-H-R-S" (Wood 54 -> Hunter 82 -> Raleigh 02 -> Saddler 17) | Frazer=Police(1902) | Strachey=Famine | Butler=Princes | Whitley=Workers!', trickHi: 'वुड्स(1854 मैग्नाकार्टा), हंटर(1882 शिक्षा — 1919 हंटर जलियांवाला से अलग!), फ्रेजर(पुलिस), स्ट्रेची(अकाल), बटलर(रियासतें)!' },
      ],
    },
  ],
};

export default {
  id: 'culture',
  title: 'Art, Culture & Master DBs',
  titleHi: 'कला, संस्कृति एवं मास्टर डेटाबेस',
  subSections: [
    UNESCO_SITES_SUBSECTION,
    TEMPLES_ARTS_SUBSECTION,
    BOOKS_TRAVELLERS_SUBSECTION,
    INSCRIPTIONS_TREATIES_SUBSECTION,
  ],
};
