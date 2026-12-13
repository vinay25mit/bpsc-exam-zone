// Indian & Bihar Economy Subject Dataset — Individual Plans & Granular Cards
// Prefix keys: ECO-

import { EXPORT_ECONOMY_EXTRA_BY_SUBSECTION } from './modules/economy200';

function withExtraClusters(sub) {
  const extra = EXPORT_ECONOMY_EXTRA_BY_SUBSECTION[sub.id];
  return extra && extra.length ? { ...sub, clusters: [...sub.clusters, ...extra] } : sub;
}

const FIVE_YEAR_PLANS_SUBSECTION = {
  id: 'five-year-plans',
  roman: 'PLANS',
  title: 'All 12 Five-Year Plans (1951–2017), Plan Holidays, LPG 1991 & NITI Aayog',
  titleHi: 'सभी 12 पंचवर्षीय योजनाएँ (प्रत्येक अलग कार्ड), योजना अवकाश, 1991 LPG व नीति आयोग',
  range: 'Plans 1–12 · Holidays · 1991 · NITI',
  color: '#0e7490',
  summary: 'Individual card for every Five-Year Plan (1st through 12th) with exact dates, economic models, slogans, targets vs actuals, steel/bank/Green Revolution milestones & NITI Aayog.',
  summaryHi: 'प्रथम से बारहवीं तक सभी 12 पंचवर्षीय योजनाओं के अलग-अलग कार्ड (मॉडल, लक्ष्य, प्राप्ति, नारे, इस्पात संयंत्र, बैंक राष्ट्रीयकरण) व नीति आयोग।',
  clusters: [
    {
      id: 'eco-plans-1to6-indiv',
      title: 'Five-Year Plans 1 to 6, Plan Holidays (1966–69) & Rolling Plan (1978–80)',
      titleHi: 'पंचवर्षीय योजना 1 से 6, योजना अवकाश (1966–69) व अनवरत योजना (1978–80)',
      rangeLabel: '8 Plan Cards',
      hook: '1st=Harrod-Domar(Agri) | 2nd=Mahalanobis(3 Steel) | 3rd=Gadgil(Failure) | Holiday=Green Rev | 4th=14 Banks | 5th=Garibi Hatao | Rolling=Myrdal | 6th=NABARD!',
      hookHi: '1=हैरोड-डोमर(कृषि) | 2=महालनोबिस(3 इस्पात) | 3=गाडगिल(विफल) | अवकाश=हरित क्रांति | 4=14 बैंक | 5=गरीबी हटाओ | अनवरत=मिर्डल | 6=नाबार्ड!',
      items: [
        { no: 'ECO-PLAN-01', displayNo: '1st Plan (1951–56)', hot: true, metaTag: 'Harrod–Domar', title: '1st Five-Year Plan (1951–56): Harrod–Domar Model, Agriculture, Dams & 3.6% Growth', titleHi: 'प्रथम योजना (1951–56): हैरोड-डोमर मॉडल (K.N. राज), कृषि, बाँध व 3.6% विकास दर', summary: 'PM Nehru; Harrod-Domar Model (drafted K.N. Raj). Target 2.1% -> Actual 3.6%! Focus on agriculture, refugee rehab & irrigation: Bhakra-Nangal, Hirakud, Mettur dams; Community Development Prog (1952); 5 IITs begun!', summaryHi: 'कृषि, सिंचाई व मूल्य स्थिरता पर बल; लक्ष्य 2.1% के विरुद्ध 3.6% सफल वृद्धि; भाखड़ा-नांगल, हीराकुंड, सामुदायिक विकास कार्यक्रम (1952)!', trick: '1st = Harrod-Domar Dams & Agri (Beat 2.1% target cleanly at 3.6%)!', trickHi: 'प्रथम=हैरोड-डोमर (कृषि व बाँध — लक्ष्य से अधिक 3.6% प्राप्त)!' },
        { no: 'ECO-PLAN-02', displayNo: '2nd Plan (1956–61)', hot: true, metaTag: 'Mahalanobis', title: '2nd Plan (1956–61): Nehru–Mahalanobis Model, Heavy Industry & 3 Steel Plants', titleHi: 'द्वितीय योजना (1956–61): नेहरू-महालनोबिस मॉडल, भारी उद्योग व 3 इस्पात संयंत्र', summary: 'P.C. Mahalanobis Model; Target 4.5% -> Actual 4.27%. Rapid heavy industrialization & IPR 1956 ("Socialist pattern"); built BHILAI (USSR), ROURKELA (W. Germany) & DURGAPUR (UK) Steel Plants! Triggered 1957 forex crunch.', summaryHi: 'महालनोबिस मॉडल; भारी उद्योग: भिलाई (रूस), राउरकेला (जर्मनी), दुर्गापुर (UK) इस्पात संयंत्र व औद्योगिक नीति 1956; 1957 में विदेशी मुद्रा संकट!', trick: '2nd = Mahalanobis Heavy Steel ("Bhilai-Russia, Rourkela-Germany, Durgapur-UK")!', trickHi: 'द्वितीय=महालनोबिस भारी उद्योग (भिलाई-रूस, राउरकेला-जर्मनी, दुर्गापुर-ब्रिटेन)!' },
        { no: 'ECO-PLAN-03', displayNo: '3rd Plan (1961–66)', hot: true, metaTag: 'Worst Failure (2.84%)', title: '3rd Plan (1961–66): Gadgil Yojana, Bokaro Steel & Collapse Amid 2 Wars + Drought', titleHi: 'तृतीय योजना (1961–66): गाडगिल योजना, बोकारो, FCI (1965) व युद्ध-अकाल से सबसे विफल (2.84%)', summary: 'Gadgil Yojana (John Sandee & S. Chakravarty). Target 5.6% -> Actual crashed to 2.84% (WORST Plan)! Hit by 1962 China war, 1965 Pak war, severe 1965–66 famine & 1966 Rupee devaluation! Founded Bokaro Steel (USSR), FCI & CACP (1965).', summaryHi: 'लक्ष्य 5.6% बनाम 2.84% (सबसे विफल योजना) — 1962 चीन युद्ध, 1965 पाक युद्ध, अकाल व 1966 अवमूल्यन; बोकारो इस्पात व FCI (1965) स्थापना।', trick: '3rd = Worst Failure (1962 War + 1965 War + 1965 Famine + 1966 Devaluation)!', trickHi: 'तृतीय = सबसे असफल (दो युद्ध + भीषण सूखा + 1966 मुद्रा अवमूल्यन)!' },
        { no: 'ECO-PLAN-HOLIDAY', displayNo: 'Plan Holiday (1966–69)', hot: true, metaTag: '3 Annual Plans', title: 'Plan Holiday (1966–69 · Three Annual Plans): Launch of Green Revolution', titleHi: 'योजना अवकाश (1966–69 · तीन वार्षिक योजनाएँ): हरित क्रांति का शुभारंभ', summary: 'Long-term 5-year planning paused under Indira Gandhi amid famine & forex distress; 3 Annual Plans prioritized crisis recovery & launched India’s GREEN REVOLUTION (HYV seeds + fertilizers + irrigation -> wheat boom)!', summaryHi: 'युद्ध व सूखा संकट से उबरने हेतु 3 वार्षिक योजनाएँ; इसी काल में HYV बीजों से हरित क्रांति की शुरुआत हुई!', trick: '1966–69 Plan Holiday = GREEN REVOLUTION Born!', trickHi: 'योजना अवकाश (1966–69) = हरित क्रांति की शुरुआत!' },
        { no: 'ECO-PLAN-04', displayNo: '4th Plan (1969–74)', hot: true, metaTag: 'Stability + 14 Banks', title: '4th Plan (1969–74): "Growth with Stability", 14 Banks Nationalized & Smiling Buddha', titleHi: 'चतुर्थ योजना (1969–74): स्थिरता संग विकास, 14 बैंकों का राष्ट्रीयकरण (1969) व पोखरण-I', summary: 'Rudra-Manne Model (Gadgil Formula for state transfers!). Target 5.7% -> Actual 3.30% (1971 war + 1973 Oil shock inflation). Landmarks: 14 Major Banks Nationalized (1969), Operation Flood (1970) & Smiling Buddha Nuclear Test (May 1974)!', summaryHi: 'अशोक रुद्र मॉडल; 14 बैंकों का राष्ट्रीयकरण (1969), श्वेत क्रांति (1970), स्माइलिंग बुद्धा परमाणु परीक्षण (1974); 1971 युद्ध व तेल संकट।', trick: '4th = Gadgil Formula + 14 Banks (1969) + Smiling Buddha (1974)!', trickHi: 'चौथी = गाडगिल फॉर्मूला + 14 बैंक राष्ट्रीयकरण (1969) + ऑपरेशन फ्लड!' },
        { no: 'ECO-PLAN-05', displayNo: '5th Plan (1974–78)', hot: true, metaTag: 'Garibi Hatao · 4 Yrs', title: '5th Plan (1974–78): D.P. Dhar Model, "Garibi Hatao", RRBs (1975) — Ended 1 Year Early!', titleHi: 'पांचवीं योजना (1974–78): डी.पी. धर मॉडल, "गरीबी हटाओ", RRB (1975) व एक वर्ष पूर्व समाप्त!', summary: 'D.P. Dhar Model; Target 4.4% -> Actual 4.80%. Famous slogan "GARIBI HATAO" (Poverty Eradication) & Minimum Needs Programme; RRBs launched (Oct 2, 1975)! Terminated 1 yr early in 1978 by Morarji Desai’s Janata Govt!', summaryHi: 'डी.पी. धर मॉडल; "गरीबी हटाओ" नारा, न्यूनतम आवश्यकता कार्यक्रम, RRB (1975); जनता सरकार द्वारा 1 वर्ष पहले (1978) ही समाप्त!', trick: '5th = D.P. Dhar ("Garibi Hatao" + Only ran 4 years 1974–78)!', trickHi: '5वीं=डी.पी. धर ("गरीबी हटाओ", 4 वर्ष में ही समाप्त)!' },
        { no: 'ECO-PLAN-ROLLING', displayNo: 'Rolling Plan (1978–80)', hot: true, metaTag: 'Gunnar Myrdal', title: 'Rolling Plan (1978–80): Janata Govt Annual Rolling Plan (Gunnar Myrdal / Lakdawala)', titleHi: 'अनवरत / रोलिंग योजना (1978–80): जनता सरकार (गुन्नार मिर्डल अवधारणा / डी.टी. लकड़वाला)', summary: 'Inspired by Nobel laureate Gunnar Myrdal ("Asian Drama") & implemented by D.T. Lakdawala during PM Morarji Desai’s tenure; emphasized employment & cottage industries before Indira Gandhi scrapped it in 1980.', summaryHi: 'मोरारजी देसाई सरकार में गुन्नार मिर्डल की अवधारणा पर आधारित अनवरत योजना (लघु उद्योग/रोजगार), जिसे 1980 में पुनः समाप्त किया गया।', trick: 'Rolling Plan (78–80) = Concept by GUNNAR MYRDAL + Architect D.T. Lakdawala!', trickHi: 'रोलिंग प्लान (1978–80) = गुन्नार मिर्डल (एशियन ड्रामा) व डी.टी. लकड़वाला!' },
        { no: 'ECO-PLAN-06', displayNo: '6th Plan (1980–85)', hot: true, metaTag: 'NABARD 1982', title: '6th Plan (1980–85): Input-Output Model, NABARD (1982), EXIM & 6 Banks Nationalized', titleHi: 'छठी योजना (1980–85): इनपुट-आउटपुट मॉडल, नाबार्ड (1982), EXIM बैंक व 6 अन्य बैंक राष्ट्रीयकरण', summary: 'Input-Output Model; Target 5.2% -> Actual 5.66%! Poverty alleviation via IRDP/NREP/RLEGP; established NABARD (12 July 1982 Sivaraman Comm.), EXIM Bank (1982) & nationalized 6 more banks (1980)!', summaryHi: 'लक्ष्य 5.2% से अधिक 5.66% वृद्धि; नाबार्ड (12 जुलाई 1982) व EXIM बैंक स्थापना, IRDP गरीबी उन्मूलन व 6 बैंक राष्ट्रीयकरण (1980)।', trick: '6th = IRDP Poverty Drive + NABARD (1982) + 6 More Banks (1980)!', trickHi: 'छठी=नाबार्ड(1982) + EXIM + IRDP + 6 बैंक राष्ट्रीयकरण!' },
      ],
    },
    {
      id: 'eco-plans-7to12-indiv',
      title: 'Five-Year Plans 7 to 12, 1991 LPG Reforms & NITI Aayog (2015)',
      titleHi: 'पंचवर्षीय योजना 7 से 12 (सर्वाधिक 8% वृद्धि), 1991 LPG व नीति आयोग',
      rangeLabel: '8 Plan Cards',
      hook: '7th=SEBI/Hindu Rate broken -> 1991=LPG -> 8th=WTO -> 9th=Social Justice -> 10th=RTI/MGNREGA -> 11th=8.0% PEAK! -> 12th=Sustainable/Last -> NITI(2015)!',
      hookHi: '7=SEBI | 1991=LPG | 8=WTO | 9=सामाजिक न्याय | 10=RTI/MGNREGA | 11=8.0% शीर्ष! | 12=सतत/अंतिम | नीति आयोग(2015)!',
      items: [
        { no: 'ECO-PLAN-07', displayNo: '7th Plan (1985–90)', hot: true, metaTag: 'Broke Hindu Rate', title: '7th Plan (1985–90): "Food, Work & Productivity", Wage-Goods Model, SEBI (1988) & JRY', titleHi: 'सातवीं योजना (1985–90): "भोजन, कार्य व उत्पादकता" — हिंदू वृद्धि दर टूटी (6.01%) व SEBI (1988)', summary: 'Wage-Goods Model (Vakil & Brahmananda); Actual 6.01% decisively broke the stagnant 3.5% "Hindu Rate of Growth"! Created SEBI (1988) & Jawahar Rozgar Yojana (1989); IT/telecom push.', summaryHi: 'लक्ष्य 5.0% के मुकाबले 6.01% (हिंदू विकास दर समाप्त); सेबी स्थापना (1988) व जवाहर रोजगार योजना (1989)।', trick: '7th = "Food, Work, Productivity" + Broke 3.5% Hindu Growth + SEBI 1988!', trickHi: '7वीं = "रोटी, काम व उत्पादकता" + हिंदू विकास दर टूटी (6.01%) + SEBI (1988)!' },
        { no: 'ECO-PLAN-LPG-1991', displayNo: 'LPG Reforms (1991)', hot: true, metaTag: 'BoP Crisis Rescue', title: '1990–92 Annual Plans & 1991 LPG Reforms (Rao–Manmohan Era · Forex $1.2B Crisis)', titleHi: '1990–92 वार्षिक योजना एवं 1991 LPG सुधार (राव-मनमोहन मॉडल · विदेशी मुद्रा $1.2B संकट)', summary: 'Forex reserves collapsed to ~$1.2B (barely 2 weeks imports!); India airlifted gold! PM P.V. Narasimha Rao & FM Manmohan Singh unveiled LPG (July 24, 1991): delicensing, MRTP asset cap removal, PSU disinvestment, 51% automatic FDI & rupee devaluation!', summaryHi: 'जुलाई 1991 भुगतान संतुलन संकट (केवल 2 सप्ताह का विदेशी मुद्रा भंडार) के बीच उदारीकरण, निजीकरण व वैश्वीकरण (LPG) सुधार लागू!', trick: '24 July 1991 = Rao–Manmohan LPG Big Bang ($1.2B forex crisis rescue)!', trickHi: '24 जुलाई 1991 = नरसिंह राव व डॉ. मनमोहन सिंह द्वारा ऐतिहासिक LPG सुधार!' },
        { no: 'ECO-PLAN-08', displayNo: '8th Plan (1992–97)', hot: true, metaTag: 'Indicative Plan · WTO', title: '8th Plan (1992–97): Rao–Manmohan Indicative Model, India Joins WTO (1995) & Mid-Day Meal', titleHi: 'आठवीं योजना (1992–97): राव-मनमोहन सांकेतिक मॉडल, WTO सदस्यता (1995) व मध्याह्न भोजन (1995)', summary: 'First Indicative Plan prioritizing human capital; Target 5.6% -> Actual 6.78%! Landmarks: Current Account Convertibility (1994), India joined WTO (Jan 1, 1995) & Mid-Day Meal Scheme (1995)!', summaryHi: 'मानव विकास प्राथमिकता; लक्ष्य 5.6% विरुद्ध 6.78% सफलता; भारत WTO का संस्थापक सदस्य (1 जन 1995) व मध्याह्न भोजन योजना!', trick: '8th = Rao–Manmohan Indicative Plan + WTO (Jan 1, 1995) + Mid-Day Meal (1995)!', trickHi: '8वीं = सांकेतिक योजना + WTO (1995) + मिड-डे मील (1995)!' },
        { no: 'ECO-PLAN-09', displayNo: '9th Plan (1997–2002)', hot: false, metaTag: 'Social Justice', title: '9th Plan (1997–2002): "Growth with Social Justice & Equality" — Golden Quad, PMGSY & SSA', titleHi: 'नौवीं योजना (1997–2002): "सामाजिक न्याय व समानता के साथ विकास" — PMGSY व सर्व शिक्षा अभियान', summary: 'Target 6.5% -> Actual 5.40% (1997 Asian Crisis, Kargil 1999, sanctions). Launched NHDP Golden Quadrilateral, PMGSY Rural Roads (2000) & Sarva Shiksha Abhiyan (2001)!', summaryHi: 'स्वर्णिम चतुर्भुज, प्रधानमंत्री ग्राम सड़क योजना (2000) व सर्व शिक्षा अभियान (2001); एशियाई संकट व कारगिल युद्ध का प्रभाव।', trick: '9th = Social Justice & Equality + PMGSY (2000) + SSA (2001)!', trickHi: '9वीं = सामाजिक न्याय + PMGSY (2000) + सर्व शिक्षा (2001)!' },
        { no: 'ECO-PLAN-10', displayNo: '10th Plan (2002–07)', hot: false, metaTag: 'Monitorable Targets', title: '10th Plan (2002–07): FRBM Act (2003), MGNREGA (2005), RTI (2005) & 7.6% Growth', titleHi: 'दसवीं योजना (2002–07): FRBM (2003), मनरेगा (2005), सूचना का अधिकार RTI (2005) व 7.6% वृद्धि', summary: 'Monitorable Targets Model aiming to double per-capita income in 10 yrs; Actual 7.60% (vs 8.0% target). Enacted FRBM Act (2003), MGNREGA (2005), RTI Act (2005) & NRHM!', summaryHi: 'लक्ष्य 8.0% बनाम 7.60%; FRBM कानून (2003), मनरेगा (2005) व सूचना का अधिकार अधिनियम RTI (2005) पारित!', trick: '10th = Trio of Rights (FRBM 2003 + MGNREGA 2005 + RTI 2005)!', trickHi: '10वीं = FRBM (2003) + मनरेगा (2005) + RTI (2005)!' },
        { no: 'ECO-PLAN-11', displayNo: '11th Plan (2007–12)', hot: true, metaTag: 'HIGHEST 8.0% Growth', title: '11th Plan (2007–12 · Rangarajan): "Faster & More Inclusive Growth" — HIGHEST 8.0% Growth!', titleHi: 'ग्यारहवीं योजना (2007–12 · रंगराजन): "तीव्र व अधिक समावेशी विकास" — सर्वाधिक 8.0% विकास दर!', summary: 'Drafted by C. Rangarajan; achieved INDIA’S HIGHEST EVER 5-year average GDP growth (8.00% vs 9.0% target) despite 2008 Global Financial Crisis! Enacted RTE Act (2009) & launched UIDAI/Aadhaar (2009)!', summaryHi: 'सी. रंगराजन प्रारूप; सभी योजनाओं में सर्वाधिक 8.0% औसत विकास दर! शिक्षा का अधिकार RTE (2009) व आधार/UIDAI (2009) प्रारंभ।', trick: '11th = "Faster & Inclusive" -> RECORD HIGHEST 8.0% Growth + RTE (2009) + Aadhaar!', trickHi: '11वीं = सर्वाधिक विकास दर (8.0%) + RTE (2009) + आधार!' },
        { no: 'ECO-PLAN-12', displayNo: '12th Plan (2012–17)', hot: true, metaTag: 'Final FYP · Sustainable', title: '12th Plan (2012–17): "Faster, Sustainable & More Inclusive Growth" (Final Plan -> GST/NITI)', titleHi: 'बारहवीं योजना (2012–17): "तीव्र, सतत (Sustainable) और अधिक समावेशी विकास" (अंतिम योजना)', summary: 'Final Five-Year Plan of India (Actual ~6.9% vs 8.0% target). Added key theme "SUSTAINABLE"! Saw NFSA (2013), Jan Dhan (2014), NITI Aayog creation (2015), IBC (2016) & GST rollout prep!', summaryHi: 'भारत की अंतिम पंचवर्षीय योजना; इसमें "सतत/धारणीय (Sustainable)" शब्द जोड़ा गया; NFSA (2013), जन धन (2014), IBC (2016) व नीति आयोग (2015)!', trick: '12th = Final FYP -> Adds word "SUSTAINABLE" ("Faster, Sustainable, More Inclusive")!', trickHi: '12वीं (अंतिम योजना) = "तीव्र, सतत (Sustainable) व अधिक समावेशी विकास"!' },
        { no: 'ECO-NITI-AAYOG', displayNo: 'NITI Aayog (2015)', hot: true, metaTag: 'Executive Think Tank', title: 'NITI Aayog (1 Jan 2015): Bottom-Up Cooperative Federalism & Zero Fund Power', titleHi: 'नीति आयोग (1 जनवरी 2015): बॉटम-अप दृष्टिकोण, सहकारी संघवाद व शून्य धन आवंटन शक्ति', summary: 'Est. Jan 1, 2015 via Executive Resolution (neither constitutional nor statutory); replaced Planning Commission. Chair: PM; Governing Council: All State CMs + UT CMs/LGs. "Bottom-Up" Think Tank with ZERO power to allocate funds (unlike Finance Commission!). Publishes Aspirational Districts, SDG India Index & National MPI (12 indicators)!', summaryHi: 'कार्यपालिका संकल्प (1 जन 2015) से गठित; गैर-संवैधानिक; अध्यक्ष PM; कोई धन आवंटन शक्ति नहीं; राष्ट्रीय MPI (12 संकेतक) व SDG सूचकांक जारी करता है।', trick: '1 Jan 2015 NITI = Non-Constitutional, Non-Statutory, Bottom-Up Think Tank with NO Money Tap!', trickHi: 'नीति आयोग (1 जन 2015) = गैर-संवैधानिक थिंक टैंक, बॉटम-अप मॉडल, कोई वित्त शक्ति नहीं!' },
      ],
    },
  ],
};

