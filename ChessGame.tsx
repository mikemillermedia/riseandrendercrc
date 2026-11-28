import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Chess, Square } from 'chess.js';
import {
  Crown,
  Plus,
  RotateCw,
  Swords,
  ArrowLeft,
  Bot,
  MessageSquareShare,
  Users,
  Copy,
  Check,
  Trophy,
  Sparkles,
  Hand,
  Flag,
  Trash2,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';

interface ChessGameProps {
  supabase: any;
  userId: string | null;
  familyMembers: any[];
  initialGameId?: string | null;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const PIECE_VALUES: Record<string, number> = { p: 10, n: 30, b: 30, r: 50, q: 90, k: 900 };

// Hand-carved marble materials (shared so mobile GPU memory never leaks)
const WHITE_MAT = new THREE.MeshStandardMaterial({
  color: 0xf4eee1,
  roughness: 0.22,
  metalness: 0.06,
});
const BLACK_MAT = new THREE.MeshStandardMaterial({
  color: 0x1c1e24,
  roughness: 0.18,
  metalness: 0.22,
});
const TRIM_MAT = new THREE.MeshStandardMaterial({
  color: 0xc9a86a,
  roughness: 0.3,
  metalness: 0.7,
});
const SELECT_MAT = new THREE.MeshBasicMaterial({
  color: 0xc9a86a,
  transparent: true,
  opacity: 0.55,
});
const CHECK_MAT = new THREE.MeshBasicMaterial({
  color: 0xef4444,
  transparent: true,
  opacity: 0.65,
});
const MOVE_DOT_MAT = new THREE.MeshBasicMaterial({
  color: 0x22c55e,
  side: THREE.DoubleSide,
});

// Subtle classical estate watermark (columns, crown, checkered marble)
const EstatePatternOverlay = () => (
  <svg
    className="absolute inset-0 w-full h-full opacity-[0.09] pointer-events-none select-none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <pattern id="estate-chess-pattern" width="140" height="140" patternUnits="userSpaceOnUse">
        <path
          d="M22 24 h24 M25 28 v36 M31 28 v36 M37 28 v36 M43 28 v36 M22 68 h24"
          fill="none"
          stroke="#C9A86A"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M90 48 l4 -18 l10 10 l10 -14 l10 14 l10 -10 l4 18 z M90 52 h48"
          fill="none"
          stroke="#C9A86A"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <rect x="26" y="96" width="10" height="10" fill="#C9A86A" />
        <rect x="36" y="106" width="10" height="10" fill="#C9A86A" />
        <rect x="26" y="106" width="10" height="10" fill="none" stroke="#C9A86A" strokeWidth="1.2" />
        <rect x="36" y="96" width="10" height="10" fill="none" stroke="#C9A86A" strokeWidth="1.2" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#estate-chess-pattern)" />
  </svg>
);

function disposeGroupGeometries(group: THREE.Group) {
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
    }
  });
  group.clear();
}

function pickSmartBotMove(chess: Chess) {
  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) return null;

  let bestMove = moves[0];
  let bestScore = -Infinity;

  for (const move of moves) {
    chess.move(move);

    if (chess.isCheckmate()) {
      chess.undo();
      return move;
    }

    let score = Math.random() * 2;
    const board = chess.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (!piece) continue;
        const val = PIECE_VALUES[piece.type] || 0;
        score += piece.color === 'b' ? val : -val;
      }
    }

    if (chess.inCheck()) score += 6;
    if (['d4', 'd5', 'e4', 'e5'].includes(move.to)) score += 3;
    if (chess.isDraw() || chess.isStalemate()) score -= 50;

    const oppReplies = chess.moves({ verbose: true });
    let maxOppCapture = 0;
    for (const reply of oppReplies) {
      if (reply.captured) {
        const capVal = PIECE_VALUES[reply.captured] || 0;
        if (capVal > maxOppCapture) maxOppCapture = capVal;
      }
    }
    score -= maxOppCapture * 0.85;

    chess.undo();

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

// Sunlit travertine terrace stone floor
function createTerraceFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#bfb29e';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 4;
  const cols = 4;
  const tileW = 512 / cols;
  const tileH = 512 / rows;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (tileW / 2);
    for (let c = -1; c <= cols; c++) {
      const shade = 202 + Math.floor(Math.random() * 18);
      ctx.fillStyle = `rgb(${shade + 10}, ${shade + 2}, ${shade - 12})`;
      ctx.fillRect(c * tileW + offset + 3, r * tileH + 3, tileW - 6, tileH - 6);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

// Cream-veined marble patio tabletop texture
function createMarbleTableTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#e5dccb';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle travertine marble veins
  for (let i = 0; i < 36; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(176, 158, 134, 0.28)' : 'rgba(255, 252, 245, 0.45)';
    ctx.lineWidth = 1 + Math.random() * 3;
    ctx.beginPath();
    const startY = Math.random() * 512;
    ctx.moveTo(0, startY);
    ctx.bezierCurveTo(
      170,
      startY + (Math.random() - 0.5) * 90,
      340,
      startY + (Math.random() - 0.5) * 90,
      512,
      startY + (Math.random() - 0.5) * 60
    );
    ctx.stroke();
  }

  ctx.strokeStyle = '#c8baa4';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 502);

  return new THREE.CanvasTexture(canvas);
}

// Hand-carved obsidian/slate marble board frame texture
function createDarkMarbleFrameTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#25272d';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 28; i++) {
    ctx.strokeStyle = 'rgba(210, 214, 224, 0.1)';
    ctx.lineWidth = 1 + Math.random() * 2;
    ctx.beginPath();
    ctx.moveTo(Math.random() * 512, Math.random() * 512);
    ctx.lineTo(Math.random() * 512, Math.random() * 512);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(201, 168, 106, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, 484, 484);

  return new THREE.CanvasTexture(canvas);
}

