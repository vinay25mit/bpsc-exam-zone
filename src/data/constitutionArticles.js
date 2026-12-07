import { CONSTITUTION_PARTS_1 } from './constitutionParts1';
import { CONSTITUTION_PARTS_2, PICTURE_DECODE_PUZZLES, ROAD_REPAIR_SECTIONS } from './constitutionParts2';

// Supplement key remaining articles cleanly inside existing parts for ~190+ comprehensive coverage across 16 Stations
const SUPPLEMENTAL_BY_CLUSTER = {
  'fr-culture-remedy': [
    { no: '31A', hot: false, title: 'Saving of laws providing for acquisition of estates', titleHi: 'संपदा अधिग्रहण विधियों की व्यावृत्ति (प्रथम संशोधन 1951)', summary: 'Shields land reform, Zamindari abolition & public-utility takeover laws from Arts 14 & 19.', summaryHi: 'भूमि सुधार और जमींदारी उन्मूलन कानूनों को अनुच्छेद 14 व 19 से संरक्षण।', trick: '31A = First Amendment Agararian / Estate Reform shield.', trickHi: '31A = जमींदारी उन्मूलन व भूमि सुधार का सुरक्षा कवच।' },
    { no: '31C', hot: true, title: 'Saving of laws giving effect to DPSPs (Art 39(b) & 39(c))', titleHi: 'कुछ नीति निदेशक तत्वों (39b, 39c) को प्रभावी करने वाली विधियों का संरक्षण', summary: 'Inserted by 25th Amendment (1971); Minerva Mills (1980) held only laws aiding 39(b)&(c) cannot be struck under 14/19.', summaryHi: '25वें संशोधन 1971 से जुड़ा; 39(b)/(c) लागू करने हेतु बने कानूनों को संरक्षण।', trick: '31C = Socialist twin 39(b)-(c) over 14 & 19!', trickHi: '31C = 39(b)/(c) लागू करने वाले आर्थिक न्याय कानूनों की रक्षा।' },
  ],
  'dpsp-welfare': [
    { no: '36', hot: false, title: 'Definition of "the State" in Part IV', titleHi: 'भाग IV के लिए "राज्य" की परिभाषा (अनुच्छेद 12 के समान)', summary: 'Same broad definition of State as Article 12 under Fundamental Rights.', summaryHi: 'अनुच्छेद 12 में दी गई परिभाषा ही भाग IV में भी लागू होती है।', trick: '36 = Opening handshake echoing Art 12 definition.', trickHi: '36 = अनुच्छेद 12 वाली ही परिभाषा।' },
  ],
  'union-exec': [
    { no: '57', hot: false, title: 'Eligibility for Re-election (Unlimited Terms)', titleHi: 'राष्ट्रपति के पुनर्निर्वाचन की पात्रता (सीमा रहित)', summary: 'Unlike USA (2 terms), an Indian President can be re-elected any number of times (Rajendra Prasad held 2 terms).', summaryHi: 'भारत में एक व्यक्ति कितनी भी बार राष्ट्रपति बन सकता है (डॉ. राजेंद्र प्रसाद दो बार रहे)।', trick: '57 = Unlimited returns unlike US 2-term cap!', trickHi: '57 = पुनः निर्वाचन की कोई अधिकतम सीमा नहीं (डॉ. राजेंद्र प्रसाद)।' },
    { no: '62', hot: false, title: 'Time of Holding Election to Fill Vacancy (6 Months Max)', titleHi: 'राष्ट्रपति पद की रिक्ति भरने के लिए चुनाव समय (अधिकतम 6 माह)', summary: 'Next elected President always gets a FULL 5-year term (not remainder).', summaryHi: 'रिक्त पद 6 माह में भरना अनिवार्य; नया राष्ट्रपति पूरे 5 वर्ष पद संभालता है।', trick: '62 = Six months fill-window; Full 5-year term!', trickHi: '62 = 6 माह में चुनाव व पूरे 5 वर्ष का नया कार्यकाल।' },
    { no: '66', hot: true, title: 'Election of Vice-President (ALL MPs Vote, No MLAs)', titleHi: 'उपराष्ट्रपति का निर्वाचन (संसद के सभी निर्वाचित+मनोनीत सदस्य)', summary: 'Both elected and nominated MPs of Lok Sabha & Rajya Sabha vote; State MLAs do NOT participate.', summaryHi: 'लोकसभा व राज्यसभा के सभी सदस्य मतदान करते हैं (विधायक नहीं)।', trick: '66 = "Sics/All MPs only" — Nominated MPs vote, State MLAs stay home!', trickHi: '66 = केवल संसद के सभी (निर्वाचित + मनोनीत) सदस्य।' },
    { no: '78', hot: false, title: 'Duties of Prime Minister as Respects Furnishing Information', titleHi: 'राष्ट्रपति को शासन की जानकारी देने संबंधी प्रधानमंत्री के कर्तव्य', summary: 'Communicates all Cabinet decisions on Union administration and legislative proposals to President.', summaryHi: 'मंत्रिपरिषद के सभी निर्णयों से राष्ट्रपति को अवगत कराना PM का संवैधानिक कर्तव्य।', trick: '78 = PM-to-President Briefing Channel.', trickHi: '78 = प्रधानमंत्री द्वारा राष्ट्रपति को जानकारी देने का दायित्व।' },
  ],
  'union-parl': [
    { no: '83', hot: false, title: 'Duration of Houses (RS Permanent; LS 5 Years)', titleHi: 'संसद के सदनों की अवधि (राज्यसभा स्थायी; लोकसभा 5 वर्ष)', summary: 'Rajya Sabha never dissolves; 1/3rd retire every 2 years (6-yr member term). Lok Sabha 5 yrs from 1st sitting.', summaryHi: 'राज्यसभा एक स्थायी सदन है (प्रति 2 वर्ष में 1/3 सदस्य सेवानिवृत्त)। लोकसभा 5 वर्ष।', trick: '83 = Permanent RS vs 5-yr LS.', trickHi: '83 = राज्यसभा कभी भंग नहीं होती।' },
    { no: '84', hot: false, title: 'Qualification for Membership of Parliament (LS 25, RS 30)', titleHi: 'संसद सदस्यता हेतु आयु व योग्यता (LS 25 वर्ष, RS 30 वर्ष)', summary: 'Minimum 25 years for Lok Sabha; minimum 30 years for Rajya Sabha; Indian citizen.', summaryHi: 'लोकसभा हेतु न्यूनतम 25 वर्ष तथा राज्यसभा हेतु न्यूनतम 30 वर्ष आयु।', trick: '84 = Age Ladder: LS 25, RS 30, President 35!', trickHi: '84 = आयु सीढ़ी: लोकसभा 25, राज्यसभा 30, राष्ट्रपति 35!' },
    { no: '109', hot: false, title: 'Special Procedure Respecting Money Bills (Only LS First)', titleHi: 'धन विधेयकों के संबंध में विशेष प्रक्रिया', summary: 'Never introduced in Rajya Sabha; 14-day clock applies strictly once transmitted from LS.', summaryHi: 'धन विधेयक राज्यसभा में पेश नहीं हो सकता; केवल 14 दिन विचार कर सकती है।', trick: '109 = Rulebook step right before 110 Money Bill.', trickHi: '109 = धन विधेयक की राज्यसभा में 14 दिन सीमा।' },
    { no: '111', hot: true, title: 'Assent to Bills & Veto Powers of President', titleHi: 'विधेयकों पर राष्ट्रपति की अनुमति (वीटो शक्ति)', summary: 'Absolute, Suspensive (return non-Money bill once), and Pocket Veto (no fixed constitution deadline — Giani Zail Singh Post Office Bill 1986).', summaryHi: 'अत्यांतिक, निलंबनकारी और जेबी वीटो (कोई समय-सीमा नहीं)।', trick: '111 = Three vertical pens (1-1-1) = Three Veto options (Sign, Return once, Pocket it)!', trickHi: '111 = तीन खड़ी लकीरें = तीन वीटो विकल्प (मंजूर, पुनर्विचार, जेबी वीटो)!' },
    { no: '117', hot: false, title: 'Special Provisions as to Financial Bills (Cat I & Cat II)', titleHi: 'वित्त विधेयकों (प्रकार 1 व 2) के बारे में विशेष उपबंध', summary: 'Every Money Bill is a Financial Bill, NOT every Financial Bill is a Money Bill; RS CAN reject 117 Financial Bills!', summaryHi: 'सभी धन विधेयक वित्त विधेयक हैं, पर सभी वित्त विधेयक धन विधेयक नहीं (117 पर राज्यसभा अस्वीकार कर सकती है)।', trick: '117 = Money cousin (RS has rejection power here unlike 110!).', trickHi: '117 = वित्त विधेयक (राज्यसभा के पास संशोधन/अस्वीकार की शक्ति)।' },
    { no: '120', hot: false, title: 'Language to be Used in Parliament (Hindi / English)', titleHi: 'संसद में प्रयोग की जाने वाली भाषा (हिंदी या अंग्रेजी)', summary: 'Business transacted in Hindi or English; Chair can allow member to speak mother tongue if unable in either.', summaryHi: 'संसद का कार्य हिंदी या अंग्रेजी में; अध्यक्ष की अनुमति से मातृभाषा भी।', trick: '120 = Floor Microphone Bilingual Rule.', trickHi: '120 = संसद में हिंदी या अंग्रेजी का प्रयोग।' },
    { no: '121', hot: false, title: 'Restriction on Discussion in Parliament on Judge Conduct', titleHi: 'संसद में न्यायाधीशों के आचरण पर चर्चा पर रोक', summary: 'Protects Judicial Independence: no Parliament debate on SC/HC judge conduct except during Removal Motion.', summaryHi: 'हटाने के प्रस्ताव को छोड़कर संसद में जजों के आचरण पर चर्चा वर्जित।', trick: '121 = 121 <-> 211: Guard Judges from MP politics!', trickHi: '121 = न्यायपालिका स्वतंत्रता सुरक्षा (121 <-> 211 विधानसभा)।' },
  ],
  'union-judiciary': [
    { no: '130', hot: false, title: 'Seat of Supreme Court (Delhi, or elsewhere with President approval)', titleHi: 'उच्चतम न्यायालय का स्थान (दिल्ली या CJI-राष्ट्रपति अनुमोदन से अन्यत्र)', summary: 'Delhi is statutory seat, though CJI with President approval may sit elsewhere.', summaryHi: 'दिल्ली में स्थित, पर राष्ट्रपति अनुमोदन से CJI अन्यत्र बैठक कर सकते हैं।', trick: '130 = Address marker for SC seat in New Delhi.', trickHi: '130 = सुप्रीम कोर्ट का मुख्यालय (दिल्ली)।' },
    { no: '139A', hot: false, title: 'Transfer of Certain Cases to SC / Across High Courts (42nd Amend)', titleHi: 'कुछ मामलों का अंतरण (42वां संशोधन 1976)', summary: 'Lets SC withdraw pending identical constitutional questions across High Courts.', summaryHi: 'उच्च न्यायालयों में लंबित समान संवैधानिक मामलों को SC अपने पास मंगा सकता है।', trick: '139A = Traffic police routing identical High Court cases.', trickHi: '139A = समान मुकदमों का सुप्रीम कोर्ट अंतरण।' },
    { no: '142', hot: true, title: 'Enforcement of Decrees — SC "Complete Justice" Power', titleHi: 'सुप्रीम कोर्ट की पूर्ण न्याय (Complete Justice) शक्ति', summary: 'Extraordinary equitable power used in Ayodhya verdict, Bhopal relief & Chandigarh Mayoral poll ruling.', summaryHi: 'किसी भी मामले में "पूर्ण न्याय" करने हेतु असाधारण आदेश देने की शक्ति (जैसे चंडीगढ़ मेयर चुनाव)।', trick: '142 = Magic Complete-Justice Baton of Supreme Court!', trickHi: '142 = सुप्रीम कोर्ट का "पूर्ण न्याय" ब्रह्मास्त्र!' },
    { no: '151', hot: false, title: 'Audit Reports Laid Before Parliament & State Legislatures', titleHi: 'संपरीक्षा प्रतिवेदन (CAG रिपोर्ट राष्ट्रपति/राज्यपाल को)', summary: 'CAG submits Union audit reports to President -> laid in Parliament -> Examined by Public Accounts Committee (PAC)!', summaryHi: 'CAG की रिपोर्ट संसद के लोक लेखा समिति (PAC) द्वारा जांची जाती है।', trick: '151 = CAG Report goes straight to President (and PAC — CAG is Friend & Guide of PAC)!', trickHi: '151 = CAG रिपोर्ट -> संसद की लोक लेखा समिति (PAC)।' },
  ],
  'state-exec': [
    { no: '154', hot: false, title: 'Executive Power of State Vested in Governor', titleHi: 'राज्य की कार्यपालिका शक्ति राज्यपाल में निहित', summary: 'Mirror of Art 53 at State level.', summaryHi: 'राज्य के सभी कार्यपालक कार्य राज्यपाल के नाम से।', trick: '154 = State mirror of Art 53 Executive.', trickHi: '154 = राज्य कार्यपालिका प्रमुख राज्यपाल।' },
    { no: '159', hot: false, title: 'Oath of Governor (Before High Court Chief Justice)', titleHi: 'राज्यपाल की शपथ (संबंधित राज्य के हाई कोर्ट के मुख्य न्यायाधीश द्वारा)', summary: 'Remember: Appointed by President (155), but OATH administered by Chief Justice of that State High Court!', summaryHi: 'नियुक्ति राष्ट्रपति करते हैं पर शपथ उस राज्य के हाई कोर्ट के मुख्य न्यायाधीश दिलाते हैं।', trick: '159 = Sworn in by State High Court Chief Justice!', trickHi: '159 = नियुक्ति राष्ट्रपति की, पर शपथ हाई कोर्ट मुख्य न्यायाधीश दिलाएंगे।' },
    { no: '167', hot: false, title: 'Duties of Chief Minister Regarding Furnishing Info to Governor', titleHi: 'राज्यपाल को प्रशासनिक जानकारी देने संबंधी मुख्यमंत्री के कर्तव्य', summary: 'State counterpart of PM’s Art 78 (+89 = 167!).', summaryHi: 'मंत्रिमंडल के निर्णयों की जानकारी राज्यपाल को देना CM का कर्तव्य।', trick: '167 = 78 + 89 -> CM updates Governor!', trickHi: '167 = मुख्यमंत्री द्वारा राज्यपाल को शासन सूचना देना।' },
  ],
  'state-leg': [
    { no: '199', hot: false, title: 'Definition of State Money Bill (Assembly Speaker Decision Final)', titleHi: 'राज्य धन विधेयक की परिभाषा', summary: 'Counterpart of Union Money Bill (110 + 89 = 199)! Vidhan Parishad can hold max 14 days.', summaryHi: 'केवल विधानसभा में पेश (110 + 89 = 199); विधान परिषद अधिकतम 14 दिन रोक सकती है।', trick: '199 = 110 (Money Bill) + 89 -> 199 State Money Bill!', trickHi: '199 = 110 + 89 = राज्य का धन विधेयक!' },
    { no: '202', hot: false, title: 'Annual Financial Statement (State Budget)', titleHi: 'राज्य का वार्षिक वित्तीय विवरण (राज्य बजट)', summary: 'Presented before State Legislature (112 Union Budget + 90 approx).', summaryHi: 'राज्य विधानसभा में वार्षिक बजट प्रस्तुति।', trick: '202 = Twin 2s framing annual State Finances.', trickHi: '202 = राज्य का वार्षिक बजट।' },
    { no: '215', hot: false, title: 'High Courts to be Courts of Record', titleHi: 'उच्च न्यायालयों का अभिलेख न्यायालय होना', summary: 'Mirrors SC Art 129 with Contempt of Court powers.', summaryHi: 'हाई कोर्ट के निर्णय अभिलेख बनते हैं व अवमानना दंड शक्ति (129 का राज्य रूप)।', trick: '215 = Right next to 214 HC Birth -> Permanent Record!', trickHi: '215 = हाई कोर्ट अभिलेख न्यायालय।' },
    { no: '227', hot: false, title: 'Power of Superintendence Over All Subordinate Courts', titleHi: 'सभी अधीनस्थ न्यायालयों के अधीक्षण की हाई कोर्ट की शक्ति', summary: 'Gives High Court administrative & judicial oversight over every district court/tribunal inside state.', summaryHi: 'राज्य की सभी निचली अदालतों और ट्रिब्यूनलों पर हाई कोर्ट का नियंत्रण।', trick: '227 = Supervisor badge right next to 226 Writs!', trickHi: '227 = निचली अदालतों का प्रशासनिक नियंत्रण।' },
    { no: '231', hot: false, title: 'Establishment of a Common High Court for 2 or More States', titleHi: 'दो या अधिक राज्यों के लिए एक ही साझा उच्च न्यायालय (7वां संशोधन)', summary: 'E.g. Punjab & Haryana (Chandigarh), Bombay HC (MH + Goa + UTs), Gauhati HC (4 states!).', summaryHi: 'जैसे बॉम्बे HC, गुवाहाटी HC व पंजाब-हरियाणा HC।', trick: '231 = 2+ States sharing 1 High Court!', trickHi: '231 = 2 या अधिक राज्यों के लिए एक साझा हाई कोर्ट।' },
  ],
  'panchayat-group': [
    { no: '243', hot: false, title: 'Definitions for Panchayats (District, Gram Sabha, Population)', titleHi: 'पंचायती राज की परिभाषाएँ', summary: 'Defines District, Gram Sabha, Panchayat area, and Village notified by Governor.', summaryHi: 'जिला, ग्राम सभा व ग्राम स्तर की संवैधानिक परिभाषा।', trick: '243 Root = Panchayati Raj Gateway (243 -> 243ZT)!', trickHi: '243 = स्थानीय स्वशासन की जड़।' },
    { no: '243F', hot: true, title: 'Disqualifications for Panchayat Membership (Min Age 21!)', titleHi: 'पंचायत सदस्यता अयोग्यता व न्यूनतम आयु 21 वर्ष', summary: 'Famous exam rule: Minimum age for Panchayat / Municipal candidate is 21 years (NOT 25 like MP/MLA!).', summaryHi: 'पंचायत चुनाव लड़ने की न्यूनतम आयु 21 वर्ष है (वोट डालने की 18 वर्ष)।', trick: '243F = "F" for Flunked Age (<21 Flunks)! Vote at 18, Run for Mukhiya at 21!', trickHi: '243F = मुखिया बनने की न्यूनतम आयु 21 वर्ष!' },
    { no: '243ZA', hot: false, title: 'Elections to Municipalities (By Same State Election Commission 243K)', titleHi: 'नगरपालिकाओं के निर्वाचन (राज्य निर्वाचन आयोग 243K द्वारा)', summary: 'Same State Election Commissioner appointed under 243K conducts urban Municipal polls too.', summaryHi: 'नगर निगम व नगर परिषद चुनाव भी राज्य निर्वाचन आयोग ही कराता है।', trick: '243ZA = Mirror of 243K inside Part IXA!', trickHi: '243ZA = शहरी निकाय चुनाव।' },
  ],
  'centre-state': [
    { no: '252', hot: false, title: 'Parliament Law When 2 or More States Consent', titleHi: 'दो या अधिक राज्यों की सहमति से राज्य सूची पर संसद कानून', summary: 'Used to pass Wildlife Protection Act (1972) and Water Act (1974).', summaryHi: 'राज्यों के अनुरोध पर संसद का कानून (जैसे वन्यजीव संरक्षण अधिनियम 1972)।', trick: '252 = Two (2) or more States agree -> Parliament makes ONE law!', trickHi: '252 = 2+ राज्यों की मांग पर संसद कानून।' },
    { no: '253', hot: false, title: 'Legislation for Giving Effect to International Agreements', titleHi: 'अंतरराष्ट्रीय करारों (संधियों) को प्रभावी करने हेतु विधान', summary: 'Parliament can make laws on ANY State List subject nationwide to honour global UN treaties.', summaryHi: 'अंतरराष्ट्रीय संधि लागू करने हेतु संसद राज्य सूची पर भी कानून बना सकती है।', trick: '253 = Global UN Treaty Override Key.', trickHi: '253 = अंतरराष्ट्रीय समझौते लागू करने की शक्ति।' },
    { no: '254', hot: false, title: 'Inconsistency Between Central & State Laws on Concurrent List', titleHi: 'संसद और राज्यों के कानूनों में टकराव (समवर्ती सूची)', summary: 'Central law prevails over State law on Concurrent List (Doctrine of Repugnancy) unless State Act received President’s assent.', summaryHi: 'समवर्ती सूची पर विरोधाभास होने पर केंद्र का कानून मान्य होता है (राष्ट्रपति अनुमति अपवाद छोड़कर)।', trick: '254 = Tie-breaker where Union law beats State law.', trickHi: '254 = समवर्ती सूची में केंद्र का कानून प्रभावी।' },
    { no: '256', hot: false, title: 'Obligation of States and Union (Compliance with Central Laws)', titleHi: 'राज्यों और संघ की बाध्यता (संघीय निर्देश पालन)', summary: 'Sets duty on State executive to ensure compliance with laws passed by Parliament (connected to Art 365).', summaryHi: 'प्रत्येक राज्य की कार्यपालिका शक्ति संसद के कानूनों के अनुपालन में प्रयुक्त होगी।', trick: '256 = States MUST obey Central laws (ties to Art 365 failure trigger!).', trickHi: '256 = राज्यों द्वारा केंद्रीय कानूनों व निर्देशों का पालन अनिवार्य।' },
  ],
  'fin-core': [
    { no: '275', hot: false, title: 'Statutory Grants-in-Aid from Union to Needy States (On FC Advice)', titleHi: 'कुछ राज्यों को संघ से सांविधिक अनुदान (वित्त आयोग की सिफारिश पर)', summary: 'Charged on Consolidated Fund to help deficit States and promote ST welfare schemes (vs discretionary grants under Art 282).', summaryHi: 'जरूरतमंद राज्यों व जनजातीय कल्याण हेतु सांविधिक अनुदान (275 बनाम 282 विवेकाधीन अनुदान)।', trick: '275 = Statutory Aid recommended by Art 280 Finance Commission (vs 282 Discretionary).', trickHi: '275 = वित्त आयोग अनुशंसित सांविधिक अनुदान।' },
    { no: '292', hot: false, title: 'Borrowing by the Government of India', titleHi: 'भारत सरकार द्वारा उधार लेना', summary: 'Centre can borrow both inside India and abroad against Consolidated Fund of India.', summaryHi: 'भारत सरकार देश और विदेश दोनों से ऋण ले सकती है।', trick: '292 = Union Sovereign Borrowing (Domestic + External).', trickHi: '292 = केंद्र सरकार की घरेलू व विदेशी उधारी।' },
    { no: '293', hot: false, title: 'Borrowing by States (Only Inside India!)', titleHi: 'राज्यों द्वारा उधार लेना (केवल देश के भीतर)', summary: 'Crucial rule: States CANNOT borrow directly abroad and need Centre’s permission if owing old central debt!', summaryHi: 'राज्य केवल भारत के भीतर उधार ले सकते हैं; केंद्र के कर्ज बाकी होने पर केंद्र की पूर्व अनुमति आवश्यक।', trick: '293 = States stay Domestic ONLY (+Centre consent if existing debt)!', trickHi: '293 = राज्य विदेश से सीधा ऋण नहीं ले सकते।' },
  ],
  'services-core': [
    { no: '310', hot: false, title: 'Tenure of Office (Doctrine of Pleasure)', titleHi: 'सिविल सेवकों की पदावधि (प्रसादपर्यंत सिद्धांत)', summary: 'Civil & defence officers hold office during pleasure of President/Governor, tempered directly by Art 311.', summaryHi: 'संघ व रक्षा कर्मी राष्ट्रपति के प्रसादपर्यंत कार्य करते हैं (अनु. 311 रक्षा के साथ)।', trick: '310 = Pleasure Rule right before Art 311 Dismissal Protection!', trickHi: '310 = प्रसादपर्यंत सिद्धांत (311 संरक्षण से पहले)।' },
    { no: '317', hot: false, title: 'Removal & Suspension of Member of PSC (ONLY by President)', titleHi: 'लोक सेवा आयोग के सदस्य को हटाना और निलंबित करना', summary: 'Even State PSC (BPSC/UPPSC) members appointed by Governor can ONLY be removed by the President after Supreme Court inquiry!', summaryHi: 'राज्य PSC सदस्य को भी केवल राष्ट्रपति ही सुप्रीम कोर्ट जांच के बाद हटा सकते हैं।', trick: '317 = Exit Door of UPSC/BPSC — President ONLY!', trickHi: '317 = केवल राष्ट्रपति ही हटा सकते हैं (राज्यपाल केवल जांच दौरान निलंबित कर सकते हैं)।' },
    { no: '323', hot: false, title: 'Annual Reports of Public Service Commissions', titleHi: 'लोक सेवा आयोगों के वार्षिक प्रतिवेदन', summary: 'UPSC presents annual performance report to President; BPSC presents its annual report to Bihar Governor.', summaryHi: 'UPSC राष्ट्रपति को व राज्य PSC राज्यपाल को वार्षिक रिपोर्ट सौंपती है।', trick: '323 = Annual Scorecard presented to Parliament / Vidhan Sabha.', trickHi: '323 = आयोग की वार्षिक रिपोर्ट।' },
  ],
  'amend-final': [
    { no: '365', hot: true, title: 'Effect of Failure to Comply with Union Directions (Triggers 356!)', titleHi: 'संघ द्वारा दिए निर्देशों के पालन में असफलता का प्रभाव', summary: 'If any State fails to comply with Union directions, President may lawfully hold State cannot run per Constitution -> triggers Art 356 President’s Rule!', summaryHi: 'यदि कोई राज्य केंद्र के संवैधानिक निर्देश नहीं मानता, तो अनुच्छेद 356 के तहत राष्ट्रपति शासन लागू किया जा सकता है।', trick: '365 = Year-round (365 days) Federal Obedience trigger right before 356 President’s Rule!', trickHi: '365 = केंद्र के निर्देश न मानने पर राज्यों में राष्ट्रपति शासन (356) का दूसरा आधार!' },
  ],
};

