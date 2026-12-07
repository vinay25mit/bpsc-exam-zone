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
  Zap,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { buildDeterministicGroupSet, shuffleWithRng, createRng } from '../utils/mcqLoader';
import { getCachedEnglishQuestion, translateQuestionToEnglish } from '../utils/translator';
import { getAnswerGreeting } from '../data/gameContent';
import {
  getMultiplayerStanding,
  loadMultiplayerHistory,
  recordMultiplayerMatch,
} from '../utils/storage';
import {
  generateRandomAspirantName,
  generateRoomCode,
  generateSecureToken,
  sanitizeDisplayName,
  sanitizeRoomCode,
  sha256Hex,
} from '../utils/chatSecurity';

const OPTION_KEYS = ['A', 'B', 'C', 'D'];
const Q_COUNT_OPTIONS = [5, 10, 15, 20];
const QUESTION_TIME_SEC = 15; // Fixed 15-second timer per question for every player
const LEADERBOARD_PAUSE_SEC = 5;
const BASE_CORRECT_PTS = 10;
const MAX_SPEED_BONUS = 10;
const FIRST_ANSWER_BONUS = 5;
const WRONG_PENALTY_PTS = 3;
const AVATAR_COLORS = ['#0e7c3a', '#1e40af', '#b45309', '#7c3aed', '#be123c', '#0369a1', '#c2410c'];

