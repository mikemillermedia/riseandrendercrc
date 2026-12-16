import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Mic,
  MapPin,
  Search,
  Play,
  Pause,
  Calendar,
  FileCheck2,
  CheckCircle2,
  Plus,
  X,
  Sparkles,
  Building2,
  User,
  Camera,
  Link2,
  Clock,
  ShieldCheck,
  PenTool,
  Trash2,
  ArrowLeft,
  Sun,
  Moon,
  Lock,
  Send,
  Radio,
  Headphones,
} from 'lucide-react';

// Swap this anytime once you lock in the official brand name
const BRAND_NAME = 'PROJECT TABLE';

export type MemberRole = 'Host' | 'Guest' | 'Creative' | 'Studio Host';

export interface PodcastProfile {
  id: string;
  name: string;
  role: MemberRole;
  secondaryRoles?: MemberRole[];
  city: string;
  showName?: string;
  rssUrl?: string;
  headline: string;
  bio: string;
  testimonyHook: string;
  lanes: string[];
  vibes: string[];
  talkingPoints: string[];
  inPersonDfw: boolean;
  readyThisWeek: boolean;
  photoUrl?: string;
  micCheckUrl?: string;
  micCheckDuration?: string;
  badges?: string[];
}

export interface DfwNeedPost {
  id: string;
  authorName: string;
  authorRole: MemberRole;
  city: string;
  title: string;
  details: string;
  timeframe: string;
  tag: string;
  createdAt: string;
}

export interface DfwStudio {
  id: string;
  name: string;
  city: string;
  type: 'Church Media Room' | 'Creator Studio' | 'Partner Space';
  mics: number;
  videoCameras: number;
  rateLabel: string;
  availability: string;
  photoUrl?: string;
}

export interface EpisodeBooking {
  id: string;
  partnerId: string;
  partnerName: string;
  partnerRole: MemberRole;
  partnerHeadline: string;
  partnerCity: string;
  partnerPhotoUrl?: string;
  showTitle: string;
  dateLabel: string;
  format: 'In-Person (DFW)' | 'Remote';
  status: 'Confirmed' | 'Pending';
  prepQuestions: string[];
  talkingPoints: string[];
  bio: string;
  releaseSigned: boolean;
  releaseSignedAt?: string;
  releaseSignatureDataUrl?: string;
  clipLinks: { label: string; url: string }[];
}

const DFW_CITIES = [
  'Dallas, TX',
  'Fort Worth, TX',
  'Arlington, TX',
  'Irving, TX',
  'Frisco, TX',
  'Plano, TX',
  'Grand Prairie, TX',
  'Mansfield, TX',
  'McKinney, TX',
];

const FAITH_LANES = [
  'Faith & Entrepreneurship',
  'Testimony & Story',
  'Culture & Apologetics',
  'Marriage & Family',
  'Creative Arts & Media',
  'Leadership & Ministry',
  'Youth & Young Adults',
  'Worship & Music',
];

const SHOW_VIBES = [
  'Raw & Unfiltered',
  'Deep-Dive Interview',
  'Devotional & Encouraging',
  'Comedy & Culture',
  'Storytelling',
];

const INITIAL_MY_PROFILE: PodcastProfile = {
  id: 'me-sandbox',
  name: 'Rise & Render Founder',
  role: 'Host',
  secondaryRoles: ['Creative'],
  city: 'Arlington, TX',
  showName: 'Rise & Render Sessions',
  headline: 'Host & Creative Director • Faith, Media & Building',
  bio: 'Building faith-driven media, visual storytelling, and podcast experiences across Dallas–Fort Worth.',
  testimonyHook: 'How stepping out in obedience turned a side creative passion into a kingdom platform.',
  lanes: ['Faith & Entrepreneurship', 'Creative Arts & Media', 'Culture & Apologetics'],
  vibes: ['Raw & Unfiltered', 'Deep-Dive Interview'],
  talkingPoints: [
    'Building faith-based brands that look modern',
    'Creating media with excellence in DFW',
    'Balancing family, calling, and entrepreneurship',
  ],
  inPersonDfw: true,
  readyThisWeek: true,
  micCheckDuration: '0:28',
  badges: ['Verified DFW', 'Great Audio'],
};

const SAMPLE_PROFILES: PodcastProfile[] = [
  {
    id: 'p1',
    name: 'Marcus Vance',
    role: 'Host',
    secondaryRoles: ['Guest'],
    city: 'Arlington, TX',
    showName: 'Faith & Culture Pod',
    headline: 'Host • Faith & Culture Pod',
    bio: 'Weekly conversations with Christian founders, artists, and pastors shaping culture in North Texas.',
    testimonyHook: 'Walking away from corporate burnout to launch a faith-centered media studio.',
    lanes: ['Faith & Entrepreneurship', 'Culture & Apologetics', 'Creative Arts & Media'],
    vibes: ['Raw & Unfiltered', 'Deep-Dive Interview'],
    talkingPoints: [
      'Navigating culture without losing conviction',
      'Podcast growth through local DFW community',
      'Faith-driven leadership in the marketplace',
    ],
    inPersonDfw: true,
    readyThisWeek: true,
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    micCheckDuration: '0:30',
    badges: ['In-Person Studio', 'Shared Episode'],
  },
  {
    id: 'p2',
    name: 'Hannah Brooks',
    role: 'Guest',
    secondaryRoles: ['Creative'],
    city: 'Dallas, TX',
    headline: 'Speaker, Author & Youth Creative',
    bio: 'Author of two devotionals for young creatives and frequent speaker at DFW women’s and youth conferences.',
    testimonyHook: 'Finding creative freedom after years of perfectionism and comparison.',
    lanes: ['Testimony & Story', 'Youth & Young Adults', 'Creative Arts & Media'],
    vibes: ['Devotional & Encouraging', 'Storytelling'],
    talkingPoints: [
      'Overcoming creative imposter syndrome through faith',
      'Discipling Gen Z creators online',
      'Turning personal testimony into books & talks',
    ],
    inPersonDfw: true,
    readyThisWeek: true,
    photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    micCheckDuration: '0:27',
    badges: ['Showed Up Prepared', 'Great Audio'],
  },
  {
    id: 'p3',
    name: 'Jordan Hayes',
    role: 'Guest',
    secondaryRoles: ['Creative'],
    city: 'Fort Worth, TX',
    headline: 'Indie Filmmaker & Storyteller',
    bio: 'Director and cinematographer producing faith-rooted documentaries and short films in Fort Worth.',
    testimonyHook: 'Why Christian filmmaking needs honesty and visual craft more than clichés.',
    lanes: ['Creative Arts & Media', 'Faith & Entrepreneurship', 'Testimony & Story'],
    vibes: ['Deep-Dive Interview', 'Storytelling'],
    talkingPoints: [
      'Faith in independent filmmaking',
      'DFW storytelling & local crew building',
      'Visual excellence as worship',
    ],
    inPersonDfw: true,
    readyThisWeek: false,
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    micCheckDuration: '0:30',
    badges: ['Verified DFW', 'Showed Up Prepared'],
  },
  {
    id: 'p4',
    name: 'Caleb & Maya Sterling',
    role: 'Host',
    city: 'Frisco, TX',
    showName: 'Built Together Podcast',
    headline: 'Co-Hosts • Marriage, Family & Business',
    bio: 'Husband-and-wife duo hosting honest conversations on building a strong home while scaling businesses.',
    testimonyHook: 'Surviving a tough financial season early in marriage and rebuilding with faith.',
    lanes: ['Marriage & Family', 'Faith & Entrepreneurship', 'Leadership & Ministry'],
    vibes: ['Raw & Unfiltered', 'Comedy & Culture'],
    talkingPoints: [
      'Working with your spouse without burning out',
      'Raising grounded kids in a digital world',
      'Open to podcast trailer swaps & co-hosted episodes',
    ],
    inPersonDfw: true,
    readyThisWeek: true,
    photoUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=600&q=80',
    micCheckDuration: '0:29',
    badges: ['Cross-Promo Friendly'],
  },
];