function buildPieceMesh(type: string, color: 'w' | 'b') {
  const group = new THREE.Group();
  const isWhite = color === 'w';
  const bodyMat = isWhite ? WHITE_MAT : BLACK_MAT;

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.37, 0.14, 16), bodyMat);
  base.position.y = 0.07;
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.018, 8, 16), TRIM_MAT);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.14;
  group.add(base, baseRing);

  if (type === 'p') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.25, 0.44, 14), bodyMat);
    body.position.y = 0.36;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 8, 14), bodyMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.56;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 14), bodyMat);
    head.position.y = 0.68;
    group.add(body, collar, head);
  } else if (type === 'r') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.27, 0.64, 14), bodyMat);
    body.position.y = 0.46;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.2, 12), bodyMat);
    top.position.y = 0.84;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.022, 8, 14), bodyMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.94;
    group.add(body, top, rim);
  } else if (type === 'n') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.27, 0.52, 14), bodyMat);
    body.position.y = 0.4;
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.44, 0.32), bodyMat);
    neck.position.set(0, 0.74, isWhite ? -0.04 : 0.04);
    neck.rotation.x = isWhite ? -0.25 : 0.25;
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.34), bodyMat);
    snout.position.set(0, 0.86, isWhite ? -0.18 : 0.18);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.1), bodyMat);
    crest.position.set(0, 0.84, isWhite ? 0.11 : -0.11);
    group.add(body, neck, snout, crest);
  } else if (type === 'b') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 0.7, 14), bodyMat);
    body.position.y = 0.49;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 8, 14), bodyMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.82;
    const mitre = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 14), bodyMat);
    mitre.scale.set(1, 1.38, 1);
    mitre.position.y = 0.94;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), bodyMat);
    tip.position.y = 1.22;
    group.add(body, band, mitre, tip);
  } else if (type === 'q') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.29, 0.88, 16), bodyMat);
    body.position.y = 0.58;
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.045, 8, 16), TRIM_MAT);
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 1.06;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 14), bodyMat);
    orb.position.y = 1.2;
    group.add(body, crown, orb);
  } else if (type === 'k') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.31, 0.98, 16), bodyMat);
    body.position.y = 0.63;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.19, 0.12, 14), TRIM_MAT);
    collar.position.y = 1.13;
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.08), TRIM_MAT);
    crossV.position.y = 1.32;
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.08), TRIM_MAT);
    crossH.position.y = 1.36;
    group.add(body, collar, crossV, crossH);
  }

  return group;
}

