import React, { useState, useEffect, useRef } from 'react';
import {
  Flag,
  Users,
  Bot,
  Copy,
  Check,
  RotateCcw,
  Trophy,
  Zap,
  ChevronLeft,
  ChevronRight,
  Play,
} from 'lucide-react';

interface MillerKartGameProps {
  supabase: any;
  userId: string | null;
  familyMembers: any[];
}

type ItemType = 'boost' | 'banana' | 'lightning' | 'shield' | null;

interface Racer {
  id: string;
  name: string;
  avatarUrl: string | null;
  color: string;
  suitColor: string;
  isBot: boolean;
  x: number;
  y: number;
  angle: number;
  steer: number; // -1..1 for visual kart lean
  speed: number;
  lap: number;
  checkpoint: number; // 0..3
  progress: number;
  item: ItemType;
  boostTimer: number;
  spinTimer: number;
  shieldTimer: number;
  finished: boolean;
  finishTime: number | null;
}

interface BananaHazard {
  id: string;
  x: number;
  y: number;
  ownerId: string;
}

const CANVAS_W = 800;
const CANVAS_H = 520;
const HORIZON_Y = 175;
const FOV = 400;
const TOTAL_LAPS = 3;

const KART_THEMES = [
  { body: '#EF4444', suit: '#2563EB' }, // Classic Red / Blue Overalls
  { body: '#22C55E', suit: '#15803D' }, // Yoshi Green
  { body: '#F59E0B', suit: '#7C3AED' }, // Gold / Purple
  { body: '#06B6D4', suit: '#0F172A' }, // Cyan / Midnight
  { body: '#EC4899', suit: '#BE185D' }, // Peach Pink
  { body: '#8B5CF6', suit: '#FACC15' }, // Violet / Gold
];

// Track geometry (world X, Z plane)
const TRACK_CX = 400;
const TRACK_CY = 260;
const OUTER_RX = 345;
const OUTER_RY = 215;
const INNER_RX = 205;
const INNER_RY = 95;
const MID_RX = (OUTER_RX + INNER_RX) / 2;
const MID_RY = (OUTER_RY + INNER_RY) / 2;

const ITEM_BOXES = [
  { x: TRACK_CX, y: TRACK_CY - MID_RY },
  { x: TRACK_CX + MID_RX, y: TRACK_CY },
  { x: TRACK_CX, y: TRACK_CY + MID_RY },
  { x: TRACK_CX - MID_RX, y: TRACK_CY },
];

const BOOST_PADS = [
  { x: TRACK_CX + 135, y: TRACK_CY - MID_RY + 18 },
  { x: TRACK_CX - 135, y: TRACK_CY + MID_RY - 18 },
];

// Cartoon rounded trees around the track
const SCENERY_TREES = [
  ...Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    return {
      x: TRACK_CX + Math.cos(a) * (OUTER_RX + 42),
      y: TRACK_CY + Math.sin(a) * (OUTER_RY + 42),
      scale: 0.9 + (i % 3) * 0.22,
    };
  }),
  ...Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return {
      x: TRACK_CX + Math.cos(a) * (INNER_RX - 36),
      y: TRACK_CY + Math.sin(a) * (INNER_RY - 28),
      scale: 0.8 + (i % 2) * 0.2,
    };
  }),
];

