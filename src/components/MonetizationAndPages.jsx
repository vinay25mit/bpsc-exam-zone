import { useEffect, useState } from 'react';
import {
  BarChart3,
  BookMarked,
  CheckCircle2,
  Copy,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Youtube,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { fetchAnalyticsSnapshot } from '../utils/analytics';

export function YouTubeAndPdfPromoSection() {
  const [copiedUpi, setCopiedUpi] = useState(false);
  const { youtube, monetization } = SITE_CONFIG;
  const pdf = monetization.pdfPack;

  const copyUpi = () => {
    navigator.clipboard.writeText(monetization.upiId).catch(() => {});
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 1800);
  };

  return (
    <section className="ez-promo-grid" aria-label="Video classes and study resources">
      <div className="ez-card ez-yt-card">
        <div className="ez-promo-head">
          <span className="ez-icon-pill red">
            <Youtube size={20} />
          </span>
          <div>
            <span className="ez-kicker">Free Video Revisions</span>
            <h3>{youtube.channelName}</h3>
          </div>
        </div>
        <p className="ez-muted-copy">{youtube.description}</p>
        <div className="ez-promo-actions">
          <a href={youtube.subscribeUrl || youtube.url} target="_blank" rel="noreferrer" className="ez-btn ez-btn-danger">
            <Youtube size={16} /> Subscribe Free on YouTube
          </a>
          <a href={youtube.url} target="_blank" rel="noreferrer" className="ez-btn ez-btn-outline ez-btn-sm">
            {youtube.handle}
          </a>
        </div>
      </div>

      <div className="ez-card ez-pdf-card">
        <div className="ez-promo-head">
          <span className="ez-icon-pill blue">
            <BookMarked size={20} />
          </span>
          <div style={{ flex: 1 }}>
            <span className="ez-kicker">{pdf.badge}</span>
            <h3>{pdf.title}</h3>
          </div>
          <div className="ez-price-box">
            <strong>{pdf.price}</strong>
            <span>{pdf.originalPrice}</span>
          </div>
        </div>
        <ul className="ez-check-list">
          {pdf.highlights.map((h) => (
            <li key={h}>
              <CheckCircle2 size={14} />
              <span>{h}</span>
            </li>
          ))}
        </ul>
        <div className="ez-promo-actions">
          <a href={pdf.cosmofeedUrl} target="_blank" rel="noreferrer" className="ez-btn ez-btn-primary">
            Get Revision PDF Pack <ExternalLink size={14} />
          </a>
          <button type="button" className="ez-btn ez-btn-outline" onClick={copyUpi}>
            <Copy size={14} /> {copiedUpi ? 'UPI Copied!' : `UPI: ${monetization.upiId}`}
          </button>
        </div>
      </div>
    </section>
  );
}

export function AffiliateBooksSection() {
  const items = SITE_CONFIG.monetization.affiliates || [];
  if (!items.length) return null;
  return (
    <section className="ez-section-block">
      <div className="ez-section-head">
        <div>
          <h2>Recommended Exam Books</h2>
          <p className="ez-muted-copy">Top Hindi medium reference books for BPSC, Bihar SI &amp; SSC preparation.</p>
        </div>
      </div>
      <div className="ez-books-grid">
        {items.map((item) => (
          <a key={item.title} href={item.url} target="_blank" rel="noreferrer sponsored" className="ez-card ez-book-card">
            <div className="ez-book-top">
              <span className="ez-chip">{item.badge}</span>
              <ExternalLink size={14} />
            </div>
            <strong>{item.title}</strong>
            <p className="ez-muted-copy">{item.description}</p>
            <span className="ez-link-cta">{item.cta} →</span>
          </a>
        ))}
      </div>
    </section>
  );
}

