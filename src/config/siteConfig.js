export const SITE_CONFIG = {
  name: 'AdhikariPrep · BPSC Exam Zone',
  shortName: 'AdhikariPrep',
  tagline: 'Official-Pattern Bilingual CBT Mock Tests · All 12 Subjects, Live Group Contests & Study Lounge',
  contactEmail: 'contact@bpscexamzone.example',
  app: {
    name: 'AdhikariPrep',
    packageId: 'com.adhikariprep.app',
    version: '1.0.0',
    apkDownloadUrl: 'https://github.com/vinay25mit/bpsc-exam-zone/releases/latest/download/AdhikariPrep-release.apk',
    releasesPageUrl: 'https://github.com/vinay25mit/bpsc-exam-zone/releases/latest',
    privacyPolicyUrl: '/privacy-policy.html',
  },
  youtube: {
    handle: '@BPSC_SSC_Govt_Exam_Zone',
    channelId: 'UCBeNJQba6dM9_CJu-kh3WcA',
    channelName: 'BPSC & SSC Govt Exam Zone',
    url: 'https://www.youtube.com/@BPSC_SSC_Govt_Exam_Zone',
    subscribeUrl: 'https://www.youtube.com/channel/UCBeNJQba6dM9_CJu-kh3WcA?sub_confirmation=1',
    description:
      'Watch daily Hindi MCQ quizzes, 2026 monthly Current Affairs marathons, and chapter-wise video revisions.',
  },
  analytics: {
    counterNamespace: 'bpsc-exam-zone-global-v1',
    googleAnalyticsId: 'G-9DDEY4XX5B',
    goatCounterCode: '',
  },
  chat: {
    // 100% Free public MQTT over Secure WebSocket (WSS) — zero cost, zero backend required
    brokers: [
      'wss://broker.emqx.io:8084/mqtt',
      'wss://broker.hivemq.com:8884/mqtt',
    ],
    topicPrefix: 'bpscexamzone_live_chat_v2',
    battleTopicPrefix: 'bpscexamzone_live_group_v1',
  },
  monetization: {
    showAdPlaceholders: false,
    adsenseClientId: '',
    upiId: 'bpscexamzone@upi',
    pdfPack: {
      title: 'Complete BPSC & SSC Master Revision PDF Bundle (2026 Edition)',
      badge: 'Student Favorite · Instant Access',
      price: '₹99',
      originalPrice: '₹299',
      highlights: [
        'Complete 2026 Monthly Current Affairs Revision Notes & MCQs with Explanations',
        'All Core General Studies, Bihar Special, Maths, Reasoning & Hindi Grammar Chapters',
        'History, Polity, Geography, Science, Economy, Environment & Computer Awareness',
        'Print-ready A4 PDFs · Clean Mobile & Tablet Revision Format',
      ],
      cosmofeedUrl: 'https://cosmofeed.com/',
      upiNote: 'BPSC-SSC-Master-PDF-Pack',
    },
    affiliates: [
      {
        title: 'BPSC Prelims Previous Year Solved Papers (Hindi)',
        badge: 'BPSC Top Pick',
        description:
          'Chapter-wise solved BPSC Prelims questions with detailed Hindi explanations to master official exam trends.',
        cta: 'View on Amazon',
        url: 'https://www.amazon.in/s?k=BPSC+Prelims+Previous+Year+Solved+Papers+Hindi',
      },
      {
        title: 'Bihar Samagra — Complete Bihar Special GK (Hindi)',
        badge: 'Bihar Special',
        description:
          'Dedicated Bihar History, Geography, Economy, Rivers, Census & Govt Schemes book for 71st/72nd BPSC & Bihar SI.',
        cta: 'View on Amazon',
        url: 'https://www.amazon.in/s?k=Bihar+Samagra+GK+Hindi',
      },
      {
        title: 'SSC General Awareness Chapterwise PYQ (Hindi)',
        badge: 'SSC CGL / CHSL',
        description:
          'Latest TCS-pattern SSC CGL, CHSL, MTS & Railway General Awareness solved papers in crisp Hindi.',
        cta: 'Check on Amazon',
        url: 'https://www.amazon.in/s?k=SSC+General+Awareness+Chapterwise+Hindi',
      },
    ],
  },
};
