/**
 * Clean, user-friendly BPSC & Govt Exam Syllabus Organizer.
 * Strips internal/non-user-friendly tags and organizes all MCQ sets into
 * 12 complete official Exam Sections -> Chapters -> Numbered Practice Tests.
 */

export const EXAM_SECTIONS = [
  {
    id: 'history',
    name: 'History',
    hindiName: 'इतिहास',
    icon: 'Landmark',
    accent: '#c2410c',
    softBg: 'rgba(194, 65, 12, 0.11)',
    description: 'Ancient, Medieval & Modern Indian History and National Movement',
  },
  {
    id: 'polity',
    name: 'Indian Polity',
    hindiName: 'भारतीय राजव्यवस्था',
    icon: 'Scale',
    accent: '#1d4ed8',
    softBg: 'rgba(29, 78, 216, 0.11)',
    description: 'Constitution, Fundamental Rights, Parliament, Judiciary & Panchayati Raj',
  },
  {
    id: 'geography',
    name: 'Geography',
    hindiName: 'भूगोल',
    icon: 'Globe2',
    accent: '#047857',
    softBg: 'rgba(4, 120, 87, 0.11)',
    description: 'Indian Physical Geography, Rivers, Climate & World Geography',
  },
  {
    id: 'science',
    name: 'General Science',
    hindiName: 'सामान्य विज्ञान',
    icon: 'FlaskConical',
    accent: '#6d28d9',
    softBg: 'rgba(109, 40, 217, 0.11)',
    description: 'Biology, Physics & Chemistry high-yield exam concepts',
  },
  {
    id: 'economy',
    name: 'Indian Economy',
    hindiName: 'भारतीय अर्थव्यवस्था',
    icon: 'TrendingUp',
    accent: '#0369a1',
    softBg: 'rgba(3, 105, 161, 0.11)',
    description: 'Banking, RBI, Union & Bihar Budget, Planning & Economic Indicators',
  },
  {
    id: 'bihar-static',
    name: 'Bihar Special & GK',
    hindiName: 'बिहार विशेष एवं स्टैटिक GK',
    icon: 'MapPin',
    accent: '#b45309',
    softBg: 'rgba(180, 83, 9, 0.11)',
    description: 'Bihar History, Geography, Art & Culture, Heritage & Static GK',
  },
  {
    id: 'current-affairs',
    name: 'Current Affairs 2026',
    hindiName: 'समसामयिकी 2026',
    icon: 'Newspaper',
    accent: '#b91c1c',
    softBg: 'rgba(185, 28, 28, 0.11)',
    description: 'Monthly 2026 National, International & Bihar Current Affairs Tests',
  },
  {
    id: 'quant',
    name: 'Quantitative Aptitude',
    hindiName: 'गणित एवं संख्यात्मक योग्यता',
    icon: 'Calculator',
    accent: '#0e7490',
    softBg: 'rgba(14, 116, 144, 0.11)',
    description: 'BPSC Prelims Maths, Percentage, Profit-Loss, Time-Work, Algebra & Mensuration',
  },
  {
    id: 'reasoning',
    name: 'Reasoning & Mental Ability',
    hindiName: 'तर्कशक्ति एवं मानसिक योग्यता',
    icon: 'Brain',
    accent: '#4338ca',
    softBg: 'rgba(67, 56, 202, 0.11)',
    description: 'Series, Coding-Decoding, Blood Relations, Syllogism, Clock & Calendar',
  },
  {
    id: 'environment',
    name: 'Environment & Ecology',
    hindiName: 'पर्यावरण एवं पारिस्थितिकी',
    icon: 'Leaf',
    accent: '#15803d',
    softBg: 'rgba(21, 128, 61, 0.11)',
    description: 'Ecosystems, Biodiversity, National Parks, Ramsar Sites & Climate Treaties',
  },
  {
    id: 'hindi',
    name: 'General Hindi',
    hindiName: 'सामान्य हिन्दी व्याकरण',
    icon: 'Languages',
    accent: '#be185d',
    softBg: 'rgba(190, 24, 93, 0.11)',
    description: 'BPSC Mains Qualifying & Bihar SI Hindi: संधि, समास, अलंकार, मुहावरे व वर्तनी',
  },
  {
    id: 'english-computer',
    name: 'English & Computer',
    hindiName: 'अंग्रेज़ी एवं कंप्यूटर ज्ञान',
    icon: 'Laptop',
    accent: '#0284c7',
    softBg: 'rgba(2, 132, 199, 0.11)',
    description: 'SSC English Grammar, Vocabulary, Idioms, MS Office, Networking & Cyber Security',
  },
];

