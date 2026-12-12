import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import {
  Sparkles,
  Search,
  Upload,
  X,
  GitBranch,
  MapPin,
  Calendar,
  ExternalLink,
  RotateCcw,
  Award,
  Heart,
} from 'lucide-react';

interface FamilyTreeTabProps {
  supabase?: any;
  userId?: string | null;
  ancestryTreeUrl?: string;
}

export interface TreePerson {
  id: string;
  name: string;
  birthYear?: string;
  deathYear?: string;
  birthPlace?: string;
  generation: number; // 0 = oldest, higher = younger
  parentIds: string[];
  spouseIds: string[];
  childIds: string[];
  bio?: string;
  hasPhoto?: boolean;
}

// Sample Millerite Constellation (replaced automatically when you import your Ancestry .ged file)
const SAMPLE_MILLER_TREE: TreePerson[] = [
  {
    id: 'I1',
    name: 'Arthur Miller Sr.',
    birthYear: '1924',
    deathYear: '2008',
    birthPlace: 'Shreveport, LA',
    generation: 0,
    parentIds: [],
    spouseIds: ['I2'],
    childIds: ['I3', 'I4'],
    bio: 'Patriarch, master carpenter, and Sunday choir baritone. Built the original family porch.',
    hasPhoto: true,
  },
  {
    id: 'I2',
    name: 'Evelyn Grace Miller',
    birthYear: '1927',
    deathYear: '2015',
    birthPlace: 'Marshall, TX',
    generation: 0,
    parentIds: [],
    spouseIds: ['I1'],
    childIds: ['I3', 'I4'],
    bio: 'Famous for her sweet potato pie and handwritten family Bible.',
    hasPhoto: true,
  },
  {
    id: 'I3',
    name: 'James Miller',
    birthYear: '1952',
    birthPlace: 'Dallas, TX',
    generation: 1,
    parentIds: ['I1', 'I2'],
    spouseIds: ['I5'],
    childIds: ['I6', 'I7'],
    bio: 'Retired engineer and grill master.',
    hasPhoto: true,
  },
  {
    id: 'I4',
    name: 'Aunt Denise Miller',
    birthYear: '1956',
    birthPlace: 'Dallas, TX',
    generation: 1,
    parentIds: ['I1', 'I2'],
    spouseIds: [],
    childIds: ['I8'],
    bio: '',
    hasPhoto: false,
  },
  {
    id: 'I5',
    name: 'Patricia Miller',
    birthYear: '1954',
    birthPlace: 'Fort Worth, TX',
    generation: 1,
    parentIds: [],
    spouseIds: ['I3'],
    childIds: ['I6', 'I7'],
    bio: 'Educator for 32 years and family historian.',
    hasPhoto: true,
  },
  {
    id: 'I6',
    name: 'Mike Miller',
    birthYear: '1984',
    birthPlace: 'Arlington, TX',
    generation: 2,
    parentIds: ['I3', 'I5'],
    spouseIds: ['I9'],
    childIds: ['I10', 'I11'],
    bio: 'Builder of the Millerites Hub.',
    hasPhoto: true,
  },
  {
    id: 'I7',
    name: 'Priscilla Miller',
    birthYear: '1988',
    birthPlace: 'Arlington, TX',
    generation: 2,
    parentIds: ['I3', 'I5'],
    spouseIds: [],
    childIds: [],
    bio: 'Weekly Spotlight legend.',
    hasPhoto: true,
  },
  {
    id: 'I8',
    name: 'Marcus Miller',
    birthYear: '1986',
    birthPlace: 'Houston, TX',
    generation: 2,
    parentIds: ['I4'],
    spouseIds: [],
    childIds: [],
    bio: '',
    hasPhoto: false,
  },
  {
    id: 'I9',
    name: 'Sarah Miller',
    birthYear: '1986',
    birthPlace: 'Arlington, TX',
    generation: 2,
    parentIds: [],
    spouseIds: ['I6'],
    childIds: ['I10', 'I11'],
    bio: 'Heart of the home.',
    hasPhoto: true,
  },
  {
    id: 'I10',
    name: 'Caleb Miller',
    birthYear: '2014',
    birthPlace: 'Arlington, TX',
    generation: 3,
    parentIds: ['I6', 'I9'],
    spouseIds: [],
    childIds: [],
    bio: 'Future Smash Karts champion.',
    hasPhoto: false,
  },
  {
    id: 'I11',
    name: 'Maya Miller',
    birthYear: '2017',
    birthPlace: 'Arlington, TX',
    generation: 3,
    parentIds: ['I6', 'I9'],
    spouseIds: [],
    childIds: [],
    bio: 'Artist & storyteller.',
    hasPhoto: false,
  },
];

