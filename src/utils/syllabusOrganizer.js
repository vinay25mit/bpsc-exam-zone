/**
 * Clean, user-friendly Exam Syllabus Organizer.
 * Strips internal/non-user-friendly tags ("Lucent", raw filenames, source noise)
 * and organizes all 141 MCQ sets (5,250 MCQs) into official Exam Sections -> Chapters -> Numbered Tests.
 */

export const EXAM_SECTIONS = [
  {
    id: 'history',
    name: 'History',
    hindiName: 'इतिहास',
    icon: 'Landmark',
    accent: '#d97706',
    softBg: 'rgba(217, 119, 6, 0.1)',
    description: 'Ancient, Medieval & Modern Indian History and Freedom Struggle',
  },
  {
    id: 'polity',
    name: 'Indian Polity',
    hindiName: 'भारतीय राजव्यवस्था',
    icon: 'Scale',
    accent: '#2563eb',
    softBg: 'rgba(37, 99, 235, 0.1)',
    description: 'Constitution, Fundamental Rights, Parliament, Judiciary & Panchayati Raj',
  },
  {
    id: 'geography',
    name: 'Geography',
    hindiName: 'भूगोल',
    icon: 'Globe2',
    accent: '#059669',
    softBg: 'rgba(5, 150, 105, 0.1)',
    description: 'Indian Physical Geography, Rivers, Climate & World Geography',
  },
  {
    id: 'science',
    name: 'General Science',
    hindiName: 'सामान्य विज्ञान',
    icon: 'FlaskConical',
    accent: '#7c3aed',
    softBg: 'rgba(124, 58, 237, 0.1)',
    description: 'Biology, Physics & Chemistry high-yield exam concepts',
  },
  {
    id: 'economy',
    name: 'Indian Economy',
    hindiName: 'भारतीय अर्थव्यवस्था',
    icon: 'TrendingUp',
    accent: '#0284c7',
    softBg: 'rgba(2, 132, 199, 0.1)',
    description: 'Banking, RBI, Budget, Five-Year Plans, Inflation & Economic Indicators',
  },
  {
    id: 'bihar-static',
    name: 'Bihar Special & GK',
    hindiName: 'बिहार विशेष एवं स्टैटिक GK',
    icon: 'MapPin',
    accent: '#ea580c',
    softBg: 'rgba(234, 88, 12, 0.1)',
    description: 'Bihar History, Geography, Art & Culture, Awards, Books & Static GK',
  },
  {
    id: 'current-affairs',
    name: 'Current Affairs 2026',
    hindiName: 'समसामयिकी 2026',
    icon: 'Newspaper',
    accent: '#dc2626',
    softBg: 'rgba(220, 38, 38, 0.1)',
    description: 'Monthly 2026 National, International & Bihar Current Affairs Tests',
  },
];

const SECTION_BY_ID = Object.fromEntries(EXAM_SECTIONS.map((s) => [s.id, s]));

/**
 * Strips non-user-friendly words like "Lucent", "Top 200 BPSC", "Set X/Y", "MCQs", etc.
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

  // Remove empty brackets left over after stripping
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
    return {
      sectionId: 'current-affairs',
      chapterId,
      chapterName,
      chapterHindi,
      chapterOrder,
    };
  }

  // 2. History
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

  // 3. Polity
  if (topicLow.includes('polity')) {
    if (cat === 'chapters') {
      return { sectionId: 'polity', chapterId: 'polity-full', chapterName: 'Polity Full-Length Chapters', chapterHindi: 'राजव्यवस्था संपूर्ण अध्याय', chapterOrder: 2 };
    }
    return { sectionId: 'polity', chapterId: 'polity-core', chapterName: 'Constitution & Governance', chapterHindi: 'भारतीय संविधान एवं शासन', chapterOrder: 1 };
  }

  // 4. Geography
  if (topicLow.includes('world geography')) {
    return { sectionId: 'geography', chapterId: 'geo-world', chapterName: 'World Geography', chapterHindi: 'विश्व का भूगोल', chapterOrder: 2 };
  }
  if (topicLow.includes('indian geography')) {
    return { sectionId: 'geography', chapterId: 'geo-india', chapterName: 'Indian Geography', chapterHindi: 'भारत का भूगोल', chapterOrder: 1 };
  }
  if (topicLow.includes('geography')) {
    return { sectionId: 'geography', chapterId: 'geo-master', chapterName: 'Geography Full Chapters', chapterHindi: 'भूगोल संपूर्ण अध्याय', chapterOrder: 3 };
  }

  // 5. General Science
  if (topicLow.includes('biology')) {
    return { sectionId: 'science', chapterId: 'sci-bio', chapterName: 'Biology', chapterHindi: 'जीव विज्ञान', chapterOrder: 1 };
  }
  if (topicLow.includes('physics')) {
    return { sectionId: 'science', chapterId: 'sci-phy', chapterName: 'Physics', chapterHindi: 'भौतिक विज्ञान', chapterOrder: 2 };
  }
  if (topicLow.includes('chemistry')) {
    return { sectionId: 'science', chapterId: 'sci-chem', chapterName: 'Chemistry', chapterHindi: 'रसायन विज्ञान', chapterOrder: 3 };
  }

  // 6. Indian Economy
  if (topicLow.includes('econom')) {
    if (cat === 'chapters') {
      return { sectionId: 'economy', chapterId: 'eco-full', chapterName: 'Economy Master Chapters', chapterHindi: 'अर्थव्यवस्था संपूर्ण अध्याय', chapterOrder: 2 };
    }
    return { sectionId: 'economy', chapterId: 'eco-core', chapterName: 'Indian Economy & Banking', chapterHindi: 'भारतीय अर्थव्यवस्था एवं बैंकिंग', chapterOrder: 1 };
  }

  // 7. Bihar Special, Art & Culture, Static GK
  if (topicLow.includes('bihar')) {
    return { sectionId: 'bihar-static', chapterId: 'bihar-special', chapterName: 'Bihar Special GK', chapterHindi: 'बिहार विशेष सामान्य ज्ञान', chapterOrder: 1 };
  }
  if (topicLow.includes('art') || topicLow.includes('culture')) {
    return { sectionId: 'bihar-static', chapterId: 'art-culture', chapterName: 'Art & Culture', chapterHindi: 'भारतीय कला एवं संस्कृति', chapterOrder: 2 };
  }

  return { sectionId: 'bihar-static', chapterId: 'static-gk', chapterName: 'Static GK & Miscellaneous', chapterHindi: 'स्टैटिक सामान्य ज्ञान एवं विविध', chapterOrder: 3 };
}

/**
 * Transforms the raw manifest into a clean Section -> Chapter -> Test tree
 * plus a flat array of enriched, user-friendly test descriptors.
 */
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
      // Clean user-facing label without "Lucent" or internal folder terms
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