const ITEM_META: Record<Exclude<ItemType, null>, { emoji: string; label: string }> = {
  boost: { emoji: '🍄', label: 'Turbo Boost' },
  banana: { emoji: '🍌', label: 'Drop Banana' },
  lightning: { emoji: '⚡', label: 'Zap Leader' },
  shield: { emoji: '🛡️', label: 'Star Shield' },
};

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export default function MillerKartGame({
  supabase,
  userId,
  familyMembers,
}: MillerKartGameProps) {
  const [mode, setMode] = useState<'menu' | 'lobby' | 'racing' | 'results'>('menu');
  const [isMultiplayer, setIsMultiplayer] = useState(false);
  const [isHost, setIsHost] = useState(false);
  const [roomCode, setRoomCode] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [lobbyPlayers, setLobbyPlayers] = useState<
    { id: string; name: string; avatarUrl: string | null }[]
  >([]);

  const [countdown, setCountdown] = useState<number | null>(null);
  const [hudState, setHudState] = useState<{
    lap: number;
    place: number;
    total: number;
    item: ItemType;
    banner: string | null;
  }>({ lap: 1, place: 1, total: 4, item: null, banner: null });
  const [standings, setStandings] = useState<Racer[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const racersRef = useRef<Racer[]>([]);
  const bananasRef = useRef<BananaHazard[]>([]);
  const avatarImagesRef = useRef<Record<string, HTMLImageElement>>({});
  const keysRef = useRef<{ left: boolean; right: boolean; accel: boolean }>({
    left: false,
    right: false,
    accel: true,
  });
  const camAngleRef = useRef<number>(0);
  const channelRef = useRef<any>(null);
  const raceStartTimeRef = useRef<number>(0);
  const lastBroadcastRef = useRef<number>(0);
  const winRecordedRef = useRef<boolean>(false);

  const me = familyMembers.find((m) => m.id === userId);
  const myName = me?.first_name || 'You';
  const myAvatar = me?.arcade_avatar_url || me?.avatar_url || null;

  // Preload family avatar images
  useEffect(() => {
    familyMembers.forEach((m) => {
      const src = m.arcade_avatar_url || m.avatar_url;
      if (src && !avatarImagesRef.current[m.id]) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = src;
        avatarImagesRef.current[m.id] = img;
      }
    });
  }, [familyMembers]);

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        useMyItem();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Cleanup Supabase channel on unmount
  useEffect(() => {
    return () => {
      if (channelRef.current && supabase) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [supabase]);

  const recordWin = async () => {
    if (!supabase || !userId || winRecordedRef.current) return;
    winRecordedRef.current = true;
    try {
      const { data: existing } = await supabase
        .from('game_scores')
        .select('*')
        .eq('user_id', userId)
        .eq('game_type', 'kart')
        .maybeSingle();

      if (existing) {
        await supabase
          .from('game_scores')
          .update({ wins: (existing.wins || 0) + 1 })
          .eq('id', existing.id);
      } else {
        await supabase
          .from('game_scores')
          .insert([{ user_id: userId, game_type: 'kart', wins: 1 }]);
      }
    } catch (err) {
      console.error('Could not save kart win:', err);
    }
  };

  const buildStartingGrid = (
    humans: { id: string; name: string; avatarUrl: string | null }[]
  ) => {
    const roster = [...humans];
    const usedIds = new Set(roster.map((p) => p.id));

    const botCandidates = familyMembers.filter((m) => !usedIds.has(m.id));
    let botIdx = 0;
    while (roster.length < 4) {
      const fam = botCandidates[botIdx];
      if (fam) {
        roster.push({
          id: `bot-${fam.id}`,
          name: fam.first_name || `Bot ${botIdx + 1}`,
          avatarUrl: fam.arcade_avatar_url || fam.avatar_url || null,
        });
        if (fam.arcade_avatar_url || fam.avatar_url) {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.src = fam.arcade_avatar_url || fam.avatar_url;
          avatarImagesRef.current[`bot-${fam.id}`] = img;
        }
      } else {
        roster.push({
          id: `bot-cpu-${botIdx}`,
          name: `Racer ${botIdx + 1}`,
          avatarUrl: null,
        });
      }
      botIdx++;
    }

    return roster.map((p, idx): Racer => {
      const row = Math.floor(idx / 2);
      const col = idx % 2;
      const theme = KART_THEMES[idx % KART_THEMES.length];
      return {
        id: p.id,
        name: p.name,
        avatarUrl: p.avatarUrl,
        color: theme.body,
        suitColor: theme.suit,
        isBot: p.id.startsWith('bot-'),
        x: TRACK_CX - 35 - row * 38,
        y: TRACK_CY - MID_RY - 18 + col * 36,
        angle: 0,
        steer: 0,
        speed: 0,
        lap: 1,
        checkpoint: 0,
        progress: 0,
        item: null,
        boostTimer: 0,
        spinTimer: 0,
        shieldTimer: 0,
        finished: false,
        finishTime: null,
      };
    });
  };

  const startSoloRace = () => {
    setIsMultiplayer(false);
    setIsHost(true);
    const grid = buildStartingGrid([
      { id: userId || 'local-player', name: myName, avatarUrl: myAvatar },
    ]);
    launchRace(grid);
  };

  const connectToRoom = (code: string, hostFlag: boolean) => {
    if (!supabase || !userId) return;
    if (channelRef.current) supabase.removeChannel(channelRef.current);

    const cleanCode = code.toUpperCase().trim();
    setRoomCode(cleanCode);
    setIsHost(hostFlag);
    setIsMultiplayer(true);
    setMode('lobby');

    const channel = supabase.channel(`miller-kart-${cleanCode}`, {
      config: {
        presence: { key: userId },
        broadcast: { self: false },
      },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const players = Object.values(state).map((entries: any) => entries[0]);
        setLobbyPlayers(players);
      })
      .on('broadcast', { event: 'race_start' }, ({ payload }: any) => {
        const grid = buildStartingGrid(payload.players);
        launchRace(grid);
      })
      .on('broadcast', { event: 'racer_update' }, ({ payload }: any) => {
        const target = racersRef.current.find((r) => r.id === payload.id);
        if (target && target.id !== userId) {
          target.x = payload.x;
          target.y = payload.y;
          target.angle = payload.angle;
          target.steer = payload.steer || 0;
          target.speed = payload.speed;
          target.lap = payload.lap;
          target.progress = payload.progress;
          target.boostTimer = payload.boostTimer;
          target.spinTimer = payload.spinTimer;
          target.shieldTimer = payload.shieldTimer;
          target.finished = payload.finished;
          target.finishTime = payload.finishTime;
        }
      })
      .on('broadcast', { event: 'drop_banana' }, ({ payload }: any) => {
        bananasRef.current.push(payload.banana);
      })
      .on('broadcast', { event: 'lightning_zap' }, ({ payload }: any) => {
        if (payload.senderId !== userId) {
          const myKart = racersRef.current.find((r) => r.id === userId);
          if (myKart && myKart.shieldTimer <= 0) {
            myKart.spinTimer = 55;
            myKart.speed *= 0.35;
            setHudState((h) => ({ ...h, banner: `⚡ ${payload.senderName} zapped you!` }));
            setTimeout(() => setHudState((h) => ({ ...h, banner: null })), 1800);
          }
        }
      })
      .subscribe(async (status: string) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            id: userId,
            name: myName,
            avatarUrl: myAvatar,
          });
        }
      });

    channelRef.current = channel;
  };

  const handleHostStartMultiplayer = () => {
    if (!channelRef.current) return;
    const players =
      lobbyPlayers.length > 0
        ? lobbyPlayers
        : [{ id: userId || 'local', name: myName, avatarUrl: myAvatar }];

    channelRef.current.send({
      type: 'broadcast',
      event: 'race_start',
      payload: { players },
    });

    const grid = buildStartingGrid(players);
    launchRace(grid);
  };

  const launchRace = (grid: Racer[]) => {
    racersRef.current = grid;
    bananasRef.current = [];
    camAngleRef.current = 0;
    winRecordedRef.current = false;
    setStandings([]);
    setMode('racing');
    setCountdown(3);

    setTimeout(() => setCountdown(2), 900);
    setTimeout(() => setCountdown(1), 1800);
    setTimeout(() => {
      setCountdown(0);
      raceStartTimeRef.current = Date.now();
    }, 2700);
    setTimeout(() => setCountdown(null), 3400);
  };

  const useMyItem = () => {
    const myId = userId || 'local-player';
    const meRacer = racersRef.current.find((r) => r.id === myId);
    if (!meRacer || !meRacer.item || meRacer.finished) return;

    const item = meRacer.item;
    meRacer.item = null;

    if (item === 'boost') {
      meRacer.boostTimer = 75;
    } else if (item === 'shield') {
      meRacer.shieldTimer = 180;
    } else if (item === 'banana') {
      const banana: BananaHazard = {
        id: `${Date.now()}-${Math.random()}`,
        x: meRacer.x - Math.cos(meRacer.angle) * 28,
        y: meRacer.y - Math.sin(meRacer.angle) * 28,
        ownerId: meRacer.id,
      };
      bananasRef.current.push(banana);
      channelRef.current?.send({
        type: 'broadcast',
        event: 'drop_banana',
        payload: { banana },
      });
    } else if (item === 'lightning') {
      racersRef.current.forEach((r) => {
        if (r.id !== meRacer.id && r.shieldTimer <= 0) {
          r.spinTimer = 50;
          r.speed *= 0.4;
        }
      });
      channelRef.current?.send({
        type: 'broadcast',
        event: 'lightning_zap',
        payload: { senderId: meRacer.id, senderName: meRacer.name },
      });
    }
  };

  // Main 60FPS 3D Race Loop
  useEffect(() => {
    if (mode !== 'racing') return;

    let animId: number;
    const myId = userId || 'local-player';

    const isOnTrack = (x: number, y: number) => {
      const dx = x - TRACK_CX;
      const dy = y - TRACK_CY;
      const outer = (dx * dx) / (OUTER_RX * OUTER_RX) + (dy * dy) / (OUTER_RY * OUTER_RY);
      const inner = (dx * dx) / (INNER_RX * INNER_RX) + (dy * dy) / (INNER_RY * INNER_RY);
      return outer <= 1.0 && inner >= 1.0;
    };

    const updateProgress = (r: Racer) => {
      const theta = Math.atan2((r.y - TRACK_CY) / MID_RY, (r.x - TRACK_CX) / MID_RX);
      let norm = theta + Math.PI / 2;
      if (norm < 0) norm += Math.PI * 2;
      const frac = norm / (Math.PI * 2);

      const quad = Math.floor(frac * 4);
      if (quad === (r.checkpoint + 1) % 4) {
        if (r.checkpoint === 3 && quad === 0) {
          r.lap += 1;
          if (r.lap > TOTAL_LAPS && !r.finished) {
            r.finished = true;
            r.finishTime = Date.now() - raceStartTimeRef.current;
          }
        }
        r.checkpoint = quad;
      }

      r.progress = r.lap - 1 + frac;
    };

    const tick = () => {
      const canMove = countdown === null || countdown === 0;
      const racers = racersRef.current;

      racers.forEach((r, idx) => {
        if (r.boostTimer > 0) r.boostTimer--;
        if (r.spinTimer > 0) r.spinTimer--;
        if (r.shieldTimer > 0) r.shieldTimer--;

        const isLocal = r.id === myId;
        const shouldSimulate = isLocal || (r.isBot && (!isMultiplayer || isHost));

        if (canMove && shouldSimulate && !r.finished) {
          const onRoad = isOnTrack(r.x, r.y);
          const maxSpeed = r.boostTimer > 0 ? 5.6 : onRoad ? 3.8 : 1.7;

          if (r.spinTimer > 0) {
            r.angle += 0.25;
            r.steer = 1;
            r.speed *= 0.94;
          } else if (isLocal) {
            const turnSpeed = 0.05;
            let targetSteer = 0;
            if (keysRef.current.left) {
              r.angle -= turnSpeed;
              targetSteer = -1;
            }
            if (keysRef.current.right) {
              r.angle += turnSpeed;
              targetSteer = 1;
            }
            r.steer += (targetSteer - r.steer) * 0.22;

            if (keysRef.current.accel) {
              r.speed = Math.min(maxSpeed, r.speed + 0.14);
            } else {
              r.speed *= 0.96;
            }
          } else if (r.isBot) {
            const currentTheta = Math.atan2(
              (r.y - TRACK_CY) / MID_RY,
              (r.x - TRACK_CX) / MID_RX
            );
            const lookAhead = currentTheta + 0.28;
            const laneOffset = ((idx % 3) - 1) * 18;
            const targetX = TRACK_CX + Math.cos(lookAhead) * (MID_RX + laneOffset);
            const targetY = TRACK_CY + Math.sin(lookAhead) * (MID_RY + laneOffset);
            const desiredAngle = Math.atan2(targetY - r.y, targetX - r.x);

            let diff = desiredAngle - r.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            const step = Math.max(-0.06, Math.min(0.06, diff));
            r.angle += step;
            r.steer += (Math.sign(step) * Math.min(1, Math.abs(step) * 15) - r.steer) * 0.2;

            const botMax = (3.35 + (idx % 3) * 0.16) * (r.boostTimer > 0 ? 1.4 : 1);
            r.speed = Math.min(onRoad ? botMax : 1.8, r.speed + 0.12);
          }

          r.x += Math.cos(r.angle) * r.speed;
          r.y += Math.sin(r.angle) * r.speed;

          r.x = Math.max(15, Math.min(785, r.x));
          r.y = Math.max(15, Math.min(505, r.y));

          // Boost Pads
          BOOST_PADS.forEach((pad) => {
            if (Math.hypot(r.x - pad.x, r.y - pad.y) < 26) {
              r.boostTimer = Math.max(r.boostTimer, 45);
            }
          });

          // Item Boxes
          if (!r.item) {
            ITEM_BOXES.forEach((box) => {
              if (Math.hypot(r.x - box.x, r.y - box.y) < 24) {
                const items: Exclude<ItemType, null>[] = [
                  'boost',
                  'banana',
                  'lightning',
                  'shield',
                ];
                r.item = items[Math.floor(Math.random() * items.length)];
                if (r.isBot) {
                  if (r.item === 'boost') r.boostTimer = 60;
                  if (r.item === 'shield') r.shieldTimer = 140;
                  r.item = null;
                }
              }
            });
          }

          // Banana Collisions
          bananasRef.current = bananasRef.current.filter((b) => {
            if (Math.hypot(r.x - b.x, r.y - b.y) < 20) {
              if (r.shieldTimer <= 0) {
                r.spinTimer = 50;
                r.speed *= 0.3;
              }
              return false;
            }
            return true;
          });

          updateProgress(r);
        }
      });

      // Broadcast at ~16Hz
      const now = Date.now();
      if (isMultiplayer && channelRef.current && now - lastBroadcastRef.current > 60) {
        lastBroadcastRef.current = now;
        racers.forEach((r) => {
          if (r.id === myId || (isHost && r.isBot)) {
            channelRef.current.send({
              type: 'broadcast',
              event: 'racer_update',
              payload: {
                id: r.id,
                x: r.x,
                y: r.y,
                angle: r.angle,
                steer: r.steer,
                speed: r.speed,
                lap: r.lap,
                progress: r.progress,
                boostTimer: r.boostTimer,
                spinTimer: r.spinTimer,
                shieldTimer: r.shieldTimer,
                finished: r.finished,
                finishTime: r.finishTime,
              },
            });
          }
        });
      }

      const sorted = [...racers].sort((a, b) => {
        if (a.finished && b.finished) return (a.finishTime || 0) - (b.finishTime || 0);
        if (a.finished) return -1;
        if (b.finished) return 1;
        return b.progress - a.progress;
      });

      const myPlace = sorted.findIndex((r) => r.id === myId) + 1;
      const myKart = racers.find((r) => r.id === myId);
      const leaderId = sorted[0]?.id;

      if (myKart) {
        if (myKart.spinTimer <= 0) {
          let diff = myKart.angle - camAngleRef.current;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          camAngleRef.current += diff * 0.14;
        }

        setHudState((prev) => ({
          ...prev,
          lap: Math.min(TOTAL_LAPS, myKart.lap),
          place: myPlace || 1,
          total: racers.length,
          item: myKart.item,
        }));

        if (myKart.finished) {
          if (myPlace === 1) recordWin();
          setStandings(sorted);
          setMode('results');
          return;
        }
      }

      draw3DFrame(myKart || racers[0], leaderId, now);
      animId = requestAnimationFrame(tick);
    };

    const draw3DFrame = (myKart: Racer, leaderId: string, now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const camAngle = camAngleRef.current;
      const camDist = myKart.boostTimer > 0 ? 64 : 54;
      const camX = myKart.x - Math.cos(camAngle) * camDist;
      const camZ = myKart.y - Math.sin(camAngle) * camDist;
      const camY = 24;

      const cosA = Math.cos(camAngle);
      const sinA = Math.sin(camAngle);

      const project = (wx: number, wy: number, wz: number) => {
        const dx = wx - camX;
        const dz = wz - camZ;
        const forward = dx * cosA + dz * sinA;
        const right = -dx * sinA + dz * cosA;
        if (forward < 5) return null;
        const scale = FOV / forward;
        return {
          sx: CANVAS_W / 2 + right * scale,
          sy: HORIZON_Y + (camY - wy) * scale,
          scale,
          depth: forward,
        };
      };

      // 1. BRIGHT MARIO KART TOUR SUNNY SKY
      const skyGrad = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
      skyGrad.addColorStop(0, '#38BDF8');
      skyGrad.addColorStop(0.55, '#BAE6FD');
      skyGrad.addColorStop(1, '#FEF08A');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_W, HORIZON_Y);

      // Glowing Sun
      const sunOffset = (((-camAngle / (Math.PI * 2)) % 1) + 1) % 1;
      const sunX = sunOffset * CANVAS_W * 2 - CANVAS_W * 0.5;
      const sunGrad = ctx.createRadialGradient(sunX, HORIZON_Y - 70, 6, sunX, HORIZON_Y - 70, 56);
      sunGrad.addColorStop(0, '#FFFFFF');
      sunGrad.addColorStop(0.35, '#FEF08A');
      sunGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sunX, HORIZON_Y - 70, 56, 0, Math.PI * 2);
      ctx.fill();

      // Puffy Cartoon Clouds
      for (let i = 0; i < 6; i++) {
        const cx =
          ((((i * 220 - camAngle * 140 + now * 0.008) % (CANVAS_W + 240)) + (CANVAS_W + 240)) %
            (CANVAS_W + 240)) -
          120;
        const cy = 38 + (i % 3) * 28;
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath();
        ctx.arc(cx, cy, 20, 0, Math.PI * 2);
        ctx.arc(cx + 18, cy - 8, 24, 0, Math.PI * 2);
        ctx.arc(cx + 38, cy, 19, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lush Green Rolling Mario Hills
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.moveTo(0, HORIZON_Y);
      for (let x = 0; x <= CANVAS_W; x += 20) {
        const worldAng = camAngle + (x - CANVAS_W / 2) / 240;
        const h = 24 + Math.sin(worldAng * 3) * 16 + Math.cos(worldAng * 5) * 8;
        ctx.lineTo(x, HORIZON_Y - h);
      }
      ctx.lineTo(CANVAS_W, HORIZON_Y);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.moveTo(0, HORIZON_Y);
      for (let x = 0; x <= CANVAS_W; x += 20) {
        const worldAng = camAngle + (x - CANVAS_W / 2) / 200 + 1.2;
        const h = 14 + Math.sin(worldAng * 4) * 10;
        ctx.lineTo(x, HORIZON_Y - h);
      }
      ctx.lineTo(CANVAS_W, HORIZON_Y);
      ctx.closePath();
      ctx.fill();

      // 2. VIBRANT GRASS GROUND PLANE
      const grassGrad = ctx.createLinearGradient(0, HORIZON_Y, 0, CANVAS_H);
      grassGrad.addColorStop(0, '#4ADE80');
      grassGrad.addColorStop(1, '#16A34A');
      ctx.fillStyle = grassGrad;
      ctx.fillRect(0, HORIZON_Y, CANVAS_W, CANVAS_H - HORIZON_Y);

      const drawQuad = (
        p1: { x: number; z: number },
        p2: { x: number; z: number },
        p3: { x: number; z: number },
        p4: { x: number; z: number },
        color: string
      ) => {
        const a = project(p1.x, 0, p1.z);
        const b = project(p2.x, 0, p2.z);
        const c = project(p3.x, 0, p3.z);
        const d = project(p4.x, 0, p4.z);
        if (!a || !b || !c || !d) return;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.lineTo(c.sx, c.sy);
        ctx.lineTo(d.sx, d.sy);
        ctx.closePath();
        ctx.fill();
      };

      // 3. 3D PERSPECTIVE TRACK SEGMENTS
      const SEGMENTS = 72;
      for (let i = 0; i < SEGMENTS; i++) {
        const a1 = (i / SEGMENTS) * Math.PI * 2;
        const a2 = ((i + 1) / SEGMENTS) * Math.PI * 2;
        const c1 = Math.cos(a1),
          s1 = Math.sin(a1);
        const c2 = Math.cos(a2),
          s2 = Math.sin(a2);

        const curbColor = i % 2 === 0 ? '#EF4444' : '#FFFFFF';
        const innerCurbColor = i % 2 === 0 ? '#3B82F6' : '#FFFFFF';
        const roadColor = i % 2 === 0 ? '#3F3F46' : '#4B4B54';

        // Outer Red/White Rumble Curb
        drawQuad(
          { x: TRACK_CX + c1 * (OUTER_RX + 11), z: TRACK_CY + s1 * (OUTER_RY + 11) },
          { x: TRACK_CX + c2 * (OUTER_RX + 11), z: TRACK_CY + s2 * (OUTER_RY + 11) },
          { x: TRACK_CX + c2 * OUTER_RX, z: TRACK_CY + s2 * OUTER_RY },
          { x: TRACK_CX + c1 * OUTER_RX, z: TRACK_CY + s1 * OUTER_RY },
          curbColor
        );

        // Main Asphalt
        drawQuad(
          { x: TRACK_CX + c1 * OUTER_RX, z: TRACK_CY + s1 * OUTER_RY },
          { x: TRACK_CX + c2 * OUTER_RX, z: TRACK_CY + s2 * OUTER_RY },
          { x: TRACK_CX + c2 * INNER_RX, z: TRACK_CY + s2 * INNER_RY },
          { x: TRACK_CX + c1 * INNER_RX, z: TRACK_CY + s1 * INNER_RY },
          roadColor
        );

        // Inner Blue/White Rumble Curb
        drawQuad(
          { x: TRACK_CX + c1 * INNER_RX, z: TRACK_CY + s1 * INNER_RY },
          { x: TRACK_CX + c2 * INNER_RX, z: TRACK_CY + s2 * INNER_RY },
          { x: TRACK_CX + c2 * (INNER_RX - 9), z: TRACK_CY + s2 * (INNER_RY - 9) },
          { x: TRACK_CX + c1 * (INNER_RX - 9), z: TRACK_CY + s1 * (INNER_RY - 9) },
          innerCurbColor
        );

        // Bright White Dashed Center Line
        if (i % 2 === 0) {
          drawQuad(
            { x: TRACK_CX + c1 * (MID_RX + 2.5), z: TRACK_CY + s1 * (MID_RY + 2.5) },
            { x: TRACK_CX + c2 * (MID_RX + 2.5), z: TRACK_CY + s2 * (MID_RY + 2.5) },
            { x: TRACK_CX + c2 * (MID_RX - 2.5), z: TRACK_CY + s2 * (MID_RY - 2.5) },
            { x: TRACK_CX + c1 * (MID_RX - 2.5), z: TRACK_CY + s1 * (MID_RY - 2.5) },
            'rgba(255,255,255,0.5)'
          );
        }
      }

      // Checkered Start / Finish Line
      for (let j = 0; j < 8; j++) {
        const z1 = TRACK_CY - OUTER_RY + (j / 8) * (OUTER_RY - INNER_RY);
        const z2 = TRACK_CY - OUTER_RY + ((j + 1) / 8) * (OUTER_RY - INNER_RY);
        drawQuad(
          { x: TRACK_CX - 7, z: z1 },
          { x: TRACK_CX + 7, z: z1 },
          { x: TRACK_CX + 7, z: z2 },
          { x: TRACK_CX - 7, z: z2 },
          j % 2 === 0 ? '#FFFFFF' : '#111827'
        );
      }

      // Glowing Rainbow/Cyan Boost Pads
      BOOST_PADS.forEach((pad) => {
        drawQuad(
          { x: pad.x - 18, z: pad.y - 11 },
          { x: pad.x + 18, z: pad.y - 11 },
          { x: pad.x + 18, z: pad.y + 11 },
          { x: pad.x - 18, z: pad.y + 11 },
          '#06B6D4'
        );
        drawQuad(
          { x: pad.x - 10, z: pad.y - 6 },
          { x: pad.x + 10, z: pad.y - 6 },
          { x: pad.x + 10, z: pad.y + 6 },
          { x: pad.x - 10, z: pad.y + 6 },
          '#FACC15'
        );
      });

      // 4. COLLECT & DEPTH-SORT ALL 3D OBJECTS (Back-to-Front)
      const renderables: { depth: number; draw: () => void }[] = [];

      // Festive Overhead Start/Finish Arch
      const archL = project(TRACK_CX, 0, TRACK_CY - OUTER_RY);
      const archR = project(TRACK_CX, 0, TRACK_CY - INNER_RY);
      const archLT = project(TRACK_CX, 48, TRACK_CY - OUTER_RY);
      const archRT = project(TRACK_CX, 48, TRACK_CY - INNER_RY);
      if (archL && archR && archLT && archRT) {
        renderables.push({
          depth: (archL.depth + archR.depth) / 2,
          draw: () => {
            ctx.strokeStyle = '#EF4444';
            ctx.lineWidth = Math.max(3, archL.scale * 5);
            ctx.beginPath();
            ctx.moveTo(archL.sx, archL.sy);
            ctx.lineTo(archLT.sx, archLT.sy);
            ctx.stroke();

            ctx.lineWidth = Math.max(3, archR.scale * 5);
            ctx.beginPath();
            ctx.moveTo(archR.sx, archR.sy);
            ctx.lineTo(archRT.sx, archRT.sy);
            ctx.stroke();

            // Arch Banner
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#EF4444';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(archLT.sx, archLT.sy);
            ctx.lineTo(archRT.sx, archRT.sy);
            ctx.lineTo(archRT.sx, archRT.sy + Math.max(10, archR.scale * 15));
            ctx.lineTo(archLT.sx, archLT.sy + Math.max(10, archL.scale * 15));
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          },
        });
      }

      // Cartoon Lush Rounded Trees
      SCENERY_TREES.forEach((tree) => {
        const p = project(tree.x, 0, tree.y);
        if (!p || p.depth > 520) return;
        renderables.push({
          depth: p.depth,
          draw: () => {
            const s = p.scale * tree.scale;
            // Ground shadow
            ctx.fillStyle = 'rgba(0,0,0,0.2)';
            ctx.beginPath();
            ctx.ellipse(p.sx, p.sy + 2 * s, 14 * s, 5 * s, 0, 0, Math.PI * 2);
            ctx.fill();
            // Trunk
            ctx.fillStyle = '#78350F';
            ctx.fillRect(p.sx - 4 * s, p.sy - 20 * s, 8 * s, 20 * s);
            // Puffy Green Canopy (Mario Kart style)
            ctx.fillStyle = '#15803D';
            ctx.beginPath();
            ctx.arc(p.sx - 9 * s, p.sy - 24 * s, 12 * s, 0, Math.PI * 2);
            ctx.arc(p.sx + 9 * s, p.sy - 24 * s, 12 * s, 0, Math.PI * 2);
            ctx.arc(p.sx, p.sy - 34 * s, 14 * s, 0, Math.PI * 2);
            ctx.fill();
            // Sunny highlight
            ctx.fillStyle = '#4ADE80';
            ctx.beginPath();
            ctx.arc(p.sx - 4 * s, p.sy - 37 * s, 7 * s, 0, Math.PI * 2);
            ctx.fill();
          },
        });
      });

      // Glossy Crystal '?' Item Blocks (Mario Kart Tour style)
      ITEM_BOXES.forEach((box, i) => {
        const bob = 11 + Math.sin(now / 220 + i) * 3.5;
        const p = project(box.x, bob, box.y);
        if (!p) return;
        renderables.push({
          depth: p.depth,
          draw: () => {
            const sz = Math.max(10, p.scale * 19);
            ctx.save();
            ctx.translate(p.sx, p.sy);
            ctx.rotate(Math.sin(now / 350 + i) * 0.25);

            // Crystal Diamond Block
            const grad = ctx.createLinearGradient(-sz / 2, -sz / 2, sz / 2, sz / 2);
            grad.addColorStop(0, 'rgba(186, 230, 253, 0.92)');
            grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.85)');
            grad.addColorStop(1, 'rgba(129, 140, 248, 0.9)');
            ctx.fillStyle = grad;
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = Math.max(1.5, p.scale * 1.8);
            ctx.beginPath();
            ctx.roundRect(-sz / 2, -sz / 2, sz, sz, sz * 0.22);
            ctx.fill();
            ctx.stroke();

            // Bold White '?'
            ctx.fillStyle = '#FFFFFF';
            ctx.font = `900 ${Math.max(9, Math.round(sz * 0.68))}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('?', 0, sz * 0.24);
            ctx.restore();
          },
        });
      });

      // 3D Bananas
      bananasRef.current.forEach((b) => {
        const p = project(b.x, 5, b.y);
        if (!p) return;
        renderables.push({
          depth: p.depth,
          draw: () => {
            const sz = Math.max(10, Math.round(p.scale * 18));
            ctx.font = `${sz}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText('🍌', p.sx, p.sy + sz * 0.3);
          },
        });
      });

      // 3D CARTOON KARTS + FULL CHARACTER DRIVERS
      racersRef.current.forEach((r) => {
        const p = project(r.x, 0, r.y);
        if (!p) return;
        renderables.push({
          depth: p.depth,
          draw: () => {
            const s = p.scale;
            const lean = (r.steer || 0) * 0.14;
            const bounce = Math.sin(now / 70 + r.x) * (r.speed > 0.5 ? 1.1 * s : 0);

            ctx.save();
            ctx.translate(p.sx, p.sy + bounce);

            // 1. Soft Ground Shadow
            ctx.fillStyle = 'rgba(0,0,0,0.35)';
            ctx.beginPath();
            ctx.ellipse(0, 3 * s, 26 * s, 9 * s, 0, 0, Math.PI * 2);
            ctx.fill();

            // Apply subtle tilt/lean into turns
            ctx.rotate(lean);

            // 2. Chunky Rubber Tires with Gold Rims (Left & Right)
            const drawTire = (tx: number) => {
              // Rubber tire
              ctx.fillStyle = '#18181B';
              ctx.beginPath();
              ctx.roundRect(tx - 5.5 * s, -13 * s, 11 * s, 15 * s, 3.5 * s);
              ctx.fill();
              // Tire highlight
              ctx.fillStyle = '#3F3F46';
              ctx.fillRect(tx - 3.5 * s, -11 * s, 3 * s, 11 * s);
              // Gold Rim hub
              ctx.fillStyle = '#FACC15';
              ctx.beginPath();
              ctx.ellipse(tx + (tx < 0 ? -3.5 : 3.5) * s, -5.5 * s, 2 * s, 4.5 * s, 0, 0, Math.PI * 2);
              ctx.fill();
            };
            drawTire(-20 * s);
            drawTire(20 * s);

            // 3. Rear Engine Block & Dual Chrome Exhaust Pipes
            ctx.fillStyle = '#475569';
            ctx.beginPath();
            ctx.roundRect(-10 * s, -15 * s, 20 * s, 10 * s, 3 * s);
            ctx.fill();

            // Dual Exhaust Pipes
            [-8, 8].forEach((ex) => {
              ctx.fillStyle = '#CBD5E1';
              ctx.strokeStyle = '#334155';
              ctx.lineWidth = Math.max(1, 1.2 * s);
              ctx.beginPath();
              ctx.arc(ex * s, -9 * s, 3.8 * s, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();

              // Inner dark pipe hole
              ctx.fillStyle = '#0F172A';
              ctx.beginPath();
              ctx.arc(ex * s, -9 * s, 2 * s, 0, Math.PI * 2);
              ctx.fill();

              // Animated Turbo Flames when boosting!
              if (r.boostTimer > 0) {
                const flameR = (4.5 + Math.random() * 3.5) * s;
                ctx.fillStyle = '#FF4D00';
                ctx.beginPath();
                ctx.arc(ex * s, -8 * s, flameR, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#FEF08A';
                ctx.beginPath();
                ctx.arc(ex * s, -8 * s, flameR * 0.5, 0, Math.PI * 2);
                ctx.fill();
              }
            });

            // 4. Glossy Pipe-Frame Kart Chassis
            const bodyGrad = ctx.createLinearGradient(0, -21 * s, 0, -5 * s);
            bodyGrad.addColorStop(0, r.color);
            bodyGrad.addColorStop(1, '#111827');
            ctx.fillStyle = bodyGrad;
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = Math.max(1.2, 1.4 * s);
            ctx.beginPath();
            ctx.roundRect(-17 * s, -19 * s, 34 * s, 12 * s, 6 * s);
            ctx.fill();
            ctx.stroke();

            // Glossy Specular Highlight on Kart Hood
            ctx.fillStyle = 'rgba(255,255,255,0.35)';
            ctx.beginPath();
            ctx.roundRect(-12 * s, -17.5 * s, 24 * s, 3.5 * s, 2 * s);
            ctx.fill();

            // 5. Cartoon Character Driver Torso & Arms
            // Bucket Seat Back
            ctx.fillStyle = '#1E293B';
            ctx.beginPath();
            ctx.roundRect(-9 * s, -28 * s, 18 * s, 12 * s, 5 * s);
            ctx.fill();

            // Racing Suit / Overalls Torso
            ctx.fillStyle = r.suitColor;
            ctx.beginPath();
            ctx.roundRect(-10 * s, -30 * s, 20 * s, 14 * s, 7 * s);
            ctx.fill();

            // Colored Sleeves / Shoulders
            ctx.fillStyle = r.color;
            ctx.beginPath();
            ctx.arc(-11 * s, -24 * s, 4.5 * s, 0, Math.PI * 2);
            ctx.arc(11 * s, -24 * s, 4.5 * s, 0, Math.PI * 2);
            ctx.fill();

            // White Cartoon Gloves gripping steering wheel
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(-12 * s + r.steer * 2 * s, -20 * s, 3.2 * s, 0, Math.PI * 2);
            ctx.arc(12 * s + r.steer * 2 * s, -20 * s, 3.2 * s, 0, Math.PI * 2);
            ctx.fill();

            // 6. Family Avatar Driver Head
            const headR = Math.max(8, 12.5 * s);
            const headY = -36 * s;

            ctx.save();
            ctx.beginPath();
            ctx.arc(0, headY, headR, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();

            const img = avatarImagesRef.current[r.id];
            if (img && img.complete && img.naturalWidth > 0) {
              ctx.drawImage(img, -headR, headY - headR, headR * 2, headR * 2);
            } else {
              ctx.fillStyle = '#1C1C2E';
              ctx.fillRect(-headR, headY - headR, headR * 2, headR * 2);
              ctx.fillStyle = '#FFFFFF';
              ctx.font = `bold ${Math.max(8, Math.round(headR))}px sans-serif`;
              ctx.textAlign = 'center';
              ctx.fillText(r.name[0] || 'M', 0, headY + headR * 0.35);
            }
            ctx.restore();

            // Head Outline Ring
            ctx.beginPath();
            ctx.arc(0, headY, headR, 0, Math.PI * 2);
            ctx.strokeStyle = r.id === myId ? '#FACC15' : '#FFFFFF';
            ctx.lineWidth = Math.max(1.5, 2 * s);
            ctx.stroke();

            // Matching Cartoon Racing Cap on Top of Head
            ctx.fillStyle = r.color;
            ctx.beginPath();
            ctx.arc(0, headY - headR * 0.25, headR * 0.96, Math.PI * 1.12, Math.PI * 1.88);
            ctx.fill();
            // White Cap Emblem
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(0, headY - headR * 0.78, Math.max(2.5, 3.2 * s), 0, Math.PI * 2);
            ctx.fill();

            // Leader Crown if currently in 1st Place!
            if (r.id === leaderId && p.depth < 320) {
              ctx.font = `${Math.max(11, Math.round(13 * s))}px sans-serif`;
              ctx.textAlign = 'center';
              ctx.fillText('👑', 0, headY - headR - 5 * s);
            }

            // Star Shield Bubble
            if (r.shieldTimer > 0) {
              ctx.beginPath();
              ctx.arc(0, -22 * s, 28 * s, 0, Math.PI * 2);
              ctx.strokeStyle = '#38BDF8';
              ctx.lineWidth = Math.max(2, 2.8 * s);
              ctx.stroke();
            }

            // Floating Name Tag
            if (p.depth < 340) {
              const fontSize = Math.max(9, Math.min(13, Math.round(10 * s)));
              ctx.font = `bold ${fontSize}px sans-serif`;
              ctx.textAlign = 'center';
              const tagW = Math.max(42, ctx.measureText(r.name).width + 12);
              const tagY = headY - headR - (r.id === leaderId ? 24 : 10) - fontSize;
              ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
              ctx.beginPath();
              ctx.roundRect(-tagW / 2, tagY, tagW, fontSize + 6, 6);
              ctx.fill();
              ctx.fillStyle = r.id === myId ? '#FACC15' : '#FFFFFF';
              ctx.fillText(r.name.slice(0, 10), 0, tagY + fontSize + 1);
            }

            ctx.restore();
          },
        });
      });

      // Draw Back-to-Front
      renderables.sort((a, b) => b.depth - a.depth);
      renderables.forEach((item) => item.draw());

      // 5. BOOST SPEED LINES OVERLAY
      if (myKart.boostTimer > 0) {
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 12; i++) {
          const ang = (i / 12) * Math.PI * 2 + (now % 200) * 0.005;
          ctx.beginPath();
          ctx.moveTo(CANVAS_W / 2 + Math.cos(ang) * 260, CANVAS_H / 2 + Math.sin(ang) * 180);
          ctx.lineTo(CANVAS_W / 2 + Math.cos(ang) * 440, CANVAS_H / 2 + Math.sin(ang) * 300);
          ctx.stroke();
        }
      }

      // 6. CORNER RADAR MINI-MAP
      const mapX = CANVAS_W - 118;
      const mapY = 16;
      const mapW = 102;
      const mapH = 68;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(mapX, mapY, mapW, mapH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(mapX + mapW / 2, mapY + mapH / 2, 36, 22, 0, 0, Math.PI * 2);
      ctx.stroke();

      racersRef.current.forEach((r) => {
        const rx = mapX + (r.x / 800) * mapW;
        const ry = mapY + (r.y / 520) * mapH;
        ctx.fillStyle = r.id === myId ? '#FACC15' : r.color;
        ctx.beginPath();
        ctx.arc(rx, ry, r.id === myId ? 4.5 : 3.2, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [mode, countdown, isMultiplayer, isHost, userId]);

  const placeSuffix = (n: number) =>
    n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th';

  // MENU SCREEN
  if (mode === 'menu') {
    return (
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 bg-[#ff4d00]/10 border border-[#ff4d00]/25 text-[#ff4d00] text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
            <Flag size={11} /> Live 3D Multiplayer Racing
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            Millerites Kart 3D
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Race 3 laps in 3D with cartoon karts, your family avatars, crystal item blocks, and turbo boosts!
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={startSoloRace}
            className="p-6 rounded-3xl bg-[#1C1C2E] hover:bg-slate-800 text-white text-left space-y-3 transition-all shadow-lg"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#ff4d00] flex items-center justify-center">
              <Bot size={22} />
            </div>
            <div>
              <h3 className="text-lg font-black">Quick 3D Race</h3>
              <p className="text-xs text-white/65 mt-1">
                Jump right in against 3 family AI racers.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => connectToRoom(generateRoomCode(), true)}
            className="p-6 rounded-3xl bg-gradient-to-br from-[#ff4d00] to-amber-500 hover:opacity-95 text-white text-left space-y-3 transition-all shadow-lg"
          >
            <div className="w-11 h-11 rounded-2xl bg-black/20 flex items-center justify-center">
              <Users size={22} />
            </div>
            <div>
              <h3 className="text-lg font-black">Create Live Room</h3>
              <p className="text-xs text-white/85 mt-1">
                Get a 4-letter code so the whole family can race live together.
              </p>
            </div>
          </button>
        </div>

        <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-center gap-3">
          <input
            type="text"
            maxLength={4}
            placeholder="Enter 4-letter room code..."
            value={joinCodeInput}
            onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
            className="w-full sm:flex-1 bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm font-black tracking-widest uppercase text-slate-900 placeholder:text-slate-400 placeholder:tracking-normal focus:outline-none focus:border-slate-400"
          />
          <button
            type="button"
            disabled={joinCodeInput.trim().length < 4}
            onClick={() => connectToRoom(joinCodeInput, false)}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-[#1C1C2E] hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider disabled:opacity-40"
          >
            Join Race
          </button>
        </div>
      </div>
    );
  }

  // LOBBY SCREEN
  if (mode === 'lobby') {
    return (
      <div className="space-y-6 text-center">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
            Live Race Room Code
          </p>
          <div className="inline-flex items-center gap-3 mt-2 bg-slate-100 border border-slate-200 px-6 py-3 rounded-2xl">
            <span className="text-3xl font-black tracking-[0.25em] text-slate-900">
              {roomCode}
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(roomCode);
                setCopiedCode(true);
                setTimeout(() => setCopiedCode(false), 1500);
              }}
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
            >
              {copiedCode ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
            </button>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-3xl p-5 space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Racers in Lobby ({lobbyPlayers.length}/4)
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {lobbyPlayers.map((p) => (
              <div key={p.id} className="flex flex-col items-center gap-1.5">
                <div className="w-14 h-14 rounded-2xl bg-slate-200 overflow-hidden ring-2 ring-[#ff4d00]">
                  {p.avatarUrl ? (
                    <img src={p.avatarUrl} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-black text-slate-700">
                      {p.name[0]}
                    </div>
                  )}
                </div>
                <span className="text-xs font-bold text-slate-800">{p.name}</span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-400">
            Empty spots will automatically fill with family AI bots.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (channelRef.current && supabase) supabase.removeChannel(channelRef.current);
              setMode('menu');
            }}
            className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
          >
            Leave
          </button>

          {isHost ? (
            <button
              type="button"
              onClick={handleHostStartMultiplayer}
              className="px-8 py-3 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-lg"
            >
              <Play size={15} /> Start 3D Race
            </button>
          ) : (
            <span className="text-xs font-bold text-slate-500 animate-pulse">
              Waiting for host to start...
            </span>
          )}
        </div>
      </div>
    );
  }

  // RESULTS PODIUM SCREEN
  if (mode === 'results') {
    return (
      <div className="space-y-6 text-center">
        <div>
          <Trophy size={40} className="mx-auto text-amber-500 mb-2" />
          <h2 className="text-2xl font-black text-slate-900">Race Finished!</h2>
          <p className="text-xs text-slate-500 mt-1">
            {standings[0]?.id === (userId || 'local-player')
              ? '🏆 You took 1st Place! Win added to the Family Leaderboard.'
              : `${standings[0]?.name} won the Grand Prix!`}
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-3xl divide-y divide-slate-200/75 overflow-hidden text-left">
          {standings.map((r, idx) => (
            <div key={r.id} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-lg font-black w-8 text-center">
                  {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                </span>
                <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden flex items-center justify-center font-bold text-slate-700">
                  {r.avatarUrl ? (
                    <img src={r.avatarUrl} className="w-full h-full object-cover" />
                  ) : (
                    r.name[0]
                  )}
                </div>
                <span className="text-sm font-bold text-slate-900">
                  {r.name}{' '}
                  {r.isBot && <span className="text-[10px] text-slate-400">(AI)</span>}
                </span>
              </div>
              <span className="text-xs font-bold text-slate-500">
                {r.finishTime
                  ? `${(r.finishTime / 1000).toFixed(1)}s`
                  : `Lap ${Math.min(TOTAL_LAPS, r.lap)}`}
              </span>
            </div>
          ))}
        </div>

        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => setMode('menu')}
            className="px-6 py-3 rounded-2xl bg-[#1C1C2E] hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2"
          >
            <RotateCcw size={14} /> Race Again
          </button>
        </div>
      </div>
    );
  }

  // LIVE 3D RACING SCREEN
  return (
    <div className="space-y-4 select-none">
      {/* HUD BAR */}
      <div className="flex items-center justify-between gap-2 bg-[#141210] text-white px-4 py-3 rounded-2xl">
        <div className="flex items-center gap-4">
          <div>
            <p className="text-[9px] uppercase tracking-widest text-white/50 font-bold">
              Position
            </p>
            <p className="text-lg font-black text-amber-400 leading-none">
              {hudState.place}
              <span className="text-xs">{placeSuffix(hudState.place)}</span>
              <span className="text-xs text-white/40"> / {hudState.total}</span>
            </p>
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-widest text-white/50 font-bold">Lap</p>
            <p className="text-lg font-black leading-none">
              {hudState.lap} <span className="text-xs text-white/40">/ {TOTAL_LAPS}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={useMyItem}
          disabled={!hudState.item}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
            hudState.item
              ? 'bg-[#ff4d00] text-white animate-pulse shadow-lg'
              : 'bg-white/10 text-white/40'
          }`}
        >
          {hudState.item ? (
            <>
              <span className="text-base">{ITEM_META[hudState.item].emoji}</span>
              <span>{ITEM_META[hudState.item].label}</span>
            </>
          ) : (
            <>
              <Zap size={14} /> No Item
            </>
          )}
        </button>
      </div>

      {/* 3D TRACK VIEWPORT */}
      <div className="relative rounded-3xl overflow-hidden border-4 border-slate-900 shadow-2xl bg-[#38BDF8]">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="w-full h-auto block"
        />

        {countdown !== null && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/35 backdrop-blur-[2px] pointer-events-none">
            <span className="text-6xl sm:text-7xl font-black text-amber-400 drop-shadow-[0_6px_20px_rgba(0,0,0,0.8)] animate-bounce">
              {countdown === 0 ? 'GO!' : countdown}
            </span>
          </div>
        )}

        {hudState.banner && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-[#ff4d00] text-white text-xs font-black uppercase tracking-wider px-4 py-2 rounded-full shadow-xl">
            {hudState.banner}
          </div>
        )}
      </div>

      {/* TOUCH & MOBILE STEERING CONTROLS */}
      <div className="grid grid-cols-3 gap-3 pt-1">
        <button
          type="button"
          onMouseDown={() => (keysRef.current.left = true)}
          onMouseUp={() => (keysRef.current.left = false)}
          onMouseLeave={() => (keysRef.current.left = false)}
          onTouchStart={(e) => {
            e.preventDefault();
            keysRef.current.left = true;
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            keysRef.current.left = false;
          }}
          className="py-5 rounded-2xl bg-[#1C1C2E] active:bg-[#ff4d00] text-white font-black flex items-center justify-center touch-none shadow-md"
        >
          <ChevronLeft size={28} />
        </button>

        <button
          type="button"
          onClick={useMyItem}
          disabled={!hudState.item}
          className={`py-5 rounded-2xl font-black text-xs uppercase tracking-wider flex flex-col items-center justify-center touch-none shadow-md transition-all ${
            hudState.item
              ? 'bg-amber-400 active:scale-95 text-slate-900'
              : 'bg-slate-200 text-slate-400'
          }`}
        >
          <span className="text-xl">
            {hudState.item ? ITEM_META[hudState.item].emoji : '❓'}
          </span>
          <span className="text-[10px] mt-0.5">Use Item</span>
        </button>

        <button
          type="button"
          onMouseDown={() => (keysRef.current.right = true)}
          onMouseUp={() => (keysRef.current.right = false)}
          onMouseLeave={() => (keysRef.current.right = false)}
          onTouchStart={(e) => {
            e.preventDefault();
            keysRef.current.right = true;
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            keysRef.current.right = false;
          }}
          className="py-5 rounded-2xl bg-[#1C1C2E] active:bg-[#ff4d00] text-white font-black flex items-center justify-center touch-none shadow-md"
        >
          <ChevronRight size={28} />
        </button>
      </div>

      <p className="text-center text-[11px] text-slate-400 font-medium">
        Auto-gas is ON • Use Arrow Keys / A & D (or buttons above) to steer, Spacebar to use items.
      </p>
    </div>
  );
}
