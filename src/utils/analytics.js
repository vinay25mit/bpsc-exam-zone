import { SITE_CONFIG } from '../config/siteConfig';

const ABACUS_API_BASE = 'https://abacus.jasoncameron.dev';
const MILES_API_BASE = 'https://countapi.mileshilliard.com/api/v1';

export function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function safeNamespace() {
  return String(SITE_CONFIG.analytics?.counterNamespace || 'bpsc-exam-zone-global-v1')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-');
}

function safeCounterKey(key) {
  return String(key || 'unknown')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .slice(0, 64);
}

async function fetchWithTimeout(url, timeoutMs = 6500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { cache: 'no-store', signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function hitCounter(key, increment = true) {
  const ns = safeNamespace();
  const cleanKey = safeCounterKey(key);

  try {
    const endpoint = increment ? 'hit' : 'get';
    const url = `${ABACUS_API_BASE}/${endpoint}/${encodeURIComponent(ns)}/${encodeURIComponent(cleanKey)}`;
    const res = await fetchWithTimeout(url, 6500);
    if (!increment && res.status === 404) return 0;
    if (res.ok) {
      const data = await res.json();
      return Number(data?.value ?? data?.count ?? 0) || 0;
    }
  } catch {
    // Fall through to backup counter
  }

  const combinedKey = `${ns}_${cleanKey}`.replace(/[^a-z0-9_-]/gi, '_');
  const backupEndpoint = increment ? 'hit' : 'get';
  const backupUrl = `${MILES_API_BASE}/${backupEndpoint}/${encodeURIComponent(combinedKey)}`;
  const res = await fetchWithTimeout(backupUrl, 6500);
  if (!increment && res.status === 404) return 0;
  if (!res.ok) throw new Error(`Counter HTTP ${res.status}`);
  const data = await res.json();
  return Number(data?.value ?? data?.count ?? 0) || 0;
}

/**
 * Loads Google Analytics 4 (GA4) or GoatCounter automatically if configured in siteConfig.js.
 */
export function initExternalAnalytics() {
  const gaId = String(SITE_CONFIG.analytics?.googleAnalyticsId || '').trim();
  if (gaId && !document.getElementById('bez-ga4-script')) {
    const s = document.createElement('script');
    s.id = 'bez-ga4-script';
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId);
  }

  const goatCode = String(SITE_CONFIG.analytics?.goatCounterCode || '').trim();
  if (goatCode && !document.getElementById('bez-goat-script')) {
    const g = document.createElement('script');
    g.id = 'bez-goat-script';
    g.async = true;
    g.dataset.goatcounter = `https://${goatCode}.goatcounter.com/count`;
    g.src = '//gc.zgo.at/count.js';
    document.head.appendChild(g);
  }

  // Auto-load Google AdSense when publisher ID (`ca-pub-...`) is configured in siteConfig.js
  const adsenseId = String(SITE_CONFIG.monetization?.adsenseClientId || '').trim();
  if (adsenseId && /^ca-pub-\d{10,20}$/.test(adsenseId) && !document.getElementById('bez-adsense-script')) {
    const adScript = document.createElement('script');
    adScript.id = 'bez-adsense-script';
    adScript.async = true;
    adScript.crossOrigin = 'anonymous';
    adScript.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsenseId)}`;
    document.head.appendChild(adScript);
  }
}

/**
 * Tracks a real online website visit (30-second anti-spam cooldown in sessionStorage),
 * plus tracks Today's global visits and returns live counts.
 */
export async function trackSiteVisit() {
  const todayKey = `day-${getTodayKey()}`;
  const tsKey = 'bez_last_visit_ts';
  const now = Date.now();
  const lastTs = Number(sessionStorage.getItem(tsKey) || '0');
  const recentlyCounted = lastTs > 0 && now - lastTs < 30_000;

  const localTotal = Number(localStorage.getItem('bez_local_total_visits') || '0') + (recentlyCounted ? 0 : 1);
  if (!recentlyCounted) {
    localStorage.setItem('bez_local_total_visits', String(localTotal));
    sessionStorage.setItem(tsKey, String(now));
  }

  try {
    const [totalVisits, todayVisits] = await Promise.all([
      hitCounter('total-visits', !recentlyCounted),
      hitCounter(todayKey, !recentlyCounted),
    ]);
    return { totalVisits, todayVisits, online: true };
  } catch {
    return { totalVisits: localTotal, todayVisits: Math.min(localTotal, 1), online: false };
  }
}

/**
 * Tracks whenever a student opens a specific test set or feature (global + local + GA4).
 */
export async function trackToolOpen(toolId, toolName = '') {
  if (!toolId) return;
  try {
    const localMap = JSON.parse(localStorage.getItem('bez_tool_hits') || '{}');
    localMap[toolId] = (Number(localMap[toolId]) || 0) + 1;
    localStorage.setItem('bez_tool_hits', JSON.stringify(localMap));
  } catch {
    // ignore storage errors
  }

  if (typeof window.gtag === 'function') {
    window.gtag('event', 'mock_test_open', { test_id: toolId, test_name: toolName });
  }

  try {
    await hitCounter(`tool-${toolId}`, true);
  } catch {
    // non-fatal
  }
}

/**
 * Fetches live global visit counts + per-set usage for the Traffic Analytics Dashboard.
 */
export async function fetchAnalyticsSnapshot(toolIds = []) {
  const todayKey = `day-${getTodayKey()}`;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yKey = `day-${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

  let totalVisits = 0;
  let todayVisits = 0;
  let yesterdayVisits = 0;
  let online = true;

  try {
    totalVisits = await hitCounter('total-visits', false);
  } catch {
    online = false;
    totalVisits = Number(localStorage.getItem('bez_local_total_visits') || '1');
  }
  try {
    todayVisits = await hitCounter(todayKey, false);
  } catch {
    todayVisits = 0;
  }
  try {
    yesterdayVisits = await hitCounter(yKey, false);
  } catch {
    yesterdayVisits = 0;
  }

  const localMap = (() => {
    try {
      return JSON.parse(localStorage.getItem('bez_tool_hits') || '{}');
    } catch {
      return {};
    }
  })();

  const toolCounts = {};
  await Promise.all(
    toolIds.slice(0, 12).map(async (id) => {
      try {
        toolCounts[id] = await hitCounter(`tool-${id}`, false);
      } catch {
        toolCounts[id] = Number(localMap[id]) || 0;
      }
    }),
  );

  for (const id of toolIds) {
    if (toolCounts[id] === undefined) {
      toolCounts[id] = Number(localMap[id]) || 0;
    }
  }

  return { totalVisits, todayVisits, yesterdayVisits, toolCounts, online };
}
