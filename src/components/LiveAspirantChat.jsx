import { useEffect, useMemo, useRef, useState } from 'react';
import mqtt from 'mqtt';
import {
  AlertTriangle,
  Ban,
  Check,
  Edit3,
  Hash,
  MessageCircle,
  Send,
  ShieldAlert,
  ShieldCheck,
  Users,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import {
  createPeerFloodGuard,
  loadBlockedUsers,
  sanitizeDisplayName,
  sanitizeIncomingChatMessage,
  saveBlockedUsers,
  stripUnsafeChars,
  validateOutgoingMessage,
} from '../utils/chatSecurity';

export const CHAT_ROOMS = [
  { id: 'general', name: 'General Lounge', hindi: 'सामान्य चर्चा', desc: 'Discuss BPSC, SSC, Railway & daily prep with live aspirants' },
  { id: 'current-affairs', name: 'Current Affairs 2026', hindi: 'समसामयिकी 2026', desc: 'Share daily news, Bihar updates & monthly MCQs' },
  { id: 'history-polity', name: 'History & Polity', hindi: 'इतिहास व राजव्यवस्था', desc: 'Clear doubts on Articles, Constitution & Modern History' },
  { id: 'science-bihar', name: 'Science & Bihar GK', hindi: 'विज्ञान व बिहार विशेष', desc: 'Biology, Physics, Chemistry & Bihar Special Q&A' },
  { id: 'strategy', name: 'Strategy & Cut-Off', hindi: 'रणनीति व कट-ऑफ', desc: 'Booklist, time management, mock scores & exam tips' },
];

const EXAM_TARGETS = ['BPSC 71st/72nd', 'SSC CGL/CHSL', 'Bihar Daroga', 'BSSC', 'Railway NTPC', 'UPSC Prelims'];
const AVATAR_COLORS = ['#2563eb', '#059669', '#d97706', '#7c3aed', '#dc2626', '#0284c7', '#ea580c'];

function loadChatProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem('bez_chat_profile_v1') || 'null');
    if (saved && saved.id && saved.name) {
      return { ...saved, name: sanitizeDisplayName(saved.name, 'Aspirant') };
    }
  } catch {
    // ignore
  }
  const num = Math.floor(100 + Math.random() * 899);
  const fresh = {
    id: `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: `Aspirant_${num}`,
    exam: 'BPSC 71st/72nd',
    color: AVATAR_COLORS[num % AVATAR_COLORS.length],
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

/**
 * 100% Free Real-Time Multi-Room Live Aspirant Chat with Client-Side Security Shield
 * - XSS/BiDi sanitization, link & phishing blocker, phone/UPI/Aadhaar PII shield
 * - Hindi + English profanity filter, rate limiting + slow-mode cooldown
 * - Incoming peer flood guard + per-user Mute/Block controls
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

  // Security states
  const [blockedUsers, setBlockedUsers] = useState(loadBlockedUsers);
  const [showBlockedPanel, setShowBlockedPanel] = useState(false);
  const [securityNotice, setSecurityNotice] = useState('');
  const [slowModeUntil, setSlowModeUntil] = useState(0);
  const [slowModeLeft, setSlowModeLeft] = useState(0);

  const clientRef = useRef(null);
  const roomRef = useRef(roomId);
  const profileRef = useRef(profile);
  const blockedIdsRef = useRef(new Set(blockedUsers.map((b) => b.id)));
  const messagesEndRef = useRef(null);
  const lastTypingEmitRef = useRef(0);
  const sentHistoryRef = useRef([]); // [{ text, ts }]
  const floodGuardRef = useRef(createPeerFloodGuard({ maxMsgs: 6, windowMs: 6000, muteMs: 30000 }));

  roomRef.current = roomId;
  profileRef.current = profile;
  blockedIdsRef.current = new Set(blockedUsers.map((b) => b.id));

  const prefix = SITE_CONFIG.chat?.topicPrefix || 'bpscexamzone_live_chat_v2';
  const brokerUrl = SITE_CONFIG.chat?.brokers?.[0] || 'wss://broker.emqx.io:8084/mqtt';

  // Slow-mode countdown ticker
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

  // Auto-clear transient security notices
  useEffect(() => {
    if (!securityNotice) return undefined;
    const t = window.setTimeout(() => setSecurityNotice(''), 5500);
    return () => window.clearTimeout(t);
  }, [securityNotice]);

  // Connect once to free Secure WebSocket MQTT broker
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
          name: sanitizeDisplayName(p.name, 'Aspirant'),
          exam: stripUnsafeChars(p.exam).slice(0, 24),
          roomId: roomRef.current,
          leaving,
          ts: Date.now(),
        }),
        { qos: 0 },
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
          const updated = [...existing, cleanMsg].slice(-80);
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
        setOnlinePeers((prev) => {
          const next = { ...prev };
          if (data.leaving) {
            delete next[pid];
          } else {
            next[pid] = {
              id: pid,
              name: sanitizeDisplayName(data.name, 'Aspirant'),
              exam: stripUnsafeChars(data.exam || 'BPSC').slice(0, 24),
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
            name: sanitizeDisplayName(data.name, 'Aspirant'),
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
          roomId,
          leaving: false,
          ts: Date.now(),
        }),
        { qos: 0 },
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

  const totalOnline = useMemo(() => {
    const ids = new Set(Object.keys(onlinePeers));
    ids.add(profile.id);
    return Math.max(1, ids.size);
  }, [onlinePeers, profile.id]);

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
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeMessages.length, isOpen, mode, roomId]);

  const blockSender = (senderId, senderName) => {
    if (!senderId || senderId === profile.id) return;
    setBlockedUsers((prev) => {
      if (prev.some((b) => b.id === senderId)) return prev;
      const next = [...prev, { id: senderId, name: senderName || 'Aspirant', blockedAt: Date.now() }];
      saveBlockedUsers(next);
      return next;
    });
    setSecurityNotice(`Muted & blocked ${senderName || 'user'}. Their messages are hidden.`);
  };

  const unblockSender = (senderId) => {
    setBlockedUsers((prev) => {
      const next = prev.filter((b) => b.id !== senderId);
      saveBlockedUsers(next);
      return next;
    });
  };

  const publishMessage = (customText = null) => {
    const now = Date.now();
    if (slowModeUntil > now) {
      setSecurityNotice(`Slow-mode active — please wait ${Math.ceil((slowModeUntil - now) / 1000)}s before sending.`);
      return;
    }

    // Outgoing rate limiter: min 1.8s gap & max 5 messages per 20s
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
      senderName: sanitizeDisplayName(profile.name, 'Aspirant'),
      senderExam: profile.exam,
      senderColor: profile.color,
      text: validation.text,
      ts: now,
    };

    sentHistoryRef.current = [...recent, { text: validation.text, ts: now }];

    setMessagesByRoom((prev) => {
      const updated = [...(prev[roomId] || []), msg].slice(-80);
      saveCachedMessages(roomId, updated);
      return { ...prev, [roomId]: updated };
    });

    if (clientRef.current?.connected) {
      clientRef.current.publish(`${prefix}/room/${roomId}`, JSON.stringify(msg), { qos: 0 });
    }
    setSecurityNotice('');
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
        { qos: 0 },
      );
    }
  };

  const saveProfileChanges = (e) => {
    e.preventDefault();
    const cleanName = sanitizeDisplayName(nameDraft, profile.name);
    const updated = { ...profile, name: cleanName, exam: examDraft };
    setProfile(updated);
    localStorage.setItem('bez_chat_profile_v1', JSON.stringify(updated));
    setEditingProfile(false);
  };

  if (mode === 'drawer' && !isOpen) return null;

  const chatBody = (
    <div className={`ez-chat-shell ${mode === 'page' ? 'full-page' : 'drawer-mode'}`}>
      {/* Top Chat Header */}
      <div className="ez-chat-header">
        <div className="ez-chat-title">
          <span className="ez-chat-live-badge">
            <span className="ez-pulse-dot" />
            {totalOnline} Online
          </span>
          <div style={{ minWidth: 0 }}>
            <strong>Aspirant Live Study Chat</strong>
            <div className="ez-chat-conn">
              {connStatus === 'connected' ? (
                <>
                  <Wifi size={12} color="#10b981" /> Live · Protected Chat
                </>
              ) : (
                <>
                  <WifiOff size={12} color="#f59e0b" /> Connecting…
                </>
              )}
            </div>
          </div>
        </div>
        <div className="ez-chat-head-actions">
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
            className="ez-btn ez-btn-outline ez-btn-sm"
            onClick={() => {
              setNameDraft(profile.name);
              setExamDraft(profile.exam);
              setEditingProfile((v) => !v);
            }}
            title="Change your chat name & target exam"
          >
            <Edit3 size={12} /> <span className="ez-truncate-name">{profile.name}</span>
          </button>
          {mode === 'drawer' && onClose && (
            <button type="button" className="ez-icon-btn" onClick={onClose} aria-label="Close live chat">
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Inline Nickname & Exam Target Editor */}
      {editingProfile && (
        <form className="ez-chat-profile-bar" onSubmit={saveProfileChanges}>
          <input
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            placeholder="Your display name"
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
          <strong>Muted / Blocked Users:</strong>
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

      {/* Room Switcher */}
      <div className="ez-chat-rooms" role="tablist" aria-label="Study Chat Rooms">
        {CHAT_ROOMS.map((r) => {
          const roomPeerCount = Object.values(onlinePeers).filter((p) => p.roomId === r.id).length + (roomId === r.id ? 1 : 0);
          return (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={roomId === r.id}
              className={`ez-room-pill${roomId === r.id ? ' active' : ''}`}
              onClick={() => setRoomId(r.id)}
            >
              <Hash size={13} />
              <span>{r.name}</span>
              {roomPeerCount > 0 && <span className="ez-room-count">{roomPeerCount}</span>}
            </button>
          );
        })}
      </div>

      {/* Active Room + Security Shield Strip */}
      <div className="ez-chat-room-meta">
        <span>
          <strong>{activeRoom.name}</strong> ({activeRoom.hindi}) — {activeRoom.desc}
        </span>
      </div>

      {/* Security Alert Banner (when spam/link/PII/rate-limit triggers) */}
      {securityNotice && (
        <div className="ez-chat-sec-alert" role="alert">
          <ShieldAlert size={14} />
          <span>{securityNotice}</span>
        </div>
      )}

      {/* Messages Feed */}
      <div className="ez-chat-messages">
        {activeMessages.length === 0 ? (
          <div className="ez-chat-empty">
            <MessageCircle size={32} color="#64748b" />
            <strong>Welcome to {activeRoom.name}!</strong>
            <p>Ask doubts on any BPSC/SSC question or discuss preparation strategy safely with live aspirants.</p>
            <div className="ez-quick-prompts">
              {[
                'नमस्ते दोस्तों! आज कौन सा विषय पढ़ रहे हैं?',
                'BPSC 71st Prelims के लिए Best Strategy क्या है?',
                'Anyone practicing 2026 Current Affairs right now?',
              ].map((prompt) => (
                <button key={prompt} type="button" className="ez-chip-btn" onClick={() => publishMessage(prompt)}>
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          activeMessages.map((m) => {
            const isMine = m.senderId === profile.id;
            const timeStr = new Date(m.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            return (
              <div key={m.id} className={`ez-msg-row${isMine ? ' mine' : ''}`}>
                {!isMine && (
                  <span className="ez-msg-avatar" style={{ background: m.senderColor || '#2563eb' }}>
                    {String(m.senderName || 'A').charAt(0).toUpperCase()}
                  </span>
                )}
                <div className="ez-msg-bubble">
                  <div className="ez-msg-meta">
                    <strong>{isMine ? 'You' : m.senderName}</strong>
                    {m.senderExam && <span className="ez-msg-exam">{m.senderExam}</span>}
                    <span>{timeStr}</span>
                    {!isMine && (
                      <button
                        type="button"
                        className="ez-msg-block-btn"
                        onClick={() => blockSender(m.senderId, m.senderName)}
                        title={`Mute & block ${m.senderName}`}
                        aria-label={`Mute ${m.senderName}`}
                      >
                        <Ban size={11} />
                      </button>
                    )}
                  </div>
                  <div className="ez-msg-text">{m.text}</div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Typing Indicator */}
      {activeTypers.length > 0 && (
        <div className="ez-typing-bar">
          {activeTypers.map((t) => t.name).join(', ')} {activeTypers.length === 1 ? 'is' : 'are'} typing…
        </div>
      )}

      {/* Composer */}
      <form
        className="ez-chat-composer"
        onSubmit={(e) => {
          e.preventDefault();
          publishMessage();
        }}
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder={slowModeLeft > 0 ? `Slow-mode: wait ${slowModeLeft}s…` : `Message #${activeRoom.name}…`}
          maxLength={420}
          disabled={slowModeLeft > 0}
        />
        <button type="submit" className="ez-btn ez-btn-primary" disabled={!inputText.trim() || slowModeLeft > 0}>
          <Send size={15} /> {slowModeLeft > 0 ? `${slowModeLeft}s` : 'Send'}
        </button>
      </form>

      <div className="ez-chat-footnote">
        <ShieldCheck size={13} color="#059669" />
        <span>
          Protected Chat: Links, spam, abuse, phone numbers &amp; UPI IDs are auto-blocked. Never share OTPs or passwords.
        </span>
      </div>
    </div>
  );

  if (mode === 'page') {
    return (
      <div className="ez-chat-page-wrap">
        <div className="ez-chat-online-strip">
          <Users size={16} />
          <span>
            <strong>{totalOnline} Aspirant{totalOnline === 1 ? '' : 's'} Online Now</strong> · Safety Shield &amp; Anti-Spam Active
          </span>
        </div>
        {chatBody}
      </div>
    );
  }

  return (
    <div className="ez-chat-drawer-overlay" onClick={onClose}>
      <div className="ez-chat-drawer-panel" onClick={(e) => e.stopPropagation()}>
        {chatBody}
      </div>
    </div>
  );
}
