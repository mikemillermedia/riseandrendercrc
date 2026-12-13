import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import {
  Sparkles,
  Search,
  X,
  GitBranch,
  MapPin,
  Calendar,
  ExternalLink,
  Home,
  Heart,
  Maximize2,
  Minimize2,
  BookOpen,
  Plus,
  Send,
  Star,
  Camera,
  Loader2,
  Clock,
  FileText,
  Users,
  UserCheck,
  ZoomIn,
  ZoomOut,
  Move,
  Rotate3d,
} from 'lucide-react';

interface FamilyTreeTabProps {
  supabase?: any;
  userId?: string | null;
  ancestryTreeUrl?: string;
}

export interface FamilyStory {
  id: string;
  author: string;
  type: 'story' | 'fact' | 'quote';
  text: string;
  createdAt: string;
}

export interface LifeEvent {
  type: string;
  date?: string;
  place?: string;
  detail?: string;
}

export interface TreePerson {
  id: string;
  name: string;
  birthYear?: string;
  deathYear?: string;
  birthPlace?: string;
  generation: number; // 0 = oldest (top), higher = younger (bottom)
  parentIds: string[];
  spouseIds: string[];
  childIds: string[];
  bio?: string;
  facts?: string[];
  stories?: FamilyStory[];
  notes?: string[];
  events?: LifeEvent[];
  sources?: string[];
  photoUrl?: string;
  hasPhoto?: boolean;
}

// Fallback sample tree (auto-replaced when family-tree.ged loads from Supabase Storage)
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
    bio: 'Patriarch, master carpenter, and Sunday choir baritone. Built the original family porch by hand.',
    facts: ['Master Carpenter', 'Choir Baritone', 'Built the 1958 Family Porch', 'Loved Dominoes'],
    events: [
      { type: 'Residence', date: '1940', place: 'Shreveport, Caddo, Louisiana' },
      { type: 'Occupation', date: '1952', detail: 'Master Carpenter', place: 'Dallas, TX' },
    ],
    sources: ['1940 United States Federal Census', 'Texas Marriage Index'],
    stories: [
      {
        id: 's1',
        author: 'James',
        type: 'story',
        text: 'Every Saturday morning he would wake up at 5:30 AM, brew a pot of coffee, and whistle hymns while fixing anything broken in the neighborhood.',
        createdAt: 'Family Archive',
      },
      {
        id: 's2',
        author: 'Patricia',
        type: 'quote',
        text: '"Measure twice, cut once, and never go to bed mad at your family."',
        createdAt: 'Family Archive',
      },
    ],
    hasPhoto: false,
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
    bio: 'Famous for her sweet potato pie, warm hospitality, and the handwritten family Bible she kept for 60 years.',
    facts: ['Sweet Potato Pie Legend', 'Kept the Family Bible', 'Quilt Maker'],
    events: [{ type: 'Residence', date: '1950', place: 'Dallas, TX' }],
    sources: ['1950 United States Federal Census'],
    stories: [
      {
        id: 's3',
        author: 'Denise',
        type: 'story',
        text: 'Nobody ever left Grandma Evelyn’s house without a foil-wrapped plate and a prayer at the front door.',
        createdAt: 'Family Archive',
      },
    ],
    hasPhoto: false,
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
    bio: 'Retired engineer and undisputed family grill master.',
    facts: ['Retired Engineer', 'BBQ Pitmaster', 'Classic Car Fan'],
    stories: [],
    hasPhoto: false,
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
    facts: [],
    stories: [],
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
    bio: 'Educator for 32 years and the family’s go-to historian.',
    facts: ['32 Years Teaching', 'Family Historian', 'Avid Gardener'],
    stories: [],
    hasPhoto: false,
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
    bio: 'Builder of the Millerites Hub and keeper of the digital family archive.',
    facts: ['Tech Builder', 'Creative Director', 'Arlington, TX'],
    stories: [],
    hasPhoto: false,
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
    facts: ['Community Leader'],
    stories: [],
    hasPhoto: false,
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
    facts: [],
    stories: [],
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
    facts: ['Event Planner', 'Super Mom'],
    stories: [],
    hasPhoto: false,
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
    facts: ['Arcade Pro'],
    stories: [],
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
    facts: ['Young Artist'],
    stories: [],
    hasPhoto: false,
  },
];

const EVENT_LABELS: Record<string, string> = {
  RESI: 'Residence',
  CENS: 'Census',
  OCCU: 'Occupation',
  EDUC: 'Education',
  MILI: 'Military Service',
  EMIG: 'Emigration',
  IMMI: 'Immigration',
  NATU: 'Naturalization',
  BURI: 'Burial',
  BAPM: 'Baptism',
  CHR: 'Christening',
  GRAD: 'Graduation',
  RETI: 'Retirement',
  EVEN: 'Life Event',
};

