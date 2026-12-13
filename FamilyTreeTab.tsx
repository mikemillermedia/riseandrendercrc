import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  Search,
  X,
  ExternalLink,
  Heart,
  BookOpen,
  Plus,
  Send,
  Camera,
  Loader2,
  Clock,
  FileText,
  Home,
  Sun,
  Moon,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  GitBranch,
  Image as ImageIcon,
  UserPlus,
  Orbit,
  RotateCcw,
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
  id?: string;
  type: string;
  date?: string;
  place?: string;
  detail?: string;
  source?: string;
}

export interface GalleryPhoto {
  id: string;
  url: string;
  caption?: string;
  year?: string;
  uploadedBy?: string;
}

export interface CustomMemberRow {
  id: string;
  name: string;
  birth_year?: string;
  death_year?: string;
  birth_place?: string;
  bio?: string;
  relation_type: 'spouse' | 'sibling' | 'child' | 'parent';
  related_to_id: string;
}

export interface TreePerson {
  id: string;
  name: string;
  birthYear?: string;
  birthDate?: string;
  deathYear?: string;
  deathDate?: string;
  birthPlace?: string;
  generation: number; // 0 = oldest, higher = younger
  parentIds: string[];
  spouseIds: string[];
  childIds: string[];
  extraSiblingIds?: string[];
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
    facts: ['Community Leader', 'Creative'],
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

const CUSTOM_RECORD_TYPES = [
  'Residence',
  'Occupation',
  'Education',
  'Marriage',
  'Military Service',
  'Milestone',
  'Document / Certificate',
];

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
          person.birthDate = value.trim();
          const yr = value.match(/\d{4}/);
          person.birthYear = yr ? yr[0] : value;
        } else if (currentSubTag === 'BIRT' && tag === 'PLAC') {
          person.birthPlace = value;
        } else if (currentSubTag === 'DEAT' && tag === 'DATE') {
          person.deathDate = value.trim();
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

  return list;
}

function getRelationshipLabel(
  fromId: string | null,
  toId: string,
  map: Record<string, TreePerson>
): string | null {
  if (!fromId || !map[fromId] || !map[toId]) return null;
  if (fromId === toId) return 'You';
  if (map[fromId].spouseIds.includes(toId)) return 'Your Spouse';
  if (map[fromId].extraSiblingIds?.includes(toId)) return 'Your Sibling';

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

function getInitials(name: string): string {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'M'
  );
}

function parseFlexibleDate(raw?: string): Date | null {
  if (!raw) return null;
  const cleaned = raw.replace(/^(ABT|EST|CAL|BEF|AFT)\s+/i, '').trim();
  if (/^\d{4}$/.test(cleaned)) return null;
  const d = new Date(cleaned);
  return isNaN(d.getTime()) ? null : d;
}