const BANKING_RBI_SUBSECTION = {
  id: 'banking-rbi',
  roman: 'RBI',
  title: 'RBI, Monetary Policy Corridor (Repo/SDF/MSF), Banking & Regulators',
  titleHi: 'RBI, मौद्रिक नीति (रेपो, SDF, MSF, CRR, SLR), बैंकिंग सुधार (NPA/IBC) व नियामक',
  range: 'RBI 1935 · MPC · Money Supply',
  color: '#1d4ed8',
  summary: 'RBI (Hilton Young), 6-member MPC (4%±2%), Quantitative Corridor (SDF Floor — Repo — MSF Ceiling, CRR, SLR), M0–M3 Money, RRBs, NABARD, SIDBI, SEBI & DICGC ₹5L.',
  summaryHi: 'RBI स्थापना (1935), MPC (4%±2%), रेपो/SDF/MSF/CRR/SLR, M1/M3 मुद्रा, नाबार्ड (1982), सिडबी (लखनऊ), सेबी, NPA (90 दिन) व DICGC (₹5 लाख)।',
  clusters: [
    {
      id: 'eco-rbi-monetary',
      title: 'RBI, MPC (4% ± 2%), Policy Corridor (SDF-Repo-MSF), CRR & SLR',
      titleHi: 'RBI, MPC व मौद्रिक नीति उपकरण (SDF, रेपो, MSF, CRR, SLR)',
      rangeLabel: 'Monetary Policy',
      hook: 'Corridor: SDF(Floor — ZERO collateral!) <= Repo <= MSF(Ceiling +25bps)! CRR=Cash with RBI(0% interest) vs SLR=At Bank itself!',
      hookHi: 'कॉरिडोर: SDF(तल, बिना जमानत) <= रेपो <= MSF(छत)! CRR=केवल नकद RBI के पास; SLR=बैंक स्वयं रखता है!',
      items: [
        { no: 'ECO-RBI-MPC', displayNo: 'RBI & MPC', hot: true, metaTag: '1935 / 1949', title: 'RBI (Hilton Young 1935, Nat. 1949) & 6-Member MPC (4% ± 2% CPI-Combined Target)', titleHi: 'RBI (हिल्टन यंग 1935, राष्ट्रीयकरण 1949) व 6-सदस्यीय MPC (लक्ष्य 4%±2% CPI)', summary: 'Recommended by Hilton Young Commission (1926); est. 1 April 1935 (RBI Act 1934); nationalized Jan 1, 1949. Monetary Policy Committee (Sec 45ZB, 6 members: 3 RBI + 3 Govt, Governor has casting vote!): Inflation target = CPI-Combined 4% ± 2% (2%–6%)! WPI excludes Services!', summaryHi: 'हिल्टन यंग आयोग (1926) -> 1 अप्रैल 1935 को RBI स्थापना (1 जन 1949 राष्ट्रीयकरण); MPC (6 सदस्य: 3 RBI+3 सरकार, लक्ष्य 4%±2% CPI); WPI में सेवाएँ नहीं!', trick: 'MPC=6 (3 RBI + 3 Govt) -> 4% ± 2% CPI-C! WPI=Goods ONLY (Zero Services)!', trickHi: 'MPC=6 सदस्य (3+3); लक्ष्य 4%±2% CPI; WPI में केवल वस्तुएँ सेवाएँ नहीं!' },
        { no: 'ECO-POLICY-TOOLS', displayNo: 'Repo / SDF / CRR', hot: true, metaTag: 'Liquidity Corridor', title: 'Repo, SDF (Collateral-Free Floor), MSF (Ceiling), OMO, CRR (Cash) & SLR (At Bank)', titleHi: 'रेपो, SDF (न्यूनतम तल), MSF (छत), OMO, CRR (केवल नकद) व SLR (बैंक पास तरलता)', summary: 'Repo Rate (short-term RBI lending); SDF (2022 — collateral-free liquidity absorption forming LAF FLOOR!); MSF (overnight dipping into SLR -> CEILING!); CRR (pure CASH parked at RBI with 0% interest); SLR (Cash+Gold+G-secs kept inside bank). Tight/Dear Money = Raise Repo/CRR to tame Inflation!', summaryHi: 'रेपो (अल्पकालिक उधार); SDF (बिना गिरवी जमा — कॉरिडोर तल); MSF (आपात छत); CRR (केवल नकद RBI के पास बिना ब्याज); SLR (बैंक स्वयं के पास नकद/स्वर्ण/प्रतिभूति)।', trick: 'Beat Inflation -> RAISE Repo/CRR/SLR! SDF = ZERO Collateral Floor vs Reverse Repo = Collateral!', trickHi: 'महंगाई घटाने को रेपो/CRR बढ़ाते हैं! SDF=बिना जमानत कॉरिडोर तल; CRR=केवल नकद RBI पास!' },
      ],
    },
    {
      id: 'eco-banking-regulators',
      title: 'Money Supply (M0–M3), NPA (90d), IBC, NABARD, SIDBI, RRB & DICGC ₹5L',
      titleHi: 'मुद्रा आपूर्ति (M1/M3), NPA, IBC 2016, नाबार्ड, सिडबी (लखनऊ), RRB एवं DICGC',
      rangeLabel: 'Banking & Markets',
      hook: 'M1=Narrow/Most Liquid | M3=Broad(M1+Time)! RRBs=1975 (50:15:35) | NABARD=1982 | SIDBI=Lucknow | NPA=90 Days | DICGC=₹5L!',
      hookHi: 'M1=संकीर्ण (सर्वाधिक तरल) | M3=व्यापक | RRB=1975 (50:15:35) | नाबार्ड=1982 | सिडबी=लखनऊ | NPA=90 दिन | DICGC=₹5L!',
      items: [
        { no: 'ECO-MONEY-SUPPLY', displayNo: 'M0 / M1 / M3', hot: true, metaTag: 'Monetary Aggregates', title: 'M0 (Reserve Money), M1 (Narrow — Most Liquid) & M3 (Broad Money)', titleHi: 'M0 (आरक्षित मुद्रा), M1 (संकीर्ण — सर्वाधिक तरल) एवं M3 (व्यापक मुद्रा)', summary: 'M0 = Currency in circulation + Bank deposits at RBI. M1 (MOST LIQUID!) = Currency with public + Demand Deposits (CA/SA) + Other RBI deposits. M3 (Broad Money) = M1 + Time Deposits (FD/RD) with commercial banks!', summaryHi: 'M1 (जनता नकदी + मांग जमा — सर्वाधिक तरल); M3 (M1 + सावधि जमा FD — व्यापक मुद्रा)।', trick: 'Most Liquid = M1 (Cash + Demand) | Broad Money = M3 (M1 + Fixed/Time Deposits)!', trickHi: 'सर्वाधिक तरल=M1; व्यापक मुद्रा=M3 (M1+सावधि जमा)!' },
        { no: 'ECO-INSTITUTIONS', displayNo: 'NABARD/SIDBI/IBC', hot: true, metaTag: 'Regulators & DFIs', title: 'RRBs (1975 50:15:35), NABARD (1982), SIDBI (Lucknow), SEBI (1992), NPA (>90d) & DICGC (₹5L)', titleHi: 'RRB (1975), नाबार्ड (1982 शिवरामन), सिडबी (लखनऊ), सेबी (1992), NPA (>90 दिन), IBC व DICGC ₹5L', summary: 'RRBs (Oct 2, 1975 — 50% Centre : 15% State : 35% Sponsor Bank). NABARD (12 July 1982, B. Sivaraman Comm.). SIDBI (1990, HQ LUCKNOW). SEBI (Statutory Act 1992). NPA = loan overdue >90 DAYS! IBC 2016 = 180+90d (max 330d) NCLT resolution! DICGC covers up to ₹5 LAKH/depositor/bank! Payments Banks (NO credit cards/loans); SFBs (75% PSL)!', summaryHi: 'RRB (2 अक्टू 1975 — 50:15:35); नाबार्ड (1982 शिवरामन); सिडबी (लखनऊ); सेबी (1992); NPA = 90 दिन; DICGC जमा बीमा = ₹5 लाख!', trick: 'RRB Split="50:15:35" | SIDBI="Lucknow" | NABARD="Sivaraman 1982" | NPA=">90d" | DICGC="₹5 Lakh"!', trickHi: 'RRB=50:15:35 | सिडबी=लखनऊ | नाबार्ड=शिवरामन 1982 | NPA=90 दिन | DICGC=₹5 लाख!' },
        { no: 'ECO-REGULATORS-CAPITAL-MKTS', displayNo: 'DFIs & Capital Mkts', hot: true, metaTag: 'EXIM / IRDAI / T-Bills', title: 'EXIM, NHB, MUDRA, IRDAI (Hyderabad), PFRDA + Capital Market Terms (T-Bills/G-Secs/Bull/Bear)', titleHi: 'अन्य वित्तीय निकाय (EXIM, NHB, MUDRA, IRDAI हैदराबाद, PFRDA) एवं पूंजी बाजार (T-Bills, G-Secs, तेजड़िया/मंदड़िया)', summary: 'DFIs & Regulators: EXIM Bank (1982 trade finance); NHB (1988 housing — govt-owned); MUDRA (2015: Shishu <=₹50k, Kishore ₹50k–5L, Tarun ₹5L–10L, Tarun Plus <=₹20L!); NaBFID (2021 infrastructure DFI); IRDAI (1999/2000 HQ HYDERABAD — Insurance); PFRDA (NPS/APY Pension regulator)! CAPITAL MARKETS (SEBI-regulated): Money Market (<1 yr: Treasury Bills 91/182/364 days at discount, ZERO coupon; Call Money; Commercial Paper) vs Capital Market (>1 yr: Primary IPO/FPO vs Secondary NSE/BSE SENSEX-30/NIFTY-50, T+1 settlement!); BULL (rising prices) vs BEAR (falling prices)!', summaryHi: 'EXIM बैंक (1982); मुद्रा योजना (शिशु ₹50k, किशोर ₹5L, तरुण ₹10L, तरुण प्लस ₹20L); IRDAI (मुख्यालय हैदराबाद — बीमा); PFRDA (पेंशन)! मुद्रा बाजार (<1 वर्ष: T-Bills 91/182/364 दिन) व पूंजी बाजार (IPO/BSE/NSE T+1 निपटान); बुल=तेजड़िया बनाम बेयर=मंदड़िया!', trick: 'SIDBI=Lucknow vs IRDAI=Hyderabad! MUDRA Tarun Plus=₹20L! T-Bills=<1 Yr ZERO Coupon (91/182/364d)!', trickHi: 'सिडबी=लखनऊ, IRDAI=हैदराबाद; T-Bills = 91/182/364 दिन; बुल=तेजी, बेयर=मंदी!' },
      ],
    },
  ],
};

