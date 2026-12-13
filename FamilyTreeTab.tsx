import React, { useEffect, useRef, useState, useMemo } from 'react';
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
  ZoomIn,
  ZoomOut,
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
  generation: number; // 0 = oldest (roots), higher = younger (canopy)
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

const CARD_W = 148;
const CARD_H = 192;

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

  // Pan & Zoom camera state for smooth linear navigation
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 0.88 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, tx: 0, ty: 0, moved: false });
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const bokehCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Interactive Story / Fact Composer State
  const [isAddingStory, setIsAddingStory] = useState(false);
  const [storyType, setStoryType] = useState<'story' | 'fact' | 'quote'>('story');
  const [storyText, setStoryText] = useState('');
  const [customStories, setCustomStories] = useState<Record<string, FamilyStory[]>>({});

  // Portrait Photo Upload State
  const [customPhotos, setCustomPhotos] = useState<Record<string, string>>({});
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  // Auto-load family-tree.ged from Supabase Storage backend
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

  // Load saved family stories & ancestor portraits from Supabase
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

  // Ambient Golden Bokeh & Stardust Canvas Background
  useEffect(() => {
    const canvas = bokehCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const orbs = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 8 + Math.random() * 28,
      vx: (Math.random() - 0.5) * 0.00018,
      vy: -0.00008 - Math.random() * 0.00015,
      alpha: 0.08 + Math.random() * 0.28,
      warm: Math.random() > 0.25,
    }));

    const sparkles = Array.from({ length: 75 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.025,
    }));

    const render = () => {
      animId = requestAnimationFrame(render);
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // Floating warm bokeh orbs
      for (const o of orbs) {
        o.x = (o.x + o.vx + 1) % 1;
        o.y = (o.y + o.vy + 1) % 1;
        const px = o.x * width;
        const py = o.y * height;
        const grad = ctx.createRadialGradient(px, py, 0, px, py, o.r);
        if (o.warm) {
          grad.addColorStop(0, `rgba(255, 224, 150, ${o.alpha})`);
          grad.addColorStop(0.55, `rgba(218, 165, 80, ${o.alpha * 0.45})`);
          grad.addColorStop(1, 'rgba(218, 165, 80, 0)');
        } else {
          grad.addColorStop(0, `rgba(255, 245, 220, ${o.alpha * 0.9})`);
          grad.addColorStop(1, 'rgba(255, 245, 220, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, o.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Twinkling stardust
      for (const s of sparkles) {
        s.phase += s.speed;
        const a = 0.2 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(254, 240, 199, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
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

  // Linear Tree Layout: oldest generation at bottom (roots), branching cleanly upward
  const { nodePositions, genRows, stageSize } = useMemo(() => {
    const byGen: Record<number, TreePerson[]> = {};
    people.forEach((p) => {
      if (!byGen[p.generation]) byGen[p.generation] = [];
      byGen[p.generation].push(p);
    });

    const gens = Object.keys(byGen)
      .map(Number)
      .sort((a, b) => a - b);

    const ROW_GAP = 275;
    const UNIT_GAP = 86;
    const SPOUSE_GAP = 22;
    const PAD_X = 220;
    const PAD_Y = 170;

    // Group each generation into spouse pairs or singles
    const genUnits: Record<number, TreePerson[][]> = {};
    let maxRowWidth = 960;

    gens.forEach((g) => {
      const placed = new Set<string>();
      const units: TreePerson[][] = [];
      byGen[g].forEach((p) => {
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
      genUnits[g] = units;

      const rowW = units.reduce(
        (acc, u, idx) =>
          acc +
          (u.length === 2 ? CARD_W * 2 + SPOUSE_GAP : CARD_W) +
          (idx > 0 ? UNIT_GAP : 0),
        0
      );
      if (rowW + PAD_X * 2 > maxRowWidth) maxRowWidth = rowW + PAD_X * 2;
    });

    const totalHeight = Math.max(720, (gens.length - 1) * ROW_GAP + CARD_H + PAD_Y * 2);
    const coords: Record<string, { x: number; y: number }> = {};
    const rows: { gen: number; y: number; label: string }[] = [];

    gens.forEach((g, gIdx) => {
      const units = genUnits[g];
      // Roots (gen 0) near the bottom, younger generations branching upward like a real tree
      const y = totalHeight - PAD_Y - CARD_H / 2 - gIdx * ROW_GAP;

      const rowW = units.reduce(
        (acc, u, idx) =>
          acc +
          (u.length === 2 ? CARD_W * 2 + SPOUSE_GAP : CARD_W) +
          (idx > 0 ? UNIT_GAP : 0),
        0
      );

      let cursorX = (maxRowWidth - rowW) / 2;
      units.forEach((u) => {
        if (u.length === 2) {
          coords[u[0].id] = { x: cursorX + CARD_W / 2, y };
          coords[u[1].id] = { x: cursorX + CARD_W + SPOUSE_GAP + CARD_W / 2, y };
          cursorX += CARD_W * 2 + SPOUSE_GAP + UNIT_GAP;
        } else {
          coords[u[0].id] = { x: cursorX + CARD_W / 2, y };
          cursorX += CARD_W + UNIT_GAP;
        }
      });

      const years = byGen[g]
        .map((p) => parseInt(p.birthYear || '', 10))
        .filter((n) => !isNaN(n));
      const era =
        years.length > 0 ? `${Math.floor(Math.min(...years) / 10) * 10}s` : '';
      rows.push({
        gen: g,
        y,
        label: era ? `Gen ${g + 1} • ${era}` : `Generation ${g + 1}`,
      });
    });

    return {
      nodePositions: coords,
      genRows: rows,
      stageSize: { width: maxRowWidth, height: totalHeight },
    };
  }, [people, peopleMap]);

  // Smoothly center viewport on a specific person or the whole tree
  const focusOnPerson = (personId: string | null, nextScale?: number) => {
    const vp = viewportRef.current;
    if (!vp) return;
    const vw = vp.clientWidth;
    const vh = vp.clientHeight;

    if (personId && nodePositions[personId]) {
      const pos = nodePositions[personId];
      const scale = nextScale ?? Math.max(0.82, Math.min(1.05, transform.scale));
      // Offset slightly left on desktop when drawer is open so the portrait stays visible
      const drawerOffsetX = vw >= 640 ? -150 : 0;
      const drawerOffsetY = vw < 640 ? -70 : 0;
      setTransform({
        x: vw / 2 - pos.x * scale + drawerOffsetX,
        y: vh / 2 - pos.y * scale + drawerOffsetY,
        scale,
      });
    } else {
      const fitScale = Math.min(
        0.95,
        Math.max(0.45, Math.min((vw - 40) / stageSize.width, (vh - 40) / stageSize.height))
      );
      setTransform({
        x: (vw - stageSize.width * fitScale) / 2,
        y: (vh - stageSize.height * fitScale) / 2,
        scale: fitScale,
      });
    }
  };

  // Auto-center when tree loads or fullscreen toggles
  useEffect(() => {
    const t = setTimeout(() => {
      focusOnPerson(selectedId, isFullscreen ? 0.92 : 0.72);
    }, 60);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageSize.width, stageSize.height, isFullscreen]);

  // Pointer Panning
  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button, input, textarea, form, a')) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      tx: transform.x,
      ty: transform.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragStartRef.current.moved = true;
    setTransform((prev) => ({
      ...prev,
      x: dragStartRef.current.tx + dx,
      y: dragStartRef.current.ty + dy,
    }));
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    const vp = viewportRef.current;
    if (!vp) return;
    const rect = vp.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const delta = e.deltaY < 0 ? 1.09 : 0.92;

    setTransform((prev) => {
      const nextScale = Math.max(0.35, Math.min(1.65, prev.scale * delta));
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        x: mx - (mx - prev.x) * ratio,
        y: my - (my - prev.y) * ratio,
      };
    });
  };

  const adjustZoom = (factor: number) => {
    const vp = viewportRef.current;
    if (!vp) return;
    const cx = vp.clientWidth / 2;
    const cy = vp.clientHeight / 2;
    setTransform((prev) => {
      const nextScale = Math.max(0.35, Math.min(1.65, prev.scale * factor));
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
      };
    });
  };

  const selectAndFocus = (id: string, openFull = false) => {
    setSelectedId(id);
    if (openFull) setIsFullscreen(true);
    setTimeout(() => focusOnPerson(id), 40);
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

  // Precompute golden branch SVG paths
  const { parentPaths, spouseLinks } = useMemo(() => {
    const pPaths: { id: string; d: string; highlight: 'gold' | 'cyan' | 'dim' }[] = [];
    const sLinks: { id: string; x1: number; y1: number; x2: number; y2: number; active: boolean }[] = [];
    const seenSpouses = new Set<string>();

    people.forEach((p) => {
      const childPos = nodePositions[p.id];
      if (!childPos) return;

      // Spouse golden heart links
      p.spouseIds.forEach((sid) => {
        const key = [p.id, sid].sort().join('-');
        if (seenSpouses.has(key) || !nodePositions[sid]) return;
        seenSpouses.add(key);
        const sPos = nodePositions[sid];
        const active =
          p.id === selectedId ||
          sid === selectedId ||
          (ancestorIds.has(p.id) && ancestorIds.has(sid));
        sLinks.push({
          id: key,
          x1: childPos.x,
          y1: childPos.y,
          x2: sPos.x,
          y2: sPos.y,
          active,
        });
      });

      // Parent -> Child flowing golden tree vines
      p.parentIds.forEach((pid) => {
        const parentPos = nodePositions[pid];
        if (!parentPos) return;

        const isGold =
          (p.id === selectedId && ancestorIds.has(pid)) ||
          (ancestorIds.has(p.id) && ancestorIds.has(pid));
        const isCyan =
          (pid === selectedId && descendantIds.has(p.id)) ||
          (descendantIds.has(pid) && descendantIds.has(p.id));

        const x1 = parentPos.x;
        const y1 = parentPos.y - CARD_H / 2 + 8;
        const x2 = childPos.x;
        const y2 = childPos.y + CARD_H / 2 - 8;
        const midY = (y1 + y2) / 2;

        pPaths.push({
          id: `${pid}-${p.id}`,
          d: `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`,
          highlight: isGold ? 'gold' : isCyan ? 'cyan' : 'dim',
        });
      });
    });

    return { parentPaths: pPaths, spouseLinks: sLinks };
  }, [people, nodePositions, selectedId, ancestorIds, descendantIds]);

  return (
    <div className="animate-in fade-in duration-500 max-w-5xl mx-auto relative z-10 space-y-5">
      {/* Compact Header Card (Hidden in Fullscreen) */}
      {!isFullscreen && (
        <div className="bg-[#070B18] border border-amber-400/20 text-white rounded-[32px] p-5 sm:p-7 shadow-2xl relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-56 h-56 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />
          <div className="flex flex-wrap items-center justify-between gap-3 relative z-10">
            <div>
              <span className="inline-flex items-center gap-1.5 bg-amber-400/15 border border-amber-400/30 text-amber-300 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
                <Sparkles size={11} /> Golden Legacy Tree
              </span>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-2">
                Millerites <span className="text-amber-400">Roots</span>
              </h1>
              <p className="text-xs text-white/60 mt-1">
                {isCustomTree
                  ? `Exploring ${people.length} relatives across ${genRows.length} generations.`
                  : `Previewing ${people.length} Millerite portraits across ${genRows.length} generations.`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#F3D27A] hover:brightness-110 text-[#141210] text-xs font-black uppercase tracking-wider transition active:scale-95 shadow-lg shadow-amber-500/20"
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

      {/* IMMERSIVE GOLDEN BRANCH TREE VIEWPORT */}
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onWheel={handleWheel}
        className={
          isFullscreen
            ? 'fixed inset-0 z-50 overflow-hidden select-none touch-none'
            : 'relative h-[500px] sm:h-[580px] rounded-[32px] overflow-hidden border border-amber-400/20 shadow-2xl select-none touch-none'
        }
        style={{
          background:
            'radial-gradient(ellipse at 50% 85%, #161d36 0%, #090d1e 50%, #03050d 100%)',
          cursor: isDragging ? 'grabbing' : 'grab',
        }}
      >
        {/* Live Floating Golden Bokeh & Stardust Canvas */}
        <canvas
          ref={bokehCanvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Pan & Zoom Transform Stage */}
        <div
          style={{
            width: stageSize.width,
            height: stageSize.height,
            transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
            transformOrigin: '0 0',
            transition: isDragging ? 'none' : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="relative will-change-transform"
        >
          {/* Subtle Generation Tier Labels on the Left */}
          {genRows.map((row) => (
            <div
              key={row.gen}
              style={{ top: row.y - 14, left: 28 }}
              className="absolute flex items-center gap-2 pointer-events-none"
            >
              <span className="px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/25 text-amber-200/80 text-[10px] font-black uppercase tracking-widest backdrop-blur-sm">
                {row.label}
              </span>
            </div>
          ))}

          {/* Glowing Golden Tree Branches SVG */}
          <svg
            width={stageSize.width}
            height={stageSize.height}
            className="absolute inset-0 pointer-events-none overflow-visible"
          >
            <defs>
              <filter id="gold-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <linearGradient id="vine-gold" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#FDE68A" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#FEF3C7" />
              </linearGradient>
              <linearGradient id="vine-cyan" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#67E8F9" />
                <stop offset="100%" stopColor="#22D3EE" />
              </linearGradient>
            </defs>

            {/* Spouse Links */}
            {spouseLinks.map((s) => (
              <line
                key={s.id}
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                stroke={s.active ? '#F472B6' : 'rgba(251, 191, 36, 0.45)'}
                strokeWidth={s.active ? 3 : 2}
                strokeDasharray={s.active ? undefined : '5 5'}
                filter={s.active ? 'url(#gold-glow)' : undefined}
              />
            ))}

            {/* Parent -> Child Glowing Branches */}
            {parentPaths.map((path) => {
              const stroke =
                path.highlight === 'gold'
                  ? 'url(#vine-gold)'
                  : path.highlight === 'cyan'
                  ? 'url(#vine-cyan)'
                  : 'rgba(251, 191, 36, 0.35)';
              const width = path.highlight === 'dim' ? 2 : 3.5;

              return (
                <g key={path.id}>
                  <path
                    d={path.d}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={width}
                    strokeLinecap="round"
                    filter="url(#gold-glow)"
                  />
                  {/* Soft stardust shimmer dots along highlighted branches */}
                  {path.highlight !== 'dim' && (
                    <path
                      d={path.d}
                      fill="none"
                      stroke="#FFFBEB"
                      strokeWidth={1.5}
                      strokeDasharray="2 14"
                      strokeLinecap="round"
                      opacity={0.85}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Ornate Gold-Framed Portrait Cards */}
          {people.map((p) => {
            const pos = nodePositions[p.id];
            if (!pos) return null;

            const photoUrl = customPhotos[p.id] || p.photoUrl;
            const isSelected = p.id === selectedId;
            const isAnc = ancestorIds.has(p.id);
            const isDesc = descendantIds.has(p.id);
            const isSpouse = spouseIds.has(p.id);

            const frameRing = isSelected
              ? 'border-[#FFE082] shadow-[0_0_32px_rgba(251,191,36,0.65)] scale-[1.06] z-20'
              : isAnc
              ? 'border-amber-400/90 shadow-[0_0_22px_rgba(251,191,36,0.4)] z-10'
              : isDesc
              ? 'border-cyan-400/90 shadow-[0_0_22px_rgba(34,211,238,0.38)] z-10'
              : isSpouse
              ? 'border-pink-400/90 shadow-[0_0_22px_rgba(244,114,182,0.38)] z-10'
              : 'border-[#B68D40]/75 shadow-[0_10px_28px_rgba(0,0,0,0.65)] hover:border-amber-300';

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  if (!dragStartRef.current.moved) selectAndFocus(p.id);
                }}
                style={{
                  left: pos.x - CARD_W / 2,
                  top: pos.y - CARD_H / 2,
                  width: CARD_W,
                  height: CARD_H,
                }}
                className={`absolute rounded-[18px] p-[5px] bg-gradient-to-b from-[#DFC078] via-[#9E7732] to-[#5E4316] border-2 transition-all duration-300 text-left group ${frameRing}`}
              >
                {/* Inner Matting & Portrait */}
                <div className="w-full h-full rounded-[12px] bg-[#0B0F1D] overflow-hidden flex flex-col border border-black/60">
                  <div className="relative flex-1 bg-gradient-to-b from-[#1E253B] to-[#0E1324] overflow-hidden flex items-center justify-center">
                    {photoUrl ? (
                      <img
                        src={photoUrl}
                        alt={p.name}
                        className="w-full h-full object-cover sepia-[0.15] contrast-[1.05] group-hover:sepia-0 transition-all duration-500"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-amber-200/70">
                        <span className="text-3xl font-serif font-black tracking-tight">
                          {p.name
                            .split(' ')
                            .map((w) => w[0])
                            .slice(0, 2)
                            .join('')}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
                  </div>

                  {/* Gold Nameplate Footer */}
                  <div className="px-2 py-2 bg-[#0B0F1D] text-center border-t border-amber-400/20">
                    <p className="text-[11px] font-bold text-amber-50 truncate leading-tight">
                      {p.name}
                    </p>
                    <p className="text-[9px] font-semibold text-amber-300/80 mt-0.5 truncate">
                      {p.birthYear
                        ? `${p.birthYear}${p.deathYear ? ` – ${p.deathYear}` : ''}`
                        : `Gen ${p.generation + 1}`}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* TOP IMMERSIVE HUD BAR */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none z-30">
          <div className="relative w-52 sm:w-72 pointer-events-auto">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-200/60" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find a relative..."
              className="w-full bg-black/65 backdrop-blur-md border border-amber-400/25 rounded-full pl-8 pr-3 py-2 text-xs text-white placeholder:text-white/45 focus:outline-none focus:border-amber-400"
            />
            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 bg-[#0f1324]/95 backdrop-blur-xl border border-amber-400/25 rounded-2xl shadow-2xl overflow-hidden z-40">
                {searchResults.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      selectAndFocus(p.id);
                      setSearchQuery('');
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-xs hover:bg-white/10 flex items-center justify-between text-white"
                  >
                    <span className="font-bold">{p.name}</span>
                    <span className="text-[10px] text-amber-300/75">
                      {p.birthYear || `Gen ${p.generation + 1}`}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={() => adjustZoom(1.2)}
              title="Zoom in"
              className="w-9 h-9 rounded-full bg-black/65 hover:bg-black/90 backdrop-blur-md border border-white/15 text-white/90 flex items-center justify-center transition"
            >
              <ZoomIn size={14} />
            </button>
            <button
              type="button"
              onClick={() => adjustZoom(0.84)}
              title="Zoom out"
              className="w-9 h-9 rounded-full bg-black/65 hover:bg-black/90 backdrop-blur-md border border-white/15 text-white/90 flex items-center justify-center transition"
            >
              <ZoomOut size={14} />
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedId(null);
                focusOnPerson(null);
              }}
              title="Fit whole tree"
              className="w-9 h-9 rounded-full bg-black/65 hover:bg-black/90 backdrop-blur-md border border-white/15 text-white/90 flex items-center justify-center transition"
            >
              <RotateCcw size={14} />
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen((v) => !v)}
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F3D27A] hover:brightness-110 text-[#141210] text-[11px] font-black uppercase tracking-wider shadow-lg transition"
            >
              {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
            </button>
          </div>
        </div>

        {/* FLOATING LEGEND PILL */}
        <div className="hidden sm:flex absolute bottom-4 left-4 items-center gap-3 px-3.5 py-2 rounded-full bg-black/60 backdrop-blur-md border border-amber-400/20 text-[10px] font-bold text-white/80 pointer-events-none z-20">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400" /> Ancestors</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-pink-400" /> Spouse</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-cyan-400" /> Descendants</span>
        </div>

        {/* SELECTED RELATIVE RICH STORIES, FACTS & PORTRAIT DRAWER */}
        {selectedPerson && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className={`absolute bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:bottom-4 sm:w-[390px] z-30 ${
              isFullscreen ? 'max-h-[70vh] sm:max-h-[82vh]' : 'max-h-[68%]'
            } rounded-[26px] bg-[#0b0f1e]/94 backdrop-blur-2xl border border-amber-400/25 text-white shadow-2xl flex flex-col overflow-hidden`}
          >
            {/* Drawer Header */}
            <div className="p-4 pb-3 border-b border-white/10 flex items-start justify-between gap-3 shrink-0">
              <div className="flex items-start gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  disabled={isUploadingPhoto}
                  title="Upload or change portrait"
                  className="relative w-14 h-14 rounded-2xl overflow-hidden bg-white/10 border-2 border-amber-400/50 shrink-0 group flex items-center justify-center shadow-lg"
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
                      ? 'Change Portrait'
                      : 'Upload Portrait'}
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

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 custom-scrollbar">
              <div className="space-y-1.5">
                {selectedPerson.bio && (
                  <p className="text-xs text-white/90 leading-relaxed">{selectedPerson.bio}</p>
                )}
                <p className="text-[11px] text-amber-200/80 bg-amber-400/10 border border-amber-400/20 rounded-xl px-3 py-2">
                  ✨ {getEraFact(selectedPerson.birthYear)}
                </p>
              </div>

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
                          {ev.detail && <span className="text-white/75"> — {ev.detail}</span>}
                          {ev.place && (
                            <p className="text-[11px] text-white/55 truncate mt-0.5">{ev.place}</p>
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
                      <Send size={12} /> Save to Tree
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
                      onClick={() => selectAndFocus(pid)}
                      className="px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-200 text-[10px] font-bold hover:bg-amber-400/25 transition"
                    >
                      ↓ {peopleMap[pid].name}
                    </button>
                  ) : null
                )}
                {selectedPerson.spouseIds.map((sid) =>
                  peopleMap[sid] ? (
                    <button
                      key={sid}
                      type="button"
                      onClick={() => selectAndFocus(sid)}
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
                      onClick={() => selectAndFocus(cid)}
                      className="px-2.5 py-1 rounded-full bg-cyan-400/15 border border-cyan-400/30 text-cyan-200 text-[10px] font-bold hover:bg-cyan-400/25 transition"
                    >
                      ↑ {peopleMap[cid].name}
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
              <GitBranch size={14} className="text-[#ff4d00]" /> Tap Any Relative to Jump There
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
                  onClick={() => selectAndFocus(p.id, true)}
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