export default function ChessGame({
  supabase,
  userId,
  familyMembers,
  initialGameId,
}: ChessGameProps) {
  const [games, setGames] = useState<any[]>([]);
  const [activeGame, setActiveGame] = useState<any | null>(null);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [validMoves, setValidMoves] = useState<Square[]>([]);
  const [inviteeId, setInviteeId] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const [showIntro, setShowIntro] = useState(false);
  const [showControlsHint, setShowControlsHint] = useState(false);

  // IN-GAME CHAT STATE
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [unreadChat, setUnreadChat] = useState(0);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const isChatOpenRef = useRef(false);
  isChatOpenRef.current = isChatOpen;

  const mountRef = useRef<HTMLDivElement | null>(null);
  const piecesGroupRef = useRef<THREE.Group | null>(null);
  const highlightsGroupRef = useRef<THREE.Group | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  const activeGameRef = useRef<any | null>(null);
  const selectedSquareRef = useRef<Square | null>(null);
  const validMovesRef = useRef<Square[]>([]);
  activeGameRef.current = activeGame;
  selectedSquareRef.current = selectedSquare;
  validMovesRef.current = validMoves;

  const otherMembers = familyMembers.filter((m) => m.id !== userId);

  const getMemberName = (id?: string | null) => {
    if (id === 'AI_BOT') return 'AI Bot';
    if (!id) return 'Open Invite';
    const m = familyMembers.find((f) => f.id === id);
    return m ? `${m.first_name || 'Family'} ${m.last_name || ''}`.trim() : 'Family Member';
  };

  const getInviteUrl = (gameId: string) =>
    `https://riseandrenderdfw.com/family?chess=${gameId}`;

  const sendSmsInvite = (gameId: string) => {
    const url = getInviteUrl(gameId);
    const body = `Come play 3D Chess with me on Millerites! Tap to join my live board: ${url}`;
    window.location.href = `sms:?&body=${encodeURIComponent(body)}`;
  };

  const copyInviteLink = async (gameId: string) => {
    try {
      await navigator.clipboard.writeText(getInviteUrl(gameId));
      setCopiedId(gameId);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      alert(`Copy this link: ${getInviteUrl(gameId)}`);
    }
  };

  const resetCameraView = () => {
    if (!cameraRef.current || !controlsRef.current || !mountRef.current) return;
    const isBlack = activeGameRef.current?.black_player_id === userId;
    const isPortrait = mountRef.current.clientHeight > mountRef.current.clientWidth;
    const radius = isPortrait ? 13.8 : 10.2;
    const height = isPortrait ? 10.5 : 8.2;
    cameraRef.current.position.set(0, height, isBlack ? -radius : radius);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
  };

  const fetchGames = async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from('chess_games')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(15);
    if (data) {
      setGames(data);
      if (activeGameRef.current && !activeGameRef.current.isBotGame) {
        const updated = data.find((g: any) => g.id === activeGameRef.current.id);
        if (updated) setActiveGame(updated);
      }
    }
  };

  useEffect(() => {
    if (!initialGameId || !supabase || !userId) return;
    const loadInvitedGame = async () => {
      const { data } = await supabase
        .from('chess_games')
        .select('*')
        .eq('id', initialGameId)
        .single();
      if (data) handleJoinGame(data);
    };
    loadInvitedGame();
  }, [initialGameId, supabase, userId]);

  useEffect(() => {
    fetchGames();
    if (!supabase) return;

    const channel = supabase
      .channel('millerites-chess-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'chess_games' },
        (payload: any) => {
          fetchGames();
          if (
            payload.new &&
            activeGameRef.current &&
            !activeGameRef.current.isBotGame &&
            activeGameRef.current.id === payload.new.id
          ) {
            setActiveGame(payload.new);
            setSelectedSquare(null);
            setValidMoves([]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  // LIVE IN-GAME CHAT SUBSCRIPTION
  useEffect(() => {
    if (!supabase || !activeGame || activeGame.isBotGame) {
      setChatMessages([]);
      setUnreadChat(0);
      return;
    }

    const fetchChat = async () => {
      const { data } = await supabase
        .from('game_messages')
        .select('*')
        .eq('game_id', activeGame.id)
        .order('created_at', { ascending: true });
      if (data) setChatMessages(data);
    };
    fetchChat();

    const chatChannel = supabase
      .channel(`chess-chat-${activeGame.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'game_messages',
          filter: `game_id=eq.${activeGame.id}`,
        },
        (payload: any) => {
          if (!payload.new) return;
          setChatMessages((prev) =>
            prev.some((m) => m.id === payload.new.id) ? prev : [...prev, payload.new]
          );
          if (!isChatOpenRef.current && payload.new.sender_id !== userId) {
            setUnreadChat((c) => c + 1);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(chatChannel);
    };
  }, [supabase, activeGame?.id, activeGame?.isBotGame, userId]);

  useEffect(() => {
    if (isChatOpen) {
      setUnreadChat(0);
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  }, [isChatOpen, chatMessages.length]);

  const handleSendChat = async () => {
    if (!chatInput.trim() || !supabase || !userId || !activeGame || activeGame.isBotGame) return;
    const text = chatInput.trim();
    setChatInput('');
    const { error } = await supabase.from('game_messages').insert([
      {
        game_id: activeGame.id,
        sender_id: userId,
        content: text,
      },
    ]);
    if (error) alert('Error sending message: ' + error.message);
  };

  const enterGame = (gameObj: any) => {
    setWebglError(null);
    setActiveGame(gameObj);
    setSelectedSquare(null);
    setValidMoves([]);
    setIsChatOpen(false);
    setUnreadChat(0);
    setShowIntro(gameObj.status !== 'finished');
  };

  const handleStartBotGame = () => {
    const fresh = new Chess();
    enterGame({
      id: `bot-${Date.now()}`,
      isBotGame: true,
      white_player_id: userId,
      black_player_id: 'AI_BOT',
      fen: fresh.fen(),
      turn: 'w',
      status: 'active',
      winner_id: null,
    });
  };

  const handleCreateLiveGame = async (openSms = false) => {
    if (!supabase || !userId) return;
    const payload: any = {
      white_player_id: userId,
      black_player_id: inviteeId || null,
      status: inviteeId ? 'active' : 'waiting',
    };
    const { data, error } = await supabase
      .from('chess_games')
      .insert([payload])
      .select()
      .single();
    if (error) {
      alert('Error creating game: ' + error.message);
      return;
    }
    setInviteeId('');
    enterGame(data);
    if (openSms) {
      sendSmsInvite(data.id);
    }
  };

  const handleJoinGame = async (game: any) => {
    if (!supabase || !userId) return;
    if (game.white_player_id === userId || game.black_player_id === userId) {
      enterGame(game);
      return;
    }
    if (!game.black_player_id) {
      const { data, error } = await supabase
        .from('chess_games')
        .update({
          black_player_id: userId,
          status: 'active',
          updated_at: new Date().toISOString(),
        })
        .eq('id', game.id)
        .select()
        .single();
      if (!error && data) {
        enterGame(data);
        return;
      }
    }
    enterGame(game);
  };

  const recordWin = async (winnerId: string | null) => {
    if (!supabase || !winnerId || winnerId === 'AI_BOT') return;
    await supabase.rpc('increment_game_win', {
      p_user_id: winnerId,
      p_game_type: 'chess',
    });
  };

  const handleResign = async () => {
    if (!activeGame || !userId) return;
    if (!confirm('Resign this match?')) return;
    const winnerId =
      activeGame.white_player_id === userId
        ? activeGame.black_player_id
        : activeGame.white_player_id;

    setActiveGame((prev: any) => ({
      ...prev,
      status: 'finished',
      winner_id: winnerId,
    }));

    recordWin(winnerId);

    if (!activeGame.isBotGame && supabase) {
      await supabase
        .from('chess_games')
        .update({
          status: 'finished',
          winner_id: winnerId,
          updated_at: new Date().toISOString(),
        })
        .eq('id', activeGame.id);
    }
  };

  const handleDeleteGame = async (gameId: string) => {
    if (!supabase || !confirm('Cancel and remove this match?')) return;
    const { error } = await supabase.from('chess_games').delete().eq('id', gameId);
    if (error) {
      alert('Error canceling match: ' + error.message);
      return;
    }
    setGames((prev) => prev.filter((g) => g.id !== gameId));
    if (activeGame?.id === gameId) setActiveGame(null);
  };

  // Smart AI Bot Move Effect
  useEffect(() => {
    if (
      !activeGame?.isBotGame ||
      activeGame.status === 'finished' ||
      activeGame.turn !== 'b' ||
      showIntro
    ) {
      return;
    }
    const timer = setTimeout(() => {
      const chess = new Chess(activeGame.fen);
      if (chess.isGameOver()) {
        setActiveGame((prev: any) => ({ ...prev, status: 'finished' }));
        return;
      }

      const chosen = pickSmartBotMove(chess);
      if (!chosen) return;

      chess.move(chosen);
      const isOver = chess.isGameOver();
      setActiveGame((prev: any) => ({
        ...prev,
        fen: chess.fen(),
        turn: chess.turn(),
        status: isOver ? 'finished' : 'active',
        winner_id: chess.isCheckmate() ? 'AI_BOT' : null,
      }));
    }, 550);

    return () => clearTimeout(timer);
  }, [activeGame?.fen, activeGame?.isBotGame, activeGame?.turn, activeGame?.status, showIntro]);

  const handleSquareClick = async (square: Square) => {
    const game = activeGameRef.current;
    if (!game || !userId || game.status === 'finished') return;

    const chess = new Chess(game.fen);
    if (chess.isGameOver()) return;

    const myColor =
      game.white_player_id === userId ? 'w' : game.black_player_id === userId ? 'b' : null;

    if (!myColor || chess.turn() !== myColor) return;

    if (selectedSquareRef.current && validMovesRef.current.includes(square)) {
      try {
        const move = chess.move({
          from: selectedSquareRef.current,
          to: square,
          promotion: 'q',
        });

        if (move) {
          const isOver = chess.isGameOver();
          const winnerId = chess.isCheckmate() ? userId : null;
          if (winnerId) recordWin(winnerId);
          const nextStatus = isOver ? 'finished' : 'active';

          setActiveGame({
            ...game,
            fen: chess.fen(),
            turn: chess.turn(),
            status: nextStatus,
            winner_id: winnerId,
            last_move: `${move.from}${move.to}`,
          });
          setSelectedSquare(null);
          setValidMoves([]);

          if (!game.isBotGame && supabase) {
            await supabase
              .from('chess_games')
              .update({
                fen: chess.fen(),
                turn: chess.turn(),
                status: nextStatus,
                winner_id: winnerId,
                last_move: `${move.from}${move.to}`,
                updated_at: new Date().toISOString(),
              })
              .eq('id', game.id);
          }
        }
      } catch {
        setSelectedSquare(null);
        setValidMoves([]);
      }
      return;
    }

    const piece = chess.get(square);
    if (piece && piece.color === myColor) {
      setSelectedSquare(square);
      const moves = chess.moves({ square, verbose: true }).map((m: any) => m.to as Square);
      setValidMoves(moves);
    } else {
      setSelectedSquare(null);
      setValidMoves([]);
    }
  };

  // Initialize Sunlit Villa Terrace 3D Scene + OrbitControls
  useEffect(() => {
    if (!activeGame || !mountRef.current) return;
    const container = mountRef.current;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'default' });
    } catch {
      setWebglError('3D graphics could not start on this browser.');
      return;
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D view paused by browser memory. Tap Reload 3D Board.');
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const initWidth = Math.max(container.clientWidth, 300);
    const initHeight = Math.max(container.clientHeight, 420);

    // Bright sunlit outdoor estate atmosphere
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdce6d9);
    scene.fog = new THREE.FogExp2(0xdce6d9, 0.015);

    const camera = new THREE.PerspectiveCamera(42, initWidth / initHeight, 0.1, 100);
    cameraRef.current = camera;

    const isBlack = activeGame.black_player_id === userId;
    const isPortrait = initHeight > initWidth;
    const radius = isPortrait ? 13.8 : 10.2;
    const camHeight = isPortrait ? 10.5 : 8.2;
    camera.position.set(0, camHeight, isBlack ? -radius : radius);

    renderer.setSize(initWidth, initHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = true;
    controls.screenSpacePanning = false;
    controls.minDistance = 6.5;
    controls.maxDistance = 22;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI / 2 - 0.12;
    controls.target.set(0, 0, 0);
    controls.update();
    controlsRef.current = controls;

    // Natural daylight sky + garden bounce lighting
    const hemiLight = new THREE.HemisphereLight(0xfffdf5, 0x7d9270, 1.15);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff6e5, 1.35);
    sunLight.position.set(10, 18, 9);
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xeef5ff, 0.45);
    fillLight.position.set(-10, 10, -8);
    scene.add(fillLight);

    // Sunlit travertine patio floor
    const floorTex = createTerraceFloorTexture();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(54, 54),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.85, metalness: 0.02 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.4;
    scene.add(floor);

    // Warm limestone villa columns around the patio
    const columnMat = new THREE.MeshStandardMaterial({ color: 0xd6c7b2, roughness: 0.72 });
    [
      [-12, -12],
      [12, -12],
      [-12, 12],
      [12, 12],
      [-15, 0],
      [15, 0],
    ].forEach(([px, pz]) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.9, 14, 16), columnMat);
      pillar.position.set(px, 4.6, pz);
      const pBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 2.2), columnMat);
      pBase.position.set(px, -1.95, pz);
      scene.add(pillar, pBase);
    });

    // Manicured garden hedges framing the background
    const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x355834, roughness: 0.92 });
    [
      [0, -17, 36, 3.2, 2.5],
      [0, 17, 36, 3.2, 2.5],
      [-18, 0, 2.5, 3.2, 34],
      [18, 0, 2.5, 3.2, 34],
    ].forEach(([hx, hz, w, h, d]) => {
      const hedge = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hedgeMat);
      hedge.position.set(hx, -0.8, hz);
      scene.add(hedge);
    });

    // Wide cream-veined travertine marble patio coffee table
    const tableTex = createMarbleTableTexture();
    const patioTableTop = new THREE.Mesh(
      new THREE.BoxGeometry(14.2, 0.42, 14.2),
      new THREE.MeshStandardMaterial({ map: tableTex, roughness: 0.28, metalness: 0.08 })
    );
    patioTableTop.position.y = -0.68;
    scene.add(patioTableTop);

    const tablePedestal = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 1.6, 8.2),
      new THREE.MeshStandardMaterial({ color: 0xc2b29c, roughness: 0.7 })
    );
    tablePedestal.position.y = -1.65;
    scene.add(tablePedestal);

    // Hand-carved dark slate marble chessboard frame sitting on the patio table
    const frameTex = createDarkMarbleFrameTexture();
    const boardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 0.44, 9.2),
      new THREE.MeshStandardMaterial({ map: frameTex, roughness: 0.25, metalness: 0.2 })
    );
    boardFrame.position.y = -0.25;
    scene.add(boardFrame);

    // Polished Carrara ivory & dark onyx squares
    const squareMeshes: THREE.Mesh[] = [];
    const lightMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.26, metalness: 0.04 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e2128, roughness: 0.22, metalness: 0.18 });

    for (let rank = 0; rank < 8; rank++) {
      for (let file = 0; file < 8; file++) {
        const isLight = (rank + file) % 2 === 1;
        const sqMesh = new THREE.Mesh(
          new THREE.BoxGeometry(1, 0.1, 1),
          isLight ? lightMat : darkMat
        );
        sqMesh.position.set(file - 3.5, 0, 3.5 - rank);
        sqMesh.userData.square = `${FILES[file]}${rank + 1}` as Square;
        scene.add(sqMesh);
        squareMeshes.push(sqMesh);
      }
    }

    const piecesGroup = new THREE.Group();
    const highlightsGroup = new THREE.Group();
    scene.add(piecesGroup, highlightsGroup);
    piecesGroupRef.current = piecesGroup;
    highlightsGroupRef.current = highlightsGroup;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 8) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects([...squareMeshes, ...piecesGroup.children], true);
      if (hits.length > 0) {
        let obj: THREE.Object3D | null = hits[0].object;
        while (obj && !obj.userData.square) obj = obj.parent;
        if (obj?.userData.square) handleSquareClick(obj.userData.square as Square);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      controls.dispose();
      disposeGroupGeometries(piecesGroup);
      disposeGroupGeometries(highlightsGroup);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      floorTex.dispose();
      tableTex.dispose();
      frameTex.dispose();
      renderer.dispose();
    };
  }, [activeGame?.id]);

  // Rebuild 3D Pieces ONLY when FEN changes
  useEffect(() => {
    if (!activeGame || !piecesGroupRef.current) return;
    const piecesGroup = piecesGroupRef.current;
    disposeGroupGeometries(piecesGroup);

    const chess = new Chess(activeGame.fen);
    chess.board().forEach((row, rIdx) => {
      row.forEach((cell, fIdx) => {
        if (!cell) return;
        const rank = 8 - rIdx;
        const mesh = buildPieceMesh(cell.type, cell.color);
        mesh.position.set(fIdx - 3.5, 0.05, 3.5 - (rank - 1));
        mesh.userData.square = cell.square;
        piecesGroup.add(mesh);
      });
    });
  }, [activeGame?.fen, activeGame?.id]);

  // Rebuild Highlights (Selected Square, Legal Moves, AND Red King-in-Check Tile)
  useEffect(() => {
    if (!activeGame || !highlightsGroupRef.current) return;
    const highlightsGroup = highlightsGroupRef.current;
    disposeGroupGeometries(highlightsGroup);

    const chess = new Chess(activeGame.fen);

    if (chess.inCheck()) {
      const turnColor = chess.turn();
      chess.board().forEach((row, rIdx) => {
        row.forEach((cell, fIdx) => {
          if (cell && cell.type === 'k' && cell.color === turnColor) {
            const rank = 8 - rIdx;
            const checkTile = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), CHECK_MAT);
            checkTile.rotation.x = -Math.PI / 2;
            checkTile.position.set(fIdx - 3.5, 0.055, 3.5 - (rank - 1));
            highlightsGroup.add(checkTile);
          }
        });
      });
    }

    if (selectedSquare) {
      const f = FILES.indexOf(selectedSquare[0]);
      const r = Number(selectedSquare[1]) - 1;
      const selTile = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), SELECT_MAT);
      selTile.rotation.x = -Math.PI / 2;
      selTile.position.set(f - 3.5, 0.06, 3.5 - r);
      highlightsGroup.add(selTile);
    }

    validMoves.forEach((sq) => {
      const f = FILES.indexOf(sq[0]);
      const r = Number(sq[1]) - 1;
      const dot = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.35, 20), MOVE_DOT_MAT);
      dot.rotation.x = -Math.PI / 2;
      dot.position.set(f - 3.5, 0.07, 3.5 - r);
      highlightsGroup.add(dot);
    });
  }, [selectedSquare, validMoves, activeGame?.fen, activeGame?.id]);

  // ==================== GRAND ESTATE LOBBY VIEW ====================
  if (!activeGame) {
    const activeCount = games.filter((g) => g.status === 'active' || g.status === 'waiting').length;
    const myWins = games.filter((g) => g.winner_id === userId).length;

    return (
      <div className="bg-[#141210] text-[#F6F3EC] rounded-[32px] p-4 sm:p-7 border border-[#C9A86A]/35 shadow-2xl space-y-6">
        {/* GRAND ESTATE HERO BANNER */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          {/* Obsidian & Brushed Gold Estate Plaque */}
          <div className="md:col-span-7 bg-[#1C1916] text-[#F6F3EC] rounded-[24px] p-6 sm:p-8 border border-[#C9A86A]/40 relative overflow-hidden shadow-xl flex flex-col justify-between min-h-[200px]">
            <EstatePatternOverlay />
            <div className="absolute -right-12 -top-12 w-48 h-48 bg-[#C9A86A]/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-[#C9A86A] border border-[#C9A86A]/35 bg-[#C9A86A]/10 px-3 py-1 rounded-full">
                <Crown size={11} /> Grand Estate
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8A8175]">
                3D Marble Set
              </span>
            </div>

            <div className="relative z-10 my-5">
              <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-wide text-[#F6F3EC] leading-tight">
                Millerites <span className="text-[#C9A86A]">Chess</span>
              </h2>
              <p className="text-xs text-[#F6F3EC]/65 mt-1.5 max-w-md leading-relaxed">
                Hand-carved obsidian &amp; ivory 3D board. Challenge the family live, play the AI, or send an SMS invite.
              </p>
            </div>

            <div className="relative z-10 flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#C9A86A]/85 pt-3 border-t border-[#C9A86A]/20">
              <span>Est. Family Arcade</span>
              <span className="text-[#FFFFFF]/25">•</span>
              <span>Classic Rules</span>
            </div>
          </div>

          {/* Carrara Ivory Marble Stats Card */}
          <div className="md:col-span-5 bg-[#F6F3EC] text-[#141210] rounded-[24px] p-6 border border-[#C9A86A]/40 shadow-xl flex flex-col justify-between min-h-[200px]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#8A8175]">
                Terrace Standing
              </span>
              <span className="inline-flex items-center gap-1.5 bg-[#233329] text-[#F6F3EC] text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {activeCount} Live
              </span>
            </div>

            <div className="my-4">
              <p className="font-serif text-4xl font-bold text-[#141210]">{myWins}</p>
              <p className="text-xs font-bold uppercase tracking-widest text-[#8A8175] mt-0.5">
                Recent {myWins === 1 ? 'Victory' : 'Victories'}
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#141210]/10">
              <div className="flex gap-0.5">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <span
                    key={i}
                    className={`w-2.5 h-2.5 ${i % 2 === 0 ? 'bg-[#141210]' : 'bg-[#C9A86A]/60'}`}
                  />
                ))}
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#141210]">
                Your Move
              </span>
            </div>
          </div>
        </div>

        {/* QUICK LAUNCH ACTIONS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleStartBotGame}
            className="p-4 rounded-2xl bg-[#1C1916] hover:bg-[#25211D] border border-[#C9A86A]/35 text-[#F6F3EC] text-left flex items-center gap-3.5 transition-all shadow-md"
          >
            <span className="w-11 h-11 rounded-2xl bg-[#C9A86A]/15 border border-[#C9A86A]/35 flex items-center justify-center text-[#C9A86A] shrink-0">
              <Bot size={20} />
            </span>
            <div>
              <p className="text-sm font-black text-[#F6F3EC]">Play vs. AI Bot</p>
              <p className="text-[11px] text-[#F6F3EC]/60">Instant solo 3D marble match</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleCreateLiveGame(true)}
            className="p-4 rounded-2xl bg-[#C9A86A] hover:bg-[#b89658] text-[#141210] text-left flex items-center gap-3.5 transition-all shadow-md"
          >
            <span className="w-11 h-11 rounded-2xl bg-[#141210]/15 flex items-center justify-center text-[#141210] shrink-0">
              <MessageSquareShare size={20} />
            </span>
            <div>
              <p className="text-sm font-black text-[#141210]">Text an Invite Link</p>
              <p className="text-[11px] text-[#141210]/75 font-semibold">Creates a live board &amp; opens SMS</p>
            </div>
          </button>
        </div>

        {/* CHALLENGE FAMILY MEMBER */}
        <div className="p-4 bg-[#1C1916] border border-[#C9A86A]/25 rounded-2xl space-y-2.5">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#C9A86A] flex items-center gap-1.5">
            <Users size={12} /> Challenge a Family Member
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <select
              value={inviteeId}
              onChange={(e) => setInviteeId(e.target.value)}
              className="flex-1 bg-[#F6F3EC] border border-[#C9A86A]/35 rounded-xl px-3 py-2.5 text-xs font-bold text-[#141210] focus:outline-none"
            >
              <option value="">Open Lobby (Anyone can join)</option>
              {otherMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.first_name} {m.last_name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => handleCreateLiveGame(false)}
              className="bg-[#C9A86A] hover:bg-[#b89658] text-[#141210] text-xs font-black uppercase tracking-wider px-5 py-2.5 rounded-xl flex items-center justify-center gap-1.5 shrink-0 transition-all"
            >
              <Plus size={14} /> Start Live Match
            </button>
          </div>
        </div>

        {/* LIVE & RECENT MATCHES */}
        <div className="space-y-2.5">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#8A8175] px-1">
            Live &amp; Recent Family Matches
          </p>
          {games.length === 0 ? (
            <div className="p-6 text-center bg-[#1C1916] rounded-2xl border border-[#FFFFFF]/10">
              <p className="text-xs text-[#8A8175] font-medium">No live matches yet.</p>
            </div>
          ) : (
            games.map((g) => {
              const isParticipant = g.white_player_id === userId || g.black_player_id === userId;
              return (
                <div
                  key={g.id}
                  className="p-3.5 bg-[#F6F3EC] text-[#141210] border border-[#C9A86A]/30 rounded-2xl flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#141210] truncate">
                      ⚪ {getMemberName(g.white_player_id)} vs ⚫ {getMemberName(g.black_player_id)}
                    </p>
                    <p className="text-[10px] font-bold text-[#8A8175] mt-0.5 uppercase tracking-wider">
                      {g.status === 'waiting'
                        ? 'Waiting for opponent'
                        : g.status === 'finished'
                        ? `Finished • Winner: ${getMemberName(g.winner_id)}`
                        : `${g.turn === 'w' ? 'White' : 'Black'}'s turn`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {g.status === 'waiting' && (
                      <button
                        type="button"
                        onClick={() => sendSmsInvite(g.id)}
                        className="p-2 rounded-full bg-[#141210]/10 hover:bg-[#141210]/20 text-[#141210]"
                        title="Text invite link"
                      >
                        <MessageSquareShare size={13} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleJoinGame(g)}
                      className={`text-xs font-black px-3.5 py-1.5 rounded-full transition-all ${
                        g.status === 'waiting' && !isParticipant
                          ? 'bg-[#C9A86A] text-[#141210]'
                          : 'bg-[#141210] text-[#F6F3EC] hover:bg-[#25211D]'
                      }`}
                    >
                      {isParticipant ? 'Resume' : g.status === 'waiting' ? 'Join' : 'Watch'}
                    </button>
                    {isParticipant && (
                      <button
                        type="button"
                        onClick={() => handleDeleteGame(g.id)}
                        className="p-2 rounded-full bg-[#141210]/10 hover:bg-red-500/20 text-[#141210]/60 hover:text-red-600 transition-colors"
                        title="Cancel / Delete match"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // ==================== GRAND ESTATE 3D ARENA VIEW ====================
  const chessInstance = new Chess(activeGame.fen);
  const myColor =
    activeGame.white_player_id === userId ? 'w' : activeGame.black_player_id === userId ? 'b' : null;
  const isFinished = activeGame.status === 'finished' || chessInstance.isGameOver();
  const isMyTurn = myColor && chessInstance.turn() === myColor && !isFinished;
  const resolvedWinnerId =
    activeGame.winner_id ||
    (chessInstance.isCheckmate()
      ? chessInstance.turn() === 'w'
        ? activeGame.black_player_id
        : activeGame.white_player_id
      : null);

  const endReason = chessInstance.isCheckmate()
    ? 'Checkmate!'
    : chessInstance.isStalemate()
    ? 'Stalemate'
    : chessInstance.isThreefoldRepetition()
    ? 'Draw by Repetition'
    : chessInstance.isInsufficientMaterial()
    ? 'Draw (Insufficient Material)'
    : resolvedWinnerId
    ? 'Match Resigned'
    : 'Draw';

  return (
    <div className="bg-[#141210] text-[#F6F3EC] rounded-[32px] p-4 sm:p-6 border border-[#C9A86A]/35 shadow-2xl space-y-4">
      {/* Top Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            setActiveGame(null);
            setSelectedSquare(null);
            setValidMoves([]);
            setShowIntro(false);
            setIsChatOpen(false);
          }}
          className="text-xs font-bold uppercase tracking-widest text-[#F6F3EC]/85 bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/15 px-3.5 py-2 rounded-full flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft size={13} /> Lobby
        </button>

        <div className="flex items-center gap-1.5 flex-wrap">
          {!activeGame.isBotGame && (
            <>
              <button
                type="button"
                onClick={() => setIsChatOpen((o) => !o)}
                className={`relative text-[11px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1 transition-all ${
                  isChatOpen
                    ? 'bg-[#C9A86A] text-[#141210]'
                    : 'bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/15 text-[#F6F3EC]'
                }`}
              >
                <MessageCircle size={12} /> Chat
                {unreadChat > 0 && !isChatOpen && (
                  <span className="ml-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#C9A86A] text-[#141210] text-[9px] font-black flex items-center justify-center">
                    {unreadChat}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => sendSmsInvite(activeGame.id)}
                className="text-[11px] font-bold text-[#C9A86A] bg-[#C9A86A]/15 hover:bg-[#C9A86A]/25 border border-[#C9A86A]/35 px-3 py-1.5 rounded-full flex items-center gap-1 transition-colors"
              >
                <MessageSquareShare size={12} /> Text Invite
              </button>
              <button
                type="button"
                onClick={() => copyInviteLink(activeGame.id)}
                className="p-2 rounded-full bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/15 text-[#F6F3EC]/80 transition-colors"
                title="Copy invite link"
              >
                {copiedId === activeGame.id ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
              </button>
            </>
          )}

          {!isFinished && myColor && (
            <button
              type="button"
              onClick={handleResign}
              className="p-2 rounded-full bg-[#FFFFFF]/10 hover:bg-red-500/20 text-[#F6F3EC]/75 hover:text-red-300 transition-colors"
              title="Resign Match"
            >
              <Flag size={13} />
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowControlsHint((s) => !s)}
            className="text-[11px] font-bold text-[#F6F3EC]/85 bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/15 px-3 py-1.5 rounded-full flex items-center gap-1 transition-colors"
          >
            <Hand size={12} className="text-[#C9A86A]" /> Controls
          </button>

          <button
            type="button"
            onClick={resetCameraView}
            className="p-2 rounded-full bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/15 text-[#C9A86A] transition-colors"
            title="Reset 3D Camera View"
          >
            <RotateCw size={14} />
          </button>
        </div>
      </div>

      {/* 3D Sunlit Villa Terrace Arena Container */}
      <div className="relative w-full h-[460px] sm:h-[540px] rounded-[24px] overflow-hidden bg-[#dce6d9] border border-[#C9A86A]/55 shadow-2xl">
        <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between gap-2 pointer-events-none">
          <span className="bg-[#141210]/85 backdrop-blur-md border border-[#C9A86A]/50 text-[#C9A86A] font-serif text-xs font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full shadow-lg">
            Millerites Chess
          </span>

          <span
            className={`backdrop-blur-md border text-[11px] font-black uppercase tracking-wider px-4 py-1.5 rounded-full shadow-lg ${
              isFinished
                ? 'bg-[#C9A86A] border-[#C9A86A] text-[#141210]'
                : isMyTurn
                ? 'bg-[#C9A86A] border-[#F6F3EC]/40 text-[#141210]'
                : 'bg-[#141210]/85 border-[#FFFFFF]/20 text-[#F6F3EC]'
            }`}
          >
            {isFinished
              ? 'Match Complete'
              : isMyTurn
              ? '● Your Turn'
              : activeGame.isBotGame
              ? 'AI Thinking...'
              : `${chessInstance.turn() === 'w' ? '⚪ White' : '⚫ Black'} to Move`}
          </span>
        </div>

        {showControlsHint && (
          <div className="absolute top-14 right-3.5 z-20 bg-[#141210]/92 backdrop-blur-md border border-[#C9A86A]/40 text-[#F6F3EC] rounded-2xl p-3.5 text-[11px] space-y-1.5 max-w-[210px] shadow-xl">
            <p className="font-black text-[#C9A86A] uppercase tracking-wider text-[10px]">3D Camera Controls</p>
            <p>• <strong>1-Finger Swipe:</strong> Orbit &amp; Tilt</p>
            <p>• <strong>2-Finger Drag:</strong> Pan Board</p>
            <p>• <strong>Pinch / Scroll:</strong> Zoom In &amp; Out</p>
            <p>• <strong>Tap Piece:</strong> Select &amp; Move</p>
          </div>
        )}

        {webglError ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#141210] text-xs font-semibold gap-3">
            <p>{webglError}</p>
            <button
              type="button"
              onClick={() => setWebglError(null)}
              className="bg-[#141210] text-[#F6F3EC] px-5 py-2 rounded-full text-xs font-black uppercase tracking-wider"
            >
              Reload 3D Board
            </button>
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full touch-none" />
        )}

        {/* LIVE IN-GAME CHAT DRAWER (Multiplayer Only) */}
        {isChatOpen && !activeGame.isBotGame && (
          <div className="absolute inset-x-3 bottom-3 z-20 h-[270px] bg-[#141210]/92 backdrop-blur-xl border border-[#C9A86A]/40 rounded-2xl flex flex-col overflow-hidden shadow-2xl animate-in fade-in duration-200">
            <div className="px-3.5 py-2.5 border-b border-[#FFFFFF]/10 flex items-center justify-between shrink-0">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#C9A86A] flex items-center gap-1.5">
                <MessageCircle size={13} /> Match Chat
              </span>
              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                className="text-[#F6F3EC]/50 hover:text-[#F6F3EC] p-1 rounded-full"
              >
                <X size={14} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
              {chatMessages.length === 0 ? (
                <p className="text-[11px] text-[#F6F3EC]/45 text-center mt-8">
                  No messages yet. Say good luck!
                </p>
              ) : (
                chatMessages.map((msg) => {
                  const isMine = msg.sender_id === userId;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[9px] text-[#F6F3EC]/45 font-semibold px-1 mb-0.5">
                        {isMine ? 'You' : getMemberName(msg.sender_id)}
                      </span>
                      <div
                        className={`max-w-[82%] px-3 py-1.5 rounded-2xl text-xs leading-snug ${
                          isMine
                            ? 'bg-[#C9A86A] text-[#141210] font-semibold rounded-br-sm'
                            : 'bg-[#FFFFFF]/10 text-[#F6F3EC]/90 rounded-bl-sm'
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="p-2 border-t border-[#FFFFFF]/10 flex items-center gap-2 shrink-0">
              <input
                type="text"
                placeholder="Type a message..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                className="flex-1 bg-[#FFFFFF]/10 border border-[#FFFFFF]/15 rounded-full px-3.5 py-1.5 text-xs text-[#F6F3EC] placeholder:text-[#F6F3EC]/40 focus:outline-none focus:border-[#C9A86A]/60"
              />
              <button
                type="button"
                onClick={handleSendChat}
                disabled={!chatInput.trim()}
                className="bg-[#C9A86A] hover:bg-[#b89658] text-[#141210] p-2 rounded-full transition-colors disabled:opacity-40 shrink-0"
              >
                <Send size={13} />
              </button>
            </div>
          </div>
        )}

        {/* CINEMATIC MATCH INTRO OVERLAY */}
        {showIntro && !isFinished && (
          <div className="absolute inset-0 z-30 bg-[#141210]/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-300">
            <EstatePatternOverlay />
            <div className="relative z-10 flex flex-col items-center">
              <span className="inline-flex items-center gap-1.5 bg-[#C9A86A]/15 border border-[#C9A86A]/45 text-[#C9A86A] text-[10px] font-black uppercase tracking-[0.22em] px-3.5 py-1 rounded-full mb-3">
                <Sparkles size={12} /> Grand Estate Terrace
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#F6F3EC] tracking-wide mb-4">
                {getMemberName(activeGame.white_player_id)}{' '}
                <span className="text-[#C9A86A]">vs</span>{' '}
                {getMemberName(activeGame.black_player_id)}
              </h3>
              <p className="text-xs text-[#F6F3EC]/70 max-w-xs mb-6 leading-relaxed">
                Swipe to orbit &amp; tilt the 3D marble board, use two fingers to pan, and tap any piece to make your move.
              </p>
              <button
                type="button"
                onClick={() => setShowIntro(false)}
                className="bg-[#C9A86A] hover:bg-[#b89658] text-[#141210] font-black uppercase tracking-[0.18em] text-xs px-8 py-3.5 rounded-full shadow-lg transition-all active:scale-95"
              >
                Begin Match
              </button>
            </div>
          </div>
        )}

        {/* VICTORY / OUTRO OVERLAY */}
        {isFinished && (
          <div className="absolute inset-0 z-30 bg-[#141210]/88 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-300">
            <div className="w-16 h-16 rounded-full bg-[#C9A86A]/20 border-2 border-[#C9A86A] flex items-center justify-center text-[#C9A86A] mb-4 shadow-lg">
              <Trophy size={30} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.22em] text-[#C9A86A] mb-1">
              {endReason}
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#F6F3EC] mb-2">
              {resolvedWinnerId
                ? `${getMemberName(resolvedWinnerId)} Wins!`
                : 'Match Ended in a Draw'}
            </h3>
            <p className="text-xs text-[#F6F3EC]/65 mb-6">
              ⚪ {getMemberName(activeGame.white_player_id)} vs ⚫ {getMemberName(activeGame.black_player_id)}
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => (activeGame.isBotGame ? handleStartBotGame() : handleCreateLiveGame(false))}
                className="bg-[#C9A86A] hover:bg-[#b89658] text-[#141210] font-black uppercase tracking-wider text-xs px-6 py-3 rounded-full shadow-lg transition-all"
              >
                Play Again
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveGame(null);
                  setSelectedSquare(null);
                  setValidMoves([]);
                }}
                className="bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 text-[#F6F3EC] font-bold uppercase tracking-wider text-xs px-5 py-3 rounded-full transition-all"
              >
                Lobby
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Carrara Ivory Player Plaque Bar */}
      <div className="bg-[#F6F3EC] text-[#141210] rounded-2xl px-4 py-3 border border-[#C9A86A]/35 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded-full bg-[#FFFFFF] border-2 border-[#C9A86A] shadow-sm" />
          <span>{getMemberName(activeGame.white_player_id)}</span>
        </div>

        <span
          className={`flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.16em] ${
            chessInstance.inCheck() ? 'text-red-600' : 'text-[#8A8175]'
          }`}
        >
          <Swords size={12} className="text-[#C9A86A]" />
          {chessInstance.inCheck() ? 'CHECK! Protect your King' : 'Swipe to orbit • Tap to move'}
        </span>

        <div className="flex items-center gap-2">
          <span>{getMemberName(activeGame.black_player_id)}</span>
          <span className="w-3.5 h-3.5 rounded-full bg-[#141210] border-2 border-[#C9A86A] shadow-sm" />
        </div>
      </div>
    </div>
  );
}
