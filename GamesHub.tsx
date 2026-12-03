import React, { useState, useEffect, useRef } from 'react';
import {
  Gamepad2,
  ArrowLeft,
  Trophy,
  Swords,
  Eye,
  Users,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  Radio,
} from 'lucide-react';
import ChessGame from './ChessGame';
import Connect4Game from './Connect4Game';
import WordleGame from './WordleGame';
import CheckersGame from './CheckersGame';
import BattleshipGame from './BattleshipGame';
import DrawGuessGame from './DrawGuessGame';
import TriviaGame from './TriviaGame';
import DominoesGame from './DominoesGame';
import SpadesGame from './SpadesGame';
import BlackCardRevoked from './BlackCardRevoked';
import MillerKartGame from './MillerKartGame';

interface GamesHubProps {
  supabase: any;
  userId: string | null;
  familyMembers: any[];
  initialChessGameId?: string | null;
  onClearInitialGame?: () => void;
}

type GameKey =
  | 'chess'
  | 'kart'
  | 'connect4'
  | 'checkers'
  | 'battleship'
  | 'draw'
  | 'trivia'
  | 'wordle'
  | 'dominoes'
  | 'spades'
  | 'black_card';

const GAME_LABELS: Record<string, string> = {
  all: 'All Games',
  chess: '3D Chess',
  kart: 'Millerites Kart',
  connect4: '3D Connect 4',
  checkers: '3D Checkers',
  battleship: 'Battleship',
  draw: 'Draw & Guess',
  trivia: 'Trivia',
  wordle: 'Wordle',
  dominoes: 'Dominoes',
  spades: 'Spades',
  black_card: 'Black Card Revoked',
};

const ARCADE_CATALOG: {
  key: GameKey;
  title: string;
  emoji: string;
  tag: string;
  desc: string;
  dark?: boolean;
}[] = [
  { key: 'chess', title: '3D Chess', emoji: '👑', tag: 'Live 3D', desc: 'Hand-carved marble terrace chess vs. AI, family, or SMS invite.', dark: true },
  { key: 'kart', title: 'Millerites Kart', emoji: '🏎️', tag: 'Live 4P', desc: 'Race 3 laps with family avatars, boost pads & Mario Kart items!', dark: true },
  { key: 'black_card', title: 'Black Card Revoked', emoji: '🃏', tag: 'Party', desc: 'Correct Answer & Majority Rules culture cards. Hit 0 and get REVOKED.', dark: true },
  { key: 'connect4', title: '3D Connect 4', emoji: '🔴', tag: 'Live 3D', desc: 'Drop discs in 3D to connect 4 in a row.' },
  { key: 'checkers', title: '3D Checkers', emoji: '⚫', tag: 'Live 3D', desc: 'Jump opponent pieces and crown your Kings.' },
  { key: 'dominoes', title: 'Dominoes', emoji: '🁣', tag: 'Live 1v1', desc: 'Classic Double-Six dominoes vs. AI or family.' },
  { key: 'spades', title: 'Spades', emoji: '♠️', tag: '4-Player', desc: 'Bid, cut with Spades, and win tricks with your partner.' },
  { key: 'draw', title: 'Draw & Guess', emoji: '🎨', tag: 'Party', desc: 'Sketch prompts live while the family races to guess.' },
  { key: 'trivia', title: 'Family & Bible Trivia', emoji: '🧠', tag: 'Group', desc: 'Solo challenge or live family quiz rooms.' },
  { key: 'battleship', title: 'Battleship', emoji: '🚢', tag: 'Live 1v1', desc: 'Hunt and sink the enemy fleet on an 8x8 ocean grid.' },
  { key: 'wordle', title: 'Millerites Wordle', emoji: '🟩', tag: 'Daily', desc: 'Guess the family 5-letter word of the day.' },
];

