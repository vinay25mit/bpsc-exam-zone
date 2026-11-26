import { useEffect, useMemo, useRef, useState } from 'react';
import mqtt from 'mqtt';
import {
  Check,
  Edit3,
  Hash,
  MessageCircle,
  Send,
  ShieldCheck,
  Users,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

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
    if (saved && saved.id && saved.name) return saved;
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

function cleanUserText(str) {
  return String(str || '').replace(/\s+/g, ' ').trim().slice(0, 600);
}

/**
 * 100% Free Real-Time Multi-Room Live Aspirant Chat
 * Powered by Secure WebSocket MQTT (wss://broker.emqx.io:8084/mqtt) — zero backend, zero server cost!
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
  const [connStatus, setConnStatus] = useState('connecting'); // 'connecting' | 'connected' | 'reconnecting'
  const [messagesByRoom, setMessagesByRoom] = useState(() => {
    const init = {};
    for (const r of CHAT_ROOMS) init[r.id] = loadCachedMessages(r.id);
    return init;
  });
  const [onlinePeers, setOnlinePeers] = useState({}); // { [peerId]: { name, exam, roomId, lastSeen } }
  const [typingPeers, setTypingPeers] = useState({}); // { [peerId]: { name, roomId, until } }
  const [inputText, setInputText] = useState('');
  const [lastSentAt, setLastSentAt] = useState(0);

  const clientRef = useRef(null);
  const roomRef = useRef(roomId);
  const profileRef = useRef(profile);
  const messagesEndRef = useRef(null);
  const lastTypingEmitRef = useRef(0);

  roomRef.current = roomId;
  profileRef.current = profile;

  const prefix = SITE_CONFIG.chat?.topicPrefix || 'bpscexamzone_live_chat_v2';
  const brokerUrl = SITE_CONFIG.chat?.brokers?.[0] || 'wss://broker.emqx.io:8084/mqtt';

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
          name: p.name,
          exam: p.exam,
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
      let data;
      try {
        data = JSON.parse(rawPayload.toString());
      } catch {
        return;
      }

      if (topic === `${prefix}/presence`) {
        if (!data?.id) return;
        setOnlinePeers((prev) => {
          const next = { ...prev };
          if (data.leaving) {
            delete next[data.id];
          } else {
            next[data.id] = {
              id: data.id,
              name: String(data.name || 'Aspirant').slice(0, 28),
              exam: String(data.exam || 'BPSC').slice(0, 24),
              roomId: data.roomId || 'general',
              lastSeen: Date.now(),
            };
          }
          return next;
        });
        return;
      }

      if (topic === `${prefix}/typing`) {
        if (!data?.id || data.id === profileRef.current.id) return;
        setTypingPeers((prev) => ({
          ...prev,
          [data.id]: {
            name: String(data.name || 'Aspirant').slice(0, 28),
            roomId: data.roomId || 'general',
            until: Date.now() + 3500,
          },
        }));
        return;
      }

      if (topic.startsWith(`${prefix}/room/`)) {
        const rId = topic.slice(`${prefix}/room/`.length);
        if (!data?.id || !data?.text) return;
        setMessagesByRoom((prev) => {
          const existing = prev[rId] || [];
          if (existing.some((m) => m.id === data.id)) return prev;
          const updated = [...existing, data].slice(-80);
          saveCachedMessages(rId, updated);
          return { ...prev, [rId]: updated };
        });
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

  // Re-broadcast presence when switching rooms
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

  // Pre-fill when user clicks "Ask in Live Chat" from a Mock Test question
  useEffect(() => {
    if (!pendingQuestionShare) return;
    if (pendingQuestionShare.roomId && CHAT_ROOMS.some((r) => r.id === pendingQuestionShare.roomId)) {
      setRoomId(pendingQuestionShare.roomId);
    }
    setInputText(pendingQuestionShare.text || '');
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

  const activeMessages = messagesByRoom[roomId] || [];
  const activeRoom = CHAT_ROOMS.find((r) => r.id === roomId) || CHAT_ROOMS[0];
  const activeTypers = Object.values(typingPeers).filter((t) => t.roomId === roomId && t.until > Date.now());

  useEffect(() => {
    if (isOpen || mode === 'page') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeMessages.length, isOpen, mode, roomId]);

  const publishMessage = (customText = null) => {
    const text = cleanUserText(customText ?? inputText);
    if (!text) return;
    const now = Date.now();
    if (now - lastSentAt < 650) return; // gentle anti-spam cooldown

    const msg = {
      id: `${profile.id}_${now}_${Math.random().toString(36).slice(2, 5)}`,
      senderId: profile.id,
      senderName: profile.name,
      senderExam: profile.exam,
      senderColor: profile.color,
      text,
      ts: now,
    };

    // Optimistic local echo
    setMessagesByRoom((prev) => {
      const updated = [...(prev[roomId] || []), msg].slice(-80);
      saveCachedMessages(roomId, updated);
      return { ...prev, [roomId]: updated };
    });

    if (clientRef.current?.connected) {
      clientRef.current.publish(`${prefix}/room/${roomId}`, JSON.stringify(msg), { qos: 0 });
    }
    setLastSentAt(now);
    if (customText === null) setInputText('');
  };

  const handleInputChange = (val) => {
    setInputText(val);
    const now = Date.now();
    if (clientRef.current?.connected && val.trim() && now - lastTypingEmitRef.current > 2200) {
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
    const cleanName = nameDraft.trim().slice(0, 24) || profile.name;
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
          <div>
            <strong>Aspirant Live Study Chat</strong>
            <div className="ez-chat-conn">
              {connStatus === 'connected' ? (
                <>
                  <Wifi size={12} color="#10b981" /> Connected · Instant Real-Time (100% Free)
                </>
              ) : (
                <>
                  <WifiOff size={12} color="#f59e0b" /> Connecting to live room…
                </>
              )}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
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
            <Edit3 size={13} /> {profile.name}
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

      {/* Active Room Info Strip */}
      <div className="ez-chat-room-meta">
        <span>
          <strong>{activeRoom.name}</strong> ({activeRoom.hindi}) — {activeRoom.desc}
        </span>
      </div>

      {/* Messages Feed */}
      <div className="ez-chat-messages">
        {activeMessages.length === 0 ? (
          <div className="ez-chat-empty">
            <MessageCircle size={32} color="#64748b" />
            <strong>Welcome to {activeRoom.name}!</strong>
            <p>Say hi, ask a doubt on any BPSC/SSC question, or share a study tip with other live aspirants.</p>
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
          placeholder={`Message #${activeRoom.name} (Hindi or English)…`}
          maxLength={600}
        />
        <button type="submit" className="ez-btn ez-btn-primary" disabled={!inputText.trim()}>
          <Send size={15} /> Send
        </button>
      </form>

      <div className="ez-chat-footnote">
        <ShieldCheck size={13} />
        <span>100% Free Real-Time Public Study Chat · No Login Needed · Be respectful &amp; do not share personal numbers.</span>
      </div>
    </div>
  );

  if (mode === 'page') {
    return (
      <div style={{ maxWidth: 1040, margin: '0 auto' }}>
        <div className="ez-chat-online-strip">
          <Users size={16} />
          <span>
            <strong>{totalOnline} Aspirant{totalOnline === 1 ? '' : 's'} Online Now</strong> across 5 live study rooms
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