function formatBirthday(person: TreePerson): string | null {
  const full = parseFlexibleDate(person.birthDate);
  if (full) {
    return full.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
  return person.birthDate || person.birthYear || null;
}

function getAgeLabel(person: TreePerson): string | null {
  const birthFull = parseFlexibleDate(person.birthDate);
  const birthYr = parseInt(person.birthYear || person.birthDate?.match(/\d{4}/)?.[0] || '', 10);
  if (isNaN(birthYr)) return null;

  const isDeceased = Boolean(person.deathYear || person.deathDate);
  const endFull = isDeceased ? parseFlexibleDate(person.deathDate) : new Date();
  const endYr = isDeceased
    ? parseInt(person.deathYear || person.deathDate?.match(/\d{4}/)?.[0] || '', 10)
    : new Date().getFullYear();

  if (isNaN(endYr)) return null;

  let age = endYr - birthYr;
  if (birthFull && endFull) {
    const m = endFull.getMonth() - birthFull.getMonth();
    if (m < 0 || (m === 0 && endFull.getDate() < birthFull.getDate())) {
      age--;
    }
  }

  if (age < 0 || age > 130) return null;
  if (isDeceased) return `Lived to ${age}`;
  return birthFull ? `Age ${age}` : `~Age ${age}`;
}

const DEFAULT_ORBIT = { panX: 0, panY: 0, rotX: 20, rotY: 0, zoom: 0.92 };

export default function FamilyTreeTab({
  supabase,
  userId,
  ancestryTreeUrl = 'https://www.ancestry.com/',
}: FamilyTreeTabProps) {
  const [basePeople, setBasePeople] = useState<TreePerson[]>(SAMPLE_MILLER_TREE);
  const [customMembers, setCustomMembers] = useState<CustomMemberRow[]>([]);
  const [viewMode, setViewMode] = useState<'tree' | 'cards' | 'orbit'>('tree');
  const [isDarkGlass, setIsDarkGlass] = useState<boolean>(true);
  const [loggedInUserName, setLoggedInUserName] = useState<string>('');
  const [focusId, setFocusId] = useState<string>('I7');
  const [infoTab, setInfoTab] = useState<'overview' | 'photos' | 'records' | 'stories'>('overview');
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [swipeFeedback, setSwipeFeedback] = useState<string | null>(null);

  // Orbit 3D Camera State (Pan, Tilt, Pinch-Zoom)
  const [orbitCam, setOrbitCam] = useState(DEFAULT_ORBIT);
  const [isOrbitDragging, setIsOrbitDragging] = useState(false);
  const orbitGestureRef = useRef<{
    mode: 'none' | 'drag' | 'pinch';
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
    startRotX: number;
    startRotY: number;
    startDist: number;
    startZoom: number;
    moved: boolean;
  }>({
    mode: 'none',
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    startRotX: 20,
    startRotY: 0,
    startDist: 0,
    startZoom: 0.92,
    moved: false,
  });

  // Add Relative Modal State (Spouse, Sibling, Child, Parent)
  const [addMemberType, setAddMemberType] = useState<'spouse' | 'sibling' | 'child' | 'parent' | null>(null);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberBirthYear, setNewMemberBirthYear] = useState('');
  const [newMemberBirthPlace, setNewMemberBirthPlace] = useState('');
  const [newMemberBio, setNewMemberBio] = useState('');
  const [isSavingMember, setIsSavingMember] = useState(false);

  // Story / Fact Composer State
  const [isAddingStory, setIsAddingStory] = useState(false);
  const [storyType, setStoryType] = useState<'story' | 'fact' | 'quote'>('story');
  const [storyText, setStoryText] = useState('');
  const [customStories, setCustomStories] = useState<Record<string, FamilyStory[]>>({});

  // Custom Records Composer State
  const [isAddingRecord, setIsAddingRecord] = useState(false);
  const [recordType, setRecordType] = useState<string>('Residence');
  const [recordDate, setRecordDate] = useState('');
  const [recordPlace, setRecordPlace] = useState('');
  const [recordDetail, setRecordDetail] = useState('');
  const [recordSource, setRecordSource] = useState('');
  const [customRecords, setCustomRecords] = useState<Record<string, LifeEvent[]>>({});

  // Portrait & Photo Collection State
  const [customPhotos, setCustomPhotos] = useState<Record<string, string>>({});
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [galleryByPerson, setGalleryByPerson] = useState<Record<string, GalleryPhoto[]>>({});
  const [isAddingGalleryPhoto, setIsAddingGalleryPhoto] = useState(false);
  const [galleryCaption, setGalleryCaption] = useState('');
  const [galleryYear, setGalleryYear] = useState('');
  const [galleryFile, setGalleryFile] = useState<File | null>(null);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const hasCenteredOnUserRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const cardScrollRef = useRef<HTMLDivElement | null>(null);

  // Prevent mobile browser pull-to-refresh while inside Roots
  useEffect(() => {
    const prevBodyOverscroll = document.body.style.overscrollBehaviorY;
    const prevHtmlOverscroll = document.documentElement.style.overscrollBehaviorY;
    document.body.style.overscrollBehaviorY = 'none';
    document.documentElement.style.overscrollBehaviorY = 'none';
    return () => {
      document.body.style.overscrollBehaviorY = prevBodyOverscroll;
      document.documentElement.style.overscrollBehaviorY = prevHtmlOverscroll;
    };
  }, []);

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

  // 2. Auto-load family-tree.ged from Supabase Storage backend (re-runs on sign-in)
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
          setBasePeople(parsed);
        }
      } catch (err) {
        console.error('Failed to load family tree from backend:', err);
      }
    };

    loadTreeFromBackend();
  }, [supabase, userId]);

  // 3. Load saved members, stories, portraits, records, and photo collections from Supabase (re-runs on sign-in)
  useEffect(() => {
    if (!supabase) return;

    supabase
      .from('family_tree_members')
      .select('*')
      .order('created_at', { ascending: true })
      .then(({ data, error }: any) => {
        if (error) console.error('Load members error:', error.message);
        if (!error && data) setCustomMembers(data);
      });

    supabase
      .from('family_tree_stories')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }: any) => {
        if (error) console.error('Load stories error:', error.message);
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
        if (error) console.error('Load portraits error:', error.message);
        if (error || !data) return;
        const map: Record<string, string> = {};
        data.forEach((row: any) => {
          if (row.person_id && row.photo_url) map[row.person_id] = row.photo_url;
        });
        setCustomPhotos(map);
      });

    supabase
      .from('family_tree_records')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }: any) => {
        if (error) console.error('Load records error:', error.message);
        if (error || !data) return;
        const grouped: Record<string, LifeEvent[]> = {};
        data.forEach((row: any) => {
          if (!grouped[row.person_id]) grouped[row.person_id] = [];
          grouped[row.person_id].push({
            id: row.id,
            type: row.record_type || 'Life Event',
            date: row.event_date || undefined,
            place: row.place || undefined,
            detail: row.detail || undefined,
            source: row.source_title || undefined,
          });
        });
        setCustomRecords(grouped);
      });

    supabase
      .from('family_tree_gallery')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }: any) => {
        if (error) console.error('Load gallery error:', error.message);
        if (error || !data) return;
        const grouped: Record<string, GalleryPhoto[]> = {};
        data.forEach((row: any) => {
          if (!grouped[row.person_id]) grouped[row.person_id] = [];
          grouped[row.person_id].push({
            id: row.id,
            url: row.photo_url,
            caption: row.caption || undefined,
            year: row.year || undefined,
            uploadedBy: row.uploaded_by_name || undefined,
          });
        });
        setGalleryByPerson(grouped);
      });
  }, [supabase, userId]);

  // Merge GEDCOM basePeople + customMembers added in-app
  const people = useMemo(() => {
    const map: Record<string, TreePerson> = {};
    basePeople.forEach((p) => {
      map[p.id] = {
        ...p,
        parentIds: [...p.parentIds],
        spouseIds: [...p.spouseIds],
        childIds: [...p.childIds],
        extraSiblingIds: [...(p.extraSiblingIds || [])],
      };
    });

    customMembers.forEach((cm) => {
      const target = map[cm.related_to_id];
      const extractedBirthYear = cm.birth_year?.match(/\d{4}/)?.[0] || cm.birth_year || undefined;
      const extractedDeathYear = cm.death_year?.match(/\d{4}/)?.[0] || cm.death_year || undefined;

      const newPerson: TreePerson = {
        id: cm.id,
        name: cm.name,
        birthYear: extractedBirthYear,
        birthDate: cm.birth_year || undefined,
        deathYear: extractedDeathYear,
        deathDate: cm.death_year || undefined,
        birthPlace: cm.birth_place || undefined,
        bio: cm.bio || undefined,
        generation: target ? target.generation : 0,
        parentIds: [],
        spouseIds: [],
        childIds: [],
        extraSiblingIds: [],
        facts: [],
        stories: [],
        notes: [],
        events: [],
        sources: [],
        hasPhoto: false,
      };
      map[cm.id] = newPerson;

      if (!target) return;

      if (cm.relation_type === 'spouse') {
        newPerson.generation = target.generation;
        if (!target.spouseIds.includes(cm.id)) target.spouseIds.push(cm.id);
        if (!newPerson.spouseIds.includes(target.id)) newPerson.spouseIds.push(target.id);
      } else if (cm.relation_type === 'sibling') {
        newPerson.generation = target.generation;
        if (target.parentIds.length > 0) {
          target.parentIds.forEach((pid) => {
            if (map[pid]) {
              if (!newPerson.parentIds.includes(pid)) newPerson.parentIds.push(pid);
              if (!map[pid].childIds.includes(cm.id)) map[pid].childIds.push(cm.id);
            }
          });
        } else {
          if (!target.extraSiblingIds!.includes(cm.id)) target.extraSiblingIds!.push(cm.id);
          if (!newPerson.extraSiblingIds!.includes(target.id)) newPerson.extraSiblingIds!.push(target.id);
        }
      } else if (cm.relation_type === 'child') {
        newPerson.generation = target.generation + 1;
        if (!newPerson.parentIds.includes(target.id)) newPerson.parentIds.push(target.id);
        if (!target.childIds.includes(cm.id)) target.childIds.push(cm.id);
        const spouseId = target.spouseIds[0];
        if (spouseId && map[spouseId]) {
          if (!newPerson.parentIds.includes(spouseId)) newPerson.parentIds.push(spouseId);
          if (!map[spouseId].childIds.includes(cm.id)) map[spouseId].childIds.push(cm.id);
        }
      } else if (cm.relation_type === 'parent') {
        newPerson.generation = Math.max(0, target.generation - 1);
        if (!target.parentIds.includes(cm.id)) target.parentIds.push(cm.id);
        if (!newPerson.childIds.includes(target.id)) newPerson.childIds.push(target.id);
      }
    });

    return Object.values(map);
  }, [basePeople, customMembers]);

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

  // Auto-center on the logged-in user on load
  useEffect(() => {
    if (hasCenteredOnUserRef.current || people.length === 0) return;
    if (loggedInPersonId) {
      setFocusId(loggedInPersonId);
      hasCenteredOnUserRef.current = true;
    } else if (!peopleMap[focusId]) {
      setFocusId(people[0].id);
    }
  }, [loggedInPersonId, people, peopleMap, focusId]);

  const focusPerson = peopleMap[focusId] || people[0] || null;
  const focusPhotoUrl = focusPerson
    ? customPhotos[focusPerson.id] || focusPerson.photoUrl || null
    : null;

  const relationshipToViewer = useMemo(() => {
    if (!focusPerson || !loggedInPersonId) return null;
    return getRelationshipLabel(loggedInPersonId, focusPerson.id, peopleMap);
  }, [focusPerson, loggedInPersonId, peopleMap]);

  // Family connections for the focused person
  const { parents, grandparents, siblings, spouses, children, nextEarlierTarget } = useMemo(() => {
    if (!focusPerson) {
      return {
        parents: [],
        grandparents: [],
        siblings: [],
        spouses: [],
        children: [],
        nextEarlierTarget: null as TreePerson | null,
      };
    }
    const par = focusPerson.parentIds.map((id) => peopleMap[id]).filter(Boolean);
    const gpMap = new Map<string, TreePerson>();
    par.forEach((p) => {
      p.parentIds.forEach((gpid) => {
        if (peopleMap[gpid]) gpMap.set(gpid, peopleMap[gpid]);
      });
    });
    const gp = Array.from(gpMap.values()).slice(0, 4);

    const earlierTarget =
      gp.find((g) => g.parentIds.length > 0) ||
      par.find((p) => p.parentIds.length > 0) ||
      par[0] ||
      null;

    const sibSet = new Map<string, TreePerson>();
    par.forEach((p) => {
      p.childIds.forEach((cid) => {
        if (cid !== focusPerson.id && peopleMap[cid]) {
          sibSet.set(cid, peopleMap[cid]);
        }
      });
    });
    (focusPerson.extraSiblingIds || []).forEach((sid) => {
      if (sid !== focusPerson.id && peopleMap[sid]) {
        sibSet.set(sid, peopleMap[sid]);
      }
    });

    const sp = focusPerson.spouseIds.map((id) => peopleMap[id]).filter(Boolean);
    const ch = focusPerson.childIds.map((id) => peopleMap[id]).filter(Boolean);

    return {
      parents: par,
      grandparents: gp,
      siblings: Array.from(sibSet.values()),
      spouses: sp,
      children: ch,
      nextEarlierTarget: earlierTarget,
    };
  }, [focusPerson, peopleMap]);

  // Ordered sibling row for Orbit mode (focused person centered among siblings)
  const orbitSiblingRow = useMemo(() => {
    if (!focusPerson) return [];
    const half = Math.ceil(siblings.length / 2);
    return [...siblings.slice(0, half), focusPerson, ...siblings.slice(half)];
  }, [focusPerson, siblings]);

  const navigateToPerson = (id: string, feedback?: string) => {
    setFocusId(id);
    setInfoTab('overview');
    if (feedback) {
      setSwipeFeedback(feedback);
      setTimeout(() => setSwipeFeedback(null), 950);
    }
  };

  const handleGoHome = () => {
    const homeId = loggedInPersonId || people[0]?.id;
    if (homeId) setFocusId(homeId);
    setViewMode('tree');
    setInfoTab('overview');
    setShowSearch(false);
    setOrbitCam(DEFAULT_ORBIT);
  };

  // ---------------- ORBIT 3D GESTURE HANDLERS ----------------
  const handleOrbitTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsOrbitDragging(true);
      orbitGestureRef.current = {
        mode: 'drag',
        startX: e.touches[0].clientX,
        startY: e.touches[0].clientY,
        startPanX: orbitCam.panX,
        startPanY: orbitCam.panY,
        startRotX: orbitCam.rotX,
        startRotY: orbitCam.rotY,
        startDist: 0,
        startZoom: orbitCam.zoom,
        moved: false,
      };
    } else if (e.touches.length === 2) {
      setIsOrbitDragging(true);
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      orbitGestureRef.current = {
        mode: 'pinch',
        startX: (e.touches[0].clientX + e.touches[1].clientX) / 2,
        startY: (e.touches[0].clientY + e.touches[1].clientY) / 2,
        startPanX: orbitCam.panX,
        startPanY: orbitCam.panY,
        startRotX: orbitCam.rotX,
        startRotY: orbitCam.rotY,
        startDist: dist || 1,
        startZoom: orbitCam.zoom,
        moved: true,
      };
    }
  };

  const handleOrbitTouchMove = (e: React.TouchEvent) => {
    const g = orbitGestureRef.current;
    if (g.mode === 'drag' && e.touches.length === 1) {
      const dx = e.touches[0].clientX - g.startX;
      const dy = e.touches[0].clientY - g.startY;
      if (Math.hypot(dx, dy) > 6) g.moved = true;

      setOrbitCam({
        panX: Math.max(-280, Math.min(280, g.startPanX + dx * 0.85)),
        panY: Math.max(-240, Math.min(240, g.startPanY + dy * 0.85)),
        rotY: Math.max(-26, Math.min(26, g.startRotY + dx * 0.06)),
        rotX: Math.max(4, Math.min(44, g.startRotX - dy * 0.06)),
        zoom: g.startZoom,
      });
    } else if (g.mode === 'pinch' && e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const nextZoom = Math.max(0.45, Math.min(1.65, g.startZoom * (dist / g.startDist)));
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;

      setOrbitCam((prev) => ({
        ...prev,
        panX: Math.max(-280, Math.min(280, g.startPanX + (midX - g.startX) * 0.8)),
        panY: Math.max(-240, Math.min(240, g.startPanY + (midY - g.startY) * 0.8)),
        zoom: nextZoom,
      }));
    }
  };

  const handleOrbitTouchEnd = () => {
    setIsOrbitDragging(false);
    orbitGestureRef.current.mode = 'none';
  };

  const handleOrbitMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsOrbitDragging(true);
    orbitGestureRef.current = {
      mode: 'drag',
      startX: e.clientX,
      startY: e.clientY,
      startPanX: orbitCam.panX,
      startPanY: orbitCam.panY,
      startRotX: orbitCam.rotX,
      startRotY: orbitCam.rotY,
      startDist: 0,
      startZoom: orbitCam.zoom,
      moved: false,
    };
  };

  const handleOrbitMouseMove = (e: React.MouseEvent) => {
    const g = orbitGestureRef.current;
    if (g.mode !== 'drag') return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    if (Math.hypot(dx, dy) > 6) g.moved = true;

    setOrbitCam({
      panX: Math.max(-280, Math.min(280, g.startPanX + dx * 0.85)),
      panY: Math.max(-240, Math.min(240, g.startPanY + dy * 0.85)),
      rotY: Math.max(-26, Math.min(26, g.startRotY + dx * 0.06)),
      rotX: Math.max(4, Math.min(44, g.startRotX - dy * 0.06)),
      zoom: g.startZoom,
    });
  };

  const handleOrbitWheel = (e: React.WheelEvent) => {
    const delta = -e.deltaY * 0.0012;
    setOrbitCam((prev) => ({
      ...prev,
      zoom: Math.max(0.45, Math.min(1.65, prev.zoom + delta)),
    }));
  };

  const handleOrbitNodeClick = (person: TreePerson) => {
    if (orbitGestureRef.current.moved) return;
    if (person.id === focusPerson?.id) {
      setViewMode('cards');
    } else {
      setFocusId(person.id);
      setOrbitCam(DEFAULT_ORBIT);
    }
  };

  // ---------------- STACKED CARD SWIPE GESTURES ----------------
  const handleCardTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: Date.now(),
    };
  };

  const handleCardTouchEnd = (e: React.TouchEvent, allowVertical = false) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    const elapsed = Date.now() - touchStartRef.current.time;
    touchStartRef.current = null;

    if (elapsed > 650) return;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (absX > 65 && absX > absY * 1.4) {
      if (dx < 0 && siblings.length > 0) {
        navigateToPerson(siblings[0].id, `← ${siblings[0].name}`);
      } else if (dx > 0 && spouses.length > 0) {
        navigateToPerson(spouses[0].id, `→ ${spouses[0].name}`);
      } else if (dx > 0 && siblings.length > 0) {
        navigateToPerson(siblings[siblings.length - 1].id, `→ ${siblings[siblings.length - 1].name}`);
      }
      return;
    }

    if (allowVertical && absY > 75 && absY > absX * 1.5) {
      if (dy < 0 && parents.length > 0) {
        navigateToPerson(parents[0].id, `↑ ${parents[0].name}`);
      } else if (dy > 0 && children.length > 0) {
        navigateToPerson(children[0].id, `↓ ${children[0].name}`);
      }
    }
  };

  // Add a new Spouse, Sibling, Child, or Parent onto the tree
  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!focusPerson || !addMemberType || !newMemberName.trim()) return;

    const newRow: CustomMemberRow = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: newMemberName.trim(),
      birth_year: newMemberBirthYear.trim() || undefined,
      birth_place: newMemberBirthPlace.trim() || undefined,
      bio: newMemberBio.trim() || undefined,
      relation_type: addMemberType,
      related_to_id: focusPerson.id,
    };

    setIsSavingMember(true);
    setCustomMembers((prev) => [...prev, newRow]);

    if (supabase) {
      const { error } = await supabase.from('family_tree_members').insert([
        {
          ...newRow,
          added_by: userId || null,
        },
      ]);
      if (error) {
        console.error('Failed to save family member:', error.message);
        alert('Could not save family member to cloud: ' + error.message);
      }
    }

    setIsSavingMember(false);
    setNewMemberName('');
    setNewMemberBirthYear('');
    setNewMemberBirthPlace('');
    setNewMemberBio('');
    setAddMemberType(null);
    setSwipeFeedback(`Added ${newRow.name}`);
    setTimeout(() => setSwipeFeedback(null), 1200);
  };

  // Upload primary profile portrait
  const handlePortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !focusPerson) return;

    const personId = focusPerson.id;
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
        const { error: dbError } = await supabase.from('family_tree_photos').upsert(
          [{ person_id: personId, photo_url: publicUrl, uploaded_by: userId || null }],
          { onConflict: 'person_id' }
        );
        if (dbError) throw dbError;
      }
    } catch (err: any) {
      console.error('Portrait upload error:', err);
      alert('Photo shown locally, but could not save to cloud: ' + (err?.message || 'Upload error'));
    } finally {
      setIsUploadingPhoto(false);
      e.target.value = '';
    }
  };

  // Upload photo into person's multi-photo collection
  const handleAddGalleryPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!focusPerson || !galleryFile) return;

    const personId = focusPerson.id;
    const localUrl = URL.createObjectURL(galleryFile);
    const tempId = `local-gal-${Date.now()}`;

    const optimistic: GalleryPhoto = {
      id: tempId,
      url: localUrl,
      caption: galleryCaption.trim() || undefined,
      year: galleryYear.trim() || undefined,
      uploadedBy: loggedInUserName || 'Family',
    };

    setGalleryByPerson((prev) => ({
      ...prev,
      [personId]: [optimistic, ...(prev[personId] || [])],
    }));

    setIsUploadingGallery(true);
    try {
      if (supabase) {
        const ext = galleryFile.name.split('.').pop()?.toLowerCase() || 'jpg';
        const safeId = personId.replace(/[^a-zA-Z0-9_-]/g, '');
        const filePath = `tree-gallery/${safeId}-${Date.now()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, galleryFile, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(filePath);
        const publicUrl = urlData?.publicUrl;

        if (publicUrl) {
          const { data: inserted, error: dbError } = await supabase
            .from('family_tree_gallery')
            .insert([
              {
                person_id: personId,
                photo_url: publicUrl,
                caption: optimistic.caption || null,
                year: optimistic.year || null,
                uploaded_by: userId || null,
                uploaded_by_name: optimistic.uploadedBy,
              },
            ])
            .select()
            .single();

          if (dbError) throw dbError;

          setGalleryByPerson((prev) => ({
            ...prev,
            [personId]: (prev[personId] || []).map((item) =>
              item.id === tempId
                ? { ...item, id: inserted?.id || tempId, url: publicUrl }
                : item
            ),
          }));
        }
      }
    } catch (err: any) {
      console.error('Gallery upload error:', err);
      alert('Photo shown locally, but could not save to cloud: ' + (err?.message || 'Upload error'));
    } finally {
      setIsUploadingGallery(false);
      setGalleryFile(null);
      setGalleryCaption('');
      setGalleryYear('');
      setIsAddingGalleryPhoto(false);
    }
  };

  // Add a custom Record / Life Event
  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!focusPerson || (!recordDate.trim() && !recordPlace.trim() && !recordDetail.trim())) return;

    const newEv: LifeEvent = {
      id: `local-rec-${Date.now()}`,
      type: recordType,
      date: recordDate.trim() || undefined,
      place: recordPlace.trim() || undefined,
      detail: recordDetail.trim() || undefined,
      source: recordSource.trim() || undefined,
    };

    setCustomRecords((prev) => ({
      ...prev,
      [focusPerson.id]: [newEv, ...(prev[focusPerson.id] || [])],
    }));

    setRecordDate('');
    setRecordPlace('');
    setRecordDetail('');
    setRecordSource('');
    setIsAddingRecord(false);

    if (supabase) {
      const { error } = await supabase.from('family_tree_records').insert([
        {
          person_id: focusPerson.id,
          record_type: newEv.type,
          event_date: newEv.date || null,
          place: newEv.place || null,
          detail: newEv.detail || null,
          source_title: newEv.source || null,
          added_by_name: loggedInUserName || 'Family',
          user_id: userId || null,
        },
      ]);
      if (error) {
        console.error('Failed to save record:', error.message);
        alert('Could not save record to cloud: ' + error.message);
      }
    }
  };

  // Add a Story, Fact, or Quote
  const handleAddStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!focusPerson || !storyText.trim()) return;

    const newEntry: FamilyStory = {
      id: `local-${Date.now()}`,
      author: loggedInUserName || 'Family Member',
      type: storyType,
      text: storyText.trim(),
      createdAt: 'Just now',
    };

    setCustomStories((prev) => ({
      ...prev,
      [focusPerson.id]: [newEntry, ...(prev[focusPerson.id] || [])],
    }));
    setStoryText('');
    setIsAddingStory(false);

    if (supabase) {
      const { error } = await supabase.from('family_tree_stories').insert([
        {
          person_id: focusPerson.id,
          user_id: userId || null,
          author_name: loggedInUserName || 'Family Member',
          entry_type: storyType,
          content: newEntry.text,
        },
      ]);
      if (error) {
        console.error('Failed to save story:', error.message);
        alert('Could not save story to cloud: ' + error.message);
      }
    }
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return people.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 7);
  }, [searchQuery, people]);

  const activeStories = focusPerson
    ? [...(customStories[focusPerson.id] || []), ...(focusPerson.stories || [])]
    : [];

  const activeFacts = focusPerson
    ? [
        ...(focusPerson.facts || []),
        ...activeStories.filter((s) => s.type === 'fact').map((s) => s.text),
      ]
    : [];

  const narrativeStories = activeStories.filter((s) => s.type !== 'fact');

  const activeEvents = focusPerson
    ? [...(customRecords[focusPerson.id] || []), ...(focusPerson.events || [])]
    : [];

  const activeSources = focusPerson
    ? Array.from(
        new Set([
          ...(customRecords[focusPerson.id] || [])
            .map((r) => r.source)
            .filter((s): s is string => Boolean(s)),
          ...(focusPerson.sources || []),
        ])
      )
    : [];

  const activeGallery = focusPerson ? galleryByPerson[focusPerson.id] || [] : [];

  const recordCount = focusPerson
    ? activeEvents.length + (focusPerson.notes?.length || 0) + activeSources.length
    : 0;

  // Theme tokens for Dark Glass vs Light Glass
  const glassCard = isDarkGlass
    ? 'bg-white/[0.08] border-white/20 text-white shadow-[0_20px_50px_rgba(0,0,0,0.5)]'
    : 'bg-white/65 border-white/90 text-slate-900 shadow-[0_18px_45px_rgba(15,23,42,0.08)]';

  const glassSub = isDarkGlass
    ? 'bg-white/[0.07] border-white/15 text-white'
    : 'bg-white/60 border-slate-200/80 text-slate-900';

  const glassPill = isDarkGlass
    ? 'bg-white/[0.1] hover:bg-white/[0.18] border-white/15 text-white'
    : 'bg-white/75 hover:bg-white border-slate-200/90 text-slate-800 shadow-sm';

  const inputClass = isDarkGlass
    ? 'w-full rounded-xl px-3 py-2 text-xs border bg-black/35 border-white/15 text-white placeholder:text-white/40 focus:outline-none focus:border-[#ff4d00]'
    : 'w-full rounded-xl px-3 py-2 text-xs border bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#ff4d00]';

  const mutedText = isDarkGlass ? 'text-white/60' : 'text-slate-500';
  const subtleText = isDarkGlass ? 'text-white/45' : 'text-slate-400';

  // Uniform-size "Photo in Glass" Card for 3-Gen Tree & Orbit
  const renderTreeNodeCard = (
    person: TreePerson,
    options?: {
      isSpouseCard?: boolean;
      onCustomClick?: () => void;
    }
  ) => {
    const { isSpouseCard = false, onCustomClick } = options || {};
    const photo = customPhotos[person.id] || person.photoUrl;
    const isMe = person.id === loggedInPersonId;
    const isFocused = person.id === focusPerson?.id;
    const relLabel = loggedInPersonId
      ? getRelationshipLabel(loggedInPersonId, person.id, peopleMap)
      : null;
    const ageLabel = getAgeLabel(person);

    return (
      <button
        key={person.id}
        type="button"
        onClick={() => {
          if (onCustomClick) {
            onCustomClick();
            return;
          }
          if (isFocused) {
            setViewMode('cards');
          } else {
            setFocusId(person.id);
          }
        }}
        className={`relative flex flex-col justify-end items-center text-center backdrop-blur-2xl border overflow-hidden transition-all duration-300 active:scale-[0.97] w-[134px] h-[168px] shrink-0 rounded-[22px] p-2.5 ${
          isFocused
            ? isDarkGlass
              ? 'bg-white/[0.14] border-[#ff4d00]/80 text-white shadow-[0_0_24px_rgba(255,77,0,0.28)]'
              : 'bg-white/85 border-[#ff4d00] text-slate-900 shadow-[0_10px_28px_rgba(255,77,0,0.18)]'
            : `${glassCard} hover:scale-[1.02]`
        }`}
      >
        {/* TOP-HALF "PHOTO IN GLASS" LAYER */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[58%] overflow-hidden"
          style={{
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 42%, rgba(0,0,0,0) 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 42%, rgba(0,0,0,0) 100%)',
          }}
        >
          {photo ? (
            <img
              src={photo}
              alt={person.name}
              className="w-full h-full object-cover object-center scale-[1.03]"
            />
          ) : (
            <div
              className={`w-full h-full flex items-center justify-center pb-3 text-2xl font-black tracking-tight ${
                isFocused
                  ? 'bg-gradient-to-b from-[#ff4d00]/30 to-transparent text-[#ff4d00]'
                  : isDarkGlass
                  ? 'bg-gradient-to-b from-white/15 to-transparent text-white/75'
                  : 'bg-gradient-to-b from-slate-300/60 to-transparent text-slate-600'
              }`}
            >
              {getInitials(person.name)}
            </div>
          )}

          {/* Subtle Liquid-Glass Specular Sheen Over Photo */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-black/15" />
        </div>

        {/* Top Inner Glass Rim Highlight */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent z-10" />

        {isMe && (
          <span className="absolute top-2 left-2 z-20 px-1.5 py-0.5 rounded-full bg-[#ff4d00] text-white text-[8px] font-black uppercase tracking-wider shadow">
            YOU
          </span>
        )}

        {/* BOTTOM TEXT CONTENT */}
        <div className="relative z-10 w-full flex flex-col items-center pt-1">
          <p className="text-[11px] font-black tracking-tight leading-tight line-clamp-2 w-full drop-shadow-sm">
            {person.name}
          </p>

          {relLabel && !isMe && (
            <span className="mt-1 px-2 py-0.5 rounded-full bg-[#ff4d00]/15 text-[#ff4d00] text-[8px] font-extrabold truncate max-w-full">
              {relLabel}
            </span>
          )}

          <p className={`text-[10px] font-semibold mt-0.5 truncate max-w-full ${mutedText}`}>
            {person.birthYear
              ? `${person.birthYear}${person.deathYear ? `–${person.deathYear}` : ''}`
              : `Gen ${person.generation + 1}`}
          </p>

          {ageLabel && (
            <p className={`text-[9px] font-bold ${mutedText}`}>
              {ageLabel}
            </p>
          )}

          {isFocused && (
            <span className="mt-1 inline-flex items-center px-2 py-0.5 rounded-full bg-white/10 text-[8px] font-extrabold uppercase tracking-wider opacity-85">
              Tap for Card
            </span>
          )}

          {isSpouseCard && person.parentIds.length > 0 && (
            <span className="mt-1 inline-flex items-center px-2 py-0.5 rounded-full bg-[#ff4d00]/15 text-[#ff4d00] text-[8px] font-extrabold uppercase tracking-wider">
              Tap for Parents
            </span>
          )}
        </div>
      </button>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[15] flex flex-col overflow-hidden overscroll-none transition-colors duration-500 pt-[74px] sm:pt-[82px]"
      style={{
        background: isDarkGlass
          ? 'radial-gradient(ellipse at 82% 22%, rgba(255, 77, 0, 0.24) 0%, transparent 48%), radial-gradient(ellipse at 18% 78%, rgba(255, 120, 40, 0.16) 0%, transparent 46%), #0b0d14'
          : 'radial-gradient(ellipse at 82% 20%, rgba(255, 110, 40, 0.16) 0%, transparent 50%), radial-gradient(ellipse at 18% 80%, rgba(148, 163, 184, 0.22) 0%, transparent 50%), #eef0f5',
      }}
    >
      {/* Hidden File Inputs */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handlePortraitUpload}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) setGalleryFile(f);
          e.target.value = '';
        }}
      />

      {/* CLEAN SUB-TOOLBAR */}
      <header
        className={`shrink-0 px-3 sm:px-4 py-2.5 border-b backdrop-blur-2xl flex items-center justify-between gap-2 z-30 ${
          isDarkGlass
            ? 'bg-black/25 border-white/10 text-white'
            : 'bg-white/55 border-slate-200/70 text-slate-900'
        }`}
      >
        {/* 3-Way Mode Pill: Cards | 3-Gen | Orbit */}
        <div
          className={`inline-flex items-center p-1 rounded-full border backdrop-blur-xl shrink-0 ${
            isDarkGlass ? 'bg-white/[0.08] border-white/15' : 'bg-slate-200/70 border-white'
          }`}
        >
          <button
            type="button"
            onClick={() => setViewMode('cards')}
            className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition ${
              viewMode === 'cards'
                ? 'bg-[#ff4d00] text-white shadow'
                : isDarkGlass
                ? 'text-white/70 hover:text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers size={11} /> Cards
          </button>
          <button
            type="button"
            onClick={() => setViewMode('tree')}
            className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition ${
              viewMode === 'tree'
                ? 'bg-[#ff4d00] text-white shadow'
                : isDarkGlass
                ? 'text-white/70 hover:text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GitBranch size={11} /> 3-Gen
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode('orbit');
              setOrbitCam(DEFAULT_ORBIT);
            }}
            className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition ${
              viewMode === 'orbit'
                ? 'bg-[#ff4d00] text-white shadow'
                : isDarkGlass
                ? 'text-white/70 hover:text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Orbit size={11} /> Orbit
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleGoHome}
            title="Home (Back to Me)"
            className={`inline-flex items-center gap-1 px-2.5 h-8 rounded-full border text-[11px] font-bold transition ${glassPill}`}
          >
            <Home size={13} className="text-[#ff4d00]" />
            <span className="hidden sm:inline">Home</span>
          </button>
          <button
            type="button"
            onClick={() => setIsDarkGlass((d) => !d)}
            title={isDarkGlass ? 'Switch to Light Glass' : 'Switch to Dark Glass'}
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition ${glassPill}`}
          >
            {isDarkGlass ? <Sun size={14} /> : <Moon size={14} />}
          </button>
          <button
            type="button"
            onClick={() => setShowSearch((s) => !s)}
            title="Search family member"
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition ${glassPill}`}
          >
            {showSearch ? <X size={14} /> : <Search size={14} />}
          </button>
        </div>
      </header>

      {/* EXPANDABLE SEARCH OVERLAY */}
      {showSearch && (
        <div
          className={`shrink-0 px-4 py-2.5 border-b backdrop-blur-2xl z-30 ${
            isDarkGlass ? 'bg-black/45 border-white/10' : 'bg-white/75 border-slate-200/70'
          }`}
        >
          <div className="max-w-md mx-auto relative">
            <Search size={14} className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${subtleText}`} />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search any Millerite relative..."
              className={`w-full rounded-full pl-9 pr-4 py-2 text-xs font-semibold border focus:outline-none focus:border-[#ff4d00] ${
                isDarkGlass
                  ? 'bg-white/10 border-white/15 text-white placeholder:text-white/45'
                  : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400'
              }`}
            />
            {searchResults.length > 0 && (
              <div
                className={`mt-2 rounded-2xl border overflow-hidden shadow-2xl ${
                  isDarkGlass
                    ? 'bg-[#141720]/95 border-white/15 text-white'
                    : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                {searchResults.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setFocusId(p.id);
                      setSearchQuery('');
                      setShowSearch(false);
                      setOrbitCam(DEFAULT_ORBIT);
                    }}
                    className={`w-full px-4 py-2.5 text-left text-xs flex items-center justify-between transition ${
                      isDarkGlass ? 'hover:bg-white/10' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span className="font-bold">{p.name}</span>
                    <span className={`text-[10px] font-semibold ${mutedText}`}>
                      {p.birthYear || `Gen ${p.generation + 1}`}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================== VIEW 3: 3D ORBIT (STRUCTURED ANCESTRY PEDIGREE IN 3D) ======================== */}
      {viewMode === 'orbit' && focusPerson && (
        <div
          onTouchStart={handleOrbitTouchStart}
          onTouchMove={handleOrbitTouchMove}
          onTouchEnd={handleOrbitTouchEnd}
          onMouseDown={handleOrbitMouseDown}
          onMouseMove={handleOrbitMouseMove}
          onMouseUp={handleOrbitTouchEnd}
          onMouseLeave={handleOrbitTouchEnd}
          onWheel={handleOrbitWheel}
          className="relative flex-1 overflow-hidden touch-none select-none cursor-grab active:cursor-grabbing flex items-center justify-center"
          style={{ perspective: '1100px' }}
        >
          {/* 3D Interactive Plane */}
          <div
            className={`relative flex flex-col items-center justify-center ${
              isOrbitDragging ? '' : 'transition-transform duration-300 ease-out'
            }`}
            style={{
              transformStyle: 'preserve-3d',
              transform: `translate3d(${orbitCam.panX}px, ${orbitCam.panY}px, 0px) scale(${orbitCam.zoom}) rotateX(${orbitCam.rotX}deg) rotateY(${orbitCam.rotY}deg)`,
            }}
          >
            {/* Subtle Spatial Horizon Grid Behind the Pedigree */}
            <div
              className="pointer-events-none absolute -inset-48 rounded-[64px]"
              style={{
                transform: 'translateZ(-45px)',
                backgroundImage: isDarkGlass
                  ? 'linear-gradient(to right, rgba(255,115,40,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,115,40,0.12) 1px, transparent 1px)'
                  : 'linear-gradient(to right, rgba(15,23,42,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.08) 1px, transparent 1px)',
                backgroundSize: '46px 46px',
                maskImage: 'radial-gradient(ellipse at center, black 35%, transparent 75%)',
                WebkitMaskImage: 'radial-gradient(ellipse at center, black 35%, transparent 75%)',
              }}
            />

            {/* Step Up to Earlier Generations in 3D */}
            {nextEarlierTarget && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFocusId(nextEarlierTarget.id);
                  setOrbitCam(DEFAULT_ORBIT);
                }}
                style={{ transform: 'translateZ(10px)' }}
                className={`mb-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border backdrop-blur-xl text-[11px] font-bold transition ${glassPill}`}
              >
                <ChevronUp size={13} className="text-[#ff4d00]" /> Earlier Generations
              </button>
            )}

            {/* TIERS 1 & 2: GRANDPARENTS -> PARENTS (Bottom-Aligned 2-Col Pedigree) */}
            {parents.length > 0 && (
              <div className="flex flex-col items-center">
                <div
                  className={`grid gap-6 items-end justify-items-center ${
                    parents.length === 2 ? 'grid-cols-2' : 'grid-cols-1'
                  }`}
                >
                  {parents.map((par) => {
                    const parParents = par.parentIds
                      .map((id) => peopleMap[id])
                      .filter(Boolean)
                      .slice(0, 2);

                    return (
                      <div key={par.id} className="flex flex-col items-center justify-end">
                        {/* Grandparents Pair */}
                        {parParents.length > 0 && (
                          <div
                            className="flex flex-col items-center"
                            style={{ transform: 'translateZ(-14px)' }}
                          >
                            <div
                              className={`grid gap-3 items-end justify-items-center ${
                                parParents.length === 2 ? 'grid-cols-2' : 'grid-cols-1'
                              }`}
                            >
                              {parParents.map((gp) =>
                                renderTreeNodeCard(gp, {
                                  onCustomClick: () => handleOrbitNodeClick(gp),
                                })
                              )}
                            </div>
                            {parParents.length === 2 && (
                              <div className="w-1/2 h-4 border-x-2 border-b-2 border-white/35 rounded-b-lg" />
                            )}
                            <div className="w-0.5 h-4 bg-white/40 shadow-[0_0_8px_rgba(255,255,255,0.4)]" />
                          </div>
                        )}

                        {/* Parent Card */}
                        <div style={{ transform: 'translateZ(8px)' }}>
                          {renderTreeNodeCard(par, {
                            onCustomClick: () => handleOrbitNodeClick(par),
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Glowing Orange U-Bracket: Parents -> Sibling Row */}
                {parents.length === 2 && (
                  <div className="w-1/2 h-5 border-x-2 border-b-2 border-[#ff4d00]/85 rounded-b-xl shadow-[0_4px_18px_rgba(255,77,0,0.35)]" />
                )}
                <div className="w-0.5 h-6 bg-gradient-to-b from-[#ff4d00] to-[#ff4d00]/65 shadow-[0_0_12px_rgba(255,77,0,0.55)]" />
              </div>
            )}

            {/* TIER 3: FULL SIBLING BAR (Ancestry Horizontal Flow) + SPOUSE */}
            <div className="flex flex-col items-center" style={{ transform: 'translateZ(26px)' }}>
              {orbitSiblingRow.length > 1 && (
                <div className="w-[82%] h-3 border-t-2 border-x-2 border-[#ff4d00]/75 rounded-t-xl mb-1" />
              )}

              <div className="flex items-stretch justify-center gap-3.5">
                {orbitSiblingRow.map((member) => {
                  const isFocused = member.id === focusPerson.id;
                  return (
                    <div key={member.id} className="flex items-center gap-2.5">
                      {renderTreeNodeCard(member, {
                        onCustomClick: () => handleOrbitNodeClick(member),
                      })}

                      {/* Spouse attached right beside Focused Person with Heart */}
                      {isFocused && spouses[0] && (
                        <>
                          <div className="w-6 h-6 rounded-full bg-[#ff4d00] text-white flex items-center justify-center shadow-lg shrink-0">
                            <Heart size={11} fill="currentColor" />
                          </div>
                          {renderTreeNodeCard(spouses[0], {
                            isSpouseCard: true,
                            onCustomClick: () => handleOrbitNodeClick(spouses[0]),
                          })}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* TIER 4: CHILDREN ROW (if any) */}
            {children.length > 0 && (
              <div
                className="flex flex-col items-center mt-1"
                style={{ transform: 'translateZ(38px)' }}
              >
                <div className="w-0.5 h-6 bg-gradient-to-b from-[#ff4d00]/80 to-[#ff4d00]/40" />
                {children.length > 1 && (
                  <div className="w-[75%] h-3 border-t-2 border-x-2 border-[#ff4d00]/65 rounded-t-xl mb-1" />
                )}
                <div className="flex items-stretch justify-center gap-3">
                  {children.slice(0, 5).map((ch) =>
                    renderTreeNodeCard(ch, {
                      onCustomClick: () => handleOrbitNodeClick(ch),
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Floating Bottom HUD: Drag / Pinch Hint + Reset 3D Camera */}
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
            <div
              className={`px-3.5 py-1.5 rounded-full border backdrop-blur-2xl text-[10px] sm:text-[11px] font-bold whitespace-nowrap shadow-lg ${glassSub}`}
            >
              Drag to Tilt &amp; Pan • Pinch to Zoom
            </div>
            <button
              type="button"
              onClick={() => setOrbitCam(DEFAULT_ORBIT)}
              title="Reset 3D View"
              className={`w-8 h-8 rounded-full border backdrop-blur-2xl flex items-center justify-center shadow-lg transition active:scale-90 ${glassPill}`}
            >
              <RotateCcw size={13} className="text-[#ff4d00]" />
            </button>
          </div>
        </div>
      )}

      {/* MAIN SCROLLABLE CONTENT (For 3-Gen Tree & Cards Views) */}
      {viewMode !== 'orbit' && (
        <main className="flex-1 overflow-y-auto overscroll-none px-4 pt-5 pb-44 custom-scrollbar">
          {/* ======================== VIEW 1: 3-GEN TREE (ANCESTRY GRID FLOW) ======================== */}
          {viewMode === 'tree' && focusPerson && (
            <div className="max-w-md mx-auto flex flex-col items-center">
              <div className="mb-4">
                {nextEarlierTarget ? (
                  <button
                    type="button"
                    onClick={() => setFocusId(nextEarlierTarget.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border backdrop-blur-xl text-xs font-bold transition active:scale-95 ${glassPill}`}
                  >
                    <ChevronUp size={14} className="text-[#ff4d00]" /> View Earlier Generations
                  </button>
                ) : (
                  <span className={`text-[10px] font-extrabold uppercase tracking-widest ${subtleText}`}>
                    Earliest Recorded Generation
                  </span>
                )}
              </div>

              {parents.length > 0 && (
                <div className="w-full flex flex-col items-center">
                  <div
                    className={`w-full grid gap-3 items-end justify-items-center ${
                      parents.length === 2 ? 'grid-cols-2' : 'grid-cols-1'
                    }`}
                  >
                    {parents.map((par) => {
                      const parParents = par.parentIds
                        .map((id) => peopleMap[id])
                        .filter(Boolean)
                        .slice(0, 2);

                      return (
                        <div key={par.id} className="w-full flex flex-col items-center justify-end">
                          {parParents.length > 0 && (
                            <div className="w-full flex flex-col items-center">
                              <div className="flex flex-wrap justify-center gap-2">
                                {parParents.map((gp) => renderTreeNodeCard(gp))}
                              </div>

                              {parParents.length === 2 && (
                                <div className="w-1/2 h-3.5 border-x-2 border-b-2 border-white/30 rounded-b-lg" />
                              )}
                              <div className="w-0.5 h-3.5 bg-white/35" />
                            </div>
                          )}

                          <div className="w-full flex justify-center">
                            {renderTreeNodeCard(par)}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {parents.length === 2 ? (
                    <div className="w-1/2 h-5 border-x-2 border-b-2 border-[#ff4d00]/80 rounded-b-xl" />
                  ) : null}

                  <div className="w-full grid grid-cols-2 gap-3">
                    {spouses[0] ? (
                      <div className="flex justify-center">
                        <div className="w-0.5 h-6 bg-gradient-to-b from-[#ff4d00] to-[#ff4d00]/60" />
                      </div>
                    ) : (
                      <div className="col-span-2 flex justify-center">
                        <div className="w-0.5 h-6 bg-gradient-to-b from-[#ff4d00] to-[#ff4d00]/60" />
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="w-full flex flex-col items-center">
                {spouses[0] ? (
                  <div className="w-full grid grid-cols-2 gap-3 justify-items-center relative items-stretch">
                    <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex items-center justify-center">
                      <div className="w-6 h-6 rounded-full bg-[#ff4d00] text-white flex items-center justify-center shadow-lg ring-4 ring-black/30">
                        <Heart size={11} fill="currentColor" />
                      </div>
                    </div>

                    <div className="w-full flex justify-center">
                      {renderTreeNodeCard(focusPerson)}
                    </div>
                    <div className="w-full flex justify-center">
                      {renderTreeNodeCard(spouses[0], { isSpouseCard: true })}
                    </div>
                  </div>
                ) : (
                  <div className="w-full flex justify-center">
                    {renderTreeNodeCard(focusPerson)}
                  </div>
                )}

                <div className="flex flex-wrap justify-center items-center gap-1.5 mt-4">
                  {siblings.length > 0 && (
                    <>
                      <span className={`text-[10px] font-bold uppercase tracking-wider mr-1 ${subtleText}`}>
                        Siblings:
                      </span>
                      {siblings.map((sib) => (
                        <button
                          key={sib.id}
                          type="button"
                          onClick={() => setFocusId(sib.id)}
                          className={`px-3 py-1 rounded-full border text-[11px] font-bold backdrop-blur-xl transition ${glassPill}`}
                        >
                          {sib.name}
                        </button>
                      ))}
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setAddMemberType('sibling')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-bold transition ${glassPill}`}
                  >
                    <UserPlus size={10} className="text-[#ff4d00]" /> + Sibling
                  </button>
                  {!spouses[0] && (
                    <button
                      type="button"
                      onClick={() => setAddMemberType('spouse')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-bold transition ${glassPill}`}
                    >
                      <Heart size={10} className="text-[#ff4d00]" /> + Spouse
                    </button>
                  )}
                </div>
              </div>

              {children.length > 0 && (
                <div className="flex flex-col items-center mt-2">
                  <div className="w-0.5 h-5 bg-gradient-to-b from-[#ff4d00]/60 to-transparent rounded-full mb-1" />
                  <button
                    type="button"
                    onClick={() => setFocusId(children[0].id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border backdrop-blur-xl text-xs font-bold transition active:scale-95 ${glassPill}`}
                  >
                    <ChevronDown size={14} className="text-[#ff4d00]" /> View Children ({children.length})
                  </button>
                </div>
              )}

              <a
                href={ancestryTreeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-4 inline-flex items-center gap-1 text-[11px] font-bold transition ${mutedText} hover:text-[#ff4d00]`}
              >
                Open Full Ancestry Tree <ExternalLink size={11} />
              </a>
            </div>
          )}

          {/* ======================== VIEW 2: STACKED GLASS CARDS ======================== */}
          {viewMode === 'cards' && focusPerson && (
            <div className="max-w-[350px] sm:max-w-[385px] mx-auto relative pt-5 px-1">
              {swipeFeedback && (
                <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-full bg-[#ff4d00] text-white text-xs font-black shadow-xl animate-in fade-in zoom-in-95 duration-150">
                  {swipeFeedback}
                </div>
              )}

              <div
                className={`pointer-events-none absolute top-0 left-9 right-9 h-14 rounded-t-[28px] border backdrop-blur-md transition-all ${
                  isDarkGlass ? 'bg-white/[0.03] border-white/10' : 'bg-white/30 border-white/50'
                }`}
              />
              <div
                className={`pointer-events-none absolute top-2.5 left-5 right-5 h-14 rounded-t-[30px] border backdrop-blur-lg transition-all ${
                  isDarkGlass ? 'bg-white/[0.05] border-white/15' : 'bg-white/45 border-white/70'
                }`}
              />

              <div
                onTouchStart={handleCardTouchStart}
                onTouchEnd={(e) => handleCardTouchEnd(e, false)}
                className={`relative rounded-[32px] border backdrop-blur-3xl overflow-hidden touch-pan-y flex flex-col transition-all duration-300 ${glassCard}`}
              >
                {/* TOP "PHOTO IN GLASS" HERO HEADER */}
                <div
                  onTouchEnd={(e) => {
                    e.stopPropagation();
                    handleCardTouchEnd(e, true);
                  }}
                  className="relative px-4 pt-36 pb-3.5 flex flex-col items-center text-center overflow-hidden"
                >
                  {/* Full-Bleed Top-Half Fading Photo */}
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    disabled={isUploadingPhoto}
                    title="Tap to upload or change photo"
                    className="group absolute inset-x-0 top-0 h-44 w-full overflow-hidden focus:outline-none"
                    style={{
                      maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 48%, rgba(0,0,0,0) 100%)',
                      WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 48%, rgba(0,0,0,0) 100%)',
                    }}
                  >
                    {focusPhotoUrl ? (
                      <img
                        src={focusPhotoUrl}
                        alt={focusPerson.name}
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <div
                        className={`w-full h-full flex items-center justify-center pb-6 text-5xl font-black ${
                          isDarkGlass
                            ? 'bg-gradient-to-b from-[#ff4d00]/25 via-white/10 to-transparent text-white/60'
                            : 'bg-gradient-to-b from-[#ff4d00]/15 via-slate-300/60 to-transparent text-slate-600'
                        }`}
                      >
                        {getInitials(focusPerson.name)}
                      </div>
                    )}
                    {/* Glass Sheen */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-black/20" />
                  </button>

                  {/* Top-Left Relationship Badge */}
                  <div
                    className={`absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border backdrop-blur-xl text-[10px] font-bold shadow ${
                      isDarkGlass
                        ? 'bg-black/45 border-white/20 text-white'
                        : 'bg-white/75 border-white text-slate-900'
                    }`}
                  >
                    {focusPerson.id === loggedInPersonId ? (
                      <>
                        <span className="px-1.5 py-0.5 rounded-full bg-[#ff4d00] text-white text-[8px] font-black uppercase">
                          YOU
                        </span>
                        <span>Logged In</span>
                      </>
                    ) : (
                      <>
                        <span className="w-2 h-2 rounded-full bg-[#ff4d00]" />
                        <span>{relationshipToViewer || `Gen ${focusPerson.generation + 1}`}</span>
                      </>
                    )}
                  </div>

                  {/* Top-Right Change Photo Glass Button */}
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    disabled={isUploadingPhoto}
                    title="Change photo"
                    className={`absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full border backdrop-blur-xl flex items-center justify-center shadow transition active:scale-95 ${
                      isDarkGlass
                        ? 'bg-black/45 border-white/20 text-white hover:bg-black/65'
                        : 'bg-white/75 border-white text-slate-900 hover:bg-white'
                    }`}
                  >
                    {isUploadingPhoto ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Camera size={14} />
                    )}
                  </button>

                  {/* Name & Birthday Sitting Over the Faded Glass Base */}
                  <h1 className="relative z-10 text-xl sm:text-2xl font-black tracking-tight leading-tight drop-shadow-sm">
                    {focusPerson.name}
                  </h1>
                  <p className={`relative z-10 text-xs font-semibold mt-1 ${mutedText}`}>
                    {[
                      formatBirthday(focusPerson),
                      getAgeLabel(focusPerson),
                      focusPerson.birthPlace,
                    ]
                      .filter(Boolean)
                      .join(' • ') || `Generation ${focusPerson.generation + 1}`}
                  </p>

                  {/* 4 Segmented Pill Tabs */}
                  <div
                    className={`relative z-10 mt-3.5 w-full grid grid-cols-4 p-1 rounded-full border ${
                      isDarkGlass ? 'bg-black/25 border-white/10' : 'bg-slate-200/65 border-white'
                    }`}
                  >
                    {(['overview', 'photos', 'records', 'stories'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setInfoTab(tab)}
                        className={`py-1.5 rounded-full text-[10px] font-extrabold transition truncate px-1 ${
                          infoTab === tab
                            ? 'bg-white text-slate-900 shadow'
                            : isDarkGlass
                            ? 'text-white/70 hover:text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab === 'overview'
                          ? 'Overview'
                          : tab === 'photos'
                          ? `Photos (${activeGallery.length})`
                          : tab === 'records'
                          ? `Records (${recordCount})`
                          : `Stories (${narrativeStories.length})`}
                      </button>
                    ))}
                  </div>
                </div>

                <div ref={cardScrollRef} className="px-4 pb-5 space-y-3.5">
                  {infoTab === 'overview' && (
                    <>
                      <div className="text-center space-y-2">
                        {focusPerson.bio && (
                          <p className="text-xs font-medium leading-relaxed opacity-90">
                            {focusPerson.bio}
                          </p>
                        )}
                        {activeFacts.length > 0 && (
                          <div className="flex flex-wrap justify-center gap-1.5">
                            {activeFacts.map((fact, idx) => (
                              <span
                                key={idx}
                                className={`px-2.5 py-1 rounded-full border text-[10px] font-bold ${glassSub}`}
                              >
                                {fact}
                              </span>
                            ))}
                          </div>
                        )}
                        <p className={`text-[11px] font-medium px-3 py-2 rounded-2xl border ${glassSub}`}>
                          ✨ {getEraFact(focusPerson.birthYear)}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div className={`p-2.5 rounded-2xl border space-y-1.5 ${glassSub}`}>
                          <div className="flex items-center justify-between">
                            <p className={`text-[9px] font-black uppercase tracking-wider flex items-center gap-1 ${mutedText}`}>
                              <ChevronUp size={11} className="text-[#ff4d00]" /> Parents
                            </p>
                            <button
                              type="button"
                              onClick={() => setAddMemberType('parent')}
                              title="Add Parent"
                              className="w-5 h-5 rounded-full bg-[#ff4d00]/15 hover:bg-[#ff4d00]/30 text-[#ff4d00] flex items-center justify-center transition"
                            >
                              <Plus size={11} />
                            </button>
                          </div>
                          {parents.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {parents.map((par) => (
                                <button
                                  key={par.id}
                                  type="button"
                                  onClick={() => navigateToPerson(par.id, `↑ ${par.name}`)}
                                  className={`px-2.5 py-1 rounded-full border text-[10px] font-bold truncate max-w-full transition ${glassPill}`}
                                >
                                  {par.name.split(' ')[0]}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <p className={`text-[10px] italic ${subtleText}`}>None listed</p>
                          )}
                        </div>

                        <div className={`p-2.5 rounded-2xl border space-y-1.5 ${glassSub}`}>
                          <div className="flex items-center justify-between">
                            <p className={`text-[9px] font-black uppercase tracking-wider flex items-center gap-1 ${mutedText}`}>
                              <ChevronDown size={11} className="text-[#ff4d00]" /> Children
                            </p>
                            <button
                              type="button"
                              onClick={() => setAddMemberType('child')}
                              title="Add Child"
                              className="w-5 h-5 rounded-full bg-[#ff4d00]/15 hover:bg-[#ff4d00]/30 text-[#ff4d00] flex items-center justify-center transition"
                            >
                              <Plus size={11} />
                            </button>
                          </div>
                          {children.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {children.map((ch) => (
                                <button
                                  key={ch.id}
                                  type="button"
                                  onClick={() => navigateToPerson(ch.id, `↓ ${ch.name}`)}
                                  className={`px-2.5 py-1 rounded-full border text-[10px] font-bold truncate max-w-full transition ${glassPill}`}
                                >
                                  {ch.name.split(' ')[0]}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <p className={`text-[10px] italic ${subtleText}`}>None listed</p>
                          )}
                        </div>

                        <div className={`p-2.5 rounded-2xl border space-y-1.5 ${glassSub}`}>
                          <div className="flex items-center justify-between">
                            <p className={`text-[9px] font-black uppercase tracking-wider flex items-center gap-1 ${mutedText}`}>
                              <ChevronLeft size={11} className="text-[#ff4d00]" /> Siblings
                            </p>
                            <button
                              type="button"
                              onClick={() => setAddMemberType('sibling')}
                              title="Add Sibling"
                              className="w-5 h-5 rounded-full bg-[#ff4d00]/15 hover:bg-[#ff4d00]/30 text-[#ff4d00] flex items-center justify-center transition"
                            >
                              <Plus size={11} />
                            </button>
                          </div>
                          {siblings.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {siblings.slice(0, 4).map((sib) => (
                                <button
                                  key={sib.id}
                                  type="button"
                                  onClick={() => navigateToPerson(sib.id, `← ${sib.name}`)}
                                  className={`px-2.5 py-1 rounded-full border text-[10px] font-bold truncate max-w-full transition ${glassPill}`}
                                >
                                  {sib.name.split(' ')[0]}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <p className={`text-[10px] italic ${subtleText}`}>None listed</p>
                          )}
                        </div>

                        <div className={`p-2.5 rounded-2xl border space-y-1.5 ${glassSub}`}>
                          <div className="flex items-center justify-between">
                            <p className={`text-[9px] font-black uppercase tracking-wider flex items-center gap-1 ${mutedText}`}>
                              <ChevronRight size={11} className="text-[#ff4d00]" /> Spouse
                            </p>
                            <button
                              type="button"
                              onClick={() => setAddMemberType('spouse')}
                              title="Add Spouse"
                              className="w-5 h-5 rounded-full bg-[#ff4d00]/15 hover:bg-[#ff4d00]/30 text-[#ff4d00] flex items-center justify-center transition"
                            >
                              <Plus size={11} />
                            </button>
                          </div>
                          {spouses.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {spouses.map((sp) => (
                                <button
                                  key={sp.id}
                                  type="button"
                                  onClick={() => navigateToPerson(sp.id, `→ ${sp.name}`)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-bold truncate max-w-full transition ${glassPill}`}
                                >
                                  <Heart size={9} fill="currentColor" className="text-[#ff4d00]" />
                                  {sp.name.split(' ')[0]}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <p className={`text-[10px] italic ${subtleText}`}>None listed</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setInfoTab('photos')}
                          className={`py-2 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${glassPill}`}
                        >
                          <ImageIcon size={13} className="text-[#ff4d00]" /> Photo Album
                        </button>
                        <button
                          type="button"
                          onClick={() => photoInputRef.current?.click()}
                          className={`py-2 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${glassPill}`}
                        >
                          <Camera size={13} className="text-[#ff4d00]" /> {focusPhotoUrl ? 'Change Avatar' : 'Add Avatar'}
                        </button>
                      </div>
                    </>
                  )}

                  {infoTab === 'photos' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <p className={`text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${subtleText}`}>
                          <ImageIcon size={11} className="text-[#ff4d00]" /> Photo Collection
                        </p>
                        <button
                          type="button"
                          onClick={() => setIsAddingGalleryPhoto((v) => !v)}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border text-[11px] font-bold transition ${glassPill}`}
                        >
                          <Plus size={11} /> {isAddingGalleryPhoto ? 'Cancel' : 'Add Photo'}
                        </button>
                      </div>

                      {isAddingGalleryPhoto && (
                        <form
                          onSubmit={handleAddGalleryPhoto}
                          className={`p-3 rounded-2xl border space-y-2.5 ${glassSub}`}
                        >
                          <button
                            type="button"
                            onClick={() => galleryInputRef.current?.click()}
                            className={`w-full py-4 rounded-xl border border-dashed flex flex-col items-center justify-center gap-1 text-xs font-bold transition ${
                              isDarkGlass
                                ? 'border-white/25 hover:border-[#ff4d00] bg-black/20'
                                : 'border-slate-300 hover:border-[#ff4d00] bg-white/60'
                            }`}
                          >
                            <Camera size={18} className="text-[#ff4d00]" />
                            <span>{galleryFile ? galleryFile.name : 'Tap to Choose Photo'}</span>
                          </button>

                          <div className="grid grid-cols-3 gap-2">
                            <input
                              type="text"
                              value={galleryYear}
                              onChange={(e) => setGalleryYear(e.target.value)}
                              placeholder="Year"
                              className={inputClass}
                            />
                            <input
                              type="text"
                              value={galleryCaption}
                              onChange={(e) => setGalleryCaption(e.target.value)}
                              placeholder="Caption (e.g. Reunion 1998)"
                              className={`${inputClass} col-span-2`}
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={!galleryFile || isUploadingGallery}
                            className="w-full py-2 rounded-xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-40"
                          >
                            {isUploadingGallery ? (
                              <>
                                <Loader2 size={13} className="animate-spin" /> Uploading...
                              </>
                            ) : (
                              <>
                                <Send size={12} /> Save to Collection
                              </>
                            )}
                          </button>
                        </form>
                      )}

                      {activeGallery.length === 0 ? (
                        <p className={`text-xs italic text-center py-6 ${subtleText}`}>
                          No photos in {focusPerson.name.split(' ')[0]}'s collection yet. Tap "Add Photo" to start one!
                        </p>
                      ) : (
                        <div className="grid grid-cols-2 gap-2.5">
                          {activeGallery.map((ph) => (
                            <button
                              key={ph.id}
                              type="button"
                              onClick={() => setLightboxPhoto(ph)}
                              className={`group relative rounded-2xl overflow-hidden border aspect-square text-left ${glassSub}`}
                            >
                              <img
                                src={ph.url}
                                alt={ph.caption || focusPerson.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                              {(ph.caption || ph.year) && (
                                <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-white">
                                  {ph.year && (
                                    <span className="text-[9px] font-black text-[#ff4d00] block">
                                      {ph.year}
                                    </span>
                                  )}
                                  {ph.caption && (
                                    <p className="text-[10px] font-semibold truncate">{ph.caption}</p>
                                  )}
                                </div>
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {infoTab === 'records' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <p className={`text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${subtleText}`}>
                          <FileText size={11} className="text-[#ff4d00]" /> Family Records
                        </p>
                        <button
                          type="button"
                          onClick={() => setIsAddingRecord((v) => !v)}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border text-[11px] font-bold transition ${glassPill}`}
                        >
                          <Plus size={11} /> {isAddingRecord ? 'Cancel' : 'Add Record'}
                        </button>
                      </div>

                      {isAddingRecord && (
                        <form onSubmit={handleAddRecord} className={`p-3 rounded-2xl border space-y-2 ${glassSub}`}>
                          <select
                            value={recordType}
                            onChange={(e) => setRecordType(e.target.value)}
                            className={inputClass}
                          >
                            {CUSTOM_RECORD_TYPES.map((rt) => (
                              <option key={rt} value={rt} className="text-slate-900">
                                {rt}
                              </option>
                            ))}
                          </select>
                          <div className="grid grid-cols-3 gap-2">
                            <input
                              type="text"
                              value={recordDate}
                              onChange={(e) => setRecordDate(e.target.value)}
                              placeholder="Year / Date"
                              className={inputClass}
                            />
                            <input
                              type="text"
                              value={recordPlace}
                              onChange={(e) => setRecordPlace(e.target.value)}
                              placeholder="City, State"
                              className={`${inputClass} col-span-2`}
                            />
                          </div>
                          <input
                            type="text"
                            value={recordDetail}
                            onChange={(e) => setRecordDetail(e.target.value)}
                            placeholder="Details (e.g. Graduated from NC A&T)"
                            className={inputClass}
                          />
                          <input
                            type="text"
                            value={recordSource}
                            onChange={(e) => setRecordSource(e.target.value)}
                            placeholder="Source / Document (optional)"
                            className={inputClass}
                          />
                          <button
                            type="submit"
                            disabled={!recordDate.trim() && !recordPlace.trim() && !recordDetail.trim()}
                            className="w-full py-2 rounded-xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-40"
                          >
                            <Send size={12} /> Save Record
                          </button>
                        </form>
                      )}

                      <div className="grid grid-cols-2 gap-2.5">
                        <div className={`p-3 rounded-2xl border ${glassSub}`}>
                          <p className={`text-[9px] font-black uppercase tracking-wider ${subtleText}`}>
                            Birthday &amp; Age
                          </p>
                          <p className="text-sm font-black mt-0.5">
                            {formatBirthday(focusPerson) || 'Unknown'}
                          </p>
                          {getAgeLabel(focusPerson) && (
                            <p className="text-[11px] font-bold text-[#ff4d00]">
                              {getAgeLabel(focusPerson)}
                            </p>
                          )}
                          {focusPerson.birthPlace && (
                            <p className={`text-[11px] truncate ${mutedText}`}>
                              {focusPerson.birthPlace}
                            </p>
                          )}
                        </div>
                        <div className={`p-3 rounded-2xl border ${glassSub}`}>
                          <p className={`text-[9px] font-black uppercase tracking-wider ${subtleText}`}>
                            Generation
                          </p>
                          <p className="text-sm font-black mt-0.5">
                            Generation {focusPerson.generation + 1}
                          </p>
                          <p className={`text-[11px] ${mutedText}`}>
                            {focusPerson.deathDate || focusPerson.deathYear
                              ? `Passed ${focusPerson.deathDate || focusPerson.deathYear}`
                              : 'Living / Unlisted'}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <p className={`text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${subtleText}`}>
                          <Clock size={11} className="text-[#ff4d00]" /> Life Events &amp; Residences
                        </p>
                        {activeEvents.length > 0 ? (
                          <div className="space-y-1.5">
                            {activeEvents.map((ev, idx) => (
                              <div
                                key={ev.id || idx}
                                className={`px-3 py-2 rounded-2xl border text-xs flex items-start justify-between gap-2 ${glassSub}`}
                              >
                                <div className="min-w-0">
                                  <span className="font-extrabold">{ev.type}</span>
                                  {ev.detail && <span className={mutedText}> — {ev.detail}</span>}
                                  {ev.place && (
                                    <p className={`text-[11px] truncate mt-0.5 ${mutedText}`}>
                                      {ev.place}
                                    </p>
                                  )}
                                </div>
                                {ev.date && (
                                  <span className="text-[11px] font-extrabold text-[#ff4d00] shrink-0">
                                    {ev.date}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className={`text-xs italic ${subtleText}`}>No life events listed yet.</p>
                        )}
                      </div>

                      {focusPerson.notes && focusPerson.notes.length > 0 && (
                        <div className="space-y-1.5">
                          <p className={`text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${subtleText}`}>
                            <FileText size={11} className="text-[#ff4d00]" /> Archive Notes
                          </p>
                          {focusPerson.notes.map((note, idx) => (
                            <p
                              key={idx}
                              className={`text-xs leading-relaxed whitespace-pre-wrap rounded-2xl border p-3 ${glassSub}`}
                            >
                              {note}
                            </p>
                          ))}
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <p className={`text-[10px] font-black uppercase tracking-wider ${subtleText}`}>
                          Historical Sources ({activeSources.length})
                        </p>
                        {activeSources.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {activeSources.map((src, idx) => (
                              <span
                                key={idx}
                                className={`px-2.5 py-1 rounded-xl border text-[11px] font-semibold ${glassSub}`}
                              >
                                {src}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className={`text-xs italic ${subtleText}`}>No record citations attached yet.</p>
                        )}
                      </div>
                    </div>
                  )}

                  {infoTab === 'stories' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <p className={`text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${subtleText}`}>
                          <BookOpen size={11} className="text-[#ff4d00]" /> Family Stories &amp; Quotes
                        </p>
                        <button
                          type="button"
                          onClick={() => setIsAddingStory((v) => !v)}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border text-[11px] font-bold transition ${glassPill}`}
                        >
                          <Plus size={11} /> {isAddingStory ? 'Cancel' : 'Add Story'}
                        </button>
                      </div>

                      {isAddingStory && (
                        <form onSubmit={handleAddStory} className={`p-3 rounded-2xl border space-y-2 ${glassSub}`}>
                          <div className="flex gap-1.5">
                            {(['story', 'fact', 'quote'] as const).map((t) => (
                              <button
                                key={t}
                                type="button"
                                onClick={() => setStoryType(t)}
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition ${
                                  storyType === t
                                    ? 'bg-[#ff4d00] text-white'
                                    : isDarkGlass
                                    ? 'bg-white/10 text-white/70'
                                    : 'bg-slate-200 text-slate-600'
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
                                ? 'Add a fun fact...'
                                : storyType === 'quote'
                                ? 'Add a favorite quote...'
                                : 'Share a story or memory...'
                            }
                            className={`${inputClass} resize-none`}
                          />
                          <button
                            type="submit"
                            disabled={!storyText.trim()}
                            className="w-full py-2 rounded-xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-40"
                          >
                            <Send size={12} /> Save to Card
                          </button>
                        </form>
                      )}

                      {narrativeStories.length === 0 ? (
                        <p className={`text-xs italic text-center py-4 ${subtleText}`}>
                          No stories added yet. Tap "Add Story" to preserve a memory!
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {narrativeStories.map((st) => (
                            <div key={st.id} className={`p-3 rounded-2xl border space-y-1 ${glassSub}`}>
                              <p className={`text-xs leading-relaxed ${st.type === 'quote' ? 'italic font-semibold' : ''}`}>
                                {st.text}
                              </p>
                              <p className={`text-[10px] font-semibold ${subtleText}`}>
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
            </div>
          )}
        </main>
      )}

      {/* ADD RELATIVE GLASS MODAL (Spouse, Sibling, Child, Parent) */}
      {addMemberType && focusPerson && (
        <div
          className="fixed inset-0 z-[80] bg-black/65 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setAddMemberType(null)}
        >
          <form
            onSubmit={handleAddMember}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm rounded-[28px] border backdrop-blur-3xl p-5 space-y-3.5 shadow-2xl ${
              isDarkGlass
                ? 'bg-[#141720]/95 border-white/20 text-white'
                : 'bg-white/95 border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black capitalize">
                  Add {addMemberType}
                </h3>
                <p className={`text-[11px] font-medium ${mutedText}`}>
                  Connected to {focusPerson.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddMemberType(null)}
                className={`w-7 h-7 rounded-full border flex items-center justify-center ${glassPill}`}
              >
                <X size={13} />
              </button>
            </div>

            <div className="space-y-2.5">
              <input
                type="text"
                required
                autoFocus
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                placeholder="Full Name (e.g. Jordan Miller)"
                className={inputClass}
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newMemberBirthYear}
                  onChange={(e) => setNewMemberBirthYear(e.target.value)}
                  placeholder="Birthday or Year (e.g. May 14, 1992)"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={newMemberBirthPlace}
                  onChange={(e) => setNewMemberBirthPlace(e.target.value)}
                  placeholder="Birthplace"
                  className={inputClass}
                />
              </div>
              <textarea
                rows={2}
                value={newMemberBio}
                onChange={(e) => setNewMemberBio(e.target.value)}
                placeholder="Short bio or note (optional)"
                className={`${inputClass} resize-none`}
              />
            </div>

            <button
              type="submit"
              disabled={!newMemberName.trim() || isSavingMember}
              className="w-full py-2.5 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 disabled:opacity-40"
            >
              {isSavingMember ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <UserPlus size={14} />
              )}
              Save to Family Tree
            </button>
          </form>
        </div>
      )}

      {/* FULLSCREEN PHOTO LIGHTBOX */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-[90] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxPhoto(null)}
            className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <X size={18} />
          </button>
          <img
            src={lightboxPhoto.url}
            alt={lightboxPhoto.caption || 'Family photo'}
            className="max-w-full max-h-[75vh] rounded-2xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          {(lightboxPhoto.caption || lightboxPhoto.year) && (
            <div className="mt-4 text-center text-white max-w-md">
              {lightboxPhoto.year && (
                <span className="text-xs font-black text-[#ff4d00] uppercase tracking-wider">
                  {lightboxPhoto.year}
                </span>
              )}
              {lightboxPhoto.caption && (
                <p className="text-sm font-semibold mt-0.5">{lightboxPhoto.caption}</p>
              )}
              {lightboxPhoto.uploadedBy && (
                <p className="text-[11px] text-white/50 mt-1">
                  Added by {lightboxPhoto.uploadedBy}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
