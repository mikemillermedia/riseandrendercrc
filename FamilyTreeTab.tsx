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

export default function FamilyTreeTab({
  supabase,
  userId,
  ancestryTreeUrl = 'https://www.ancestry.com/',
}: FamilyTreeTabProps) {
  const [people, setPeople] = useState<TreePerson[]>(SAMPLE_MILLER_TREE);
  const [viewMode, setViewMode] = useState<'tree' | 'cards'>('tree');
  const [isDarkGlass, setIsDarkGlass] = useState<boolean>(true);
  const [loggedInUserName, setLoggedInUserName] = useState<string>('');
  const [focusId, setFocusId] = useState<string>('I7');
  const [infoTab, setInfoTab] = useState<'overview' | 'records' | 'stories'>('overview');
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [swipeFeedback, setSwipeFeedback] = useState<string | null>(null);

  // Story / Fact Composer State
  const [isAddingStory, setIsAddingStory] = useState(false);
  const [storyType, setStoryType] = useState<'story' | 'fact' | 'quote'>('story');
  const [storyText, setStoryText] = useState('');
  const [customStories, setCustomStories] = useState<Record<string, FamilyStory[]>>({});

  // Portrait Photo Upload State
  const [customPhotos, setCustomPhotos] = useState<Record<string, string>>({});
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const photoInputRef = useRef<HTMLInputElement | null>(null);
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

    // Pick the deepest ancestor branch so "View Earlier Generations" never hits a dead end if another branch goes further back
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

  const navigateToPerson = (id: string, feedback?: string) => {
    setFocusId(id);
    setInfoTab('overview');
    if (feedback) {
      setSwipeFeedback(feedback);
      setTimeout(() => setSwipeFeedback(null), 950);
    }
  };

  // Home button: return to logged-in user (or tree root) in 3-Gen Tree view
  const handleGoHome = () => {
    const homeId = loggedInPersonId || people[0]?.id;
    if (homeId) setFocusId(homeId);
    setViewMode('tree');
    setInfoTab('overview');
    setShowSearch(false);
  };

  // Touch Swipe Gestures for Stacked Cards Mode (with pull-to-refresh protection)
  const handleCardTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: Date.now(),
    };
  };

  const handleCardTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.touches.length !== 1) return;
    const dy = e.touches[0].clientY - touchStartRef.current.y;
    const scroller = cardScrollRef.current;
    const atTop = !scroller || scroller.scrollTop <= 0;
    if (dy > 10 && atTop && e.cancelable) {
      e.preventDefault();
    }
  };

  const handleCardTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    const elapsed = Date.now() - touchStartRef.current.time;
    touchStartRef.current = null;

    if (elapsed > 700) return;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    // Horizontal Swipe: Left = Siblings, Right = Spouse (or Sibling)
    if (absX > 65 && absX > absY * 1.35) {
      if (dx < 0 && siblings.length > 0) {
        navigateToPerson(siblings[0].id, `← ${siblings[0].name}`);
      } else if (dx > 0 && spouses.length > 0) {
        navigateToPerson(spouses[0].id, `→ ${spouses[0].name}`);
      } else if (dx > 0 && siblings.length > 0) {
        navigateToPerson(siblings[siblings.length - 1].id, `→ ${siblings[siblings.length - 1].name}`);
      }
      return;
    }

    // Vertical Swipe: Only trigger if card scroll is at top/bottom edge
    const scroller = cardScrollRef.current;
    const atTop = !scroller || scroller.scrollTop <= 2;
    const atBottom =
      !scroller || scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4;

    if (absY > 85 && absY > absX * 1.5) {
      if (dy < 0 && atBottom && parents.length > 0) {
        navigateToPerson(parents[0].id, `↑ ${parents[0].name}`);
      } else if (dy > 0 && atTop && children.length > 0) {
        navigateToPerson(children[0].id, `↓ ${children[0].name}`);
      }
    }
  };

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
        await supabase.from('family_tree_photos').upsert(
          [{ person_id: personId, photo_url: publicUrl, uploaded_by: userId || null }],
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

    if (supabase && userId) {
      await supabase.from('family_tree_stories').insert([
        {
          person_id: focusPerson.id,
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
  const recordCount = focusPerson
    ? (focusPerson.events?.length || 0) +
      (focusPerson.notes?.length || 0) +
      (focusPerson.sources?.length || 0)
    : 0;

  // Theme tokens for Dark Glass vs Light Glass
  const glassCard = isDarkGlass
    ? 'bg-white/[0.08] border-white/20 text-white shadow-[0_24px_60px_rgba(0,0,0,0.55)]'
    : 'bg-white/65 border-white/90 text-slate-900 shadow-[0_20px_50px_rgba(15,23,42,0.08)]';

  const glassSub = isDarkGlass
    ? 'bg-white/[0.07] border-white/15 text-white'
    : 'bg-white/60 border-slate-200/80 text-slate-900';

  const glassPill = isDarkGlass
    ? 'bg-white/[0.1] hover:bg-white/[0.18] border-white/15 text-white'
    : 'bg-white/75 hover:bg-white border-slate-200/90 text-slate-800 shadow-sm';

  const mutedText = isDarkGlass ? 'text-white/60' : 'text-slate-500';
  const subtleText = isDarkGlass ? 'text-white/45' : 'text-slate-400';

  // Compact 3-Gen Tree card (supports compact grandparent mode & spouse cue)
  const renderTreeNodeCard = (
    person: TreePerson,
    options?: { isFeatured?: boolean; isCompact?: boolean; isSpouseCard?: boolean }
  ) => {
    const { isFeatured = false, isCompact = false, isSpouseCard = false } = options || {};
    const photo = customPhotos[person.id] || person.photoUrl;
    const isMe = person.id === loggedInPersonId;
    const isFocused = person.id === focusPerson?.id;
    const relLabel = loggedInPersonId
      ? getRelationshipLabel(loggedInPersonId, person.id, peopleMap)
      : null;

    return (
      <button
        key={person.id}
        type="button"
        onClick={() => {
          if (isFocused) {
            setViewMode('cards');
          } else {
            // Re-center 3-Gen Tree on tapped person (shows their own parents)
            setFocusId(person.id);
          }
        }}
        className={`relative flex flex-col items-center text-center backdrop-blur-2xl border transition-all duration-300 active:scale-[0.97] w-full ${
          isCompact
            ? 'rounded-[18px] p-2'
            : isFeatured
            ? 'rounded-[24px] p-3.5 sm:p-4'
            : 'rounded-[22px] p-3'
        } ${
          isFocused
            ? isDarkGlass
              ? 'bg-white/[0.14] border-[#ff4d00]/80 text-white shadow-[0_0_28px_rgba(255,77,0,0.28)]'
              : 'bg-white/85 border-[#ff4d00] text-slate-900 shadow-[0_12px_32px_rgba(255,77,0,0.18)]'
            : `${glassCard} hover:scale-[1.02]`
        }`}
      >
        {isMe && (
          <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-full bg-[#ff4d00] text-white text-[8px] font-black uppercase tracking-wider shadow">
            YOU
          </span>
        )}

        <div
          className={`${
            isCompact
              ? 'w-9 h-9 text-xs mb-1.5'
              : isFeatured
              ? 'w-14 h-14 sm:w-16 sm:h-16 text-base mb-2'
              : 'w-12 h-12 text-sm mb-2'
          } rounded-full overflow-hidden flex items-center justify-center font-black shrink-0 ${
            isFocused
              ? isDarkGlass
                ? 'ring-2 ring-[#ff4d00] bg-[#ff4d00]/20 text-white'
                : 'ring-2 ring-[#ff4d00] bg-[#ff4d00]/15 text-slate-900'
              : isDarkGlass
              ? 'ring-2 ring-white/25 bg-white/10 text-white'
              : 'ring-2 ring-white bg-slate-200/80 text-slate-700'
          }`}
        >
          {photo ? (
            <img src={photo} alt={person.name} className="w-full h-full object-cover" />
          ) : (
            getInitials(person.name)
          )}
        </div>

        <p
          className={`${
            isCompact ? 'text-[10px]' : 'text-xs sm:text-sm'
          } font-black tracking-tight leading-tight line-clamp-2`}
        >
          {person.name}
        </p>

        {relLabel && !isMe && !isCompact && (
          <span className="mt-1 px-2 py-0.5 rounded-full bg-[#ff4d00]/15 text-[#ff4d00] text-[9px] font-extrabold truncate max-w-full">
            {relLabel}
          </span>
        )}

        <p
          className={`${
            isCompact ? 'text-[9px]' : 'text-[10px]'
          } font-semibold mt-0.5 truncate max-w-full ${mutedText}`}
        >
          {person.birthYear
            ? `${person.birthYear}${person.deathYear ? `–${person.deathYear}` : ''}`
            : `Gen ${person.generation + 1}`}
        </p>

        {isFocused && (
          <span className="mt-1.5 inline-flex items-center px-2 py-0.5 rounded-full bg-white/10 text-[8px] font-extrabold uppercase tracking-wider opacity-85">
            Tap for Card
          </span>
        )}

        {isSpouseCard && person.parentIds.length > 0 && (
          <span className="mt-1.5 inline-flex items-center px-2 py-0.5 rounded-full bg-[#ff4d00]/15 text-[#ff4d00] text-[8px] font-extrabold uppercase tracking-wider">
            Tap for Parents
          </span>
        )}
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
      {/* Hidden Portrait File Input */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handlePortraitUpload}
      />

      {/* CLEAN SUB-TOOLBAR (Sits safely below Hub Top Bar) */}
      <header
        className={`shrink-0 px-4 py-2.5 border-b backdrop-blur-2xl flex items-center justify-between gap-2 z-30 ${
          isDarkGlass
            ? 'bg-black/25 border-white/10 text-white'
            : 'bg-white/55 border-slate-200/70 text-slate-900'
        }`}
      >
        {/* Left: Mode Pill Switcher (Cards vs 3-Gen Tree) */}
        <div
          className={`inline-flex items-center p-1 rounded-full border backdrop-blur-xl shrink-0 ${
            isDarkGlass ? 'bg-white/[0.08] border-white/15' : 'bg-slate-200/70 border-white'
          }`}
        >
          <button
            type="button"
            onClick={() => setViewMode('cards')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition ${
              viewMode === 'cards'
                ? 'bg-[#ff4d00] text-white shadow'
                : isDarkGlass
                ? 'text-white/70 hover:text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers size={12} /> Cards
          </button>
          <button
            type="button"
            onClick={() => setViewMode('tree')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition ${
              viewMode === 'tree'
                ? 'bg-[#ff4d00] text-white shadow'
                : isDarkGlass
                ? 'text-white/70 hover:text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GitBranch size={12} /> 3-Gen Tree
          </button>
        </div>

        {/* Right: Home, Dark/Light Glass Toggle, Search */}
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

      {/* MAIN SCROLLABLE CONTENT (Extra bottom safe zone + overscroll-none) */}
      <main className="flex-1 overflow-y-auto overscroll-none px-4 pt-5 pb-44 custom-scrollbar">
        {/* ======================== VIEW 1: 3-GEN TREE ======================== */}
        {viewMode === 'tree' && focusPerson && (
          <div className="max-w-lg mx-auto flex flex-col items-center">
            {/* Step Up to Earlier Generations */}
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

            {/* TIERS 1 & 2: GRANDPARENTS CONNECTED DIRECTLY TO EACH PARENT */}
            {parents.length > 0 && (
              <div className="w-full flex flex-col items-center">
                <div
                  className={`w-full grid gap-3 ${
                    parents.length === 2 ? 'grid-cols-2' : 'grid-cols-1 max-w-[200px]'
                  }`}
                >
                  {parents.map((par) => {
                    const parParents = par.parentIds
                      .map((id) => peopleMap[id])
                      .filter(Boolean)
                      .slice(0, 2);

                    return (
                      <div key={par.id} className="flex flex-col items-center">
                        {/* This Parent's Own Parents (Grandparents) */}
                        {parParents.length > 0 && (
                          <div className="w-full flex flex-col items-center">
                            <div
                              className={`w-full grid gap-1.5 ${
                                parParents.length === 2 ? 'grid-cols-2' : 'grid-cols-1 max-w-[110px]'
                              }`}
                            >
                              {parParents.map((gp) =>
                                renderTreeNodeCard(gp, { isCompact: true })
                              )}
                            </div>

                            {/* Branch Connector: Grandparents -> This Parent */}
                            {parParents.length === 2 ? (
                              <div className="w-1/2 h-4 border-x-2 border-b-2 border-white/30 rounded-b-lg" />
                            ) : null}
                            <div className="w-0.5 h-4 bg-white/35" />
                          </div>
                        )}

                        {/* Parent Card */}
                        {renderTreeNodeCard(par)}
                      </div>
                    );
                  })}
                </div>

                {/* Branch Connector: Parents -> Focused Person */}
                {parents.length === 2 && (
                  <div className="w-1/2 h-5 border-x-2 border-b-2 border-[#ff4d00]/75 rounded-b-xl" />
                )}

                {/* Vertical Line Landing Directly on Focused Person (left column if spouse exists, centered if solo) */}
                <div className="w-full grid grid-cols-2 gap-3">
                  {spouses[0] ? (
                    <div className="flex justify-center">
                      <div className="w-0.5 h-7 bg-gradient-to-b from-[#ff4d00] to-[#ff4d00]/50" />
                    </div>
                  ) : (
                    <div className="col-span-2 flex justify-center">
                      <div className="w-0.5 h-7 bg-gradient-to-b from-[#ff4d00] to-[#ff4d00]/50" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TIER 3: FOCUSED PERSON + SPOUSE (Side-by-side with Heart Link) */}
            <div className="w-full flex flex-col items-center">
              {spouses[0] ? (
                <div className="w-full grid grid-cols-2 gap-3 relative items-stretch">
                  {/* Horizontal Marriage Line + Heart between Spouses */}
                  <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex items-center justify-center">
                    <div className="w-7 h-7 rounded-full bg-[#ff4d00] text-white flex items-center justify-center shadow-lg ring-4 ring-black/30">
                      <Heart size={12} fill="currentColor" />
                    </div>
                  </div>

                  {/* Left: Focused Person (directly under their parents' line) */}
                  <div className="flex">{renderTreeNodeCard(focusPerson, { isFeatured: true })}</div>

                  {/* Right: Spouse (tap to switch tree to their own parents) */}
                  <div className="flex">{renderTreeNodeCard(spouses[0], { isSpouseCard: true })}</div>
                </div>
              ) : (
                <div className="w-full max-w-[215px]">
                  {renderTreeNodeCard(focusPerson, { isFeatured: true })}
                </div>
              )}

              {/* Siblings Quick-Switch Pills */}
              {siblings.length > 0 && (
                <div className="flex flex-wrap justify-center items-center gap-1.5 mt-4">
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
                </div>
              )}
            </div>

            {/* Step Down to Children */}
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
          <div className="max-w-md mx-auto relative pt-5">
            {swipeFeedback && (
              <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-full bg-[#ff4d00] text-white text-xs font-black shadow-xl animate-in fade-in zoom-in-95 duration-150">
                {swipeFeedback}
              </div>
            )}

            {/* Visual Stack of Translucent Glass Cards Behind the Front Card */}
            <div
              className={`pointer-events-none absolute top-0 left-8 right-8 h-16 rounded-t-[32px] border backdrop-blur-md transition-all ${
                isDarkGlass ? 'bg-white/[0.03] border-white/10' : 'bg-white/30 border-white/50'
              }`}
            />
            <div
              className={`pointer-events-none absolute top-2.5 left-4 right-4 h-16 rounded-t-[34px] border backdrop-blur-lg transition-all ${
                isDarkGlass ? 'bg-white/[0.05] border-white/15' : 'bg-white/45 border-white/70'
              }`}
            />

            {/* FRONT LIQUID-GLASS CARD (Swipeable + Tappable + Pull-to-Refresh Safe) */}
            <div
              onTouchStart={handleCardTouchStart}
              onTouchMove={handleCardTouchMove}
              onTouchEnd={handleCardTouchEnd}
              className={`relative rounded-[36px] border backdrop-blur-3xl overflow-hidden overscroll-none flex flex-col transition-all duration-300 ${glassCard}`}
            >
              {/* Top Profile Header */}
              <div className="px-5 pt-5 pb-4 flex flex-col items-center text-center">
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border mb-4 text-[11px] font-bold ${glassSub}`}
                >
                  {focusPerson.id === loggedInPersonId ? (
                    <>
                      <span className="px-2 py-0.5 rounded-full bg-[#ff4d00] text-white text-[9px] font-black uppercase">
                        YOU
                      </span>
                      <span>Logged In</span>
                    </>
                  ) : (
                    <>
                      <span className="w-2 h-2 rounded-full bg-[#ff4d00]" />
                      <span>{relationshipToViewer || `Generation ${focusPerson.generation + 1}`}</span>
                    </>
                  )}
                </div>

                {/* Circular Portrait with Upload Trigger */}
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  disabled={isUploadingPhoto}
                  title="Tap to upload or change photo"
                  className="relative w-24 h-24 rounded-full overflow-hidden mb-3.5 group ring-4 ring-[#ff4d00]/35 shadow-xl flex items-center justify-center bg-black/15"
                >
                  {focusPhotoUrl ? (
                    <img
                      src={focusPhotoUrl}
                      alt={focusPerson.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-3xl font-black">{getInitials(focusPerson.name)}</span>
                  )}
                  <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    {isUploadingPhoto ? (
                      <Loader2 size={20} className="animate-spin text-white" />
                    ) : (
                      <Camera size={20} className="text-white" />
                    )}
                  </div>
                </button>

                <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                  {focusPerson.name}
                </h1>
                <p className={`text-xs sm:text-sm font-semibold mt-1 ${mutedText}`}>
                  {[
                    focusPerson.birthYear
                      ? `${focusPerson.birthYear}${focusPerson.deathYear ? ` – ${focusPerson.deathYear}` : ''}`
                      : null,
                    focusPerson.birthPlace,
                  ]
                    .filter(Boolean)
                    .join(' • ') || `Generation ${focusPerson.generation + 1}`}
                </p>

                {/* Segmented Pill Tabs */}
                <div
                  className={`mt-4 w-full grid grid-cols-3 p-1 rounded-full border ${
                    isDarkGlass ? 'bg-black/25 border-white/10' : 'bg-slate-200/65 border-white'
                  }`}
                >
                  {(['overview', 'records', 'stories'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setInfoTab(tab)}
                      className={`py-1.5 rounded-full text-xs font-extrabold transition ${
                        infoTab === tab
                          ? 'bg-white text-slate-900 shadow'
                          : isDarkGlass
                          ? 'text-white/70 hover:text-white'
                          : 'text-slate-600 hover:text-slate-900'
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
              </div>

              {/* Scrollable Card Body */}
              <div
                ref={cardScrollRef}
                className="px-5 pb-5 max-h-[52vh] overflow-y-auto overscroll-contain space-y-4 custom-scrollbar"
              >
                {infoTab === 'overview' && (
                  <>
                    <div className="text-center space-y-2">
                      {focusPerson.bio && (
                        <p className="text-xs sm:text-sm font-medium leading-relaxed opacity-90">
                          {focusPerson.bio}
                        </p>
                      )}
                      {activeFacts.length > 0 && (
                        <div className="flex flex-wrap justify-center gap-1.5">
                          {activeFacts.map((fact, idx) => (
                            <span
                              key={idx}
                              className={`px-2.5 py-1 rounded-full border text-[11px] font-bold ${glassSub}`}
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

                    {/* 4-Way Swipe & Tap Navigation Grid */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className={`p-3 rounded-2xl border space-y-2 ${glassSub}`}>
                        <p className={`text-[9px] font-black uppercase tracking-wider flex items-center gap-1 ${mutedText}`}>
                          <ChevronUp size={11} className="text-[#ff4d00]" /> Swipe Up: Parents
                        </p>
                        {parents.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {parents.map((par) => (
                              <button
                                key={par.id}
                                type="button"
                                onClick={() => navigateToPerson(par.id, `↑ ${par.name}`)}
                                className={`px-2.5 py-1 rounded-full border text-[11px] font-bold truncate max-w-full transition ${glassPill}`}
                              >
                                {par.name.split(' ')[0]}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className={`text-[11px] italic ${subtleText}`}>None listed</p>
                        )}
                      </div>

                      <div className={`p-3 rounded-2xl border space-y-2 ${glassSub}`}>
                        <p className={`text-[9px] font-black uppercase tracking-wider flex items-center gap-1 ${mutedText}`}>
                          <ChevronDown size={11} className="text-[#ff4d00]" /> Swipe Down: Children
                        </p>
                        {children.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {children.map((ch) => (
                              <button
                                key={ch.id}
                                type="button"
                                onClick={() => navigateToPerson(ch.id, `↓ ${ch.name}`)}
                                className={`px-2.5 py-1 rounded-full border text-[11px] font-bold truncate max-w-full transition ${glassPill}`}
                              >
                                {ch.name.split(' ')[0]}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className={`text-[11px] italic ${subtleText}`}>None listed</p>
                        )}
                      </div>

                      <div className={`p-3 rounded-2xl border space-y-2 ${glassSub}`}>
                        <p className={`text-[9px] font-black uppercase tracking-wider flex items-center gap-1 ${mutedText}`}>
                          <ChevronLeft size={11} className="text-[#ff4d00]" /> Swipe Left: Siblings
                        </p>
                        {siblings.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {siblings.slice(0, 3).map((sib) => (
                              <button
                                key={sib.id}
                                type="button"
                                onClick={() => navigateToPerson(sib.id, `← ${sib.name}`)}
                                className={`px-2.5 py-1 rounded-full border text-[11px] font-bold truncate max-w-full transition ${glassPill}`}
                              >
                                {sib.name.split(' ')[0]}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className={`text-[11px] italic ${subtleText}`}>None listed</p>
                        )}
                      </div>

                      <div className={`p-3 rounded-2xl border space-y-2 ${glassSub}`}>
                        <p className={`text-[9px] font-black uppercase tracking-wider flex items-center gap-1 ${mutedText}`}>
                          <ChevronRight size={11} className="text-[#ff4d00]" /> Swipe Right: Spouse
                        </p>
                        {spouses.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {spouses.map((sp) => (
                              <button
                                key={sp.id}
                                type="button"
                                onClick={() => navigateToPerson(sp.id, `→ ${sp.name}`)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-bold truncate max-w-full transition ${glassPill}`}
                              >
                                <Heart size={9} fill="currentColor" className="text-[#ff4d00]" />
                                {sp.name.split(' ')[0]}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className={`text-[11px] italic ${subtleText}`}>None listed</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setInfoTab('records')}
                        className={`py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${glassPill}`}
                      >
                        <FileText size={13} className="text-[#ff4d00]" /> View Records
                      </button>
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        className={`py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${glassPill}`}
                      >
                        <Camera size={13} className="text-[#ff4d00]" /> {focusPhotoUrl ? 'Change Photo' : 'Add Photo'}
                      </button>
                    </div>
                  </>
                )}

                {infoTab === 'records' && (
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className={`p-3 rounded-2xl border ${glassSub}`}>
                        <p className={`text-[9px] font-black uppercase tracking-wider ${subtleText}`}>
                          Birth
                        </p>
                        <p className="text-sm font-black mt-0.5">
                          {focusPerson.birthYear || 'Unknown'}
                        </p>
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
                          {focusPerson.deathYear ? `Passed ${focusPerson.deathYear}` : 'Living / Unlisted'}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <p className={`text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${subtleText}`}>
                        <Clock size={11} className="text-[#ff4d00]" /> Life Events & Residences
                      </p>
                      {focusPerson.events && focusPerson.events.length > 0 ? (
                        <div className="space-y-1.5">
                          {focusPerson.events.map((ev, idx) => (
                            <div
                              key={idx}
                              className={`px-3.5 py-2.5 rounded-2xl border text-xs flex items-start justify-between gap-2 ${glassSub}`}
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
                        <p className={`text-xs italic ${subtleText}`}>No life events listed in file.</p>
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
                        Historical Sources ({focusPerson.sources?.length || 0})
                      </p>
                      {focusPerson.sources && focusPerson.sources.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {focusPerson.sources.map((src, idx) => (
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
                        <BookOpen size={11} className="text-[#ff4d00]" /> Family Stories & Quotes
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
                          className={`w-full rounded-xl p-2.5 text-xs border focus:outline-none focus:border-[#ff4d00] resize-none ${
                            isDarkGlass
                              ? 'bg-black/35 border-white/15 text-white placeholder:text-white/40'
                              : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400'
                          }`}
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
                          <div key={st.id} className={`p-3.5 rounded-2xl border space-y-1 ${glassSub}`}>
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
    </div>
  );
}
