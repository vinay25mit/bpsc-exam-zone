import { useEffect, useState } from 'react';
import {
  BarChart3,
  BookMarked,
  Check,
  Copy,
  ExternalLink,
  FileDown,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Youtube,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { fetchAnalyticsSnapshot } from '../utils/analytics';

export function AdSlotBanner({ slotLabel = 'Sponsored · Ready for AdSense / Monetag / Affiliate' }) {
  if (!SITE_CONFIG.monetization.showAdPlaceholders) return null;
  return (
    <aside className="st-ad-banner" aria-label="Advertisement slot">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Sparkles size={16} color="#2563eb" />
        <span>
          <strong>Monetization Slot Ready:</strong> {slotLabel} — configure AdSense or sponsor banner in{' '}
          <code className="st-mono">src/config/siteConfig.js</code>.
        </span>
      </div>
      <span className="st-mono">728×90 / Responsive</span>
    </aside>
  );
}

export function YouTubeAndPdfPromoSection() {
  const [copied, setCopied] = useState(false);
  const { youtube, monetization } = SITE_CONFIG;
  const pdf = monetization.pdfPack;

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(monetization.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard restriction
    }
  };

  return (
    <section className="bez-promo-grid" aria-label="YouTube Channel and Revision PDF Pack">
      {/* YOUTUBE CHANNEL FUNNEL */}
      <div className="bez-yt-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <span
            className="st-tool-badge"
            style={{ background: 'rgba(239,68,68,0.14)', color: '#dc2626', borderColor: 'rgba(239,68,68,0.3)' }}
          >
            <Youtube size={14} /> Official YouTube Channel
          </span>
          <span className="st-mono">{youtube.handle}</span>
        </div>

        <h3 style={{ margin: 0, fontSize: '1.24rem' }}>{youtube.channelName}</h3>
        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-soft)', lineHeight: 1.6 }}>
          {youtube.description}
        </p>

        <ul style={{ margin: '2px 0', paddingLeft: 18, fontSize: '0.86rem', color: 'var(--muted)', lineHeight: 1.7 }}>
          <li>2026 Monthly Current Affairs 200-MCQ Audio-Visual Marathons</li>
          <li>Lucent GK/GS 2000 Complete Hindi Topic-wise Video Playlists</li>
          <li>BPSC 71st/72nd &amp; Bihar SI Rapid Revision Shorts</li>
        </ul>

        <div style={{ marginTop: 'auto', display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 6 }}>
          <a href={youtube.url} target="_blank" rel="noreferrer" className="st-btn st-btn-youtube">
            <Play size={16} /> Subscribe &amp; Watch Free Videos
          </a>
        </div>
      </div>

      {/* PAID REVISION PDF PACK (UPI / COSMOFEED READY) */}
      <div className="bez-pdf-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <span
            className="st-tool-badge"
            style={{ background: 'rgba(245,158,11,0.16)', color: '#b45309', borderColor: 'rgba(245,158,11,0.36)' }}
          >
            <FileDown size={14} /> {pdf.badge}
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 7 }}>
            <span style={{ textDecoration: 'line-through', color: 'var(--muted)', fontSize: '0.84rem' }}>
              {pdf.originalPrice}
            </span>
            <strong style={{ fontSize: '1.35rem', color: '#059669', fontFamily: 'var(--font-display)' }}>
              {pdf.price}
            </strong>
          </div>
        </div>

        <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{pdf.title}</h3>

        <ul style={{ margin: '2px 0', paddingLeft: 18, fontSize: '0.85rem', color: 'var(--text-soft)', lineHeight: 1.68 }}>
          {pdf.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>

        <div style={{ marginTop: 'auto', display: 'flex', gap: 9, flexWrap: 'wrap', alignItems: 'center', paddingTop: 6 }}>
          <a href={pdf.cosmofeedUrl} target="_blank" rel="noreferrer" className="st-btn st-btn-amber">
            <FileDown size={15} /> Get Instant PDF Pack ({pdf.price})
          </a>
          <button type="button" className="st-btn st-btn-outline st-btn-sm" onClick={copyUpi}>
            {copied ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
            {copied ? 'UPI Copied!' : `UPI: ${monetization.upiId}`}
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
    <section style={{ marginTop: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <BookMarked size={20} color="#2563eb" /> Recommended BPSC, Lucent &amp; SSC Books (Amazon)
        </h2>
        <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Topper-recommended Hindi editions · Affiliate links</span>
      </div>
      <div className="st-affiliate-grid">
        {items.map((item) => (
          <a
            key={item.title}
            href={item.url}
            target="_blank"
            rel="noreferrer sponsored"
            className="st-card"
            style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 8 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="st-pill-badge" style={{ color: '#2563eb', fontWeight: 700 }}>
                {item.badge}
              </span>
              <ExternalLink size={15} color="#64748b" />
            </div>
            <strong style={{ fontSize: '0.96rem', lineHeight: 1.4 }}>{item.title}</strong>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted)', lineHeight: 1.55 }}>{item.description}</p>
            <span style={{ marginTop: 'auto', paddingTop: 6, fontSize: '0.82rem', fontWeight: 700, color: '#2563eb' }}>
              {item.cta} →
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

export function TrafficAnalyticsPage({ manifest, onBack, onOpenSet, onStartDaily }) {
  const [snapshot, setSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);

  const featuredIds = [
    'daily-20-challenge',
    ...(manifest?.sets || []).slice(0, 11).map((s) => s.id),
  ];

  const loadStats = async () => {
    setLoading(true);
    try {
      const data = await fetchAnalyticsSnapshot(featuredIds);
      setSnapshot(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, [manifest?.totalSets]);

  const rankedItems = [
    {
      id: 'daily-20-challenge',
      title: 'Daily 20-MCQ Random Challenge (Mixed BPSC/SSC)',
      categoryLabel: 'DAILY CHALLENGE',
      hits: Number(snapshot?.toolCounts?.['daily-20-challenge']) || 0,
      isDaily: true,
    },
    ...(manifest?.sets || []).slice(0, 11).map((s) => ({
      ...s,
      hits: Number(snapshot?.toolCounts?.[s.id]) || 0,
    })),
  ].sort((a, b) => b.hits - a.hits);

  return (
    <div className="st-card" style={{ maxWidth: 980, margin: '0 auto', display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.6rem', display: 'flex', alignItems: 'center', gap: 10 }}>
            <BarChart3 size={24} color="#2563eb" />
            Live Website Visit &amp; Test Analytics
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--muted)' }}>
            Real-time global student visits across all devices (Namespace: <code>{SITE_CONFIG.analytics.counterNamespace}</code>)
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="st-btn st-btn-outline st-btn-sm" onClick={loadStats} disabled={loading}>
            <RefreshCw size={14} /> {loading ? 'Refreshing…' : 'Refresh Live Count'}
          </button>
          <button type="button" className="st-btn st-btn-outline st-btn-sm" onClick={onBack}>
            ← Back to Library
          </button>
        </div>
      </div>

      <div className="st-grid-4">
        <div className="st-stat-kpi">
          <span>Total Online Visits</span>
          <strong>{(snapshot?.totalVisits ?? 0).toLocaleString()}</strong>
        </div>
        <div className="st-stat-kpi">
          <span>Today&apos;s Visits</span>
          <strong>{(snapshot?.todayVisits ?? 0).toLocaleString()}</strong>
        </div>
        <div className="st-stat-kpi">
          <span>Yesterday&apos;s Visits</span>
          <strong>{(snapshot?.yesterdayVisits ?? 0).toLocaleString()}</strong>
        </div>
        <div className="st-stat-kpi">
          <span>Tracker Status</span>
          <strong style={{ fontSize: '1.05rem', color: snapshot?.online ? '#10b981' : '#f59e0b' }}>
            {loading ? 'Syncing…' : snapshot?.online ? '● Live Global' : '● Local Mode'}
          </strong>
        </div>
      </div>

      <div className="st-alert info">
        <TrendingUp size={17} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>
          Want state-wise student demographics, live active users, and search keywords? Add your free{' '}
          <strong>Google Analytics 4 ID</strong> (<code>G-XXXXXXXXXX</code>) in <code>src/config/siteConfig.js</code> — auto-tracking is already wired!
        </span>
      </div>

      <div>
        <h3 style={{ margin: '0 0 10px' }}>Most Practiced Mock Tests (Global Starts)</h3>
        <div className="st-file-list">
          {rankedItems.map((item, idx) => (
            <div key={item.id} className="st-file-row">
              <div>
                <strong className="hindi-text">
                  #{idx + 1} · {item.title}
                </strong>
                <div className="st-mono">{item.categoryLabel}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <strong style={{ fontFamily: 'var(--font-mono)' }}>{item.hits.toLocaleString()} starts</strong>
                <button
                  type="button"
                  className="st-btn st-btn-outline st-btn-sm"
                  onClick={() => (item.isDaily ? onStartDaily() : onOpenSet(item))}
                >
                  Practice
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function LegalPage({ page, onBack }) {
  const titles = {
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    about: `About ${SITE_CONFIG.name}`,
    contact: 'Contact & Support',
  };

  return (
    <div className="st-card" style={{ maxWidth: 880, margin: '0 auto', display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h1 style={{ margin: 0, fontSize: '1.65rem' }}>{titles[page] || 'Information'}</h1>
        <button type="button" className="st-btn st-btn-outline st-btn-sm" onClick={onBack}>
          ← Back to MCQ Library
        </button>
      </div>

      {page === 'privacy' && (
        <div style={{ display: 'grid', gap: 12, color: 'var(--text-soft)', lineHeight: 1.72 }}>
          <div className="st-alert success">
            <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            Zero Login &amp; Student Privacy First: You can practice all 5,250+ Hindi MCQs without creating an account or sharing personal data.
          </div>
          <p>
            <strong>1. Local Progress Storage:</strong> Your completed test sets, best scores, daily streak, pinned sets, and dark/light theme preference are stored strictly inside your own browser&apos;s <code>localStorage</code>.
          </p>
          <p>
            <strong>2. Anonymous Visit Counters:</strong> We use lightweight, privacy-friendly visit counters (and optional Google Analytics 4 if configured) solely to measure aggregate daily visits and popular quiz topics.
          </p>
          <p>
            <strong>3. Advertising &amp; Affiliate Disclosure:</strong> Recommended study books link to Amazon Associates and educational partners. Third-party ad networks (such as Google AdSense), when active, operate under their own cookie policies.
          </p>
        </div>
      )}

      {page === 'terms' && (
        <div style={{ display: 'grid', gap: 12, color: 'var(--text-soft)', lineHeight: 1.72 }}>
          <p>
            <strong>{SITE_CONFIG.name}</strong> provides free online Hindi MCQ practice sets, mock tests, and explanations for educational preparation toward BPSC, Bihar SI, SSC CGL/CHSL, and Railway exams.
          </p>
          <p>
            While every question and Hindi explanation is carefully verified against standard references (Lucent GK, NCERT, and 2026 Current Affairs digests), this platform is an independent study aid and is not officially affiliated with BPSC or SSC.
          </p>
        </div>
      )}

      {page === 'about' && (
        <div style={{ display: 'grid', gap: 12, color: 'var(--text-soft)', lineHeight: 1.72 }}>
          <p>
            <strong>{SITE_CONFIG.name}</strong> is a 100% free, ultra-fast online Hindi MCQ portal powered by{' '}
            <strong>5,250+ verified questions across 141 structured sets</strong>:
          </p>
          <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.8 }}>
            <li><strong>2026 Monthly Current Affairs:</strong> 11 full months × 200 MCQs = 2,200 Bihar Special &amp; National/International questions</li>
            <li><strong>Lucent GK/GS 2000:</strong> 100 focused sets across 11 core subjects (History, Polity, Geography, Science, Economy, Static GK)</li>
            <li><strong>BPSC GK/GS Chapters:</strong> 30 deep syllabus chapters (1,050 MCQs) with detailed Hindi explanations</li>
          </ul>
          <p>
            Connected directly with our YouTube channel{' '}
            <a href={SITE_CONFIG.youtube.url} target="_blank" rel="noreferrer" style={{ color: '#2563eb', fontWeight: 700 }}>
              {SITE_CONFIG.youtube.handle}
            </a>{' '}
            so aspirants can revise anytime on mobile or laptop with zero lag.
          </p>
        </div>
      )}

      {page === 'contact' && (
        <div style={{ display: 'grid', gap: 12, color: 'var(--text-soft)', lineHeight: 1.72 }}>
          <p>
            Have a question correction, PDF pack inquiry, or collaboration request? Connect with us directly:
          </p>
          <div className="st-file-row">
            <strong>YouTube Channel:</strong>
            <a href={SITE_CONFIG.youtube.url} target="_blank" rel="noreferrer" style={{ color: '#dc2626', fontWeight: 700 }}>
              {SITE_CONFIG.youtube.handle} ↗
            </a>
          </div>
          <div className="st-file-row">
            <strong>Email:</strong>
            <span className="st-mono">{SITE_CONFIG.contactEmail}</span>
          </div>
          <div className="st-file-row">
            <strong>Revision PDF Pack Support (UPI):</strong>
            <span className="st-mono">{SITE_CONFIG.monetization.upiId}</span>
          </div>
        </div>
      )}
    </div>
  );
}