export function TrafficAnalyticsPage({ tests = [], onBack, onOpenTest }) {
  const [snapshot, setSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    setLoading(true);
    try {
      const ids = ['daily-20-challenge', ...tests.slice(0, 10).map((t) => t.id)];
      const data = await fetchAnalyticsSnapshot(ids);
      setSnapshot(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const ranked = tests
    .slice(0, 15)
    .map((t) => ({ ...t, hits: Number(snapshot?.toolCounts?.[t.id]) || 0 }))
    .sort((a, b) => b.hits - a.hits);

  return (
    <div className="ez-card ez-legal-wrap">
      <div className="ez-legal-head">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BarChart3 size={24} color="#2563eb" />
            Live Platform Traffic &amp; Popular Tests
          </h1>
          <p className="ez-muted-copy">Real-time student visits and mock test popularity across all devices.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="ez-btn ez-btn-outline" onClick={loadStats} disabled={loading}>
            <RefreshCw size={14} /> {loading ? 'Refreshing…' : 'Refresh'}
          </button>
          <button type="button" className="ez-btn ez-btn-outline" onClick={onBack}>
            ← Back to Tests
          </button>
        </div>
      </div>

      <div className="ez-kpi-row">
        <div className="ez-kpi-box">
          <span>Total Online Visits</span>
          <strong>{(snapshot?.totalVisits ?? 0).toLocaleString()}</strong>
        </div>
        <div className="ez-kpi-box">
          <span>Today&apos;s Visits</span>
          <strong>{(snapshot?.todayVisits ?? 0).toLocaleString()}</strong>
        </div>
        <div className="ez-kpi-box">
          <span>Yesterday&apos;s Visits</span>
          <strong>{(snapshot?.yesterdayVisits ?? 0).toLocaleString()}</strong>
        </div>
        <div className="ez-kpi-box">
          <span>Status</span>
          <strong style={{ color: snapshot?.online ? '#059669' : '#d97706', fontSize: '1.05rem' }}>
            {loading ? 'Syncing…' : snapshot?.online ? '● Live Global' : '● Local Mode'}
          </strong>
        </div>
      </div>

      <div className="ez-info-banner">
        <TrendingUp size={16} />
        <span>Google Analytics 4 (<strong>{SITE_CONFIG.analytics.googleAnalyticsId}</strong>) is active for live country, city, and device tracking.</span>
      </div>

      <div className="ez-list-stack">
        {ranked.slice(0, 10).map((t, idx) => (
          <div key={t.id} className="ez-test-row">
            <div>
              <strong>#{idx + 1} · {t.title}</strong>
              <div className="ez-sub-meta">{t.sectionName} · {t.chapterName} · {t.questionCount} Qs</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="ez-mono-tag">{t.hits.toLocaleString()} attempts</span>
              <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => onOpenTest(t)}>
                Start
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LegalPage({ page, onBack }) {
  const titles = {
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    about: 'About BPSC & SSC Exam Zone',
    contact: 'Contact & Support',
  };

  return (
    <div className="ez-card ez-legal-wrap">
      <div className="ez-legal-head">
        <h1>{titles[page] || 'Information'}</h1>
        <button type="button" className="ez-btn ez-btn-outline" onClick={onBack}>
          ← Back to Test Series
        </button>
      </div>

      {page === 'privacy' && (
        <div className="ez-prose">
          <div className="ez-info-banner success">
            <ShieldCheck size={17} />
            <span>No login or personal data required. Your quiz scores, bookmarks, and study streaks stay privately on your device.</span>
          </div>
          <p>
            <strong>1. Zero Registration:</strong> Practice all bilingual CBT mock tests across all 12 subjects without creating an account. Test progress is stored strictly in your browser&apos;s localStorage.
          </p>
          <p>
            <strong>2. Live Study Chat:</strong> Messages sent in the public Aspirant Study Lounge are broadcast in real time to other online students in that room using a chosen display nickname. Never share phone numbers, passwords, or private information in public chat.
          </p>
          <p>
            <strong>3. Analytics:</strong> Anonymous traffic counts (Google Analytics 4 &amp; aggregate pageview counters) help us add better chapters and mock tests.
          </p>
        </div>
      )}

      {page === 'terms' && (
        <div className="ez-prose">
          <p>
            All mock tests, practice sets, and explanations on {SITE_CONFIG.name} are provided free for educational exam preparation. While every question is verified carefully, always cross-check official exam notifications and commission answer keys.
          </p>
          <p>
            Please keep the Live Study Chat respectful, exam-focused, and helpful to fellow aspirants. Spam or abusive messages are filtered automatically.
          </p>
        </div>
      )}

      {page === 'about' && (
        <div className="ez-prose">
          <p>
            <strong>{SITE_CONFIG.name}</strong> is a free, student-first CBT mock test platform built for BPSC, Bihar Daroga, BSSC, SSC CGL/CHSL, and Railway aspirants.
          </p>
          <p>
            Every test is structured cleanly by Subject, Section, and Chapter with authentic negative-marking evaluation (`-0.33`), instant Hindi explanations, printable revision sheets, and a free live Aspirant Study Lounge to clear doubts in real time.
          </p>
        </div>
      )}

      {page === 'contact' && (
        <div className="ez-prose">
          <p>Have a question correction, new chapter request, or feedback? Contact us anytime:</p>
          <div className="ez-test-row">
            <strong>Email</strong>
            <span className="ez-mono-tag">{SITE_CONFIG.contactEmail}</span>
          </div>
          <div className="ez-test-row">
            <strong>YouTube Channel</strong>
            <a href={SITE_CONFIG.youtube.url} target="_blank" rel="noreferrer" className="ez-link-cta">
              {SITE_CONFIG.youtube.handle} ↗
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