function mergeParts() {
  const base = [...CONSTITUTION_PARTS_1, ...CONSTITUTION_PARTS_2];
  return base.map((part) => ({
    ...part,
    clusters: part.clusters.map((cl) => {
      const extra = SUPPLEMENTAL_BY_CLUSTER[cl.id] || [];
      const seen = new Set(cl.items.map((a) => a.no));
      const mergedItems = [...cl.items, ...extra.filter((e) => !seen.has(e.no))].sort((a, b) => {
        const numA = parseFloat(a.no.replace(/[A-Za-z]+/, '')) + (/[A-Za-z]/.test(a.no) ? 0.1 * a.no.charCodeAt(a.no.length - 1) / 100 : 0);
        const numB = parseFloat(b.no.replace(/[A-Za-z]+/, '')) + (/[A-Za-z]/.test(b.no) ? 0.1 * b.no.charCodeAt(b.no.length - 1) / 100 : 0);
        return numA - numB;
      });
      return { ...cl, items: mergedItems };
    }),
  }));
}

export const CONSTITUTION_PARTS = mergeParts();

export function getFlattenedArticles() {
  const flat = [];
  for (const part of CONSTITUTION_PARTS) {
    for (const cluster of part.clusters) {
      for (const art of cluster.items) {
        flat.push({
          ...art,
          partId: part.id,
          partRoman: part.roman,
          partTitle: part.title,
          partTitleHi: part.titleHi,
          partColor: part.color,
          partEmoji: part.emoji,
          clusterId: cluster.id,
          clusterTitle: cluster.title,
          clusterTitleHi: cluster.titleHi,
          clusterRange: cluster.rangeLabel,
          clusterHook: cluster.hook,
          clusterHookHi: cluster.hookHi,
        });
      }
    }
  }
  return flat;
}