const SAMPLE_NEEDS: DfwNeedPost[] = [
  {
    id: 'n1',
    authorName: 'Marcus Vance',
    authorRole: 'Host',
    city: 'Arlington, TX',
    title: 'Need a Christian filmmaker or editor this Thursday',
    details: 'Had a last-minute reschedule for a 45-min in-person video podcast. Studio is ready, 2 Shure SM7Bs + 4K cameras.',
    timeframe: 'Thu • 2:00 PM',
    tag: 'Last-Minute Guest',
    createdAt: '2h ago',
  },
  {
    id: 'n2',
    authorName: 'Hannah Brooks',
    authorRole: 'Guest',
    city: 'Dallas, TX',
    title: 'Launching my new devotional in January — booking DFW shows',
    details: 'Available for in-person or remote interviews covering faith, creativity, and young adults. Full press kit ready.',
    timeframe: 'Next 3 Weeks',
    tag: 'Guest Available',
    createdAt: '5h ago',
  },
  {
    id: 'n3',
    authorName: 'Caleb & Maya Sterling',
    authorRole: 'Host',
    city: 'Frisco, TX',
    title: 'Looking for 2 DFW faith podcasts for a feed/trailer swap',
    details: 'We average 1.8k downloads/episode in marriage & entrepreneurship. Let’s cross-promote before the new year.',
    timeframe: 'Flexible',
    tag: 'Cross-Promo Swap',
    createdAt: '1d ago',
  },
];

const SAMPLE_STUDIOS: DfwStudio[] = [
  {
    id: 'st1',
    name: 'Rise & Render Creative Suite',
    city: 'Arlington, TX',
    type: 'Creator Studio',
    mics: 4,
    videoCameras: 3,
    rateLabel: 'Member Access',
    availability: 'Tue–Sat',
  },
  {
    id: 'st2',
    name: 'Trinity Media Commons',
    city: 'Irving, TX',
    type: 'Church Media Room',
    mics: 4,
    videoCameras: 2,
    rateLabel: 'Free for Vetted Members',
    availability: 'Mon–Thu Daytime',
  },
  {
    id: 'st3',
    name: 'Foundry Sound Loft',
    city: 'Fort Worth, TX',
    type: 'Partner Space',
    mics: 3,
    videoCameras: 3,
    rateLabel: '$55 / hr',
    availability: 'Daily',
  },
];

const INITIAL_BOOKINGS: EpisodeBooking[] = [
  {
    id: 'b1',
    partnerId: 'p3',
    partnerName: 'Jordan Hayes',
    partnerRole: 'Guest',
    partnerHeadline: 'Indie Filmmaker & Storyteller',
    partnerCity: 'Fort Worth, TX',
    partnerPhotoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    showTitle: 'Rise & Render Sessions — Ep. 14',
    dateLabel: 'Thu • 2:00 PM CST',
    format: 'In-Person (DFW)',
    status: 'Confirmed',
    bio: 'Director and cinematographer producing faith-rooted documentaries and short films in Fort Worth.',
    talkingPoints: [
      'Faith in independent filmmaking',
      'DFW storytelling & local crew building',
      'Visual excellence as worship',
    ],
    prepQuestions: [
      'How does your faith shape the way you frame and direct independent films?',
      'What sparked your latest Fort Worth documentary project?',
      'What advice would you give a young Christian creative just starting out?',
    ],
    releaseSigned: false,
    clipLinks: [],
  },
];

function computeMatchScore(me: PodcastProfile, other: PodcastProfile): number {
  let score = 62;
  const sharedLanes = other.lanes.filter((l) => me.lanes.includes(l)).length;
  const sharedVibes = other.vibes.filter((v) => me.vibes.includes(v)).length;
  score += Math.min(24, sharedLanes * 9);
  score += Math.min(10, sharedVibes * 5);
  if (me.inPersonDfw && other.inPersonDfw) score += 4;
  if (me.city === other.city) score += 2;
  // Complementary role bonus (Host <-> Guest)
  if ((me.role === 'Host' && other.role === 'Guest') || (me.role === 'Guest' && other.role === 'Host')) {
    score += 4;
  }
  return Math.min(99, score);
}

function getInitials(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'PT'
  );
}

