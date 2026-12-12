import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import {
  Sparkles,
  Search,
  Upload,
  Mic,
  Square,
  Play,
  X,
  GitBranch,
  MapPin,
  Calendar,
  ExternalLink,
  RotateCcw,
  Award,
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

  // Link relationships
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

  // Compute generation depth (BFS from roots)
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

  // Align spouses to the same generation
  list.forEach((p) => {
    p.spouseIds.forEach((sid) => {
      if (individuals[sid]) {
        const maxGen = Math.max(p.generation, individuals[sid].generation);
        p.generation = maxGen;
        individuals[sid].generation = maxGen;
      }
    });
  });

  return list.slice(0, 180); // Keep mobile WebGL silky smooth
}

function getEraFact(yearStr?: string): string {
  const y = parseInt(yearStr || '', 10);
  if (isNaN(y)) return 'Tap "Record a Memory" to preserve a story about their life.';
  if (y < 1930) return 'Born in the Roaring Twenties — jazz, radio broadcasts, and Model T roads.';
  if (y < 1946) return 'Born during the Great Depression & WWII era — a generation of grit and resilience.';
  if (y < 1965) return 'Born in the Post-War & Civil Rights era — Motown, spaceflight, and big dreams.';
  if (y < 1981) return 'Born in the 60s–70s — soul music, moon landings, and the dawn of personal computers.';
  if (y < 1997) return 'Born in the 80s–90s — hip-hop’s golden age, dial-up internet, and VHS tapes.';
  return 'Born in the Digital Generation — smartphones, streaming, and building the future.';
}