export const ALL_ARTICLES = getFlattenedArticles();
export const MOST_ASKED_ARTICLES = ALL_ARTICLES.filter((a) => a.hot);
export const MOST_SEARCHED_NOS = ['1', '14', '19', '21', '21A', '32', '40', '44', '51A', '72', '108', '110', '123', '243D', '280', '315', '324', '356', '368'];

/**
 * Houses available for Arena "Room Sorter": Mixed Mansion + individual Parts with >= 3 clusters.
 */
export function buildSorterHouses() {
  const houses = [];
  const allClusters = [];
  for (const part of CONSTITUTION_PARTS) {
    const partRooms = part.clusters
      .filter((c) => c.items.length >= 2)
      .map((c) => ({
        id: `${part.id}__${c.id}`,
        title: c.title,
        titleHi: c.titleHi,
        rangeLabel: c.rangeLabel,
        emoji: c.emoji,
        hook: c.hook,
        hookHi: c.hookHi,
        partRoman: part.roman,
        color: part.color,
        articles: c.items,
      }));
    partRooms.forEach((r) => allClusters.push(r));
    if (partRooms.length >= 3) {
      houses.push({
        id: part.id,
        name: `Part ${part.roman}: ${part.title}`,
        nameHi: `भाग ${part.roman}: ${part.titleHi}`,
        rooms: partRooms,
      });
    }
  }
  // Mixed Mansion builds thematic multi-part comparison rooms cleanly
  houses.unshift({
    id: 'mixed',
    name: 'Mixed Mansion (Rooms Across the Constitution)',
    nameHi: 'मिश्रित भवन (संविधान के प्रमुख भागों से कमरे)',
    rooms: allClusters,
  });
  return houses;
}

export { PICTURE_DECODE_PUZZLES, ROAD_REPAIR_SECTIONS };
