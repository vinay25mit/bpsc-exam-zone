import { useEffect, useMemo, useRef, useState } from 'react';
import mqtt from 'mqtt';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Languages,
  Loader2,
  LogIn,
  Play,
  PlusCircle,
  RefreshCw,
  Share2,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserMinus,
  Users,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { buildDeterministicGroupSet, shuffleWithRng, createRng } from '../utils/mcqLoader';
import { getCachedEnglishQuestion, translateQuestionToEnglish } from '../utils/translator';
import {
  generateRandomAspirantName,
  generateRoomCode,
  generateSecureToken,
  sanitizeDisplayName,
  sanitizeRoomCode,
  sha256Hex,
} from '../utils/chatSecurity';

const OPTION_KEYS = ['A', 'B', 'C', 'D'];
const Q_COUNT_OPTIONS = [10, 15, 20, 25, 30];
const DURATION_OPTIONS = [5, 10, 15, 20, 30];
const AVATAR_COLORS = ['#2563eb', '#059669', '#d97706', '#7c3aed', '#dc2626', '#0284c7', '#ea580c'];

function loadPlayerIdentity() {
  try {
    const saved = JSON.parse(localStorage.getItem('bez_chat_profile_v1') || 'null');
    if (saved && saved.id && saved.name) {
      return {
        id: String(saved.id).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48),
        name: sanitizeDisplayName(saved.name, 'Aspirant'),
        color: /^#[0-9a-fA-F]{6}$/.test(saved.color || '') ? saved.color : '#2563eb',
      };
    }
  } catch {
    // ignore
  }
  const fresh = {
    id: `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: generateRandomAspirantName(),
    exam: '71st/72nd BPSC',
    color: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
  };
  try {
    localStorage.setItem('bez_chat_profile_v1', JSON.stringify(fresh));
  } catch {
    // ignore
  }
  return fresh;
}

function formatTimer(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function formatElapsedMs(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return '—';
  const totalSec = ms / 1000;
  const mins = Math.floor(totalSec / 60);
  const secs = (totalSec % 60).toFixed(1).padStart(4, '0');
  return `${String(mins).padStart(2, '0')}:${secs}`;
}

/**
 * Exact ranking logic:
 * 1. Finished players rank above still-solving players.
 * 2. Highest Correct Answers first.
 * 3. Tie-breaker: Fastest completion time (`timeTakenMs` ascending — who gave earlier).
 * 4. Secondary tie-breaker: Earlier submission timestamp (`submittedAt` ascending).
 */
function sortLeaderboard(entries) {
  return [...entries].sort((a, b) => {
    const aFin = a.status === 'finished';
    const bFin = b.status === 'finished';
    if (aFin !== bFin) return aFin ? -1 : 1;
    if (aFin && bFin) {
      if (b.correct !== a.correct) return b.correct - a.correct;
      if (a.timeTakenMs !== b.timeTakenMs) return a.timeTakenMs - b.timeTakenMs;
      if (a.submittedAt !== b.submittedAt) return a.submittedAt - b.submittedAt;
    } else {
      if ((b.answeredCount || 0) !== (a.answeredCount || 0)) return (b.answeredCount || 0) - (a.answeredCount || 0);
    }
    return String(a.name || '').localeCompare(String(b.name || ''));
  });
}

export default function LiveGroupBattle({
  manifest,
  syllabus,
  initialRoomCode = '',
  onBack,
}) {
  const [identity, setIdentity] = useState(loadPlayerIdentity);
  const [playerNameInput, setPlayerNameInput] = useState(() => loadPlayerIdentity().name);
  const [entryTab, setEntryTab] = useState(() => (initialRoomCode ? 'join' : 'create'));
  const [joinCodeInput, setJoinCodeInput] = useState(() => sanitizeRoomCode(initialRoomCode));

  // Host Room Creation Options
  const [topicScope, setTopicScope] = useState('all'); // 'all' | sectionId
  const [specificTestId, setSpecificTestId] = useState(''); // optional specific test id
  const [questionCount, setQuestionCount] = useState(15);
  const [durationMin, setDurationMin] = useState(10);
  const [defaultLang, setDefaultLang] = useState(() => localStorage.getItem('bez_q_lang') || 'hi');
  const [negativeMarking, setNegativeMarking] = useState(true);

  // Active Room & Phase State: 'entry' | 'lobby' | 'countdown' | 'testing' | 'leaderboard'
  const [phase, setPhase] = useState('entry');
  const [roomCode, setRoomCode] = useState('');
  const [isHost, setIsHost] = useState(false);
  const [hostSecret, setHostSecret] = useState('');
  const [roomMeta, setRoomMeta] = useState(null);
  const [connStatus, setConnStatus] = useState('idle'); // 'idle' | 'connecting' | 'connected' | 'reconnecting'
  const [roomError, setRoomError] = useState('');
  const [copiedType, setCopiedType] = useState('');

  // Players & Live Results
  const [playersMap, setPlayersMap] = useState({}); // { [playerId]: { id, name, color, isHost, joinedAt, lastSeen, kicked } }
  const [resultsMap, setResultsMap] = useState({}); // { [playerId]: { id, name, color, roundId, status, answeredCount, correct, wrong, skipped, total, score, accuracy, timeTakenMs, submittedAt } }

  // Synchronized Test State
  const [activeRound, setActiveRound] = useState(null); // { roundId, seed, setIds, questionCount, durationSec, startedAt, negativeMarking, defaultLang, topicLabel }
  const [countdownVal, setCountdownVal] = useState(3);
  const [questions, setQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [remainingSec, setRemainingSec] = useState(0);
  const [questionLang, setQuestionLang] = useState(() => localStorage.getItem('bez_q_lang') || 'hi');
  const [enTranslations, setEnTranslations] = useState({});
  const [translatingIdx, setTranslatingIdx] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [showMobilePalette, setShowMobilePalette] = useState(false);

  const clientRef = useRef(null);
  const phaseRef = useRef(phase);
  const roomMetaRef = useRef(roomMeta);
  const activeRoundRef = useRef(activeRound);
  const identityRef = useRef(identity);
  const isHostRef = useRef(isHost);
  const answersRef = useRef(answers);
  const questionsRef = useRef(questions);
  const submittedRoundRef = useRef('');

  phaseRef.current = phase;
  roomMetaRef.current = roomMeta;
  activeRoundRef.current = activeRound;
  identityRef.current = identity;
  isHostRef.current = isHost;
  answersRef.current = answers;
  questionsRef.current = questions;

  const topicPrefix = SITE_CONFIG.chat?.battleTopicPrefix || 'bpscexamzone_live_group_v1';
  const brokerUrl = SITE_CONFIG.chat?.brokers?.[0] || 'wss://broker.emqx.io:8084/mqtt';

  // Sync URL ?join=CODE if prop changes
  useEffect(() => {
    const clean = sanitizeRoomCode(initialRoomCode);
    if (clean && phase === 'entry') {
      setJoinCodeInput(clean);
      setEntryTab('join');
    }
  }, [initialRoomCode, phase]);

  // Available tests inside selected section (for optional specific test selection)
  const sectionTests = useMemo(() => {
    if (!syllabus || topicScope === 'all') return [];
    const sec = syllabus.sections.find((s) => s.id === topicScope);
    if (!sec) return [];
    return sec.chapters.flatMap((ch) => ch.tests);
  }, [syllabus, topicScope]);

  const computeTopicInfo = () => {
    if (!manifest?.sets?.length) {
      return { setIds: [], label: 'All-Subject BPSC & SSC Live Contest' };
    }
    if (specificTestId) {
      const found = syllabus?.tests?.find((t) => t.id === specificTestId);
      if (found) {
        return { setIds: [found.id], label: found.title };
      }
    }
    if (topicScope !== 'all' && syllabus) {
      const sec = syllabus.sections.find((s) => s.id === topicScope);
      if (sec) {
        const allSecTestIds = sec.chapters.flatMap((ch) => ch.tests.map((t) => t.id));
        const rng = createRng(`${Date.now()}_${Math.random()}`);
        const picked = shuffleWithRng(allSecTestIds, rng).slice(0, 6);
        return { setIds: picked, label: `${sec.name} Live Group Test` };
      }
    }
    const rng = createRng(`${Date.now()}_${Math.random()}`);
    const picked = shuffleWithRng(manifest.sets.map((s) => s.id), rng).slice(0, 8);
    return { setIds: picked, label: 'All-Subject BPSC & SSC Live Contest' };
  };

  const persistName = () => {
    const clean = sanitizeDisplayName(playerNameInput, identity.name);
    const next = { ...identity, name: clean };
    setIdentity(next);
    setPlayerNameInput(clean);
    try {
      const existing = JSON.parse(localStorage.getItem('bez_chat_profile_v1') || '{}');
      localStorage.setItem('bez_chat_profile_v1', JSON.stringify({ ...existing, ...next }));
    } catch {
      // ignore
    }
    return next;
  };

  const leaveRoom = () => {
    if (clientRef.current) {
      try {
        if (clientRef.current.connected && roomCode) {
          clientRef.current.publish(
            `${topicPrefix}/${roomCode}/presence/${identityRef.current.id}`,
            JSON.stringify({ id: identityRef.current.id, leaving: true, ts: Date.now() }),
            { qos: 0, retain: false },
          );
        }
        clientRef.current.end(true);
      } catch {
        // ignore
      }
      clientRef.current = null;
    }
    setPhase('entry');
    setRoomCode('');
    setIsHost(false);
    setHostSecret('');
    setRoomMeta(null);
    setActiveRound(null);
    setPlayersMap({});
    setResultsMap({});
    setQuestions([]);
    setAnswers({});
    setShowReview(false);
    setRoomError('');
    setConnStatus('idle');
    submittedRoundRef.current = '';
  };

  // Cleanup MQTT on unmount
  useEffect(() => () => {
    if (clientRef.current) {
      try { clientRef.current.end(true); } catch { /* ignore */ }
    }
  }, []);

  const connectToRoom = ({ code, hostMode, secret, initialMeta = null, player }) => {
    if (clientRef.current) {
      try { clientRef.current.end(true); } catch { /* ignore */ }
    }
    setRoomError('');
    setConnStatus('connecting');
    setRoomCode(code);
    setIsHost(hostMode);
    setHostSecret(secret || '');
    if (initialMeta) setRoomMeta(initialMeta);
    setPlayersMap({
      [player.id]: {
        id: player.id,
        name: player.name,
        color: player.color,
        isHost: hostMode,
        joinedAt: Date.now(),
        lastSeen: Date.now(),
      },
    });
    setResultsMap({});
    setPhase('lobby');

    const baseTopic = `${topicPrefix}/${code}`;
    const client = mqtt.connect(brokerUrl, {
      clientId: `bez_grp_${player.id}_${Math.random().toString(16).slice(2, 6)}`,
      clean: true,
      connectTimeout: 8000,
      reconnectPeriod: 3500,
      keepalive: 25,
    });
    clientRef.current = client;

    const publishPresence = (leaving = false) => {
      if (!client.connected) return;
      const p = identityRef.current;
      client.publish(
        `${baseTopic}/presence/${p.id}`,
        JSON.stringify({
          id: p.id,
          name: p.name,
          color: p.color,
          isHost: isHostRef.current,
          leaving,
          ts: Date.now(),
        }),
        { qos: 0, retain: !leaving },
      );
    };

    client.on('connect', () => {
      setConnStatus('connected');
      client.subscribe(`${baseTopic}/meta`, { qos: 1 });
      client.subscribe(`${baseTopic}/control`, { qos: 1 });
      client.subscribe(`${baseTopic}/presence/+`, { qos: 0 });
      client.subscribe(`${baseTopic}/result/+`, { qos: 0 });

      if (hostMode && initialMeta) {
        client.publish(`${baseTopic}/meta`, JSON.stringify(initialMeta), { qos: 1, retain: true });
      }
      publishPresence(false);
    });

    client.on('reconnect', () => setConnStatus('reconnecting'));
    client.on('offline', () => setConnStatus('reconnecting'));
    client.on('error', () => setConnStatus('reconnecting'));

    client.on('message', async (topic, rawPayload) => {
      let data;
      try {
        const rawStr = rawPayload.toString();
        if (!rawStr || rawStr.length > 8192) return;
        data = JSON.parse(rawStr);
      } catch {
        return;
      }
      if (!data || typeof data !== 'object') return;

      // 1. Room Metadata
      if (topic === `${baseTopic}/meta`) {
        if (!data.roomCode || !data.hostId || !data.hostHash) return;
        setRoomMeta({
          roomCode: sanitizeRoomCode(data.roomCode),
          hostId: String(data.hostId).slice(0, 64),
          hostName: sanitizeDisplayName(data.hostName, 'Host'),
          hostHash: String(data.hostHash).slice(0, 128),
          topicLabel: String(data.topicLabel || 'Live Group Test').slice(0, 100),
          questionCount: Math.max(5, Math.min(50, Number(data.questionCount) || 15)),
          durationSec: Math.max(60, Math.min(3600, Number(data.durationSec) || 600)),
          negativeMarking: Boolean(data.negativeMarking),
          defaultLang: data.defaultLang === 'en' ? 'en' : 'hi',
          createdAt: Number(data.createdAt) || Date.now(),
        });
        return;
      }

      // 2. Presence updates
      if (topic.startsWith(`${baseTopic}/presence/`)) {
        const pid = String(data.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
        if (!pid) return;
        setPlayersMap((prev) => {
          const next = { ...prev };
          if (data.leaving) {
            delete next[pid];
          } else {
            next[pid] = {
              id: pid,
              name: sanitizeDisplayName(data.name, 'Aspirant'),
              color: /^#[0-9a-fA-F]{6}$/.test(data.color || '') ? data.color : '#2563eb',
              isHost: Boolean(data.isHost || pid === roomMetaRef.current?.hostId),
              joinedAt: prev[pid]?.joinedAt || Date.now(),
              lastSeen: Date.now(),
            };
          }
          return next;
        });
        return;
      }

      // 3. Verified Host Control Commands (Start Round / Kick Player / Return to Lobby)
      if (topic === `${baseTopic}/control`) {
        const meta = roomMetaRef.current;
        if (!meta?.hostHash || !data.hostSecret) return;
        const computedHash = await sha256Hex(String(data.hostSecret));
        if (computedHash !== meta.hostHash) {
          // Reject spoofed/unauthorized control packet!
          return;
        }

        if (data.action === 'kick' && data.targetId === identityRef.current.id) {
          leaveRoom();
          setRoomError('You were removed from the room by the Host.');
          return;
        }

        if (data.action === 'lobby') {
          setActiveRound(null);
          setResultsMap({});
          setAnswers({});
          setShowReview(false);
          submittedRoundRef.current = '';
          setPhase('lobby');
          return;
        }

        if (data.action === 'start' && data.roundId && data.seed) {
          // Ignore already-active round duplicate
          if (activeRoundRef.current?.roundId === data.roundId) return;
          const round = {
            roundId: String(data.roundId).slice(0, 48),
            seed: String(data.seed).slice(0, 64),
            setIds: Array.isArray(data.setIds) ? data.setIds.slice(0, 12) : [],
            questionCount: Math.max(5, Math.min(50, Number(data.questionCount) || 15)),
            durationSec: Math.max(60, Math.min(3600, Number(data.durationSec) || 600)),
            startedAt: Number(data.startedAt) || Date.now(),
            negativeMarking: Boolean(data.negativeMarking),
            defaultLang: data.defaultLang === 'en' ? 'en' : 'hi',
            topicLabel: String(data.topicLabel || meta.topicLabel || 'Live Group Test').slice(0, 100),
          };
          startSynchronizedRound(round);
        }
        return;
      }

      // 4. Live Player Progress & Final Leaderboard Submissions
      if (topic.startsWith(`${baseTopic}/result/`)) {
        const pid = String(data.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
        const curRound = activeRoundRef.current;
        if (!pid || !data.roundId) return;
        if (curRound && data.roundId !== curRound.roundId) return;

        const maxQ = curRound?.questionCount || Math.max(5, Math.min(50, Number(data.total) || 15));
        const safeCorrect = Math.max(0, Math.min(maxQ, Math.floor(Number(data.correct) || 0)));
        const safeWrong = Math.max(0, Math.min(maxQ - safeCorrect, Math.floor(Number(data.wrong) || 0)));
        const safeSkipped = Math.max(0, maxQ - safeCorrect - safeWrong);
        const safeAnswered = Math.max(0, Math.min(maxQ, Math.floor(Number(data.answeredCount) || (safeCorrect + safeWrong))));
        const safeTimeMs = Math.max(1000, Math.min(3600_000, Math.floor(Number(data.timeTakenMs) || 1000)));
        const safeStatus = data.status === 'finished' ? 'finished' : 'solving';
        const safeAccuracy = safeAnswered > 0 ? Math.round((safeCorrect / safeAnswered) * 100) : 0;
        const safeScore = Number(
          (safeCorrect - (curRound?.negativeMarking ? safeWrong * (1 / 3) : 0)).toFixed(2),
        );

        setResultsMap((prev) => ({
          ...prev,
          [pid]: {
            id: pid,
            name: sanitizeDisplayName(data.name, 'Aspirant'),
            color: /^#[0-9a-fA-F]{6}$/.test(data.color || '') ? data.color : '#2563eb',
            roundId: data.roundId,
            status: safeStatus,
            answeredCount: safeAnswered,
            correct: safeCorrect,
            wrong: safeWrong,
            skipped: safeSkipped,
            total: maxQ,
            score: safeScore,
            accuracy: safeAccuracy,
            timeTakenMs: safeTimeMs,
            submittedAt: Number(data.submittedAt) || Date.now(),
          },
        }));
      }
    });

    const hb = window.setInterval(() => {
      publishPresence(false);
    }, 15_000);

    client.on('close', () => window.clearInterval(hb));
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    const player = persistName();
    const code = generateRoomCode(6);
    const secret = generateSecureToken(24);
    const hostHash = await sha256Hex(secret);
    const topicInfo = computeTopicInfo();

    const meta = {
      roomCode: code,
      hostId: player.id,
      hostName: player.name,
      hostHash,
      topicLabel: topicInfo.label,
      setIds: topicInfo.setIds,
      questionCount,
      durationSec: durationMin * 60,
      negativeMarking,
      defaultLang,
      createdAt: Date.now(),
    };

    connectToRoom({ code, hostMode: true, secret, initialMeta: meta, player });
  };

  const handleJoinRoom = (e) => {
    e.preventDefault();
    const cleanCode = sanitizeRoomCode(joinCodeInput);
    if (cleanCode.length < 4) {
      setRoomError('Please enter a valid 6-character Room Code.');
      return;
    }
    const player = persistName();
    connectToRoom({ code: cleanCode, hostMode: false, secret: '', initialMeta: null, player });
  };

  const startSynchronizedRound = async (round) => {
    setActiveRound(round);
    setResultsMap({});
    setAnswers({});
    setCurrentIdx(0);
    setShowReview(false);
    setShowMobilePalette(false);
    submittedRoundRef.current = '';
    setQuestionLang(round.defaultLang || 'hi');
    setLoadingQuestions(true);

    try {
      const ds = await buildDeterministicGroupSet(manifest, {
        setIds: round.setIds,
        seed: round.seed,
        count: round.questionCount,
        title: round.topicLabel,
      });
      setQuestions(ds.questions);
    } catch (err) {
      setRoomError(err.message || 'Could not load questions for this live test.');
      setPhase('lobby');
      setLoadingQuestions(false);
      return;
    }
    setLoadingQuestions(false);

    const elapsedAlready = Math.floor((Date.now() - round.startedAt) / 1000);
    if (elapsedAlready >= round.durationSec) {
      setRemainingSec(0);
      setPhase('leaderboard');
      return;
    }

    if (elapsedAlready < 3) {
      setCountdownVal(Math.max(1, 3 - elapsedAlready));
      setPhase('countdown');
    } else {
      setRemainingSec(Math.max(1, round.durationSec - elapsedAlready));
      setPhase('testing');
    }

    // Broadcast initial solving state
    publishPlayerState(round, 'solving', {});
  };

  // Host triggers live test start for everyone
  const handleHostStartTest = () => {
    if (!isHost || !clientRef.current?.connected || !roomCode || !hostSecret) return;
    const topicInfo = roomMeta?.setIds?.length
      ? { setIds: roomMeta.setIds, label: roomMeta.topicLabel }
      : computeTopicInfo();
    const roundId = `r_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    const seed = `${roomCode}_${roundId}`;
    const payload = {
      action: 'start',
      roundId,
      seed,
      setIds: topicInfo.setIds,
      topicLabel: topicInfo.label,
      questionCount: roomMeta?.questionCount || questionCount,
      durationSec: roomMeta?.durationSec || durationMin * 60,
      startedAt: Date.now() + 3000, // 3s synchronized countdown
      negativeMarking: roomMeta?.negativeMarking ?? negativeMarking,
      defaultLang: roomMeta?.defaultLang || defaultLang,
      hostSecret,
    };
    clientRef.current.publish(`${topicPrefix}/${roomCode}/control`, JSON.stringify(payload), { qos: 1, retain: true });
  };

  const handleHostKick = (targetId) => {
    if (!isHost || !clientRef.current?.connected || !roomCode || !hostSecret || targetId === identity.id) return;
    clientRef.current.publish(
      `${topicPrefix}/${roomCode}/control`,
      JSON.stringify({ action: 'kick', targetId, hostSecret, ts: Date.now() }),
      { qos: 1, retain: false },
    );
    setPlayersMap((prev) => {
      const next = { ...prev };
      delete next[targetId];
      return next;
    });
  };

  const handleHostBackToLobby = () => {
    if (!isHost || !clientRef.current?.connected || !roomCode || !hostSecret) return;
    clientRef.current.publish(
      `${topicPrefix}/${roomCode}/control`,
      JSON.stringify({ action: 'lobby', hostSecret, ts: Date.now() }),
      { qos: 1, retain: true },
    );
  };

  // 3-2-1 Synchronized Countdown Effect
  useEffect(() => {
    if (phase !== 'countdown' || !activeRound) return undefined;
    const id = window.setInterval(() => {
      const msLeft = activeRound.startedAt - Date.now();
      if (msLeft <= 0) {
        window.clearInterval(id);
        setRemainingSec(activeRound.durationSec);
        setPhase('testing');
      } else {
        setCountdownVal(Math.ceil(msLeft / 1000));
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [phase, activeRound]);

  // Synchronized Test Countdown Timer Effect
  useEffect(() => {
    if (phase !== 'testing' || !activeRound) return undefined;
    const id = window.setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - activeRound.startedAt) / 1000);
      const rem = Math.max(0, activeRound.durationSec - elapsedSec);
      setRemainingSec(rem);
      if (rem <= 0) {
        window.clearInterval(id);
        submitLiveTest();
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [phase, activeRound]);

  // Auto-translate active question + prefetch next 2 if English is active
  useEffect(() => {
    if (questionLang !== 'en' || !questions.length || (phase !== 'testing' && phase !== 'leaderboard')) return undefined;
    let active = true;
    const ensureTr = async (idx, isCurrent = false) => {
      const q = questions[idx];
      if (!q) return;
      const uid = q._uid || `g-${idx}`;
      if (enTranslations[uid]) return;
      const cached = getCachedEnglishQuestion(q);
      if (cached) {
        if (active) setEnTranslations((prev) => ({ ...prev, [uid]: cached }));
        return;
      }
      if (isCurrent && active) setTranslatingIdx(true);
      try {
        const res = await translateQuestionToEnglish(q);
        if (active && res) setEnTranslations((prev) => ({ ...prev, [uid]: res }));
      } finally {
        if (isCurrent && active) setTranslatingIdx(false);
      }
    };
    (async () => {
      if (phase === 'testing') {
        await ensureTr(currentIdx, true);
        ensureTr(currentIdx + 1, false);
        ensureTr(currentIdx + 2, false);
      } else if (phase === 'leaderboard' && showReview) {
        for (let i = 0; i < Math.min(questions.length, 30); i += 1) {
          if (!active) break;
          await ensureTr(i, false);
        }
      }
    })();
    return () => { active = false; };
  }, [questionLang, phase, currentIdx, questions, showReview]);

  const getDisplayQuestion = (q, idx) => {
    if (!q) return null;
    if (questionLang !== 'en') {
      return { question: q.question, options: q.options || {}, explanation: q.hindiExplanation || '', isEnglishReady: false };
    }
    const uid = q._uid || `g-${idx}`;
    const tr = enTranslations[uid] || getCachedEnglishQuestion(q);
    if (tr) {
      return { question: tr.question, options: tr.options || q.options || {}, explanation: tr.explanation || q.hindiExplanation || '', isEnglishReady: true };
    }
    return { question: q.question, options: q.options || {}, explanation: q.hindiExplanation || '', isEnglishReady: false };
  };

  const publishPlayerState = (round, status, ansMap) => {
    const qs = questionsRef.current;
    const p = identityRef.current;
    const total = round?.questionCount || qs.length || 15;
    let correct = 0;
    let wrong = 0;
    let answeredCount = 0;

    for (let i = 0; i < qs.length; i += 1) {
      const a = ansMap[i];
      if (a) {
        answeredCount += 1;
        if (a === qs[i].correctAnswer) correct += 1;
        else wrong += 1;
      }
    }

    const skipped = Math.max(0, total - answeredCount);
    const timeTakenMs = Math.max(1000, Date.now() - (round?.startedAt || Date.now()));
    const submittedAt = Date.now();
    const score = Number((correct - (round?.negativeMarking ? wrong * (1 / 3) : 0)).toFixed(2));
    const accuracy = answeredCount > 0 ? Math.round((correct / answeredCount) * 100) : 0;

    const payload = {
      id: p.id,
      name: p.name,
      color: p.color,
      roundId: round.roundId,
      status,
      answeredCount,
      correct: status === 'finished' ? correct : 0,
      wrong: status === 'finished' ? wrong : 0,
      skipped: status === 'finished' ? skipped : total - answeredCount,
      total,
      score: status === 'finished' ? score : 0,
      accuracy: status === 'finished' ? accuracy : 0,
      timeTakenMs,
      submittedAt,
    };

    setResultsMap((prev) => ({ ...prev, [p.id]: payload }));
    if (clientRef.current?.connected && roomCode) {
      clientRef.current.publish(
        `${topicPrefix}/${roomCode}/result/${p.id}`,
        JSON.stringify(payload),
        { qos: 1, retain: true },
      );
    }
  };

  const handleSelectOption = (optKey) => {
    const nextAnswers = { ...answers, [currentIdx]: optKey };
    setAnswers(nextAnswers);
    if (activeRoundRef.current) {
      publishPlayerState(activeRoundRef.current, 'solving', nextAnswers);
    }
  };

  const submitLiveTest = () => {
    const round = activeRoundRef.current;
    if (!round || submittedRoundRef.current === round.roundId) return;
    submittedRoundRef.current = round.roundId;
    publishPlayerState(round, 'finished', answersRef.current);
    setPhase('leaderboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const inviteUrl = roomCode
    ? `${window.location.origin}${window.location.pathname}?join=${roomCode}`
    : '';

  const copyToClipboard = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      window.setTimeout(() => setCopiedType(''), 2200);
    } catch {
      // ignore
    }
  };

  const playersList = useMemo(() => {
    return Object.values(playersMap).sort((a, b) => (b.isHost ? 1 : 0) - (a.isHost ? 1 : 0) || a.joinedAt - b.joinedAt);
  }, [playersMap]);

  const leaderboard = useMemo(() => {
    const merged = { ...resultsMap };
    // Include joined lobby players who haven't emitted a progress update yet
    for (const pl of playersList) {
      if (!merged[pl.id]) {
        merged[pl.id] = {
          id: pl.id,
          name: pl.name,
          color: pl.color,
          status: 'solving',
          answeredCount: 0,
          correct: 0,
          wrong: 0,
          skipped: activeRound?.questionCount || 0,
          total: activeRound?.questionCount || 0,
          score: 0,
          accuracy: 0,
          timeTakenMs: 0,
          submittedAt: Date.now(),
        };
      }
    }
    return sortLeaderboard(Object.values(merged));
  }, [resultsMap, playersList, activeRound]);

  const myRankIdx = leaderboard.findIndex((r) => r.id === identity.id);
  const myResult = myRankIdx >= 0 ? leaderboard[myRankIdx] : null;
  const finishedCount = leaderboard.filter((r) => r.status === 'finished').length;

  /* ============================================================================
   * 1. ENTRY SCREEN: CREATE OR JOIN A LIVE GROUP TEST ROOM
   * ============================================================================ */
  if (phase === 'entry') {
    return (
      <div className="ez-live-wrap">
        <div className="ez-setup-nav">
          <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={onBack}>
            <ArrowLeft size={14} /> Back to Test Series
          </button>
          <span className="ez-live-free-pill">
            <Sparkles size={13} /> 100% Free Real-Time Group Quiz
          </span>
        </div>

        <div className="ez-card ez-live-hero-card">
          <div className="ez-live-hero-head">
            <div>
              <span className="ez-hero-pill" style={{ marginBottom: 8 }}>
                <Trophy size={13} /> Live Multiplayer Exam Battle · Instant Leaderboard
              </span>
              <h1>Live Group Mock Test</h1>
              <p className="ez-muted-copy">
                Create a private group, share the 6-character code with friends or your study group, start the test together, and compete on a real-time leaderboard ranked by <strong>Most Correct Answers</strong> (tie-breaker: <strong>Fastest Time</strong>).
              </p>
            </div>
          </div>

          {roomError && <div className="ez-info-banner error">{roomError}</div>}

          <div className="ez-live-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={entryTab === 'create'}
              className={`ez-live-tab${entryTab === 'create' ? ' active' : ''}`}
              onClick={() => { setEntryTab('create'); setRoomError(''); }}
            >
              <PlusCircle size={16} /> Create Group Room (Host)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={entryTab === 'join'}
              className={`ez-live-tab${entryTab === 'join' ? ' active' : ''}`}
              onClick={() => { setEntryTab('join'); setRoomError(''); }}
            >
              <LogIn size={16} /> Join with Room Code
            </button>
          </div>

          {entryTab === 'create' ? (
            <form className="ez-live-form" onSubmit={handleCreateRoom}>
              <div className="ez-form-grid">
                <div className="ez-field">
                  <label htmlFor="host-name">Your Display Name (Host)</label>
                  <input
                    id="host-name"
                    type="text"
                    value={playerNameInput}
                    onChange={(e) => setPlayerNameInput(e.target.value)}
                    placeholder="e.g. Rahul BPSC"
                    maxLength={24}
                    required
                  />
                </div>

                <div className="ez-field">
                  <label htmlFor="topic-scope">Select Exam Subject / Mix</label>
                  <select
                    id="topic-scope"
                    value={topicScope}
                    onChange={(e) => { setTopicScope(e.target.value); setSpecificTestId(''); }}
                  >
                    <option value="all">All-Subject BPSC &amp; SSC Contest (Mixed)</option>
                    {(syllabus?.sections || []).map((sec) => (
                      <option key={sec.id} value={sec.id}>
                        {sec.name} ({sec.hindiName}) — {sec.totalQuestions} Qs
                      </option>
                    ))}
                  </select>
                </div>

                {sectionTests.length > 0 && (
                  <div className="ez-field ez-field-full">
                    <label htmlFor="specific-test">Specific Chapter Test (Optional)</label>
                    <select
                      id="specific-test"
                      value={specificTestId}
                      onChange={(e) => setSpecificTestId(e.target.value)}
                    >
                      <option value="">Mixed Random Questions from Entire Section</option>
                      {sectionTests.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.chapterName} — {t.title} ({t.questionCount} Qs)
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="ez-field">
                  <label>Number of Questions</label>
                  <div className="ez-slice-bar">
                    {Q_COUNT_OPTIONS.map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={`ez-chip-btn${questionCount === n ? ' active' : ''}`}
                        onClick={() => setQuestionCount(n)}
                      >
                        {n} Qs
                      </button>
                    ))}
                  </div>
                </div>

                <div className="ez-field">
                  <label>Test Duration</label>
                  <div className="ez-slice-bar">
                    {DURATION_OPTIONS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        className={`ez-chip-btn${durationMin === m ? ' active' : ''}`}
                        onClick={() => setDurationMin(m)}
                      >
                        {m} Min
                      </button>
                    ))}
                  </div>
                </div>

                <div className="ez-field">
                  <label>Default Question Language</label>
                  <div className="ez-slice-bar">
                    <button
                      type="button"
                      className={`ez-chip-btn${defaultLang === 'hi' ? ' active' : ''}`}
                      onClick={() => setDefaultLang('hi')}
                    >
                      हिन्दी (Hindi)
                    </button>
                    <button
                      type="button"
                      className={`ez-chip-btn${defaultLang === 'en' ? ' active' : ''}`}
                      onClick={() => setDefaultLang('en')}
                    >
                      English
                    </button>
                  </div>
                </div>

                <div className="ez-field">
                  <label>Marking Scheme</label>
                  <label className="ez-checkbox" style={{ paddingTop: 6 }}>
                    <input
                      type="checkbox"
                      checked={negativeMarking}
                      onChange={(e) => setNegativeMarking(e.target.checked)}
                    />
                    <span>BPSC Negative Marking (−0.33 per wrong answer)</span>
                  </label>
                </div>
              </div>

              <div className="ez-setup-footer">
                <button type="submit" className="ez-btn ez-btn-primary ez-btn-lg">
                  <PlusCircle size={18} /> Create Live Room &amp; Generate Code
                </button>
              </div>
            </form>
          ) : (
            <form className="ez-live-form" onSubmit={handleJoinRoom}>
              <div className="ez-form-grid">
                <div className="ez-field">
                  <label htmlFor="join-name">Your Display Name</label>
                  <input
                    id="join-name"
                    type="text"
                    value={playerNameInput}
                    onChange={(e) => setPlayerNameInput(e.target.value)}
                    placeholder="e.g. Priya SSC"
                    maxLength={24}
                    required
                  />
                </div>
                <div className="ez-field">
                  <label htmlFor="room-code-input">6-Character Room Code</label>
                  <input
                    id="room-code-input"
                    type="text"
                    className="ez-code-input"
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(sanitizeRoomCode(e.target.value))}
                    placeholder="e.g. K7M4P9"
                    maxLength={8}
                    required
                  />
                </div>
              </div>

              <div className="ez-setup-footer">
                <button type="submit" className="ez-btn ez-btn-emerald ez-btn-lg" disabled={joinCodeInput.length < 4}>
                  <LogIn size={18} /> Join Live Group Room
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  /* ============================================================================
   * 2. LIVE WAITING LOBBY
   * ============================================================================ */
  if (phase === 'lobby') {
    const waText = encodeURIComponent(
      `Join my Live BPSC/SSC Group Mock Test!\nRoom Code: ${roomCode}\nDirect Join Link: ${inviteUrl}`,
    );

    return (
      <div className="ez-live-wrap">
        <div className="ez-setup-nav">
          <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={leaveRoom}>
            <ArrowLeft size={14} /> Leave Room
          </button>
          <span className="ez-live-conn-pill">
            {connStatus === 'connected' ? (
              <><Wifi size={13} color="#059669" /> Connected Live</>
            ) : (
              <><WifiOff size={13} color="#d97706" /> Connecting…</>
            )}
          </span>
        </div>

        {/* Shareable Room Code Banner */}
        <div className="ez-card ez-room-code-banner">
          <div className="ez-room-code-left">
            <span className="ez-kicker" style={{ color: '#2563eb' }}>Share This Code With Friends</span>
            <div className="ez-big-room-code">{roomCode}</div>
            <p className="ez-muted-copy">
              {roomMeta?.topicLabel || 'Syncing room settings…'} · {roomMeta?.questionCount || questionCount} MCQs · {Math.round((roomMeta?.durationSec || durationMin * 60) / 60)} Mins · {roomMeta?.negativeMarking ? '−0.33 Neg' : 'No Neg'}
            </p>
          </div>
          <div className="ez-room-share-actions">
            <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => copyToClipboard(roomCode, 'code')}>
              {copiedType === 'code' ? <Check size={14} color="#059669" /> : <Copy size={14} />}
              {copiedType === 'code' ? 'Code Copied!' : 'Copy Code'}
            </button>
            <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => copyToClipboard(inviteUrl, 'link')}>
              {copiedType === 'link' ? <Check size={14} color="#059669" /> : <Share2 size={14} />}
              {copiedType === 'link' ? 'Link Copied!' : 'Copy Invite Link'}
            </button>
            <a
              href={`https://wa.me/?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ez-btn ez-btn-emerald ez-btn-sm"
            >
              WhatsApp Share
            </a>
          </div>
        </div>

        {/* Participants Roster */}
        <div className="ez-card ez-lobby-roster-card">
          <div className="ez-lobby-head">
            <div>
              <h2><Users size={18} /> Live Participants ({playersList.length})</h2>
              <p className="ez-muted-copy">
                {isHost
                  ? 'Wait for your friends to join, then click Start Live Test — everyone starts simultaneously!'
                  : `Waiting for Host (${roomMeta?.hostName || 'Room Owner'}) to start the live test…`}
              </p>
            </div>
            <span className="ez-chip">
              <ShieldCheck size={13} color="#059669" /> Verified Host Control
            </span>
          </div>

          <div className="ez-players-grid">
            {playersList.map((pl) => (
              <div key={pl.id} className={`ez-player-chip${pl.id === identity.id ? ' mine' : ''}`}>
                <span className="ez-msg-avatar" style={{ background: pl.color }}>
                  {String(pl.name || 'A').charAt(0).toUpperCase()}
                </span>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="ez-player-name-row">
                    <strong>{pl.name} {pl.id === identity.id ? '(You)' : ''}</strong>
                    {pl.isHost && (
                      <span className="ez-host-badge">
                        <Crown size={11} /> Host
                      </span>
                    )}
                  </div>
                  <span className="ez-ready-text"><span className="ez-pulse-dot" /> Ready in lobby</span>
                </div>
                {isHost && pl.id !== identity.id && (
                  <button
                    type="button"
                    className="ez-icon-btn"
                    onClick={() => handleHostKick(pl.id)}
                    title={`Remove ${pl.name}`}
                    aria-label={`Remove ${pl.name}`}
                  >
                    <UserMinus size={14} color="#dc2626" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="ez-lobby-footer">
            {isHost ? (
              <button
                type="button"
                className="ez-btn ez-btn-primary ez-btn-lg"
                onClick={handleHostStartTest}
                disabled={connStatus !== 'connected' || loadingQuestions}
              >
                <Play size={18} />
                Start Live Test for Everyone ({playersList.length} {playersList.length === 1 ? 'Player' : 'Players'})
              </button>
            ) : (
              <div className="ez-waiting-pill">
                <Loader2 size={16} className="ez-spin" />
                <span>Waiting for Host to press Start… stay on this screen!</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ============================================================================
   * 3. 3-2-1 SYNCHRONIZED COUNTDOWN OVERLAY
   * ============================================================================ */
  if (phase === 'countdown') {
    return (
      <div className="ez-card ez-countdown-screen">
        <span className="ez-hero-pill">Room {roomCode} · Live Test Starting!</span>
        <div className="ez-countdown-num">{countdownVal}</div>
        <h2>Get Ready!</h2>
        <p className="ez-muted-copy">
          {activeRound?.topicLabel} · {activeRound?.questionCount} Questions · Same questions &amp; timer for all {playersList.length} participants.
        </p>
      </div>
    );
  }

  /* ============================================================================
   * 4. ACTIVE SYNCHRONIZED LIVE GROUP TEST SCREEN
   * ============================================================================ */
  if (phase === 'testing') {
    const q = questions[currentIdx];
    const displayQ = getDisplayQuestion(q, currentIdx);
    const answeredCount = Object.keys(answers).length;
    const isUrgent = remainingSec <= 60;

    return (
      <div className="ez-cbt-shell">
        <div className="ez-cbt-topbar">
          <div className="ez-cbt-top-left">
            <span className="ez-q-badge">ROOM {roomCode}</span>
            <div className="ez-cbt-exam-title">
              <strong>{activeRound?.topicLabel}</strong>
              <span>{finishedCount}/{leaderboard.length} Finished · Rank by Correct &amp; Fastest Time</span>
            </div>
          </div>

          <div className="ez-cbt-top-right">
            <div className="ez-font-ctrl" role="group" aria-label="Question language">
              <Languages size={13} />
              <button type="button" className={questionLang === 'hi' ? 'active' : ''} onClick={() => setQuestionLang('hi')}>हिन्दी</button>
              <button type="button" className={questionLang === 'en' ? 'active' : ''} onClick={() => setQuestionLang('en')}>EN</button>
            </div>

            <div className={`ez-cbt-timer${isUrgent ? ' urgent' : ''}`}>
              <Clock size={15} />
              <span>{formatTimer(remainingSec)}</span>
            </div>

            <button type="button" className="ez-btn ez-btn-emerald ez-btn-sm" onClick={submitLiveTest}>
              Submit ({answeredCount}/{questions.length})
            </button>
          </div>
        </div>

        {/* Mobile Quick Palette Toggle */}
        <div className="ez-mobile-pal-bar">
          <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={() => setShowMobilePalette((v) => !v)}>
            Questions: {currentIdx + 1}/{questions.length} ({answeredCount} Answered) {showMobilePalette ? '▲' : '▼'}
          </button>
          <span className="ez-mono-tag">Live: {finishedCount}/{leaderboard.length} Done</span>
        </div>

        <div className="ez-cbt-grid">
          {displayQ && (
            <div className="ez-card ez-cbt-question-panel font-md">
              <div className="ez-q-header">
                <span className="ez-q-badge">Question {currentIdx + 1} of {questions.length}</span>
                <span className="ez-marking-pill">
                  <span className="pos">+1.0</span>
                  {activeRound?.negativeMarking && <span className="neg">−0.33</span>}
                </span>
              </div>

              <div className="ez-q-stem">
                {translatingIdx && questionLang === 'en' && !displayQ.isEnglishReady && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--primary)', marginBottom: 6 }}>
                    <Loader2 size={13} className="ez-spin" /> Translating to English…
                  </div>
                )}
                <div>{displayQ.question}</div>
              </div>

              <div className="ez-options-list">
                {OPTION_KEYS.map((key) => {
                  const text = displayQ.options?.[key];
                  if (!text) return null;
                  const isSelected = answers[currentIdx] === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`ez-option-card${isSelected ? ' selected' : ''}`}
                      onClick={() => handleSelectOption(key)}
                    >
                      <span className="ez-opt-key">{key}</span>
                      <span className="ez-opt-text">{text}</span>
                    </button>
                  );
                })}
              </div>

              <div className="ez-cbt-footer">
                <button
                  type="button"
                  className="ez-btn ez-btn-outline"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                >
                  <ArrowLeft size={15} /> Previous
                </button>
                {currentIdx < questions.length - 1 ? (
                  <button
                    type="button"
                    className="ez-btn ez-btn-primary"
                    onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  >
                    Save &amp; Next <ArrowRight size={15} />
                  </button>
                ) : (
                  <button type="button" className="ez-btn ez-btn-emerald" onClick={submitLiveTest}>
                    <CheckCircle2 size={15} /> Finish &amp; View Leaderboard
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Question Palette + Live Group Progress Sidebar */}
          <aside className={`ez-card ez-cbt-palette${showMobilePalette ? ' mobile-open' : ' mobile-collapsible'}`}>
            <div className="ez-palette-head">
              <strong>Question Palette</strong>
              <span className="ez-mono-tag">{answeredCount}/{questions.length}</span>
            </div>
            <div className="ez-palette-grid">
              {questions.map((_, idx) => {
                const isAns = Boolean(answers[idx]);
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`ez-pal-btn${isAns ? ' answered' : ''}${idx === currentIdx ? ' current' : ''}`}
                    onClick={() => { setCurrentIdx(idx); setShowMobilePalette(false); }}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="ez-palette-foot">
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                <strong>Live Group Status:</strong> {finishedCount} of {leaderboard.length} players finished.
              </div>
              <button type="button" className="ez-btn ez-btn-emerald" onClick={submitLiveTest}>
                Submit &amp; See Rank
              </button>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  /* ============================================================================
   * 5. REAL-TIME LIVE LEADERBOARD & RANKING (CORRECT FIRST -> FASTEST TIME TIE-BREAKER)
   * ============================================================================ */
  const top3 = leaderboard.slice(0, 3);

  return (
    <div className="ez-live-wrap">
      <div className="ez-setup-nav">
        <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={leaveRoom}>
          <ArrowLeft size={14} /> Exit Room
        </button>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {isHost && (
            <>
              <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={handleHostBackToLobby}>
                Back to Lobby
              </button>
              <button type="button" className="ez-btn ez-btn-primary ez-btn-sm" onClick={handleHostStartTest}>
                <RefreshCw size={14} /> Start Next Round
              </button>
            </>
          )}
        </div>
      </div>

      {/* Personal Rank Hero */}
      <div className="ez-card ez-lb-hero">
        <div className="ez-lb-hero-main">
          <span className="ez-hero-pill" style={{ marginBottom: 8 }}>
            <Trophy size={13} /> Live Group Leaderboard · Room {roomCode}
          </span>
          <h1>
            {myRankIdx >= 0
              ? `You Ranked #${myRankIdx + 1} out of ${leaderboard.length} Players!`
              : 'Live Group Test Results'}
          </h1>
          <p className="ez-muted-copy">
            Ranking updates live as friends finish · Ordered by <strong>Most Correct Answers</strong>, then <strong>Fastest Time Taken</strong>.
          </p>
        </div>
        {myResult && (
          <div className="ez-lb-my-kpis">
            <div className="ez-kpi-box">
              <span>Your Rank</span>
              <strong>#{myRankIdx + 1}</strong>
            </div>
            <div className="ez-kpi-box">
              <span>Correct</span>
              <strong style={{ color: '#059669' }}>{myResult.correct}/{myResult.total}</strong>
            </div>
            <div className="ez-kpi-box">
              <span>Time Taken</span>
              <strong>{formatElapsedMs(myResult.timeTakenMs)}</strong>
            </div>
            <div className="ez-kpi-box">
              <span>Accuracy</span>
              <strong>{myResult.accuracy}%</strong>
            </div>
          </div>
        )}
      </div>

      {/* Top 3 Winner Podium */}
      {top3.length > 0 && (
        <div className="ez-podium-grid">
          {top3.map((entry, idx) => {
            const medals = ['🥇 1st Place', '🥈 2nd Place', '🥉 3rd Place'];
            const cls = idx === 0 ? 'gold' : idx === 1 ? 'silver' : 'bronze';
            return (
              <div key={entry.id} className={`ez-card ez-podium-card ${cls}`}>
                <span className="ez-podium-medal">{medals[idx]}</span>
                <span className="ez-msg-avatar" style={{ background: entry.color, width: 42, height: 42, fontSize: '1rem' }}>
                  {String(entry.name || 'A').charAt(0).toUpperCase()}
                </span>
                <strong>{entry.name}{entry.id === identity.id ? ' (You)' : ''}</strong>
                <div className="ez-podium-stats">
                  <span><strong>{entry.correct}/{entry.total}</strong> Correct</span>
                  <span>⏱ {entry.status === 'finished' ? formatElapsedMs(entry.timeTakenMs) : 'Solving…'}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Live Ranking Table */}
      <div className="ez-card">
        <div className="ez-review-head">
          <div>
            <h2>Full Live Rankings ({finishedCount}/{leaderboard.length} Finished)</h2>
            <p className="ez-muted-copy">Tie-breaker: Same correct answers → faster submission ranks higher.</p>
          </div>
          <button
            type="button"
            className="ez-btn ez-btn-outline ez-btn-sm"
            onClick={() => setShowReview((v) => !v)}
          >
            {showReview ? 'Hide Answer Review' : 'Review Answers & Solutions'}
          </button>
        </div>

        <div className="ez-table-scroll">
          <table className="ez-lb-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Participant</th>
                <th>Correct</th>
                <th>Accuracy</th>
                <th>Time Taken</th>
                <th>Net Score</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((row, idx) => {
                const isMe = row.id === identity.id;
                return (
                  <tr key={row.id} className={isMe ? 'mine' : ''}>
                    <td className="ez-mono-cell">
                      {idx === 0 ? '🥇 #1' : idx === 1 ? '🥈 #2' : idx === 2 ? '🥉 #3' : `#${idx + 1}`}
                    </td>
                    <td>
                      <div className="ez-lb-player-cell">
                        <span className="ez-msg-avatar" style={{ background: row.color, width: 26, height: 26, fontSize: '0.72rem' }}>
                          {String(row.name || 'A').charAt(0).toUpperCase()}
                        </span>
                        <strong>{row.name}{isMe ? ' (You)' : ''}</strong>
                      </div>
                    </td>
                    <td className="ez-mono-cell" style={{ color: '#059669', fontWeight: 800 }}>
                      {row.status === 'finished' ? `${row.correct}/${row.total}` : '—'}
                    </td>
                    <td className="ez-mono-cell">
                      {row.status === 'finished' ? `${row.accuracy}%` : '—'}
                    </td>
                    <td className="ez-mono-cell">
                      {row.status === 'finished' ? formatElapsedMs(row.timeTakenMs) : 'In progress'}
                    </td>
                    <td className="ez-mono-cell">
                      {row.status === 'finished' ? row.score : '—'}
                    </td>
                    <td>
                      <span className={`ez-status-pill ${row.status === 'finished' ? 'ok' : 'skip'}`}>
                        {row.status === 'finished' ? 'Finished' : `Solving (${row.answeredCount}/${row.total})`}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Optional Full Answer Review */}
      {showReview && questions.length > 0 && (
        <div className="ez-card">
          <div className="ez-review-head">
            <h2>Question-by-Question Answer Review</h2>
            <div className="ez-font-ctrl" role="group" aria-label="Review language">
              <Languages size={13} />
              <button type="button" className={questionLang === 'hi' ? 'active' : ''} onClick={() => setQuestionLang('hi')}>हिन्दी</button>
              <button type="button" className={questionLang === 'en' ? 'active' : ''} onClick={() => setQuestionLang('en')}>EN</button>
            </div>
          </div>

          <div className="ez-review-list">
            {questions.map((q, idx) => {
              const disp = getDisplayQuestion(q, idx);
              const myAns = answers[idx];
              const isRight = myAns === q.correctAnswer;
              return (
                <div key={q._uid || idx} className="ez-review-item">
                  <div className="ez-review-q-top">
                    <strong>Q{idx + 1}. {disp.question}</strong>
                    <span className={`ez-status-pill ${!myAns ? 'skip' : isRight ? 'ok' : 'err'}`}>
                      {!myAns ? 'Skipped' : isRight ? 'Correct' : 'Wrong'}
                    </span>
                  </div>
                  <div className="ez-review-opts">
                    {OPTION_KEYS.map((k) => {
                      if (!disp.options?.[k]) return null;
                      const cls = k === q.correctAnswer ? 'ok' : myAns === k && !isRight ? 'err' : '';
                      return (
                        <div key={k} className={`ez-review-opt ${cls}`}>
                          <strong>({k})</strong> {disp.options[k]}
                        </div>
                      );
                    })}
                  </div>
                  {disp.explanation && (
                    <div className="ez-review-exp">
                      <strong>Explanation:</strong> {disp.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
