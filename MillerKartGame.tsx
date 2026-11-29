import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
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
  z: number;
  angle: number;
  steer: number;
  speed: number;
  lap: number;
  checkpoint: number;
  progress: number;
  coins: number;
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
  z: number;
  ownerId: string;
  mesh?: THREE.Object3D;
}

const TOTAL_LAPS = 3;

// World track dimensions (meters)
const OUTER_RX = 92;
const OUTER_RZ = 62;
const INNER_RX = 64;
const INNER_RZ = 34;
const MID_RX = (OUTER_RX + INNER_RX) / 2;
const MID_RZ = (OUTER_RZ + INNER_RZ) / 2;

const KART_THEMES = [
  { body: '#E11D48', suit: '#2563EB' },
  { body: '#10B981', suit: '#065F46' },
  { body: '#F59E0B', suit: '#6D28D9' },
  { body: '#06B6D4', suit: '#1E293B' },
  { body: '#EC4899', suit: '#9D174D' },
  { body: '#8B5CF6', suit: '#FACC15' },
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

// Shared GLB + Draco loader
const gltfLoader = new GLTFLoader();
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
gltfLoader.setDRACOLoader(dracoLoader);

// Loads a .glb from /models/, auto-scales it to targetSize, and rests it flat on y = 0
function loadNormalizedGLB(
  url: string,
  targetSize: number,
  onLoad: (model: THREE.Group) => void
) {
  gltfLoader.load(
    url,
    (gltf) => {
      const root = gltf.scene;
      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = targetSize / maxDim;
      root.scale.setScalar(scale);

      root.position.set(
        -center.x * scale,
        -box.min.y * scale,
        -center.z * scale
      );

      root.traverse((child: any) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      const wrapper = new THREE.Group();
      wrapper.add(root);
      onLoad(wrapper);
    },
    undefined,
    () => {
      // File not present in public/models/ — silently keep built-in fallback mesh
    }
  );
}

// Procedural Cobblestone Texture for Roman Streets
function createCobblestoneTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#2d2a28';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 12;
  const cols = 8;
  const rh = 256 / rows;
  const cw = 256 / cols;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const offset = (r % 2) * (cw / 2);
      const shade = 52 + Math.floor(Math.random() * 28);
      ctx.fillStyle = `rgb(${shade + 6}, ${shade + 2}, ${shade - 4})`;
      ctx.beginPath();
      ctx.roundRect((col * cw + offset) % 256 + 1, r * rh + 1, cw - 3, rh - 3, 3);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(28, 28);
  return tex;
}

// Procedural Roman Sandstone Building Facade with Warm Lit Windows
function createBuildingTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#a68562';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#8c6d4d';
  for (let y = 0; y < 256; y += 32) {
    ctx.fillRect(0, y, 256, 3);
  }

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const wx = 18 + col * 60;
      const wy = 24 + row * 76;
      const lit = (row + col) % 2 === 0;
      ctx.fillStyle = lit ? '#fde68a' : '#3b2f26';
      ctx.beginPath();
      ctx.roundRect(wx, wy, 30, 44, [15, 15, 2, 2]);
      ctx.fill();
      ctx.strokeStyle = '#5c4530';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Procedural Glowing Red Chevron Turn Sign Texture
function createChevronTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(0,0,0,0)';
  ctx.clearRect(0, 0, 256, 128);
  ctx.strokeStyle = '#ff2a4b';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const ox = 42 + i * 74;
    ctx.beginPath();
    ctx.moveTo(ox, 24);
    ctx.lineTo(ox + 36, 64);
    ctx.lineTo(ox, 104);
    ctx.stroke();
  }
  return new THREE.CanvasTexture(c);
}

