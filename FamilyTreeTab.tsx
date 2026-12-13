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
  Award,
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
  generation: number; // 0 = oldest, higher = younger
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

// GEDCOM (.ged) parser extracting relationships, notes, residences, life events & sources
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

    // Top-level Source records (0 @S1@ SOUR)
    if (currentType === 'SOUR' && currentId) {
      if (level === 1 && tag === 'TITL') {
        currentSubTag = 'TITL';
        sourceTitles[currentId] = value.trim();
      } else if (level === 2 && currentSubTag === 'TITL' && (tag === 'CONT' || tag === 'CONC')) {
        sourceTitles[currentId] += (tag === 'CONT' ? ' ' : '') + value;
      }
      continue;
    }

    // Top-level Shared Note records (0 @N1@ NOTE)
    if (currentType === 'NOTE' && currentId) {
      if (level === 1 && (tag === 'CONT' || tag === 'CONC')) {
        sharedNotes[currentId] += (tag === 'CONT' ? '\n' : '') + value;
      }
      continue;
    }

    // Individual records (0 @I1@ INDI)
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

  // Resolve @S...@ source titles and @N...@ shared notes onto each person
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

  // Link family relationships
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

  // Compute generation depth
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

// Circular portrait orb sprite for stars that have an uploaded photo
function createPortraitSprite(
  photoUrl: string,
  ringColor: string,
  isSelected: boolean
): THREE.Sprite {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const drawFrame = (img?: HTMLImageElement) => {
    ctx.clearRect(0, 0, size, size);
    const center = size / 2;
    const radius = size / 2 - 14;

    ctx.save();
    ctx.shadowColor = ringColor;
    ctx.shadowBlur = isSelected ? 22 : 14;
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.restore();

    if (img) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(center, center, radius - 4, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      const scale = Math.max((radius * 2) / img.width, (radius * 2) / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      ctx.drawImage(img, center - drawW / 2, center - drawH / 2, drawW, drawH);
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.strokeStyle = isSelected ? '#ffffff' : ringColor;
    ctx.lineWidth = isSelected ? 10 : 7;
    ctx.stroke();

    texture.needsUpdate = true;
  };

  drawFrame();

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => drawFrame(img);
  img.src = photoUrl;

  const mat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  const scale = isSelected ? 2.15 : 1.65;
  sprite.scale.set(scale, scale, 1);
  return sprite;
}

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

  ctx.fillStyle = isSelected ? 'rgba(15, 23, 42, 0.94)' : 'rgba(7, 10, 22, 0.75)';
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

  ctx.textAlign = 'center';
  ctx.fillStyle = isSelected ? '#ffffff' : '#e2e8f0';
  ctx.font = `700 ${isSelected ? 24 : 21}px system-ui, -apple-system, sans-serif`;
  const shortName = name.length > 22 ? name.slice(0, 20) + '…' : name;
  ctx.fillText(shortName, canvas.width / 2, years ? 46 : 56);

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
  supabase,
  userId,
  ancestryTreeUrl = 'https://www.ancestry.com/',
}: FamilyTreeTabProps) {
  const [people, setPeople] = useState<TreePerson[]>(SAMPLE_MILLER_TREE);
  const [isCustomTree, setIsCustomTree] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>('I1');
  const [searchQuery, setSearchQuery] = useState('');

  // Interactive Story / Fact Composer State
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
  const orbitRef = useRef({ theta: 0.55, phi: 1.22, radius: 26 });

  // Auto-load family-tree.ged from Supabase Storage backend
  useEffect(() => {
    const loadTreeFromBackend = async () => {
      if (!supabase) return;
      try {
        const { data, error } = await supabase.storage
          .from('family-tree')
          .download('family-tree.ged');

        if (error || !data) return;

        const text = await data.text();
        if (!text.includes('0 HEAD')) return;

        const parsed = parseGedcom(text);
        if (parsed.length > 0) {
          setPeople(parsed);
          setSelectedId(parsed[0].id);
          setIsCustomTree(true);
        }
      } catch (err) {
        console.error('Failed to load family tree from backend:', err);
      }
    };

    loadTreeFromBackend();
  }, [supabase]);

  // Load saved family stories & ancestor portraits from Supabase (if tables exist)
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

  // Escape key exits fullscreen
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

  const selectedPerson = selectedId ? peopleMap[selectedId] || null : null;
  const selectedPhotoUrl = selectedPerson
    ? customPhotos[selectedPerson.id] || selectedPerson.photoUrl || null
    : null;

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
      const y = (midGen - g) * 6.4;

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
          const tangentX = -Math.sin(baseAngle);
          const tangentZ = Math.cos(baseAngle);
          const offset = 1.45;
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

  // Build & animate the 3D Space Timeline
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040611, 0.011);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 260);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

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
    scene.add(createStarLayer(800, 150, 0.12, 0x94a3b8, 0.55));
    scene.add(createStarLayer(240, 120, 0.22, 0xfef3c7, 0.78));

    const nebulaTexBlue = createGlowTexture('rgba(34, 211, 238, 0.14)');
    const nebulaTexGold = createGlowTexture('rgba(245, 158, 11, 0.12)');
    const neb1 = new THREE.Sprite(new THREE.SpriteMaterial({ map: nebulaTexBlue, transparent: true, depthWrite: false }));
    neb1.position.set(-18, -8, -28);
    neb1.scale.set(44, 44, 1);
    scene.add(neb1);

    const neb2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: nebulaTexGold, transparent: true, depthWrite: false }));
    neb2.position.set(16, 12, -26);
    neb2.scale.set(40, 40, 1);
    scene.add(neb2);

    scene.add(new THREE.AmbientLight(0xdbeafe, 0.65));
    const sunLight = new THREE.PointLight(0xfde68a, 2.2, 90);
    sunLight.position.set(16, 24, 18);
    scene.add(sunLight);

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

    const nodeMeshes: THREE.Mesh[] = [];
    const sphereGeo = new THREE.SphereGeometry(0.58, 28, 28);
    const hitGeo = new THREE.SphereGeometry(0.95, 16, 16);
    const starGlowGold = createGlowTexture('rgba(251, 191, 36, 0.75)');
    const starGlowCyan = createGlowTexture('rgba(34, 211, 238, 0.75)');
    const starGlowRose = createGlowTexture('rgba(244, 114, 182, 0.75)');
    const starGlowWhite = createGlowTexture('rgba(255, 255, 255, 0.9)');
    const starGlowDim = createGlowTexture('rgba(148, 163, 184, 0.4)');

    const drawnSpousePairs = new Set<string>();

    people.forEach((p) => {
      const pos = positions[p.id];
      if (!pos) return;

      const photoUrl = customPhotos[p.id] || p.photoUrl;
      const isSelected = p.id === selectedId;
      const isAnc = ancestorIds.has(p.id);
      const isDesc = descendantIds.has(p.id);
      const isSpouse = spouseIds.has(p.id);
      const isBounty = !photoUrl && !p.hasPhoto && !p.bio;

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

      const corona = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowMap,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      corona.position.copy(pos);
      corona.scale.setScalar(
        photoUrl
          ? isSelected ? 3.8 : 2.8
          : isSelected ? 3.2 : isAnc || isDesc || isSpouse ? 2.4 : 1.7
      );
      scene.add(corona);

      if (photoUrl) {
        const portraitSprite = createPortraitSprite(photoUrl, hexStr, isSelected);
        portraitSprite.position.copy(pos);
        scene.add(portraitSprite);

        const hitMesh = new THREE.Mesh(
          hitGeo,
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
        );
        hitMesh.position.copy(pos);
        hitMesh.userData = { personId: p.id };
        scene.add(hitMesh);
        nodeMeshes.push(hitMesh);
      } else {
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
      }

      const years = p.birthYear
        ? `${p.birthYear}${p.deathYear ? `–${p.deathYear}` : ''}`
        : '';
      const labelSprite = createNameSprite(p.name, years, hexStr, isSelected);
      labelSprite.position.set(pos.x, pos.y - (photoUrl ? 1.48 : 1.15), pos.z);
      scene.add(labelSprite);

      p.spouseIds.forEach((sid) => {
        const pairKey = [p.id, sid].sort().join('-');
        if (drawnSpousePairs.has(pairKey) || !positions[sid]) return;
        drawnSpousePairs.add(pairKey);

        const isHighlightedSpouse =
          p.id === selectedId ||
          sid === selectedId ||
          (ancestorIds.has(p.id) && ancestorIds.has(sid));

        const spGeo = new THREE.BufferGeometry().setFromPoints([pos, positions[sid]]);
        const spMat = new THREE.LineBasicMaterial({
          color: isHighlightedSpouse ? 0xf472b6 : 0x64748b,
          transparent: true,
          opacity: isHighlightedSpouse ? 0.95 : 0.45,
        });
        scene.add(new THREE.Line(spGeo, spMat));
      });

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
      orbitRef.current.theta -= dx * 0.0065;
      orbitRef.current.phi = Math.max(
        0.28,
        Math.min(Math.PI - 0.28, orbitRef.current.phi - dy * 0.0065)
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
        const hits = raycaster.intersectObjects(nodeMeshes);
        if (hits.length > 0) {
          const hitId = hits[0].object.userData.personId;
          if (hitId) {
            setSelectedId(hitId);
            setIsFullscreen(true);
          }
        }
      }
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitRef.current.radius = Math.max(
        10,
        Math.min(55, orbitRef.current.radius + e.deltaY * 0.025)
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
      if (!isDragging) orbitRef.current.theta += 0.0014;

      const { theta, phi, radius } = orbitRef.current;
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
  }, [people, positions, genRings, selectedId, ancestorIds, descendantIds, spouseIds, customPhotos, isFullscreen]);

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
      author: 'Family Member',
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
  const bountyCount = people.filter(
    (p) => !customPhotos[p.id] && !p.photoUrl && !p.hasPhoto && !p.bio
  ).length;

  return (
    <div className="animate-in fade-in duration-500 max-w-5xl mx-auto relative z-10 space-y-5">
      {/* Compact Header Card (Hidden when in Fullscreen) */}
      {!isFullscreen && (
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
                  : `Previewing ${people.length} Millerite stars • Tap any star to explore or upload a portrait.`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#D4B06A] hover:bg-[#e2c282] text-[#141210] text-xs font-black uppercase tracking-wider transition active:scale-95 shadow-lg"
              >
                <Maximize2 size={14} /> Fullscreen
              </button>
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

      {/* 3D INTERACTIVE SPACE TIMELINE VIEWPORT */}
      <div
        className={
          isFullscreen
            ? 'fixed inset-0 z-50 bg-[#040611] flex flex-col'
            : 'relative rounded-[32px] overflow-hidden border border-white/10 bg-[#040611] shadow-2xl'
        }
      >
        <div
          ref={mountRef}
          className={
            isFullscreen
              ? 'w-full h-full touch-none cursor-grab active:cursor-grabbing'
              : 'w-full h-[460px] sm:h-[540px] touch-none cursor-grab active:cursor-grabbing'
          }
        />

        {/* TOP IMMERSIVE HUD BAR */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none">
          <div className="relative w-52 sm:w-72 pointer-events-auto">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Fly to a relative..."
              className="w-full bg-black/60 backdrop-blur-md border border-white/15 rounded-full pl-8 pr-3 py-2 text-xs text-white placeholder:text-white/45 focus:outline-none focus:border-amber-400"
            />
            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 bg-[#0f1324]/95 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl overflow-hidden z-30">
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
                    <span className="text-[10px] text-white/50">{p.birthYear || `Gen ${p.generation + 1}`}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              title="Reset view"
              className="w-9 h-9 rounded-full bg-black/60 hover:bg-black/85 backdrop-blur-md border border-white/15 text-white/85 flex items-center justify-center transition"
            >
              <RotateCcw size={14} />
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen((v) => !v)}
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-[#D4B06A] hover:bg-[#e2c282] text-[#141210] text-[11px] font-black uppercase tracking-wider shadow-lg transition"
            >
              {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
            </button>
          </div>
        </div>

        {/* FLOATING LEGEND PILL */}
        <div className="hidden sm:flex absolute bottom-4 left-4 items-center gap-3 px-3.5 py-2 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-[10px] font-bold text-white/75 pointer-events-none">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400" /> Ancestors</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-pink-400" /> Spouse</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-cyan-400" /> Descendants</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-orange-400" /> {bountyCount} Missing Info</span>
        </div>

        {/* SELECTED RELATIVE RICH STORIES, FACTS & PORTRAIT DRAWER */}
        {selectedPerson && (
          <div
            className={`absolute bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:bottom-4 sm:w-[400px] ${
              isFullscreen ? 'max-h-[72vh] sm:max-h-[82vh]' : 'max-h-[65%]'
            } rounded-[26px] bg-[#0b0f1e]/92 backdrop-blur-2xl border border-white/15 text-white shadow-2xl flex flex-col overflow-hidden`}
          >
            {/* Drawer Header with Portrait Upload Trigger */}
            <div className="p-4 pb-3 border-b border-white/10 flex items-start justify-between gap-3 shrink-0">
              <div className="flex items-start gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  disabled={isUploadingPhoto}
                  title="Upload or change portrait"
                  className="relative w-14 h-14 rounded-2xl overflow-hidden bg-white/10 border border-amber-400/40 shrink-0 group flex items-center justify-center shadow-lg"
                >
                  {selectedPhotoUrl ? (
                    <img
                      src={selectedPhotoUrl}
                      alt={selectedPerson.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-lg font-black text-amber-300">
                      {selectedPerson.name?.[0] || 'M'}
                    </span>
                  )}
                  <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    {isUploadingPhoto ? (
                      <Loader2 size={16} className="animate-spin text-amber-300" />
                    ) : (
                      <Camera size={16} className="text-white" />
                    )}
                  </div>
                  {!selectedPhotoUrl && !isUploadingPhoto && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-tl-lg bg-[#D4B06A] text-[#141210] flex items-center justify-center">
                      <Camera size={11} />
                    </span>
                  )}
                </button>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base sm:text-lg font-black truncate">{selectedPerson.name}</h2>
                    {!selectedPhotoUrl && !selectedPerson.bio && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-500/20 border border-orange-400/40 text-orange-300 text-[9px] font-black uppercase">
                        <Award size={10} /> Bounty
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/65 mt-1">
                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold">
                      Gen {selectedPerson.generation + 1}
                    </span>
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
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    disabled={isUploadingPhoto}
                    className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 hover:text-amber-200 transition"
                  >
                    <Camera size={11} />
                    {isUploadingPhoto
                      ? 'Uploading portrait...'
                      : selectedPhotoUrl
                      ? 'Change 3D Portrait'
                      : 'Upload 3D Portrait'}
                  </button>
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

            {/* Scrollable Body: Bio, Facts, Events, Notes, Sources, Stories & Connections */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 custom-scrollbar">
              {/* Bio & Era Context */}
              <div className="space-y-1.5">
                {selectedPerson.bio && (
                  <p className="text-xs text-white/90 leading-relaxed">
                    {selectedPerson.bio}
                  </p>
                )}
                <p className="text-[11px] text-amber-200/80 bg-amber-400/10 border border-amber-400/20 rounded-xl px-3 py-2">
                  ✨ {getEraFact(selectedPerson.birthYear)}
                </p>
              </div>

              {/* Key Facts & Traits */}
              {activeFacts.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-black uppercase tracking-wider text-white/45 flex items-center gap-1">
                    <Star size={10} className="text-amber-400" /> Known Facts
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeFacts.map((fact, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-full bg-white/[0.08] border border-white/10 text-[11px] font-semibold text-white/90"
                      >
                        {fact}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Life Events & Residences (from Ancestry GEDCOM) */}
              {selectedPerson.events && selectedPerson.events.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-black uppercase tracking-wider text-white/45 flex items-center gap-1">
                    <Clock size={10} className="text-amber-400" /> Life Timeline & Residences
                  </p>
                  <div className="space-y-1.5">
                    {selectedPerson.events.map((ev, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-xs flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <span className="font-bold text-white/95">{ev.type}</span>
                          {ev.detail && (
                            <span className="text-white/75"> — {ev.detail}</span>
                          )}
                          {ev.place && (
                            <p className="text-[11px] text-white/55 truncate mt-0.5">
                              {ev.place}
                            </p>
                          )}
                        </div>
                        {ev.date && (
                          <span className="text-[10px] font-bold text-amber-300 shrink-0">
                            {ev.date}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Profile Notes (from Ancestry GEDCOM) */}
              {selectedPerson.notes && selectedPerson.notes.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-black uppercase tracking-wider text-white/45 flex items-center gap-1">
                    <FileText size={10} className="text-cyan-400" /> Archive Notes
                  </p>
                  <div className="space-y-1.5">
                    {selectedPerson.notes.map((note, idx) => (
                      <p
                        key={idx}
                        className="text-xs text-white/80 leading-relaxed whitespace-pre-wrap bg-white/[0.05] border border-white/10 rounded-xl p-2.5"
                      >
                        {note}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* Record Citations / Sources (from Ancestry GEDCOM) */}
              {selectedPerson.sources && selectedPerson.sources.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-black uppercase tracking-wider text-white/45">
                    Historical Sources ({selectedPerson.sources.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPerson.sources.slice(0, 8).map((src, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10 text-[10px] text-white/70"
                      >
                        {src}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Family Stories & Quotes */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-black uppercase tracking-wider text-white/45 flex items-center gap-1">
                    <BookOpen size={10} className="text-cyan-400" /> Stories & Quotes ({narrativeStories.length})
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsAddingStory((v) => !v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#D4B06A]/20 hover:bg-[#D4B06A]/35 text-amber-300 text-[10px] font-black uppercase transition"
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
                              ? 'bg-[#D4B06A] text-[#141210]'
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
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-amber-400 resize-none"
                    />
                    <button
                      type="submit"
                      disabled={!storyText.trim()}
                      className="w-full py-2 rounded-xl bg-[#D4B06A] hover:bg-[#e2c282] text-[#141210] text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 disabled:opacity-40"
                    >
                      <Send size={12} /> Save to Star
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
                        className="p-3 rounded-2xl bg-white/[0.05] border border-white/10 space-y-1"
                      >
                        <p
                          className={`text-xs leading-relaxed ${
                            st.type === 'quote' ? 'italic text-amber-200' : 'text-white/85'
                          }`}
                        >
                          {st.text}
                        </p>
                        <p className="text-[10px] text-white/40 font-semibold">
                          — {st.author} • {st.createdAt}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick-Jump Relationship Links */}
              <div className="pt-2 border-t border-white/10 flex flex-wrap gap-1.5">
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
          </div>
        )}
      </div>

      {/* Generation Strip (Shown below preview when not in Fullscreen) */}
      {!isFullscreen && (
        <div className="bg-white/85 backdrop-blur-2xl border border-white rounded-[28px] p-4 sm:p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-slate-900 font-black uppercase tracking-wider text-xs flex items-center gap-2">
              <GitBranch size={14} className="text-[#ff4d00]" /> Tap Any Star to Launch Fullscreen
            </h3>
            <span className="text-[10px] font-bold text-slate-400">
              {people.length} Family Members
            </span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
            {people.map((p) => {
              const active = p.id === selectedId;
              const thumb = customPhotos[p.id] || p.photoUrl;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(p.id);
                    setIsFullscreen(true);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-[#1C1C2E] text-amber-400 shadow-md'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {thumb && (
                    <img src={thumb} alt="" className="w-4 h-4 rounded-full object-cover" />
                  )}
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
