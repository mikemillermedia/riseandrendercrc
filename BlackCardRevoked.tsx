import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft, Crown, Flame, Users, Play, Plus, Share2,
  Trophy, Clock, CheckCircle2, XCircle, Zap, Copy, Check, Trash2
} from 'lucide-react';

interface BCRCard {
  id: string;
  category: string;
  card_type: 'correct' | 'majority';
  question: string;
  options: [string, string, string, string];
  correct_index?: number | null;
  is_custom?: boolean;
  user_id?: string;
}

interface BCRPlayer {
  id: string;
  name: string;
  avatar_url?: string;
  points: number;
}

interface FloatingReaction {
  id: string;
  emoji: string;
  label: string;
  sender: string;
  left: number;
}

const BUILTIN_DECK: BCRCard[] = [
  // CORRECT ANSWER CARDS
  {
    id: 'c1',
    category: 'movies',
    card_type: 'correct',
    question: 'In "Friday," what did Smokey say Craig got fired on his day off for stealing?',
    options: ['Boxes', 'Bicycles', 'CDs', 'Paper towels'],
    correct_index: 0,
  },
  {
    id: 'c2',
    category: 'music',
    card_type: 'correct',
    question: 'Which group sang the 1997 gospel classic "Stomp" with Kirk Franklin?',
    options: ["God's Property", 'The Family', '1 Nation Crew', 'Commissioned'],
    correct_index: 0,
  },
  {
    id: 'c3',
    category: 'tv',
    card_type: 'correct',
    question: 'On "Martin," what was Tommy\'s job?',
    options: ['He worked at the Boys & Girls Club', 'Nobody really knew', 'Auto mechanic', 'Radio producer'],
    correct_index: 1,
  },
  {
    id: 'c4',
    category: 'music',
    card_type: 'correct',
    question: 'Which legendary song plays the second everybody lines up at the family reunion?',
    options: ['Before I Let Go', 'Electric Slide', 'Swag Surfin', 'Wobble'],
    correct_index: 0,
  },
  {
    id: 'c5',
    category: 'tv',
    card_type: 'correct',
    question: 'In "The Fresh Prince of Bel-Air," what is Uncle Phil\'s actual first name?',
    options: ['Philip', 'Philemon', 'Phineas', 'Phyllis'],
    correct_index: 0,
  },
  {
    id: 'c6',
    category: 'church',
    card_type: 'correct',
    question: 'In the Bible, how many smooth stones did David pick up from the stream before facing Goliath?',
    options: ['One', 'Three', 'Five', 'Seven'],
    correct_index: 2,
  },
  {
    id: 'c7',
    category: 'growing up',
    card_type: 'correct',
    question: 'If you opened a blue Royal Dansk butter cookie tin at Grandma\'s house, what was actually inside?',
    options: ['Butter cookies', 'Sewing kit', 'Spare batteries', 'Church fans'],
    correct_index: 1,
  },
  {
    id: 'c8',
    category: 'movies',
    card_type: 'correct',
    question: 'In "Coming to America," what is the name of the fast food restaurant where Akeem works?',
    options: ["McDowell's", "McDaniel's", 'Zamunda Burger', "King's Grill"],
    correct_index: 0,
  },
  {
    id: 'c9',
    category: 'music',
    card_type: 'correct',
    question: 'Who sang the iconic 1995 R&B hit "Candy Rain"?',
    options: ['Soul for Real', 'Jodeci', 'Boyz II Men', '112'],
    correct_index: 0,
  },
  {
    id: 'c10',
    category: 'church',
    card_type: 'correct',
    question: 'Which gospel artist famously shouted "I almost let go!"?',
    options: ['Kurt Carr', 'Fred Hammond', 'Donnie McClurkin', 'Hezekiah Walker'],
    correct_index: 0,
  },

  // MAJORITY RULES CARDS
  {
    id: 'm1',
    category: 'cookout',
    card_type: 'majority',
    question: 'What is the #1 dish that instantly determines if the cookout was a success?',
    options: ['Baked Mac & Cheese', 'Ribs / Brisket', 'Potato Salad', 'Banana Pudding'],
  },
  {
    id: 'm2',
    category: 'growing up',
    card_type: 'majority',
    question: 'What was the scariest sentence to hear from your parents growing up?',
    options: [
      '"We got food at the house"',
      '"Don\'t touch nothing in this store"',
      '"I\'m not one of your little friends"',
      '"Wait till we get in the car"',
    ],
  },
  {
    id: 'm3',
    category: 'church',
    card_type: 'majority',
    question: 'When the pastor says "I\'m about to close," how much time is actually left?',
    options: ['5 minutes', '15 minutes', '30+ minutes', "He's just getting warmed up"],
  },
  {
    id: 'm4',
    category: 'cookout',
    card_type: 'majority',
    question: 'Sugar on grits: acceptable or instant card revocation?',
    options: ['Sugar & butter only', 'Cheese & salt only', 'Both are valid', 'No grits at all'],
  },
  {
    id: 'm5',
    category: 'growing up',
    card_type: 'majority',
    question: 'Which Saturday morning chore meant you weren\'t going outside anytime soon?',
    options: [
      'Waking up to gospel music blasting',
      'Smelling Pine-Sol & bleach at 7 AM',
      '"Take that chicken out the freezer"',
      'Ironing church clothes',
    ],
  },
  {
    id: 'm6',
    category: 'cookout',
    card_type: 'majority',
    question: 'Which side dish MUST NOT touch the other food on your plate?',
    options: ['Yams', 'Greens juice', 'Potato salad', 'Mac & cheese'],
  },
  {
    id: 'm7',
    category: 'tv',
    card_type: 'majority',
    question: 'Greatest Black sitcom of all time?',
    options: ['Martin', 'The Fresh Prince of Bel-Air', 'Living Single', 'The Cosby Show'],
  },
  {
    id: 'm8',
    category: 'church',
    card_type: 'majority',
    question: 'Which candy was guaranteed to be in Grandma\'s church purse?',
    options: ['Peppermints', 'Butterscotch', 'Strawberry bon bons', 'Life Savers'],
  },
  {
    id: 'm9',
    category: 'growing up',
    card_type: 'majority',
    question: 'How long does it actually take to leave a family gathering after saying "Alright, we\'re heading out"?',
    options: ['10 minutes', '30 minutes', '1 full hour', 'You end up eating a second plate'],
  },
  {
    id: 'm10',
    category: 'music',
    card_type: 'majority',
    question: 'Best cookout / road trip sing-along anthem?',
    options: [
      'Before I Let Go — Maze',
      'Outstanding — The Gap Band',
      'Return of the Mack — Mark Morrison',
      'Never Too Much — Luther Vandross',
    ],
  },
];