// Build a 3D Kart + Character Driver with Family Avatar Head
function build3DKartMesh(racer: Racer) {
  const group = new THREE.Group();

  const paintMat = new THREE.MeshStandardMaterial({
    color: racer.color,
    roughness: 0.25,
    metalness: 0.35,
  });
  const suitMat = new THREE.MeshStandardMaterial({
    color: racer.suitColor,
    roughness: 0.6,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({
    color: '#facc15',
    metalness: 0.7,
    roughness: 0.2,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#e2e8f0',
    metalness: 0.9,
    roughness: 0.15,
  });

  // Main Sculpted Chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.7, 3.6), paintMat);
  chassis.position.set(0, 0.65, 0);
  chassis.castShadow = true;
  group.add(chassis);

  // Front Tapered Nose
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 1.1), paintMat);
  nose.position.set(0, 0.58, 2.0);
  nose.castShadow = true;
  group.add(nose);

  // Rear Spoiler
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.5), paintMat);
  spoiler.position.set(0, 1.45, -1.65);
  group.add(spoiler);

  // 4 Chunky Rubber Tires + Gold Rims
  const wheelGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.45, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.48, 12);
  rimGeo.rotateZ(Math.PI / 2);

  const wheelPositions = [
    [-1.25, 0.55, 1.25],
    [1.25, 0.55, 1.25],
    [-1.3, 0.6, -1.2],
    [1.3, 0.6, -1.2],
  ];
  const wheels: THREE.Object3D[] = [];
  wheelPositions.forEach(([wx, wy, wz]) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, wy, wz);
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, rimMat);
    wGroup.add(tire, rim);
    group.add(wGroup);
    wheels.push(wGroup);
  });

  // Dual Chrome Exhaust Pipes + Turbo Flames
  const pipeGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.8, 12);
  pipeGeo.rotateX(Math.PI / 2);
  const flameMat = new THREE.MeshBasicMaterial({ color: '#ff6b00' });
  const flameGeo = new THREE.ConeGeometry(0.24, 1.2, 8);
  flameGeo.rotateX(-Math.PI / 2);
  const flames: THREE.Mesh[] = [];

  [-0.55, 0.55].forEach((px) => {
    const pipe = new THREE.Mesh(pipeGeo, chromeMat);
    pipe.position.set(px, 0.9, -1.9);
    group.add(pipe);

    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(px, 0.9, -2.7);
    flame.visible = false;
    group.add(flame);
    flames.push(flame);
  });

  // Driver Torso (Racing Suit)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.58, 1.0, 12), suitMat);
  torso.position.set(0, 1.45, -0.2);
  torso.castShadow = true;
  group.add(torso);

  // Driver Head + Floating Family Avatar Badge
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.35, -0.15);

  const headSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 16, 16),
    new THREE.MeshStandardMaterial({ color: '#f3d2b3', roughness: 0.6 })
  );
  headSphere.castShadow = true;
  headGroup.add(headSphere);

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
    paintMat
  );
  cap.position.y = 0.05;
  headGroup.add(cap);

  const badgeCanvas = document.createElement('canvas');
  badgeCanvas.width = 128;
  badgeCanvas.height = 128;
  const bctx = badgeCanvas.getContext('2d')!;
  const drawInitial = () => {
    bctx.fillStyle = '#1C1C2E';
    bctx.beginPath();
    bctx.arc(64, 64, 58, 0, Math.PI * 2);
    bctx.fill();
    bctx.fillStyle = '#ffffff';
    bctx.font = 'bold 56px sans-serif';
    bctx.textAlign = 'center';
    bctx.fillText(racer.name[0]?.toUpperCase() || 'M', 64, 84);
    bctx.strokeStyle = '#facc15';
    bctx.lineWidth = 8;
    bctx.stroke();
  };
  drawInitial();
  const badgeTex = new THREE.CanvasTexture(badgeCanvas);

  if (racer.avatarUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      bctx.clearRect(0, 0, 128, 128);
      bctx.save();
      bctx.beginPath();
      bctx.arc(64, 64, 58, 0, Math.PI * 2);
      bctx.clip();
      bctx.drawImage(img, 6, 6, 116, 116);
      bctx.restore();
      bctx.beginPath();
      bctx.arc(64, 64, 58, 0, Math.PI * 2);
      bctx.strokeStyle = '#facc15';
      bctx.lineWidth = 8;
      bctx.stroke();
      badgeTex.needsUpdate = true;
    };
    img.src = racer.avatarUrl;
  }

  const avatarSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: badgeTex, transparent: true })
  );
  avatarSprite.scale.set(1.55, 1.55, 1);
  avatarSprite.position.set(0, 1.25, 0);
  headGroup.add(avatarSprite);

  group.add(headGroup);

  // Star Shield Sphere
  const shield = new THREE.Mesh(
    new THREE.SphereGeometry(2.3, 18, 18),
    new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.28,
      wireframe: true,
    })
  );
  shield.position.set(0, 1.3, 0);
  shield.visible = false;
  group.add(shield);

  // Drift Spark Glows on Rear Tires
  const sparkMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
  const leftSpark = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), sparkMat);
  leftSpark.position.set(-1.35, 0.35, -1.5);
  leftSpark.visible = false;
  const rightSpark = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), sparkMat);
  rightSpark.position.set(1.35, 0.35, -1.5);
  rightSpark.visible = false;
  group.add(leftSpark, rightSpark);

  group.userData = { wheels, flames, shield, leftSpark, rightSpark };
  return group;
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
    coins: number;
    item: ItemType;
    banner: string | null;
    dots: { x: number; z: number; color: string; isMe: boolean }[];
  }>({ lap: 1, place: 1, total: 4, coins: 0, item: null, banner: null, dots: [] });
  const [standings, setStandings] = useState<Racer[]>([]);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const racersRef = useRef<Racer[]>([]);
  const bananasRef = useRef<BananaHazard[]>([]);
  const keysRef = useRef<{ left: boolean; right: boolean; accel: boolean }>({
    left: false,
    right: false,
    accel: true,
  });
  const channelRef = useRef<any>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const raceStartTimeRef = useRef<number>(0);
  const lastBroadcastRef = useRef<number>(0);
  const winRecordedRef = useRef<boolean>(false);

  const me = familyMembers.find((m) => m.id === userId);
  const myName = me?.first_name || 'You';
  const myAvatar = me?.arcade_avatar_url || me?.avatar_url || null;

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
        x: -8 - row * 8,
        z: -MID_RZ - 4 + col * 8,
        angle: 0,
        steer: 0,
        speed: 0,
        lap: 1,
        checkpoint: 0,
        progress: 0,
        coins: 0,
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

  const spawnBananaMesh = (banana: BananaHazard) => {
    if (!sceneRef.current) return;
    const mesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.7, 1.3, 8),
      new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.3 })
    );
    mesh.position.set(banana.x, 0.7, banana.z);
    sceneRef.current.add(mesh);
    banana.mesh = mesh;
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
      config: { presence: { key: userId }, broadcast: { self: false } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        setLobbyPlayers(Object.values(state).map((entries: any) => entries[0]));
      })
      .on('broadcast', { event: 'race_start' }, ({ payload }: any) => {
        launchRace(buildStartingGrid(payload.players));
      })
      .on('broadcast', { event: 'racer_update' }, ({ payload }: any) => {
        const target = racersRef.current.find((r) => r.id === payload.id);
        if (target && target.id !== userId) {
          Object.assign(target, payload);
        }
      })
      .on('broadcast', { event: 'drop_banana' }, ({ payload }: any) => {
        const b: BananaHazard = payload.banana;
        spawnBananaMesh(b);
        bananasRef.current.push(b);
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
          await channel.track({ id: userId, name: myName, avatarUrl: myAvatar });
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
    launchRace(buildStartingGrid(players));
  };

  const launchRace = (grid: Racer[]) => {
    racersRef.current = grid;
    bananasRef.current = [];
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
      meRacer.boostTimer = 80;
    } else if (item === 'shield') {
      meRacer.shieldTimer = 200;
    } else if (item === 'banana') {
      const banana: BananaHazard = {
        id: `${Date.now()}-${Math.random()}`,
        x: meRacer.x - Math.cos(meRacer.angle) * 4.5,
        z: meRacer.z - Math.sin(meRacer.angle) * 4.5,
        ownerId: meRacer.id,
      };
      spawnBananaMesh(banana);
      bananasRef.current.push(banana);
      channelRef.current?.send({
        type: 'broadcast',
        event: 'drop_banana',
        payload: { banana: { id: banana.id, x: banana.x, z: banana.z, ownerId: banana.ownerId } },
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

  // THREE.JS WEBGL 3D ROMAN CITY RACE ENGINE
  useEffect(() => {
    if (mode !== 'racing' || !mountRef.current) return;

    const container = mountRef.current;
    const width = container.clientWidth || 800;
    const height = Math.round(width * 0.62);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0c1428');
    scene.fog = new THREE.FogExp2('#131b33', 0.0052);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(62, width / height, 0.5, 450);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting
    const hemiLight = new THREE.HemisphereLight('#60a5fa', '#78350f', 0.85);
    scene.add(hemiLight);

    const moonLight = new THREE.DirectionalLight('#fde68a', 1.35);
    moonLight.position.set(60, 90, 40);
    moonLight.castShadow = true;
    scene.add(moonLight);

    // Starfield Dome
    const starGeo = new THREE.BufferGeometry();
    const starVerts: number[] = [];
    for (let i = 0; i < 400; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 180 + Math.random() * 140;
      starVerts.push(Math.cos(a) * r, 35 + Math.random() * 110, Math.sin(a) * r);
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#fef9c3', size: 1.1 })));

    // Ground Plaza
    const plaza = new THREE.Mesh(
      new THREE.PlaneGeometry(520, 520),
      new THREE.MeshStandardMaterial({ color: '#1e2420', roughness: 0.95 })
    );
    plaza.rotation.x = -Math.PI / 2;
    plaza.receiveShadow = true;
    scene.add(plaza);

    // 3D Cobblestone Road Ring
    const cobbleTex = createCobblestoneTexture();
    const roadShape = new THREE.Shape();
    roadShape.absellipse(0, 0, OUTER_RX, OUTER_RZ, 0, Math.PI * 2, false, 0);
    const roadHole = new THREE.Path();
    roadHole.absellipse(0, 0, INNER_RX, INNER_RZ, 0, Math.PI * 2, true, 0);
    roadShape.holes.push(roadHole);

    const roadMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(roadShape, 84),
      new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.82 })
    );
    roadMesh.rotation.x = Math.PI / 2;
    roadMesh.position.y = 0.08;
    roadMesh.receiveShadow = true;
    scene.add(roadMesh);

    // Red/White Curbs around Track Edges
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const curbMat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? '#dc2626' : '#f8fafc',
        roughness: 0.6,
      });
      const outCurb = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.35, 2.2), curbMat);
      outCurb.position.set(Math.cos(a) * (OUTER_RX + 1), 0.18, Math.sin(a) * (OUTER_RZ + 1));
      outCurb.rotation.y = -a + Math.PI / 2;
      scene.add(outCurb);

      const inCurb = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.35, 1.8), curbMat);
      inCurb.position.set(Math.cos(a) * (INNER_RX - 1), 0.18, Math.sin(a) * (INNER_RZ - 1));
      inCurb.rotation.y = -a + Math.PI / 2;
      scene.add(inCurb);
    }

    // Start / Finish Roman Archway
    const archGroup = new THREE.Group();
    archGroup.position.set(0, 0, -MID_RZ);
    const pillarMat = new THREE.MeshStandardMaterial({ color: '#d6bfa0', roughness: 0.7 });
    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 15, 2.6), pillarMat);
    leftPillar.position.set(0, 7.5, -(OUTER_RZ - INNER_RZ) / 2 - 1);
    const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 15, 2.6), pillarMat);
    rightPillar.position.set(0, 7.5, (OUTER_RZ - INNER_RZ) / 2 + 1);
    const crossBeam = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 3.2, OUTER_RZ - INNER_RZ + 5),
      new THREE.MeshStandardMaterial({ color: '#141210', roughness: 0.4 })
    );
    crossBeam.position.set(0, 14.2, 0);
    archGroup.add(leftPillar, rightPillar, crossBeam);
    scene.add(archGroup);

    // Center Roman Colosseum Fallback
    const buildingTex = createBuildingTexture();
    const colosseum = new THREE.Mesh(
      new THREE.CylinderGeometry(24, 26, 22, 28, 1, true),
      new THREE.MeshStandardMaterial({
        map: buildingTex,
        side: THREE.DoubleSide,
        roughness: 0.75,
      })
    );
    colosseum.position.set(0, 11, 0);
    scene.add(colosseum);

    const colLight = new THREE.PointLight('#fb923c', 60, 70);
    colLight.position.set(0, 14, 0);
    scene.add(colLight);

    // Fallback Procedural Buildings + Streetlamps
    const proceduralBuildingsGroup = new THREE.Group();
    const buildingMat = new THREE.MeshStandardMaterial({ map: buildingTex, roughness: 0.8 });
    const lampPostMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.7 });
    const lampBulbMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });

    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const bw = 12 + (i % 3) * 5;
      const bh = 16 + (i % 4) * 6;
      const bd = 12;
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), buildingMat);
      bldg.position.set(Math.cos(a) * (OUTER_RX + 14), bh / 2, Math.sin(a) * (OUTER_RZ + 14));
      bldg.rotation.y = -a;
      proceduralBuildingsGroup.add(bldg);

      if (i % 2 === 0) {
        const lx = Math.cos(a) * (OUTER_RX + 3.5);
        const lz = Math.sin(a) * (OUTER_RZ + 3.5);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 9, 8), lampPostMat);
        post.position.set(lx, 4.5, lz);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 10), lampBulbMat);
        bulb.position.set(lx, 9.2, lz);
        scene.add(post, bulb);
      }
    }
    scene.add(proceduralBuildingsGroup);

    // Fallback Procedural Cypress Trees
    const proceduralTreesGroup = new THREE.Group();
    const cypressMat = new THREE.MeshStandardMaterial({ color: '#14532d', roughness: 0.9 });
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const tree = new THREE.Mesh(new THREE.ConeGeometry(2.1, 12, 8), cypressMat);
      tree.position.set(Math.cos(a) * (INNER_RX - 8), 6, Math.sin(a) * (INNER_RZ - 6));
      proceduralTreesGroup.add(tree);
    }
    scene.add(proceduralTreesGroup);

    // Glowing Red Turn Chevrons
    const chevronTex = createChevronTexture();
    const chevronMat = new THREE.MeshBasicMaterial({
      map: chevronTex,
      transparent: true,
      side: THREE.DoubleSide,
    });
    [0.15, Math.PI - 0.15, Math.PI + 0.15, Math.PI * 2 - 0.15].forEach((a) => {
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.5), chevronMat);
      sign.position.set(Math.cos(a) * (OUTER_RX + 3), 4.5, Math.sin(a) * (OUTER_RZ + 3));
      sign.lookAt(0, 4.5, 0);
      scene.add(sign);
    });

    // Boost Strips
    const boostCoords = [
      { x: 35, z: -MID_RZ + 3 },
      { x: -35, z: MID_RZ - 3 },
    ];
    boostCoords.forEach((bp) => {
      const pad = new THREE.Mesh(
        new THREE.PlaneGeometry(10, 5),
        new THREE.MeshBasicMaterial({ color: '#06b6d4', side: THREE.DoubleSide })
      );
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(bp.x, 0.15, bp.z);
      scene.add(pad);
    });

    // Crystal '?' Item Boxes
    const itemBoxCoords = [
      { x: 0, z: MID_RZ },
      { x: MID_RX, z: 0 },
      { x: -MID_RX, z: 0 },
      { x: 22, z: -MID_RZ },
    ];
    const itemBoxMeshes: THREE.Mesh[] = [];
    const boxMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.65,
      roughness: 0.15,
      metalness: 0.4,
      transparent: true,
      opacity: 0.88,
    });
    itemBoxCoords.forEach((c) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 2.6), boxMat);
      box.position.set(c.x, 2.2, c.z);
      scene.add(box);
      itemBoxMeshes.push(box);
    });

    // Spinning Gold Coins
    const coinMeshes: { mesh: THREE.Mesh; x: number; z: number; active: boolean }[] = [];
    const coinGeo = new THREE.CylinderGeometry(0.85, 0.85, 0.22, 16);
    coinGeo.rotateZ(Math.PI / 2);
    const coinMat = new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#ca8a04',
      emissiveIntensity: 0.4,
      metalness: 0.8,
      roughness: 0.2,
    });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.2;
      const cx = Math.cos(a) * MID_RX;
      const cz = Math.sin(a) * MID_RZ;
      const coin = new THREE.Mesh(coinGeo, coinMat);
      coin.position.set(cx, 1.3, cz);
      scene.add(coin);
      coinMeshes.push({ mesh: coin, x: cx, z: cz, active: true });
    }

    // Create 3D Kart Meshes for Every Racer
    const kartMeshes: Record<string, THREE.Group> = {};
    racersRef.current.forEach((r) => {
      const mesh = build3DKartMesh(r);
      mesh.position.set(r.x, 0, r.z);
      scene.add(mesh);
      kartMeshes[r.id] = mesh;
    });

    // --- HOT-SWAP CUSTOM .GLB MODELS FROM public/models/ ---
    // 1. Custom 3D Kart (.glb)
    loadNormalizedGLB('/models/kart.glb', 3.8, (kartTemplate) => {
      racersRef.current.forEach((r) => {
        const kartGroup = kartMeshes[r.id];
        if (!kartGroup) return;

        kartGroup.children.forEach((child) => {
          const { flames, shield, leftSpark, rightSpark } = kartGroup.userData;
          const keep =
            child === shield ||
            child === leftSpark ||
            child === rightSpark ||
            flames.includes(child) ||
            child.children.some((c) => c instanceof THREE.Sprite);
          if (!keep) child.visible = false;
        });

        const customKart = kartTemplate.clone(true);
        // If your kart.glb drives backward, uncomment the line below:
        // customKart.rotation.y = Math.PI;
        kartGroup.add(customKart);
      });
    });

    // 2. Custom Center Landmark (.glb)
    loadNormalizedGLB('/models/colosseum.glb', 52, (colModel) => {
      colosseum.visible = false;
      colModel.position.set(0, 0, 0);
      scene.add(colModel);
    });

    // 3. Custom City Buildings (.glb)
    loadNormalizedGLB('/models/building.glb', 22, (bldgTemplate) => {
      proceduralBuildingsGroup.visible = false;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const b = bldgTemplate.clone(true);
        b.position.set(Math.cos(a) * (OUTER_RX + 18), 0, Math.sin(a) * (OUTER_RZ + 18));
        b.rotation.y = -a + Math.PI / 2;
        scene.add(b);
      }
    });

    // 4. Custom Trees (.glb)
    loadNormalizedGLB('/models/tree.glb', 12, (treeTemplate) => {
      proceduralTreesGroup.visible = false;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const t = treeTemplate.clone(true);
        t.position.set(Math.cos(a) * (INNER_RX - 8), 0, Math.sin(a) * (INNER_RZ - 6));
        scene.add(t);
      }
    });

    const myId = userId || 'local-player';
    let camYaw = 0;
    let animId: number;

    const isOnTrack = (x: number, z: number) => {
      const outer = (x * x) / (OUTER_RX * OUTER_RX) + (z * z) / (OUTER_RZ * OUTER_RZ);
      const inner = (x * x) / (INNER_RX * INNER_RX) + (z * z) / (INNER_RZ * INNER_RZ);
      return outer <= 1.02 && inner >= 0.98;
    };

    const updateProgress = (r: Racer) => {
      const theta = Math.atan2(r.z / MID_RZ, r.x / MID_RX);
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

    const animate = () => {
      const now = Date.now();
      const canMove = countdown === null || countdown === 0;
      const racers = racersRef.current;

      itemBoxMeshes.forEach((b, idx) => {
        b.rotation.y += 0.03;
        b.rotation.x += 0.015;
        b.position.y = 2.2 + Math.sin(now / 260 + idx) * 0.45;
      });
      coinMeshes.forEach((c) => {
        if (c.active) c.mesh.rotation.y += 0.06;
      });

      racers.forEach((r, idx) => {
        if (r.boostTimer > 0) r.boostTimer--;
        if (r.spinTimer > 0) r.spinTimer--;
        if (r.shieldTimer > 0) r.shieldTimer--;

        const isLocal = r.id === myId;
        const shouldSim = isLocal || (r.isBot && (!isMultiplayer || isHost));

        if (canMove && shouldSim && !r.finished) {
          const onRoad = isOnTrack(r.x, r.z);
          const coinBonus = Math.min(0.15, r.coins * 0.015);
          const maxSpeed = (r.boostTimer > 0 ? 1.55 : onRoad ? 1.05 : 0.48) + coinBonus;

          if (r.spinTimer > 0) {
            r.angle += 0.24;
            r.steer = 1;
            r.speed *= 0.93;
          } else if (isLocal) {
            let targetSteer = 0;
            if (keysRef.current.left) {
              r.angle -= 0.044;
              targetSteer = -1;
            }
            if (keysRef.current.right) {
              r.angle += 0.044;
              targetSteer = 1;
            }
            r.steer += (targetSteer - r.steer) * 0.2;
            r.speed = Math.min(maxSpeed, r.speed + 0.04);
          } else if (r.isBot) {
            const curTheta = Math.atan2(r.z / MID_RZ, r.x / MID_RX);
            const lookAhead = curTheta + 0.26;
            const lane = ((idx % 3) - 1) * 5.5;
            const tx = Math.cos(lookAhead) * (MID_RX + lane);
            const tz = Math.sin(lookAhead) * (MID_RZ + lane);
            const desired = Math.atan2(tz - r.z, tx - r.x);
            let diff = desired - r.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            const step = Math.max(-0.055, Math.min(0.055, diff));
            r.angle += step;
            r.steer += (Math.sign(step) * 0.7 - r.steer) * 0.18;
            const botMax = (0.9 + (idx % 3) * 0.045) * (r.boostTimer > 0 ? 1.4 : 1);
            r.speed = Math.min(onRoad ? botMax : 0.5, r.speed + 0.035);
          }

          r.x += Math.cos(r.angle) * r.speed;
          r.z += Math.sin(r.angle) * r.speed;

          boostCoords.forEach((bp) => {
            if (Math.hypot(r.x - bp.x, r.z - bp.z) < 6.5) {
              r.boostTimer = Math.max(r.boostTimer, 45);
            }
          });

          if (!r.item) {
            itemBoxCoords.forEach((c) => {
              if (Math.hypot(r.x - c.x, r.z - c.z) < 4.5) {
                const items: Exclude<ItemType, null>[] = ['boost', 'banana', 'lightning', 'shield'];
                r.item = items[Math.floor(Math.random() * items.length)];
                if (r.isBot) {
                  if (r.item === 'boost') r.boostTimer = 60;
                  if (r.item === 'shield') r.shieldTimer = 140;
                  r.item = null;
                }
              }
            });
          }

          coinMeshes.forEach((c) => {
            if (c.active && Math.hypot(r.x - c.x, r.z - c.z) < 3.4) {
              c.active = false;
              c.mesh.visible = false;
              r.coins = Math.min(10, r.coins + 1);
              setTimeout(() => {
                c.active = true;
                c.mesh.visible = true;
              }, 8000);
            }
          });

          bananasRef.current = bananasRef.current.filter((b) => {
            if (Math.hypot(r.x - b.x, r.z - b.z) < 3.2) {
              if (r.shieldTimer <= 0) {
                r.spinTimer = 50;
                r.speed *= 0.3;
              }
              if (b.mesh) scene.remove(b.mesh);
              return false;
            }
            return true;
          });

          updateProgress(r);
        }

        const mesh = kartMeshes[r.id];
        if (mesh) {
          mesh.position.set(r.x, 0, r.z);
          mesh.rotation.y = Math.PI / 2 - r.angle;
          mesh.rotation.z = -r.steer * 0.12;

          const { wheels, flames, shield, leftSpark, rightSpark } = mesh.userData;
          wheels.forEach((w: THREE.Object3D) => {
            w.rotation.x += r.speed * 0.45;
          });
          flames.forEach((f: THREE.Mesh) => {
            f.visible = r.boostTimer > 0;
            if (f.visible) f.scale.set(1, 1, 0.8 + Math.random() * 0.6);
          });
          shield.visible = r.shieldTimer > 0;
          const drifting = Math.abs(r.steer) > 0.45 && r.speed > 0.65;
          leftSpark.visible = drifting;
          rightSpark.visible = drifting;
        }
      });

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
                z: r.z,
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

      const myKart = racers.find((r) => r.id === myId) || racers[0];
      if (myKart) {
        if (myKart.spinTimer <= 0) {
          let diff = myKart.angle - camYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          camYaw += diff * 0.12;
        }
        const camDist = myKart.boostTimer > 0 ? 11.5 : 9.6;
        camera.position.set(
          myKart.x - Math.cos(camYaw) * camDist,
          4.8,
          myKart.z - Math.sin(camYaw) * camDist
        );
        camera.lookAt(
          myKart.x + Math.cos(camYaw) * 10,
          1.8,
          myKart.z + Math.sin(camYaw) * 10
        );
      }

      const sorted = [...racers].sort((a, b) => {
        if (a.finished && b.finished) return (a.finishTime || 0) - (b.finishTime || 0);
        if (a.finished) return -1;
        if (b.finished) return 1;
        return b.progress - a.progress;
      });
      const myPlace = sorted.findIndex((r) => r.id === myId) + 1;

      if (myKart) {
        setHudState((prev) => ({
          ...prev,
          lap: Math.min(TOTAL_LAPS, myKart.lap),
          place: myPlace || 1,
          total: racers.length,
          coins: myKart.coins,
          item: myKart.item,
          dots: racers.map((r) => ({
            x: ((r.x + OUTER_RX + 10) / ((OUTER_RX + 10) * 2)) * 100,
            z: ((r.z + OUTER_RZ + 10) / ((OUTER_RZ + 10) * 2)) * 100,
            color: r.color,
            isMe: r.id === myId,
          })),
        }));

        if (myKart.finished) {
          if (myPlace === 1) recordWin();
          setStandings(sorted);
          setMode('results');
          return;
        }
      }

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      renderer.dispose();
    };
  }, [mode, countdown, isMultiplayer, isHost, userId]);

  const placeSuffix = (n: number) =>
    n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th';

  if (mode === 'menu') {
    return (
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 bg-[#ff4d00]/10 border border-[#ff4d00]/25 text-[#ff4d00] text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
            <Flag size={11} /> WebGL 3D City Circuit
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            Millerites Kart 3D
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Race through a lit nighttime Roman city circuit with 3D karts, your family avatars, drift sparks, and Mario Kart items!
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
                  {r.name} {r.isBot && <span className="text-[10px] text-slate-400">(AI)</span>}
                </span>
              </div>
              <span className="text-xs font-bold text-slate-500">
                {r.finishTime ? `${(r.finishTime / 1000).toFixed(1)}s` : `Lap ${Math.min(TOTAL_LAPS, r.lap)}`}
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setMode('menu')}
          className="px-6 py-3 rounded-2xl bg-[#1C1C2E] hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider inline-flex items-center gap-2"
        >
          <RotateCcw size={14} /> Race Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 select-none">
      {/* 3D WEBGL VIEWPORT + MARIO KART 8 HUD OVERLAY */}
      <div className="relative rounded-3xl overflow-hidden border-4 border-slate-900 shadow-2xl bg-[#0c1428]">
        <div ref={mountRef} className="w-full" />

        {/* Top-Left Item Slot */}
        <button
          type="button"
          onClick={useMyItem}
          disabled={!hudState.item}
          className={`absolute top-3 left-3 w-14 h-14 rounded-full border-2 flex items-center justify-center shadow-xl transition-all ${
            hudState.item
              ? 'bg-black/70 border-amber-400 text-2xl animate-pulse'
              : 'bg-black/45 border-white/25 text-white/30'
          }`}
        >
          {hudState.item ? ITEM_META[hudState.item].emoji : <Zap size={20} />}
        </button>

        {/* Bottom-Left Coins & Lap */}
        <div className="absolute bottom-3 left-3 flex items-center gap-3 bg-black/55 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15 text-white text-xs font-black">
          <span className="text-amber-400">🪙 {String(hudState.coins).padStart(2, '0')}</span>
          <span className="text-white/40">|</span>
          <span>
            LAP {hudState.lap}/{TOTAL_LAPS}
          </span>
        </div>

        {/* Bottom-Right Placement Badge & Mini-Map */}
        <div className="absolute bottom-3 right-3 flex items-end gap-2.5 pointer-events-none">
          <div className="relative w-24 h-16 rounded-xl bg-black/55 border border-white/20 backdrop-blur-sm overflow-hidden">
            <div className="absolute inset-2 rounded-full border-2 border-white/45" />
            {hudState.dots.map((d, idx) => (
              <span
                key={idx}
                style={{
                  left: `${d.x}%`,
                  top: `${d.z}%`,
                  backgroundColor: d.isMe ? '#facc15' : d.color,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
                  d.isMe ? 'w-2.5 h-2.5 ring-2 ring-white z-10' : 'w-2 h-2'
                }`}
              />
            ))}
          </div>
          <div className="text-right drop-shadow-[0_4px_10px_rgba(0,0,0,0.9)]">
            <span className="text-4xl font-black italic text-amber-400 leading-none">
              {hudState.place}
              <span className="text-lg">{placeSuffix(hudState.place)}</span>
            </span>
          </div>
        </div>

        {/* 3-2-1-GO Overlay */}
        {countdown !== null && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
            <span className="text-6xl sm:text-7xl font-black italic text-amber-400 drop-shadow-[0_6px_20px_rgba(0,0,0,0.9)] animate-bounce">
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