function loadPlayerIdentity() {
  try {
    const saved = JSON.parse(localStorage.getItem('bez_chat_profile_v1') || 'null');
    if (saved && saved.id && saved.name) {
      return {
        id: String(saved.id).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48),
        name: sanitizeDisplayName(saved.name, 'Aspirant'),
        color: /^#[0-9a-fA-F]{6}$/.test(saved.color || '') ? saved.color : '#1e40af',
      };
    }
  } catch {
    // ignore
  }
  const fresh = {
    id: `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: generateRandomAspirantName(),
    exam: 'BPSC & SSC',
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

/**
 * Computes live multiplayer leaderboard across ALL questions answered so far:
 * - Correct: +10 base + up to +10 time speed bonus + +5 FIRST-correct-answer bonus!
 * - Skipped ("Not Give Answer"): 0 pts (NO deduction!)
 * - Wrong: -3 pts deduction!
 */
function computeStandingsFromAnswers(playersMap, qAnswersMap, questions, upToIdx) {
  const playerIds = new Set([...Object.keys(playersMap), ...Object.keys(qAnswersMap)]);
  const stats = {};

  for (const pid of playerIds) {
    const p = playersMap[pid] || {};
    stats[pid] = {
      id: pid,
      name: p.name || qAnswersMap[pid]?.name || 'Aspirant',
      color: p.color || qAnswersMap[pid]?.color || '#1e40af',
      isHost: Boolean(p.isHost),
      score: 0,
      correct: 0,
      wrong: 0,
      skipped: 0,
      firstAnswerCount: 0,
      lastDelta: 0,
      lastOutcome: 'skip',
      lastWasFirst: false,
      totalResponseMs: 0,
    };
  }

  const maxIdx = Math.min(questions.length - 1, upToIdx);
  for (let qi = 0; qi <= maxIdx; qi += 1) {
    const q = questions[qi];
    if (!q) continue;

    // Identify who gave the FIRST correct answer on question `qi`
    let fastestPid = null;
    let fastestMs = Infinity;
    for (const pid of playerIds) {
      const rec = qAnswersMap[pid]?.byQuestion?.[qi];
      if (rec && rec.choice === q.correctAnswer && !rec.skipped) {
        const ms = Number(rec.responseMs) || 60000;
        if (ms < fastestMs) {
          fastestMs = ms;
          fastestPid = pid;
        }
      }
    }

    for (const pid of playerIds) {
      const st = stats[pid];
      const rec = qAnswersMap[pid]?.byQuestion?.[qi];
      let delta = 0;
      let outcome = 'skip';
      let wasFirst = false;

      if (!rec || rec.skipped || !rec.choice) {
        st.skipped += 1;
        delta = 0;
        outcome = 'skip';
      } else if (rec.choice === q.correctAnswer) {
        const responseMs = Math.max(200, Math.min(QUESTION_TIME_SEC * 1000, Number(rec.responseMs) || 30000));
        const remRatio = Math.max(0, 1 - responseMs / (QUESTION_TIME_SEC * 1000));
        const speedBonus = Math.round(remRatio * MAX_SPEED_BONUS);
        wasFirst = pid === fastestPid;
        delta = BASE_CORRECT_PTS + speedBonus + (wasFirst ? FIRST_ANSWER_BONUS : 0);
        st.correct += 1;
        st.score += delta;
        st.totalResponseMs += responseMs;
        if (wasFirst) st.firstAnswerCount += 1;
        outcome = 'correct';
      } else {
        delta = -WRONG_PENALTY_PTS;
        st.wrong += 1;
        st.score += delta;
        outcome = 'wrong';
      }

      if (qi === maxIdx) {
        st.lastDelta = delta;
        st.lastOutcome = outcome;
        st.lastWasFirst = wasFirst;
      }
    }
  }

  return Object.values(stats)
    .map((st) => {
      const attempted = st.correct + st.wrong;
      return {
        ...st,
        score: Number(st.score.toFixed(1)),
        accuracy: attempted > 0 ? Math.round((st.correct / attempted) * 100) : 0,
      };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.correct !== a.correct) return b.correct - a.correct;
      if (a.totalResponseMs !== b.totalResponseMs) return a.totalResponseMs - b.totalResponseMs;
      return String(a.name).localeCompare(String(b.name));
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

  // Local Multiplayer Standing & Match History (stored 100% locally!)
  const [mpHistory, setMpHistory] = useState(loadMultiplayerHistory);
  const standing = useMemo(() => getMultiplayerStanding(mpHistory), [mpHistory]);

  // Host Room Creation Options
  const [topicScope, setTopicScope] = useState('all');
  const [specificTestId, setSpecificTestId] = useState('');
  const [questionCount, setQuestionCount] = useState(10);
  const [defaultLang, setDefaultLang] = useState(() => localStorage.getItem('bez_q_lang') || 'hi');

  // Phases: 'entry' | 'lobby' | 'countdown' | 'question' | 'round_leaderboard' | 'final_leaderboard'
  const [phase, setPhase] = useState('entry');
  const [roomCode, setRoomCode] = useState('');
  const [isHost, setIsHost] = useState(false);
  const [hostSecret, setHostSecret] = useState('');
  const [roomMeta, setRoomMeta] = useState(null);
  const [connStatus, setConnStatus] = useState('idle');
  const [roomError, setRoomError] = useState('');
  const [copiedType, setCopiedType] = useState('');

  // Players & Per-Question Answers (broadcasted over MQTT)
  const [playersMap, setPlayersMap] = useState({});
  const [qAnswersMap, setQAnswersMap] = useState({}); // { [pid]: { name, color, byQuestion: { [qi]: { choice, skipped, responseMs, answeredAt } } } }

  // Active Synchronized Quiz State
  const [activeRound, setActiveRound] = useState(null);
  const [countdownVal, setCountdownVal] = useState(3);
  const [questions, setQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [questionStartedAt, setQuestionStartedAt] = useState(0);
  const [remainingSec, setRemainingSec] = useState(QUESTION_TIME_SEC);
  const [pauseSec, setPauseSec] = useState(LEADERBOARD_PAUSE_SEC);
  const [myChoice, setMyChoice] = useState(null); // null | { choice, skipped, responseMs }
  const [greetingBanner, setGreetingBanner] = useState(null);
  const [questionLang, setQuestionLang] = useState(() => localStorage.getItem('bez_q_lang') || 'hi');
  const [enTranslations, setEnTranslations] = useState({});
  const [translatingIdx, setTranslatingIdx] = useState(false);

  const clientRef = useRef(null);
  const phaseRef = useRef(phase);
  const roomMetaRef = useRef(roomMeta);
  const activeRoundRef = useRef(activeRound);
  const identityRef = useRef(identity);
  const isHostRef = useRef(isHost);
  const questionsRef = useRef(questions);
  const currentIdxRef = useRef(currentIdx);
  const recordedRoundRef = useRef('');
  const usedSetIdsRef = useRef(new Set());

  phaseRef.current = phase;
  roomMetaRef.current = roomMeta;
  activeRoundRef.current = activeRound;
  identityRef.current = identity;
  isHostRef.current = isHost;
  questionsRef.current = questions;
  currentIdxRef.current = currentIdx;

  const topicPrefix = SITE_CONFIG.chat?.battleTopicPrefix || 'bpscexamzone_live_group_v1';
  const brokerUrl = SITE_CONFIG.chat?.brokers?.[0] || 'wss://broker.emqx.io:8084/mqtt';

  useEffect(() => {
    const clean = sanitizeRoomCode(initialRoomCode);
    if (clean && phase === 'entry') {
      setJoinCodeInput(clean);
      setEntryTab('join');
    }
  }, [initialRoomCode, phase]);

  const sectionTests = useMemo(() => {
    if (!syllabus || topicScope === 'all') return [];
    const sec = syllabus.sections.find((s) => s.id === topicScope);
    if (!sec) return [];
    return sec.chapters.flatMap((ch) => ch.tests);
  }, [syllabus, topicScope]);

  const computeTopicInfo = () => {
    if (!manifest?.sets?.length) return { setIds: [], label: 'All-Subject BPSC & SSC Live Contest' };
    if (specificTestId) {
      const found = syllabus?.tests?.find((t) => t.id === specificTestId);
      if (found) return { setIds: [found.id], label: found.title };
    }
    const usedIds = usedSetIdsRef.current;
    const pickUnseenSets = (allIds, limit) => {
      let fresh = allIds.filter((id) => !usedIds.has(id));
      if (fresh.length < limit) {
        usedIds.clear();
        fresh = [...allIds];
      }
      const rng = createRng(`${Date.now()}_${Math.random()}`);
      const picked = shuffleWithRng(fresh, rng).slice(0, limit);
      picked.forEach((id) => usedIds.add(id));
      return picked;
    };
    if (topicScope !== 'all' && syllabus) {
      const sec = syllabus.sections.find((s) => s.id === topicScope);
      if (sec) {
        const allSecTestIds = sec.chapters.flatMap((ch) => ch.tests.map((t) => t.id));
        const picked = pickUnseenSets(allSecTestIds, 6);
        return { setIds: picked, label: `${sec.name} Live Group Quiz` };
      }
    }
    const picked = pickUnseenSets(manifest.sets.map((s) => s.id), 8);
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
    } catch { /* ignore */ }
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
      } catch { /* ignore */ }
      clientRef.current = null;
    }
    setPhase('entry');
    setRoomCode('');
    setIsHost(false);
    setHostSecret('');
    setRoomMeta(null);
    setActiveRound(null);
    setPlayersMap({});
    setQAnswersMap({});
    setQuestions([]);
    setMyChoice(null);
    setGreetingBanner(null);
    setRoomError('');
    setConnStatus('idle');
    recordedRoundRef.current = '';
  };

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
    setQAnswersMap({});
    setPhase('lobby');

    const baseTopic = `${topicPrefix}/${code}`;
    const client = mqtt.connect(brokerUrl, {
      clientId: `bez_grp_${player.id}_${Math.random().toString(16).slice(2, 6)}`,
      clean: true,
      connectTimeout: 8000,
      reconnectPeriod: 3500,
    });
    clientRef.current = client;

    const publishPresence = (retain = true) => {
      if (!client.connected) return;
      client.publish(
        `${baseTopic}/presence/${player.id}`,
        JSON.stringify({
          id: player.id,
          name: player.name,
          color: player.color,
          isHost: hostMode,
          joinedAt: Date.now(),
          lastSeen: Date.now(),
        }),
        { qos: 0, retain },
      );
    };

    client.on('connect', () => {
      setConnStatus('connected');
      client.subscribe(`${baseTopic}/#`, { qos: 0 });
      if (hostMode && initialMeta) {
        client.publish(`${baseTopic}/meta`, JSON.stringify(initialMeta), { qos: 1, retain: true });
      }
      publishPresence(true);
    });

    client.on('reconnect', () => setConnStatus('reconnecting'));
    client.on('offline', () => setConnStatus('reconnecting'));
    client.on('error', () => setRoomError('Connection hiccup — retrying live sync…'));

    client.on('message', async (topic, messageBuf) => {
      let data;
      try { data = JSON.parse(messageBuf.toString('utf8')); } catch { return; }
      if (!data || typeof data !== 'object') return;

      if (topic === `${baseTopic}/meta`) {
        setRoomMeta(data);
        return;
      }

      if (topic.startsWith(`${baseTopic}/presence/`)) {
        const pid = String(data.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
        if (!pid) return;
        if (data.leaving) {
          setPlayersMap((prev) => {
            const next = { ...prev };
            delete next[pid];
            return next;
          });
          return;
        }
        setPlayersMap((prev) => ({
          ...prev,
          [pid]: {
            id: pid,
            name: sanitizeDisplayName(data.name, 'Aspirant'),
            color: /^#[0-9a-fA-F]{6}$/.test(data.color || '') ? data.color : '#1e40af',
            isHost: Boolean(data.isHost),
            joinedAt: prev[pid]?.joinedAt || Number(data.joinedAt) || Date.now(),
            lastSeen: Date.now(),
          },
        }));
        return;
      }

      // Host-only verified control channel!
      if (topic === `${baseTopic}/control`) {
        const meta = roomMetaRef.current;
        if (!meta?.hostHash || !data.hostSecret) return;
        const hash = await sha256Hex(String(data.hostSecret));
        if (hash !== meta.hostHash) return; // Reject non-host commands!

        if (data.action === 'kick' && data.targetId === identityRef.current.id) {
          setRoomError('You were removed from the room by the Host.');
          leaveRoom();
          return;
        }
        if (data.action === 'lobby') {
          setPhase('lobby');
          setActiveRound(null);
          return;
        }
        if (data.action === 'start' && data.roundId && data.seed) {
          const round = {
            roundId: String(data.roundId).slice(0, 48),
            seed: String(data.seed).slice(0, 64),
            setIds: Array.isArray(data.setIds) ? data.setIds.slice(0, 12) : [],
            questionCount: Math.max(5, Math.min(30, Number(data.questionCount) || 10)),
            questionTimeSec: QUESTION_TIME_SEC,
            startedAt: Number(data.startedAt) || Date.now(),
            defaultLang: data.defaultLang === 'en' ? 'en' : 'hi',
            topicLabel: String(data.topicLabel || meta.topicLabel || 'Live Group Quiz').slice(0, 100),
          };
          startSynchronizedRound(round);
          return;
        }
        if (data.action === 'advance_q' && activeRoundRef.current?.roundId === data.roundId) {
          const nextIdx = Number(data.qIndex);
          if (Number.isInteger(nextIdx) && nextIdx >= 0 && nextIdx < questionsRef.current.length) {
            beginQuestion(nextIdx, Number(data.qStartedAt) || Date.now());
          } else {
            setPhase('final_leaderboard');
          }
          return;
        }
        if (data.action === 'show_lb' && activeRoundRef.current?.roundId === data.roundId) {
          setPauseSec(LEADERBOARD_PAUSE_SEC);
          setPhase('round_leaderboard');
        }
        return;
      }

      // Per-question answer submissions
      if (topic.startsWith(`${baseTopic}/qans/`)) {
        const pid = String(data.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
        const curRound = activeRoundRef.current;
        if (!pid || !data.roundId || (curRound && data.roundId !== curRound.roundId)) return;
        const qi = Number(data.qIndex);
        if (!Number.isInteger(qi) || qi < 0) return;

        setQAnswersMap((prev) => {
          const existingPlayer = prev[pid] || {
            name: sanitizeDisplayName(data.name, 'Aspirant'),
            color: /^#[0-9a-fA-F]{6}$/.test(data.color || '') ? data.color : '#1e40af',
            byQuestion: {},
          };
          return {
            ...prev,
            [pid]: {
              ...existingPlayer,
              name: sanitizeDisplayName(data.name, existingPlayer.name),
              byQuestion: {
                ...existingPlayer.byQuestion,
                [qi]: {
                  choice: OPTION_KEYS.includes(data.choice) ? data.choice : null,
                  skipped: Boolean(data.skipped),
                  responseMs: Math.max(200, Math.min(QUESTION_TIME_SEC * 1000, Number(data.responseMs) || 30000)),
                  answeredAt: Number(data.answeredAt) || Date.now(),
                },
              },
            },
          };
        });
      }
    });

    const hb = window.setInterval(() => publishPresence(false), 15_000);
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
      questionTimeSec: QUESTION_TIME_SEC,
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

  const beginQuestion = (idx, startedAtMs) => {
    setCurrentIdx(idx);
    setQuestionStartedAt(startedAtMs);
    setRemainingSec(QUESTION_TIME_SEC);
    setMyChoice(null);
    setGreetingBanner(null);
    setPhase('question');
  };

  const startSynchronizedRound = async (round) => {
    setActiveRound(round);
    setQAnswersMap({});
    setCurrentIdx(0);
    setMyChoice(null);
    setGreetingBanner(null);
    recordedRoundRef.current = '';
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
      setRoomError(err.message || 'Could not load questions for this live quiz.');
      setPhase('lobby');
      setLoadingQuestions(false);
      return;
    }
    setLoadingQuestions(false);
    setCountdownVal(3);
    setPhase('countdown');
  };

  // HOST-ONLY start button
  const handleHostStartTest = () => {
    if (!isHost || !clientRef.current?.connected || !roomCode || !hostSecret) return;
    const topicInfo = specificTestId && roomMeta?.setIds?.length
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
      questionTimeSec: QUESTION_TIME_SEC,
      startedAt: Date.now() + 3000,
      defaultLang: roomMeta?.defaultLang || defaultLang,
      hostSecret,
    };
    clientRef.current.publish(`${topicPrefix}/${roomCode}/control`, JSON.stringify(payload), { qos: 1, retain: true });
  };

  const handleHostAdvanceNext = () => {
    if (!isHost || !clientRef.current?.connected || !roomCode || !hostSecret || !activeRound) return;
    const nextIdx = currentIdxRef.current + 1;
    clientRef.current.publish(
      `${topicPrefix}/${roomCode}/control`,
      JSON.stringify({
        action: 'advance_q',
        roundId: activeRound.roundId,
        qIndex: nextIdx,
        qStartedAt: Date.now(),
        hostSecret,
      }),
      { qos: 1, retain: false },
    );
  };

  const handleHostForceLeaderboard = () => {
    if (!isHost || !clientRef.current?.connected || !roomCode || !hostSecret || !activeRound) return;
    clientRef.current.publish(
      `${topicPrefix}/${roomCode}/control`,
      JSON.stringify({ action: 'show_lb', roundId: activeRound.roundId, hostSecret }),
      { qos: 1, retain: false },
    );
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

  // 3-2-1 Synchronized Countdown -> Question 1
  useEffect(() => {
    if (phase !== 'countdown' || !activeRound) return undefined;
    const id = window.setInterval(() => {
      const msLeft = activeRound.startedAt - Date.now();
      if (msLeft <= 0) {
        window.clearInterval(id);
        beginQuestion(0, Date.now());
      } else {
        setCountdownVal(Math.ceil(msLeft / 1000));
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [phase, activeRound]);

  // Fixed 1-Minute (60s) Timer Per Question -> Auto-opens Live Leaderboard!
  useEffect(() => {
    if (phase !== 'question' || !questionStartedAt) return undefined;
    const id = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - questionStartedAt) / 1000);
      const rem = Math.max(0, QUESTION_TIME_SEC - elapsed);
      setRemainingSec(rem);
      if (rem <= 0) {
        window.clearInterval(id);
        setPauseSec(LEADERBOARD_PAUSE_SEC);
        setPhase('round_leaderboard');
      }
    }, 300);
    return () => window.clearInterval(id);
  }, [phase, questionStartedAt]);

  // Between-Question Leaderboard Pause -> Auto-advances to next 60s question (or Final Podium)
  useEffect(() => {
    if (phase !== 'round_leaderboard') return undefined;
    const id = window.setInterval(() => {
      setPauseSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          const nextIdx = currentIdxRef.current + 1;
          if (nextIdx >= questionsRef.current.length) {
            setPhase('final_leaderboard');
          } else {
            beginQuestion(nextIdx, Date.now());
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  // Live Leaderboard calculation (updated after EVERY question!)
  const leaderboard = useMemo(
    () => computeStandingsFromAnswers(playersMap, qAnswersMap, questions, currentIdx),
    [playersMap, qAnswersMap, questions, currentIdx],
  );

  // Record finished multiplayer quiz locally so user can see their standing anytime!
  useEffect(() => {
    if (phase !== 'final_leaderboard' || !activeRound) return;
    if (recordedRoundRef.current === activeRound.roundId) return;
    recordedRoundRef.current = activeRound.roundId;

    const myRankIdx = leaderboard.findIndex((p) => p.id === identity.id);
    const me = myRankIdx >= 0 ? leaderboard[myRankIdx] : null;
    const updatedHistory = recordMultiplayerMatch({
      roomCode,
      roundId: activeRound.roundId,
      topicLabel: activeRound.topicLabel,
      playerName: identity.name,
      rank: myRankIdx >= 0 ? myRankIdx + 1 : 1,
      totalPlayers: Math.max(1, leaderboard.length),
      score: me?.score || 0,
      correct: me?.correct || 0,
      wrong: me?.wrong || 0,
      skipped: me?.skipped || 0,
      totalQuestions: questions.length,
      firstAnswerCount: me?.firstAnswerCount || 0,
      accuracy: me?.accuracy || 0,
      leaderboard,
    });
    setMpHistory(updatedHistory);
  }, [phase, activeRound, leaderboard, identity.id, identity.name, roomCode, questions.length]);

  // Auto-translate active question when English is selected
  useEffect(() => {
    if (questionLang !== 'en' || !questions.length || phase !== 'question') return undefined;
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
    ensureTr(currentIdx, true);
    ensureTr(currentIdx + 1, false);
    return () => { active = false; };
  }, [questionLang, phase, currentIdx, questions]);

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

  const submitQuestionAction = ({ choice = null, skipped = false }) => {
    if (myChoice || !activeRound || !questions[currentIdx]) return;
    const responseMs = Math.max(200, Date.now() - questionStartedAt);
    const rec = { choice, skipped, responseMs, answeredAt: Date.now() };
    setMyChoice(rec);

    const q = questions[currentIdx];
    if (skipped) {
      setGreetingBanner({ type: 'skip', text: getAnswerGreeting({ type: 'skip', lang: questionLang, seed: currentIdx }) });
    } else if (choice === q.correctAnswer) {
      const fast = responseMs < 5000;
      setGreetingBanner({
        type: 'correct',
        text: `${getAnswerGreeting({ type: 'correct', fast, lang: questionLang, seed: currentIdx })} (Speed Bonus Locked ⚡)`,
      });
    } else {
      setGreetingBanner({
        type: 'wrong',
        text: `${getAnswerGreeting({ type: 'wrong', lang: questionLang, seed: currentIdx })} (−${WRONG_PENALTY_PTS} pts)`,
      });
    }

    const p = identityRef.current;
    const payload = {
      id: p.id,
      name: p.name,
      color: p.color,
      roundId: activeRound.roundId,
      qIndex: currentIdx,
      choice,
      skipped,
      responseMs,
      answeredAt: rec.answeredAt,
    };

    setQAnswersMap((prev) => ({
      ...prev,
      [p.id]: {
        name: p.name,
        color: p.color,
        byQuestion: { ...(prev[p.id]?.byQuestion || {}), [currentIdx]: rec },
      },
    }));

    if (clientRef.current?.connected && roomCode) {
      clientRef.current.publish(`${topicPrefix}/${roomCode}/qans/${p.id}`, JSON.stringify(payload), { qos: 1, retain: false });
    }
  };

  const shareInviteLink = () => {
    const url = `${window.location.origin}${window.location.pathname}?join=${encodeURIComponent(roomCode)}#live`;
    if (navigator.share) {
      navigator.share({
        title: `Join AdhikariPrep Live Quiz (Room ${roomCode})`,
        text: `🔥 Join my Live BPSC/SSC Group Quiz! Fixed 1-min per Q, First-Answer Speed Bonus & Live Leaderboard! Code: ${roomCode}`,
        url,
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(url);
      setCopiedType('link');
      window.setTimeout(() => setCopiedType(''), 2000);
    }
  };

  const copyCode = () => {
    navigator.clipboard?.writeText(roomCode);
    setCopiedType('code');
    window.setTimeout(() => setCopiedType(''), 2000);
  };

  const playersList = Object.values(playersMap);

  /* ============================================================================
   * 1. ENTRY SCREEN (CREATE / JOIN + LOCAL MULTIPLAYER STANDING!)
   * ============================================================================ */
  if (phase === 'entry') {
    return (
      <div className="ez-mp-wrap">
        <div className="ez-setup-nav">
          <button type="button" className="ez-btn ez-btn-outline" onClick={onBack}>
            <ArrowLeft size={15} /> Back to Home
          </button>
          <span className="ez-aqi-pill good"><ShieldCheck size={13} /> Host-Only Start · 15s/Q · Speed Bonus · Live Leaderboard</span>
        </div>

        <div className="ez-mp-entry-grid">
          {/* LEFT: Create or Join Room */}
          <div className="ez-card">
            <span className="ez-aqi-pill info"><Users size={13} /> Live Multiplayer Arena</span>
            <h1 style={{ margin: '10px 0 6px', fontSize: '1.5rem' }}>Host or Join a Live Group Quiz</h1>
            <p className="ez-muted-copy" style={{ marginBottom: 14 }}>
              <strong>Rules:</strong> Only the <strong>Host</strong> can start · Fixed <strong>15 seconds</strong> per question · <strong>+10 Base + up to +10 Speed + +5 First-Answer Bonus</strong> · <strong>Skip = 0 pts</strong> · <strong>Wrong = −3 pts</strong> · Live Leaderboard always visible!
            </p>

            <div className="ez-mp-tabs">
              <button type="button" className={entryTab === 'create' ? 'active' : ''} onClick={() => setEntryTab('create')}>
                <PlusCircle size={15} /> Create Room (Host)
              </button>
              <button type="button" className={entryTab === 'join' ? 'active' : ''} onClick={() => setEntryTab('join')}>
                <LogIn size={15} /> Join Room (Code)
              </button>
            </div>

            {roomError && <div className="ez-error-banner" style={{ marginBottom: 12 }}>{roomError}</div>}

            {entryTab === 'create' ? (
              <form onSubmit={handleCreateRoom} className="ez-mp-form">
                <label className="ez-field">
                  <span>Your Display Name (Host)</span>
                  <input value={playerNameInput} onChange={(e) => setPlayerNameInput(e.target.value)} maxLength={24} required />
                </label>

                <label className="ez-field">
                  <span>Subject / Topic</span>
                  <select value={topicScope} onChange={(e) => { setTopicScope(e.target.value); setSpecificTestId(''); }}>
                    <option value="all">All Subjects Mixed (BPSC &amp; SSC)</option>
                    {(syllabus?.sections || []).map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </label>

                {sectionTests.length > 0 && (
                  <label className="ez-field">
                    <span>Specific Chapter / Test (Optional)</span>
                    <select value={specificTestId} onChange={(e) => setSpecificTestId(e.target.value)}>
                      <option value="">Mix from entire subject</option>
                      {sectionTests.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
                    </select>
                  </label>
                )}

                <div className="ez-mp-form-row">
                  <label className="ez-field">
                    <span>Questions</span>
                    <select value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))}>
                      {Q_COUNT_OPTIONS.map((n) => <option key={n} value={n}>{n} Questions (15s each)</option>)}
                    </select>
                  </label>
                  <label className="ez-field">
                    <span>Default Language</span>
                    <select value={defaultLang} onChange={(e) => setDefaultLang(e.target.value)}>
                      <option value="hi">हिन्दी (Hindi)</option>
                      <option value="en">English</option>
                    </select>
                  </label>
                </div>

                <button type="submit" className="ez-btn ez-btn-primary ez-btn-lg" style={{ width: '100%' }}>
                  <Crown size={17} /> Create Live Room as Host
                </button>
              </form>
            ) : (
              <form onSubmit={handleJoinRoom} className="ez-mp-form">
                <label className="ez-field">
                  <span>Your Display Name</span>
                  <input value={playerNameInput} onChange={(e) => setPlayerNameInput(e.target.value)} maxLength={24} required />
                </label>
                <label className="ez-field">
                  <span>6-Digit Room Code</span>
                  <input
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(sanitizeRoomCode(e.target.value))}
                    placeholder="e.g. AB49KX"
                    maxLength={8}
                    style={{ textTransform: 'uppercase', letterSpacing: '0.16em', fontWeight: 700 }}
                    required
                  />
                </label>
                <button type="submit" className="ez-btn ez-btn-emerald ez-btn-lg" style={{ width: '100%' }}>
                  <LogIn size={17} /> Join Live Quiz Room
                </button>
              </form>
            )}
          </div>

          {/* RIGHT: Local Recorded Multiplayer Standing & History */}
          <div className="ez-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div>
                <span className="ez-aqi-pill warn"><Trophy size={13} /> Saved Locally on This Device</span>
                <h2 style={{ margin: '8px 0 0', fontSize: '1.22rem' }}>My Multiplayer Standing</h2>
              </div>
              <span className="ez-ink-pill">{standing.tier}</span>
            </div>

            <div className="ez-kpi-row" style={{ marginBottom: 14 }}>
              <div className="ez-kpi-box"><span>Matches</span><strong>{standing.matches}</strong></div>
              <div className="ez-kpi-box"><span>#1 Wins</span><strong style={{ color: '#0e7c3a' }}>{standing.wins}</strong></div>
              <div className="ez-kpi-box"><span>Best Rank</span><strong>{standing.bestRank ? `#${standing.bestRank}` : '—'}</strong></div>
              <div className="ez-kpi-box"><span>Total Pts</span><strong style={{ color: 'var(--primary)' }}>{standing.totalPoints}</strong></div>
              <div className="ez-kpi-box"><span>⚡ 1st Bonuses</span><strong style={{ color: '#b45309' }}>{standing.firstBonuses}</strong></div>
              <div className="ez-kpi-box"><span>Avg Acc.</span><strong>{standing.avgAccuracy}%</strong></div>
            </div>

            <strong style={{ fontSize: '0.86rem', display: 'block', marginBottom: 8 }}>Recent Multiplayer Matches ({mpHistory.length})</strong>
            {mpHistory.length === 0 ? (
              <p className="ez-muted-copy">Play your first live multiplayer quiz to record your rank, score, and speed bonuses locally here!</p>
            ) : (
              <div className="ez-mp-history-list">
                {mpHistory.slice(0, 6).map((m) => (
                  <div key={m.key} className="ez-mp-history-row">
                    <div>
                      <strong>#{m.rank} of {m.totalPlayers}</strong> · <span>{m.topicLabel}</span>
                      <div className="ez-muted-copy" style={{ fontSize: '0.75rem' }}>
                        Room {m.roomCode} · {m.correct}✓ / {m.wrong}✗ / {m.skipped} Skip · {m.firstAnswerCount > 0 ? `⚡ ${m.firstAnswerCount} First` : `${m.accuracy}% Acc`}
                      </div>
                    </div>
                    <strong style={{ color: 'var(--primary)', fontVariantNumeric: 'tabular-nums' }}>{m.score} pts</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ============================================================================
   * 2. LOBBY (HOST-ONLY START!)
   * ============================================================================ */
  if (phase === 'lobby') {
    return (
      <div className="ez-mp-wrap">
        <div className="ez-setup-nav">
          <button type="button" className="ez-btn ez-btn-outline" onClick={leaveRoom}>
            <ArrowLeft size={15} /> Leave Room
          </button>
          <span className={`ez-aqi-pill ${connStatus === 'connected' ? 'good' : 'warn'}`}>
            {connStatus === 'connected' ? <><Wifi size={13} /> Live Connected</> : <><WifiOff size={13} /> Connecting…</>}
          </span>
        </div>

        <div className="ez-card" style={{ maxWidth: 720, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <span className="ez-aqi-pill info">{isHost ? '👑 You are the Host' : '🎯 Participant Lobby'}</span>
              <h2 style={{ margin: '8px 0 4px' }}>{roomMeta?.topicLabel || 'Live Group Quiz'}</h2>
              <p className="ez-muted-copy" style={{ margin: 0 }}>
                {roomMeta?.questionCount || questionCount} Questions · Fixed <strong>15s / question</strong> · Speed Bonus (+5 First!) · Skip = 0 · Wrong = −3
              </p>
            </div>
            <div className="ez-room-code-box">
              <small>ROOM CODE</small>
              <strong>{roomCode}</strong>
              <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={copyCode}>
                  {copiedType === 'code' ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                </button>
                <button type="button" className="ez-btn ez-btn-primary ez-btn-sm" onClick={shareInviteLink}>
                  <Share2 size={13} /> {copiedType === 'link' ? 'Copied!' : 'Invite'}
                </button>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 18 }}>
            <strong style={{ display: 'block', marginBottom: 8 }}>Joined Players ({playersList.length})</strong>
            <div className="ez-mp-players-grid">
              {playersList.map((p) => (
                <div key={p.id} className="ez-mp-player-chip">
                  <span className="ez-avatar-dot" style={{ background: p.color }}>{p.name[0]?.toUpperCase()}</span>
                  <span>{p.name} {p.isHost ? '👑' : ''} {p.id === identity.id ? '(You)' : ''}</span>
                  {isHost && p.id !== identity.id && (
                    <button type="button" className="ez-icon-mini" onClick={() => handleHostKick(p.id)} title="Remove player">
                      <UserMinus size={13} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center' }}>
            {isHost ? (
              <button
                type="button"
                className="ez-btn ez-btn-emerald ez-btn-lg"
                disabled={connStatus !== 'connected' || loadingQuestions}
                onClick={handleHostStartTest}
              >
                {loadingQuestions ? <><Loader2 size={17} className="ez-spin" /> Loading…</> : <><Play size={18} /> Start Live Quiz for Everyone ({playersList.length})</>}
              </button>
            ) : (
              <div className="ez-aqi-pill warn" style={{ padding: '10px 16px', fontSize: '0.9rem' }}>
                <Clock size={15} /> Waiting for Host ({roomMeta?.hostName || 'Host'}) to start the quiz…
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ============================================================================
   * 3. 3-2-1 COUNTDOWN
   * ============================================================================ */
  if (phase === 'countdown') {
    return (
      <div className="ez-mp-wrap" style={{ textAlign: 'center', padding: '60px 16px' }}>
        <div className="ez-card ez-animate-pop" style={{ maxWidth: 420, margin: '0 auto', padding: 36 }}>
          <span className="ez-aqi-pill warn">Get Ready! Fixed 15s / Question</span>
          <div style={{ fontSize: '4.5rem', fontWeight: 800, margin: '12px 0', color: 'var(--primary)' }}>{countdownVal}</div>
          <p className="ez-muted-copy">Fastest correct answer wins <strong>+5 First-Answer Bonus ⚡</strong>!</p>
        </div>
      </div>
    );
  }

  /* ============================================================================
   * 4. ACTIVE 60-SECOND QUESTION (ZERO-SCROLL MOBILE + SKIP + SPEED BONUS)
   * ============================================================================ */
  if (phase === 'question' && questions[currentIdx]) {
    const q = questions[currentIdx];
    const dq = getDisplayQuestion(q, currentIdx);
    const pct = Math.round((remainingSec / QUESTION_TIME_SEC) * 100);
    const answeredCountNow = Object.values(qAnswersMap).filter((p) => Boolean(p?.byQuestion?.[currentIdx])).length;

    return (
      <div className="ez-game-stage">
        <div className="ez-game-topbar">
          <span className="ez-ink-pill">Q {currentIdx + 1} / {questions.length}</span>
          <div className="ez-game-hud">
            <span className={`ez-aqi-pill ${remainingSec <= 10 ? 'danger' : 'warn'}`} style={{ fontVariantNumeric: 'tabular-nums' }}>
              <Clock size={14} /> {formatTimer(remainingSec)}
            </span>
            <span className="ez-aqi-pill info">
              <Users size={13} /> {answeredCountNow}/{Math.max(1, playersList.length)} answered
            </span>
          </div>
          <div className="ez-font-ctrl">
            <button type="button" className={questionLang === 'hi' ? 'active' : ''} onClick={() => setQuestionLang('hi')}>हिन्दी</button>
            <button type="button" className={questionLang === 'en' ? 'active' : ''} onClick={() => setQuestionLang('en')}>EN</button>
          </div>
        </div>

        <div className="ez-progress-rail" style={{ marginBottom: 10 }}>
          <div className="ez-progress-fill" style={{ width: `${pct}%`, background: remainingSec <= 10 ? 'var(--danger)' : 'var(--emerald)' }} />
        </div>

        {greetingBanner && (
          <div className={`ez-greeting-banner ${greetingBanner.type} ez-animate-pop`}>
            <Sparkles size={15} />
            <span>{greetingBanner.text}</span>
          </div>
        )}

        <div className="ez-card ez-game-playcard ez-animate-slide" key={`mp-q-${currentIdx}`}>
          <div className="ez-game-qmeta">
            <span className="ez-aqi-pill good">+10 Base · ⚡ +10 Speed · +5 1st</span>
            <span className="ez-aqi-pill danger">Wrong: −{WRONG_PENALTY_PTS} · Skip: 0</span>
          </div>

          <div className="ez-game-qstem">
            {translatingIdx && questionLang === 'en' && !dq.isEnglishReady && (
              <small style={{ display: 'block', color: 'var(--primary)', marginBottom: 4 }}>Translating to English…</small>
            )}
            {dq.question}
          </div>

          <div className="ez-options-list ez-compact-options">
            {OPTION_KEYS.map((k) => {
              const txt = dq.options?.[k];
              if (!txt) return null;
              let cls = '';
              if (myChoice) {
                if (q.correctAnswer === k) cls = ' correct';
                else if (myChoice.choice === k) cls = ' wrong ez-animate-shake';
              }
              return (
                <button
                  key={k}
                  type="button"
                  disabled={Boolean(myChoice)}
                  className={`ez-option-card${cls}`}
                  onClick={() => submitQuestionAction({ choice: k, skipped: false })}
                >
                  <span className="ez-opt-key">{k}</span>
                  <span className="ez-opt-text">{txt}</span>
                </button>
              );
            })}
          </div>

          <div className="ez-game-bottom-bar">
            {!myChoice ? (
              <button
                type="button"
                className="ez-btn ez-btn-outline"
                onClick={() => submitQuestionAction({ choice: null, skipped: true })}
              >
                Skip / Don&apos;t Answer (0 pts)
              </button>
            ) : (
              <span className="ez-aqi-pill info">
                <Clock size={13} /> Answer locked! Leaderboard in {remainingSec}s…
              </span>
            )}
            {isHost && (
              <button type="button" className="ez-btn ez-btn-primary ez-btn-sm" onClick={handleHostForceLeaderboard}>
                Show Leaderboard Now <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Live Leaderboard Always Visible by Default During Battle */}
        <div className="ez-card" style={{ padding: '14px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong style={{ fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Trophy size={15} color="#b45309" /> Live Leaderboard ({leaderboard.length})
            </strong>
            <span className="ez-aqi-pill good">Live Sync</span>
          </div>
          <div className="ez-mp-lb-table">
            {leaderboard.slice(0, 6).map((p, idx) => (
              <div key={p.id} className={`ez-mp-lb-row${p.id === identity.id ? ' me' : ''}`} style={{ padding: '8px 10px' }}>
                <div className="ez-mp-lb-left">
                  <span className={`ez-rank-badge r${idx + 1}`}>
                    {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                  </span>
                  <span className="ez-avatar-dot" style={{ background: p.color, width: 22, height: 22, fontSize: '0.7rem' }}>
                    {p.name[0]?.toUpperCase()}
                  </span>
                  <strong style={{ fontSize: '0.84rem' }}>{p.name}{p.id === identity.id ? ' (You)' : ''}</strong>
                </div>
                <div className="ez-mp-lb-right">
                  {qAnswersMap[p.id]?.byQuestion?.[currentIdx] && (
                    <span className="ez-aqi-pill info" style={{ fontSize: '0.7rem', padding: '2px 7px' }}>Answered</span>
                  )}
                  <strong className="ez-mp-score" style={{ fontSize: '0.9rem' }}>{p.score} pts</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ============================================================================
   * 5. LIVE LEADERBOARD AFTER EVERY QUESTION + FINAL PODIUM
   * ============================================================================ */
  const isFinal = phase === 'final_leaderboard';
  const lastQ = questions[currentIdx];

  return (
    <div className="ez-mp-wrap">
      <div className="ez-card ez-animate-pop" style={{ maxWidth: 760, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div>
            <span className="ez-aqi-pill good">
              <Trophy size={13} /> {isFinal ? 'Final Podium · Saved Locally' : `Live Leaderboard after Q${currentIdx + 1}/${questions.length}`}
            </span>
            <h2 style={{ margin: '8px 0 0' }}>{isFinal ? '🏆 Final Multiplayer Standings' : '📊 Live Standings'}</h2>
          </div>
          {!isFinal ? (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className="ez-aqi-pill warn">Next Q in {pauseSec}s…</span>
              {isHost && (
                <button type="button" className="ez-btn ez-btn-primary ez-btn-sm" onClick={handleHostAdvanceNext}>
                  Next Question →
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              {isHost && (
                <button type="button" className="ez-btn ez-btn-primary ez-btn-sm" onClick={handleHostBackToLobby}>
                  <RefreshCw size={14} /> Play Again
                </button>
              )}
              <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={leaveRoom}>
                Exit to Standing
              </button>
            </div>
          )}
        </div>

        {!isFinal && lastQ && (
          <div className="ez-explanation-box ok" style={{ marginBottom: 14 }}>
            <strong>Correct Answer: Option {lastQ.correctAnswer}</strong> — {lastQ.options?.[lastQ.correctAnswer]}
          </div>
        )}

        <div className="ez-mp-lb-table">
          {leaderboard.map((p, idx) => (
            <div key={p.id} className={`ez-mp-lb-row${p.id === identity.id ? ' me' : ''}`}>
              <div className="ez-mp-lb-left">
                <span className={`ez-rank-badge r${idx + 1}`}>
                  {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                </span>
                <span className="ez-avatar-dot" style={{ background: p.color }}>{p.name[0]?.toUpperCase()}</span>
                <div>
                  <strong>{p.name} {p.id === identity.id ? '(You)' : ''}</strong>
                  <div className="ez-muted-copy" style={{ fontSize: '0.75rem' }}>
                    {p.correct}✓ · {p.wrong}✗ · {p.skipped} Skip · {p.accuracy}% Acc
                    {p.firstAnswerCount > 0 ? ` · ⚡ ${p.firstAnswerCount} First` : ''}
                  </div>
                </div>
              </div>
              <div className="ez-mp-lb-right">
                {!isFinal && (
                  <span className={`ez-aqi-pill ${p.lastOutcome === 'correct' ? 'good' : p.lastOutcome === 'wrong' ? 'danger' : 'info'}`}>
                    {p.lastOutcome === 'correct'
                      ? `+${p.lastDelta}${p.lastWasFirst ? ' ⚡1st!' : ''}`
                      : p.lastOutcome === 'wrong'
                        ? `${p.lastDelta}`
                        : '0 Skip'}
                  </span>
                )}
                <strong className="ez-mp-score">{p.score} pts</strong>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