const DEBATE_REACTIONS = [
  { emoji: '🧢', label: 'Cap!' },
  { emoji: '😂', label: 'LOL' },
  { emoji: '👀', label: 'Sus' },
  { emoji: '🔥', label: 'Facts' },
  { emoji: '🙏🏾', label: 'Pray' },
];

const LETTERS = ['A', 'B', 'C', 'D'];
const ROUND_SECONDS = 12;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

// Subtle teal doodle pattern for the iconic Turquoise Box header
const BoxDoodleOverlay = () => (
  <svg
    className="absolute inset-0 w-full h-full opacity-[0.16] pointer-events-none select-none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <pattern id="bcr-doodles" width="120" height="120" patternUnits="userSpaceOnUse">
        {/* Afro Pick */}
        <path d="M22 14 v18 M26 14 v18 M30 14 v18 M34 14 v18 M20 32 h16 v7 c0 3 -3 5 -8 5 s-8 -2 -8 -5 z" fill="none" stroke="#083344" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        {/* Retro TV */}
        <rect x="74" y="18" width="28" height="20" rx="4" fill="none" stroke="#083344" strokeWidth="2.2" />
        <path d="M82 18 l-5 -7 M94 18 l5 -7 M79 38 l-2 5 M97 38 l2 5" stroke="#083344" strokeWidth="2" strokeLinecap="round" />
        {/* Speech Bubble */}
        <path d="M68 74 h30 a6 6 0 0 1 6 6 v14 a6 6 0 0 1 -6 6 h-16 l-8 8 v-8 h-6 a6 6 0 0 1 -6 -6 v-14 a6 6 0 0 1 6 -6 z" fill="none" stroke="#083344" strokeWidth="2.2" strokeLinejoin="round" />
        {/* Lightning Bolt */}
        <path d="M28 74 l-8 14 h7 l-3 14 l12 -17 h-7 z" fill="none" stroke="#083344" strokeWidth="2.2" strokeLinejoin="round" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#bcr-doodles)" />
  </svg>
);

interface Props {
  supabase: any;
  userId: string | null;
  familyMembers: any[];
  onBack: () => void;
}

