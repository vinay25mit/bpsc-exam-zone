/**
 * 100% Free, Zero-Cost Email Login & Multi-Account Local Auth Engine for AdhikariPrep.
 * Uses Web Crypto SHA-256 salted password hashing and isolates progress per email address.
 */

const ACCOUNTS_KEY = 'bez_email_accounts_v1';
const SESSION_KEY = 'bez_active_session_v1';

async function sha256(text) {
  const data = new TextEncoder().encode(String(text || ''));
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic hash if subtle crypto unavailable on non-HTTPS localhost
  let h = 2166136261;
  for (let i = 0; i < data.length; i += 1) {
    h ^= data[i];
    h = Math.imul(h, 16777619);
  }
  return `fb_${(h >>> 0).toString(16)}`;
}

function normalizeEmail(raw) {
  return String(raw || '').trim().toLowerCase();
}

export function isValidEmail(raw) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(raw));
}

function readAccounts() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeAccounts(map) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(map));
  } catch { /* ignore */ }
}

export function getActiveUser() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    if (session && session.email && session.scopeKey) return session;
  } catch { /* ignore */ }
  return null;
}

export function getActiveScopeKey() {
  const user = getActiveUser();
  return user?.scopeKey || 'guest';
}

export async function registerWithEmail({ name, email, password }) {
  const cleanEmail = normalizeEmail(email);
  const cleanName = String(name || '').trim().slice(0, 40) || cleanEmail.split('@')[0];
  if (!isValidEmail(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (String(password || '').length < 4) {
    throw new Error('Password must be at least 4 characters.');
  }

  const accounts = readAccounts();
  if (accounts[cleanEmail]) {
    throw new Error('An account with this email already exists. Please Sign In.');
  }

  const salt = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const passwordHash = await sha256(`${salt}:${password}`);
  const emailHash = (await sha256(cleanEmail)).slice(0, 12);
  const scopeKey = `u_${emailHash}`;

  const record = {
    email: cleanEmail,
    name: cleanName,
    salt,
    passwordHash,
    scopeKey,
    createdAt: new Date().toISOString(),
  };
  accounts[cleanEmail] = record;
  writeAccounts(accounts);

  const session = { email: cleanEmail, name: cleanName, scopeKey };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function loginWithEmail({ email, password }) {
  const cleanEmail = normalizeEmail(email);
  if (!isValidEmail(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  const accounts = readAccounts();
  const rec = accounts[cleanEmail];
  if (!rec) {
    throw new Error('No account found for this email on this device. Please Sign Up first (100% Free).');
  }
  const checkHash = await sha256(`${rec.salt}:${password}`);
  if (checkHash !== rec.passwordHash) {
    throw new Error('Incorrect password. Please try again.');
  }
  const session = { email: rec.email, name: rec.name, scopeKey: rec.scopeKey };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function logoutEmail() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch { /* ignore */ }
}

export function exportAccountBackupJson() {
  const user = getActiveUser();
  const scope = user?.scopeKey || 'guest';
  const keys = ['progress', 'favorites', 'recent', 'mp_history', 'game_stats'];
  const data = {};
  for (const k of keys) {
    const fullKey = scope === 'guest' ? `bez_${k}_v1` : `bez_${scope}_${k}_v1`;
    data[k] = localStorage.getItem(fullKey);
  }
  return JSON.stringify({
    app: 'AdhikariPrep',
    exportedAt: new Date().toISOString(),
    user,
    data,
  }, null, 2);
}

export function importAccountBackupJson(rawText) {
  const parsed = JSON.parse(rawText);
  if (!parsed || parsed.app !== 'AdhikariPrep' || !parsed.data) {
    throw new Error('Invalid AdhikariPrep backup file.');
  }
  const scope = getActiveScopeKey();
  for (const [k, v] of Object.entries(parsed.data)) {
    if (typeof v === 'string') {
      const fullKey = scope === 'guest' ? `bez_${k}_v1` : `bez_${scope}_${k}_v1`;
      localStorage.setItem(fullKey, v);
    }
  }
  return true;
}
