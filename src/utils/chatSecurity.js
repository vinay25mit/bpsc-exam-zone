/**
 * Client-side Security & Anti-Abuse Guard for Live Aspirant Chat and Live Group Test Rooms.
 * Protects students from XSS/spoofing characters, phishing links, phone/UPI/OTP PII leaks,
 * profanity/abuse, spam flooding, and unauthorized room control spoofing.
 */

const BLOCKED_USERS_KEY = 'bez_blocked_users_v1';

// Invisible control chars, zero-width spoofing, and Unicode BiDi override attacks
const UNSAFE_CHARS_RE = /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g;

// Dangerous markup or script injection vectors
const DANGEROUS_HTML_RE = /<\s*\/?\s*(script|iframe|object|embed|svg|img|style|link|meta|form|input|a)\b[^>]*>|javascript:|vbscript:|data\s*:\s*text\/html|on\w+\s*=/gi;

// Links, scam invites & URL shorteners blocked in public student chat
const LINK_SPAM_RE = /\b((https?:\/\/|www\.)\S+|(t\.me|telegram\.me|wa\.me|chat\.whatsapp\.com|bit\.ly|tinyurl\.com|cutt\.ly|rb\.gy|goo\.gl|discord\.gg)\/\S*)/gi;

// Personal info protection (Indian 10-digit mobile numbers, 12-digit Aadhaar-like numbers, UPI handles)
const INDIAN_PHONE_RE = /(?<!\d)(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/g;
const AADHAAR_RE = /(?<!\d)\d{4}[\s-]\d{4}[\s-]\d{4}(?!\d)/g;
const UPI_ID_RE = /\b[\w.-]{3,}@(okaxis|okhdfcbank|okicici|oksbi|ybl|ibl|axl|paytm|upi|apl|fbl)\b/gi;

// Curated English + Hinglish profanity/abuse terms (masked automatically both on send & receive)
const PROFANITY_LIST = [
  'fuck', 'fucking', 'fucked', 'motherfucker', 'shit', 'bullshit', 'bitch', 'asshole', 'bastard',
  'dick', 'pussy', 'slut', 'whore', 'porn', 'xxx', 'nude', 'nudes', 'sexchat',
  'madarchod', 'behenchod', 'bhenchod', 'bhosdike', 'bhosdi', 'chutiya', 'chutiye', 'chutya',
  'gandu', 'gaandu', 'harami', 'kamina', 'kamine', 'kutta', 'kutiya', 'randi', 'lund', 'lauda',
  'lavda', 'mc', 'bc', 'bkl', 'bsdk', 'mkc', 'tmkc', 'lodu', 'jhantu', 'bakchod',
  'मादरचोद', 'बहनचोद', 'भोसड़ीके', 'चूतिया', 'गांडू', 'हरामी', 'रंडी', 'लौड़ा',
];

const PROFANITY_RE = new RegExp(
  `(^|[^\\p{L}\\p{N}_])(${PROFANITY_LIST.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?=$|[^\\p{L}\\p{N}_])`,
  'giu',
);

export function stripUnsafeChars(str) {
  return String(str || '')
    .replace(UNSAFE_CHARS_RE, '')
    .replace(DANGEROUS_HTML_RE, '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeDisplayName(name, fallback = 'Aspirant') {
  const cleaned = stripUnsafeChars(name)
    .replace(/[^\p{L}\p{N}_\-\s.]/gu, '')
    .trim()
    .slice(0, 24);
  if (!cleaned || cleaned.length < 2) return fallback;
  const masked = maskProfanity(cleaned);
  return masked.includes('*') ? fallback : masked;
}

export function sanitizeRoomCode(code) {
  return String(code || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 8);
}

export function maskProfanity(text) {
  return String(text || '').replace(PROFANITY_RE, (match, prefix, word) => {
    return `${prefix}${'*'.repeat(Math.max(3, Math.min(word.length, 6)))}`;
  });
}

export function scrubPublicText(rawText, maxLen = 420) {
  let clean = stripUnsafeChars(rawText).slice(0, maxLen);
  clean = clean.replace(LINK_SPAM_RE, '[link removed]');
  clean = clean.replace(INDIAN_PHONE_RE, '[phone hidden]');
  clean = clean.replace(AADHAAR_RE, '[id hidden]');
  clean = clean.replace(UPI_ID_RE, '[upi hidden]');
  clean = maskProfanity(clean);
  return clean.trim();
}

/**
 * Validates an outgoing chat message BEFORE publishing.
 * Returns { ok: true, text } or { ok: false, reason }.
 */
export function validateOutgoingMessage(rawText, recentHistory = []) {
  const stripped = stripUnsafeChars(rawText);
  if (!stripped) return { ok: false, reason: 'Please enter a message.' };
  if (stripped.length > 420) {
    return { ok: false, reason: 'Message is too long (maximum 420 characters).' };
  }
  if (LINK_SPAM_RE.test(stripped)) {
    LINK_SPAM_RE.lastIndex = 0;
    return { ok: false, reason: 'Links & invite URLs are blocked in public study chat to prevent spam/phishing.' };
  }
  LINK_SPAM_RE.lastIndex = 0;

  if (INDIAN_PHONE_RE.test(stripped) || AADHAAR_RE.test(stripped) || UPI_ID_RE.test(stripped)) {
    INDIAN_PHONE_RE.lastIndex = 0;
    AADHAAR_RE.lastIndex = 0;
    UPI_ID_RE.lastIndex = 0;
    return { ok: false, reason: 'For your privacy, phone numbers, Aadhaar IDs & UPI handles cannot be posted in public chat.' };
  }
  INDIAN_PHONE_RE.lastIndex = 0;
  AADHAAR_RE.lastIndex = 0;
  UPI_ID_RE.lastIndex = 0;

  // Detect extreme character spam (e.g. 12+ identical chars in a row)
  if (/(.)\1{11,}/u.test(stripped)) {
    return { ok: false, reason: 'Please avoid repeating the same character repeatedly.' };
  }

  // Detect duplicate message spamming (same exact message sent twice within 25s)
  const now = Date.now();
  const dupCount = recentHistory.filter(
    (item) => item.text.toLowerCase() === stripped.toLowerCase() && now - item.ts < 25_000,
  ).length;
  if (dupCount >= 2) {
    return { ok: false, reason: 'Duplicate message detected — please wait a few seconds before resending.' };
  }

  const safeText = maskProfanity(stripped);
  return { ok: true, text: safeText };
}

/**
 * Validates & sanitizes any incoming MQTT chat message packet.
 * Returns null if the packet is malformed, spoofed, oversized, or invalid.
 */
export function sanitizeIncomingChatMessage(rawPayloadBytes, maxBytes = 4096) {
  if (!rawPayloadBytes) return null;
  const rawStr = typeof rawPayloadBytes === 'string' ? rawPayloadBytes : rawPayloadBytes.toString();
  if (rawStr.length > maxBytes) return null;

  let data;
  try {
    data = JSON.parse(rawStr);
  } catch {
    return null;
  }
  if (!data || typeof data !== 'object') return null;

  const id = String(data.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  const senderId = String(data.senderId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  if (!id || !senderId) return null;

  const text = scrubPublicText(data.text, 420);
  if (!text) return null;

  const now = Date.now();
  const tsNum = Number(data.ts);
  const safeTs = Number.isFinite(tsNum) && Math.abs(now - tsNum) < 12 * 3600 * 1000 ? tsNum : now;

  const colorOk = /^#[0-9a-fA-F]{6}$/.test(String(data.senderColor || ''));

  let replyTo = null;
  if (data.replyTo && typeof data.replyTo === 'object') {
    const rText = scrubPublicText(data.replyTo.text, 90);
    if (rText) {
      replyTo = {
        name: sanitizeDisplayName(data.replyTo.name, 'Aspirant'),
        text: rText,
      };
    }
  }

  return {
    id,
    senderId,
    senderName: sanitizeDisplayName(data.senderName, 'Aspirant'),
    senderExam: stripUnsafeChars(data.senderExam || 'BPSC').slice(0, 24),
    senderColor: colorOk ? data.senderColor : '#2563eb',
    text,
    replyTo,
    ts: safeTs,
  };
}

const RANDOM_ADJECTIVES = [
  'Nalanda', 'Patna', 'Chanakya', 'Magadh', 'Kautilya', 'Vikramshila',
  'Sankalp', 'Lakshya', 'Ganga', 'Vidya', 'Pragati', 'Shikhar',
  'Sarathi', 'Tejas', 'Nischay', 'Udaan', 'Aarambh', 'Gaurav',
];
const RANDOM_NOUNS = [
  'Scholar', 'Ranker', 'Topper', 'Aspirant', 'Officer', 'Cadet',
  'Thinker', 'Achiever', 'Seeker', 'Warrior', 'Mentor', 'Learner',
];

export function generateRandomAspirantName() {
  const adj = RANDOM_ADJECTIVES[Math.floor(Math.random() * RANDOM_ADJECTIVES.length)];
  const noun = RANDOM_NOUNS[Math.floor(Math.random() * RANDOM_NOUNS.length)];
  const num = Math.floor(11 + Math.random() * 88);
  return `${adj}${noun}_${num}`.slice(0, 24);
}

/**
 * Per-sender incoming flood detector to protect clients if a rogue peer floods the MQTT topic.
 */
export function createPeerFloodGuard({ maxMsgs = 6, windowMs = 6000, muteMs = 30000 } = {}) {
  const tracker = new Map();
  return function allowPeer(peerId) {
    if (!peerId) return false;
    const now = Date.now();
    let rec = tracker.get(peerId);
    if (!rec) {
      rec = { times: [], mutedUntil: 0 };
      tracker.set(peerId, rec);
    }
    if (rec.mutedUntil > now) return false;
    rec.times = rec.times.filter((t) => now - t < windowMs);
    rec.times.push(now);
    if (rec.times.length > maxMsgs) {
      rec.mutedUntil = now + muteMs;
      return false;
    }
    return true;
  };
}

export function loadBlockedUsers() {
  try {
    const arr = JSON.parse(localStorage.getItem(BLOCKED_USERS_KEY) || '[]');
    return Array.isArray(arr) ? arr.filter((x) => x && x.id).slice(0, 100) : [];
  } catch {
    return [];
  }
}

export function saveBlockedUsers(list) {
  try {
    localStorage.setItem(BLOCKED_USERS_KEY, JSON.stringify((list || []).slice(0, 100)));
  } catch {
    // ignore
  }
}

/**
 * Lightweight cryptographic SHA-256 hex digest (with deterministic fallback)
 * used to verify that ONLY the room owner can start/end/manage a Live Group Test room.
 */
export async function sha256Hex(input) {
  const str = String(input || '');
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // fallback below
  }
  // Fallback 64-bit FNV-1a double hash if SubtleCrypto unavailable in non-secure context
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < str.length; i += 1) {
    const c = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 2246822519) >>> 0;
  }
  return `${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

export function generateSecureToken(length = 24) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let out = '';
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < length; i += 1) {
      out += alphabet[bytes[i] % alphabet.length];
    }
    return out;
  }
  for (let i = 0; i < length; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

export function generateRoomCode(length = 6) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < length; i += 1) {
      out += alphabet[bytes[i] % alphabet.length];
    }
    return out;
  }
  for (let i = 0; i < length; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}