const SECTION_BY_ID = Object.fromEntries(EXAM_SECTIONS.map((s) => [s.id, s]));

/**
 * Strips non-user-friendly source/filename noise cleanly.
 */
export function cleanTestTitle(rawTitle = '', fallback = 'Practice Test') {
  let clean = String(rawTitle || fallback)
    .replace(/lucent\s*(gk\/gs|gk|gs)?/gi, '')
    .replace(/लूसेंट\s*(सामान्य ज्ञान|जीके|जीएस|GK\/GS|GK)?/gi, '')
    .replace(/drishti\s*ias|utkarsh\s*classes|pw\s*bpsc\s*wallah/gi, '')
    .replace(/\btop\s*\d+\s*bpsc\s*/gi, '')
    .replace(/\bbpsc\s*(current\s*affairs|gk\/gs)\s*mcqs?/gi, '')
    .replace(/\(?\s*set\s*\d+\s*(?:\/|of)\s*\d+\s*\)?/gi, '')
    .replace(/\bset\s*[-–:]?\s*\d+\b/gi, '')
    .replace(/\bpart\s*[-–:]?\s*\d+\b/gi, '')
    .replace(/\|\s*$/g, '')
    .replace(/^\s*[-–—:|•·]+\s*/g, '')
    .replace(/\s*[-–—:|•·]+\s*$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  clean = clean.replace(/\(\s*\)|\[\s*\]/g, '').replace(/\s{2,}/g, ' ').trim();
  return clean || fallback;
}

function resolveSectionAndChapter(rawSet) {
  const cat = rawSet.category;
  const topic = String(rawSet.topic || rawSet.subject || '').trim();
  const topicLow = topic.toLowerCase();

  // 1. Current Affairs 2026 -> organized by Quarter & Month
  if (cat === 'current-affairs') {
    const mNum = Number(rawSet.monthNumber) || 1;
    let chapterId = 'ca-q1';
    let chapterName = 'Q1 · Jan – Mar 2026';
    let chapterHindi = 'जनवरी – मार्च 2026';
    let chapterOrder = 1;
    if (mNum >= 4 && mNum <= 6) {
      chapterId = 'ca-q2';
      chapterName = 'Q2 · Apr – Jun 2026';
      chapterHindi = 'अप्रैल – जून 2026';
      chapterOrder = 2;
    } else if (mNum >= 7 && mNum <= 9) {
      chapterId = 'ca-q3';
      chapterName = 'Q3 · Jul – Sep 2026';
      chapterHindi = 'जुलाई – सितंबर 2026';
      chapterOrder = 3;
    } else if (mNum >= 10) {
      chapterId = 'ca-q4';
      chapterName = 'Q4 · Oct – Nov 2026';
      chapterHindi = 'अक्टूबर – नवंबर 2026';
      chapterOrder = 4;
    }
    return { sectionId: 'current-affairs', chapterId, chapterName, chapterHindi, chapterOrder };
  }

  // 2. Quantitative Aptitude
  if (topicLow.includes('quant') || topicLow.includes('maths') || topicLow.includes('arithmetic')) {
    if (topicLow.includes('algebra') || topicLow.includes('number')) {
      return { sectionId: 'quant', chapterId: 'quant-adv', chapterName: 'Time-Work, Speed, Number System & Algebra', chapterHindi: 'समय-कार्य, चाल-दूरी व बीजगणित', chapterOrder: 2 };
    }
    return { sectionId: 'quant', chapterId: 'quant-arith', chapterName: 'Arithmetic: Percentage, Profit-Loss & Interest', chapterHindi: 'अंकगणित: प्रतिशत, लाभ-हानि व ब्याज', chapterOrder: 1 };
  }

  // 3. Reasoning & Mental Ability
  if (topicLow.includes('reasoning') || topicLow.includes('mental')) {
    if (topicLow.includes('syllogism') || topicLow.includes('calendar')) {
      return { sectionId: 'reasoning', chapterId: 'reas-logic', chapterName: 'Analogy, Syllogism, Clock & Calendar', chapterHindi: 'सादृश्यता, न्याय निगमन, घड़ी व कैलेंडर', chapterOrder: 2 };
    }
    return { sectionId: 'reasoning', chapterId: 'reas-verbal', chapterName: 'Series, Coding, Blood Relations & Direction', chapterHindi: 'श्रृंखला, कोडिंग, रक्त संबंध व दिशा', chapterOrder: 1 };
  }

  // 4. Environment & Ecology
  if (topicLow.includes('environment') || topicLow.includes('ecology')) {
    if (topicLow.includes('climate') || topicLow.includes('treat')) {
      return { sectionId: 'environment', chapterId: 'env-climate', chapterName: 'Climate Change, Pollution & Treaties', chapterHindi: 'जलवायु परिवर्तन, प्रदूषण व संधियाँ', chapterOrder: 2 };
    }
    return { sectionId: 'environment', chapterId: 'env-bio', chapterName: 'Ecosystems, Biodiversity & National Parks', chapterHindi: 'पारिस्थितिकी, जैव विविधता व उद्यान', chapterOrder: 1 };
  }

  // 5. General Hindi
  if (topicLow.includes('general hindi') || topicLow.includes('hindi grammar') || topicLow.includes('hindi vocab')) {
    if (topicLow.includes('vocab')) {
      return { sectionId: 'hindi', chapterId: 'hindi-vocab', chapterName: 'पर्यायवाची, विलोम, मुहावरे एवं वर्तनी', chapterHindi: 'शब्द भंडार एवं शुद्ध वर्तनी', chapterOrder: 2 };
    }
    return { sectionId: 'hindi', chapterId: 'hindi-gram', chapterName: 'संधि, समास, उपसर्ग-प्रत्यय, रस एवं अलंकार', chapterHindi: 'हिन्दी व्याकरण एवं काव्यशास्त्र', chapterOrder: 1 };
  }

  // 6. General English & Computer Awareness
  if (topicLow.includes('computer')) {
    return { sectionId: 'english-computer', chapterId: 'comp-core', chapterName: 'Computer Fundamentals, MS Office & Cyber Security', chapterHindi: 'कंप्यूटर ज्ञान, नेटवर्किंग व सुरक्षा', chapterOrder: 2 };
  }
  if (topicLow.includes('english')) {
    return { sectionId: 'english-computer', chapterId: 'eng-core', chapterName: 'English Grammar, Idioms & Vocabulary', chapterHindi: 'सामान्य अंग्रेज़ी व्याकरण एवं शब्दावली', chapterOrder: 1 };
  }

  // 7. History
  if (topicLow.includes('ancient')) {
    return { sectionId: 'history', chapterId: 'hist-ancient', chapterName: 'Ancient Indian History', chapterHindi: 'प्राचीन भारत का इतिहास', chapterOrder: 1 };
  }
  if (topicLow.includes('medieval')) {
    return { sectionId: 'history', chapterId: 'hist-medieval', chapterName: 'Medieval Indian History', chapterHindi: 'मध्यकालीन भारत का इतिहास', chapterOrder: 2 };
  }
  if (topicLow.includes('modern')) {
    return { sectionId: 'history', chapterId: 'hist-modern', chapterName: 'Modern Indian History', chapterHindi: 'आधुनिक भारत का इतिहास', chapterOrder: 3 };
  }
  if (topicLow.includes('history')) {
    return { sectionId: 'history', chapterId: 'hist-master', chapterName: 'History Revision Chapters', chapterHindi: 'इतिहास संपूर्ण अध्याय', chapterOrder: 4 };
  }

  // 8. Polity
  if (topicLow.includes('polity')) {
    if (cat === 'chapters') {
      return { sectionId: 'polity', chapterId: 'polity-full', chapterName: 'Polity Full-Length Chapters', chapterHindi: 'राजव्यवस्था संपूर्ण अध्याय', chapterOrder: 2 };
    }
    return { sectionId: 'polity', chapterId: 'polity-core', chapterName: 'Constitution & Governance', chapterHindi: 'भारतीय संविधान एवं शासन', chapterOrder: 1 };
  }

  // 9. Geography
  if (topicLow.includes('world geography')) {
    return { sectionId: 'geography', chapterId: 'geo-world', chapterName: 'World Geography', chapterHindi: 'विश्व का भूगोल', chapterOrder: 2 };
  }
  if (topicLow.includes('indian geography')) {
    return { sectionId: 'geography', chapterId: 'geo-india', chapterName: 'Indian Geography', chapterHindi: 'भारत का भूगोल', chapterOrder: 1 };
  }
  if (topicLow.includes('geography')) {
    return { sectionId: 'geography', chapterId: 'geo-master', chapterName: 'Geography Full Chapters', chapterHindi: 'भूगोल संपूर्ण अध्याय', chapterOrder: 3 };
  }

  // 10. General Science
  if (topicLow.includes('biology')) {
    return { sectionId: 'science', chapterId: 'sci-bio', chapterName: 'Biology', chapterHindi: 'जीव विज्ञान', chapterOrder: 1 };
  }
  if (topicLow.includes('physics')) {
    return { sectionId: 'science', chapterId: 'sci-phy', chapterName: 'Physics', chapterHindi: 'भौतिक विज्ञान', chapterOrder: 2 };
  }
  if (topicLow.includes('chemistry')) {
    return { sectionId: 'science', chapterId: 'sci-chem', chapterName: 'Chemistry', chapterHindi: 'रसायन विज्ञान', chapterOrder: 3 };
  }

  // 11. Indian Economy
  if (topicLow.includes('econom')) {
    if (cat === 'chapters') {
      return { sectionId: 'economy', chapterId: 'eco-full', chapterName: 'Economy Master Chapters', chapterHindi: 'अर्थव्यवस्था संपूर्ण अध्याय', chapterOrder: 2 };
    }
    return { sectionId: 'economy', chapterId: 'eco-core', chapterName: 'Indian Economy & Banking', chapterHindi: 'भारतीय अर्थव्यवस्था एवं बैंकिंग', chapterOrder: 1 };
  }

  // 12. Bihar Special, Art & Culture, Static GK
  if (topicLow.includes('bihar')) {
    return { sectionId: 'bihar-static', chapterId: 'bihar-special', chapterName: 'Bihar Special GK', chapterHindi: 'बिहार विशेष सामान्य ज्ञान', chapterOrder: 1 };
  }
  if (topicLow.includes('art') || topicLow.includes('culture')) {
    return { sectionId: 'bihar-static', chapterId: 'art-culture', chapterName: 'Art & Culture', chapterHindi: 'भारतीय कला एवं संस्कृति', chapterOrder: 2 };
  }

  return { sectionId: 'bihar-static', chapterId: 'static-gk', chapterName: 'Static GK & Miscellaneous', chapterHindi: 'स्टैटिक सामान्य ज्ञान एवं विविध', chapterOrder: 3 };
}

export function buildOrganizedSyllabus(manifest) {
  const rawSets = manifest?.sets || [];
  const sectionBuckets = new Map();

  for (const sec of EXAM_SECTIONS) {
    sectionBuckets.set(sec.id, {
      ...sec,
      totalTests: 0,
      totalQuestions: 0,
      chaptersMap: new Map(),
    });
  }

  const normalizedTests = [];

  for (const raw of rawSets) {
    const loc = resolveSectionAndChapter(raw);
    const sec = sectionBuckets.get(loc.sectionId) || sectionBuckets.get('bihar-static');
    const cleanTitle = cleanTestTitle(raw.title, `${loc.chapterName} Practice Test`);

    if (!sec.chaptersMap.has(loc.chapterId)) {
      sec.chaptersMap.set(loc.chapterId, {
        id: loc.chapterId,
        sectionId: sec.id,
        name: loc.chapterName,
        hindiName: loc.chapterHindi,
        order: loc.chapterOrder,
        tests: [],
        totalQuestions: 0,
      });
    }

    const chapter = sec.chaptersMap.get(loc.chapterId);
    const testNumber = chapter.tests.length + 1;
    const estMinutes = Math.max(8, Math.round((raw.questionCount || 20) * 0.75));

    const testObj = {
      ...raw,
      title: cleanTitle,
      displayNumber: testNumber,
      sectionId: sec.id,
      sectionName: sec.name,
      sectionHindi: sec.hindiName,
      sectionAccent: sec.accent,
      chapterId: chapter.id,
      chapterName: chapter.name,
      chapterHindi: chapter.hindiName,
      estMinutes,
      categoryLabel: `${sec.name} · ${chapter.name}`,
      badge: chapter.name,
    };

    chapter.tests.push(testObj);
    chapter.totalQuestions += raw.questionCount || 0;
    sec.totalTests += 1;
    sec.totalQuestions += raw.questionCount || 0;
    normalizedTests.push(testObj);
  }

  const sections = EXAM_SECTIONS.map((secDef) => {
    const bucket = sectionBuckets.get(secDef.id);
    const chapters = [...bucket.chaptersMap.values()].sort((a, b) => a.order - b.order);
    return {
      ...secDef,
      totalTests: bucket.totalTests,
      totalQuestions: bucket.totalQuestions,
      chapters,
    };
  }).filter((s) => s.totalTests > 0);

  return {
    sections,
    tests: normalizedTests,
    totalTests: normalizedTests.length,
    totalQuestions: manifest?.totalQuestions || normalizedTests.reduce((sum, t) => sum + (t.questionCount || 0), 0),
    getSectionById: (id) => SECTION_BY_ID[id] || null,
  };
}
