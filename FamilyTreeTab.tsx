import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import {
  Sparkles,
  Search,
  X,
  GitBranch,
  MapPin,
  Calendar,
  ExternalLink,
  RotateCcw,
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

// Compute exact genealogical relationship between the logged-in user and any viewed person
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

  // Direct blood relation
  const direct = findBloodRelation(fromId, toId);
  if (direct) return describeBlood(direct.up, direct.down);

  // Spouse of a blood relative (e.g., Brother/Sister-in-law, Aunt/Uncle by marriage)
  for (const sid of map[toId].spouseIds) {
    const viaSpouse = findBloodRelation(fromId, sid);
    if (viaSpouse) {
      if (viaSpouse.up === 1 && viaSpouse.down === 1) return 'Your Sibling-in-Law';
      if (viaSpouse.up === 0 && viaSpouse.down === 1) return 'Your Child-in-Law';
      if (viaSpouse.up === 2 && viaSpouse.down === 1) return 'Your Aunt / Uncle (by marriage)';
      return `${describeBlood(viaSpouse.up, viaSpouse.down)}'s Spouse`;
    }
  }

  // Relative of logged-in user's spouse (e.g., Parent-in-law)
  for (const mySpouseId of map[fromId].spouseIds) {
    const viaMySpouse = findBloodRelation(mySpouseId, toId);
    if (viaMySpouse) {
      if (viaMySpouse.up === 1 && viaMySpouse.down === 0) return 'Your Parent-in-Law';
      if (viaMySpouse.up === 1 && viaMySpouse.down === 1) return 'Your Sibling-in-Law';
      return `Family (by marriage)`;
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

// Clean Hub-styled 3D Avatar Orb (with photo or crisp initials)
function createAvatarSprite(
  name: string,
  photoUrl: string | undefined,
  ringColor: string,
  bgColor: string,
  textColor: string,
  isSelected: boolean
): THREE.Sprite {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const draw = (img?: HTMLImageElement) => {
    ctx.clearRect(0, 0, size, size);
    const c = size / 2;
    const r = size / 2 - 18;

    // Soft studio drop shadow
    ctx.save();
    ctx.shadowColor = isSelected ? 'rgba(255, 77, 0, 0.42)' : 'rgba(28, 28, 46, 0.22)';
    ctx.shadowBlur = isSelected ? 26 : 16;
    ctx.shadowOffsetY = 6;
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.fillStyle = bgColor;
    ctx.fill();
    ctx.restore();

    if (img) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(c, c, r - 5, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      const sc = Math.max((r * 2) / img.width, (r * 2) / img.height);
      const dw = img.width * sc;
      const dh = img.height * sc;
      ctx.drawImage(img, c - dw / 2, c - dh / 2, dw, dh);
      ctx.restore();
    } else {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = textColor;
      ctx.font = '800 72px system-ui, -apple-system, sans-serif';
      ctx.fillText(initials || 'M', c, c + 4);
    }

    // Crisp outer ring
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = isSelected ? 12 : 8;
    ctx.stroke();

    texture.needsUpdate = true;
  };

  draw();
  if (photoUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => draw(img);
    img.src = photoUrl;
  }

  const mat = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  const scale = isSelected ? 2.5 : 1.95;
  sprite.scale.set(scale, scale, 1);
  return sprite;
}

// Clean Apple-Glass 3D Nameplate Sprite (Clickable!)
function createNameSprite(
  name: string,
  subtitle: string,
  isSelected: boolean,
  isLoggedInUser: boolean
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 104;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const x = 14;
  const y = 12;
  const w = canvas.width - 28;
  const h = canvas.height - 24;
  const r = 24;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = isSelected ? '#1C1C2E' : 'rgba(255, 255, 255, 0.94)';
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
  ctx.restore();

  ctx.strokeStyle = isSelected
    ? '#ff4d00'
    : isLoggedInUser
    ? '#ff4d00'
    : 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = isSelected || isLoggedInUser ? 3.5 : 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = isSelected ? '#ffffff' : '#0f172a';
  ctx.font = `800 ${isSelected ? 24 : 22}px system-ui, -apple-system, sans-serif`;
  const shortName = name.length > 22 ? name.slice(0, 20) + '…' : name;
  ctx.fillText(shortName, canvas.width / 2, subtitle ? 46 : 58);

  if (subtitle) {
    ctx.fillStyle = isSelected ? '#fbbf24' : isLoggedInUser ? '#ff4d00' : '#64748b';
    ctx.font = '700 16px system-ui, -apple-system, sans-serif';
    ctx.fillText(subtitle, canvas.width / 2, 72);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(isSelected ? 4.8 : 4.0, isSelected ? 1.25 : 1.04, 1);
  return sprite;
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
  const orbitRef = useRef({ theta: 0.22, phi: 1.32, radius: 22 });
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
        const full = `${data.first_name || ''} ${data.last_name || ''}`.trim() || data.display_name || '';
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

  // Match the logged-in user (e.g., "Priscilla Miller") to their node in the tree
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

  // Automatically start the 3D view centered on the logged-in user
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

  // Clean Linear-in-3D Tiered Layout (easy to read & orbit)
  const { positions, genTiers } = useMemo(() => {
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

    gens.forEach((g) => {
      const group = byGen[g];
      const y = (midGen - g) * 6.2;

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

      const unitSpacing = 6.8;
      const totalW = Math.max(8, (units.length - 1) * unitSpacing);
      tiers.push({ gen: g, y, width: totalW + 8 });

      units.forEach((unit, idx) => {
        const cx = units.length === 1 ? 0 : -totalW / 2 + idx * unitSpacing;
        // Subtle 3D arc depth so it feels dimensional while staying linear & readable
        const normX = totalW > 0 ? cx / (totalW / 2) : 0;
        const cz = -Math.abs(normX) * 2.2;

        if (unit.length === 2) {
          coords[unit[0].id] = new THREE.Vector3(cx - 1.75, y, cz);
          coords[unit[1].id] = new THREE.Vector3(cx + 1.75, y, cz);
        } else {
          coords[unit[0].id] = new THREE.Vector3(cx, y, cz);
        }
      });
    });

    return { positions: coords, genTiers: tiers };
  }, [people, peopleMap]);

  useEffect(() => {
    if (selectedId && positions[selectedId]) {
      cameraTargetRef.current.copy(positions[selectedId]);
    } else {
      cameraTargetRef.current.set(0, 0, 0);
    }
  }, [selectedId, positions]);

  // Build & animate the Hub-Styled 3D Interactive Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xf5f5f7, 0.0085);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 240);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Soft floating architectural studio particles
    const partGeo = new THREE.BufferGeometry();
    const partCount = 260;
    const partPos = new Float32Array(partCount * 3);
    for (let i = 0; i < partCount * 3; i++) {
      partPos[i] = (Math.random() - 0.5) * 90;
    }
    partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
    const partMat = new THREE.PointsMaterial({
      color: 0x94a3b8,
      size: 0.14,
      transparent: true,
      opacity: 0.4,
    });
    scene.add(new THREE.Points(partGeo, partMat));

    // Subtle horizontal generation guide lines
    genTiers.forEach((tier) => {
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-tier.width / 2, tier.y, -2.5),
        new THREE.Vector3(tier.width / 2, tier.y, -2.5),
      ]);
      const lineMat = new THREE.LineBasicMaterial({
        color: 0xcbd5e1,
        transparent: true,
        opacity: 0.45,
      });
      scene.add(new THREE.Line(lineGeo, lineMat));
    });

    // Clickable objects (BOTH avatar orbs AND floating nameplates!)
    const clickableObjects: THREE.Object3D[] = [];
    const drawnSpousePairs = new Set<string>();

    people.forEach((p) => {
      const pos = positions[p.id];
      if (!pos) return;

      const photoUrl = customPhotos[p.id] || p.photoUrl;
      const isSelected = p.id === selectedId;
      const isMe = p.id === loggedInPersonId;
      const isAnc = ancestorIds.has(p.id);
      const isDesc = descendantIds.has(p.id);
      const isSpouse = spouseIds.has(p.id);

      let ringColor = '#cbd5e1';
      let bgColor = '#ffffff';
      let textColor = '#334155';

      if (isSelected) {
        ringColor = '#ff4d00';
        bgColor = '#1C1C2E';
        textColor = '#fbbf24';
      } else if (isMe) {
        ringColor = '#ff4d00';
        bgColor = '#fff7ed';
        textColor = '#ff4d00';
      } else if (isAnc) {
        ringColor = '#f59e0b';
        bgColor = '#fffbeb';
        textColor = '#b45309';
      } else if (isDesc) {
        ringColor = '#1C1C2E';
        bgColor = '#f1f5f9';
        textColor = '#1C1C2E';
      } else if (isSpouse) {
        ringColor = '#f43f5e';
        bgColor = '#fff1f2';
        textColor = '#e11d48';
      }

      // 1. Clickable 3D Avatar Orb
      const avatarSprite = createAvatarSprite(
        p.name,
        photoUrl,
        ringColor,
        bgColor,
        textColor,
        isSelected
      );
      avatarSprite.position.copy(pos);
      avatarSprite.userData = { personId: p.id };
      scene.add(avatarSprite);
      clickableObjects.push(avatarSprite);

      // 2. Clickable 3D Nameplate below orb
      const subtitle = isMe
        ? 'You'
        : p.birthYear
        ? `${p.birthYear}${p.deathYear ? ` – ${p.deathYear}` : ''}`
        : `Gen ${p.generation + 1}`;
      const labelSprite = createNameSprite(p.name, subtitle, isSelected, isMe);
      labelSprite.position.set(pos.x, pos.y - 1.65, pos.z);
      labelSprite.userData = { personId: p.id };
      scene.add(labelSprite);
      clickableObjects.push(labelSprite);

      // 3. Spouse Link
      p.spouseIds.forEach((sid) => {
        const pairKey = [p.id, sid].sort().join('-');
        if (drawnSpousePairs.has(pairKey) || !positions[sid]) return;
        drawnSpousePairs.add(pairKey);

        const isActive =
          p.id === selectedId ||
          sid === selectedId ||
          (ancestorIds.has(p.id) && ancestorIds.has(sid));

        const spGeo = new THREE.BufferGeometry().setFromPoints([pos, positions[sid]]);
        const spMat = new THREE.LineBasicMaterial({
          color: isActive ? 0xff4d00 : 0x94a3b8,
          transparent: true,
          opacity: isActive ? 0.95 : 0.45,
        });
        scene.add(new THREE.Line(spGeo, spMat));
      });

      // 4. Curved 3D Bloodline Arcs (Parent -> Child)
      p.parentIds.forEach((pid) => {
        const pPos = positions[pid];
        if (!pPos) return;

        const isAncArc =
          (p.id === selectedId && ancestorIds.has(pid)) ||
          (ancestorIds.has(p.id) && ancestorIds.has(pid));
        const isDescArc =
          (pid === selectedId && descendantIds.has(p.id)) ||
          (descendantIds.has(pid) && descendantIds.has(p.id));

        const midY = (pPos.y + pos.y) / 2;
        const curve = new THREE.CubicBezierCurve3(
          pPos,
          new THREE.Vector3(pPos.x, midY, pPos.z),
          new THREE.Vector3(pos.x, midY, pos.z),
          pos
        );
        const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(24));
        const arcMat = new THREE.LineBasicMaterial({
          color: isAncArc ? 0xff4d00 : isDescArc ? 0x1c1c2e : 0xcbd5e1,
          transparent: true,
          opacity: isAncArc || isDescArc ? 0.95 : 0.65,
        });
        scene.add(new THREE.Line(arcGeo, arcMat));
      });
    });

    // Smooth Orbit & Click Raycasting
    let isDragging = false;
    let moved = false;
    let prevX = 0;
    let prevY = 0;
    const currentLookAt = new THREE.Vector3().copy(cameraTargetRef.current);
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
      orbitRef.current.theta -= dx * 0.006;
      orbitRef.current.phi = Math.max(
        0.4,
        Math.min(Math.PI - 0.4, orbitRef.current.phi - dy * 0.006)
      );
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!moved) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(clickableObjects);
        if (hits.length > 0) {
          const hitId = hits[0].object.userData.personId;
          if (hitId) {
            setSelectedId(hitId);
          }
        }
      }
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitRef.current.radius = Math.max(
        9,
        Math.min(48, orbitRef.current.radius + e.deltaY * 0.022)
      );
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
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
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const { theta, phi, radius } = orbitRef.current;
      currentLookAt.lerp(cameraTargetRef.current, 0.075);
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
  }, [
    people,
    positions,
    genTiers,
    selectedId,
    loggedInPersonId,
    ancestorIds,
    descendantIds,
    spouseIds,
    customPhotos,
    isFullscreen,
  ]);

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
    <div className="animate-in fade-in duration-500 max-w-5xl mx-auto relative z-10 space-y-5">
      {/* HUB-MATCHING BENTO HEADER */}
      {!isFullscreen && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-8 bg-white/85 backdrop-blur-2xl border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[32px] p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -right-12 -top-12 w-48 h-48 bg-gradient-to-br from-amber-200/40 to-orange-300/20 rounded-full blur-2xl pointer-events-none" />
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 relative z-10">
              <span className="inline-flex items-center gap-1.5 bg-slate-900/5 border border-slate-900/10 text-slate-700 text-[10px] font-extrabold uppercase tracking-widest px-3.5 py-1.5 rounded-full">
                <GitBranch size={12} className="text-[#ff4d00]" /> 3D Family Tree
              </span>
              <a
                href={ancestryTreeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200/80 px-3 py-1 rounded-full transition-colors"
              >
                Open Ancestry <ExternalLink size={11} />
              </a>
            </div>
            <div className="relative z-10">
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 mb-1.5">
                Millerites Roots
              </h1>
              <p className="text-slate-500 text-xs sm:text-sm font-medium max-w-xl leading-relaxed">
                Drag to orbit in 3D, tap any relative's icon or name to view their records, stories, and how you're related.
              </p>
            </div>
          </div>

          <div className="md:col-span-4 bg-[#1C1C2E] text-white shadow-[0_12px_35px_rgba(28,28,46,0.18)] rounded-[32px] p-6 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-amber-400/15 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400 bg-amber-400/10 border border-amber-400/20 px-3 py-1 rounded-full">
                {isCustomTree ? 'Live Ancestry Tree' : 'Family Preview'}
              </span>
              <Users size={15} className="text-white/50" />
            </div>

            <div className="my-4">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black tracking-tight">{people.length}</span>
                <span className="text-xs text-white/60 font-medium">Relatives</span>
              </div>
              <p className="text-[11px] text-white/55 font-medium mt-1">
                {loggedInPersonId
                  ? `Centered on ${peopleMap[loggedInPersonId]?.name}`
                  : `Spanning ${genTiers.length} generations`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              className="w-full py-2.5 px-4 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-md shadow-orange-500/20"
            >
              <Maximize2 size={13} /> Open Fullscreen 3D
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

      {/* 3D INTERACTIVE VIEWPORT (HUB LIGHT-GLASS STYLE) */}
      <div
        className={
          isFullscreen
            ? 'fixed inset-0 z-50 flex flex-col bg-[#F5F5F7]'
            : 'relative rounded-[32px] overflow-hidden border border-white bg-gradient-to-b from-[#FFFFFF] via-[#F5F5F7] to-[#ECEEF2] shadow-[0_8px_30px_rgb(0,0,0,0.06)]'
        }
      >
        <div
          ref={mountRef}
          className={
            isFullscreen
              ? 'w-full h-full touch-none cursor-grab active:cursor-grabbing'
              : 'w-full h-[490px] sm:h-[570px] touch-none cursor-grab active:cursor-grabbing'
          }
        />

        {/* TOP HUD BAR */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none z-20">
          <div className="relative w-52 sm:w-72 pointer-events-auto">
            <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Fly to a relative..."
              className="w-full bg-white/90 backdrop-blur-xl border border-slate-200/90 rounded-full pl-9 pr-3 py-2 text-xs font-medium text-slate-800 placeholder:text-slate-400 shadow-sm focus:outline-none focus:border-slate-400"
            />
            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-40">
                {searchResults.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(p.id);
                      setSearchQuery('');
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-xs hover:bg-slate-50 flex items-center justify-between text-slate-800"
                  >
                    <span className="font-bold">{p.name}</span>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {p.birthYear || `Gen ${p.generation + 1}`}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            {loggedInPersonId && (
              <button
                type="button"
                onClick={() => setSelectedId(loggedInPersonId)}
                title="Jump back to me"
                className="inline-flex items-center gap-1 px-3 h-9 rounded-full bg-white/90 hover:bg-white backdrop-blur-xl border border-slate-200/90 text-slate-800 text-[11px] font-bold shadow-sm transition"
              >
                <UserCheck size={13} className="text-[#ff4d00]" />
                <span className="hidden sm:inline">Me</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSelectedId(null);
                orbitRef.current = { theta: 0.22, phi: 1.32, radius: 24 };
              }}
              title="Reset view"
              className="w-9 h-9 rounded-full bg-white/90 hover:bg-white backdrop-blur-xl border border-slate-200/90 text-slate-700 flex items-center justify-center shadow-sm transition"
            >
              <RotateCcw size={14} />
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-[#1C1C2E] hover:bg-slate-800 text-white text-[11px] font-bold shadow-md transition"
            >
              {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
            </button>
          </div>
        </div>

        {/* BOTTOM-LEFT LEGEND PILL */}
        <div className="hidden sm:flex absolute bottom-4 left-4 items-center gap-3 px-3.5 py-2 rounded-full bg-white/90 backdrop-blur-xl border border-slate-200/80 text-[10px] font-bold text-slate-600 shadow-sm pointer-events-none z-20">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#ff4d00]" /> Ancestors</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500" /> Spouse</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#1C1C2E]" /> Descendants</span>
        </div>

        {/* SELECTED RELATIVE INFO CARD (Hub Apple-Glass Style with Records & Relationship) */}
        {selectedPerson && (
          <div
            className={`absolute bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:bottom-4 sm:w-[400px] z-30 ${
              isFullscreen ? 'max-h-[72vh] sm:max-h-[82vh]' : 'max-h-[75%]'
            } rounded-[28px] bg-white/95 backdrop-blur-2xl border border-slate-200/90 text-slate-900 shadow-2xl flex flex-col overflow-hidden`}
          >
            {/* Card Header */}
            <div className="p-4 pb-3 border-b border-slate-200/80 flex items-start justify-between gap-3 shrink-0">
              <div className="flex items-start gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  disabled={isUploadingPhoto}
                  title="Upload or change portrait"
                  className="relative w-14 h-14 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 group flex items-center justify-center shadow-sm"
                >
                  {selectedPhotoUrl ? (
                    <img
                      src={selectedPhotoUrl}
                      alt={selectedPerson.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-lg font-black text-slate-500">
                      {selectedPerson.name?.[0] || 'M'}
                    </span>
                  )}
                  <div className="absolute inset-0 bg-slate-900/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    {isUploadingPhoto ? (
                      <Loader2 size={16} className="animate-spin text-white" />
                    ) : (
                      <Camera size={16} className="text-white" />
                    )}
                  </div>
                </button>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base sm:text-lg font-black text-slate-900 truncate">
                      {selectedPerson.name}
                    </h2>
                  </div>

                  {/* Relationship Badge to Logged-In User */}
                  {relationshipToViewer && (
                    <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full bg-[#ff4d00]/10 border border-[#ff4d00]/25 text-[#ff4d00] text-[10px] font-extrabold">
                      {relationshipToViewer}
                    </span>
                  )}

                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 font-medium mt-1">
                    {(selectedPerson.birthYear || selectedPerson.deathYear) && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={11} className="text-[#ff4d00]" />
                        {selectedPerson.birthYear || '?'}
                        {selectedPerson.deathYear ? ` – ${selectedPerson.deathYear}` : ''}
                      </span>
                    )}
                    {selectedPerson.birthPlace && (
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin size={11} className="text-slate-400" />
                        {selectedPerson.birthPlace}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    disabled={isUploadingPhoto}
                    className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 hover:text-[#ff4d00] transition"
                  >
                    <Camera size={11} />
                    {isUploadingPhoto
                      ? 'Uploading photo...'
                      : selectedPhotoUrl
                      ? 'Change Photo'
                      : 'Add Photo'}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center shrink-0"
              >
                <X size={14} />
              </button>
            </div>

            {/* Info Card Sub-Tabs: Overview | Records & Data | Stories */}
            <div className="px-4 pt-2.5 pb-2 border-b border-slate-100 flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setInfoTab('overview')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                  infoTab === 'overview'
                    ? 'bg-[#1C1C2E] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => setInfoTab('records')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                  infoTab === 'records'
                    ? 'bg-[#1C1C2E] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Records ({recordCount})
              </button>
              <button
                type="button"
                onClick={() => setInfoTab('stories')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                  infoTab === 'stories'
                    ? 'bg-[#1C1C2E] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Stories ({narrativeStories.length})
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 custom-scrollbar">
              {infoTab === 'overview' && (
                <>
                  <div className="space-y-1.5">
                    {selectedPerson.bio && (
                      <p className="text-xs text-slate-700 leading-relaxed">{selectedPerson.bio}</p>
                    )}
                    <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200/80 rounded-xl px-3 py-2 font-medium">
                      ✨ {getEraFact(selectedPerson.birthYear)}
                    </p>
                  </div>

                  {activeFacts.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <Star size={10} className="text-[#ff4d00]" /> Known Facts
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {activeFacts.map((fact, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200/70 text-[11px] font-semibold text-slate-700"
                          >
                            {fact}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quick-Jump Family Connections */}
                  <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      Immediate Family
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedPerson.parentIds.map((pid) =>
                        peopleMap[pid] ? (
                          <button
                            key={pid}
                            type="button"
                            onClick={() => setSelectedId(pid)}
                            className="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-900 text-[10px] font-bold hover:bg-amber-500/20 transition"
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
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-500/10 border border-rose-500/25 text-rose-700 text-[10px] font-bold hover:bg-rose-500/20 transition"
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
                            className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-bold hover:bg-slate-200 transition"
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
                  {/* Vital Data Summary */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
                      <p className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                        Birth
                      </p>
                      <p className="text-xs font-bold text-slate-900 mt-0.5">
                        {selectedPerson.birthYear || 'Unknown'}
                      </p>
                      {selectedPerson.birthPlace && (
                        <p className="text-[10px] text-slate-500 truncate">
                          {selectedPerson.birthPlace}
                        </p>
                      )}
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
                      <p className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                        Generation
                      </p>
                      <p className="text-xs font-bold text-slate-900 mt-0.5">
                        Generation {selectedPerson.generation + 1}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {selectedPerson.deathYear ? `Passed ${selectedPerson.deathYear}` : 'Living / Unlisted'}
                      </p>
                    </div>
                  </div>

                  {/* Life Events & Residences */}
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Clock size={10} className="text-[#ff4d00]" /> Life Events & Residences
                    </p>
                    {selectedPerson.events && selectedPerson.events.length > 0 ? (
                      <div className="space-y-1.5">
                        {selectedPerson.events.map((ev, idx) => (
                          <div
                            key={idx}
                            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-xs flex items-start justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <span className="font-bold text-slate-900">{ev.type}</span>
                              {ev.detail && <span className="text-slate-600"> — {ev.detail}</span>}
                              {ev.place && (
                                <p className="text-[11px] text-slate-500 truncate mt-0.5">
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
                      <p className="text-[11px] text-slate-400 italic">No life events listed in file.</p>
                    )}
                  </div>

                  {/* Archive Notes */}
                  {selectedPerson.notes && selectedPerson.notes.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <FileText size={10} className="text-[#ff4d00]" /> Archive Notes
                      </p>
                      {selectedPerson.notes.map((note, idx) => (
                        <p
                          key={idx}
                          className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50 border border-slate-200/70 rounded-xl p-2.5"
                        >
                          {note}
                        </p>
                      ))}
                    </div>
                  )}

                  {/* Historical Record Sources */}
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      Historical Sources ({selectedPerson.sources?.length || 0})
                    </p>
                    {selectedPerson.sources && selectedPerson.sources.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {selectedPerson.sources.map((src, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200/70 text-[10px] font-medium text-slate-700"
                          >
                            {src}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-400 italic">No record citations attached yet.</p>
                    )}
                  </div>
                </div>
              )}

              {infoTab === 'stories' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <BookOpen size={10} className="text-[#ff4d00]" /> Stories & Quotes
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsAddingStory((v) => !v)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-bold transition"
                    >
                      <Plus size={10} /> {isAddingStory ? 'Cancel' : 'Add Fact / Story'}
                    </button>
                  </div>

                  {isAddingStory && (
                    <form
                      onSubmit={handleAddStory}
                      className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2"
                    >
                      <div className="flex gap-1.5">
                        {(['story', 'fact', 'quote'] as const).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setStoryType(t)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition ${
                              storyType === t
                                ? 'bg-[#1C1C2E] text-white'
                                : 'bg-white border border-slate-200 text-slate-600'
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
                        className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 resize-none"
                      />
                      <button
                        type="submit"
                        disabled={!storyText.trim()}
                        className="w-full py-2 rounded-xl bg-[#1C1C2E] hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-40"
                      >
                        <Send size={12} /> Save to Tree
                      </button>
                    </form>
                  )}

                  {narrativeStories.length === 0 ? (
                    <p className="text-[11px] text-slate-400 italic">
                      No stories added yet. Tap "Add Fact / Story" to preserve a memory!
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {narrativeStories.map((st) => (
                        <div
                          key={st.id}
                          className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1"
                        >
                          <p
                            className={`text-xs leading-relaxed ${
                              st.type === 'quote' ? 'italic text-slate-900 font-medium' : 'text-slate-700'
                            }`}
                          >
                            {st.text}
                          </p>
                          <p className="text-[10px] text-slate-400 font-semibold">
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
              <Sparkles size={14} className="text-[#ff4d00]" /> Tap Any Name to Open Info Card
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
