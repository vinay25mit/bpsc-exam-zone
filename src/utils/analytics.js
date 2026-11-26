import { SITE_CONFIG } from '../config/siteConfig';

const COUNTER_API_BASE = 'https://api.counterapi.dev/v1';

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

async function hitCounter(key, increment = true) {
  const ns = safeNamespace();
  const cleanKey = safeCounterKey(key);
  const url = increment
    ? `${COUNTER_API_BASE}/${encodeURIComponent(ns)}/${encodeURIComponent(cleanKey)}/up`
    : `${COUNTER_API_BASE}/${encodeURIComponent(ns)}/${encodeURIComponent(cleanKey)}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Counter HTTP ${res.status}`);
  const data = await res.json();
  return Number(data?.count ?? data?.value ?? 0) || 0;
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
}

/**
 * Tracks a real online website visit (deduplicated per browser session so refreshes don't spam counts),
 * plus tracks Today's global visits and returns live counts.
 */
export async function trackSiteVisit() {
  const todayKey = `day-${getTodayKey()}`;
  const sessionKey = `bez_visited_${getTodayKey()}`;
  const alreadyCounted = sessionStorage.getItem(sessionKey) === '1';

  const localTotal = Number(localStorage.getItem('bez_local_total_visits') || '0') + (alreadyCounted ? 0 : 1);
  if (!alreadyCounted) {
    localStorage.setItem('bez_local_total_visits', String(localTotal));
    sessionStorage.setItem(sessionKey, '1');
  }

  try {
    const [totalVisits, todayVisits] = await Promise.all([
      hitCounter('total-visits', !alreadyCounted),
      hitCounter(todayKey, !alreadyCounted),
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