const FISCAL_CURVES_SUBSECTION = {
  id: 'fiscal-curves',
  roman: 'FISCAL',
  title: 'Budget, GST, Economic Curves, MSP & Global Institutions (IMF/WB/WTO)',
  titleHi: 'बजट, GST, आर्थिक वक्र (लॉरेंज/फिलिप्स/लाफर), MSP व IMF/विश्व बैंक/WTO',
  range: 'Curves · Tax · AoA Boxes',
  color: '#0369a1',
  summary: 'National Income (NNP_FC), Primary Deficit, GST/16th FC, Economic Curves (Lorenz/Gini/Phillips/Laffer/Kuznets/Engel), MSP (CACP->CCEA), NFSA 2013 & IMF/World Bank/WTO Boxes.',
  summaryHi: 'राष्ट्रीय आय, प्राथमिक घाटा, GST/16वां वित्त आयोग, 5 आर्थिक वक्र, MSP (22 फसलें), NFSA 2013 व IMF/WB (ICSID नहीं)/WTO।',
  clusters: [
    {
      id: 'eco-curves-fiscal',
      title: 'Economic Curves, National Income & Fiscal / GST Pillars',
      titleHi: 'राष्ट्रीय आय, राजकोषीय घाटा / GST एवं 5 प्रमुख आर्थिक वक्र',
      rangeLabel: 'Macro & Curves',
      hook: 'Primary Deficit = Fiscal Deficit - Interest! Curves: Gini(Inequality) | Phillips(Inflation vs Jobs) | Laffer(Tax) | Kuznets(Growth-Inequality) | Engel(Food % share)!',
      hookHi: 'प्राथमिक घाटा = राजकोषीय घाटा − ब्याज! वक्र: गिनी(असमानता), फिलिप्स(मुद्रास्फीति-बेरोजगारी), लाफर(कर), कुजनेट्स(विकास-असमानता), एंजेल(भोजन %)!',
      items: [
        { no: 'ECO-NI-DEFICITS', displayNo: 'NI, Deficits & GST', hot: true, metaTag: 'Macro & Fiscal', title: 'NNP at Factor Cost, Naoroji/V.K.R.V. Rao, Primary Deficit, GST (2017) & 16th Finance Comm.', titleHi: 'राष्ट्रीय आय (NNP_FC), राजकोषीय/प्राथमिक घाटा, GST (1 जुलाई 2017) व 16वां वित्त आयोग', summary: 'Dadabhai Naoroji (1867–68: ₹20/cap) -> V.K.R.V. Rao (1st scientific 1931–32). NI = NNP at Factor Cost. Primary Deficit = Fiscal Deficit minus Interest! Art 112 Budget. GST (July 1, 2017; 101st Amend; Art 279A Council)! 16th FC (Dr. Arvind Panagariya, 2026–31) kept 41% devolution & added GDP Contribution (10%)!', summaryHi: 'नौरोजी (1867) व V.K.R.V. राव (1931); प्राथमिक घाटा = राजकोषीय घाटा − ब्याज; GST (1 जुलाई 2017); 16वां वित्त आयोग = डॉ. अरविंद पनगढ़िया (41%)।', trick: 'Primary Deficit = Fiscal Deficit - Interest! 16th FC = Arvind Panagariya (41% Share)!', trickHi: 'प्राथमिक घाटा = राजकोषीय घाटा − ब्याज! 16वां वित्त आयोग = पनगढ़िया (41%)!' },
        { no: 'ECO-UNION-BUDGET-2026', displayNo: 'Union Budget 26-27', hot: true, metaTag: 'Current Macro Numbers', title: 'Union Budget 2026–27 (₹53.47L Cr, 4.3% Deficit), Income Tax Act 2025 & GDP/GNP Formulas', titleHi: 'केंद्रीय बजट 2026–27 (₹53.47L Cr, 4.3% राजकोषीय घाटा), आयकर अधिनियम 2025 व GDP/GNP/GVA सूत्र', summary: 'UNION BUDGET 2026–27 (9th consecutive by FM Nirmala Sitharaman, first ever on Sunday 1 Feb 2026!): Total Outlay = ₹53.47 Lakh Crore; Capex = ₹12.22 Lakh Crore (~4.4% GDP!); Fiscal Deficit target = 4.3% of GDP (down from 4.4% RE 25–26); Revenue Deficit = 1.5% GDP! INCOME TAX ACT 2025: Effective 1 April 2026 replacing 1961 Act (536 sections, unified "Tax Year")! MACRO FORMULAS: GDP_MP = C+I+G+(X−M); GNP = GDP + NFIA; NDP = GDP − Depreciation; GVA_Basic + Net Indirect Taxes = GDP_MP; GDP Deflator = (Nominal/Real GDP)×100!', summaryHi: 'केंद्रीय बजट 2026–27 (कुल व्यय ₹53.47 लाख करोड़; पूंजीगत व्यय ₹12.22 लाख करोड़; राजकोषीय घाटा 4.3% GDP; राजस्व घाटा 1.5%)! नया आयकर अधिनियम 2025 (1 अप्रैल 2026 से प्रभावी, 536 धाराएँ, "कर वर्ष")! सूत्र: GNP = GDP + NFIA; GDP अपस्फीतिकारक = (नाममात्र/वास्तविक GDP)×100!', trick: 'Union 26-27 = ₹53.47L Cr | Capex = ₹12.22L Cr | FD = 4.3% | New IT Act 2025 -> Apr 1 2026 "Tax Year"!', trickHi: 'केंद्रीय बजट 26-27 = ₹53.47L Cr, पूंजीगत ₹12.22L Cr, घाटा 4.3%! नया आयकर एक्ट 1 अप्रैल 2026!' },
        { no: 'ECO-5-CURVES', displayNo: '5 Economic Curves', hot: true, metaTag: 'Guaranteed BPSC', title: 'Lorenz/Gini, Phillips, Laffer, Kuznets & Engel’s Law + Stagflation & Debtors Gain', titleHi: '5 आर्थिक वक्र (लॉरेंज-गिनी, फिलिप्स, लाफर, कुजनेट्स, एंजेल), स्टैगफ्लेशन व मुद्रास्फीति प्रभाव', summary: 'Lorenz/Gini -> Wealth Inequality (0=equal, 1=max). Phillips -> Short-run inverse Inflation vs Unemployment. Laffer -> Tax Rate vs Tax Revenue (Inverted-U). Kuznets -> Growth vs Inequality (Inverted-U). Engel’s Law -> Richer income spends LOWER % share on food! Stagflation = High Inflation + Low Growth + Joblessness. Inflation helps DEBTORS & hurts CREDITORS!', summaryHi: 'गिनी (असमानता), फिलिप्स (महंगाई-बेरोजगारी), लाफर (कर-राजस्व), कुजनेट्स (विकास-असमानता), एंजेल (आय बढ़ने पर भोजन % घटता है); मुद्रास्फीति में ऋणी को लाभ!', trick: 'Gini=Inequality | Phillips=Inflation vs Jobs | Laffer=Tax | Engel=Food % drops! Debtors GAIN in Inflation!', trickHi: 'गिनी=असमानता | फिलिप्स=बेरोजगारी-महंगाई | लाफर=कर | एंजेल=भोजन % | ऋणी लाभ!' },
      ],
    },
    {
      id: 'eco-msp-global',
      title: 'MSP (22 Crops + FRP), NFSA 2013 & IMF / World Bank / WTO Boxes',
      titleHi: 'MSP (22 फसलें + गन्ना FRP), NFSA 2013 एवं IMF, विश्व बैंक (5 संस्थाएँ), WTO बॉक्स',
      rangeLabel: 'Trade & Food',
      hook: 'MSP=CACP recommends, CCEA approves (22 crops + FRP)! WB 5 arms: IBRD, IDA(Soft), IFC, MIGA, ICSID(No India!) | WTO: Green, Blue, Amber(MSP + Peace Clause)!',
      hookHi: 'MSP=CACP सिफारिश/CCEA मंजूरी (22 फसलें + FRP)! ICSID का भारत सदस्य नहीं! WTO में एम्बर बॉक्स = MSP!',
      items: [
        { no: 'ECO-MSP-NFSA', displayNo: 'MSP & NFSA', hot: true, metaTag: 'Agri Pricing', title: 'MSP (CACP -> CCEA · 22 Crops + Sugarcane FRP · 1.5x A2+FL) & NFSA 2013 (75%/50%)', titleHi: 'MSP (CACP सिफारिश / CCEA मंजूरी · 22 फसलें + गन्ना FRP) एवं खाद्य सुरक्षा कानून 2013', summary: 'CACP recommends, PM-headed CCEA approves! Covers 22 crops (14 Kharif + 6 Rabi + 2 Commercial) + statutory FRP for Sugarcane! Union formula: 1.5× A2+FL (vs Swaminathan 1.5× C2). NFSA 2013 covers 75% Rural + 50% Urban (5 kg/person PHH, 35 kg/family AAY; PMGKAY free till Dec 2028)!', summaryHi: 'CACP सिफारिश पर CCEA (अध्यक्ष PM) MSP घोषित करता है (22 फसलें + गन्ने का FRP); NFSA में 75% ग्रामीण व 50% शहरी कवर!', trick: '22 MSP + 1 FRP = 23! Final Say = CCEA (Cabinet)! Free grains till Dec 2028!', trickHi: '22 फसल MSP + 1 गन्ना FRP; अंतिम स्वीकृति CCEA (PM अध्यक्ष)!' },
        { no: 'ECO-IMF-WB-WTO', displayNo: 'IMF / WB / WTO', hot: true, metaTag: 'Bretton Woods & WTO', title: 'IMF (5 SDR Currencies), World Bank (India NOT in ICSID), WTO (1995) & AIIB/NDB', titleHi: 'IMF (SDR 5 मुद्राएँ), विश्व बैंक (ICSID नहीं), WTO (1 जन 1995, एम्बर बॉक्स) व AIIB/NDB', summary: 'IMF (1944 DC): SDR basket (5: USD, EUR, CNY, JPY, GBP — NO INR!). World Bank (DC): 5 arms (IBRD, IDA "Soft Loan", IFC, MIGA, ICSID — INDIA is NOT in ICSID!). WTO (Jan 1, 1995 Geneva — replaced GATT): AoA Boxes — Green (OK), Blue (quota-linked), AMBER (distorting MSP -> Bali Peace Clause!). AIIB (Beijing — India 2nd owner & #1 borrower); NDB BRICS (Shanghai)!', summaryHi: 'IMF की SDR में 5 मुद्राएँ (रुपया नहीं); विश्व बैंक के 5 अंग (भारत ICSID का सदस्य नहीं); WTO (1 जन 1995, एम्बर बॉक्स MSP); AIIB में भारत दूसरा सबसे बड़ा शेयरधारक!', trick: 'SDR = USD, EUR, CNY, JPY, GBP | World Bank IDA = Soft Loans & India NOT in ICSID | WTO = 1 Jan 1995!', trickHi: 'SDR में युआन है, रुपया नहीं! भारत ICSID का सदस्य नहीं! WTO स्थापना 1 जन 1995!' },
      ],
    },
  ],
};