// Lightweight GEDCOM (.ged) parser for Ancestry.com exports
function parseGedcom(text: string): TreePerson[] {
  const lines = text.split(/\r?\n/);
  const individuals: Record<string, TreePerson> = {};
  const families: Record<string, { husb?: string; wife?: string; children: string[] }> = {};

  let currentType: 'INDI' | 'FAM' | null = null;
  let currentId = '';
  let currentSubTag = '';

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const match = line.match(/^(\d+)\s+(@[^@]+@)?\s*([A-Z0-9_]+)\s*(.*)$/);
    if (!match) continue;

    const level = parseInt(match[1], 10);
    const pointer = match[2]?.replace(/@/g, '') || '';
    const tag = match[3];
    const value = match[4] || '';

    if (level === 0) {
      currentSubTag = '';
      if (tag === 'INDI' && pointer) {
        currentType = 'INDI';
        currentId = pointer;
        individuals[currentId] = {
          id: currentId,
          name: 'Unknown Relative',
          generation: 0,
          parentIds: [],
          spouseIds: [],
          childIds: [],
          hasPhoto: false,
        };
      } else if (tag === 'FAM' && pointer) {
        currentType = 'FAM';
        currentId = pointer;
        families[currentId] = { children: [] };
      } else {
        currentType = null;
      }
      continue;
    }

    if (currentType === 'INDI' && individuals[currentId]) {
      const person = individuals[currentId];
      if (level === 1) {
        currentSubTag = tag;
        if (tag === 'NAME') {
          person.name = value.replace(/\//g, '').trim() || 'Unknown Relative';
        }
      } else if (level === 2) {
        if (currentSubTag === 'BIRT' && tag === 'DATE') {
          const yr = value.match(/\d{4}/);
          person.birthYear = yr ? yr[0] : value;
        } else if (currentSubTag === 'BIRT' && tag === 'PLAC') {
          person.birthPlace = value;
        } else if (currentSubTag === 'DEAT' && tag === 'DATE') {
          const yr = value.match(/\d{4}/);
          person.deathYear = yr ? yr[0] : value;
        }
      }
    } else if (currentType === 'FAM' && families[currentId]) {
      const fam = families[currentId];
      const refId = value.replace(/@/g, '').trim();
      if (tag === 'HUSB') fam.husb = refId;
      if (tag === 'WIFE') fam.wife = refId;
      if (tag === 'CHIL') fam.children.push(refId);
    }
  }

  Object.values(families).forEach((fam) => {
    const parents = [fam.husb, fam.wife].filter(Boolean) as string[];
    if (fam.husb && fam.wife && individuals[fam.husb] && individuals[fam.wife]) {
      if (!individuals[fam.husb].spouseIds.includes(fam.wife)) {
        individuals[fam.husb].spouseIds.push(fam.wife);
      }
      if (!individuals[fam.wife].spouseIds.includes(fam.husb)) {
        individuals[fam.wife].spouseIds.push(fam.husb);
      }
    }
    fam.children.forEach((cid) => {
      const child = individuals[cid];
      if (!child) return;
      parents.forEach((pid) => {
        if (individuals[pid]) {
          if (!child.parentIds.includes(pid)) child.parentIds.push(pid);
          if (!individuals[pid].childIds.includes(cid)) individuals[pid].childIds.push(cid);
        }
      });
    });
  });

  const list = Object.values(individuals);
  const roots = list.filter((p) => p.parentIds.length === 0);
  const visited = new Set<string>();
  const queue: { id: string; gen: number }[] = roots.map((r) => ({ id: r.id, gen: 0 }));

  while (queue.length > 0) {
    const { id, gen } = queue.shift()!;
    const person = individuals[id];
    if (!person) continue;
    if (visited.has(id) && person.generation >= gen) continue;
    visited.add(id);
    person.generation = Math.max(person.generation, gen);
    person.childIds.forEach((cid) => queue.push({ id: cid, gen: gen + 1 }));
  }

  list.forEach((p) => {
    p.spouseIds.forEach((sid) => {
      if (individuals[sid]) {
        const maxGen = Math.max(p.generation, individuals[sid].generation);
        p.generation = maxGen;
        individuals[sid].generation = maxGen;
      }
    });
  });

  return list.slice(0, 180);
}