export default function BlackCardRevoked({ supabase, userId, familyMembers, onBack }: Props) {
  const [view, setView] = useState<'menu' | 'multiplayer' | 'solo' | 'custom_deck'>('menu');

  const [customCards, setCustomCards] = useState<BCRCard[]>([]);
  const [openRooms, setOpenRooms] = useState<any[]>([]);
  const [soloLeaderboard, setSoloLeaderboard] = useState<any[]>([]);

  // Multiplayer Room State
  const [room, setRoom] = useState<any | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [deckFilter, setDeckFilter] = useState<'all' | 'classic' | 'family'>('all');
  const [startingPoints, setStartingPoints] = useState<number>(10);
  const [copiedCode, setCopiedCode] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(ROUND_SECONDS);
  const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([]);
  const [isSharingFeed, setIsSharingFeed] = useState(false);
  const [sharedSuccess, setSharedSuccess] = useState(false);
  const channelRef = useRef<any>(null);

  // Solo Mode State
  const [soloDeck, setSoloDeck] = useState<BCRCard[]>([]);
  const [soloIndex, setSoloIndex] = useState(0);
  const [soloPoints, setSoloPoints] = useState(5);
  const [soloCorrectCount, setSoloCorrectCount] = useState(0);
  const [soloPicked, setSoloPicked] = useState<number | null>(null);
  const [soloFinished, setSoloFinished] = useState(false);

  // Custom Card Form State
  const [newCardType, setNewCardType] = useState<'majority' | 'correct'>('majority');
  const [newQuestion, setNewQuestion] = useState('');
  const [newOptions, setNewOptions] = useState<[string, string, string, string]>(['', '', '', '']);
  const [newCorrectIdx, setNewCorrectIdx] = useState<number>(0);
  const [isSavingCard, setIsSavingCard] = useState(false);

  const currentUser = familyMembers.find(m => m.id === userId) || {
    id: userId || 'guest',
    first_name: 'Millerite',
    last_name: '',
    avatar_url: '',
  };

  const myDisplayName = `${currentUser.first_name || 'Millerite'}`.trim();

  const loadHubData = async () => {
    if (!supabase) return;
    const [cardsRes, roomsRes, scoresRes] = await Promise.all([
      supabase.from('bcr_custom_cards').select('*').order('created_at', { ascending: false }),
      supabase
        .from('bcr_rooms')
        .select('*')
        .in('status', ['lobby', 'playing'])
        .order('created_at', { ascending: false })
        .limit(8),
      supabase.from('bcr_solo_scores').select('*').order('best_score', { ascending: false }).limit(10),
    ]);

    if (cardsRes.data) {
      setCustomCards(
        cardsRes.data.map((c: any) => ({
          id: c.id,
          category: (c.category || 'miller family').toLowerCase(),
          card_type: c.card_type,
          question: c.question,
          options: c.options,
          correct_index: c.correct_index,
          is_custom: true,
          user_id: c.user_id,
        }))
      );
    }
    if (roomsRes.data) setOpenRooms(roomsRes.data);
    if (scoresRes.data) setSoloLeaderboard(scoresRes.data);
  };

  useEffect(() => {
    loadHubData();
  }, [supabase]);

  useEffect(() => {
    if (!supabase || !room?.id) return;

    const channel = supabase
      .channel(`bcr-room-${room.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bcr_rooms', filter: `id=eq.${room.id}` },
        (payload: any) => {
          if (payload.new) setRoom(payload.new);
        }
      )
      .on('broadcast', { event: 'reaction' }, ({ payload }: any) => {
        const id = `${Date.now()}-${Math.random()}`;
        setFloatingReactions(prev => [
          ...prev,
          { id, emoji: payload.emoji, label: payload.label, sender: payload.sender, left: 12 + Math.random() * 72 },
        ]);
        setTimeout(() => {
          setFloatingReactions(prev => prev.filter(r => r.id !== id));
        }, 2400);
      })
      .subscribe();

    channelRef.current = channel;
    return () => {
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [supabase, room?.id]);

  useEffect(() => {
    if (!room || room.status !== 'playing' || !room.round_started_at) {
      setTimeLeft(ROUND_SECONDS);
      return;
    }
    const tick = () => {
      const elapsed = Math.floor((Date.now() - new Date(room.round_started_at).getTime()) / 1000);
      setTimeLeft(Math.max(0, ROUND_SECONDS - elapsed));
    };
    tick();
    const interval = setInterval(tick, 300);
    return () => clearInterval(interval);
  }, [room?.status, room?.round_started_at, room?.current_round]);

  useEffect(() => {
    if (!room || room.status !== 'playing' || room.host_id !== userId) return;
    const players: BCRPlayer[] = room.players || [];
    const answers: Record<string, number> = room.answers || {};
    const allAnswered = players.length > 0 && players.every(p => answers[p.id] !== undefined);
    if (allAnswered || timeLeft === 0) resolveRound(room);
  }, [timeLeft, room?.answers, room?.status]);

  // --- MULTIPLAYER ACTIONS ---
  const buildDeck = (): BCRCard[] => {
    let pool: BCRCard[] = [];
    if (deckFilter === 'classic') pool = [...BUILTIN_DECK];
    else if (deckFilter === 'family') pool = customCards.length > 0 ? [...customCards] : [...BUILTIN_DECK];
    else pool = [...customCards, ...BUILTIN_DECK];
    return shuffle(pool);
  };

  const handleCreateRoom = async () => {
    if (!supabase || !userId) return;
    const code = generateRoomCode();
    const initialPlayers: BCRPlayer[] = [
      { id: userId, name: myDisplayName, avatar_url: currentUser.avatar_url || '', points: startingPoints },
    ];
    const { data, error } = await supabase
      .from('bcr_rooms')
      .insert([{
        code,
        host_id: userId,
        status: 'lobby',
        deck_filter: deckFilter,
        starting_points: startingPoints,
        current_round: 0,
        deck: buildDeck(),
        players: initialPlayers,
        answers: {},
      }])
      .select()
      .single();

    if (error) {
      alert('Could not create room: ' + error.message);
      return;
    }
    setSharedSuccess(false);
    setRoom(data);
    setView('multiplayer');
  };

  const handleJoinRoom = async (codeOverride?: string) => {
    const code = (codeOverride || joinCode).trim().toUpperCase();
    if (!code || !supabase || !userId) return;

    const { data: existing, error } = await supabase
      .from('bcr_rooms')
      .select('*')
      .eq('code', code)
      .single();

    if (error || !existing) {
      alert('Room not found. Double-check the 4-letter code.');
      return;
    }

    const players: BCRPlayer[] = existing.players || [];
    let updatedPlayers = players;
    if (!players.some(p => p.id === userId)) {
      updatedPlayers = [
        ...players,
        { id: userId, name: myDisplayName, avatar_url: currentUser.avatar_url || '', points: existing.starting_points || 10 },
      ];
      await supabase.from('bcr_rooms').update({ players: updatedPlayers }).eq('id', existing.id);
    }

    setSharedSuccess(false);
    setRoom({ ...existing, players: updatedPlayers });
    setView('multiplayer');
  };

  const handleStartGame = async () => {
    if (!room || !supabase) return;
    await supabase
      .from('bcr_rooms')
      .update({
        status: 'playing',
        current_round: 0,
        answers: {},
        last_round_result: null,
        round_started_at: new Date().toISOString(),
      })
      .eq('id', room.id);
  };

  const handleSubmitAnswer = async (optionIdx: number) => {
    if (!room || !supabase || !userId || room.status !== 'playing') return;
    if (room.answers?.[userId] !== undefined) return;

    const { data: fresh } = await supabase.from('bcr_rooms').select('answers').eq('id', room.id).single();
    const mergedAnswers = { ...(fresh?.answers || {}), [userId]: optionIdx };
    await supabase.from('bcr_rooms').update({ answers: mergedAnswers }).eq('id', room.id);
  };

  const resolveRound = async (currentRoom: any, tieBreakWinner?: number) => {
    if (!supabase) return;
    const card: BCRCard = currentRoom.deck[currentRoom.current_round];
    const players: BCRPlayer[] = currentRoom.players || [];
    const answers: Record<string, number> = currentRoom.answers || {};

    let winningIndex: number | null = null;
    const counts = [0, 0, 0, 0];
    Object.values(answers).forEach((idx: any) => {
      if (typeof idx === 'number' && idx >= 0 && idx < 4) counts[idx]++;
    });

    if (card.card_type === 'correct') {
      winningIndex = card.correct_index ?? 0;
    } else if (tieBreakWinner !== undefined) {
      winningIndex = tieBreakWinner;
    } else {
      const maxVotes = Math.max(...counts);
      if (maxVotes === 0) {
        winningIndex = -1;
      } else {
        const leaders = counts.map((c, idx) => (c === maxVotes ? idx : -1)).filter(idx => idx !== -1);
        if (leaders.length > 1) {
          await supabase
            .from('bcr_rooms')
            .update({ status: 'tiebreaker', last_round_result: { tiedOptions: leaders, counts } })
            .eq('id', currentRoom.id);
          return;
        }
        winningIndex = leaders[0];
      }
    }

    const losers: string[] = [];
    const updatedPlayers = players.map(p => {
      const isCorrect = winningIndex !== -1 && answers[p.id] === winningIndex;
      if (!isCorrect) {
        losers.push(p.id);
        return { ...p, points: Math.max(0, p.points - 1) };
      }
      return p;
    });

    const someoneRevoked = updatedPlayers.some(p => p.points <= 0);
    const outOfCards = currentRoom.current_round + 1 >= currentRoom.deck.length;

    await supabase
      .from('bcr_rooms')
      .update({
        players: updatedPlayers,
        status: someoneRevoked || outOfCards ? 'finished' : 'reveal',
        last_round_result: { winningIndex, counts, losers, wasTieBreak: tieBreakWinner !== undefined },
      })
      .eq('id', currentRoom.id);
  };

  const handleNextRound = async () => {
    if (!room || !supabase) return;
    await supabase
      .from('bcr_rooms')
      .update({
        status: 'playing',
        current_round: room.current_round + 1,
        answers: {},
        last_round_result: null,
        round_started_at: new Date().toISOString(),
      })
      .eq('id', room.id);
  };

  const handlePlayAgain = async () => {
    if (!room || !supabase) return;
    const resetPlayers = (room.players || []).map((p: BCRPlayer) => ({
      ...p,
      points: room.starting_points || 10,
    }));
    await supabase
      .from('bcr_rooms')
      .update({
        status: 'playing',
        current_round: 0,
        deck: buildDeck(),
        players: resetPlayers,
        answers: {},
        last_round_result: null,
        round_started_at: new Date().toISOString(),
      })
      .eq('id', room.id);
    setSharedSuccess(false);
  };

  const sendDebateReaction = (emoji: string, label: string) => {
    if (!channelRef.current) return;
    const payload = { emoji, label, sender: myDisplayName };
    channelRef.current.send({ type: 'broadcast', event: 'reaction', payload });
    const id = `${Date.now()}-${Math.random()}`;
    setFloatingReactions(prev => [
      ...prev,
      { id, emoji, label, sender: myDisplayName, left: 12 + Math.random() * 72 },
    ]);
    setTimeout(() => {
      setFloatingReactions(prev => prev.filter(r => r.id !== id));
    }, 2400);
  };

  const handleShareToFeed = async () => {
    if (!supabase || !userId || !room) return;
    setIsSharingFeed(true);
    try {
      const sorted = [...(room.players || [])].sort((a: BCRPlayer, b: BCRPlayer) => b.points - a.points);
      const revoked = sorted.filter((p: BCRPlayer) => p.points <= 0);
      const winner = sorted[0];

      const lines = [
        `🃏 Black Card Revoked — Millerites Edition!`,
        revoked.length > 0
          ? `🚫 REVOKED: ${revoked.map((p: BCRPlayer) => p.name).join(', ')}`
          : `🏆 Winner: ${winner?.name} (${winner?.points} pts)`,
        '',
        'Final Standings:',
        ...sorted.map((p: BCRPlayer, i: number) =>
          `${i === 0 ? '👑' : p.points <= 0 ? '🚫' : '•'} ${p.name}: ${p.points} pts`
        ),
      ];

      const { error } = await supabase
        .from('community_posts')
        .insert([{ user_id: userId, content: lines.join('\n'), media_url: '' }]);
      if (error) throw error;
      setSharedSuccess(true);
    } catch (err: any) {
      alert('Could not post to feed: ' + err.message);
    } finally {
      setIsSharingFeed(false);
    }
  };

  // --- SOLO MODE ACTIONS ---
  const startSoloGame = () => {
    const triviaPool = shuffle([
      ...customCards.filter(c => c.card_type === 'correct'),
      ...BUILTIN_DECK.filter(c => c.card_type === 'correct'),
    ]).slice(0, 5);
    setSoloDeck(triviaPool);
    setSoloIndex(0);
    setSoloPoints(5);
    setSoloCorrectCount(0);
    setSoloPicked(null);
    setSoloFinished(false);
    setView('solo');
  };

  const handleSoloPick = async (idx: number) => {
    if (soloPicked !== null) return;
    setSoloPicked(idx);
    const card = soloDeck[soloIndex];
    const isRight = idx === card.correct_index;
    const nextPoints = isRight ? soloPoints : Math.max(0, soloPoints - 1);
    const nextCorrect = isRight ? soloCorrectCount + 1 : soloCorrectCount;

    setSoloPoints(nextPoints);
    setSoloCorrectCount(nextCorrect);

    setTimeout(async () => {
      if (soloIndex + 1 >= soloDeck.length || nextPoints <= 0) {
        setSoloFinished(true);
        if (supabase && userId) {
          const existing = soloLeaderboard.find(s => s.user_id === userId);
          const survived = nextPoints > 0;
          await supabase.from('bcr_solo_scores').upsert(
            {
              user_id: userId,
              best_score: Math.max(existing?.best_score || 0, nextCorrect),
              current_streak: survived ? (existing?.current_streak || 0) + 1 : 0,
              games_played: (existing?.games_played || 0) + 1,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'user_id' }
          );
          loadHubData();
        }
      } else {
        setSoloIndex(prev => prev + 1);
        setSoloPicked(null);
      }
    }, 1100);
  };

  // --- CUSTOM DECK ACTIONS ---
  const handleSaveCustomCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !userId || !newQuestion.trim() || newOptions.some(o => !o.trim())) return;
    setIsSavingCard(true);
    try {
      const { error } = await supabase.from('bcr_custom_cards').insert([
        {
          user_id: userId,
          category: 'miller family',
          card_type: newCardType,
          question: newQuestion.trim(),
          options: newOptions.map(o => o.trim()),
          correct_index: newCardType === 'correct' ? newCorrectIdx : null,
        },
      ]);
      if (error) throw error;
      setNewQuestion('');
      setNewOptions(['', '', '', '']);
      await loadHubData();
    } catch (err: any) {
      alert('Error saving card: ' + err.message);
    } finally {
      setIsSavingCard(false);
    }
  };

  const handleDeleteCustomCard = async (id: string) => {
    if (!confirm('Delete this Miller Family card?')) return;
    await supabase.from('bcr_custom_cards').delete().eq('id', id);
    loadHubData();
  };

  // Matte Black & Turquoise VIP Card
  const renderVipCard = (player: BCRPlayer, maxPts: number, isHost = false) => {
    const isRevoked = player.points <= 0;
    return (
      <div
        key={player.id}
        className={`relative overflow-hidden rounded-2xl p-3.5 border transition-all ${
          isRevoked
            ? 'bg-[#1a1a1a] border-red-500/70 opacity-85'
            : 'bg-[#1c1c1c] border-[#42D4D4]/35 shadow-lg'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-full bg-[#42D4D4]/20 border border-[#42D4D4]/50 overflow-hidden flex items-center justify-center text-[10px] font-black text-[#42D4D4] shrink-0">
              {player.avatar_url ? (
                <img src={player.avatar_url} className="w-full h-full object-cover" />
              ) : (
                player.name?.[0] || 'M'
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-white truncate flex items-center gap-1">
                {player.name}
                {isHost && <Crown size={11} className="text-[#42D4D4] shrink-0" />}
              </p>
              <p className="text-[9px] font-bold uppercase tracking-widest text-white/45">
                Black Card
              </p>
            </div>
          </div>
          <span className={`text-sm font-black ${isRevoked ? 'text-red-500' : 'text-[#42D4D4]'}`}>
            {player.points}
          </span>
        </div>

        {/* Turquoise Point Notches */}
        <div className="flex gap-1">
          {Array.from({ length: maxPts }).map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                idx < player.points ? 'bg-[#42D4D4]' : 'bg-white/10'
              }`}
            />
          ))}
        </div>

        {isRevoked && (
          <div className="absolute inset-0 bg-black/65 flex items-center justify-center pointer-events-none">
            <span className="border-2 border-red-500 text-red-500 font-black uppercase tracking-widest text-xs px-3 py-1 rounded -rotate-12 bg-black/90 shadow-lg">
              REVOKED
            </span>
          </div>
        )}
      </div>
    );
  };

  // ==================== VIEW 1: MAIN MENU ====================
  if (view === 'menu') {
    return (
      <div className="max-w-4xl mx-auto bg-[#121212] text-white rounded-[32px] p-4 sm:p-7 shadow-2xl space-y-6 animate-in fade-in duration-300 relative z-10 border border-white/10">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/75 hover:text-white bg-white/10 hover:bg-white/15 px-4 py-2 rounded-full transition-colors"
        >
          <ArrowLeft size={14} /> Back to Games
        </button>

        {/* ICONIC TURQUOISE BOX + PREVIEW WHITE CARD HERO */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          {/* Turquoise Box */}
          <div className="md:col-span-7 bg-[#42D4D4] text-[#111111] rounded-[24px] p-6 sm:p-8 relative overflow-hidden shadow-xl flex flex-col justify-between min-h-[220px]">
            <BoxDoodleOverlay />
            <div className="relative z-10 space-y-1">
              <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-[0.95]">
                Black Card
                <br />
                Revoked
              </h1>
            </div>
            <div className="relative z-10 mt-6 space-y-0.5">
              <p className="text-lg sm:text-xl font-extrabold tracking-tight">
                Original flavor.
              </p>
              <p className="text-[11px] font-black uppercase tracking-[0.2em] text-black/75">
                MILLERITES EDITION
              </p>
            </div>
          </div>

          {/* Mini White Playing Card Preview */}
          <div className="md:col-span-5 bg-[#FAFAFA] text-[#111111] rounded-[24px] p-6 shadow-xl flex flex-col justify-between min-h-[220px]">
            <div className="space-y-2.5">
              <p className="text-xs font-extrabold tracking-tight text-black">
                Answer the question:
              </p>
              <p className="text-sm font-medium text-neutral-700 leading-snug">
                Start with 10 points. Answer Correct Answer &amp; Majority Rules culture cards before time runs out. Hit 0 and get stamped <strong className="text-red-600">REVOKED</strong>.
              </p>
            </div>
            <div className="flex items-center justify-between pt-5 mt-4 border-t border-black/10">
              <Zap size={18} className="fill-black text-black" />
              <span className="bg-[#111111] text-white text-[11px] font-bold px-3.5 py-1 tracking-wide lowercase">
                millerites
              </span>
            </div>
          </div>
        </div>

        {/* MODE GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Live Multiplayer Card */}
          <div className="bg-[#1C1C1C] border border-white/10 rounded-[24px] p-6 space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#42D4D4] text-[#111111] flex items-center justify-center shrink-0">
                <Users size={18} />
              </span>
              <div>
                <h2 className="text-base font-black text-white">Live Family Room</h2>
                <p className="text-xs text-white/55">Play together in real time on your phones</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 bg-black/40 p-3 rounded-xl border border-white/10">
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-white/45 mb-1">Deck</label>
                <select
                  value={deckFilter}
                  onChange={(e) => setDeckFilter(e.target.value as any)}
                  className="w-full bg-[#242424] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
                >
                  <option value="all">All Cards ({BUILTIN_DECK.length + customCards.length})</option>
                  <option value="classic">Classic ({BUILTIN_DECK.length})</option>
                  <option value="family">Miller Family ({customCards.length})</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-white/45 mb-1">Card Points</label>
                <select
                  value={startingPoints}
                  onChange={(e) => setStartingPoints(Number(e.target.value))}
                  className="w-full bg-[#242424] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
                >
                  <option value={10}>10 pts (Classic)</option>
                  <option value={5}>5 pts (Quick)</option>
                  <option value={3}>3 pts (Sudden Death)</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCreateRoom}
              className="w-full bg-[#42D4D4] hover:bg-[#34c4c4] text-[#111111] font-black py-3 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
            >
              <Play size={14} className="fill-[#111111]" /> Host New Room
            </button>

            <div className="flex gap-2 pt-2 border-t border-white/10">
              <input
                type="text"
                maxLength={4}
                placeholder="4-letter room code..."
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                className="flex-1 bg-black/50 border border-white/15 rounded-xl px-3.5 py-2 text-xs font-black uppercase tracking-widest text-white placeholder:tracking-normal placeholder:font-medium placeholder:text-white/35"
              />
              <button
                type="button"
                onClick={() => handleJoinRoom()}
                disabled={joinCode.trim().length < 4}
                className="bg-[#FFFFFF] hover:bg-neutral-200 text-[#111111] font-black px-5 py-2 rounded-xl text-xs disabled:opacity-35 transition-colors"
              >
                Join
              </button>
            </div>

            {openRooms.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-white/45">
                  Active Family Rooms
                </p>
                {openRooms.map(r => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleJoinRoom(r.code)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-black/40 hover:bg-[#42D4D4]/15 border border-white/10 text-left transition-colors"
                  >
                    <span className="text-xs font-black text-white tracking-wider">
                      Room {r.code}{' '}
                      <span className="text-[10px] font-semibold text-white/50 tracking-normal">
                        • {(r.players || []).length} players
                      </span>
                    </span>
                    <span className="text-[10px] font-extrabold text-[#42D4D4] uppercase">Join →</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Solo Mode + Custom Deck Column */}
          <div className="space-y-5">
            <div className="bg-[#1C1C1C] border border-white/10 rounded-[24px] p-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#A3E635] text-[#111111] flex items-center justify-center shrink-0">
                  <Zap size={18} className="fill-[#111111]" />
                </span>
                <div>
                  <h2 className="text-base font-black text-white">Solo Quick Challenge</h2>
                  <p className="text-xs text-white/55">5 rapid-fire cards &amp; streak leaderboard</p>
                </div>
              </div>
              <button
                type="button"
                onClick={startSoloGame}
                className="w-full bg-[#FFFFFF] hover:bg-neutral-200 text-[#111111] font-black py-3 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
              >
                <Flame size={14} /> Play Solo (5 Cards)
              </button>

              {soloLeaderboard.length > 0 && (
                <div className="pt-2 border-t border-white/10 space-y-1.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-white/45 flex items-center gap-1">
                    <Trophy size={11} className="text-[#42D4D4]" /> Family Streak Leaders
                  </p>
                  {soloLeaderboard.slice(0, 4).map((row, idx) => {
                    const member = familyMembers.find(m => m.id === row.user_id);
                    return (
                      <div key={row.id} className="flex items-center justify-between text-xs py-1">
                        <span className="font-bold text-white">
                          {idx + 1}. {member?.first_name || 'Millerite'}
                        </span>
                        <span className="text-[11px] font-bold text-white/60">
                          Best {row.best_score}/5 • 🔥 {row.current_streak}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-[#1C1C1C] border border-white/10 rounded-[24px] p-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-black text-white">Miller Family Custom Deck</h2>
                <p className="text-xs text-white/55 mt-0.5">
                  {customCards.length} inside-joke cards added by the family
                </p>
              </div>
              <button
                type="button"
                onClick={() => setView('custom_deck')}
                className="bg-[#42D4D4] hover:bg-[#34c4c4] text-[#111111] text-xs font-black px-4 py-2.5 rounded-xl flex items-center gap-1.5 shrink-0"
              >
                <Plus size={14} /> Add Cards
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== VIEW 2: CUSTOM MILLER FAMILY DECK ====================
  if (view === 'custom_deck') {
    return (
      <div className="max-w-3xl mx-auto bg-[#121212] text-white rounded-[32px] p-5 sm:p-7 shadow-2xl space-y-5 animate-in fade-in duration-300 relative z-10 border border-white/10">
        <button
          type="button"
          onClick={() => setView('menu')}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/75 hover:text-white bg-white/10 px-4 py-2 rounded-full"
        >
          <ArrowLeft size={14} /> Back to Menu
        </button>

        <form
          onSubmit={handleSaveCustomCard}
          className="bg-[#FAFAFA] text-[#111111] rounded-[24px] p-6 shadow-xl space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black">Create a Miller Family Card</h2>
            <span className="bg-[#111111] text-white text-[10px] font-bold px-3 py-1 lowercase">
              miller family
            </span>
          </div>

          <div className="flex gap-2">
            {(['majority', 'correct'] as const).map(type => (
              <button
                key={type}
                type="button"
                onClick={() => setNewCardType(type)}
                className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${
                  newCardType === type
                    ? 'bg-[#111111] text-white'
                    : 'bg-neutral-200 text-neutral-600 hover:bg-neutral-300'
                }`}
              >
                {type === 'majority' ? 'Majority Rules (Opinion)' : 'Correct Answer (Trivia)'}
              </button>
            ))}
          </div>

          <textarea
            rows={2}
            required
            placeholder="e.g. Who is most likely to show up late to Thanksgiving dinner?"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            className="w-full bg-[#FFFFFF] border border-neutral-300 rounded-xl px-4 py-3 text-sm font-medium text-[#111111] focus:outline-none focus:border-black"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {LETTERS.map((letter, idx) => (
              <div key={letter} className="flex items-center gap-2">
                {newCardType === 'correct' && (
                  <input
                    type="radio"
                    name="correctOption"
                    checked={newCorrectIdx === idx}
                    onChange={() => setNewCorrectIdx(idx)}
                    className="accent-black"
                    title="Mark as correct answer"
                  />
                )}
                <input
                  type="text"
                  required
                  placeholder={`Option ${letter}`}
                  value={newOptions[idx]}
                  onChange={(e) => {
                    const copy = [...newOptions] as [string, string, string, string];
                    copy[idx] = e.target.value;
                    setNewOptions(copy);
                  }}
                  className="flex-1 bg-[#FFFFFF] border border-neutral-300 rounded-xl px-3 py-2 text-xs font-semibold text-[#111111] focus:outline-none focus:border-black"
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={isSavingCard}
            className="w-full bg-[#42D4D4] hover:bg-[#34c4c4] text-[#111111] font-black py-3 rounded-xl text-xs uppercase tracking-wider disabled:opacity-40"
          >
            {isSavingCard ? 'Saving Card...' : 'Save to Miller Family Deck'}
          </button>
        </form>

        <div className="space-y-2.5">
          {customCards.map(card => (
            <div
              key={card.id}
              className="bg-[#1C1C1C] border border-white/10 rounded-2xl p-4 flex items-start justify-between gap-3"
            >
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#42D4D4]">
                  {card.card_type === 'majority' ? 'Majority Rules' : 'Correct Answer'}
                </span>
                <p className="text-sm font-bold text-white mt-0.5">{card.question}</p>
                <p className="text-xs text-white/55 mt-1">
                  {card.options.map((o, i) => `${LETTERS[i]}. ${o}`).join('  •  ')}
                </p>
              </div>
              {card.user_id === userId && (
                <button
                  type="button"
                  onClick={() => handleDeleteCustomCard(card.id)}
                  className="text-white/35 hover:text-red-400 p-1"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==================== VIEW 3: SOLO MODE ====================
  if (view === 'solo') {
    const card = soloDeck[soloIndex];
    return (
      <div className="max-w-xl mx-auto bg-[#121212] text-white rounded-[32px] p-5 sm:p-7 shadow-2xl space-y-5 animate-in fade-in duration-300 relative z-10 border border-white/10">
        <button
          type="button"
          onClick={() => setView('menu')}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/75 hover:text-white bg-white/10 px-4 py-2 rounded-full"
        >
          <ArrowLeft size={14} /> Exit Solo
        </button>

        {renderVipCard(
          { id: userId || 'me', name: myDisplayName, avatar_url: currentUser.avatar_url, points: soloPoints },
          5
        )}

        {soloFinished ? (
          <div className="bg-[#FAFAFA] text-[#111111] rounded-[24px] p-8 text-center shadow-xl space-y-4">
            <h2 className="text-2xl font-black">
              {soloPoints > 0 ? 'Card Still Intact! 👑' : 'Black Card REVOKED! 🚫'}
            </h2>
            <p className="text-sm text-neutral-600 font-semibold">
              You got <strong>{soloCorrectCount} / {soloDeck.length}</strong> right and finished with{' '}
              <strong>{soloPoints} points</strong>.
            </p>
            <div className="flex gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={startSoloGame}
                className="bg-[#42D4D4] text-[#111111] font-black px-6 py-3 rounded-xl text-xs uppercase tracking-wider"
              >
                Play Again
              </button>
              <button
                type="button"
                onClick={() => setView('menu')}
                className="bg-[#111111] text-white font-bold px-6 py-3 rounded-xl text-xs uppercase tracking-wider"
              >
                Menu
              </button>
            </div>
          </div>
        ) : card ? (
          /* AUTHENTIC WHITE PLAYING CARD */
          <div className="bg-[#FAFAFA] text-[#111111] rounded-[24px] p-6 sm:p-8 shadow-2xl flex flex-col justify-between min-h-[380px]">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold tracking-tight text-black">
                  Answer the question:
                </span>
                <span className="text-[11px] font-bold text-neutral-400">
                  {soloIndex + 1} / {soloDeck.length}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold text-neutral-800 leading-snug">
                {card.question}
              </h3>

              <div className="space-y-2 pt-1">
                {card.options.map((opt, idx) => {
                  const isSelected = soloPicked === idx;
                  const isRight = idx === card.correct_index;
                  let style = 'bg-[#FFFFFF] hover:bg-[#42D4D4]/20 border-neutral-200 text-[#111111]';
                  if (soloPicked !== null) {
                    if (isRight) style = 'bg-emerald-500/20 border-emerald-600 text-emerald-950';
                    else if (isSelected) style = 'bg-red-500/20 border-red-500 text-red-950';
                    else style = 'bg-neutral-100 border-neutral-200 text-neutral-400';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={soloPicked !== null}
                      onClick={() => handleSoloPick(idx)}
                      className={`w-full text-left px-4 py-3 rounded-xl border font-semibold text-sm flex items-center gap-3 transition-all ${style}`}
                    >
                      <span className="font-black text-[#111111]">{LETTERS[idx]}.</span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Card Footer: Lightning Bolt + Black Category Pill */}
            <div className="flex items-center justify-between pt-6 mt-6 border-t border-black/10">
              <Zap size={20} className="fill-black text-black" />
              <span className="bg-[#111111] text-white text-xs font-bold px-4 py-1 tracking-wide lowercase">
                {card.category}
              </span>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  // ==================== VIEW 4: LIVE MULTIPLAYER ROOM ====================
  if (!room) return null;
  const isHost = room.host_id === userId;
  const players: BCRPlayer[] = room.players || [];
  const currentCard: BCRCard | undefined = room.deck?.[room.current_round];
  const myAnswer = userId ? room.answers?.[userId] : undefined;
  const result = room.last_round_result;

  return (
    <div className="max-w-4xl mx-auto bg-[#121212] text-white rounded-[32px] p-4 sm:p-7 shadow-2xl space-y-5 animate-in fade-in duration-300 relative z-10 border border-white/10">
      {/* Floating Live Debate Reactions Overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {floatingReactions.map(r => (
          <div
            key={r.id}
            style={{ left: `${r.left}%` }}
            className="absolute bottom-24 animate-bounce bg-[#42D4D4] text-[#111111] px-3.5 py-1.5 rounded-full text-xs font-black shadow-xl flex items-center gap-1.5"
          >
            <span className="text-base">{r.emoji}</span>
            <span>{r.sender}: {r.label}</span>
          </div>
        ))}
      </div>

      {/* Top Room Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => { setRoom(null); setView('menu'); loadHubData(); }}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/75 hover:text-white bg-white/10 px-4 py-2 rounded-full"
        >
          <ArrowLeft size={14} /> Leave Room
        </button>

        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(room.code);
            setCopiedCode(true);
            setTimeout(() => setCopiedCode(false), 1800);
          }}
          className="inline-flex items-center gap-2 bg-[#42D4D4] text-[#111111] px-4 py-2 rounded-full text-xs font-black tracking-widest shadow-md"
        >
          CODE: {room.code}
          {copiedCode ? <Check size={13} /> : <Copy size={13} />}
        </button>
      </div>

      {/* Players VIP Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {players.map(p => renderVipCard(p, room.starting_points || 10, p.id === room.host_id))}
      </div>

      {/* PHASE: LOBBY */}
      {room.status === 'lobby' && (
        <div className="bg-[#42D4D4] text-[#111111] rounded-[24px] p-8 text-center shadow-xl space-y-4 relative overflow-hidden">
          <BoxDoodleOverlay />
          <div className="relative z-10 space-y-4">
            <h2 className="text-3xl font-black tracking-tight">Waiting for the Family...</h2>
            <p className="text-xs sm:text-sm font-bold text-black/75 max-w-md mx-auto">
              Share code <strong className="bg-black text-white px-2 py-0.5 rounded tracking-widest">{room.code}</strong> or tell everyone to tap{' '}
              <strong>Games → Black Card Revoked</strong> to join.
            </p>
            {isHost ? (
              <button
                type="button"
                onClick={handleStartGame}
                className="bg-[#111111] hover:bg-neutral-800 text-white font-black uppercase tracking-wider px-8 py-3.5 rounded-xl text-xs shadow-lg"
              >
                Start Game ({players.length} {players.length === 1 ? 'Player' : 'Players'})
              </button>
            ) : (
              <p className="text-xs font-black uppercase tracking-widest animate-pulse">
                Waiting for the Host to start...
              </p>
            )}
          </div>
        </div>
      )}

      {/* PHASE: PLAYING / TIEBREAKER / REVEAL — AUTHENTIC WHITE PLAYING CARD */}
      {(room.status === 'playing' || room.status === 'tiebreaker' || room.status === 'reveal') && currentCard && (
        <div className="bg-[#FAFAFA] text-[#111111] rounded-[28px] p-6 sm:p-8 shadow-2xl space-y-5">
          {/* Card Header + Timer */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-extrabold tracking-tight text-black">
              {currentCard.card_type === 'majority'
                ? 'Majority rules — answer the question:'
                : 'Answer the question:'}
            </span>

            {room.status === 'playing' && (
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-full ${
                  timeLeft <= 4 ? 'bg-red-500 text-white animate-pulse' : 'bg-[#111111] text-[#42D4D4]'
                }`}
              >
                <Clock size={13} /> {timeLeft}s
              </span>
            )}
          </div>

          {/* Countdown Bar */}
          {room.status === 'playing' && (
            <div className="w-full h-1.5 bg-neutral-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  timeLeft <= 4 ? 'bg-red-500' : 'bg-[#42D4D4]'
                }`}
                style={{ width: `${(timeLeft / ROUND_SECONDS) * 100}%` }}
              />
            </div>
          )}

          <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 leading-snug">
            {currentCard.question}
          </h2>

          {/* Host Tie-Breaker Banner */}
          {room.status === 'tiebreaker' && (
            <div className="bg-[#42D4D4]/25 border-2 border-[#42D4D4] rounded-2xl p-4 flex items-center gap-3">
              <Crown size={20} className="text-black shrink-0" />
              <div className="text-xs text-black">
                <p className="font-black uppercase tracking-wider">Majority Rules Tie!</p>
                <p className="font-medium mt-0.5">
                  {isHost
                    ? 'Tap one of the highlighted tied answers below to make the final call.'
                    : 'Waiting on the Host to break the tie...'}
                </p>
              </div>
            </div>
          )}

          {/* Answer Options A-D */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentCard.options.map((opt, idx) => {
              const isMyPick = myAnswer === idx;
              const isWinner = room.status === 'reveal' && result?.winningIndex === idx;
              const isTiedChoice = room.status === 'tiebreaker' && result?.tiedOptions?.includes(idx);
              const voteCount = result?.counts?.[idx] || 0;
              const voters = players.filter(p => room.answers?.[p.id] === idx);

              let btnStyle = 'bg-[#FFFFFF] hover:bg-[#42D4D4]/20 border-neutral-200 text-[#111111]';
              if (room.status === 'playing' && isMyPick) {
                btnStyle = 'bg-[#42D4D4]/30 border-[#111111] text-[#111111] ring-2 ring-[#42D4D4]';
              } else if (room.status === 'tiebreaker') {
                btnStyle = isTiedChoice
                  ? 'bg-[#42D4D4]/30 border-black text-[#111111] hover:bg-[#42D4D4]/50'
                  : 'bg-neutral-100 border-neutral-200 text-neutral-400';
              } else if (room.status === 'reveal') {
                btnStyle = isWinner
                  ? 'bg-emerald-500/20 border-emerald-600 text-emerald-950'
                  : isMyPick
                  ? 'bg-red-500/20 border-red-500 text-red-950'
                  : 'bg-neutral-100 border-neutral-200 text-neutral-400';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={
                    (room.status === 'playing' && myAnswer !== undefined) ||
                    (room.status === 'tiebreaker' && (!isHost || !isTiedChoice)) ||
                    room.status === 'reveal'
                  }
                  onClick={() => {
                    if (room.status === 'playing') handleSubmitAnswer(idx);
                    else if (room.status === 'tiebreaker' && isHost && isTiedChoice) {
                      resolveRound(room, idx);
                    }
                  }}
                  className={`text-left p-4 rounded-xl border transition-all flex flex-col gap-2 ${btnStyle}`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-black text-sm text-[#111111] shrink-0">{LETTERS[idx]}.</span>
                    <span className="font-semibold text-sm flex-1">{opt}</span>
                    {room.status === 'reveal' && isWinner && (
                      <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                    )}
                    {room.status === 'reveal' && !isWinner && isMyPick && (
                      <XCircle size={18} className="text-red-500 shrink-0" />
                    )}
                  </div>

                  {room.status === 'reveal' && voters.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pl-6">
                      {voters.map(v => (
                        <span
                          key={v.id}
                          className="text-[10px] font-bold bg-black/10 px-2 py-0.5 rounded-full text-black"
                        >
                          {v.name}
                        </span>
                      ))}
                      <span className="text-[10px] font-bold text-neutral-500 ml-auto">
                        {voteCount} vote{voteCount === 1 ? '' : 's'}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {room.status === 'playing' && (
            <p className="text-center text-xs text-neutral-500 font-semibold">
              {Object.keys(room.answers || {}).length} of {players.length} locked in
              {myAnswer !== undefined ? ' • Answer locked! Waiting for flip...' : ''}
            </p>
          )}

          {/* Reveal Reactions + Next Card */}
          {room.status === 'reveal' && (
            <div className="pt-3 border-t border-black/10 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 flex-wrap justify-center">
                {DEBATE_REACTIONS.map(r => (
                  <button
                    key={r.label}
                    type="button"
                    onClick={() => sendDebateReaction(r.emoji, r.label)}
                    className="bg-neutral-200/80 hover:bg-[#42D4D4]/40 active:scale-95 px-3 py-1.5 rounded-full text-xs font-bold text-black flex items-center gap-1 transition-all"
                  >
                    <span>{r.emoji}</span>
                    <span className="text-[11px]">{r.label}</span>
                  </button>
                ))}
              </div>

              {isHost ? (
                <button
                  type="button"
                  onClick={handleNextRound}
                  className="bg-[#111111] hover:bg-neutral-800 text-white font-black uppercase tracking-wider px-6 py-2.5 rounded-full text-xs shrink-0"
                >
                  Next Card →
                </button>
              ) : (
                <span className="text-xs text-neutral-500 font-semibold">Waiting for Host...</span>
              )}
            </div>
          )}

          {/* Signature Bottom Card Footer: Lightning Bolt + Solid Black Category Pill */}
          <div className="flex items-center justify-between pt-4 border-t border-black/10">
            <div className="flex items-center gap-2">
              <Zap size={20} className="fill-black text-black" />
              <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400">
                {currentCard.card_type === 'majority' ? 'Majority Rules' : 'Correct Answer'}
              </span>
            </div>
            <span className="bg-[#111111] text-white text-xs font-bold px-4 py-1 tracking-wide lowercase">
              {currentCard.category}
            </span>
          </div>
        </div>
      )}

      {/* PHASE: FINISHED */}
      {room.status === 'finished' && (
        <div className="bg-[#FAFAFA] text-[#111111] rounded-[28px] p-8 text-center shadow-xl space-y-5">
          <div className="inline-block border-4 border-red-600 text-red-600 font-black uppercase tracking-widest text-lg px-5 py-1.5 rounded-lg -rotate-6">
            REVOKED
          </div>

          <h2 className="text-2xl sm:text-3xl font-black">
            {players.some(p => p.points <= 0)
              ? `${players.filter(p => p.points <= 0).map(p => p.name).join(' & ')} Got Revoked!`
              : 'Deck Complete!'}
          </h2>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleShareToFeed}
              disabled={isSharingFeed || sharedSuccess}
              className="bg-[#42D4D4] hover:bg-[#34c4c4] text-[#111111] font-black px-6 py-3 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 disabled:opacity-60"
            >
              <Share2 size={14} />
              {sharedSuccess ? 'Posted to Millerites!' : isSharingFeed ? 'Posting...' : 'Share to Millerites Feed'}
            </button>

            {isHost && (
              <button
                type="button"
                onClick={handlePlayAgain}
                className="bg-[#111111] hover:bg-neutral-800 text-white font-black px-6 py-3 rounded-xl text-xs uppercase tracking-wider"
              >
                Play Again
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
