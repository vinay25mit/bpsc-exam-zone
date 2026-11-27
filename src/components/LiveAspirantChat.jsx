import { useEffect, useMemo, useRef, useState } from 'react';
import mqtt from 'mqtt';
import {
  Ban,
  Check,
  CornerUpLeft,
  Dices,
  Edit3,
  HardDrive,
  Hash,
  MessageCircle,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import {
  createPeerFloodGuard,
  generateRandomAspirantName,
  loadBlockedUsers,
  sanitizeDisplayName,
  sanitizeIncomingChatMessage,
  saveBlockedUsers,
  stripUnsafeChars,
  validateOutgoingMessage,
} from '../utils/chatSecurity';

export const CHAT_ROOMS = [
  { id: 'general', name: 'General Lounge', hindi: 'सामान्य चर्चा', desc: 'Discuss BPSC, Bihar SI, BSSC, SSC & daily prep live' },
  { id: 'current-affairs', name: 'Current Affairs 2026', hindi: 'समसामयिकी 2026', desc: 'Share daily news, Bihar updates & monthly MCQs' },
  { id: 'history-polity', name: 'History & Polity', hindi: 'इतिहास व राजव्यवस्था', desc: 'Clear doubts on Articles, Constitution & Modern History' },
  { id: 'science-bihar', name: 'Science & Bihar GK', hindi: 'विज्ञान व बिहार विशेष', desc: 'Biology, Physics, Chemistry & Bihar Special Q&A' },
  { id: 'strategy', name: 'Strategy & Cut-Off', hindi: 'रणनीति व कट-ऑफ', desc: 'Booklist, time management, mock scores & exam tips' },
];

const EXAM_TARGETS = ['71st/72nd BPSC', 'Bihar Daroga (SI)', 'BSSC', 'SSC CGL/CHSL', 'Railway NTPC', 'UPSC Prelims'];
const AVATAR_COLORS = ['#1e3a8a', '#047857', '#b45309', '#6d28d9', '#be185d', '#0369a1', '#c2410c'];

function loadChatProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem('bez_chat_profile_v1') || 'null');
    if (saved && saved.id && saved.name) {
      // Upgrade generic "Aspirant_123" placeholder to a richer random scholar name automatically
      const upgradedName = /^Aspirant_\d+$/i.test(saved.name)
        ? generateRandomAspirantName()
        : sanitizeDisplayName(saved.name, generateRandomAspirantName());
      const out = {
        ...saved,
        name: upgradedName,
        color: /^#[0-9a-fA-F]{6}$/.test(saved.color || '') ? saved.color : AVATAR_COLORS[0],
      };
      if (upgradedName !== saved.name) {
        localStorage.setItem('bez_chat_profile_v1', JSON.stringify(out));
      }
      return out;
    }
  } catch {
    // ignore
  }
  const colorIdx = Math.floor(Math.random() * AVATAR_COLORS.length);
  const fresh = {
    id: `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: generateRandomAspirantName(),
    exam: '71st/72nd BPSC',
    color: AVATAR_COLORS[colorIdx],
  };
  try {
    localStorage.setItem('bez_chat_profile_v1', JSON.stringify(fresh));
  } catch {
    // ignore
  }
  return fresh;
}

function loadCachedMessages(roomId) {
  try {
    const raw = JSON.parse(localStorage.getItem(`bez_chat_msgs_${roomId}`) || '[]');
    return Array.isArray(raw) ? raw.slice(-60) : [];
  } catch {
    return [];
  }
}

function saveCachedMessages(roomId, list) {
  try {
    localStorage.setItem(`bez_chat_msgs_${roomId}`, JSON.stringify(list.slice(-60)));
  } catch {
    // ignore
  }
}

function getInitials(name) {
  const parts = String(name || 'A').replace(/[_\d]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return String(name || 'A').slice(0, 2).toUpperCase();
}

/**
 * 100% Free, Zero-Server-Storage Real-Time Aspirant Study Lounge.
 * - Messages are relayed live with MQTT `retain: false` (NEVER stored on any server/DB — ₹0 cost forever).
 * - History exists ONLY in each user's local browser cache (`localStorage`), with 1-click Clear Cache.
 * - Auto-assigns random scholar names + 1-click dice roll, reply quotes, and full Chat Security Shield.
 */
export default function LiveAspirantChat({
  mode = 'drawer', // 'drawer' | 'page'
  isOpen = false,
  onClose,
  pendingQuestionShare = null,
  onClearPendingShare,
  onOnlineCountChange,
}) {
  const [profile, setProfile] = useState(loadChatProfile);
  const [editingProfile, setEditingProfile] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [examDraft, setExamDraft] = useState(profile.exam);

  const [roomId, setRoomId] = useState('general');
  const [connStatus, setConnStatus] = useState('connecting');
  const [messagesByRoom, setMessagesByRoom] = useState(() => {
    const init = {};
    for (const r of CHAT_ROOMS) init[r.id] = loadCachedMessages(r.id);
    return init;
  });
  const [onlinePeers, setOnlinePeers] = useState({});
  const [typingPeers, setTypingPeers] = useState({});
  const [inputText, setInputText] = useState('');
  const [replyingTo, setReplyingTo] = useState(null); // { id, name, text }

  // Security states
  const [blockedUsers, setBlockedUsers] = useState(loadBlockedUsers);
  const [showBlockedPanel, setShowBlockedPanel] = useState(false);
  const [showMobileRoster, setShowMobileRoster] = useState(false);
  const [securityNotice, setSecurityNotice] = useState('');
  const [slowModeUntil, setSlowModeUntil] = useState(0);
  const [slowModeLeft, setSlowModeLeft] = useState(0);

  const clientRef = useRef(null);
  const roomRef = useRef(roomId);
  const profileRef = useRef(profile);
  const blockedIdsRef = useRef(new Set(blockedUsers.map((b) => b.id)));
  const messagesContainerRef = useRef(null);
  const inputRef = useRef(null);
  const lastTypingEmitRef = useRef(0);
  const sentHistoryRef = useRef([]);
  const floodGuardRef = useRef(createPeerFloodGuard({ maxMsgs: 6, windowMs: 6000, muteMs: 30000 }));

  roomRef.current = roomId;
  profileRef.current = profile;
  blockedIdsRef.current = new Set(blockedUsers.map((b) => b.id));

  const prefix = SITE_CONFIG.chat?.topicPrefix || 'bpscexamzone_live_chat_v2';
  const brokerUrl = SITE_CONFIG.chat?.brokers?.[0] || 'wss://broker.emqx.io:8084/mqtt';

  useEffect(() => {
    if (!slowModeUntil) {
      setSlowModeLeft(0);
      return undefined;
    }
    const tick = () => {
      const rem = Math.max(0, Math.ceil((slowModeUntil - Date.now()) / 1000));
      setSlowModeLeft(rem);
      if (rem <= 0) setSlowModeUntil(0);
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [slowModeUntil]);

  useEffect(() => {
    if (!securityNotice) return undefined;
    const t = window.setTimeout(() => setSecurityNotice(''), 5000);
    return () => window.clearTimeout(t);
  }, [securityNotice]);

  // Ephemeral WSS MQTT connection — retain: false on ALL publishes so nothing is stored on any server
  useEffect(() => {
    const client = mqtt.connect(brokerUrl, {
      clientId: `bez_${profileRef.current.id}_${Math.random().toString(16).slice(2, 6)}`,
      clean: true,
      connectTimeout: 8000,
      reconnectPeriod: 4000,
      keepalive: 30,
    });
    clientRef.current = client;

    const sendPresence = (leaving = false) => {
      if (!client.connected) return;
      const p = profileRef.current;
      client.publish(
        `${prefix}/presence`,
        JSON.stringify({
          id: p.id,
          name: sanitizeDisplayName(p.name, 'Scholar'),
          exam: stripUnsafeChars(p.exam).slice(0, 24),
          color: p.color,
          roomId: roomRef.current,
          leaving,
          ts: Date.now(),
        }),
        { qos: 0, retain: false },
      );
    };

    client.on('connect', () => {
      setConnStatus('connected');
      client.subscribe(`${prefix}/room/+`, { qos: 0 });
      client.subscribe(`${prefix}/presence`, { qos: 0 });
      client.subscribe(`${prefix}/typing`, { qos: 0 });
      sendPresence(false);
    });

    client.on('reconnect', () => setConnStatus('reconnecting'));
    client.on('offline', () => setConnStatus('reconnecting'));
    client.on('error', () => setConnStatus('reconnecting'));

    client.on('message', (topic, rawPayload) => {
      if (topic.startsWith(`${prefix}/room/`)) {
        const rId = topic.slice(`${prefix}/room/`.length);
        if (!CHAT_ROOMS.some((r) => r.id === rId)) return;

        const cleanMsg = sanitizeIncomingChatMessage(rawPayload);
        if (!cleanMsg) return;
        if (blockedIdsRef.current.has(cleanMsg.senderId)) return;
        if (cleanMsg.senderId !== profileRef.current.id && !floodGuardRef.current(cleanMsg.senderId)) {
          return;
        }

        setMessagesByRoom((prev) => {
          const existing = prev[rId] || [];
          if (existing.some((m) => m.id === cleanMsg.id)) return prev;
          const updated = [...existing, cleanMsg].slice(-60);
          saveCachedMessages(rId, updated);
          return { ...prev, [rId]: updated };
        });
        return;
      }

      let data;
      try {
        const rawStr = rawPayload.toString();
        if (rawStr.length > 1024) return;
        data = JSON.parse(rawStr);
      } catch {
        return;
      }

      if (topic === `${prefix}/presence`) {
        const pid = String(data?.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
        if (!pid) return;
        const colorOk = /^#[0-9a-fA-F]{6}$/.test(String(data.color || ''));
        setOnlinePeers((prev) => {
          const next = { ...prev };
          if (data.leaving) {
            delete next[pid];
          } else {
            next[pid] = {
              id: pid,
              name: sanitizeDisplayName(data.name, 'Scholar'),
              exam: stripUnsafeChars(data.exam || 'BPSC').slice(0, 24),
              color: colorOk ? data.color : '#1e3a8a',
              roomId: CHAT_ROOMS.some((r) => r.id === data.roomId) ? data.roomId : 'general',
              lastSeen: Date.now(),
            };
          }
          return next;
        });
        return;
      }

      if (topic === `${prefix}/typing`) {
        const pid = String(data?.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
        if (!pid || pid === profileRef.current.id || blockedIdsRef.current.has(pid)) return;
        setTypingPeers((prev) => ({
          ...prev,
          [pid]: {
            name: sanitizeDisplayName(data.name, 'Scholar'),
            roomId: CHAT_ROOMS.some((r) => r.id === data.roomId) ? data.roomId : 'general',
            until: Date.now() + 3500,
          },
        }));
      }
    });

    const heartbeat = window.setInterval(() => {
      sendPresence(false);
      const now = Date.now();
      setOnlinePeers((prev) => {
        const next = {};
        for (const [k, v] of Object.entries(prev)) {
          if (now - v.lastSeen < 40_000) next[k] = v;
        }
        return next;
      });
      setTypingPeers((prev) => {
        const next = {};
        for (const [k, v] of Object.entries(prev)) {
          if (v.until > now) next[k] = v;
        }
        return next;
      });
    }, 15_000);

    const onBeforeUnload = () => sendPresence(true);
    window.addEventListener('beforeunload', onBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.clearInterval(heartbeat);
      sendPresence(true);
      client.end(true);
    };
  }, [brokerUrl, prefix]);

  useEffect(() => {
    const client = clientRef.current;
    if (client?.connected) {
      client.publish(
        `${prefix}/presence`,
        JSON.stringify({
          id: profile.id,
          name: profile.name,
          exam: profile.exam,
          color: profile.color,
          roomId,
          leaving: false,
          ts: Date.now(),
        }),
        { qos: 0, retain: false },
      );
    }
  }, [roomId, profile, prefix]);

  useEffect(() => {
    if (!pendingQuestionShare) return;
    if (pendingQuestionShare.roomId && CHAT_ROOMS.some((r) => r.id === pendingQuestionShare.roomId)) {
      setRoomId(pendingQuestionShare.roomId);
    }
    setInputText(String(pendingQuestionShare.text || '').slice(0, 400));
    if (onClearPendingShare) onClearPendingShare();
  }, [pendingQuestionShare, onClearPendingShare]);

  const activeRoster = useMemo(() => {
    const list = Object.values(onlinePeers).filter((p) => p.id !== profile.id);
    return [{ ...profile, roomId, isMe: true }, ...list];
  }, [onlinePeers, profile, roomId]);

  const totalOnline = activeRoster.length;

  useEffect(() => {
    if (onOnlineCountChange) onOnlineCountChange(totalOnline);
  }, [totalOnline, onOnlineCountChange]);

  const blockedIdSet = useMemo(() => new Set(blockedUsers.map((b) => b.id)), [blockedUsers]);
  const activeMessages = useMemo(
    () => (messagesByRoom[roomId] || []).filter((m) => !blockedIdSet.has(m.senderId)),
    [messagesByRoom, roomId, blockedIdSet],
  );
  const activeRoom = CHAT_ROOMS.find((r) => r.id === roomId) || CHAT_ROOMS[0];
  const activeTypers = Object.values(typingPeers).filter((t) => t.roomId === roomId && t.until > Date.now());

  useEffect(() => {
    if (isOpen || mode === 'page') {
      const box = messagesContainerRef.current;
      if (box) {
        requestAnimationFrame(() => {
          box.scrollTop = box.scrollHeight;
        });
      }
    }
  }, [activeMessages.length, isOpen, mode, roomId]);

  const blockSender = (senderId, senderName) => {
    if (!senderId || senderId === profile.id) return;
    setBlockedUsers((prev) => {
      if (prev.some((b) => b.id === senderId)) return prev;
      const next = [...prev, { id: senderId, name: senderName || 'Scholar', blockedAt: Date.now() }];
      saveBlockedUsers(next);
      return next;
    });
    setSecurityNotice(`Muted & blocked ${senderName || 'user'}. Their messages are hidden on your device.`);
  };

  const unblockSender = (senderId) => {
    setBlockedUsers((prev) => {
      const next = prev.filter((b) => b.id !== senderId);
      saveBlockedUsers(next);
      return next;
    });
  };

  const clearLocalRoomCache = () => {
    try {
      localStorage.removeItem(`bez_chat_msgs_${roomId}`);
    } catch {
      // ignore
    }
    setMessagesByRoom((prev) => ({ ...prev, [roomId]: [] }));
    setReplyingTo(null);
    setSecurityNotice(`Cleared local browser cache for #${activeRoom.name}.`);
  };

  const rollRandomName = (applyImmediately = false) => {
    const freshName = generateRandomAspirantName();
    const freshColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    setNameDraft(freshName);
    if (applyImmediately) {
      const updated = { ...profile, name: freshName, color: freshColor };
      setProfile(updated);
      try { localStorage.setItem('bez_chat_profile_v1', JSON.stringify(updated)); } catch { /* ignore */ }
    }
  };

  const publishMessage = (customText = null) => {
    const now = Date.now();
    if (slowModeUntil > now) {
      setSecurityNotice(`Slow-mode active — please wait ${Math.ceil((slowModeUntil - now) / 1000)}s before sending.`);
      return;
    }

    const recent = sentHistoryRef.current.filter((item) => now - item.ts < 20_000);
    sentHistoryRef.current = recent;

    if (recent.length > 0 && now - recent[recent.length - 1].ts < 1800) {
      setSecurityNotice('Please wait 2 seconds between messages.');
      return;
    }
    if (recent.length >= 5) {
      setSlowModeUntil(now + 15_000);
      setSecurityNotice('Anti-spam slow-mode triggered (15s cooldown).');
      return;
    }

    const validation = validateOutgoingMessage(customText ?? inputText, recent);
    if (!validation.ok) {
      setSecurityNotice(validation.reason);
      return;
    }

    const msg = {
      id: `${profile.id}_${now}_${Math.random().toString(36).slice(2, 5)}`,
      senderId: profile.id,
      senderName: sanitizeDisplayName(profile.name, 'Scholar'),
      senderExam: profile.exam,
      senderColor: profile.color,
      text: validation.text,
      replyTo: replyingTo ? { name: replyingTo.name, text: replyingTo.text.slice(0, 90) } : null,
      ts: now,
    };

    sentHistoryRef.current = [...recent, { text: validation.text, ts: now }];

    // Store ONLY in user's own browser cache (localStorage)
    setMessagesByRoom((prev) => {
      const updated = [...(prev[roomId] || []), msg].slice(-60);
      saveCachedMessages(roomId, updated);
      return { ...prev, [roomId]: updated };
    });

    // Ephemeral live relay — retain: false guarantees ZERO server-side storage
    if (clientRef.current?.connected) {
      clientRef.current.publish(`${prefix}/room/${roomId}`, JSON.stringify(msg), { qos: 0, retain: false });
    }
    setSecurityNotice('');
    setReplyingTo(null);
    if (customText === null) setInputText('');
  };

  const handleInputChange = (val) => {
    setInputText(val);
    const now = Date.now();
    if (clientRef.current?.connected && val.trim() && now - lastTypingEmitRef.current > 2500) {
      lastTypingEmitRef.current = now;
      clientRef.current.publish(
        `${prefix}/typing`,
        JSON.stringify({ id: profile.id, name: profile.name, roomId }),
        { qos: 0, retain: false },
      );
    }
  };

  const saveProfileChanges = (e) => {
    e.preventDefault();
    const cleanName = sanitizeDisplayName(nameDraft, profile.name);
    const updated = { ...profile, name: cleanName, exam: examDraft };
    setProfile(updated);
    try { localStorage.setItem('bez_chat_profile_v1', JSON.stringify(updated)); } catch { /* ignore */ }
    setEditingProfile(false);
  };

  if (mode === 'drawer' && !isOpen) return null;

  const mainChatPane = (
    <div className="ez-chat-main">
      {/* Modern Frosted Chat Header */}
      <div className="ez-chat-header">
        <div className="ez-chat-title">
          <span className="ez-chat-room-badge" aria-hidden="true">
            <Hash size={16} />
          </span>
          <div className="ez-chat-title-copy">
            <div className="ez-chat-title-row">
              <strong>{activeRoom.name}</strong>
              <span className="ez-chat-hindi-tag">{activeRoom.hindi}</span>
            </div>
            <div className="ez-chat-conn">
              {connStatus === 'connected' ? (
                <>
                  <Wifi size={11} color="#10b981" />
                  <button
                    type="button"
                    className="ez-conn-roster-btn"
                    onClick={() => setShowMobileRoster((v) => !v)}
                    title="View online aspirants"
                  >
                    {totalOnline} Online
                  </button>
                  <span className="ez-conn-cache-label">· Browser Cache Only</span>
                </>
              ) : (
                <>
                  <WifiOff size={11} color="#f59e0b" />
                  <span>Connecting…</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="ez-chat-head-actions">
          <button
            type="button"
            className="ez-icon-btn ez-chat-sm-btn"
            onClick={() => rollRandomName(true)}
            title="Assign a new random scholar name"
            aria-label="Roll random display name"
          >
            <Dices size={14} />
          </button>
          {activeMessages.length > 0 && (
            <button
              type="button"
              className="ez-icon-btn ez-chat-sm-btn"
              onClick={clearLocalRoomCache}
              title="Clear this room's local browser cache"
              aria-label="Clear local chat cache"
            >
              <Trash2 size={14} />
            </button>
          )}
          {blockedUsers.length > 0 && (
            <button
              type="button"
              className="ez-btn ez-btn-outline ez-btn-sm"
              onClick={() => setShowBlockedPanel((v) => !v)}
              title="Manage muted/blocked users"
            >
              <Ban size={12} color="#dc2626" /> {blockedUsers.length}
            </button>
          )}
          <button
            type="button"
            className="ez-identity-pill"
            onClick={() => {
              setNameDraft(profile.name);
              setExamDraft(profile.exam);
              setEditingProfile((v) => !v);
            }}
            title="Change or randomize your anonymous display name"
          >
            <span className="ez-id-dot" style={{ background: profile.color }} />
            <span className="ez-truncate-name">{profile.name}</span>
            <Edit3 size={11} />
          </button>
          {mode === 'drawer' && onClose && (
            <button type="button" className="ez-icon-btn ez-chat-sm-btn" onClick={onClose} aria-label="Close live chat">
              <X size={17} />
            </button>
          )}
        </div>
      </div>

      {/* Expandable Mobile Online Scholars Drawer */}
      {showMobileRoster && (
        <div className="ez-mobile-roster-bar">
          <div className="ez-mobile-roster-head">
            <span><Users size={13} /> Online Now ({totalOnline})</span>
            <button type="button" onClick={() => setShowMobileRoster(false)} aria-label="Close online list">
              <X size={14} />
            </button>
          </div>
          <div className="ez-mobile-roster-chips">
            {activeRoster.slice(0, 14).map((peer) => (
              <span key={peer.id} className="ez-roster-chip">
                <span className="ez-id-dot" style={{ background: peer.color }} />
                {peer.name}{peer.isMe ? ' (You)' : ''}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Inline Randomize / Edit Identity Bar */}
      {editingProfile && (
        <form className="ez-chat-profile-bar" onSubmit={saveProfileChanges}>
          <button
            type="button"
            className="ez-btn ez-btn-outline ez-btn-sm"
            onClick={() => rollRandomName(false)}
            title="Generate a fresh random scholar name"
          >
            <Dices size={14} /> Random
          </button>
          <input
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            placeholder="Your random display name"
            maxLength={24}
          />
          <select value={examDraft} onChange={(e) => setExamDraft(e.target.value)}>
            {EXAM_TARGETS.map((ex) => (
              <option key={ex} value={ex}>{ex}</option>
            ))}
          </select>
          <button type="submit" className="ez-btn ez-btn-primary ez-btn-sm">
            <Check size={14} /> Save
          </button>
        </form>
      )}

      {/* Blocked Users Manager */}
      {showBlockedPanel && blockedUsers.length > 0 && (
        <div className="ez-chat-blocked-bar">
          <strong>Muted / Blocked Users (Local Only):</strong>
          <div className="ez-blocked-chips">
            {blockedUsers.map((b) => (
              <span key={b.id} className="ez-blocked-chip">
                {b.name}
                <button type="button" onClick={() => unblockSender(b.id)} aria-label={`Unblock ${b.name}`}>
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Horizontal Room Pills (visible in Drawer mode & Mobile Page mode) */}
      <div className={`ez-chat-rooms${mode === 'page' ? ' mobile-only-rooms' : ''}`} role="tablist" aria-label="Study Chat Rooms">
        {CHAT_ROOMS.map((r) => {
          const roomPeerCount = Object.values(onlinePeers).filter((p) => p.roomId === r.id).length + (roomId === r.id ? 1 : 0);
          return (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={roomId === r.id}
              className={`ez-room-pill${roomId === r.id ? ' active' : ''}`}
              onClick={() => { setRoomId(r.id); setReplyingTo(null); }}
            >
              <Hash size={12} />
              <span>{r.name}</span>
              <span className="ez-room-count">{roomPeerCount}</span>
            </button>
          );
        })}
      </div>

      {/* Security Alert Banner */}
      {securityNotice && (
        <div className="ez-chat-sec-alert" role="alert">
          <ShieldAlert size={14} />
          <span>{securityNotice}</span>
        </div>
      )}

      {/* Messages Feed */}
      <div className="ez-chat-messages" ref={messagesContainerRef}>
        {activeMessages.length === 0 ? (
          <div className="ez-chat-empty">
            <span className="ez-chat-empty-icon">
              <MessageCircle size={24} />
            </span>
            <strong>Welcome to #{activeRoom.name}</strong>
            <p>{activeRoom.desc}. Messages stay only in your browser cache — never stored on any server.</p>
            <div className="ez-quick-prompts">
              {[
                'नमस्ते साथियों! आज कौन सा विषय Revise कर रहे हैं?',
                '71st/72nd BPSC Prelims के लिए Bihar Special की Best Strategy?',
                'Anyone joining a Live Group Mock Test right now?',
              ].map((prompt) => (
                <button key={prompt} type="button" className="ez-quick-chip" onClick={() => publishMessage(prompt)}>
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          activeMessages.map((m, idx) => {
            const isMine = m.senderId === profile.id;
            const prev = activeMessages[idx - 1];
            const isGrouped = Boolean(prev && prev.senderId === m.senderId && m.ts - prev.ts < 120_000);
            const timeStr = new Date(m.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            return (
              <div key={m.id} className={`ez-msg-row${isMine ? ' mine' : ''}${isGrouped ? ' grouped' : ''}`}>
                {!isMine && (
                  isGrouped ? (
                    <span className="ez-msg-avatar-spacer" />
                  ) : (
                    <span className="ez-msg-avatar" style={{ background: m.senderColor || '#1e3a8a' }}>
                      {getInitials(m.senderName)}
                    </span>
                  )
                )}
                <div className="ez-msg-bubble">
                  {!isGrouped && (
                    <div className="ez-msg-meta">
                      <strong>{isMine ? `${profile.name} (You)` : m.senderName}</strong>
                      {m.senderExam && <span className="ez-msg-exam">{m.senderExam}</span>}
                    </div>
                  )}
                  {m.replyTo && (
                    <div className="ez-msg-quote">
                      <strong>{m.replyTo.name}</strong>
                      <span>{m.replyTo.text}</span>
                    </div>
                  )}
                  <div className="ez-msg-text">{m.text}</div>
                  <div className="ez-msg-foot">
                    <span className="ez-msg-time">{timeStr}</span>
                    <div className="ez-msg-actions">
                      <button
                        type="button"
                        className="ez-msg-act-btn"
                        onClick={() => {
                          setReplyingTo({ id: m.id, name: isMine ? profile.name : m.senderName, text: m.text });
                          inputRef.current?.focus();
                        }}
                        title="Reply to message"
                        aria-label="Reply to message"
                      >
                        <CornerUpLeft size={11} />
                      </button>
                      {!isMine && (
                        <button
                          type="button"
                          className="ez-msg-act-btn danger"
                          onClick={() => blockSender(m.senderId, m.senderName)}
                          title={`Mute & block ${m.senderName}`}
                          aria-label={`Mute and block ${m.senderName}`}
                        >
                          <Ban size={11} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Typing Indicator */}
      {activeTypers.length > 0 && (
        <div className="ez-typing-bar">
          <span className="ez-typing-dots"><i /><i /><i /></span>
          <span>
            {activeTypers.map((t) => t.name).join(', ')} {activeTypers.length === 1 ? 'is' : 'are'} typing…
          </span>
        </div>
      )}

      {/* Active Reply Quote Bar */}
      {replyingTo && (
        <div className="ez-reply-preview">
          <CornerUpLeft size={13} color="var(--primary)" />
          <div style={{ minWidth: 0, flex: 1 }}>
            <strong>Replying to {replyingTo.name}</strong>
            <span>{replyingTo.text.slice(0, 85)}{replyingTo.text.length > 85 ? '…' : ''}</span>
          </div>
          <button type="button" onClick={() => setReplyingTo(null)} aria-label="Cancel reply">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Sleek Composer */}
      <form
        className="ez-chat-composer"
        onSubmit={(e) => {
          e.preventDefault();
          publishMessage();
        }}
      >
        <div className="ez-composer-input-wrap">
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder={slowModeLeft > 0 ? `Slow-mode: wait ${slowModeLeft}s…` : `Message #${activeRoom.name} as ${profile.name}…`}
            maxLength={420}
            disabled={slowModeLeft > 0}
          />
          {inputText.length > 0 && (
            <span className="ez-char-count">{inputText.length}/420</span>
          )}
        </div>
        <button type="submit" className="ez-btn ez-btn-primary ez-send-btn" disabled={!inputText.trim() || slowModeLeft > 0}>
          <Send size={15} />
          <span>{slowModeLeft > 0 ? `${slowModeLeft}s` : 'Send'}</span>
        </button>
      </form>

      {/* Zero-Server Storage & Security Footnote */}
      <div className="ez-chat-footnote">
        <span className="ez-foot-item">
          <HardDrive size={12} color="#2563eb" /> Stored only in your browser cache (Zero server storage)
        </span>
        <span className="ez-foot-item">
          <ShieldCheck size={12} color="#059669" /> Links, spam, abuse &amp; phone numbers blocked
        </span>
      </div>
    </div>
  );

  if (mode === 'page') {
    return (
      <div className="ez-chat-page-wrap">
        <div className="ez-chat-workspace">
          {/* Desktop Left Channel & Online Roster Sidebar */}
          <aside className="ez-chat-sidebar">
            <div className="ez-chat-side-head">
              <strong>Study Lounge Channels</strong>
              <span className="ez-chat-live-badge">
                <span className="ez-pulse-dot" /> {totalOnline} Live
              </span>
            </div>

            <div className="ez-side-channels" role="tablist" aria-label="Study Channels">
              {CHAT_ROOMS.map((r) => {
                const count = Object.values(onlinePeers).filter((p) => p.roomId === r.id).length + (roomId === r.id ? 1 : 0);
                return (
                  <button
                    key={r.id}
                    type="button"
                    role="tab"
                    aria-selected={roomId === r.id}
                    className={`ez-side-channel${roomId === r.id ? ' active' : ''}`}
                    onClick={() => { setRoomId(r.id); setReplyingTo(null); }}
                  >
                    <Hash size={15} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <strong>{r.name}</strong>
                      <span>{r.hindi}</span>
                    </div>
                    <span className="ez-side-count">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="ez-side-online-box">
              <div className="ez-side-section-label">
                <Users size={13} /> Online Aspirants ({totalOnline})
              </div>
              <div className="ez-side-peers-list">
                {activeRoster.slice(0, 14).map((peer) => (
                  <div key={peer.id} className="ez-side-peer">
                    <span className="ez-msg-avatar sm" style={{ background: peer.color }}>
                      {getInitials(peer.name)}
                    </span>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <strong>{peer.name}{peer.isMe ? ' (You)' : ''}</strong>
                      <span>{peer.exam}</span>
                    </div>
                    <span className="ez-pulse-dot" />
                  </div>
                ))}
              </div>
            </div>

            <div className="ez-side-me-card">
              <span className="ez-msg-avatar" style={{ background: profile.color }}>
                {getInitials(profile.name)}
              </span>
              <div style={{ minWidth: 0, flex: 1 }}>
                <strong>{profile.name}</strong>
                <span>{profile.exam}</span>
              </div>
              <button
                type="button"
                className="ez-icon-btn ez-chat-sm-btn"
                onClick={() => rollRandomName(true)}
                title="Assign a new random scholar name"
                aria-label="Randomize name"
              >
                <Dices size={15} />
              </button>
            </div>
          </aside>

          {mainChatPane}
        </div>
      </div>
    );
  }

  return (
    <div className="ez-chat-drawer-overlay" onClick={onClose}>
      <div className="ez-chat-drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="ez-chat-shell drawer-mode">{mainChatPane}</div>
      </div>
    </div>
  );
}