function getEraFact(yearStr?: string): string {
  const y = parseInt(yearStr || '', 10);
  if (isNaN(y)) return 'Part of the Millerites legacy across generations.';
  if (y < 1930) return 'Born in the Roaring Twenties — jazz, radio broadcasts, and Model T roads.';
  if (y < 1946) return 'Born during the Great Depression & WWII era — a generation of grit and resilience.';
  if (y < 1965) return 'Born in the Post-War & Civil Rights era — Motown, spaceflight, and big dreams.';
  if (y < 1981) return 'Born in the 60s–70s — soul music, moon landings, and the dawn of personal computers.';
  if (y < 1997) return 'Born in the 80s–90s — hip-hop’s golden age, dial-up internet, and VHS tapes.';
  return 'Born in the Digital Generation — smartphones, streaming, and building the future.';
}

// Soft radial glow texture for stars & nebula
function createGlowTexture(innerColor: string, outerColor = 'rgba(0,0,0,0)'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, innerColor);
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// Floating 3D nameplate sprite for each family member
function createNameSprite(
  name: string,
  years: string,
  highlightHex: string,
  isSelected: boolean
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle dark glass pill
  ctx.fillStyle = isSelected ? 'rgba(15, 23, 42, 0.92)' : 'rgba(7, 10, 22, 0.72)';
  ctx.strokeStyle = isSelected ? highlightHex : 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = isSelected ? 3 : 1.5;

  const r = 18;
  const x = 14;
  const y = 12;
  const w = canvas.width - 28;
  const h = canvas.height - 24;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Name text
  ctx.textAlign = 'center';
  ctx.fillStyle = isSelected ? '#ffffff' : '#e2e8f0';
  ctx.font = `700 ${isSelected ? 24 : 21}px system-ui, -apple-system, sans-serif`;
  const shortName = name.length > 22 ? name.slice(0, 20) + '…' : name;
  ctx.fillText(shortName, canvas.width / 2, years ? 46 : 56);

  // Year subtitle
  if (years) {
    ctx.fillStyle = highlightHex;
    ctx.font = '600 16px system-ui, -apple-system, sans-serif';
    ctx.fillText(years, canvas.width / 2, 70);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(isSelected ? 4.4 : 3.5, isSelected ? 1.18 : 0.94, 1);
  return sprite;
}

export default function FamilyTreeTab({
  ancestryTreeUrl = 'https://www.ancestry.com/',
}: FamilyTreeTabProps) {
  const [people, setPeople] = useState<TreePerson[]>(SAMPLE_MILLER_TREE);
  const [isCustomTree, setIsCustomTree] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>('I6');
  const [searchQuery, setSearchQuery] = useState('');

  const mountRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));

  const peopleMap = useMemo(() => {
    const map: Record<string, TreePerson> = {};
    people.forEach((p) => (map[p.id] = p));
    return map;
  }, [people]);

  const selectedPerson = selectedId ? peopleMap[selectedId] || null : null;

  // Compute direct ancestors (gold), descendants (cyan), and spouses (rose)
  const { ancestorIds, descendantIds, spouseIds } = useMemo(() => {
    const anc = new Set<string>();
    const desc = new Set<string>();
    const sp = new Set<string>();
    if (!selectedId || !peopleMap[selectedId]) {
      return { ancestorIds: anc, descendantIds: desc, spouseIds: sp };
    }

    peopleMap[selectedId].spouseIds.forEach((sid) => sp.add(sid));

    const walkAnc = (id: string) => {
      peopleMap[id]?.parentIds.forEach((pid) => {
        if (!anc.has(pid)) {
          anc.add(pid);
          walkAnc(pid);
        }
      });
    };
    const walkDesc = (id: string) => {
      peopleMap[id]?.childIds.forEach((cid) => {
        if (!desc.has(cid)) {
          desc.add(cid);
          walkDesc(cid);
        }
      });
    };

    walkAnc(selectedId);
    walkDesc(selectedId);
    return { ancestorIds: anc, descendantIds: desc, spouseIds: sp };
  }, [selectedId, peopleMap]);

  // Compute structured 3D Space Timeline coordinates (pairs spouses, branches generations)
  const { positions, genRings } = useMemo(() => {
    const byGen: Record<number, TreePerson[]> = {};
    people.forEach((p) => {
      if (!byGen[p.generation]) byGen[p.generation] = [];
      byGen[p.generation].push(p);
    });

    const gens = Object.keys(byGen)
      .map(Number)
      .sort((a, b) => a - b);
    const midGen = gens.length > 0 ? (gens[0] + gens[gens.length - 1]) / 2 : 0;

    const coords: Record<string, THREE.Vector3> = {};
    const rings: { gen: number; y: number; radius: number; label: string }[] = [];

    gens.forEach((g) => {
      const group = byGen[g];
      const y = (midGen - g) * 6.4; // Chronological vertical timeline in space

      // Group spouses together so couples orbit side-by-side
      const placed = new Set<string>();
      const units: TreePerson[][] = [];
      group.forEach((p) => {
        if (placed.has(p.id)) return;
        const partner = p.spouseIds
          .map((sid) => peopleMap[sid])
          .find((s) => s && s.generation === g && !placed.has(s.id));
        if (partner) {
          placed.add(p.id);
          placed.add(partner.id);
          units.push([p, partner]);
        } else {
          placed.add(p.id);
          units.push([p]);
        }
      });

      const ringRadius = Math.max(4.8, units.length * 3.1 + g * 1.4);
      const years = group
        .map((p) => parseInt(p.birthYear || '', 10))
        .filter((n) => !isNaN(n));
      const eraLabel =
        years.length > 0
          ? `${Math.floor(Math.min(...years) / 10) * 10}s`
          : `Gen ${g + 1}`;
      rings.push({ gen: g, y, radius: ringRadius, label: eraLabel });

      units.forEach((unit, uIdx) => {
        const baseAngle =
          units.length === 1
            ? 0
            : (uIdx / units.length) * Math.PI * 2 + g * 0.45;
        const cx = units.length === 1 ? 0 : Math.cos(baseAngle) * ringRadius;
        const cz = units.length === 1 ? 0 : Math.sin(baseAngle) * ringRadius;

        if (unit.length === 2) {
          // Place spouses close together as binary stars tangent to the timeline ring
          const tangentX = -Math.sin(baseAngle);
          const tangentZ = Math.cos(baseAngle);
          const offset = 1.35;
          coords[unit[0].id] = new THREE.Vector3(
            cx - tangentX * offset,
            y,
            cz - tangentZ * offset
          );
          coords[unit[1].id] = new THREE.Vector3(
            cx + tangentX * offset,
            y,
            cz + tangentZ * offset
          );
        } else {
          coords[unit[0].id] = new THREE.Vector3(cx, y, cz);
        }
      });
    });

    return { positions: coords, genRings: rings };
  }, [people, peopleMap]);

  useEffect(() => {
    if (selectedId && positions[selectedId]) {
      cameraTargetRef.current.copy(positions[selectedId]);
    } else {
      cameraTargetRef.current.set(0, 0, 0);
    }
  }, [selectedId, positions]);

  // Build & animate the 3D Space Timeline Family Tree
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040611, 0.011);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 260);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 1. Deep-Space Multi-Layer Starfield
    const createStarLayer = (count: number, spread: number, size: number, color: number, opacity: number) => {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count * 3; i++) {
        pos[i] = (Math.random() - 0.5) * spread;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({ color, size, transparent: true, opacity });
      return new THREE.Points(geo, mat);
    };
    scene.add(createStarLayer(700, 140, 0.12, 0x94a3b8, 0.55));
    scene.add(createStarLayer(220, 110, 0.22, 0xfef3c7, 0.75));

    // Subtle Nebula Glow Clouds in background
    const nebulaTexBlue = createGlowTexture('rgba(34, 211, 238, 0.14)');
    const nebulaTexGold = createGlowTexture('rgba(245, 158, 11, 0.12)');
    const neb1 = new THREE.Sprite(new THREE.SpriteMaterial({ map: nebulaTexBlue, transparent: true, depthWrite: false }));
    neb1.position.set(-18, -8, -28);
    neb1.scale.set(42, 42, 1);
    scene.add(neb1);

    const neb2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: nebulaTexGold, transparent: true, depthWrite: false }));
    neb2.position.set(16, 12, -26);
    neb2.scale.set(38, 38, 1);
    scene.add(neb2);

    // 2. Lighting
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.65));
    const sunLight = new THREE.PointLight(0xfde68a, 2.2, 90);
    sunLight.position.set(16, 24, 18);
    scene.add(sunLight);

    // 3. Chronological Timeline Rings & Central Spine Axis
    if (genRings.length > 1) {
      const topY = genRings[0].y + 2.5;
      const botY = genRings[genRings.length - 1].y - 2.5;
      const spineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, topY, 0),
        new THREE.Vector3(0, botY, 0),
      ]);
      const spineMat = new THREE.LineBasicMaterial({
        color: 0x334155,
        transparent: true,
        opacity: 0.35,
      });
      scene.add(new THREE.Line(spineGeo, spineMat));
    }

    genRings.forEach((ring) => {
      const ringGeo = new THREE.RingGeometry(ring.radius - 0.04, ring.radius + 0.04, 96);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x475569,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.28,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.position.y = ring.y;
      scene.add(ringMesh);
    });

    // 4. Family Member Stars, Coronas, Nameplates & Relationship Arcs
    const nodeMeshes: THREE.Mesh[] = [];
    const sphereGeo = new THREE.SphereGeometry(0.56, 28, 28);
    const starGlowGold = createGlowTexture('rgba(251, 191, 36, 0.75)');
    const starGlowCyan = createGlowTexture('rgba(34, 211, 238, 0.75)');
    const starGlowRose = createGlowTexture('rgba(244, 114, 182, 0.75)');
    const starGlowWhite = createGlowTexture('rgba(255, 255, 255, 0.9)');
    const starGlowDim = createGlowTexture('rgba(148, 163, 184, 0.4)');

    const drawnSpousePairs = new Set<string>();

    people.forEach((p) => {
      const pos = positions[p.id];
      if (!pos) return;

      const isSelected = p.id === selectedId;
      const isAnc = ancestorIds.has(p.id);
      const isDesc = descendantIds.has(p.id);
      const isSpouse = spouseIds.has(p.id);
      const isBounty = !p.hasPhoto && !p.bio;

      let color = 0x94a3b8;
      let hexStr = '#94a3b8';
      let glowMap = starGlowDim;

      if (isSelected) {
        color = 0xffffff;
        hexStr = '#fbbf24';
        glowMap = starGlowWhite;
      } else if (isAnc) {
        color = 0xfbbf24;
        hexStr = '#fbbf24';
        glowMap = starGlowGold;
      } else if (isDesc) {
        color = 0x22d3ee;
        hexStr = '#22d3ee';
        glowMap = starGlowCyan;
      } else if (isSpouse) {
        color = 0xf472b6;
        hexStr = '#f472b6';
        glowMap = starGlowRose;
      } else if (isBounty) {
        color = 0xfb923c;
        hexStr = '#fb923c';
        glowMap = starGlowGold;
      }

      // Star core
      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: isSelected ? 1.3 : isAnc || isDesc || isSpouse ? 0.85 : 0.35,
        roughness: 0.2,
        metalness: 0.15,
      });
      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.position.copy(pos);
      mesh.userData = { personId: p.id };
      if (isSelected) mesh.scale.setScalar(1.3);
      scene.add(mesh);
      nodeMeshes.push(mesh);

      // Soft star corona glow
      const corona = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowMap,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      corona.position.copy(pos);
      corona.scale.setScalar(isSelected ? 3.2 : isAnc || isDesc || isSpouse ? 2.4 : 1.7);
      scene.add(corona);

      // Floating 3D Nameplate below each star
      const years = p.birthYear
        ? `${p.birthYear}${p.deathYear ? `–${p.deathYear}` : ''}`
        : '';
      const labelSprite = createNameSprite(p.name, years, hexStr, isSelected);
      labelSprite.position.set(pos.x, pos.y - 1.15, pos.z);
      scene.add(labelSprite);

      // Spouse Binary-Star Link
      p.spouseIds.forEach((sid) => {
        const pairKey = [p.id, sid].sort().join('-');
        if (drawnSpousePairs.has(pairKey) || !positions[sid]) return;
        drawnSpousePairs.add(pairKey);

        const isHighlightedSpouse =
          (p.id === selectedId && sid === sid) ||
          (sid === selectedId) ||
          (ancestorIds.has(p.id) && ancestorIds.has(sid));

        const spGeo = new THREE.BufferGeometry().setFromPoints([pos, positions[sid]]);
        const spMat = new THREE.LineBasicMaterial({
          color: isHighlightedSpouse ? 0xf472b6 : 0x64748b,
          transparent: true,
          opacity: isHighlightedSpouse ? 0.95 : 0.45,
        });
        scene.add(new THREE.Line(spGeo, spMat));
      });

      // Curved 3D Bézier Bloodline Arcs (Parent -> Child)
      p.parentIds.forEach((pid) => {
        const pPos = positions[pid];
        if (!pPos) return;

        const isGoldArc =
          (p.id === selectedId && ancestorIds.has(pid)) ||
          (ancestorIds.has(p.id) && ancestorIds.has(pid));
        const isCyanArc =
          (pid === selectedId && descendantIds.has(p.id)) ||
          (descendantIds.has(pid) && descendantIds.has(p.id));

        const midY = (pPos.y + pos.y) / 2;
        const curve = new THREE.CubicBezierCurve3(
          pPos,
          new THREE.Vector3(pPos.x, midY, pPos.z),
          new THREE.Vector3(pos.x, midY, pos.z),
          pos
        );
        const curvePoints = curve.getPoints(24);
        const arcGeo = new THREE.BufferGeometry().setFromPoints(curvePoints);
        const arcMat = new THREE.LineBasicMaterial({
          color: isGoldArc ? 0xfbbf24 : isCyanArc ? 0x22d3ee : 0x475569,
          transparent: true,
          opacity: isGoldArc || isCyanArc ? 0.95 : 0.32,
        });
        scene.add(new THREE.Line(arcGeo, arcMat));
      });
    });

    // Touch & Mouse Orbit Controls
    let theta = 0.55;
    let phi = 1.22;
    let radius = 26;
    let isDragging = false;
    let moved = false;
    let prevX = 0;
    let prevY = 0;
    const currentLookAt = new THREE.Vector3();
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      moved = false;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
      theta -= dx * 0.0065;
      phi = Math.max(0.28, Math.min(Math.PI - 0.28, phi - dy * 0.0065));
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!moved) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(nodeMeshes);
        if (hits.length > 0) {
          const hitId = hits[0].object.userData.personId;
          if (hitId) setSelectedId(hitId);
        }
      }
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      radius = Math.max(10, Math.min(55, radius + e.deltaY * 0.025));
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isDragging) theta += 0.0014;

      currentLookAt.lerp(cameraTargetRef.current, 0.06);
      camera.position.set(
        currentLookAt.x + radius * Math.sin(phi) * Math.sin(theta),
        currentLookAt.y + radius * Math.cos(phi),
        currentLookAt.z + radius * Math.sin(phi) * Math.cos(theta)
      );
      camera.lookAt(currentLookAt);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [people, positions, genRings, selectedId, ancestorIds, descendantIds, spouseIds]);

  const handleGedcomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseGedcom(String(reader.result || ''));
      if (parsed.length > 0) {
        setPeople(parsed);
        setSelectedId(parsed[0].id);
        setIsCustomTree(true);
      } else {
        alert('Could not find family records in that .ged file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return people.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 6);
  }, [searchQuery, people]);

  const bountyCount = people.filter((p) => !p.hasPhoto && !p.bio).length;

  return (
    <div className="animate-in fade-in duration-500 max-w-5xl mx-auto relative z-10 space-y-5">
      {/* Header Card */}
      <div className="bg-[#0B0D18] border border-white/10 text-white rounded-[32px] p-5 sm:p-7 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-56 h-56 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-wrap items-center justify-between gap-3 relative z-10">
          <div>
            <span className="inline-flex items-center gap-1.5 bg-amber-400/15 border border-amber-400/30 text-amber-300 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
              <Sparkles size={11} /> 3D Space Timeline
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-2">
              Millerites <span className="text-amber-400">Roots</span>
            </h1>
            <p className="text-xs text-white/60 mt-1">
              {isCustomTree
                ? `Exploring ${people.length} relatives across ${genRings.length} generations.`
                : `Previewing ${people.length} Millerite stars across ${genRings.length} generations • Import your Ancestry .ged file anytime.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#D4B06A] hover:bg-[#e2c282] text-[#141210] text-xs font-black uppercase tracking-wider transition active:scale-95"
            >
              <Upload size={14} /> Import .ged
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".ged,.gedcom"
              hidden
              onChange={handleGedcomUpload}
            />
            <a
              href={ancestryTreeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition"
            >
              Ancestry <ExternalLink size={13} />
            </a>
          </div>
        </div>

        {/* Search + Legend */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-20">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Jump to a relative..."
              className="w-full bg-white/[0.08] border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-amber-400"
            />
            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 bg-[#151828] border border-white/15 rounded-2xl shadow-2xl overflow-hidden z-30">
                {searchResults.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(p.id);
                      setSearchQuery('');
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-xs hover:bg-white/10 flex items-center justify-between"
                  >
                    <span className="font-bold text-white">{p.name}</span>
                    <span className="text-[10px] text-white/50">{p.birthYear || 'Gen ' + (p.generation + 1)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold text-white/70">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Ancestors
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-pink-400" /> Spouse
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Descendants
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-400" /> {bountyCount} Missing Info
            </span>
          </div>
        </div>
      </div>

      {/* 3D INTERACTIVE SPACE TIMELINE VIEWPORT */}
      <div className="relative rounded-[32px] overflow-hidden border border-white/10 bg-[#040611] shadow-2xl">
        <div
          ref={mountRef}
          className="w-full h-[460px] sm:h-[560px] touch-none cursor-grab active:cursor-grabbing"
        />

        {/* Floating Controls Hint */}
        <div className="absolute top-3.5 left-3.5 px-3 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-[10px] font-bold text-white/75 pointer-events-none">
          Drag to orbit • Scroll to zoom • Tap any star
        </div>

        <button
          type="button"
          onClick={() => setSelectedId(null)}
          title="Reset camera"
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/10 text-white/80 flex items-center justify-center transition"
        >
          <RotateCcw size={14} />
        </button>

        {/* SELECTED RELATIVE HOLOGRAPHIC CARD */}
        {selectedPerson && (
          <div className="absolute bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:bottom-4 sm:w-[360px] rounded-[24px] bg-[#0d1120]/92 backdrop-blur-xl border border-white/15 p-4 text-white shadow-2xl space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-black truncate">{selectedPerson.name}</h2>
                  {!selectedPerson.hasPhoto && !selectedPerson.bio && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-500/20 border border-orange-400/40 text-orange-300 text-[9px] font-black uppercase">
                      <Award size={10} /> Historian Bounty
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-white/60 mt-1">
                  {(selectedPerson.birthYear || selectedPerson.deathYear) && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={11} className="text-amber-400" />
                      {selectedPerson.birthYear || '?'}
                      {selectedPerson.deathYear ? ` – ${selectedPerson.deathYear}` : ''}
                    </span>
                  )}
                  {selectedPerson.birthPlace && (
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin size={11} className="text-cyan-400" />
                      {selectedPerson.birthPlace}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
              >
                <X size={13} />
              </button>
            </div>

            {/* Bio or Era Snapshot */}
            <p className="text-xs text-white/80 leading-relaxed bg-white/[0.05] rounded-xl p-2.5 border border-white/5">
              {selectedPerson.bio || getEraFact(selectedPerson.birthYear)}
            </p>

            {/* Quick-Jump Relationship Links */}
            <div className="flex flex-wrap gap-1.5">
              {selectedPerson.parentIds.map((pid) =>
                peopleMap[pid] ? (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => setSelectedId(pid)}
                    className="px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-200 text-[10px] font-bold hover:bg-amber-400/25 transition"
                  >
                    ↑ {peopleMap[pid].name}
                  </button>
                ) : null
              )}
              {selectedPerson.spouseIds.map((sid) =>
                peopleMap[sid] ? (
                  <button
                    key={sid}
                    type="button"
                    onClick={() => setSelectedId(sid)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-pink-400/15 border border-pink-400/30 text-pink-200 text-[10px] font-bold hover:bg-pink-400/25 transition"
                  >
                    <Heart size={9} fill="currentColor" /> {peopleMap[sid].name}
                  </button>
                ) : null
              )}
              {selectedPerson.childIds.map((cid) =>
                peopleMap[cid] ? (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => setSelectedId(cid)}
                    className="px-2.5 py-1 rounded-full bg-cyan-400/15 border border-cyan-400/30 text-cyan-200 text-[10px] font-bold hover:bg-cyan-400/25 transition"
                  >
                    ↓ {peopleMap[cid].name}
                  </button>
                ) : null
              )}
            </div>
          </div>
        )}
      </div>

      {/* Generation Strip (Easy Tap Navigation for Mobile) */}
      <div className="bg-white/85 backdrop-blur-2xl border border-white rounded-[28px] p-4 sm:p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-slate-900 font-black uppercase tracking-wider text-xs flex items-center gap-2">
            <GitBranch size={14} className="text-[#ff4d00]" /> Tap Any Star to Fly There
          </h3>
          <span className="text-[10px] font-bold text-slate-400">
            {people.length} Family Members
          </span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
          {people.map((p) => {
            const active = p.id === selectedId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-[#1C1C2E] text-amber-400 shadow-md'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