export default function PodcastNetworkTab() {
  const [isDarkGlass, setIsDarkGlass] = useState(true);
  const [activeTab, setActiveTab] = useState<'matches' | 'needs' | 'studios' | 'bookings'>('matches');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | MemberRole>('All');
  const [dfwOnly, setDfwOnly] = useState(true);

  // Local Sandbox State (completely isolated from main login)
  const [myProfile, setMyProfile] = useState<PodcastProfile>(() => {
    try {
      const saved = localStorage.getItem('pn_sandbox_profile');
      return saved ? JSON.parse(saved) : INITIAL_MY_PROFILE;
    } catch {
      return INITIAL_MY_PROFILE;
    }
  });
  const [profiles] = useState<PodcastProfile[]>(SAMPLE_PROFILES);
  const [needs, setNeeds] = useState<DfwNeedPost[]>(SAMPLE_NEEDS);
  const [bookings, setBookings] = useState<EpisodeBooking[]>(() => {
    try {
      const saved = localStorage.getItem('pn_sandbox_bookings');
      return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
    } catch {
      return INITIAL_BOOKINGS;
    }
  });

  // Active Views & Modals
  const [activeBookingId, setActiveBookingId] = useState<string | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNeedModal, setShowNeedModal] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [bookingTarget, setBookingTarget] = useState<PodcastProfile | null>(null);
  const [playingMicId, setPlayingMicId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Booking Request Form
  const [bookDate, setBookDate] = useState('Next Thu • 2:00 PM CST');
  const [bookFormat, setBookFormat] = useState<'In-Person (DFW)' | 'Remote'>('In-Person (DFW)');
  const [bookQuestion, setBookQuestion] = useState('');

  // New Need Form
  const [needTitle, setNeedTitle] = useState('');
  const [needDetails, setNeedDetails] = useState('');
  const [needTimeframe, setNeedTimeframe] = useState('This Week');
  const [needTag, setNeedTag] = useState('Last-Minute Guest');

  // New Clip Link Form inside Episode Room
  const [clipLabel, setClipLabel] = useState('');
  const [clipUrl, setClipUrl] = useState('');

  // Signature Canvas Refs
  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingSigRef = useRef(false);
  const hasDrawnSigRef = useRef(false);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('pn_sandbox_profile', JSON.stringify(myProfile));
    } catch {}
  }, [myProfile]);

  useEffect(() => {
    try {
      localStorage.setItem('pn_sandbox_bookings', JSON.stringify(bookings));
    } catch {}
  }, [bookings]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  // Simulated 30s Mic Check playback toggle
  const toggleMicCheck = (id: string) => {
    setPlayingMicId((prev) => (prev === id ? null : id));
  };

  const matchedProfiles = useMemo(() => {
    return profiles
      .map((p) => ({ profile: p, score: computeMatchScore(myProfile, p) }))
      .filter(({ profile }) => {
        if (roleFilter !== 'All' && profile.role !== roleFilter) return false;
        if (dfwOnly && !profile.inPersonDfw) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const blob = `${profile.name} ${profile.headline} ${profile.city} ${profile.lanes.join(' ')}`.toLowerCase();
          if (!blob.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.score - a.score);
  }, [profiles, myProfile, roleFilter, dfwOnly, searchQuery]);

  const activeBooking = bookings.find((b) => b.id === activeBookingId) || null;

  // Create Booking -> Opens Episode Room
  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTarget) return;

    const newBooking: EpisodeBooking = {
      id: `bk-${Date.now()}`,
      partnerId: bookingTarget.id,
      partnerName: bookingTarget.name,
      partnerRole: bookingTarget.role,
      partnerHeadline: bookingTarget.headline,
      partnerCity: bookingTarget.city,
      partnerPhotoUrl: bookingTarget.photoUrl,
      showTitle: myProfile.showName || `${myProfile.name} × ${bookingTarget.name}`,
      dateLabel: bookDate.trim() || 'TBD',
      format: bookFormat,
      status: 'Confirmed',
      bio: bookingTarget.bio,
      talkingPoints: bookingTarget.talkingPoints,
      prepQuestions: [
        bookQuestion.trim() || `What has God been teaching you in this season of your work?`,
        `How can the DFW creative community support what you're building right now?`,
      ],
      releaseSigned: false,
      clipLinks: [],
    };

    setBookings((prev) => [newBooking, ...prev]);
    setBookingTarget(null);
    setBookQuestion('');
    setActiveTab('bookings');
    setActiveBookingId(newBooking.id);
    showToast(`Episode Room created with ${bookingTarget.name}`);
  };

  // Post a DFW Need
  const handlePostNeed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!needTitle.trim()) return;
    const item: DfwNeedPost = {
      id: `need-${Date.now()}`,
      authorName: myProfile.name,
      authorRole: myProfile.role,
      city: myProfile.city,
      title: needTitle.trim(),
      details: needDetails.trim(),
      timeframe: needTimeframe.trim() || 'Flexible',
      tag: needTag,
      createdAt: 'Just now',
    };
    setNeeds((prev) => [item, ...prev]);
    setNeedTitle('');
    setNeedDetails('');
    setShowNeedModal(false);
    showToast('Posted to DFW Needs');
  };

  // Signature Pad Drawing Helpers
  const getCanvasPoint = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startSigDraw = (e: React.MouseEvent | React.TouchEvent) => {
    const ctx = sigCanvasRef.current?.getContext('2d');
    if (!ctx) return;
    isDrawingSigRef.current = true;
    hasDrawnSigRef.current = true;
    const { x, y } = getCanvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const moveSigDraw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawingSigRef.current) return;
    const ctx = sigCanvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasPoint(e);
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = isDarkGlass ? '#ffffff' : '#0f172a';
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endSigDraw = () => {
    isDrawingSigRef.current = false;
  };

  const clearSignature = () => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    hasDrawnSigRef.current = false;
  };

  const saveReleaseSignature = () => {
    if (!activeBooking || !sigCanvasRef.current || !hasDrawnSigRef.current) return;
    const dataUrl = sigCanvasRef.current.toDataURL('image/png');
    const stamp = new Date().toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });

    setBookings((prev) =>
      prev.map((b) =>
        b.id === activeBooking.id
          ? {
              ...b,
              releaseSigned: true,
              releaseSignedAt: stamp,
              releaseSignatureDataUrl: dataUrl,
            }
          : b
      )
    );
    setShowSignatureModal(false);
    showToast('Media Release signed & timestamped');
  };

  const handleAddClipLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBooking || !clipUrl.trim()) return;
    setBookings((prev) =>
      prev.map((b) =>
        b.id === activeBooking.id
          ? {
              ...b,
              clipLinks: [
                ...b.clipLinks,
                { label: clipLabel.trim() || 'Episode Link / Clip', url: clipUrl.trim() },
              ],
            }
          : b
      )
    );
    setClipLabel('');
    setClipUrl('');
    showToast('Dropped link into Episode Room');
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setMyProfile((prev) => ({ ...prev, photoUrl: url }));
    e.target.value = '';
  };

  const toggleLane = (lane: string) => {
    setMyProfile((prev) => ({
      ...prev,
      lanes: prev.lanes.includes(lane)
        ? prev.lanes.filter((l) => l !== lane)
        : [...prev.lanes, lane],
    }));
  };

  const toggleVibe = (vibe: string) => {
    setMyProfile((prev) => ({
      ...prev,
      vibes: prev.vibes.includes(vibe)
        ? prev.vibes.filter((v) => v !== vibe)
        : [...prev.vibes, vibe],
    }));
  };

  // Theme tokens matching your liquid-glass aesthetic
  const glassCard = isDarkGlass
    ? 'bg-white/[0.07] border-white/15 text-white shadow-[0_20px_50px_rgba(0,0,0,0.45)]'
    : 'bg-white/75 border-white text-slate-900 shadow-[0_18px_45px_rgba(15,23,42,0.08)]';

  const glassSub = isDarkGlass
    ? 'bg-white/[0.06] border-white/15 text-white'
    : 'bg-white/70 border-slate-200/80 text-slate-900';

  const glassPill = isDarkGlass
    ? 'bg-white/[0.1] hover:bg-white/[0.18] border-white/15 text-white'
    : 'bg-white/80 hover:bg-white border-slate-200/90 text-slate-800 shadow-sm';

  const inputClass = isDarkGlass
    ? 'w-full rounded-xl px-3 py-2 text-xs border bg-black/35 border-white/15 text-white placeholder:text-white/40 focus:outline-none focus:border-[#ff4d00]'
    : 'w-full rounded-xl px-3 py-2 text-xs border bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#ff4d00]';

  const mutedText = isDarkGlass ? 'text-white/60' : 'text-slate-500';
  const subtleText = isDarkGlass ? 'text-white/45' : 'text-slate-400';

  return (
    <div
      className="fixed inset-0 z-[50] flex flex-col overflow-hidden transition-colors duration-500"
      style={{
        background: isDarkGlass
          ? 'radial-gradient(ellipse at 85% 15%, rgba(255, 77, 0, 0.22) 0%, transparent 48%), radial-gradient(ellipse at 15% 85%, rgba(255, 120, 40, 0.14) 0%, transparent 46%), #0b0d14'
          : 'radial-gradient(ellipse at 82% 20%, rgba(255, 110, 40, 0.15) 0%, transparent 50%), radial-gradient(ellipse at 18% 80%, rgba(148, 163, 184, 0.22) 0%, transparent 50%), #eef0f5',
      }}
    >
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleAvatarUpload}
      />

      {/* TOAST */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[100] px-4 py-2 rounded-full bg-[#ff4d00] text-white text-xs font-black shadow-2xl">
          {toast}
        </div>
      )}

      {/* PRIVATE SANDBOX BANNER */}
      <div className="shrink-0 bg-[#ff4d00]/15 border-b border-[#ff4d00]/30 px-4 py-1.5 flex items-center justify-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-[#ff4d00]">
        <Lock size={11} />
        Private Stealth Build • Disconnected from Main Login
      </div>

      {/* HEADER */}
      <header
        className={`shrink-0 px-4 py-3 border-b backdrop-blur-2xl flex items-center justify-between gap-2 ${
          isDarkGlass
            ? 'bg-black/30 border-white/10 text-white'
            : 'bg-white/65 border-slate-200/70 text-slate-900'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {activeBooking ? (
            <button
              type="button"
              onClick={() => setActiveBookingId(null)}
              className={`w-8 h-8 rounded-full border flex items-center justify-center ${glassPill}`}
            >
              <ArrowLeft size={14} />
            </button>
          ) : (
            <div className="w-8 h-8 rounded-xl bg-[#ff4d00] text-white flex items-center justify-center shadow-lg shrink-0">
              <Mic size={16} />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-black tracking-wide truncate">{BRAND_NAME}</span>
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#ff4d00]/20 text-[#ff4d00] text-[9px] font-black uppercase">
                <MapPin size={9} /> DFW
              </span>
            </div>
            <p className={`text-[10px] font-semibold truncate ${mutedText}`}>
              {activeBooking ? 'Episode Room' : 'Christian Podcast & Creative Network'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsDarkGlass((d) => !d)}
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition ${glassPill}`}
            title="Toggle Light / Dark Glass"
          >
            {isDarkGlass ? <Sun size={14} /> : <Moon size={14} />}
          </button>
          <button
            type="button"
            onClick={() => setShowProfileModal(true)}
            className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-[#ff4d00] hover:bg-orange-600 text-white text-[11px] font-extrabold shadow transition"
          >
            <User size={12} /> My Kit
          </button>
        </div>
      </header>

      {/* SEGMENTED NAV (Hidden when inside an Episode Room) */}
      {!activeBooking && (
        <div className="shrink-0 px-4 pt-3 pb-2 max-w-lg w-full mx-auto">
          <div
            className={`grid grid-cols-4 p-1 rounded-full border backdrop-blur-xl ${
              isDarkGlass ? 'bg-white/[0.06] border-white/15' : 'bg-slate-200/70 border-white'
            }`}
          >
            {(
              [
                { id: 'matches', label: 'Matches' },
                { id: 'needs', label: 'DFW Needs' },
                { id: 'studios', label: 'Studios' },
                { id: 'bookings', label: `Rooms (${bookings.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`py-1.5 rounded-full text-[11px] font-extrabold transition truncate px-1 ${
                  activeTab === t.id
                    ? 'bg-[#ff4d00] text-white shadow'
                    : isDarkGlass
                    ? 'text-white/70 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto px-4 pt-2 pb-20">
        <div className="max-w-lg mx-auto space-y-4">
          {/* ======================== EPISODE ROOM VIEW ======================== */}
          {activeBooking ? (
            <div className={`rounded-[30px] border backdrop-blur-3xl overflow-hidden ${glassCard}`}>
              {/* Top Photo-in-Glass Hero */}
              <div className="relative px-5 pt-40 pb-4 flex flex-col justify-end overflow-hidden">
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-48 overflow-hidden"
                  style={{
                    maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 46%, rgba(0,0,0,0) 100%)',
                    WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 46%, rgba(0,0,0,0) 100%)',
                  }}
                >
                  {activeBooking.partnerPhotoUrl ? (
                    <img
                      src={activeBooking.partnerPhotoUrl}
                      alt={activeBooking.partnerName}
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#ff4d00]/30 to-transparent text-4xl font-black text-[#ff4d00]">
                      {getInitials(activeBooking.partnerName)}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/30" />
                </div>

                <div className="absolute top-3.5 right-3.5 z-10 px-3 py-1 rounded-full bg-black/55 border border-[#ff4d00]/50 backdrop-blur-xl text-[10px] font-extrabold text-[#ff9a62] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#ff4d00]" />
                  {activeBooking.status} • {activeBooking.dateLabel}
                </div>

                <div className="relative z-10">
                  <h2 className="text-2xl font-black tracking-tight">{activeBooking.partnerName}</h2>
                  <p className={`text-xs font-semibold ${mutedText}`}>
                    {activeBooking.partnerHeadline} • {activeBooking.partnerCity}
                  </p>
                  <p className="text-[11px] font-bold text-[#ff4d00] mt-1">
                    {activeBooking.showTitle} ({activeBooking.format})
                  </p>
                </div>
              </div>

              <div className="px-5 pb-6 space-y-3.5">
                {/* 30s Mic Check Bar */}
                <button
                  type="button"
                  onClick={() => toggleMicCheck(activeBooking.id)}
                  className={`w-full p-3 rounded-2xl border flex items-center justify-between gap-3 transition ${glassSub}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#ff4d00] text-white flex items-center justify-center shadow">
                      {playingMicId === activeBooking.id ? <Pause size={15} /> : <Play size={15} className="ml-0.5" />}
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-extrabold">30s Mic Check</p>
                      <p className={`text-[10px] ${mutedText}`}>
                        {playingMicId === activeBooking.id ? 'Playing voice intro...' : 'Listen to voice & energy'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 h-5">
                    {[40, 85, 55, 100, 70, 90, 45, 75, 60, 35].map((h, i) => (
                      <span
                        key={i}
                        className={`w-1 rounded-full transition-all ${
                          playingMicId === activeBooking.id ? 'bg-[#ff4d00] animate-pulse' : 'bg-white/30'
                        }`}
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                </button>

                {/* Auto-Populated Press Kit */}
                <div className={`p-3.5 rounded-2xl border space-y-2 ${glassSub}`}>
                  <p className="text-xs font-black flex items-center gap-1.5">
                    <FileCheck2 size={14} className="text-[#ff4d00]" /> Press Kit Ready
                  </p>
                  <div className="space-y-1.5 text-xs">
                    <p className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                      <span className="opacity-90">{activeBooking.bio}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                      <span className="opacity-90">High-Res Headshot Attached</span>
                    </p>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                      <div className="flex flex-wrap gap-1">
                        {activeBooking.talkingPoints.map((tp, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-semibold"
                          >
                            {tp}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Digital Media Release Form */}
                <div className={`p-3.5 rounded-2xl border space-y-2.5 ${glassSub}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck size={15} className="text-[#ff4d00]" />
                      <div>
                        <p className="text-xs font-black">Media Release Form</p>
                        <p className={`text-[10px] ${mutedText}`}>
                          {activeBooking.releaseSigned
                            ? `Signed ${activeBooking.releaseSignedAt}`
                            : 'Audio & video broadcast permission'}
                        </p>
                      </div>
                    </div>
                    {activeBooking.releaseSigned ? (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-400 text-[10px] font-black">
                        ✓ Signed Digitally
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setShowSignatureModal(true);
                          setTimeout(clearSignature, 50);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#ff4d00] text-white text-[10px] font-black shadow"
                      >
                        <PenTool size={11} /> Sign Now
                      </button>
                    )}
                  </div>
                  {activeBooking.releaseSignatureDataUrl && (
                    <div className="p-2 rounded-xl bg-black/25 border border-white/10 flex items-center justify-center">
                      <img
                        src={activeBooking.releaseSignatureDataUrl}
                        alt="Digital signature"
                        className="h-12 object-contain"
                      />
                    </div>
                  )}
                </div>

                {/* Shared Prep Questions */}
                <div className={`p-3.5 rounded-2xl border space-y-2 ${glassSub}`}>
                  <p className="text-xs font-black">Prep Questions</p>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs opacity-90">
                    {activeBooking.prepQuestions.map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ol>
                </div>

                {/* Post-Episode Promo / Clip Drop */}
                <div className={`p-3.5 rounded-2xl border space-y-2.5 ${glassSub}`}>
                  <p className="text-xs font-black flex items-center gap-1.5">
                    <Link2 size={14} className="text-[#ff4d00]" /> Episode Links &amp; Promo Clips
                  </p>
                  {activeBooking.clipLinks.length > 0 && (
                    <div className="space-y-1.5">
                      {activeBooking.clipLinks.map((cl, i) => (
                        <a
                          key={i}
                          href={cl.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-[#ff9a62] truncate"
                        >
                          {cl.label} → {cl.url}
                        </a>
                      ))}
                    </div>
                  )}
                  <form onSubmit={handleAddClipLink} className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={clipLabel}
                        onChange={(e) => setClipLabel(e.target.value)}
                        placeholder="Label (e.g. Reel #1)"
                        className={inputClass}
                      />
                      <input
                        type="url"
                        value={clipUrl}
                        onChange={(e) => setClipUrl(e.target.value)}
                        placeholder="https://..."
                        className={inputClass}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!clipUrl.trim()}
                      className="w-full py-2.5 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-40 shadow-lg"
                    >
                      <Send size={13} /> Drop Episode Clips &amp; Links
                    </button>
                  </form>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* ======================== TAB 1: SMART MATCHES ======================== */}
              {activeTab === 'matches' && (
                <div className="space-y-3.5">
                  {/* Search + DFW Filters */}
                  <div className="space-y-2">
                    <div className="relative">
                      <Search size={14} className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${subtleText}`} />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search DFW hosts, guests, topics..."
                        className={`w-full rounded-full pl-9 pr-4 py-2.5 text-xs font-semibold border focus:outline-none focus:border-[#ff4d00] ${
                          isDarkGlass
                            ? 'bg-white/[0.07] border-white/15 text-white placeholder:text-white/40'
                            : 'bg-white/80 border-slate-200 text-slate-900 placeholder:text-slate-400'
                        }`}
                      />
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                      <button
                        type="button"
                        onClick={() => setDfwOnly((v) => !v)}
                        className={`px-3 py-1 rounded-full border text-[10px] font-extrabold whitespace-nowrap transition ${
                          dfwOnly
                            ? 'bg-[#ff4d00]/20 border-[#ff4d00] text-[#ff4d00]'
                            : glassPill
                        }`}
                      >
                        <MapPin size={10} className="inline mr-1" />
                        In-Person DFW
                      </button>
                      {(['All', 'Host', 'Guest', 'Creative'] as const).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setRoleFilter(r)}
                          className={`px-3 py-1 rounded-full border text-[10px] font-extrabold whitespace-nowrap transition ${
                            roleFilter === r
                              ? 'bg-white text-slate-900 border-white'
                              : glassPill
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Match Cards */}
                  {matchedProfiles.map(({ profile, score }) => (
                    <div
                      key={profile.id}
                      className={`rounded-[28px] border backdrop-blur-3xl overflow-hidden transition ${glassCard}`}
                    >
                      {/* Photo-in-Glass Top Half */}
                      <div className="relative px-4 pt-36 pb-3 flex flex-col justify-end overflow-hidden">
                        <div
                          className="pointer-events-none absolute inset-x-0 top-0 h-44 overflow-hidden"
                          style={{
                            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 100%)',
                            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 100%)',
                          }}
                        >
                          {profile.photoUrl ? (
                            <img
                              src={profile.photoUrl}
                              alt={profile.name}
                              className="w-full h-full object-cover object-center"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#ff4d00]/25 to-transparent text-4xl font-black text-[#ff4d00]">
                              {getInitials(profile.name)}
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/25" />
                        </div>

                        {/* Top Badges */}
                        <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-full bg-black/55 border border-white/20 backdrop-blur-xl text-[10px] font-black text-white flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#ff4d00]" />
                            {score}% Match {profile.inPersonDfw ? '• In-Person DFW' : ''}
                          </span>
                          {profile.readyThisWeek && (
                            <span className="px-2 py-1 rounded-full bg-[#ff4d00] text-white text-[9px] font-black uppercase">
                              Ready This Week
                            </span>
                          )}
                        </div>

                        <div className="relative z-10">
                          <h3 className="text-xl font-black tracking-tight drop-shadow-sm">
                            {profile.name}
                          </h3>
                          <p className={`text-xs font-semibold ${mutedText}`}>
                            {profile.headline} • {profile.city}
                          </p>
                        </div>
                      </div>

                      <div className="px-4 pb-4 space-y-3">
                        {/* Testimony / Episode Hook */}
                        <p className={`text-xs leading-relaxed px-3 py-2 rounded-2xl border ${glassSub}`}>
                          <Sparkles size={11} className="inline text-[#ff4d00] mr-1.5" />
                          {profile.testimonyHook}
                        </p>

                        {/* Topic & Vibe Pills */}
                        <div className="flex flex-wrap gap-1.5">
                          {profile.lanes.slice(0, 3).map((lane) => (
                            <span
                              key={lane}
                              className={`px-2.5 py-1 rounded-full border text-[10px] font-bold ${glassSub}`}
                            >
                              {lane}
                            </span>
                          ))}
                          {profile.vibes[0] && (
                            <span className="px-2.5 py-1 rounded-full bg-[#ff4d00]/15 text-[#ff4d00] text-[10px] font-extrabold">
                              {profile.vibes[0]}
                            </span>
                          )}
                        </div>

                        {/* 30s Mic Check Bar */}
                        <button
                          type="button"
                          onClick={() => toggleMicCheck(profile.id)}
                          className={`w-full px-3 py-2 rounded-2xl border flex items-center justify-between transition ${glassSub}`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-full bg-white text-slate-900 flex items-center justify-center shadow">
                              {playingMicId === profile.id ? (
                                <Pause size={12} />
                              ) : (
                                <Play size={12} className="ml-0.5" />
                              )}
                            </span>
                            <span className="text-xs font-bold">
                              {playingMicId === profile.id ? 'Playing 30s Mic Check...' : '30s Mic Check'}
                            </span>
                          </div>
                          <span className={`text-[10px] font-bold ${mutedText}`}>
                            {profile.micCheckDuration || '0:30'}
                          </span>
                        </button>

                        {/* Connect & Book CTA */}
                        <button
                          type="button"
                          onClick={() => setBookingTarget(profile)}
                          className="w-full py-2.5 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-lg transition active:scale-[0.98]"
                        >
                          <Calendar size={14} /> Connect &amp; Book Episode
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ======================== TAB 2: DFW NEEDS ======================== */}
              {activeTab === 'needs' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-black">DFW Needs This Week</h2>
                      <p className={`text-[11px] ${mutedText}`}>
                        Last-minute guest fills, editors &amp; cross-promo swaps
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowNeedModal(true)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#ff4d00] text-white text-xs font-extrabold shadow"
                    >
                      <Plus size={13} /> Post Need
                    </button>
                  </div>

                  {needs.map((n) => (
                    <div key={n.id} className={`p-4 rounded-[24px] border backdrop-blur-2xl space-y-2 ${glassCard}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#ff4d00]/20 text-[#ff4d00] text-[10px] font-black uppercase">
                          {n.tag}
                        </span>
                        <span className={`text-[10px] font-semibold ${mutedText}`}>
                          {n.city} • {n.createdAt}
                        </span>
                      </div>
                      <h3 className="text-sm font-black leading-snug">{n.title}</h3>
                      <p className={`text-xs leading-relaxed ${mutedText}`}>{n.details}</p>
                      <div className="pt-1 flex items-center justify-between">
                        <span className={`text-[11px] font-bold flex items-center gap-1 ${mutedText}`}>
                          <Clock size={11} className="text-[#ff4d00]" /> {n.timeframe} • {n.authorName}
                        </span>
                        <button
                          type="button"
                          onClick={() => showToast(`Sent interest ping to ${n.authorName}`)}
                          className={`px-3 py-1 rounded-full border text-[11px] font-extrabold transition ${glassPill}`}
                        >
                          I’m In
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ======================== TAB 3: DFW STUDIOS ======================== */}
              {activeTab === 'studios' && (
                <div className="space-y-3">
                  <div>
                    <h2 className="text-sm font-black">DFW Studios &amp; Church Media Rooms</h2>
                    <p className={`text-[11px] ${mutedText}`}>
                      Trusted local spaces for in-person audio &amp; video recordings
                    </p>
                  </div>

                  {SAMPLE_STUDIOS.map((st) => (
                    <div key={st.id} className={`p-4 rounded-[24px] border backdrop-blur-2xl space-y-2.5 ${glassCard}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-wider text-[#ff4d00]">
                            {st.type}
                          </span>
                          <h3 className="text-base font-black">{st.name}</h3>
                          <p className={`text-xs font-semibold flex items-center gap-1 ${mutedText}`}>
                            <MapPin size={11} /> {st.city} • {st.availability}
                          </p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full border text-[10px] font-extrabold ${glassSub}`}>
                          {st.rateLabel}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-bold">
                        <span className={`px-2.5 py-1 rounded-xl border ${glassSub}`}>
                          <Mic size={11} className="inline mr-1 text-[#ff4d00]" /> {st.mics} Mics
                        </span>
                        <span className={`px-2.5 py-1 rounded-xl border ${glassSub}`}>
                          <Camera size={11} className="inline mr-1 text-[#ff4d00]" /> {st.videoCameras} Cameras
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => showToast(`Requested studio time at ${st.name}`)}
                        className="w-full py-2 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black transition"
                      >
                        Request Studio Slot
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* ======================== TAB 4: EPISODE ROOMS ======================== */}
              {activeTab === 'bookings' && (
                <div className="space-y-3">
                  <div>
                    <h2 className="text-sm font-black">Your Episode Rooms</h2>
                    <p className={`text-[11px] ${mutedText}`}>
                      Tap any room for Press Kit, Prep Questions &amp; Digital Release Form
                    </p>
                  </div>

                  {bookings.map((bk) => (
                    <button
                      key={bk.id}
                      type="button"
                      onClick={() => setActiveBookingId(bk.id)}
                      className={`w-full text-left p-4 rounded-[24px] border backdrop-blur-2xl flex items-center justify-between gap-3 transition active:scale-[0.98] ${glassCard}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-2xl overflow-hidden shrink-0 ring-2 ring-[#ff4d00]/50 bg-black/20 flex items-center justify-center font-black">
                          {bk.partnerPhotoUrl ? (
                            <img
                              src={bk.partnerPhotoUrl}
                              alt={bk.partnerName}
                              className="w-full h-full object-cover object-center"
                            />
                          ) : (
                            getInitials(bk.partnerName)
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-black truncate">{bk.partnerName}</p>
                          <p className={`text-[11px] font-semibold truncate ${mutedText}`}>
                            {bk.showTitle}
                          </p>
                          <p className="text-[10px] font-bold text-[#ff4d00] mt-0.5">
                            {bk.dateLabel} • {bk.format}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase shrink-0 ${
                          bk.releaseSigned
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-[#ff4d00]/20 text-[#ff4d00]'
                        }`}
                      >
                        {bk.releaseSigned ? 'Release Signed' : 'Sign Release'}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* ======================== MODAL: CONNECT & BOOK ======================== */}
      {bookingTarget && (
        <div
          className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setBookingTarget(null)}
        >
          <form
            onSubmit={handleCreateBooking}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm rounded-[28px] border backdrop-blur-3xl p-5 space-y-3.5 shadow-2xl ${
              isDarkGlass ? 'bg-[#141720]/95 border-white/20 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black">Book {bookingTarget.name}</h3>
                <p className={`text-[11px] ${mutedText}`}>Opens a shared Episode Room &amp; Release Form</p>
              </div>
              <button
                type="button"
                onClick={() => setBookingTarget(null)}
                className={`w-7 h-7 rounded-full border flex items-center justify-center ${glassPill}`}
              >
                <X size={13} />
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                {(['In-Person (DFW)', 'Remote'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setBookFormat(fmt)}
                    className={`py-2 rounded-xl border text-xs font-extrabold transition ${
                      bookFormat === fmt
                        ? 'bg-[#ff4d00] border-[#ff4d00] text-white'
                        : glassSub
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={bookDate}
                onChange={(e) => setBookDate(e.target.value)}
                placeholder="Proposed Day & Time (e.g. Thu 2:00 PM)"
                className={inputClass}
              />
              <textarea
                rows={2}
                value={bookQuestion}
                onChange={(e) => setBookQuestion(e.target.value)}
                placeholder="First prep question or episode angle (optional)"
                className={`${inputClass} resize-none`}
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider shadow-lg"
            >
              Open Episode Room
            </button>
          </form>
        </div>
      )}

      {/* ======================== MODAL: DIGITAL RELEASE SIGNATURE PAD ======================== */}
      {showSignatureModal && activeBooking && (
        <div
          className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowSignatureModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm rounded-[28px] border backdrop-blur-3xl p-5 space-y-3.5 shadow-2xl ${
              isDarkGlass ? 'bg-[#141720]/95 border-white/20 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black">Digital Media Release</h3>
              <button
                type="button"
                onClick={() => setShowSignatureModal(false)}
                className={`w-7 h-7 rounded-full border flex items-center justify-center ${glassPill}`}
              >
                <X size={13} />
              </button>
            </div>

            <p className={`text-[11px] leading-relaxed p-3 rounded-2xl border ${glassSub}`}>
              I grant permission for audio, video, and promotional clips recorded for{' '}
              <strong>{activeBooking.showTitle}</strong> to be published and shared across podcast
              and social platforms, honoring the host and guest equally.
            </p>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                <span className={mutedText}>Sign with finger or mouse</span>
                <button
                  type="button"
                  onClick={clearSignature}
                  className="text-[#ff4d00] inline-flex items-center gap-1"
                >
                  <Trash2 size={10} /> Clear
                </button>
              </div>
              <canvas
                ref={sigCanvasRef}
                width={340}
                height={130}
                onMouseDown={startSigDraw}
                onMouseMove={moveSigDraw}
                onMouseUp={endSigDraw}
                onMouseLeave={endSigDraw}
                onTouchStart={startSigDraw}
                onTouchMove={moveSigDraw}
                onTouchEnd={endSigDraw}
                className={`w-full h-32 rounded-2xl border touch-none cursor-crosshair ${
                  isDarkGlass ? 'bg-black/40 border-white/20' : 'bg-slate-50 border-slate-300'
                }`}
              />
            </div>

            <button
              type="button"
              onClick={saveReleaseSignature}
              className="w-full py-2.5 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider shadow-lg"
            >
              Confirm &amp; Sign Release
            </button>
          </div>
        </div>
      )}

      {/* ======================== MODAL: POST DFW NEED ======================== */}
      {showNeedModal && (
        <div
          className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowNeedModal(false)}
        >
          <form
            onSubmit={handlePostNeed}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm rounded-[28px] border backdrop-blur-3xl p-5 space-y-3 shadow-2xl ${
              isDarkGlass ? 'bg-[#141720]/95 border-white/20 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black">Post to DFW Needs</h3>
              <button
                type="button"
                onClick={() => setShowNeedModal(false)}
                className={`w-7 h-7 rounded-full border flex items-center justify-center ${glassPill}`}
              >
                <X size={13} />
              </button>
            </div>
            <select value={needTag} onChange={(e) => setNeedTag(e.target.value)} className={inputClass}>
              <option value="Last-Minute Guest" className="text-slate-900">Last-Minute Guest</option>
              <option value="Guest Available" className="text-slate-900">Guest Available</option>
              <option value="Cross-Promo Swap" className="text-slate-900">Cross-Promo Swap</option>
              <option value="Need Editor / Crew" className="text-slate-900">Need Editor / Crew</option>
            </select>
            <input
              type="text"
              required
              value={needTitle}
              onChange={(e) => setNeedTitle(e.target.value)}
              placeholder="Headline (e.g. Need a guest Thursday in Irving)"
              className={inputClass}
            />
            <input
              type="text"
              value={needTimeframe}
              onChange={(e) => setNeedTimeframe(e.target.value)}
              placeholder="When? (e.g. Thu 2:00 PM)"
              className={inputClass}
            />
            <textarea
              rows={3}
              value={needDetails}
              onChange={(e) => setNeedDetails(e.target.value)}
              placeholder="Details about the episode, setup, or what you're looking for..."
              className={`${inputClass} resize-none`}
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider"
            >
              Publish to DFW Board
            </button>
          </form>
        </div>
      )}

      {/* ======================== MODAL: MY MEDIA KIT PROFILE ======================== */}
      {showProfileModal && (
        <div
          className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowProfileModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md max-h-[85vh] overflow-y-auto rounded-[28px] border backdrop-blur-3xl p-5 space-y-4 shadow-2xl ${
              isDarkGlass ? 'bg-[#141720]/95 border-white/20 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black">My Media Kit</h3>
                <p className={`text-[11px] ${mutedText}`}>Drives your DFW match score &amp; auto-fills Episode Rooms</p>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className={`w-7 h-7 rounded-full border flex items-center justify-center ${glassPill}`}
              >
                <X size={13} />
              </button>
            </div>

            {/* Avatar Upload */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="relative w-16 h-16 rounded-2xl overflow-hidden ring-2 ring-[#ff4d00] bg-black/30 flex items-center justify-center font-black text-lg shrink-0"
              >
                {myProfile.photoUrl ? (
                  <img src={myProfile.photoUrl} alt="Me" className="w-full h-full object-cover object-center" />
                ) : (
                  getInitials(myProfile.name)
                )}
              </button>
              <div className="flex-1 space-y-1.5">
                <input
                  type="text"
                  value={myProfile.name}
                  onChange={(e) => setMyProfile((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Your Name"
                  className={inputClass}
                />
                <select
                  value={myProfile.city}
                  onChange={(e) => setMyProfile((p) => ({ ...p, city: e.target.value }))}
                  className={inputClass}
                >
                  {DFW_CITIES.map((c) => (
                    <option key={c} value={c} className="text-slate-900">
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Primary Role */}
            <div className="space-y-1.5">
              <p className={`text-[10px] font-black uppercase tracking-wider ${subtleText}`}>Primary Role</p>
              <div className="grid grid-cols-4 gap-1.5">
                {(['Host', 'Guest', 'Creative', 'Studio Host'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setMyProfile((p) => ({ ...p, role: r }))}
                    className={`py-1.5 rounded-xl border text-[10px] font-extrabold transition ${
                      myProfile.role === r ? 'bg-[#ff4d00] border-[#ff4d00] text-white' : glassSub
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text"
              value={myProfile.showName || ''}
              onChange={(e) => setMyProfile((p) => ({ ...p, showName: e.target.value }))}
              placeholder="Podcast / Brand Name (optional)"
              className={inputClass}
            />
            <textarea
              rows={2}
              value={myProfile.bio}
              onChange={(e) => setMyProfile((p) => ({ ...p, bio: e.target.value }))}
              placeholder="Short bio for hosts & guests..."
              className={`${inputClass} resize-none`}
            />

            {/* Faith Lanes */}
            <div className="space-y-1.5">
              <p className={`text-[10px] font-black uppercase tracking-wider ${subtleText}`}>
                Content Lanes (Updates Match %)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {FAITH_LANES.map((lane) => {
                  const active = myProfile.lanes.includes(lane);
                  return (
                    <button
                      key={lane}
                      type="button"
                      onClick={() => toggleLane(lane)}
                      className={`px-2.5 py-1 rounded-full border text-[10px] font-bold transition ${
                        active ? 'bg-[#ff4d00] border-[#ff4d00] text-white' : glassSub
                      }`}
                    >
                      {lane}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Show Vibes */}
            <div className="space-y-1.5">
              <p className={`text-[10px] font-black uppercase tracking-wider ${subtleText}`}>Show Vibe</p>
              <div className="flex flex-wrap gap-1.5">
                {SHOW_VIBES.map((vibe) => {
                  const active = myProfile.vibes.includes(vibe);
                  return (
                    <button
                      key={vibe}
                      type="button"
                      onClick={() => toggleVibe(vibe)}
                      className={`px-2.5 py-1 rounded-full border text-[10px] font-bold transition ${
                        active ? 'bg-white text-slate-900 border-white' : glassSub
                      }`}
                    >
                      {vibe}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowProfileModal(false);
                showToast('Media Kit updated & matches refreshed');
              }}
              className="w-full py-2.5 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider"
            >
              Save Media Kit
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