function parseGedcom(text: string): TreePerson[] {
  const lines = text.split(/\r?\n/);
  const individuals: Record<string, TreePerson> = {};
  const families: Record<string, { husb?: string; wife?: string; children: string[] }> = {};
  const sourceTitles: Record<string, string> = {};
  const sharedNotes: Record<string, string> = {};
  const personSourceRefs: Record<string, Set<string>> = {};
  const personNoteRefs: Record<string, string[]> = {};

  let currentType: 'INDI' | 'FAM' | 'SOUR' | 'NOTE' | null = null;
  let currentId = '';
  let currentSubTag = '';
  let activeEvent: LifeEvent | null = null;
  let activeNoteIndex = -1;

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
      activeEvent = null;
      activeNoteIndex = -1;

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
          facts: [],
          stories: [],
          notes: [],
          events: [],
          sources: [],
          hasPhoto: false,
        };
        personSourceRefs[currentId] = new Set();
        personNoteRefs[currentId] = [];
      } else if (tag === 'FAM' && pointer) {
        currentType = 'FAM';
        currentId = pointer;
        families[currentId] = { children: [] };
      } else if (tag === 'SOUR' && pointer) {
        currentType = 'SOUR';
        currentId = pointer;
        sourceTitles[currentId] = '';
      } else if (tag === 'NOTE' && pointer) {
        currentType = 'NOTE';
        currentId = pointer;
        sharedNotes[currentId] = value.trim();
      } else {
        currentType = null;
      }
      continue;
    }

    if (currentType === 'SOUR' && currentId) {
      if (level === 1 && tag === 'TITL') {
        currentSubTag = 'TITL';
        sourceTitles[currentId] = value.trim();
      } else if (level === 2 && currentSubTag === 'TITL' && (tag === 'CONT' || tag === 'CONC')) {
        sourceTitles[currentId] += (tag === 'CONT' ? ' ' : '') + value;
      }
      continue;
    }

    if (currentType === 'NOTE' && currentId) {
      if (level === 1 && (tag === 'CONT' || tag === 'CONC')) {
        sharedNotes[currentId] += (tag === 'CONT' ? '\n' : '') + value;
      }
      continue;
    }

    if (currentType === 'INDI' && individuals[currentId]) {
      const person = individuals[currentId];

      if (level === 1) {
        currentSubTag = tag;
        activeEvent = null;
        activeNoteIndex = -1;

        if (tag === 'NAME') {
          person.name = value.replace(/\//g, '').trim() || 'Unknown Relative';
        } else if (tag === 'NOTE') {
          const refMatch = value.match(/^@([^@]+)@$/);
          if (refMatch) {
            personNoteRefs[currentId].push(refMatch[1]);
          } else if (value.trim()) {
            person.notes!.push(value.trim());
            activeNoteIndex = person.notes!.length - 1;
          }
        } else if (tag === 'SOUR') {
          const refMatch = value.match(/^@([^@]+)@$/);
          if (refMatch) {
            personSourceRefs[currentId].add(refMatch[1]);
          } else if (value.trim()) {
            person.sources!.push(value.trim());
          }
        } else if (EVENT_LABELS[tag]) {
          activeEvent = {
            type: EVENT_LABELS[tag],
            detail: value.trim() || undefined,
          };
          person.events!.push(activeEvent);

          if (tag === 'OCCU' && value.trim()) {
            person.facts!.push(value.trim());
          }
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
        } else if (currentSubTag === 'NOTE' && activeNoteIndex >= 0 && (tag === 'CONT' || tag === 'CONC')) {
          person.notes![activeNoteIndex] += (tag === 'CONT' ? '\n' : '') + value;
        } else if (tag === 'SOUR') {
          const refMatch = value.match(/^@([^@]+)@$/);
          if (refMatch) {
            personSourceRefs[currentId].add(refMatch[1]);
          }
        } else if (activeEvent) {
          if (tag === 'DATE') activeEvent.date = value.trim();
          else if (tag === 'PLAC') activeEvent.place = value.trim();
          else if (tag === 'TYPE' && value.trim()) activeEvent.type = value.trim();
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

  Object.values(individuals).forEach((person) => {
    const resolvedSources = Array.from(personSourceRefs[person.id] || [])
      .map((sid) => sourceTitles[sid])
      .filter(Boolean);
    person.sources = Array.from(new Set([...(person.sources || []), ...resolvedSources]));

    const resolvedNotes = (personNoteRefs[person.id] || [])
      .map((nid) => sharedNotes[nid])
      .filter(Boolean);
    person.notes = [...(person.notes || []), ...resolvedNotes];

    person.events = (person.events || [])
      .filter((ev) => ev.date || ev.place || ev.detail)
      .sort((a, b) => {
        const ya = parseInt(a.date?.match(/\d{4}/)?.[0] || '9999', 10);
        const yb = parseInt(b.date?.match(/\d{4}/)?.[0] || '9999', 10);
        return ya - yb;
      });
  });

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

function getRelationshipLabel(
  fromId: string | null,
  toId: string,
  map: Record<string, TreePerson>
): string | null {
  if (!fromId || !map[fromId] || !map[toId]) return null;
  if (fromId === toId) return 'You';
  if (map[fromId].spouseIds.includes(toId)) return 'Your Spouse';

  const getAncestors = (startId: string) => {
    const dist = new Map<string, number>();
    const q: { id: string; d: number }[] = [{ id: startId, d: 0 }];
    while (q.length > 0) {
      const { id, d } = q.shift()!;
      if (dist.has(id)) continue;
      dist.set(id, d);
      map[id]?.parentIds.forEach((pid) => q.push({ id: pid, d: d + 1 }));
    }
    return dist;
  };

  const describeBlood = (up: number, down: number): string => {
    if (up === 0 && down === 0) return 'You';
    if (down === 0) {
      if (up === 1) return 'Your Parent';
      if (up === 2) return 'Your Grandparent';
      if (up === 3) return 'Your Great-Grandparent';
      return `Your ${up - 2}x Great-Grandparent`;
    }
    if (up === 0) {
      if (down === 1) return 'Your Child';
      if (down === 2) return 'Your Grandchild';
      if (down === 3) return 'Your Great-Grandchild';
      return `Your ${down - 2}x Great-Grandchild`;
    }
    if (up === 1 && down === 1) return 'Your Sibling';
    if (up === 2 && down === 1) return 'Your Aunt / Uncle';
    if (up > 2 && down === 1) {
      const greats = up - 2 === 1 ? 'Great-' : `${up - 2}x Great-`;
      return `Your ${greats}Aunt / Uncle`;
    }
    if (up === 1 && down === 2) return 'Your Niece / Nephew';
    if (up === 1 && down > 2) {
      const greats = down - 2 === 1 ? 'Great-' : `${down - 2}x Great-`;
      return `Your ${greats}Niece / Nephew`;
    }
    const degree = Math.min(up, down) - 1;
    const removed = Math.abs(up - down);
    const ord =
      degree === 1 ? '1st' : degree === 2 ? '2nd' : degree === 3 ? '3rd' : `${degree}th`;
    if (removed === 0) return `Your ${ord} Cousin`;
    const remLabel = removed === 1 ? 'Once' : removed === 2 ? 'Twice' : `${removed}x`;
    return `Your ${ord} Cousin ${remLabel} Removed`;
  };

  const findBloodRelation = (aId: string, bId: string) => {
    const ancA = getAncestors(aId);
    const ancB = getAncestors(bId);
    let best: { up: number; down: number; total: number } | null = null;
    ancA.forEach((up, ancId) => {
      if (ancB.has(ancId)) {
        const down = ancB.get(ancId)!;
        const total = up + down;
        if (!best || total < best.total) best = { up, down, total };
      }
    });
    return best;
  };

  const direct = findBloodRelation(fromId, toId);
  if (direct) return describeBlood(direct.up, direct.down);

  for (const sid of map[toId].spouseIds) {
    const viaSpouse = findBloodRelation(fromId, sid);
    if (viaSpouse) {
      if (viaSpouse.up === 1 && viaSpouse.down === 1) return 'Your Sibling-in-Law';
      if (viaSpouse.up === 0 && viaSpouse.down === 1) return 'Your Child-in-Law';
      if (viaSpouse.up === 2 && viaSpouse.down === 1) return 'Your Aunt / Uncle (by marriage)';
      return `${describeBlood(viaSpouse.up, viaSpouse.down)}'s Spouse`;
    }
  }

  for (const mySpouseId of map[fromId].spouseIds) {
    const viaMySpouse = findBloodRelation(mySpouseId, toId);
    if (viaMySpouse) {
      if (viaMySpouse.up === 1 && viaMySpouse.down === 0) return 'Your Parent-in-Law';
      if (viaMySpouse.up === 1 && viaMySpouse.down === 1) return 'Your Sibling-in-Law';
      return 'Family (by marriage)';
    }
  }

  return 'Extended Family';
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

function createGlowTexture(innerRgba: string, midRgba: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.45, midRgba);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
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
}

// High-resolution Frosted Neutral Liquid-Glass Card Texture
function createLiquidGlassCardTexture(options: {
  name: string;
  subtitle: string;
  badgeText: string;
  accentHex: string;
  photoUrl?: string;
  isSelected: boolean;
  isAccentCard: boolean;
}): THREE.CanvasTexture {
  const W = 512;
  const H = 640;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const initials = options.name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const renderCard = (img?: HTMLImageElement) => {
    ctx.clearRect(0, 0, W, H);

    const pad = 16;
    const cw = W - pad * 2;
    const ch = H - pad * 2;

    // 1. Clean Frosted Neutral Glass Base
    ctx.save();
    drawRoundedRect(ctx, pad, pad, cw, ch, 46);
    const bgGrad = ctx.createLinearGradient(pad, pad, pad + cw, pad + ch);
    bgGrad.addColorStop(0, options.isSelected ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.14)');
    bgGrad.addColorStop(0.5, 'rgba(30, 34, 46, 0.58)');
    bgGrad.addColorStop(1, 'rgba(18, 20, 28, 0.72)');
    ctx.fillStyle = bgGrad;
    ctx.fill();
    ctx.clip();

    // 2. Subtle Top Glass Refraction Bleed
    const topGlow = ctx.createRadialGradient(W / 2, 100, 10, W / 2, 100, 250);
    topGlow.addColorStop(0, options.isAccentCard ? options.accentHex + '42' : 'rgba(255, 255, 255, 0.16)');
    topGlow.addColorStop(0.6, options.isAccentCard ? options.accentHex + '10' : 'rgba(255, 255, 255, 0.03)');
    topGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, W, H);

    // 3. Crisp Diagonal Glass Specular Reflection
    const sheen = ctx.createLinearGradient(0, 0, W * 0.9, H * 0.52);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
    sheen.addColorStop(0.32, 'rgba(255, 255, 255, 0.06)');
    sheen.addColorStop(0.33, 'rgba(255, 255, 255, 0)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(pad, pad, cw, ch);

    // 4. Frosted Top Badge Pill
    ctx.save();
    drawRoundedRect(ctx, W / 2 - 114, 44, 228, 40, 20);
    ctx.fillStyle = options.isAccentCard ? options.accentHex + '2A' : 'rgba(255, 255, 255, 0.10)';
    ctx.fill();
    ctx.strokeStyle = options.isAccentCard ? options.accentHex + '99' : 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = options.isAccentCard ? '#ffffff' : 'rgba(241, 245, 249, 0.9)';
    ctx.font = '800 17px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(options.badgeText.toUpperCase(), W / 2, 65);
    ctx.restore();

    // 5. Circular Glass Avatar Frame
    const cx = W / 2;
    const cy = 225;
    const ar = 104;

    ctx.save();
    ctx.shadowColor = options.isSelected ? options.accentHex : 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = options.isSelected ? 32 : 20;
    ctx.beginPath();
    ctx.arc(cx, cy, ar, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20, 23, 32, 0.85)';
    ctx.fill();
    ctx.restore();

    if (img) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, ar - 6, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      const sc = Math.max((ar * 2) / img.width, (ar * 2) / img.height);
      const dw = img.width * sc;
      const dh = img.height * sc;
      ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
      ctx.restore();
    } else {
      ctx.save();
      const avGrad = ctx.createLinearGradient(cx - ar, cy - ar, cx + ar, cy + ar);
      avGrad.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
      avGrad.addColorStop(1, 'rgba(255, 255, 255, 0.04)');
      ctx.beginPath();
      ctx.arc(cx, cy, ar - 6, 0, Math.PI * 2);
      ctx.fillStyle = avGrad;
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 76px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initials || 'M', cx, cy + 4);
      ctx.restore();
    }

    // Avatar Rim
    ctx.beginPath();
    ctx.arc(cx, cy, ar, 0, Math.PI * 2);
    ctx.strokeStyle = options.isSelected
      ? options.accentHex
      : options.isAccentCard
      ? options.accentHex + 'CC'
      : 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = options.isSelected ? 7 : 4.5;
    ctx.stroke();

    // 6. Crisp Name Typography
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 38px system-ui, -apple-system, sans-serif';

    const words = options.name.split(' ');
    let line1 = '';
    let line2 = '';
    for (const w of words) {
      if ((line1 + ' ' + w).trim().length <= 16) {
        line1 = (line1 + ' ' + w).trim();
      } else {
        line2 = (line2 + ' ' + w).trim();
      }
    }
    if (line2.length > 18) line2 = line2.slice(0, 16) + '…';

    if (line2) {
      ctx.fillText(line1, W / 2, 392);
      ctx.fillText(line2, W / 2, 438);
    } else {
      ctx.fillText(line1 || options.name, W / 2, 412);
    }

    // 7. Subtitle
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.font = '600 23px system-ui, -apple-system, sans-serif';
    ctx.fillText(options.subtitle, W / 2, 495);

    // 8. Minimal Bottom Glass Accent Bar
    ctx.save();
    if (options.isAccentCard || options.isSelected) {
      ctx.shadowColor = options.accentHex;
      ctx.shadowBlur = 16;
    }
    drawRoundedRect(ctx, W / 2 - 58, H - 66, 116, 10, 5);
    ctx.fillStyle =
      options.isAccentCard || options.isSelected
        ? options.accentHex
        : 'rgba(255, 255, 255, 0.25)';
    ctx.fill();
    ctx.restore();

    ctx.restore();

    // 9. Crisp Outer Frosted Glass Border
    drawRoundedRect(ctx, pad, pad, cw, ch, 46);
    const borderGrad = ctx.createLinearGradient(pad, pad, pad + cw, pad + ch);
    borderGrad.addColorStop(0, options.isSelected ? options.accentHex : 'rgba(255, 255, 255, 0.65)');
    borderGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.18)');
    borderGrad.addColorStop(1, options.isSelected ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 255, 255, 0.12)');
    ctx.strokeStyle = borderGrad;
    ctx.lineWidth = options.isSelected ? 7 : 3.5;
    ctx.stroke();

    texture.needsUpdate = true;
  };

  renderCard();

  if (options.photoUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => renderCard(img);
    img.src = options.photoUrl;
  }

  return texture;
}

export default function FamilyTreeTab({
  supabase,
  userId,
  ancestryTreeUrl = 'https://www.ancestry.com/',
}: FamilyTreeTabProps) {
  const [people, setPeople] = useState<TreePerson[]>(SAMPLE_MILLER_TREE);
  const [isCustomTree, setIsCustomTree] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loggedInUserName, setLoggedInUserName] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [infoTab, setInfoTab] = useState<'overview' | 'records' | 'stories'>('overview');
  const [searchQuery, setSearchQuery] = useState('');

  // Navigation Mode: 'scan' (pan left/right/up/down) vs 'orbit' (3D rotate)
  const [navMode, setNavMode] = useState<'scan' | 'orbit'>('scan');
  const navModeRef = useRef<'scan' | 'orbit'>('scan');
  useEffect(() => {
    navModeRef.current = navMode;
  }, [navMode]);

  // Story / Fact Composer State
  const [isAddingStory, setIsAddingStory] = useState(false);
  const [storyType, setStoryType] = useState<'story' | 'fact' | 'quote'>('story');
  const [storyText, setStoryText] = useState('');
  const [customStories, setCustomStories] = useState<Record<string, FamilyStory[]>>({});

  // Portrait Photo Upload State
  const [customPhotos, setCustomPhotos] = useState<Record<string, string>>({});
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const cameraTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
  const orbitRef = useRef({ theta: 0.14, phi: 1.42, radius: 22 });
  const hasCenteredOnUserRef = useRef(false);

  // 1. Fetch logged-in user's name from Supabase profiles
  useEffect(() => {
    if (!supabase || !userId) return;
    supabase
      .from('profiles')
      .select('first_name, last_name, display_name')
      .eq('id', userId)
      .single()
      .then(({ data }: any) => {
        if (!data) return;
        const full =
          `${data.first_name || ''} ${data.last_name || ''}`.trim() || data.display_name || '';
        if (full) setLoggedInUserName(full);
      });
  }, [supabase, userId]);

  // 2. Auto-load family-tree.ged from Supabase Storage backend
  useEffect(() => {
    const loadTreeFromBackend = async () => {
      if (!supabase) return;
      try {
        const { data, error } = await supabase.storage
          .from('family-tree')
          .download('family-tree.ged');

        if (error) {
          console.error('Supabase Storage error:', error.message);
          return;
        }
        if (!data) return;

        const text = await data.text();
        if (!text.includes('INDI')) return;

        const parsed = parseGedcom(text);
        if (parsed.length > 0) {
          hasCenteredOnUserRef.current = false;
          setPeople(parsed);
          setIsCustomTree(true);
        }
      } catch (err) {
        console.error('Failed to load family tree from backend:', err);
      }
    };

    loadTreeFromBackend();
  }, [supabase]);

  // 3. Load saved stories & portraits from Supabase
  useEffect(() => {
    if (!supabase) return;

    supabase
      .from('family_tree_stories')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }: any) => {
        if (error || !data) return;
        const grouped: Record<string, FamilyStory[]> = {};
        data.forEach((row: any) => {
          if (!grouped[row.person_id]) grouped[row.person_id] = [];
          grouped[row.person_id].push({
            id: row.id,
            author: row.author_name || 'Family',
            type: row.entry_type || 'story',
            text: row.content,
            createdAt: new Date(row.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            }),
          });
        });
        setCustomStories(grouped);
      });

    supabase
      .from('family_tree_photos')
      .select('person_id, photo_url')
      .then(({ data, error }: any) => {
        if (error || !data) return;
        const map: Record<string, string> = {};
        data.forEach((row: any) => {
          if (row.person_id && row.photo_url) map[row.person_id] = row.photo_url;
        });
        setCustomPhotos(map);
      });
  }, [supabase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen]);

  const peopleMap = useMemo(() => {
    const map: Record<string, TreePerson> = {};
    people.forEach((p) => (map[p.id] = p));
    return map;
  }, [people]);

  const loggedInPersonId = useMemo(() => {
    if (!loggedInUserName || people.length === 0) return null;
    const norm = loggedInUserName.toLowerCase().trim();
    const parts = norm.split(/\s+/);
    const first = parts[0] || '';
    const last = parts[parts.length - 1] || '';

    const exact = people.find((p) => p.name.toLowerCase().trim() === norm);
    if (exact) return exact.id;

    if (first && last && first !== last) {
      const firstAndLast = people.find((p) => {
        const n = p.name.toLowerCase();
        return n.includes(first) && n.includes(last);
      });
      if (firstAndLast) return firstAndLast.id;
    }

    const firstOnly = people.find((p) => p.name.toLowerCase().startsWith(first));
    return firstOnly ? firstOnly.id : null;
  }, [loggedInUserName, people]);

  useEffect(() => {
    if (hasCenteredOnUserRef.current || people.length === 0) return;
    if (loggedInPersonId) {
      setSelectedId(loggedInPersonId);
      hasCenteredOnUserRef.current = true;
    } else if (!selectedId) {
      setSelectedId(people[0].id);
    }
  }, [loggedInPersonId, people, selectedId]);

  const selectedPerson = selectedId ? peopleMap[selectedId] || null : null;
  const selectedPhotoUrl = selectedPerson
    ? customPhotos[selectedPerson.id] || selectedPerson.photoUrl || null
    : null;

  const relationshipToViewer = useMemo(() => {
    if (!selectedPerson || !loggedInPersonId) return null;
    return getRelationshipLabel(loggedInPersonId, selectedPerson.id, peopleMap);
  }, [selectedPerson, loggedInPersonId, peopleMap]);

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

  // 3D Curved Gallery Layout + Full-Map Bounds
  const { positions, genTiers, mapBounds } = useMemo(() => {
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
    const tiers: { gen: number; y: number; width: number }[] = [];

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    gens.forEach((g) => {
      const group = byGen[g];
      const y = (midGen - g) * 7.8;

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

      const unitSpacing = 8.4;
      const totalW = Math.max(10, (units.length - 1) * unitSpacing);
      tiers.push({ gen: g, y, width: totalW + 10 });

      units.forEach((unit, idx) => {
        const cx = units.length === 1 ? 0 : -totalW / 2 + idx * unitSpacing;
        const normX = totalW > 0 ? cx / (totalW / 2) : 0;
        const cz = -normX * normX * 4.5 + (g - midGen) * 1.1;

        if (unit.length === 2) {
          coords[unit[0].id] = new THREE.Vector3(cx - 2.1, y, cz);
          coords[unit[1].id] = new THREE.Vector3(cx + 2.1, y, cz);
          minX = Math.min(minX, cx - 4);
          maxX = Math.max(maxX, cx + 4);
        } else {
          coords[unit[0].id] = new THREE.Vector3(cx, y, cz);
          minX = Math.min(minX, cx - 2);
          maxX = Math.max(maxX, cx + 2);
        }
        minY = Math.min(minY, y - 3);
        maxY = Math.max(maxY, y + 3);
      });
    });

    const spanX = isFinite(maxX - minX) ? maxX - minX : 24;
    const spanY = isFinite(maxY - minY) ? maxY - minY : 24;
    const centerX = isFinite(minX + maxX) ? (minX + maxX) / 2 : 0;
    const centerY = isFinite(minY + maxY) ? (minY + maxY) / 2 : 0;
    const fitRadius = Math.max(30, Math.min(130, Math.max(spanX * 0.92, spanY * 1.32)));

    return {
      positions: coords,
      genTiers: tiers,
      mapBounds: { centerX, centerY, fitRadius, maxRadius: Math.max(90, fitRadius * 1.4) },
    };
  }, [people, peopleMap]);

  // Home button: zoom out to full map of everyone
  const handleGoHome = useCallback(() => {
    setSelectedId(null);
    cameraTargetRef.current.set(mapBounds.centerX, mapBounds.centerY, 0);
    orbitRef.current = {
      theta: 0,
      phi: 1.48,
      radius: mapBounds.fitRadius,
    };
  }, [mapBounds]);

  useEffect(() => {
    if (selectedId && positions[selectedId]) {
      cameraTargetRef.current.copy(positions[selectedId]);
      // Gently bring camera closer if we were zoomed way out on the full map
      if (orbitRef.current.radius > 28) {
        orbitRef.current.radius = 22;
      }
    }
  }, [selectedId, positions]);

  // Build & animate the Neutral Frosted 3D Glass Scene with Scan + Orbit + Pinch-to-Zoom
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0d0f14, 0.0045);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 420);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 1. Clean Architectural Studio Lighting
    scene.add(new THREE.AmbientLight(0xf1f5f9, 0.95));

    const keyLight = new THREE.PointLight(0xffffff, 2.6, 180);
    keyLight.position.set(18, 22, 32);
    scene.add(keyLight);

    const fillLight = new THREE.PointLight(0xcbd5e1, 1.8, 160);
    fillLight.position.set(-22, -8, 26);
    scene.add(fillLight);

    const accentRim = new THREE.PointLight(0xff4d00, 1.6, 140);
    accentRim.position.set(0, 20, -28);
    scene.add(accentRim);

    // 2. Subtle Studio Glass Bokeh Orbs
    const whiteGlowTex = createGlowTexture('rgba(255, 255, 255, 0.12)', 'rgba(226, 232, 240, 0.03)');
    const orangeGlowTex = createGlowTexture('rgba(255, 77, 0, 0.18)', 'rgba(255, 77, 0, 0.04)');

    [
      { pos: [-24, 14, -34], scale: 52, map: whiteGlowTex },
      { pos: [26, -8, -36], scale: 56, map: whiteGlowTex },
      { pos: [0, 18, -40], scale: 44, map: orangeGlowTex },
    ].forEach((n) => {
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: n.map,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      s.position.set(n.pos[0], n.pos[1], n.pos[2]);
      s.scale.set(n.scale, n.scale, 1);
      scene.add(s);
    });

    // 3. Minimal Neutral Dust Particles
    const partGeo = new THREE.BufferGeometry();
    const partCount = 260;
    const partArr = new Float32Array(partCount * 3);
    for (let i = 0; i < partCount * 3; i++) {
      partArr[i] = (Math.random() - 0.5) * 140;
    }
    partGeo.setAttribute('position', new THREE.BufferAttribute(partArr, 3));
    const particles = new THREE.Points(
      partGeo,
      new THREE.PointsMaterial({
        color: 0xe2e8f0,
        size: 0.13,
        transparent: true,
        opacity: 0.38,
      })
    );
    scene.add(particles);

    // 4. Frosted 3D Glass Monolith Cards
    const clickableGroups: THREE.Object3D[] = [];
    const floatingCards: { group: THREE.Group; baseY: number; phase: number }[] = [];
    const drawnSpousePairs = new Set<string>();

    const cardW = 3.2;
    const cardH = 4.0;
    const cardDepth = 0.18;

    const glassBlockGeo = new THREE.BoxGeometry(cardW, cardH, cardDepth);
    const frontPlaneGeo = new THREE.PlaneGeometry(cardW * 0.98, cardH * 0.98);
    const orbGeo = new THREE.SphereGeometry(0.82, 24, 24);

    people.forEach((p, idx) => {
      const pos = positions[p.id];
      if (!pos) return;

      const photoUrl = customPhotos[p.id] || p.photoUrl;
      const isSelected = p.id === selectedId;
      const isMe = p.id === loggedInPersonId;
      const isAnc = ancestorIds.has(p.id);
      const isDesc = descendantIds.has(p.id);
      const isSpouse = spouseIds.has(p.id);

      let accentHex = '#cbd5e1';
      let accentNum = 0x94a3b8;
      let isAccentCard = false;
      let badgeText = `Gen ${p.generation + 1}`;

      if (isMe) {
        accentHex = '#ff4d00';
        accentNum = 0xff4d00;
        isAccentCard = true;
        badgeText = 'You';
      } else if (isSelected) {
        accentHex = '#ff4d00';
        accentNum = 0xff4d00;
        isAccentCard = true;
        badgeText = relationshipToViewer || `Gen ${p.generation + 1}`;
      } else if (isAnc) {
        accentHex = '#e5b567';
        accentNum = 0xe5b567;
        isAccentCard = true;
        badgeText = 'Ancestor';
      } else if (isDesc) {
        accentHex = '#f8fafc';
        accentNum = 0xe2e8f0;
        isAccentCard = false;
        badgeText = 'Descendant';
      } else if (isSpouse) {
        accentHex = '#e07a5f';
        accentNum = 0xe07a5f;
        isAccentCard = true;
        badgeText = 'Spouse';
      }

      const cardGroup = new THREE.Group();
      cardGroup.position.copy(pos);
      cardGroup.rotation.y = Math.max(-0.34, Math.min(0.34, -pos.x * 0.015));
      cardGroup.userData = { personId: p.id };

      if (isSelected) {
        cardGroup.scale.setScalar(1.15);
      }

      const orbMat = new THREE.MeshStandardMaterial({
        color: accentNum,
        emissive: accentNum,
        emissiveIntensity: isSelected ? 1.15 : isAccentCard ? 0.55 : 0.18,
        roughness: 0.2,
        metalness: 0.1,
        transparent: true,
        opacity: isAccentCard || isSelected ? 0.9 : 0.45,
      });
      const backOrb = new THREE.Mesh(orbGeo, orbMat);
      backOrb.position.set(0, cardH * 0.44, -0.5);
      backOrb.scale.set(1.12, 0.85, 0.6);
      cardGroup.add(backOrb);

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        emissive: isSelected ? 0xff4d00 : 0x1e293b,
        emissiveIntensity: isSelected ? 0.16 : 0.04,
        roughness: 0.08,
        metalness: 0.05,
        transmission: 0.72,
        thickness: 0.5,
        ior: 1.45,
        transparent: true,
        opacity: 0.55,
      });
      const glassBlock = new THREE.Mesh(glassBlockGeo, glassMat);
      cardGroup.add(glassBlock);

      const subtitle = p.birthYear
        ? `${p.birthYear}${p.deathYear ? ` – ${p.deathYear}` : ''}`
        : p.birthPlace || `Generation ${p.generation + 1}`;

      const cardTex = createLiquidGlassCardTexture({
        name: p.name,
        subtitle,
        badgeText,
        accentHex,
        photoUrl,
        isSelected,
        isAccentCard,
      });

      const faceMat = new THREE.MeshBasicMaterial({
        map: cardTex,
        transparent: true,
      });

      const frontFace = new THREE.Mesh(frontPlaneGeo, faceMat);
      frontFace.position.z = cardDepth / 2 + 0.015;
      cardGroup.add(frontFace);

      const backFace = new THREE.Mesh(frontPlaneGeo, faceMat);
      backFace.position.z = -(cardDepth / 2 + 0.015);
      backFace.rotation.y = Math.PI;
      cardGroup.add(backFace);

      if (isSelected || isMe) {
        const aura = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: orangeGlowTex,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        aura.position.set(0, 0, -0.65);
        aura.scale.set(6.8, 7.8, 1);
        cardGroup.add(aura);
      }

      scene.add(cardGroup);
      clickableGroups.push(cardGroup);
      floatingCards.push({ group: cardGroup, baseY: pos.y, phase: idx * 0.75 });

      // Spouse Tube
      p.spouseIds.forEach((sid) => {
        const pairKey = [p.id, sid].sort().join('-');
        if (drawnSpousePairs.has(pairKey) || !positions[sid]) return;
        drawnSpousePairs.add(pairKey);

        const isActive =
          p.id === selectedId ||
          sid === selectedId ||
          (ancestorIds.has(p.id) && ancestorIds.has(sid));

        const sPos = positions[sid];
        const curve = new THREE.LineCurve3(
          new THREE.Vector3(pos.x, pos.y, pos.z - 0.25),
          new THREE.Vector3(sPos.x, sPos.y, sPos.z - 0.25)
        );
        const tubeGeo = new THREE.TubeGeometry(curve, 12, isActive ? 0.08 : 0.045, 8, false);
        const tubeMat = new THREE.MeshBasicMaterial({
          color: isActive ? 0xff4d00 : 0x64748b,
          transparent: true,
          opacity: isActive ? 0.9 : 0.35,
        });
        scene.add(new THREE.Mesh(tubeGeo, tubeMat));
      });

      // Parent -> Child Bloodline Tubes
      p.parentIds.forEach((pid) => {
        const pPos = positions[pid];
        if (!pPos) return;

        const isAncArc =
          (p.id === selectedId && ancestorIds.has(pid)) ||
          (ancestorIds.has(p.id) && ancestorIds.has(pid));
        const isDescArc =
          (pid === selectedId && descendantIds.has(p.id)) ||
          (descendantIds.has(pid) && descendantIds.has(p.id));

        const start = new THREE.Vector3(pPos.x, pPos.y - cardH / 2, pPos.z - 0.2);
        const end = new THREE.Vector3(pos.x, pos.y + cardH / 2, pos.z - 0.2);
        const midY = (start.y + end.y) / 2;
        const curve = new THREE.CubicBezierCurve3(
          start,
          new THREE.Vector3(start.x, midY, start.z - 0.6),
          new THREE.Vector3(end.x, midY, end.z - 0.6),
          end
        );

        const isHighlighted = isAncArc || isDescArc;
        const tubeGeo = new THREE.TubeGeometry(
          curve,
          24,
          isHighlighted ? 0.075 : 0.035,
          8,
          false
        );
        const tubeMat = new THREE.MeshBasicMaterial({
          color: isAncArc ? 0xff4d00 : isDescArc ? 0xe2e8f0 : 0x475569,
          transparent: true,
          opacity: isHighlighted ? 0.9 : 0.3,
        });
        scene.add(new THREE.Mesh(tubeGeo, tubeMat));
      });
    });

    // Multi-Touch Pinch-to-Zoom + Left/Right Scan (Pan) + 3D Orbit + Click Raycasting
    const activePointers = new Map<number, { x: number; y: number }>();
    let prevPinchDist: number | null = null;
    let moved = false;
    let prevX = 0;
    let prevY = 0;
    const currentLookAt = new THREE.Vector3().copy(cameraTargetRef.current);
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const getPinchDistance = () => {
      const pts = Array.from(activePointers.values());
      if (pts.length < 2) return null;
      return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    };

    const onPointerDown = (e: PointerEvent) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 1) {
        moved = false;
        prevX = e.clientX;
        prevY = e.clientY;
        prevPinchDist = null;
      } else if (activePointers.size === 2) {
        moved = true;
        prevPinchDist = getPinchDistance();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      // Two-finger pinch-to-zoom
      if (activePointers.size === 2) {
        const dist = getPinchDistance();
        if (dist !== null && prevPinchDist !== null) {
          const delta = prevPinchDist - dist;
          orbitRef.current.radius = Math.max(
            9,
            Math.min(mapBounds.maxRadius, orbitRef.current.radius + delta * 0.1)
          );
        }
        prevPinchDist = dist;
        return;
      }

      // Single-finger / mouse Scan (Pan) OR 3D Orbit
      if (activePointers.size === 1) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;

        if (navModeRef.current === 'scan') {
          // Smooth left/right/up/down scanning across the 3D family map
          const panSpeed = orbitRef.current.radius * 0.0022;
          const theta = orbitRef.current.theta;
          const rightX = Math.cos(theta);
          const rightZ = -Math.sin(theta);

          cameraTargetRef.current.x -= dx * panSpeed * rightX;
          cameraTargetRef.current.z -= dx * panSpeed * rightZ;
          cameraTargetRef.current.y += dy * panSpeed;
        } else {
          // 3D Orbit rotation
          orbitRef.current.theta -= dx * 0.0065;
          orbitRef.current.phi = Math.max(
            0.42,
            Math.min(Math.PI - 0.42, orbitRef.current.phi - dy * 0.0065)
          );
        }

        prevX = e.clientX;
        prevY = e.clientY;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasSingle = activePointers.size === 1;
      activePointers.delete(e.pointerId);

      if (activePointers.size < 2) {
        prevPinchDist = null;
      }
      if (activePointers.size === 1) {
        const remaining = Array.from(activePointers.values())[0];
        prevX = remaining.x;
        prevY = remaining.y;
      }

      if (wasSingle && !moved) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(clickableGroups, true);
        if (hits.length > 0) {
          let obj: THREE.Object3D | null = hits[0].object;
          while (obj && !obj.userData?.personId) {
            obj = obj.parent;
          }
          if (obj?.userData?.personId) {
            setSelectedId(obj.userData.personId);
          }
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitRef.current.radius = Math.max(
        9,
        Math.min(mapBounds.maxRadius, orbitRef.current.radius + e.deltaY * 0.03)
      );
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      floatingCards.forEach((fc) => {
        fc.group.position.y = fc.baseY + Math.sin(t * 1.1 + fc.phase) * 0.12;
      });

      particles.rotation.y = t * 0.012;

      const { theta, phi, radius } = orbitRef.current;
      currentLookAt.lerp(cameraTargetRef.current, 0.12);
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
      window.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [
    people,
    positions,
    genTiers,
    mapBounds.maxRadius,
    selectedId,
    loggedInPersonId,
    ancestorIds,
    descendantIds,
    spouseIds,
    customPhotos,
    isFullscreen,
    relationshipToViewer,
  ]);

  const adjustZoom = (delta: number) => {
    orbitRef.current.radius = Math.max(
      9,
      Math.min(mapBounds.maxRadius, orbitRef.current.radius + delta)
    );
  };

  const handlePortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedPerson) return;

    const personId = selectedPerson.id;
    const localPreviewUrl = URL.createObjectURL(file);
    setCustomPhotos((prev) => ({ ...prev, [personId]: localPreviewUrl }));

    if (!supabase) {
      e.target.value = '';
      return;
    }

    setIsUploadingPhoto(true);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const safeId = personId.replace(/[^a-zA-Z0-9_-]/g, '');
      const filePath = `tree-portraits/${safeId}-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(filePath);
      const publicUrl = urlData?.publicUrl;

      if (publicUrl) {
        setCustomPhotos((prev) => ({ ...prev, [personId]: publicUrl }));

        await supabase.from('family_tree_photos').upsert(
          [
            {
              person_id: personId,
              photo_url: publicUrl,
              uploaded_by: userId || null,
            },
          ],
          { onConflict: 'person_id' }
        );
      }
    } catch (err: any) {
      console.error('Portrait upload error:', err);
      alert('Photo shown locally, but could not save to cloud: ' + (err?.message || 'Upload error'));
    } finally {
      setIsUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleAddStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPerson || !storyText.trim()) return;

    const newEntry: FamilyStory = {
      id: `local-${Date.now()}`,
      author: loggedInUserName || 'Family Member',
      type: storyType,
      text: storyText.trim(),
      createdAt: 'Just now',
    };

    setCustomStories((prev) => ({
      ...prev,
      [selectedPerson.id]: [newEntry, ...(prev[selectedPerson.id] || [])],
    }));
    setStoryText('');
    setIsAddingStory(false);

    if (supabase && userId) {
      await supabase.from('family_tree_stories').insert([
        {
          person_id: selectedPerson.id,
          user_id: userId,
          author_name: loggedInUserName || 'Family Member',
          entry_type: storyType,
          content: newEntry.text,
        },
      ]);
    }
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return people.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 6);
  }, [searchQuery, people]);

  const activeStories = selectedPerson
    ? [...(customStories[selectedPerson.id] || []), ...(selectedPerson.stories || [])]
    : [];

  const activeFacts = selectedPerson
    ? [
        ...(selectedPerson.facts || []),
        ...activeStories.filter((s) => s.type === 'fact').map((s) => s.text),
      ]
    : [];

  const narrativeStories = activeStories.filter((s) => s.type !== 'fact');
  const recordCount = selectedPerson
    ? (selectedPerson.events?.length || 0) +
      (selectedPerson.notes?.length || 0) +
      (selectedPerson.sources?.length || 0)
    : 0;

  return (
    <div
      className={`max-w-5xl mx-auto relative space-y-5 ${
        isFullscreen ? 'z-[70]' : 'z-10 animate-in fade-in duration-500'
      }`}
    >
      {/* CLEAN NEUTRAL GLASS HEADER BENTO (Hidden in Fullscreen) */}
      {!isFullscreen && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-8 bg-[#12151d]/90 backdrop-blur-2xl border border-white/12 text-white shadow-[0_14px_40px_rgba(0,0,0,0.22)] rounded-[32px] p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -right-14 -top-14 w-56 h-56 bg-white/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -left-10 -bottom-14 w-48 h-48 bg-[#ff4d00]/12 rounded-full blur-3xl pointer-events-none" />
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 relative z-10">
              <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 text-white/90 text-[10px] font-extrabold uppercase tracking-widest px-3.5 py-1.5 rounded-full">
                <Sparkles size={12} className="text-[#ff4d00]" /> 3D Glass Archive
              </span>
              <a
                href={ancestryTreeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-white/80 bg-white/10 hover:bg-white/20 px-3 py-1 rounded-full transition-colors"
              >
                Open Ancestry <ExternalLink size={11} />
              </a>
            </div>
            <div className="relative z-10">
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-1.5">
                Millerites <span className="text-[#ff4d00]">Roots</span>
              </h1>
              <p className="text-white/60 text-xs sm:text-sm font-medium max-w-xl leading-relaxed">
                Drag left &amp; right to scan across generations, pinch to zoom, tap Home for the full map, or tap any 3D glass card for records &amp; stories.
              </p>
            </div>
          </div>

          <div className="md:col-span-4 bg-[#181b24]/95 backdrop-blur-2xl border border-white/12 text-white shadow-[0_14px_40px_rgba(0,0,0,0.22)] rounded-[32px] p-6 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-[#ff4d00]/15 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center justify-between relative z-10">
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/80 bg-white/10 border border-white/15 px-3 py-1 rounded-full">
                {isCustomTree ? 'Live Ancestry Tree' : 'Family Preview'}
              </span>
              <Users size={15} className="text-white/50" />
            </div>

            <div className="my-4 relative z-10">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black tracking-tight">{people.length}</span>
                <span className="text-xs text-white/60 font-medium">3D Glass Cards</span>
              </div>
              <p className="text-[11px] text-white/50 font-medium mt-1">
                {loggedInPersonId
                  ? `Centered on ${peopleMap[loggedInPersonId]?.name}`
                  : `Spanning ${genTiers.length} generations`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              className="relative z-10 w-full py-2.5 px-4 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition shadow-lg shadow-orange-500/20"
            >
              <Maximize2 size={13} /> Enter 3D Fullscreen
            </button>
          </div>
        </div>
      )}

      {/* Hidden Portrait File Input */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handlePortraitUpload}
      />

      {/* IMMERSIVE 3D FROSTED GLASS VIEWPORT */}
      <div
        className={
          isFullscreen
            ? 'fixed inset-0 z-[70] flex flex-col bg-[#0d0f14]'
            : 'relative rounded-[32px] overflow-hidden border border-white/15 bg-[#0d0f14] shadow-[0_18px_50px_rgba(0,0,0,0.32)]'
        }
        style={{
          background:
            'radial-gradient(ellipse at 25% 15%, rgba(255, 255, 255, 0.08) 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(255, 77, 0, 0.08) 0%, transparent 50%), #0d0f14',
        }}
      >
        <div
          ref={mountRef}
          className={
            isFullscreen
              ? 'w-full h-full touch-none cursor-grab active:cursor-grabbing'
              : 'w-full h-[500px] sm:h-[580px] touch-none cursor-grab active:cursor-grabbing'
          }
        />

        {/* TOP FROSTED-GLASS HUD BAR */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none z-20">
          <div className="relative w-40 sm:w-64 pointer-events-auto">
            <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find relative..."
              className="w-full bg-white/[0.08] backdrop-blur-2xl border border-white/15 rounded-full pl-9 pr-3 py-2 text-xs font-medium text-white placeholder:text-white/45 shadow-lg focus:outline-none focus:border-[#ff4d00]"
            />
            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 bg-[#151821]/95 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl overflow-hidden z-40">
                {searchResults.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(p.id);
                      setSearchQuery('');
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-xs hover:bg-white/10 flex items-center justify-between text-white"
                  >
                    <span className="font-bold">{p.name}</span>
                    <span className="text-[10px] font-semibold text-white/50">
                      {p.birthYear || `Gen ${p.generation + 1}`}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            {/* HOME: Full Map of Everyone */}
            <button
              type="button"
              onClick={handleGoHome}
              title="Home: Full Map of Everyone"
              className="inline-flex items-center gap-1 px-3 h-9 rounded-full bg-white/[0.12] hover:bg-white/20 backdrop-blur-2xl border border-white/20 text-white text-[11px] font-bold shadow-lg transition"
            >
              <Home size={13} className="text-[#ff4d00]" />
              <span className="hidden sm:inline">Full Map</span>
            </button>

            {loggedInPersonId && (
              <button
                type="button"
                onClick={() => setSelectedId(loggedInPersonId)}
                title="Jump back to me"
                className="inline-flex items-center gap-1 px-2.5 h-9 rounded-full bg-white/[0.08] hover:bg-white/15 backdrop-blur-2xl border border-white/15 text-white text-[11px] font-bold shadow-lg transition"
              >
                <UserCheck size={13} className="text-[#ff4d00]" />
                <span className="hidden md:inline">Me</span>
              </button>
            )}

            {/* Toggle Scan (Pan Left/Right) vs 3D Orbit */}
            <button
              type="button"
              onClick={() => setNavMode((m) => (m === 'scan' ? 'orbit' : 'scan'))}
              title={navMode === 'scan' ? 'Scanning mode (drag left/right). Tap to switch to 3D Orbit' : '3D Orbit mode. Tap to switch to Scan left/right'}
              className={`inline-flex items-center gap-1 px-2.5 h-9 rounded-full backdrop-blur-2xl border text-[11px] font-bold shadow-lg transition ${
                navMode === 'scan'
                  ? 'bg-white/[0.08] border-white/15 text-white hover:bg-white/15'
                  : 'bg-[#ff4d00]/25 border-[#ff4d00]/50 text-orange-200'
              }`}
            >
              {navMode === 'scan' ? <Move size={13} /> : <Rotate3d size={13} />}
              <span className="hidden md:inline">{navMode === 'scan' ? 'Scan' : 'Orbit'}</span>
            </button>

            <button
              type="button"
              onClick={() => adjustZoom(-5)}
              title="Zoom in"
              className="hidden sm:flex w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/15 backdrop-blur-2xl border border-white/15 text-white/90 items-center justify-center shadow-lg transition"
            >
              <ZoomIn size={14} />
            </button>
            <button
              type="button"
              onClick={() => adjustZoom(5)}
              title="Zoom out"
              className="hidden sm:flex w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/15 backdrop-blur-2xl border border-white/15 text-white/90 items-center justify-center shadow-lg transition"
            >
              <ZoomOut size={14} />
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-full bg-[#ff4d00] hover:bg-orange-600 text-white text-[11px] font-black uppercase tracking-wider shadow-lg transition"
            >
              {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Full'}</span>
            </button>
          </div>
        </div>

        {/* BOTTOM-LEFT LEGEND PILL */}
        <div className="hidden sm:flex absolute bottom-4 left-4 items-center gap-3 px-3.5 py-2 rounded-full bg-white/[0.08] backdrop-blur-2xl border border-white/15 text-[10px] font-bold text-white/80 shadow-lg pointer-events-none z-20">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#ff4d00]" /> You / Selected</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#e5b567]" /> Ancestors</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#e07a5f]" /> Spouse</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-white/80" /> Descendants</span>
        </div>

        {/* FROSTED NEUTRAL GLASS INFO CARD DRAWER */}
        {selectedPerson && (
          <div
            className={`absolute bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:bottom-4 sm:w-[400px] z-30 ${
              isFullscreen ? 'max-h-[70vh] sm:max-h-[82vh]' : 'max-h-[74%]'
            } rounded-[28px] bg-[#141720]/82 backdrop-blur-3xl border border-white/18 text-white shadow-[0_24px_64px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden`}
          >
            {/* Header */}
            <div className="p-4 pb-3 border-b border-white/10 flex items-start justify-between gap-3 shrink-0 bg-gradient-to-b from-white/[0.08] to-transparent">
              <div className="flex items-start gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  disabled={isUploadingPhoto}
                  title="Upload or change portrait"
                  className="relative w-14 h-14 rounded-2xl overflow-hidden bg-white/10 border border-white/20 shrink-0 group flex items-center justify-center shadow-lg"
                >
                  {selectedPhotoUrl ? (
                    <img
                      src={selectedPhotoUrl}
                      alt={selectedPerson.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-lg font-black text-white/85">
                      {selectedPerson.name?.[0] || 'M'}
                    </span>
                  )}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    {isUploadingPhoto ? (
                      <Loader2 size={16} className="animate-spin text-[#ff4d00]" />
                    ) : (
                      <Camera size={16} className="text-white" />
                    )}
                  </div>
                </button>

                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-black text-white truncate">
                    {selectedPerson.name}
                  </h2>

                  {relationshipToViewer && (
                    <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full bg-[#ff4d00]/20 border border-[#ff4d00]/40 text-orange-200 text-[10px] font-extrabold">
                      {relationshipToViewer}
                    </span>
                  )}

                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/60 font-medium mt-1">
                    {(selectedPerson.birthYear || selectedPerson.deathYear) && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={11} className="text-[#ff4d00]" />
                        {selectedPerson.birthYear || '?'}
                        {selectedPerson.deathYear ? ` – ${selectedPerson.deathYear}` : ''}
                      </span>
                    )}
                    {selectedPerson.birthPlace && (
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin size={11} className="text-white/45" />
                        {selectedPerson.birthPlace}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    disabled={isUploadingPhoto}
                    className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-white/75 hover:text-[#ff4d00] transition"
                  >
                    <Camera size={11} />
                    {isUploadingPhoto
                      ? 'Uploading photo...'
                      : selectedPhotoUrl
                      ? 'Change 3D Card Photo'
                      : 'Add 3D Card Photo'}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white/80 flex items-center justify-center shrink-0"
              >
                <X size={14} />
              </button>
            </div>

            {/* Sub-Tabs */}
            <div className="px-4 pt-2.5 pb-2 border-b border-white/10 flex items-center gap-1.5 shrink-0">
              {(['overview', 'records', 'stories'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setInfoTab(tab)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                    infoTab === tab
                      ? 'bg-[#ff4d00] text-white shadow-md'
                      : 'bg-white/[0.08] text-white/65 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  {tab === 'overview'
                    ? 'Overview'
                    : tab === 'records'
                    ? `Records (${recordCount})`
                    : `Stories (${narrativeStories.length})`}
                </button>
              ))}
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 custom-scrollbar">
              {infoTab === 'overview' && (
                <>
                  <div className="space-y-1.5">
                    {selectedPerson.bio && (
                      <p className="text-xs text-white/90 leading-relaxed">{selectedPerson.bio}</p>
                    )}
                    <p className="text-[11px] text-white/80 bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 font-medium">
                      ✨ {getEraFact(selectedPerson.birthYear)}
                    </p>
                  </div>

                  {activeFacts.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-white/45 flex items-center gap-1">
                        <Star size={10} className="text-[#ff4d00]" /> Known Facts
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {activeFacts.map((fact, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-full bg-white/[0.08] border border-white/12 text-[11px] font-semibold text-white/90"
                          >
                            {fact}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-white/10 space-y-1.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-white/45">
                      Immediate Family
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedPerson.parentIds.map((pid) =>
                        peopleMap[pid] ? (
                          <button
                            key={pid}
                            type="button"
                            onClick={() => setSelectedId(pid)}
                            className="px-2.5 py-1 rounded-full bg-[#e5b567]/15 border border-[#e5b567]/35 text-[#f3d39c] text-[10px] font-bold hover:bg-[#e5b567]/25 transition"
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
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#e07a5f]/15 border border-[#e07a5f]/35 text-orange-200 text-[10px] font-bold hover:bg-[#e07a5f]/25 transition"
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
                            className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-white/85 text-[10px] font-bold hover:bg-white/20 transition"
                          >
                            ↓ {peopleMap[cid].name}
                          </button>
                        ) : null
                      )}
                    </div>
                  </div>
                </>
              )}

              {infoTab === 'records' && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-xl bg-white/[0.06] border border-white/10">
                      <p className="text-[9px] font-extrabold uppercase tracking-wider text-white/45">
                        Birth
                      </p>
                      <p className="text-xs font-bold text-white mt-0.5">
                        {selectedPerson.birthYear || 'Unknown'}
                      </p>
                      {selectedPerson.birthPlace && (
                        <p className="text-[10px] text-white/60 truncate">
                          {selectedPerson.birthPlace}
                        </p>
                      )}
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/[0.06] border border-white/10">
                      <p className="text-[9px] font-extrabold uppercase tracking-wider text-white/45">
                        Generation
                      </p>
                      <p className="text-xs font-bold text-white mt-0.5">
                        Generation {selectedPerson.generation + 1}
                      </p>
                      <p className="text-[10px] text-white/60">
                        {selectedPerson.deathYear ? `Passed ${selectedPerson.deathYear}` : 'Living / Unlisted'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-white/45 flex items-center gap-1">
                      <Clock size={10} className="text-[#ff4d00]" /> Life Events & Residences
                    </p>
                    {selectedPerson.events && selectedPerson.events.length > 0 ? (
                      <div className="space-y-1.5">
                        {selectedPerson.events.map((ev, idx) => (
                          <div
                            key={idx}
                            className="px-3 py-2 rounded-xl bg-white/[0.06] border border-white/10 text-xs flex items-start justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <span className="font-bold text-white">{ev.type}</span>
                              {ev.detail && <span className="text-white/75"> — {ev.detail}</span>}
                              {ev.place && (
                                <p className="text-[11px] text-white/55 truncate mt-0.5">
                                  {ev.place}
                                </p>
                              )}
                            </div>
                            {ev.date && (
                              <span className="text-[10px] font-bold text-[#ff4d00] shrink-0">
                                {ev.date}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-white/45 italic">No life events listed in file.</p>
                    )}
                  </div>

                  {selectedPerson.notes && selectedPerson.notes.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-white/45 flex items-center gap-1">
                        <FileText size={10} className="text-[#ff4d00]" /> Archive Notes
                      </p>
                      {selectedPerson.notes.map((note, idx) => (
                        <p
                          key={idx}
                          className="text-xs text-white/85 leading-relaxed whitespace-pre-wrap bg-white/[0.06] border border-white/10 rounded-xl p-2.5"
                        >
                          {note}
                        </p>
                      ))}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-white/45">
                      Historical Sources ({selectedPerson.sources?.length || 0})
                    </p>
                    {selectedPerson.sources && selectedPerson.sources.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {selectedPerson.sources.map((src, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-lg bg-white/[0.08] border border-white/12 text-[10px] font-medium text-white/80"
                          >
                            {src}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-white/45 italic">No record citations attached yet.</p>
                    )}
                  </div>
                </div>
              )}

              {infoTab === 'stories' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-white/45 flex items-center gap-1">
                      <BookOpen size={10} className="text-[#ff4d00]" /> Stories & Quotes
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsAddingStory((v) => !v)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-[10px] font-bold transition"
                    >
                      <Plus size={10} /> {isAddingStory ? 'Cancel' : 'Add Fact / Story'}
                    </button>
                  </div>

                  {isAddingStory && (
                    <form
                      onSubmit={handleAddStory}
                      className="p-3 rounded-2xl bg-white/[0.06] border border-white/15 space-y-2"
                    >
                      <div className="flex gap-1.5">
                        {(['story', 'fact', 'quote'] as const).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setStoryType(t)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition ${
                              storyType === t
                                ? 'bg-[#ff4d00] text-white'
                                : 'bg-white/10 text-white/60 hover:text-white'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={2}
                        value={storyText}
                        onChange={(e) => setStoryText(e.target.value)}
                        placeholder={
                          storyType === 'fact'
                            ? 'Add a fun fact (e.g. Served in the Air Force)...'
                            : storyType === 'quote'
                            ? 'Add a favorite saying or quote...'
                            : 'Share a story or memory about them...'
                        }
                        className="w-full bg-black/40 border border-white/15 rounded-xl p-2.5 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#ff4d00] resize-none"
                      />
                      <button
                        type="submit"
                        disabled={!storyText.trim()}
                        className="w-full py-2 rounded-xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-40"
                      >
                        <Send size={12} /> Save to 3D Card
                      </button>
                    </form>
                  )}

                  {narrativeStories.length === 0 ? (
                    <p className="text-[11px] text-white/45 italic">
                      No stories added yet. Tap "Add Fact / Story" to preserve a memory!
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {narrativeStories.map((st) => (
                        <div
                          key={st.id}
                          className="p-3 rounded-2xl bg-white/[0.06] border border-white/10 space-y-1"
                        >
                          <p
                            className={`text-xs leading-relaxed ${
                              st.type === 'quote' ? 'italic text-white font-medium' : 'text-white/85'
                            }`}
                          >
                            {st.text}
                          </p>
                          <p className="text-[10px] text-white/45 font-semibold">
                            — {st.author} · {st.createdAt}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* QUICK-JUMP MEMBER BAR */}
      {!isFullscreen && (
        <div className="bg-white/85 backdrop-blur-2xl border border-white rounded-[28px] p-4 sm:p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-slate-900 font-black uppercase tracking-wider text-xs flex items-center gap-2">
              <GitBranch size={14} className="text-[#ff4d00]" /> Fly to Any 3D Glass Card
            </h3>
            <span className="text-[10px] font-bold text-slate-400">
              {people.length} Relatives
            </span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
            {people.map((p) => {
              const active = p.id === selectedId;
              const isMe = p.id === loggedInPersonId;
              const thumb = customPhotos[p.id] || p.photoUrl;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-[#1C1C2E] text-white shadow-md'
                      : isMe
                      ? 'bg-[#ff4d00]/10 text-[#ff4d00] border border-[#ff4d00]/30'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {thumb && (
                    <img src={thumb} alt="" className="w-4 h-4 rounded-full object-cover" />
                  )}
                  {p.name}
                  {isMe && <span className="text-[9px] uppercase font-black">(You)</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