// Built-in Smash Karts Quick-Launch & Live Family Room Code Board
function SmashKartsCard({
  supabase,
  userName = 'A Millerite',
}: {
  supabase: any;
  userName?: string;
}) {
  const [roomCode, setRoomCode] = useState('');
  const [liveCode, setLiveCode] = useState<{
    code: string;
    host: string;
    updatedAt: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const channelRef = useRef<any>(null);

  useEffect(() => {
    if (!supabase) return;

    const channel = supabase.channel('millerites-smash-karts', {
      config: { broadcast: { self: true } },
    });

    channel
      .on('broadcast', { event: 'room_code' }, ({ payload }: any) => {
        setLiveCode(payload);
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  const postRoomCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = roomCode.trim();
    if (!cleaned) return;

    const payload = {
      code: cleaned,
      host: userName,
      updatedAt: new Date().toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      }),
    };

    setLiveCode(payload);
    channelRef.current?.send({
      type: 'broadcast',
      event: 'room_code',
      payload,
    });
    setRoomCode('');
  };

  const copyCode = async () => {
    if (!liveCode?.code) return;
    await navigator.clipboard.writeText(liveCode.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-[32px] bg-gradient-to-br from-[#1C1C2E] via-[#171726] to-[#10101A] border border-white/10 p-5 sm:p-6 text-white shadow-2xl space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/15 text-amber-300 text-[10px] font-black uppercase tracking-wider">
            <Sparkles size={11} /> Live Multiplayer
          </span>
          <h2 className="text-xl font-black tracking-tight mt-2">
            Smash Karts 🏎️💥
          </h2>
          <p className="text-xs text-white/60 mt-0.5">
            Free 3D kart battle arena with private family rooms.
          </p>
        </div>

        <a
          href="https://smashkarts.io/"
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#D4B06A] hover:bg-[#e0bf7e] text-[#141210] text-xs font-black uppercase tracking-wider shadow-lg transition active:scale-95"
        >
          Launch <ExternalLink size={14} />
        </a>
      </div>

      {liveCode ? (
        <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/30 p-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
              <Radio size={12} className="animate-pulse" />
              Active Family Room • {liveCode.host} ({liveCode.updatedAt})
            </p>
            <p className="text-lg font-black tracking-widest text-white truncate mt-0.5">
              {liveCode.code}
            </p>
          </div>
          <button
            type="button"
            onClick={copyCode}
            className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-400 text-[#141210] text-xs font-black transition active:scale-95"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      ) : (
        <div className="rounded-2xl bg-white/[0.04] border border-white/5 px-3.5 py-2.5 text-xs text-white/50 flex items-center gap-2">
          <Users size={14} className="text-white/40 shrink-0" />
          No active room code yet. Host a private match and post the code below!
        </div>
      )}

      <form onSubmit={postRoomCode} className="flex gap-2">
        <input
          type="text"
          value={roomCode}
          onChange={(e) => setRoomCode(e.target.value)}
          placeholder="Paste Smash Karts room code..."
          className="flex-1 bg-white/[0.07] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#D4B06A]"
        />
        <button
          type="submit"
          className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition"
        >
          Share
        </button>
      </form>

      <div className="grid grid-cols-3 gap-2 pt-1 text-[10px] text-white/60">
        <div className="rounded-xl bg-white/[0.04] p-2">
          <span className="font-black text-amber-300 block">1. Host</span>
          Tap <b>Play</b> → <b>Private</b> → <b>Create</b>
        </div>
        <div className="rounded-xl bg-white/[0.04] p-2">
          <span className="font-black text-amber-300 block">2. Share</span>
          Paste the room code above
        </div>
        <div className="rounded-xl bg-white/[0.04] p-2">
          <span className="font-black text-amber-300 block">3. Join</span>
          Tap <b>Copy</b> → <b>Launch</b> → <b>Join</b>
        </div>
      </div>
    </div>
  );
}

export default function GamesHub({
  supabase,
  userId,
  familyMembers,
  initialChessGameId,
  onClearInitialGame,
}: GamesHubProps) {
  const [selectedGame, setSelectedGame] = useState<GameKey | null>(
    initialChessGameId ? 'chess' : null
  );
  const [launchGameId, setLaunchGameId] = useState<string | null>(
    initialChessGameId || null
  );
  const [scores, setScores] = useState<any[]>([]);
  const [activeMatches, setActiveMatches] = useState<any[]>([]);
  const [onlineUserIds, setOnlineUserIds] = useState<string[]>([]);
  const [leaderboardFilter, setLeaderboardFilter] = useState<string>('all');
  const [isLaunching, setIsLaunching] = useState<string | null>(null);

  useEffect(() => {
    if (initialChessGameId) {
      setLaunchGameId(initialChessGameId);
      setSelectedGame('chess');
    }
  }, [initialChessGameId]);

  const fetchScores = async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from('game_scores')
      .select('*')
      .order('wins', { ascending: false });
    if (data) setScores(data);
  };

  const fetchActiveMatches = async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from('chess_games')
      .select('*')
      .eq('status', 'active')
      .order('updated_at', { ascending: false });
    if (data) setActiveMatches(data);
  };

  useEffect(() => {
    if (!selectedGame) {
      fetchScores();
      fetchActiveMatches();
    }
  }, [selectedGame, supabase]);

  useEffect(() => {
    if (!supabase || !userId) return;

    const gamesChannel = supabase
      .channel('arcade-live-matches')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'chess_games' },
        () => fetchActiveMatches()
      )
      .subscribe();

    const presenceChannel = supabase.channel('millerites-arcade-presence', {
      config: { presence: { key: userId } },
    });

    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        setOnlineUserIds(Object.keys(presenceChannel.presenceState()));
      })
      .subscribe(async (status: string) => {
        if (status === 'SUBSCRIBED') {
          await presenceChannel.track({ online_at: new Date().toISOString() });
        }
      });

    return () => {
      supabase.removeChannel(gamesChannel);
      supabase.removeChannel(presenceChannel);
    };
  }, [supabase, userId]);

  const getMember = (id?: string | null) => familyMembers.find((m) => m.id === id);
  const currentUserName = getMember(userId)?.first_name || 'A Millerite';

  const getArcadeAvatar = (member?: any) =>
    member?.arcade_avatar_url || member?.avatar_url || null;

  const handleAvatarError = (e: React.SyntheticEvent<HTMLImageElement>, member?: any) => {
    const img = e.currentTarget;
    if (member?.avatar_url && img.src !== member.avatar_url) {
      img.src = member.avatar_url;
    } else {
      img.style.display = 'none';
    }
  };

  const getMyWins = (gameType: string) =>
    scores.find((s) => s.user_id === userId && s.game_type === gameType)?.wins || 0;

  const getMemberActiveMatch = (memberId: string) =>
    activeMatches.find(
      (g) => g.white_player_id === memberId || g.black_player_id === memberId
    );

  const handleChallengeMember = async (opponentId: string) => {
    if (!supabase || !userId) return;
    setIsLaunching(opponentId);
    try {
      const existing = activeMatches.find(
        (g) =>
          (g.white_player_id === userId && g.black_player_id === opponentId) ||
          (g.white_player_id === opponentId && g.black_player_id === userId)
      );
      if (existing) {
        setLaunchGameId(existing.id);
        setSelectedGame('chess');
        return;
      }
      const { data, error } = await supabase
        .from('chess_games')
        .insert([{ white_player_id: userId, black_player_id: opponentId, status: 'active' }])
        .select()
        .single();
      if (error) throw error;
      setLaunchGameId(data.id);
      setSelectedGame('chess');
    } catch (err: any) {
      alert('Could not start match: ' + err.message);
    } finally {
      setIsLaunching(null);
    }
  };

  const availableTypes = Array.from(
    new Set(['all', 'chess', 'kart', ...scores.map((s) => s.game_type)])
  );

  const leaderboard = (() => {
    if (leaderboardFilter === 'all') {
      const totals: Record<string, number> = {};
      scores.forEach((s) => {
        totals[s.user_id] = (totals[s.user_id] || 0) + (s.wins || 0);
      });
      return Object.entries(totals)
        .map(([uid, wins]) => ({ user_id: uid, wins }))
        .sort((a, b) => b.wins - a.wins);
    }
    return scores
      .filter((s) => s.game_type === leaderboardFilter && s.wins > 0)
      .sort((a, b) => b.wins - a.wins);
  })();

  const topWinnerId = leaderboard.length > 0 ? leaderboard[0].user_id : null;

  const sortedMembers = [...familyMembers].sort((a, b) => {
    const aLive = getMemberActiveMatch(a.id) ? 2 : onlineUserIds.includes(a.id) ? 1 : 0;
    const bLive = getMemberActiveMatch(b.id) ? 2 : onlineUserIds.includes(b.id) ? 1 : 0;
    return bLive - aLive;
  });

  // Black Card Revoked manages its own full-bleed layout & Back button
  if (selectedGame === 'black_card') {
    return (
      <BlackCardRevoked
        supabase={supabase}
        userId={userId}
        familyMembers={familyMembers}
        onBack={() => setSelectedGame(null)}
      />
    );
  }

  // 3D Chess renders its own Grand Estate marble container directly
  if (selectedGame === 'chess') {
    return (
      <div className="animate-in fade-in duration-300 max-w-4xl mx-auto relative z-10 space-y-4">
        <button
          type="button"
          onClick={() => {
            setSelectedGame(null);
            setLaunchGameId(null);
            onClearInitialGame?.();
          }}
          className="text-xs text-slate-500 hover:text-slate-900 uppercase font-bold tracking-widest flex items-center gap-2 bg-white/80 backdrop-blur-md border border-slate-200/80 px-4 py-2 rounded-full shadow-sm"
        >
          <ArrowLeft size={13} /> All Games
        </button>

        <ChessGame
          supabase={supabase}
          userId={userId}
          familyMembers={familyMembers}
          initialGameId={launchGameId}
        />
      </div>
    );
  }

  if (selectedGame) {
    return (
      <div className="animate-in fade-in duration-300 max-w-4xl mx-auto relative z-10 space-y-4">
        <button
          type="button"
          onClick={() => {
            setSelectedGame(null);
            setLaunchGameId(null);
            onClearInitialGame?.();
          }}
          className="text-xs text-slate-500 hover:text-slate-900 uppercase font-bold tracking-widest flex items-center gap-2 bg-white/80 backdrop-blur-md border border-slate-200/80 px-4 py-2 rounded-full shadow-sm"
        >
          <ArrowLeft size={13} /> All Games
        </button>

        <div className="bg-white/85 backdrop-blur-2xl border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[32px] p-5 sm:p-7">
          {selectedGame === 'kart' && (
            <MillerKartGame supabase={supabase} userId={userId} familyMembers={familyMembers} />
          )}
          {selectedGame === 'connect4' && (
            <Connect4Game supabase={supabase} userId={userId} familyMembers={familyMembers} />
          )}
          {selectedGame === 'checkers' && (
            <CheckersGame supabase={supabase} userId={userId} familyMembers={familyMembers} />
          )}
          {selectedGame === 'battleship' && (
            <BattleshipGame supabase={supabase} userId={userId} familyMembers={familyMembers} />
          )}
          {selectedGame === 'draw' && (
            <DrawGuessGame supabase={supabase} userId={userId} familyMembers={familyMembers} />
          )}
          {selectedGame === 'trivia' && (
            <TriviaGame supabase={supabase} userId={userId} familyMembers={familyMembers} />
          )}
          {selectedGame === 'wordle' && (
            <WordleGame supabase={supabase} userId={userId} />
          )}
          {selectedGame === 'dominoes' && (
            <DominoesGame supabase={supabase} userId={userId} familyMembers={familyMembers} />
          )}
          {selectedGame === 'spades' && (
            <SpadesGame supabase={supabase} userId={userId} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500 max-w-4xl mx-auto relative z-10 space-y-5">
      {/* Header Card */}
      <div className="bg-white/85 backdrop-blur-2xl border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[32px] p-6 sm:p-8">
        <span className="inline-flex items-center gap-1.5 bg-slate-900/5 border border-slate-900/10 text-slate-700 text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full mb-2">
          <Gamepad2 size={11} className="text-[#ff4d00]" /> Millerites Arcade
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
          Family Games
        </h1>
        <p className="text-slate-500 text-xs font-medium mt-1">
          12 live games — challenge a family avatar below, launch a Smash Karts room, or pick from the arcade.
        </p>
      </div>

      {/* LIVE ARCADE AVATAR LOUNGE */}
      <div className="bg-white/85 backdrop-blur-2xl border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[32px] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-slate-900 font-black uppercase tracking-wider text-xs sm:text-sm flex items-center gap-2">
            <Users size={15} className="text-[#ff4d00]" /> Arcade Lounge
          </h2>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            {activeMatches.length} Live {activeMatches.length === 1 ? 'Match' : 'Matches'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {sortedMembers.map((member) => {
            const isMe = member.id === userId;
            const activeMatch = getMemberActiveMatch(member.id);
            const isOnline = onlineUserIds.includes(member.id);
            const isChamp = topWinnerId === member.id;
            const avatarSrc = getArcadeAvatar(member);

            const opponentId = activeMatch
              ? activeMatch.white_player_id === member.id
                ? activeMatch.black_player_id
                : activeMatch.white_player_id
              : null;
            const opponent = getMember(opponentId);
            const isPlayingWithMe =
              activeMatch &&
              (activeMatch.white_player_id === userId || activeMatch.black_player_id === userId);

            return (
              <div
                key={member.id}
                className={`p-3.5 rounded-2xl border flex flex-col items-center text-center transition-all relative ${
                  activeMatch
                    ? 'bg-gradient-to-b from-amber-50/80 to-white border-amber-400/50 shadow-sm'
                    : 'bg-slate-50/80 border-slate-200/70'
                }`}
              >
                {isChamp && <span className="absolute top-2 right-2 text-xs" title="Arcade Leader">👑</span>}

                <div className="relative mb-2">
                  <div
                    className={`w-16 h-16 rounded-2xl overflow-hidden flex items-center justify-center text-lg font-black transition-all duration-300 ${
                      activeMatch
                        ? 'ring-2 ring-[#ff4d00] ring-offset-2 ring-offset-white shadow-[0_0_16px_rgba(255,77,0,0.55)]'
                        : isOnline
                        ? 'ring-2 ring-[#10B981] ring-offset-2 ring-offset-white shadow-[0_0_14px_rgba(16,185,129,0.55)]'
                        : 'ring-2 ring-slate-200 shadow-md'
                    } bg-slate-200 text-slate-700`}
                  >
                    {avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt={member.first_name || 'Family'}
                        onError={(e) => handleAvatarError(e, member)}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      member.first_name?.[0] || 'M'
                    )}
                  </div>
                  <span className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-xs">
                    {activeMatch ? '⚔️' : member.status_emoji || '🎮'}
                  </span>
                  {(activeMatch || isOnline) && (
                    <span
                      className={`absolute -top-1 -left-1 w-3 h-3 rounded-full ring-2 ring-white ${
                        activeMatch ? 'bg-[#ff4d00] animate-pulse' : 'bg-[#10B981]'
                      }`}
                    />
                  )}
                </div>

                <p className="text-xs font-black text-slate-900 truncate w-full">
                  {isMe ? 'You' : member.first_name || 'Family'}
                </p>
                <p className="text-[10px] font-semibold text-slate-500 truncate w-full mt-0.5 mb-2.5">
                  {activeMatch
                    ? `Live vs ${opponent?.first_name || 'Opponent'}`
                    : isOnline
                    ? 'Online in Arcade'
                    : 'Ready to play'}
                </p>

                {activeMatch ? (
                  <button
                    type="button"
                    onClick={() => {
                      setLaunchGameId(activeMatch.id);
                      setSelectedGame('chess');
                    }}
                    className={`w-full py-1.5 px-2.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1 transition-all ${
                      isPlayingWithMe
                        ? 'bg-[#ff4d00] hover:bg-orange-600 text-white shadow-sm'
                        : 'bg-[#1C1C2E] hover:bg-slate-800 text-white'
                    }`}
                  >
                    {isPlayingWithMe ? <><Swords size={11} /> Resume</> : <><Eye size={11} /> Watch Live</>}
                  </button>
                ) : isMe ? (
                  <span className="w-full py-1.5 px-2.5 rounded-xl text-[10px] font-bold bg-slate-200/70 text-slate-500">
                    Your Avatar
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={isLaunching === member.id}
                    onClick={() => handleChallengeMember(member.id)}
                    className="w-full py-1.5 px-2.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider bg-[#1C1C2E] hover:bg-[#ff4d00] text-white flex items-center justify-center gap-1 transition-all disabled:opacity-50"
                  >
                    <Swords size={11} />
                    {isLaunching === member.id ? 'Starting...' : 'Invite'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* SMASH KARTS QUICK-LAUNCH & FAMILY ROOM CODE BOARD */}
      <SmashKartsCard supabase={supabase} userName={currentUserName} />

      {/* ALL 11 ARCADE GAMES GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ARCADE_CATALOG.map((g) => {
          const wins = getMyWins(g.key);

          // 1. BRANDED 3D CHESS CARD (Grand Estate Edition)
          if (g.key === 'chess') {
            return (
              <button
                key={g.key}
                type="button"
                onClick={() => {
                  setLaunchGameId(null);
                  setSelectedGame('chess');
                }}
                className="text-left group bg-[#141210] hover:bg-[#1b1815] text-[#F6F3EC] rounded-[28px] p-5 border border-[#C9A86A]/45 shadow-xl relative overflow-hidden hover:scale-[1.01] transition-all flex flex-col justify-between"
              >
                <svg
                  className="absolute inset-0 w-full h-full opacity-[0.09] pointer-events-none select-none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <pattern id="hub-estate-chess" width="120" height="120" patternUnits="userSpaceOnUse">
                      <path
                        d="M18 20 h20 M21 24 v30 M26 24 v30 M31 24 v30 M35 24 v30 M18 56 h20"
                        fill="none"
                        stroke="#C9A86A"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                      <rect x="78" y="76" width="9" height="9" fill="#C9A86A" />
                      <rect x="87" y="85" width="9" height="9" fill="#C9A86A" />
                      <rect x="78" y="85" width="9" height="9" fill="none" stroke="#C9A86A" strokeWidth="1.1" />
                      <rect x="87" y="76" width="9" height="9" fill="none" stroke="#C9A86A" strokeWidth="1.1" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#hub-estate-chess)" />
                </svg>
                <div className="absolute -right-10 -top-10 w-36 h-36 bg-[#C9A86A]/15 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <span className="w-10 h-10 rounded-2xl bg-[#C9A86A]/15 border border-[#C9A86A]/40 flex items-center justify-center text-lg shadow-inner">
                      👑
                    </span>
                    <div className="flex items-center gap-1">
                      {wins > 0 && (
                        <span className="text-[9px] font-extrabold uppercase tracking-wider bg-[#C9A86A]/20 text-[#C9A86A] px-2 py-0.5 rounded-full">
                          🏆 {wins}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 bg-[#233329] border border-[#C9A86A]/30 text-[#F6F3EC] text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        {g.tag}
                      </span>
                    </div>
                  </div>
                  <h2 className="font-serif text-xl font-bold tracking-wide text-[#F6F3EC] mb-1">
                    3D <span className="text-[#C9A86A]">Chess</span>
                  </h2>
                  <p className="text-xs leading-relaxed text-[#F6F3EC]/65 mb-4">{g.desc}</p>
                </div>

                <div className="relative z-10 flex items-center justify-between pt-3 border-t border-[#C9A86A]/20">
                  <span className="text-xs font-black uppercase tracking-wider text-[#C9A86A] group-hover:translate-x-1 transition-transform">
                    Play Now →
                  </span>
                  <div className="flex gap-0.5">
                    {[0, 1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className={`w-2 h-2 ${i % 2 === 0 ? 'bg-[#F6F3EC]' : 'bg-[#C9A86A]/70'}`}
                      />
                    ))}
                  </div>
                </div>
              </button>
            );
          }

          // 2. BRANDED MILLERITES KART CARD (Grand Prix Edition)
          if (g.key === 'kart') {
            return (
              <button
                key={g.key}
                type="button"
                onClick={() => {
                  setLaunchGameId(null);
                  setSelectedGame('kart');
                }}
                className="text-left group bg-gradient-to-br from-[#1C1C2E] via-[#1b1f3b] to-[#2b1410] hover:brightness-110 text-white rounded-[28px] p-5 border border-[#ff4d00]/45 shadow-xl relative overflow-hidden hover:scale-[1.01] transition-all flex flex-col justify-between"
              >
                <div className="absolute -right-8 -top-8 w-36 h-36 bg-[#ff4d00]/25 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <span className="w-10 h-10 rounded-2xl bg-[#ff4d00]/20 border border-[#ff4d00]/40 flex items-center justify-center text-lg shadow-inner">
                      🏎️
                    </span>
                    <div className="flex items-center gap-1">
                      {wins > 0 && (
                        <span className="text-[9px] font-extrabold uppercase tracking-wider bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded-full">
                          🏆 {wins}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 bg-[#ff4d00] text-white text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                        {g.tag}
                      </span>
                    </div>
                  </div>
                  <h2 className="text-xl font-black tracking-tight text-white mb-1">
                    Millerites <span className="text-[#ff4d00]">Kart</span>
                  </h2>
                  <p className="text-xs leading-relaxed text-white/70 mb-4">{g.desc}</p>
                </div>

                <div className="relative z-10 flex items-center justify-between pt-3 border-t border-white/15">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-400 group-hover:translate-x-1 transition-transform">
                    Start Engines →
                  </span>
                  <span className="text-sm">🏁</span>
                </div>
              </button>
            );
          }

          // 3. BRANDED BLACK CARD REVOKED CARD (Fourth Edition)
          if (g.key === 'black_card') {
            return (
              <button
                key={g.key}
                type="button"
                onClick={() => {
                  setLaunchGameId(null);
                  setSelectedGame('black_card');
                }}
                className="text-left group bg-[#42D4D4] hover:bg-[#38c7c7] text-[#111111] rounded-[28px] p-5 border border-[#111111]/15 shadow-xl relative overflow-hidden hover:scale-[1.01] transition-all flex flex-col justify-between"
              >
                <svg
                  className="absolute inset-0 w-full h-full opacity-[0.16] pointer-events-none select-none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <pattern id="hub-bcr-doodles" width="120" height="120" patternUnits="userSpaceOnUse">
                      <path
                        d="M22 14 v18 M26 14 v18 M30 14 v18 M34 14 v18 M20 32 h16 v7 c0 3 -3 5 -8 5 s-8 -2 -8 -5 z"
                        fill="none"
                        stroke="#083344"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <rect x="74" y="18" width="28" height="20" rx="4" fill="none" stroke="#083344" strokeWidth="2.2" />
                      <path
                        d="M68 74 h30 a6 6 0 0 1 6 6 v14 a6 6 0 0 1 -6 6 h-16 l-8 8 v-8 h-6 a6 6 0 0 1 -6 -6 v-14 a6 6 0 0 1 6 -6 z"
                        fill="none"
                        stroke="#083344"
                        strokeWidth="2.2"
                        strokeLinejoin="round"
                      />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#hub-bcr-doodles)" />
                </svg>

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#111111]/75">
                      Original flavor.
                    </span>
                    <div className="flex items-center gap-1">
                      {wins > 0 && (
                        <span className="text-[9px] font-extrabold uppercase tracking-wider bg-[#111111]/15 text-[#111111] px-2 py-0.5 rounded-full">
                          🏆 {wins}
                        </span>
                      )}
                      <span className="bg-[#111111] text-[#FFFFFF] text-[9px] font-bold px-2.5 py-0.5 tracking-wide lowercase">
                        {g.tag}
                      </span>
                    </div>
                  </div>
                  <h2 className="text-xl font-black tracking-tight text-[#111111] leading-tight mb-1">
                    {g.title}
                  </h2>
                  <p className="text-xs font-semibold leading-relaxed text-[#111111]/80 mb-4">
                    {g.desc}
                  </p>
                </div>

                <div className="relative z-10 flex items-center justify-between pt-3 border-t border-[#111111]/15">
                  <span className="inline-flex items-center gap-1 bg-[#111111] text-[#FFFFFF] text-[11px] font-black uppercase tracking-wider px-3.5 py-1 rounded-full group-hover:translate-x-1 transition-transform">
                    Play Now →
                  </span>
                  <span className="text-base font-black text-[#111111]">⚡</span>
                </div>
              </button>
            );
          }

          // 4. STANDARD ARCADE CARDS
          return (
            <button
              key={g.key}
              type="button"
              onClick={() => {
                setLaunchGameId(null);
                setSelectedGame(g.key);
              }}
              className="text-left group rounded-[28px] p-5 relative overflow-hidden hover:scale-[1.01] transition-all flex flex-col justify-between bg-white/85 backdrop-blur-2xl border border-white text-slate-900 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <span className="w-10 h-10 rounded-2xl flex items-center justify-center text-lg bg-slate-100 border border-slate-200/70">
                    {g.emoji}
                  </span>
                  <div className="flex items-center gap-1">
                    {wins > 0 && (
                      <span className="text-[9px] font-extrabold uppercase tracking-wider bg-amber-400/20 text-amber-600 px-2 py-0.5 rounded-full">
                        🏆 {wins}
                      </span>
                    )}
                    <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                      {g.tag}
                    </span>
                  </div>
                </div>
                <h2 className="text-lg font-black tracking-tight mb-1">{g.title}</h2>
                <p className="text-xs leading-relaxed mb-4 text-slate-500">
                  {g.desc}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold group-hover:translate-x-1 transition-transform text-[#ff4d00]">
                Play Now →
              </span>
            </button>
          );
        })}
      </div>

      {/* FAMILY LEADERBOARD */}
      <div className="bg-white/85 backdrop-blur-2xl border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[32px] p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-slate-900 font-black uppercase tracking-wider text-xs sm:text-sm flex items-center gap-2">
            <Trophy size={16} className="text-[#ff4d00]" /> Family Leaderboard
          </h2>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {availableTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setLeaderboardFilter(type)}
                className={`text-[10px] font-extrabold uppercase tracking-wider px-3 py-1.5 rounded-full transition-all whitespace-nowrap ${
                  leaderboardFilter === type
                    ? 'bg-[#1C1C2E] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-500 hover:text-slate-900'
                }`}
              >
                {GAME_LABELS[type] || type}
              </button>
            ))}
          </div>
        </div>

        {leaderboard.length === 0 ? (
          <div className="p-6 text-center bg-slate-50 rounded-2xl border border-slate-200/70">
            <p className="text-xs text-slate-400 font-medium">
              No wins recorded for {GAME_LABELS[leaderboardFilter] || leaderboardFilter} yet. Win a match to claim #1!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/75">
            {leaderboard.map((entry, idx) => {
              const member = getMember(entry.user_id);
              const avatarSrc = getArcadeAvatar(member);
              const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
              return (
                <div key={entry.user_id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 text-center text-sm font-black text-slate-500 shrink-0">{medal}</span>
                    <div className="w-9 h-9 rounded-full bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center text-xs font-black text-slate-700 ring-2 ring-slate-200/80">
                      {avatarSrc ? (
                        <img
                          src={avatarSrc}
                          alt={member?.first_name || 'Family'}
                          onError={(e) => handleAvatarError(e, member)}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        member?.first_name?.[0] || 'M'
                      )}
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {member ? `${member.first_name || 'Family'} ${member.last_name || ''}`.trim() : 'Family Member'}
                      {entry.user_id === userId && (
                        <span className="ml-1.5 text-[10px] font-extrabold text-[#ff4d00]">(You)</span>
                      )}
                    </p>
                  </div>

                  <span className="text-xs font-black text-slate-900 bg-amber-500/15 border border-amber-500/25 px-3 py-1 rounded-full shrink-0">
                    {entry.wins} {entry.wins === 1 ? 'Win' : 'Wins'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