const POVERTY_BIHAR_BUDGET_SUBSECTION = {
  id: 'poverty-bihar-budget',
  roman: 'POVERTY',
  title: 'Poverty Committees, Unemployment, IIP Core/MSME & Bihar Budget 2026–27',
  titleHi: 'गरीबी समितियाँ (अलग से रंगराजन), बेरोजगारी, 8 कोर उद्योग/MSME व बिहार बजट 2026–27',
  range: 'Committees · IIP · ₹3.47L Cr Budget',
  color: '#0f766e',
  summary: 'Poverty Committees chronology (Dandekar-Rath, Alagh 2400/2100 kcal, Lakdawala, Tendulkar 21.9%, Rangarajan 29.5%), Unemployment, IIP 8 Core & Bihar Budget 2026–27.',
  summaryHi: 'सभी 6 गरीबी आकलन समितियाँ, प्रच्छन्न बेरोजगारी, IIP के 8 कोर उद्योग (#1 रिफाइनरी), MSME नई सीमा व बिहार बजट 2026–27 (₹3,47,589 Cr)।',
  clusters: [
    {
      id: 'eco-poverty-jobs',
      title: 'Poverty Committees, Unemployment, IIP Core Industries & Bihar Budget 2026–27',
      titleHi: 'गरीबी समितियाँ, बेरोजगारी, IIP के 8 कोर उद्योग व बिहार बजट 2026–27',
      rangeLabel: '3 Key Cards',
      hook: 'Alagh(1979: 2400/2100 kcal) -> Lakdawala(93) -> Tendulkar(09: 21.9%!) -> Rangarajan(14: 29.5%)! IIP Top 3 = Refinery > Electricity > Steel! Bihar Budget = ₹3.47L Cr (Edu #1)!',
      hookHi: 'अलग(2400/2100) -> लकड़वाला(93) -> तेंदुलकर(21.9%) -> रंगराजन(29.5%)! IIP कोर = रिफाइनरी > बिजली > इस्पात! बिहार बजट = ₹3.47L Cr!',
      items: [
        { no: 'ECO-POVERTY-COMMS', displayNo: '6 Poverty Comm', hot: true, metaTag: 'Chronology', title: 'Working Group (62), Dandekar-Rath (71), Alagh (79), Lakdawala (93), Tendulkar (09) & Rangarajan (14)', titleHi: 'छह गरीबी समितियाँ: अलग (2400/2100 कैलोरी), लकड़वाला (1993), तेंदुलकर (2009: 21.9%) व रंगराजन (2014: 29.5%)', summary: '1962 WG -> 1971 Dandekar-Rath (2,250 kcal) -> 1979 Y.K. Alagh (2,400 Rural / 2,100 Urban kcal!) -> 1993 Lakdawala (state CPIs) -> 2009 Tendulkar (dropped calorie anchor -> 21.9% India poverty in 2011–12 at ₹27/₹33/d!) -> 2014 Rangarajan (29.5% at ₹32/₹47/d)!', summaryHi: 'वाई.के. अलग (1979: 2400 ग्रामीण / 2100 शहरी कैलोरी); सुरेश तेंदुलकर (2009: 21.9%); सी. रंगराजन (2014: 29.5% गरीबी)!', trick: 'A-L-T-R Chronology: Alagh(79) -> Lakdawala(93) -> Tendulkar(09: 21.9%) -> Rangarajan(14: 29.5%)!', trickHi: 'क्रम A-L-T-R: अलग(79) -> लकड़वाला(93) -> तेंदुलकर(09: 21.9%) -> रंगराजन(14: 29.5%)!' },
        { no: 'ECO-JOBS-IIP-MSME', displayNo: 'Jobs/IIP/MSME', hot: true, metaTag: 'Industry & Labour', title: 'Disguised Unemployment, IIP 8 Core Industries (40.27% Weight) & MSME 2025–26 Limits', titleHi: 'प्रच्छन्न बेरोजगारी, IIP के 8 कोर उद्योग (#1 रिफाइनरी) एवं नई MSME परिभाषा (2025–26)', summary: 'Disguised Unemployment = extra worker has ZERO marginal productivity (Indian farms)! 8 Core Industries (40.27% of IIP, NSO base 2011–12): Refinery Products (28.04% #1!) > Electricity (19.85%) > Steel (17.92%) > Coal > Crude > Gas > Cement > Fertilizers (2.63% lowest)! MSME 2025–26 limits: Micro <= ₹2.5 cr/₹10 cr; Small <= ₹25 cr/₹100 cr; Medium <= ₹125 cr/₹500 cr!', summaryHi: 'प्रच्छन्न बेरोजगारी = शून्य सीमांत उत्पादकता; 8 कोर उद्योग (40.27% भार — शीर्ष: रिफाइनरी > बिजली > इस्पात, अंतिम: उर्वरक); नई MSME सीमा (2.5/10 Cr, 25/100 Cr, 125/500 Cr)!', trick: 'Top 3 IIP Core = "R-E-S" (Refinery > Electricity > Steel) — Fertilizer last! Zero Marginal Output = Disguised!', trickHi: 'IIP 8 कोर शीर्ष 3 = रिफाइनरी > बिजली > इस्पात (सबसे कम उर्वरक); शून्य सीमांत उत्पादकता = प्रच्छन्न बेरोजगारी!' },
        { no: 'ECO-BIHAR-BUDGET-26', displayNo: 'Bihar Budget 26-27', hot: true, metaTag: 'Fiscal Numbers', title: 'Bihar Budget 2026–27 (₹3,47,589.76 Cr) — Education #1 (~21.7%), 2.99% Deficit & Surplus', titleHi: 'बिहार बजट 2026–27 (₹3,47,589.76 करोड़): शिक्षा सर्वोच्च (~21.7%), 2.99% घाटा व राजस्व अधिशेष', summary: 'Presented by FM Bijendra Pd. Yadav: Gross outlay ₹3,47,589.76 crore (largest-ever!), Net Exp ₹3,24,925 cr, Capex ₹63,455.84 cr (18.26%), Proj GSDP ₹13.09L cr, Fiscal Deficit 2.99–3.0% of GSDP (FRBM safe!), Revenue Surplus ₹1,143 cr! EDUCATION #1 (₹68,216 cr / ~21.7%) > Health ₹21,270 cr! Central Devolution/Grants ~74% of receipts.', summaryHi: 'कुल आकार ₹3,47,589.76 करोड़ (ऐतिहासिक सर्वाधिक); राजकोषीय घाटा 2.99–3%; राजस्व अधिशेष ₹1,143 करोड़; सर्वाधिक आवंटन शिक्षा (~21.7%) > स्वास्थ्य!', trick: 'Bihar Budget 26-27 = ₹3.47L Cr | Deficit <= 3.0% FRBM | Revenue SURPLUS | #1 Spend = EDUCATION (~21.7%)!', trickHi: 'बिहार बजट 2026-27 = ₹3.47L Cr, घाटा <3%, राजस्व अधिशेष (Surplus) व शिक्षा #1!' },
      ],
    },
  ],
};

export default {
  id: 'economy',
  title: 'Indian & Bihar Economy',
  titleHi: 'भारतीय एवं बिहार अर्थव्यवस्था',
  subSections: [
    FIVE_YEAR_PLANS_SUBSECTION,
    BANKING_RBI_SUBSECTION,
    FISCAL_CURVES_SUBSECTION,
    POVERTY_BIHAR_BUDGET_SUBSECTION,
  ].map(withExtraClusters),
};