export default function FamilyTreeTab({
  ancestryTreeUrl = 'https://www.ancestry.com/',
}: FamilyTreeTabProps) {
  const [people, setPeople] = useState<TreePerson[]>(SAMPLE_MILLER_TREE);
  const [isCustomTree, setIsCustomTree] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>('I6');
  const [searchQuery, setSearchQuery] = useState('');
  const [localMemories, setLocalMemories] = useState<Record<string, string[]>>({});
  const [isRecording, setIsRecording] = useState(false);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const cameraTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));

  const peopleMap = useMemo(() => {
    const map: Record<string, TreePerson> = {};
    people.forEach((p) => (map[p.id] = p));
    return map;
  }, [people]);

  const selectedPerson = selectedId ? peopleMap[selectedId] || null : null;

  // Compute direct ancestors (gold) and descendants (cyan) of the selected person
  const { ancestorIds, descendantIds } = useMemo(() => {
    const anc = new Set<string>();
    const desc = new Set<string>();
    if (!selectedId || !peopleMap[selectedId]) {
      return { ancestorIds: anc, descendantIds: desc };
    }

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
    return { ancestorIds: anc, descendantIds: desc };
  }, [selectedId, peopleMap]);

  // Compute 3D constellation coordinates for every person
  const positions = useMemo(() => {
    const byGen: Record<number, TreePerson[]> = {};
    people.forEach((p) => {
      if (!byGen[p.generation]) byGen[p.generation] = [];
      byGen[p.generation].push(p);
    });

    const gens = Object.keys(byGen)
      .map(Number)
      .sort((a, b) => a - b);
    const midGen = (gens[0] + gens[gens.length - 1]) / 2 || 0;

    const coords: Record<string, THREE.Vector3> = {};
    gens.forEach((g) => {
      const group = byGen[g];
      const y = (midGen - g) * 5.2; // Older generations higher up
      const radius = Math.max(4.5, group.length * 1.45);
      group.forEach((p, idx) => {
        const angle = (idx / Math.max(1, group.length)) * Math.PI * 2;
        const x = group.length === 1 ? 0 : Math.cos(angle) * radius;
        const z = group.length === 1 ? 0 : Math.sin(angle) * radius;
        coords[p.id] = new THREE.Vector3(x, y, z);
      });
    });
    return coords;
  }, [people]);

  // Focus camera when selected person changes
  useEffect(() => {
    if (selectedId && positions[selectedId]) {
      cameraTargetRef.current.copy(positions[selectedId]);
    } else {
      cameraTargetRef.current.set(0, 0, 0);
    }
  }, [selectedId, positions]);

  // Build & animate the Three.js 3D Constellation
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070812, 0.014);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 200);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Ambient starfield background
    const starGeo = new THREE.BufferGeometry();
    const starCount = 450;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i++) {
      starPos[i] = (Math.random() - 0.5) * 90;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xcbd5e1,
      size: 0.14,
      transparent: true,
      opacity: 0.65,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const keyLight = new THREE.PointLight(0xfbbf24, 2, 60);
    keyLight.position.set(12, 18, 14);
    scene.add(keyLight);

    // Nodes & Connection Beams
    const nodeMeshes: THREE.Mesh[] = [];
    const sphereGeo = new THREE.SphereGeometry(0.62, 24, 24);
    const haloGeo = new THREE.RingGeometry(0.82, 0.96, 32);

    people.forEach((p) => {
      const pos = positions[p.id];
      if (!pos) return;

      const isSelected = p.id === selectedId;
      const isAnc = ancestorIds.has(p.id);
      const isDesc = descendantIds.has(p.id);
      const isBounty = !p.hasPhoto && !p.bio;

      let color = 0x64748b;
      if (isSelected) color = 0xffffff;
      else if (isAnc) color = 0xf59e0b; // Gold bloodline
      else if (isDesc) color = 0x22d3ee; // Cyan descendants
      else if (isBounty) color = 0xfb923c; // Amber bounty beacon

      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: isSelected ? 1.1 : isAnc || isDesc ? 0.65 : 0.25,
        roughness: 0.25,
        metalness: 0.2,
      });

      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.position.copy(pos);
      mesh.userData = { personId: p.id };
      if (isSelected) mesh.scale.setScalar(1.35);
      scene.add(mesh);
      nodeMeshes.push(mesh);

      if (isSelected || isBounty) {
        const haloMat = new THREE.MeshBasicMaterial({
          color: isSelected ? 0xfbbf24 : 0xff4d00,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: isSelected ? 0.85 : 0.45,
        });
        const halo = new THREE.Mesh(haloGeo, haloMat);
        halo.position.copy(pos);
        halo.userData = { isHalo: true };
        scene.add(halo);
      }

      // Draw parent -> child light beams
      p.parentIds.forEach((pid) => {
        const pPos = positions[pid];
        if (!pPos) return;
        const isGoldBeam =
          (p.id === selectedId && ancestorIds.has(pid)) ||
          (ancestorIds.has(p.id) && ancestorIds.has(pid));
        const isCyanBeam =
          (pid === selectedId && descendantIds.has(p.id)) ||
          (descendantIds.has(pid) && descendantIds.has(p.id));

        const lineGeo = new THREE.BufferGeometry().setFromPoints([pPos, pos]);
        const lineMat = new THREE.LineBasicMaterial({
          color: isGoldBeam ? 0xfbbf24 : isCyanBeam ? 0x22d3ee : 0x334155,
          transparent: true,
          opacity: isGoldBeam || isCyanBeam ? 0.9 : 0.3,
        });
        scene.add(new THREE.Line(lineGeo, lineMat));
      });
    });

    // Touch & Mouse Orbit Controls
    let theta = 0.6;
    let phi = 1.25;
    let radius = 22;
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
      theta -= dx * 0.007;
      phi = Math.max(0.25, Math.min(Math.PI - 0.25, phi - dy * 0.007));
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
      radius = Math.max(9, Math.min(45, radius + e.deltaY * 0.02));
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isDragging) theta += 0.0018;

      currentLookAt.lerp(cameraTargetRef.current, 0.06);
      camera.position.set(
        currentLookAt.x + radius * Math.sin(phi) * Math.sin(theta),
        currentLookAt.y + radius * Math.cos(phi),
        currentLookAt.z + radius * Math.sin(phi) * Math.cos(theta)
      );
      camera.lookAt(currentLookAt);

      // Keep halos facing the camera
      scene.children.forEach((obj) => {
        if (obj.userData?.isHalo) obj.lookAt(camera.position);
      });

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
  }, [people, positions, selectedId, ancestorIds, descendantIds]);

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

  const toggleRecordMemory = async () => {
    if (!selectedPerson) return;
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setLocalMemories((prev) => ({
          ...prev,
          [selectedPerson.id]: [...(prev[selectedPerson.id] || []), url],
        }));
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      alert('Microphone permission is needed to record a family memory.');
    }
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
              <Sparkles size={11} /> 3D Legacy Constellation
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-2">
              Millerites <span className="text-amber-400">Roots</span>
            </h1>
            <p className="text-xs text-white/60 mt-1">
              {isCustomTree
                ? `Loaded ${people.length} relatives from your Ancestry GEDCOM file.`
                : `Previewing ${people.length} Millerite stars • Import your Ancestry .ged file anytime.`}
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
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Descendants
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-400" /> {bountyCount} Missing Info
            </span>
          </div>
        </div>
      </div>

      {/* 3D INTERACTIVE CONSTELLATION VIEWPORT */}
      <div className="relative rounded-[32px] overflow-hidden border border-white/10 bg-[#070812] shadow-2xl">
        <div
          ref={mountRef}
          className="w-full h-[430px] sm:h-[520px] touch-none cursor-grab active:cursor-grabbing"
        />

        {/* Floating Controls Hint */}
        <div className="absolute top-3.5 left-3.5 px-3 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-[10px] font-bold text-white/75 pointer-events-none">
          Drag to orbit • Tap any star to trace bloodline
        </div>

        <button
          type="button"
          onClick={() => setSelectedId(null)}
          title="Reset camera"
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/10 text-white/80 flex items-center justify-center transition"
        >
          <RotateCcw size={14} />
        </button>

        {/* SELECTED ANCESTOR HOLOGRAPHIC DRAWER */}
        {selectedPerson && (
          <div className="absolute bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:bottom-4 sm:w-[360px] rounded-[24px] bg-[#101322]/92 backdrop-blur-xl border border-white/15 p-4 text-white shadow-2xl space-y-3">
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

            {/* Quick-Jump Connections */}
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

            {/* Living Voices Memory Capsule */}
            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={toggleRecordMemory}
                className={`flex-1 py-2 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition ${
                  isRecording
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'bg-[#D4B06A] hover:bg-[#e2c282] text-[#141210]'
                }`}
              >
                {isRecording ? <Square size={12} fill="currentColor" /> : <Mic size={13} />}
                {isRecording ? 'Stop Recording' : 'Record a Memory'}
              </button>

              {(localMemories[selectedPerson.id]?.length || 0) > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const list = localMemories[selectedPerson.id];
                    new Audio(list[list.length - 1]).play();
                  }}
                  className="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1"
                >
                  <Play size={12} fill="currentColor" /> Play ({localMemories[selectedPerson.id].length})
                </button>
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
