import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mic,
  MapPin,
  Search,
  Play,
  Pause,
  CheckCircle2,
  Plus,
  X,
  Sparkles,
  UserCheck,
  Users,
  Camera,
  Link2,
  Clock,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Sun,
  Moon,
  Send,
  Loader2,
  Upload,
  LogOut,
  RotateCcw,
  Square,
  Lock,
  Radio,
  Globe,
  ExternalLink,
  Edit2,
  RefreshCw,
  FlaskConical,
  Bell,
  MessageCircle,
  Share2,
  UserPlus,
} from 'lucide-react';

const BRAND_NAME = 'TABLE 24';
const LOGO_MARK = '/table-24-mark.svg';
const LOGO_WATERMARK_DARK = '/table-24-mark-white.svg';
const LOGO_WATERMARK_LIGHT = '/table-24-mark-black.svg';

export type MemberRole = 'Host' | 'Guest' | 'Creative' | 'Studio Host';

interface PodcastNetworkTabProps {
  supabase?: any;
  userId?: string | null;
  onMessageUser?: (targetUserId: string, targetName: string) => void;
  standalone?: boolean;
}

export interface SocialLinks {
  podcast?: string;
  youtube?: string;
  instagram?: string;
  tiktok?: string;
  website?: string;
}

export interface PodcastProfile {
  user_id: string;
  name: string;
  role: MemberRole;
  city: string;
  show_name?: string;
  rss_url?: string;
  headline?: string;
  bio?: string;
  testimony_hook?: string;
  lanes: string[];
  vibes: string[];
  talking_points: string[];
  in_person_dfw: boolean;
  ready_this_week: boolean;
  photo_url?: string;
  mic_check_url?: string;
  social_links?: SocialLinks;
}

export interface PodcastConnection {
  id: string;
  follower_id: string;
  following_id: string;
  created_at?: string;
}

export interface PodcastMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  body: string;
  created_at: string;
}

export interface DfwNeedPost {
  id: string;
  user_id: string;
  author_name: string;
  author_role: MemberRole;
  city: string;
  title: string;
  details?: string;
  timeframe?: string;
  tag: string;
  created_at: string;
}

export interface DfwStudio {
  id: string;
  user_id: string;
  name: string;
  city: string;
  type: 'Church Media Room' | 'Creator Studio' | 'Partner Space';
  mics: number;
  video_cameras: number;
  rate_label?: string;
  availability?: string;
  contact_info?: string;
}

interface ActivityNotification {
  id: string;
  type: 'match' | 'follower' | 'dm';
  title: string;
  subtitle: string;
  dmTarget?: { userId: string; name: string };
}

// ==================== CUSTOM TABLE 24 ARCHITECTURAL SECTION ICONS ====================
function IconDiscover({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="4" y="4" width="13" height="16" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <path d="M17 7H19C19.55 7 20 7.45 20 8V18C20 18.55 19.55 19 19 19H17" stroke="currentColor" strokeWidth="1.75" />
      <rect x="7.5" y="13" width="6" height="3.5" rx="0.75" fill="#e85d2a" />
      <circle cx="10.5" cy="9.5" r="1.75" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconNeeds({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <path d="M8 9.5H13.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" />
      <path d="M8 14H16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" />
      <rect x="15" y="7" width="3" height="3" rx="0.5" fill="#e85d2a" />
    </svg>
  );
}

function IconStudios({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="9" y="4" width="6" height="10" rx="3" stroke="currentColor" strokeWidth="1.75" />
      <path d="M6 11.5C6 14.81 8.69 17.5 12 17.5C15.31 17.5 18 14.81 18 11.5" stroke="currentColor" strokeWidth="1.75" />
      <path d="M12 17.5V20.5M9 20.5H15" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" />
      <rect x="11" y="7" width="2" height="4" rx="1" fill="#e85d2a" />
    </svg>
  );
}

function IconMatches({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M4 5.5H15V13H9.5L6.5 15.5V13H4V5.5Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="miter" />
      <path d="M10.5 10.5H20V17.5H17.5V20L14.5 17.5H10.5V10.5Z" fill="#e85d2a" />
    </svg>
  );
}

function IconMediaKit({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="3.5" y="5" width="17" height="14" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <rect x="6.5" y="8" width="4.5" height="5" rx="0.75" stroke="currentColor" strokeWidth="1.5" />
      <path d="M13.5 9H17.5M13.5 12.5H17.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
      <rect x="6.5" y="15" width="11" height="1.8" rx="0.5" fill="#e85d2a" />
    </svg>
  );
}

function IconScripture({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M4 5.5C4 4.67 4.67 4 5.5 4H11V19.5H5.5C4.67 19.5 4 18.83 4 18V5.5Z" stroke="currentColor" strokeWidth="1.75" />
      <path d="M20 5.5C20 4.67 19.33 4 18.5 4H13V19.5H18.5C19.33 19.5 20 18.83 20 18V5.5Z" stroke="currentColor" strokeWidth="1.75" />
      <path d="M15 4V10.5L16.75 9.2L18.5 10.5V4" fill="#e85d2a" />
    </svg>
  );
}

function SectionDivider({ isDark }: { isDark: boolean }) {
  return (
    <div className="flex items-center gap-5 py-2" aria-hidden="true">
      <div className={`h-px flex-1 ${isDark ? 'bg-white/[0.08]' : 'bg-black/[0.08]'}`} />
      <img
        src={isDark ? LOGO_WATERMARK_DARK : LOGO_WATERMARK_LIGHT}
        alt=""
        className="w-4 h-4 object-contain opacity-35"
      />
      <div className={`h-px flex-1 ${isDark ? 'bg-white/[0.08]' : 'bg-black/[0.08]'}`} />
    </div>
  );
}

function FadeInSection({
  children,
  delay = 0,
  className = '',
  id,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      style={{ animationDelay: `${delay}ms` }}
      className={`pn-section-enter scroll-mt-8 ${className}`}
    >
      {children}
    </section>
  );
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
  'Remote / Outside DFW',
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

const WAVEFORM_BARS = [30, 60, 88, 48, 76, 40, 96, 58, 74, 36, 86, 52, 68, 42, 78, 46];

// ==================== DEMO MODE SAMPLE DATA (LOCAL ONLY) ====================
const DEMO_PROFILES: PodcastProfile[] = [
  {
    user_id: 'demo-1',
    name: 'Jordan Vance',
    role: 'Host',
    city: 'Dallas, TX',
    show_name: 'Built on the Rock Pod',
    headline: 'Founder & Host • Faith + Business',
    bio: 'Interviewing DFW founders, creatives, and pastors on building sustainable work without losing your soul.',
    testimony_hook: 'Walked away from a toxic agency to build a Kingdom-first media studio in Bishop Arts.',
    lanes: ['Faith & Entrepreneurship', 'Leadership & Ministry', 'Creative Arts & Media'],
    vibes: ['Deep-Dive Interview', 'Raw & Unfiltered'],
    talking_points: [
      'Pricing creative work with integrity',
      'Avoiding burnout as a bi-vocational creator',
      'Why local DFW collabs beat chasing algorithms',
    ],
    in_person_dfw: true,
    ready_this_week: true,
    social_links: {
      podcast: 'https://open.spotify.com',
      instagram: '@jordanvance.dfw',
      youtube: 'https://youtube.com',
    },
  },
  {
    user_id: 'demo-2',
    name: 'Maya Brooks',
    role: 'Guest',
    city: 'Fort Worth, TX',
    show_name: 'Grace in the Grind',
    headline: 'Author, Speaker & Marriage Coach',
    bio: 'Helping young married couples navigate communication, calling, and real-life ministry in the middle of busy seasons.',
    testimony_hook: 'How God restored our marriage after year three nearly broke us.',
    lanes: ['Marriage & Family', 'Testimony & Story', 'Devotional & Encouraging'],
    vibes: ['Storytelling', 'Devotional & Encouraging'],
    talking_points: [
      'Honest conversations Christian couples avoid',
      'Building rhythms of rest in a hustle culture',
      'Turning private healing into public ministry',
    ],
    in_person_dfw: true,
    ready_this_week: false,
    social_links: {
      instagram: '@mayabrooks.tx',
      website: 'https://example.com',
    },
  },
  {
    user_id: 'demo-3',
    name: 'Devon Carter',
    role: 'Creative',
    city: 'Arlington, TX',
    show_name: 'Frame & Frequency',
    headline: 'Video Producer & Podcast Editor',
    bio: 'Multi-cam lighting, crisp audio mixing, and vertical clip systems for DFW podcasts that want a cinema look.',
    testimony_hook: 'Started editing church sermons on a cracked laptop—now producing 6 weekly video shows.',
    lanes: ['Creative Arts & Media', 'Faith & Entrepreneurship'],
    vibes: ['Raw & Unfiltered', 'Storytelling'],
    talking_points: [
      '3 lighting tweaks that make any room look 4K',
      'Turning 1 hour of podcasting into 12 Reels',
      'Audio mistakes that make listeners click off',
    ],
    in_person_dfw: true,
    ready_this_week: true,
    social_links: {
      youtube: 'https://youtube.com',
      instagram: '@devoncarter.dp',
      tiktok: '@devoncarter.dp',
    },
  },
  {
    user_id: 'demo-4',
    name: 'Elena Morales',
    role: 'Host',
    city: 'Irving, TX',
    show_name: 'Unscripted Faith',
    headline: 'Young Adults Pastor & Podcaster',
    bio: 'Candid conversations on culture, apologetics, and following Jesus in your 20s and 30s across the metroplex.',
    testimony_hook: 'Answering the real questions Gen Z is asking that nobody talks about on Sunday morning.',
    lanes: ['Culture & Apologetics', 'Youth & Young Adults', 'Testimony & Story'],
    vibes: ['Comedy & Culture', 'Raw & Unfiltered'],
    talking_points: [
      'Deconstruction vs. deeper discipleship',
      'Making faith content that does not feel cringe',
      'Building real community in a transient city',
    ],
    in_person_dfw: true,
    ready_this_week: true,
    social_links: {
      podcast: 'https://podcasts.apple.com',
      instagram: '@elenamorales.tx',
      tiktok: '@unscriptedfaith',
    },
  },
  {
    user_id: 'demo-5',
    name: 'Caleb Okafor',
    role: 'Studio Host',
    city: 'Frisco, TX',
    show_name: 'Northside Sound Lab',
    headline: 'Audio Engineer & Studio Owner',
    bio: 'Running a 4-mic, 3-camera podcast room in Frisco built for Christian creators, authors, and local leaders.',
    testimony_hook: 'Built a space where creators can just sit down, pray, and hit record without stressing gear.',
    lanes: ['Creative Arts & Media', 'Worship & Music', 'Leadership & Ministry'],
    vibes: ['Deep-Dive Interview', 'Storytelling'],
    talking_points: [
      'Choosing the right mic for your voice',
      'How to prep guests so they relax on camera',
      'Live-switching video to cut editing time in half',
    ],
    in_person_dfw: true,
    ready_this_week: false,
    social_links: {
      instagram: '@northsidesounddfw',
      website: 'https://example.com',
    },
  },
];

const DEMO_NEEDS: DfwNeedPost[] = [
  {
    id: 'demo-need-1',
    user_id: 'demo-1',
    author_name: 'Jordan Vance',
    author_role: 'Host',
    city: 'Dallas, TX',
    title: 'Need a last-minute guest for Thursday afternoon in Bishop Arts',
    details: 'Our scheduled guest had a flight delay. Looking for a DFW founder or creative who can talk faith + work for 45 mins. Full 3-cam video setup ready.',
    timeframe: 'Thu 2:00 PM',
    tag: 'Last-Minute Guest',
    created_at: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: 'demo-need-2',
    user_id: 'demo-4',
    author_name: 'Elena Morales',
    author_role: 'Host',
    city: 'Irving, TX',
    title: 'Looking for 2 DFW shows for a January trailer swap',
    details: 'We average ~1,800 downloads/ep with young adults in DFW. Would love to cross-promote with other local faith & culture podcasts.',
    timeframe: 'Next 2 Weeks',
    tag: 'Cross-Promo Swap',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
  },
  {
    id: 'demo-need-3',
    user_id: 'demo-2',
    author_name: 'Maya Brooks',
    author_role: 'Guest',
    city: 'Fort Worth, TX',
    title: 'Available for in-person podcast recordings in Fort Worth / Arlington',
    details: 'Launching my new devotional book next month and have open mornings Tue–Thu to come on local shows and share clips.',
    timeframe: 'Tue–Thu Mornings',
    tag: 'Guest Available',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
  },
];

const DEMO_STUDIOS: DfwStudio[] = [
  {
    id: 'demo-studio-1',
    user_id: 'demo-5',
    name: 'Northside Sound Lab',
    city: 'Frisco, TX',
    type: 'Creator Studio',
    mics: 4,
    video_cameras: 3,
    rate_label: '$75/hr • Member Rate',
    availability: 'Mon–Sat Daytime & Evenings',
    contact_info: 'caleb@northsidesound.example',
  },
  {
    id: 'demo-studio-2',
    user_id: 'demo-1',
    name: 'Bishop Arts Table Room',
    city: 'Dallas, TX',
    type: 'Partner Space',
    mics: 3,
    video_cameras: 2,
    rate_label: '$60/hr (Audio + 4K)',
    availability: 'Tue–Fri 9 AM – 6 PM',
    contact_info: '@jordanvance.dfw',
  },
  {
    id: 'demo-studio-3',
    user_id: 'demo-4',
    name: 'Grace Collective Media Suite',
    city: 'Irving, TX',
    type: 'Church Media Room',
    mics: 4,
    video_cameras: 2,
    rate_label: 'Free for TABLE 24 Members',
    availability: 'Tue & Thu Afternoons',
    contact_info: 'media@gracecollective.example',
  },
];

function createInitialDemoMessages(meId: string): PodcastMessage[] {
  return [
    {
      id: 'demo-msg-1',
      sender_id: 'demo-1',
      receiver_id: meId,
      body: 'Hey! Loved your kit. Parking is free right behind the Bishop Arts studio—text me when you pull up Thursday.',
      created_at: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    },
    {
      id: 'demo-msg-2',
      sender_id: 'demo-4',
      receiver_id: meId,
      body: 'Would love to connect and swap episodes this month!',
      created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    },
  ];
}

function computeMatchScore(me: PodcastProfile | null, other: PodcastProfile): number {
  if (!me) return 75;
  let score = 60;
  const sharedLanes = (other.lanes || []).filter((l) => (me.lanes || []).includes(l)).length;
  const sharedVibes = (other.vibes || []).filter((v) => (me.vibes || []).includes(v)).length;
  score += Math.min(24, sharedLanes * 9);
  score += Math.min(10, sharedVibes * 5);
  if (me.in_person_dfw && other.in_person_dfw) score += 4;
  if (me.city === other.city) score += 2;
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
      .toUpperCase() || 'T'
  );
}

function formatShortDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatMessageTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function formatAudioSeconds(secs: number) {
  const safe = Math.max(0, Math.ceil(secs));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function normalizeUrl(raw?: string, platform?: keyof SocialLinks): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (platform === 'instagram' && trimmed.startsWith('@')) {
    return `https://instagram.com/${trimmed.slice(1)}`;
  }
  if (platform === 'tiktok' && trimmed.startsWith('@')) {
    return `https://tiktok.com/${trimmed}`;
  }
  return `https://${trimmed}`;
}

function getSocialPills(links?: SocialLinks) {
  if (!links) return [];
  const items: { key: keyof SocialLinks; label: string; url: string }[] = [];
  if (links.podcast?.trim()) items.push({ key: 'podcast', label: 'Podcast', url: normalizeUrl(links.podcast, 'podcast') });
  if (links.youtube?.trim()) items.push({ key: 'youtube', label: 'YouTube', url: normalizeUrl(links.youtube, 'youtube') });
  if (links.instagram?.trim()) items.push({ key: 'instagram', label: 'Instagram', url: normalizeUrl(links.instagram, 'instagram') });
  if (links.tiktok?.trim()) items.push({ key: 'tiktok', label: 'TikTok', url: normalizeUrl(links.tiktok, 'tiktok') });
  if (links.website?.trim()) items.push({ key: 'website', label: 'Website', url: normalizeUrl(links.website, 'website') });
  return items;
}

export default function PodcastNetworkTab({
  supabase,
  userId,
  onMessageUser,
  standalone = false,
}: PodcastNetworkTabProps) {
  const navigate = useNavigate();
  const [isDarkGlass, setIsDarkGlass] = useState(true);
  const [demoMode, setDemoMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | MemberRole>('All');
  const [networkFilter, setNetworkFilter] = useState<'all' | 'following' | 'connected'>('all');
  const [dfwOnly, setDfwOnly] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Live Supabase Data
  const [myProfile, setMyProfile] = useState<PodcastProfile | null>(null);
  const [profiles, setProfiles] = useState<PodcastProfile[]>([]);
  const [connections, setConnections] = useState<PodcastConnection[]>([]);
  const [messages, setMessages] = useState<PodcastMessage[]>([]);
  const [needs, setNeeds] = useState<DfwNeedPost[]>([]);
  const [studios, setStudios] = useState<DfwStudio[]>([]);
  const [togglingFollowId, setTogglingFollowId] = useState<string | null>(null);

  // Local-only Demo Mode State
  const [demoConnections, setDemoConnections] = useState<PodcastConnection[]>([]);
  const [demoPassedIds, setDemoPassedIds] = useState<string[]>([]);
  const [demoNeeds, setDemoNeeds] = useState<DfwNeedPost[]>([]);
  const [demoStudios, setDemoStudios] = useState<DfwStudio[]>([]);
  const [demoMessages, setDemoMessages] = useState<PodcastMessage[]>([]);

  // Built-in DM Chat Modal State
  const [activeDmTarget, setActiveDmTarget] = useState<{
    userId: string;
    name: string;
    photo_url?: string;
  } | null>(null);
  const [dmInput, setDmInput] = useState('');
  const [isSendingDm, setIsSendingDm] = useState(false);
  const dmBottomRef = useRef<HTMLDivElement | null>(null);

  // Notifications & Shared Public Kit Viewer State
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [sharedKitProfile, setSharedKitProfile] = useState<PodcastProfile | null>(null);
  const seenNotifKey = `pn_seen_notifs_${userId || 'guest'}`;
  const [seenNotifIds, setSeenNotifIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`pn_seen_notifs_${userId || 'guest'}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // First-Time Onboarding Wizard & My Kit View/Edit State
  const [showOnboardingWizard, setShowOnboardingWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState(0);
  const [isEditingKit, setIsEditingKit] = useState(false);

  // Swipe Deck, 3D Flip & Subtle Motion State
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);
  const [isFlipAnimating, setIsFlipAnimating] = useState(false);
  const [haloBurst, setHaloBurst] = useState<{ key: number; type: 'connect' | 'pass' } | null>(null);
  const [sweepKey, setSweepKey] = useState(0);
  const [isCardEntering, setIsCardEntering] = useState(false);

  // Live Audio Progress State for 30s Mic Check
  const [playingMicId, setPlayingMicId] = useState<string | null>(null);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioRemainingSec, setAudioRemainingSec] = useState(30);

  const flipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const haloTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const enterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const passedStorageKey = `pn_passed_ids_${userId || 'guest'}`;
  const [passedIds, setPassedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`pn_passed_ids_${userId || 'guest'}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [dragX, setDragX] = useState(0);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [exitDirection, setExitDirection] = useState<'left' | 'right' | null>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(passedStorageKey);
      setPassedIds(saved ? JSON.parse(saved) : []);
    } catch {
      setPassedIds([]);
    }
  }, [passedStorageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(passedStorageKey, JSON.stringify(passedIds));
    } catch {}
  }, [passedIds, passedStorageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(seenNotifKey, JSON.stringify(seenNotifIds));
    } catch {}
  }, [seenNotifIds, seenNotifKey]);

  // Draft Profile Form State
  const [draftProfile, setDraftProfile] = useState<PodcastProfile>({
    user_id: userId || '',
    name: '',
    role: 'Host',
    city: 'Dallas, TX',
    show_name: '',
    rss_url: '',
    headline: '',
    bio: '',
    testimony_hook: '',
    lanes: [],
    vibes: [],
    talking_points: [],
    in_person_dfw: true,
    ready_this_week: false,
    photo_url: '',
    mic_check_url: '',
    social_links: {},
  });
  const [talkingPointsText, setTalkingPointsText] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);

  // In-Browser 30s Mic Check Recorder State
  const [isRecordingMic, setIsRecordingMic] = useState(false);
  const [recordSecondsLeft, setRecordSecondsLeft] = useState(30);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Modals
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNeedModal, setShowNeedModal] = useState(false);
  const [showStudioModal, setShowStudioModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // New Need Form
  const [needTitle, setNeedTitle] = useState('');
  const [needDetails, setNeedDetails] = useState('');
  const [needTimeframe, setNeedTimeframe] = useState('');
  const [needTag, setNeedTag] = useState('Last-Minute Guest');
  const [isPostingNeed, setIsPostingNeed] = useState(false);

  // New Studio Form
  const [studioName, setStudioName] = useState('');
  const [studioCity, setStudioCity] = useState('Dallas, TX');
  const [studioType, setStudioType] = useState<'Church Media Room' | 'Creator Studio' | 'Partner Space'>('Creator Studio');
  const [studioMics, setStudioMics] = useState(2);
  const [studioCameras, setStudioCameras] = useState(2);
  const [studioRate, setStudioRate] = useState('');
  const [studioAvailability, setStudioAvailability] = useState('');
  const [studioContact, setStudioContact] = useState('');
  const [isPostingStudio, setIsPostingStudio] = useState(false);

  // Refs
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  const isInMotion =
    isDragging ||
    Boolean(exitDirection) ||
    isFlipAnimating ||
    Boolean(haloBurst) ||
    isCardEntering ||
    Boolean(playingMicId);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const triggerSweepAndEnter = () => {
    setSweepKey((k) => k + 1);
    setIsCardEntering(true);
    if (enterTimerRef.current) clearTimeout(enterTimerRef.current);
    enterTimerRef.current = setTimeout(() => setIsCardEntering(false), 950);
  };

  const triggerCardFlip = (nextId: string | null) => {
    setFlippedCardId(nextId);
    setIsFlipAnimating(true);
    setSweepKey((k) => k + 1);
    if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    flipTimerRef.current = setTimeout(() => setIsFlipAnimating(false), 750);
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const copyToClipboard = async (text: string, successMsg: string) => {
    try {
      if (navigator.share) {
        await navigator.share({ title: `${BRAND_NAME} DFW`, url: text });
        return;
      }
    } catch {}
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      showToast(text);
    }
  };

  const handleShareMyKit = () => {
    if (!myProfile) return;
    const url = `${window.location.origin}${window.location.pathname}?kit=${myProfile.user_id}`;
    copyToClipboard(url, 'Public Media Kit link copied!');
  };

  const handleInviteCreator = () => {
    const inviter = myProfile?.user_id || effectiveUserId;
    const url = `${window.location.origin}${window.location.pathname}?invite=${inviter}`;
    copyToClipboard(url, 'Invite link copied — send to a DFW host or guest!');
  };

  const handleDirectMessage = (targetUserId: string, targetName: string, photoUrl?: string) => {
    const found = effectiveProfiles.find((p) => p.user_id === targetUserId);
    setActiveDmTarget({
      userId: targetUserId,
      name: targetName,
      photo_url: photoUrl || found?.photo_url,
    });
    if (onMessageUser && !targetUserId.startsWith('demo-')) {
      onMessageUser(targetUserId, targetName);
    }
  };

  const handleSendDm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDmTarget || !dmInput.trim()) return;
    const text = dmInput.trim();

    if (activeDmTarget.userId.startsWith('demo-') || demoMode) {
      const newMsg: PodcastMessage = {
        id: `demo-msg-${Date.now()}`,
        sender_id: effectiveUserId,
        receiver_id: activeDmTarget.userId,
        body: text,
        created_at: new Date().toISOString(),
      };
      setDemoMessages((prev) => [...prev, newMsg]);
      setDmInput('');
      return;
    }

    if (!supabase || !userId) return;
    setIsSendingDm(true);
    try {
      const { data, error } = await supabase
        .from('podcast_messages')
        .insert([{ sender_id: userId, receiver_id: activeDmTarget.userId, body: text }])
        .select()
        .single();
      if (error) throw error;
      if (data) setMessages((prev) => [...prev, data]);
      setDmInput('');
    } catch (err: any) {
      alert('Could not send message: ' + err.message);
    } finally {
      setIsSendingDm(false);
    }
  };

  const handleToggleDemoMode = () => {
    setFlippedCardId(null);
    if (!demoMode) {
      const me = userId || 'demo-me';
      setDemoConnections([
        { id: 'demo-conn-in-1', follower_id: 'demo-1', following_id: me },
        { id: 'demo-conn-in-4', follower_id: 'demo-4', following_id: me },
      ]);
      setDemoPassedIds([]);
      setDemoNeeds(DEMO_NEEDS);
      setDemoStudios(DEMO_STUDIOS);
      setDemoMessages(createInitialDemoMessages(me));
      setDemoMode(true);
      setNetworkFilter('all');
      triggerSweepAndEnter();
      showToast('Demo Mode ON — Deck, DMs, Needs & Studios loaded');
    } else {
      setDemoMode(false);
      setDemoConnections([]);
      setDemoPassedIds([]);
      setDemoNeeds([]);
      setDemoStudios([]);
      setDemoMessages([]);
      if (activeDmTarget?.userId.startsWith('demo-')) setActiveDmTarget(null);
      showToast('Demo Mode OFF — back to live data');
    }
  };

  const handleLogout = async () => {
    try {
      localStorage.removeItem('millerites_temp_session');
      sessionStorage.removeItem('millerites_active_tab');
      if (supabase) await supabase.auth.signOut();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      if (!standalone) navigate('/', { replace: true });
    }
  };

  // Load all live data from Supabase
  const loadNetworkData = async () => {
    if (!supabase) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const [profRes, connRes, needsRes, studiosRes, msgsRes] = await Promise.all([
        supabase.from('podcast_profiles').select('*').order('updated_at', { ascending: false }),
        supabase.from('podcast_connections').select('*'),
        supabase.from('podcast_needs').select('*').order('created_at', { ascending: false }),
        supabase.from('podcast_studios').select('*').order('created_at', { ascending: false }),
        userId
          ? supabase
              .from('podcast_messages')
              .select('*')
              .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
              .order('created_at', { ascending: true })
          : Promise.resolve({ data: [] }),
      ]);

      const allProfiles: PodcastProfile[] = profRes.data || [];
      setProfiles(allProfiles);
      setConnections(connRes.data || []);
      setNeeds(needsRes.data || []);
      setStudios(studiosRes.data || []);
      setMessages(msgsRes.data || []);

      const params = new URLSearchParams(window.location.search);
      const kitParam = params.get('kit');
      if (kitParam) {
        const found = allProfiles.find((p) => p.user_id === kitParam);
        if (found) setSharedKitProfile(found);
      }

      if (userId) {
        const mine = allProfiles.find((p) => p.user_id === userId) || null;
        setMyProfile(mine);
        if (mine) {
          setDraftProfile({ ...mine, social_links: mine.social_links || {} });
          setTalkingPointsText((mine.talking_points || []).join('\n'));
          setShowOnboardingWizard(false);
        } else {
          const { data: baseProf } = await supabase
            .from('profiles')
            .select('first_name, last_name, display_name, avatar_url, bio, instagram_handle')
            .eq('id', userId)
            .single();
          if (baseProf) {
            const fullName =
              `${baseProf.first_name || ''} ${baseProf.last_name || ''}`.trim() ||
              baseProf.display_name ||
              '';
            setDraftProfile((prev) => ({
              ...prev,
              user_id: userId,
              name: fullName,
              photo_url: baseProf.avatar_url || '',
              bio: baseProf.bio || '',
              social_links: {
                ...(prev.social_links || {}),
                instagram: baseProf.instagram_handle || '',
              },
            }));
          }
          setWizardStep(0);
          setShowOnboardingWizard(true);
        }
      }
    } catch (err) {
      console.error('Error loading network data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNetworkData();
  }, [supabase, userId]);

  useEffect(() => {
    return () => {
      audioPlayerRef.current?.pause();
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
      if (haloTimerRef.current) clearTimeout(haloTimerRef.current);
      if (enterTimerRef.current) clearTimeout(enterTimerRef.current);
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const handleOpenMyKit = () => {
    if (!myProfile) {
      setWizardStep(0);
      setShowOnboardingWizard(true);
    } else {
      setDraftProfile({ ...myProfile, social_links: myProfile.social_links || {} });
      setTalkingPointsText((myProfile.talking_points || []).join('\n'));
      setIsEditingKit(false);
      setShowProfileModal(true);
    }
  };

  const handleCancelKitEdit = () => {
    if (isRecordingMic) stopMicRecording();
    if (myProfile) {
      setDraftProfile({ ...myProfile, social_links: myProfile.social_links || {} });
      setTalkingPointsText((myProfile.talking_points || []).join('\n'));
    }
    setIsEditingKit(false);
  };

  const stopMicRecording = () => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecordingMic(false);
  };

  const startMicRecording = async () => {
    if (!supabase || !userId) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      showToast('Mic recording not supported here — use Upload instead');
      return;
    }
    try {
      audioPlayerRef.current?.pause();
      setPlayingMicId(null);
      setAudioProgress(0);

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
      const mimeType = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

      recordedChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recordedChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;

        const finalType = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(recordedChunksRef.current, { type: finalType });
        if (blob.size === 0) return;

        setIsUploadingAudio(true);
        try {
          const ext = finalType.includes('mp4') ? 'm4a' : 'webm';
          const path = `podcast-mic-checks/${userId}-${Date.now()}.${ext}`;
          const { error } = await supabase.storage
            .from('avatars')
            .upload(path, blob, { contentType: finalType, upsert: true });
          if (error) throw error;
          const { data } = supabase.storage.from('avatars').getPublicUrl(path);
          if (data?.publicUrl) {
            setDraftProfile((prev) => ({ ...prev, mic_check_url: data.publicUrl }));
            showToast('30s Mic Check recorded & ready');
          }
        } catch (err: any) {
          alert('Could not save recording: ' + err.message);
        } finally {
          setIsUploadingAudio(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecordingMic(true);
      setRecordSecondsLeft(30);

      recordTimerRef.current = setInterval(() => {
        setRecordSecondsLeft((prev) => {
          if (prev <= 1) {
            stopMicRecording();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch {
      showToast('Microphone permission denied');
    }
  };

  const effectiveUserId = userId || 'demo-me';
  const effectiveProfiles = useMemo(
    () => (demoMode ? [...DEMO_PROFILES, ...profiles] : profiles),
    [demoMode, profiles]
  );
  const effectiveConnections = useMemo(
    () => (demoMode ? [...demoConnections, ...connections] : connections),
    [demoMode, demoConnections, connections]
  );
  const effectiveNeeds = useMemo(
    () => (demoMode ? [...demoNeeds, ...needs] : needs),
    [demoMode, demoNeeds, needs]
  );
  const effectiveStudios = useMemo(
    () => (demoMode ? [...demoStudios, ...studios] : studios),
    [demoMode, demoStudios, studios]
  );
  const effectiveMessages = useMemo(
    () => (demoMode ? [...demoMessages, ...messages] : messages),
    [demoMode, demoMessages, messages]
  );
  const effectivePassedIds = useMemo(
    () => (demoMode ? [...demoPassedIds, ...passedIds] : passedIds),
    [demoMode, demoPassedIds, passedIds]
  );

  const activeDmMessages = useMemo(() => {
    if (!activeDmTarget) return [];
    return effectiveMessages
      .filter(
        (m) =>
          (m.sender_id === effectiveUserId && m.receiver_id === activeDmTarget.userId) ||
          (m.sender_id === activeDmTarget.userId && m.receiver_id === effectiveUserId)
      )
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }, [effectiveMessages, activeDmTarget, effectiveUserId]);

  useEffect(() => {
    if (activeDmTarget) {
      setTimeout(() => dmBottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    }
  }, [activeDmMessages.length, activeDmTarget]);

  const isFollowing = (targetId: string) =>
    effectiveConnections.some((c) => c.follower_id === effectiveUserId && c.following_id === targetId);

  const isFollowedBy = (targetId: string) =>
    effectiveConnections.some((c) => c.follower_id === targetId && c.following_id === effectiveUserId);

  const isMutualConnection = (targetId: string) =>
    isFollowing(targetId) && isFollowedBy(targetId);

  const getFollowerCount = (targetId: string) =>
    effectiveConnections.filter((c) => c.following_id === targetId).length;

  const notifications = useMemo<ActivityNotification[]>(() => {
    const list: ActivityNotification[] = [];

    effectiveMessages
      .filter((m) => m.receiver_id === effectiveUserId)
      .slice(-5)
      .reverse()
      .forEach((m) => {
        const sender = effectiveProfiles.find((p) => p.user_id === m.sender_id);
        if (!sender) return;
        list.push({
          id: `notif-dm-${m.id}`,
          type: 'dm',
          title: `Message from ${sender.name}`,
          subtitle: m.body,
          dmTarget: { userId: sender.user_id, name: sender.name },
        });
      });

    effectiveConnections
      .filter((c) => c.following_id === effectiveUserId)
      .forEach((c) => {
        const sender = effectiveProfiles.find((p) => p.user_id === c.follower_id);
        if (!sender) return;
        const mutual = effectiveConnections.some(
          (o) => o.follower_id === effectiveUserId && o.following_id === c.follower_id
        );
        list.push({
          id: `notif-conn-${c.follower_id}-${mutual ? 'm' : 'f'}`,
          type: mutual ? 'match' : 'follower',
          title: mutual ? `Mutual Match with ${sender.name}` : `${sender.name} wants to connect`,
          subtitle: mutual
            ? 'Direct Messaging is now unlocked.'
            : `${sender.role} • ${sender.city} — swipe right to connect.`,
        });
      });

    return list;
  }, [effectiveMessages, effectiveConnections, effectiveProfiles, effectiveUserId]);

  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => !seenNotifIds.includes(n.id)).length,
    [notifications, seenNotifIds]
  );

  const handleOpenNotifications = () => {
    setShowNotifModal(true);
    const allIds = notifications.map((n) => n.id);
    if (allIds.length > 0) {
      setSeenNotifIds((prev) => Array.from(new Set([...prev, ...allIds])));
    }
  };

  const myFollowingCount = useMemo(
    () => effectiveConnections.filter((c) => c.follower_id === effectiveUserId).length,
    [effectiveConnections, effectiveUserId]
  );

  const myFollowerCount = useMemo(
    () => effectiveConnections.filter((c) => c.following_id === effectiveUserId).length,
    [effectiveConnections, effectiveUserId]
  );

  const handleToggleFollow = async (target: PodcastProfile) => {
    if (target.user_id.startsWith('demo-')) {
      const currentlyFollowing = isFollowing(target.user_id);
      if (currentlyFollowing) {
        setDemoConnections((prev) =>
          prev.filter((c) => !(c.follower_id === effectiveUserId && c.following_id === target.user_id))
        );
        showToast(`Unfollowed ${target.name} (Demo)`);
      } else {
        setDemoConnections((prev) => [
          ...prev,
          { id: `demo-conn-${Date.now()}`, follower_id: effectiveUserId, following_id: target.user_id },
        ]);
        const mutual = isFollowedBy(target.user_id);
        showToast(mutual ? `You & ${target.name} are Connected! (Demo)` : `Connected with ${target.name} (Demo)`);
      }
      return;
    }

    if (!supabase || !userId) return;
    setTogglingFollowId(target.user_id);
    try {
      const currentlyFollowing = isFollowing(target.user_id);
      if (currentlyFollowing) {
        const { error } = await supabase
          .from('podcast_connections')
          .delete()
          .eq('follower_id', userId)
          .eq('following_id', target.user_id);
        if (error) throw error;
        setConnections((prev) =>
          prev.filter((c) => !(c.follower_id === userId && c.following_id === target.user_id))
        );
        showToast(`Unfollowed ${target.name}`);
      } else {
        const { data, error } = await supabase
          .from('podcast_connections')
          .insert([{ follower_id: userId, following_id: target.user_id }])
          .select()
          .single();
        if (error) throw error;
        if (data) setConnections((prev) => [...prev, data]);
        const mutual = isFollowedBy(target.user_id);
        showToast(mutual ? `You & ${target.name} are now Connected!` : `Connected with ${target.name}`);
      }
    } catch (err: any) {
      alert('Could not update connection: ' + err.message);
    } finally {
      setTogglingFollowId(null);
    }
  };

  const toggleMicCheck = (id: string, url?: string) => {
    if (!url) {
      showToast('No voice intro uploaded yet');
      return;
    }
    if (playingMicId === id) {
      audioPlayerRef.current?.pause();
      setPlayingMicId(null);
      setAudioProgress(0);
      setAudioRemainingSec(30);
      return;
    }
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }
    const audio = new Audio(url);
    audioPlayerRef.current = audio;
    setAudioProgress(0);
    setAudioRemainingSec(30);

    audio.ontimeupdate = () => {
      const dur = audio.duration && isFinite(audio.duration) ? audio.duration : 30;
      const pct = Math.min(1, audio.currentTime / dur);
      setAudioProgress(pct);
      setAudioRemainingSec(Math.max(0, dur - audio.currentTime));
    };
    audio.onended = () => {
      setPlayingMicId(null);
      setAudioProgress(0);
      setAudioRemainingSec(30);
    };
    audio.play().catch(() => {
      setPlayingMicId(null);
      showToast('Could not play audio clip');
    });
    setPlayingMicId(id);
  };

  const matchedProfiles = useMemo(() => {
    return effectiveProfiles
      .filter((p) => p.user_id !== userId)
      .map((p) => ({ profile: p, score: computeMatchScore(myProfile, p) }))
      .filter(({ profile }) => {
        if (roleFilter !== 'All' && profile.role !== roleFilter) return false;
        if (dfwOnly && !profile.in_person_dfw) return false;
        if (networkFilter === 'following' && !isFollowing(profile.user_id)) return false;
        if (networkFilter === 'connected' && !isMutualConnection(profile.user_id)) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const blob = `${profile.name} ${profile.headline || ''} ${profile.city} ${(profile.lanes || []).join(' ')}`.toLowerCase();
          if (!blob.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.score - a.score);
  }, [effectiveProfiles, myProfile, userId, roleFilter, networkFilter, dfwOnly, searchQuery, effectiveConnections]);

  const mutualProfiles = useMemo(() => {
    return effectiveProfiles.filter((p) => p.user_id !== userId && isMutualConnection(p.user_id));
  }, [effectiveProfiles, userId, effectiveConnections]);

  const swipeDeck = useMemo(() => {
    return matchedProfiles.filter(
      ({ profile }) => !isFollowing(profile.user_id) && !effectivePassedIds.includes(profile.user_id)
    );
  }, [matchedProfiles, effectivePassedIds, effectiveConnections]);

  const currentSwipeCard = swipeDeck[0] || null;
  const nextSwipeCard = swipeDeck[1] || null;

  const triggerSwipeAction = (direction: 'left' | 'right', target: PodcastProfile) => {
    if (exitDirection) return;
    audioPlayerRef.current?.pause();
    setPlayingMicId(null);
    setAudioProgress(0);
    setFlippedCardId(null);
    setExitDirection(direction);
    setDragX(direction === 'right' ? 460 : -460);

    setHaloBurst({ key: Date.now(), type: direction === 'right' ? 'connect' : 'pass' });
    if (haloTimerRef.current) clearTimeout(haloTimerRef.current);
    haloTimerRef.current = setTimeout(() => setHaloBurst(null), 900);

    setTimeout(() => {
      if (direction === 'right') {
        handleToggleFollow(target);
      } else {
        if (target.user_id.startsWith('demo-')) {
          setDemoPassedIds((prev) => (prev.includes(target.user_id) ? prev : [...prev, target.user_id]));
        } else {
          setPassedIds((prev) => (prev.includes(target.user_id) ? prev : [...prev, target.user_id]));
        }
        showToast(`Passed on ${target.name}`);
      }
      setExitDirection(null);
      setDragX(0);
      setDragY(0);
      setIsDragging(false);
      triggerSweepAndEnter();
    }, 300);
  };

  const handleUndoPass = () => {
    if (demoMode && demoPassedIds.length > 0) {
      setFlippedCardId(null);
      setDemoPassedIds((prev) => prev.slice(0, -1));
      triggerSweepAndEnter();
      showToast('Brought back previous profile');
      return;
    }
    if (passedIds.length === 0) return;
    setFlippedCardId(null);
    setPassedIds((prev) => prev.slice(0, -1));
    triggerSweepAndEnter();
    showToast('Brought back previous profile');
  };

  const handleResetDeck = () => {
    setFlippedCardId(null);
    setDemoPassedIds([]);
    setPassedIds([]);
    triggerSweepAndEnter();
    showToast('Deck reset — cycling through all profiles');
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    setDragX(e.clientX - dragStartRef.current.x);
    setDragY((e.clientY - dragStartRef.current.y) * 0.22);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    dragStartRef.current = null;
    if (!currentSwipeCard) {
      setDragX(0);
      setDragY(0);
      return;
    }
    if (dragX > 90) {
      triggerSwipeAction('right', currentSwipeCard.profile);
    } else if (dragX < -90) {
      triggerSwipeAction('left', currentSwipeCard.profile);
    } else {
      setDragX(0);
      setDragY(0);
    }
  };

  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!supabase || !userId || !draftProfile.name.trim()) return;
    setIsSavingProfile(true);
    try {
      const parsedPoints = talkingPointsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const cleanSocials: SocialLinks = {
        podcast: draftProfile.social_links?.podcast?.trim() || '',
        youtube: draftProfile.social_links?.youtube?.trim() || '',
        instagram: draftProfile.social_links?.instagram?.trim() || '',
        tiktok: draftProfile.social_links?.tiktok?.trim() || '',
        website: draftProfile.social_links?.website?.trim() || '',
      };

      const payload: PodcastProfile = {
        ...draftProfile,
        user_id: userId,
        name: draftProfile.name.trim(),
        talking_points: parsedPoints,
        social_links: cleanSocials,
      };

      const { error } = await supabase
        .from('podcast_profiles')
        .upsert([{ ...payload, updated_at: new Date().toISOString() }], { onConflict: 'user_id' });

      if (error) throw error;

      setMyProfile(payload);
      setProfiles((prev) => {
        const exists = prev.some((p) => p.user_id === userId);
        return exists ? prev.map((p) => (p.user_id === userId ? payload : p)) : [payload, ...prev];
      });
      setShowOnboardingWizard(false);
      setIsEditingKit(false);
      showToast('Media Kit saved live');
    } catch (err: any) {
      alert('Could not save Media Kit: ' + err.message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !supabase || !userId) return;
    setIsUploadingAvatar(true);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const path = `podcast-avatars/${userId}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('avatars').upload(path, file, { upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from('avatars').getPublicUrl(path);
      if (data?.publicUrl) {
        setDraftProfile((prev) => ({ ...prev, photo_url: data.publicUrl }));
        showToast('Headshot uploaded');
      }
    } catch (err: any) {
      alert('Photo upload error: ' + err.message);
    } finally {
      setIsUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !supabase || !userId) return;
    setIsUploadingAudio(true);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'mp3';
      const path = `podcast-mic-checks/${userId}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('avatars').upload(path, file, { upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from('avatars').getPublicUrl(path);
      if (data?.publicUrl) {
        setDraftProfile((prev) => ({ ...prev, mic_check_url: data.publicUrl }));
        showToast('Mic Check audio attached');
      }
    } catch (err: any) {
      alert('Audio upload error: ' + err.message);
    } finally {
      setIsUploadingAudio(false);
      e.target.value = '';
    }
  };

  const handlePostNeed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!needTitle.trim()) return;

    const payload = {
      user_id: effectiveUserId,
      author_name: myProfile?.name || 'Member',
      author_role: (myProfile?.role || 'Host') as MemberRole,
      city: myProfile?.city || 'Dallas, TX',
      title: needTitle.trim(),
      details: needDetails.trim(),
      timeframe: needTimeframe.trim() || 'Flexible',
      tag: needTag,
    };

    if (demoMode) {
      setDemoNeeds((prev) => [
        { id: `demo-need-${Date.now()}`, ...payload, created_at: new Date().toISOString() },
        ...prev,
      ]);
      setNeedTitle('');
      setNeedDetails('');
      setNeedTimeframe('');
      setShowNeedModal(false);
      showToast('Posted to Demo DFW Needs');
      return;
    }

    if (!supabase || !userId) return;
    setIsPostingNeed(true);
    try {
      const { data, error } = await supabase
        .from('podcast_needs')
        .insert([payload])
        .select()
        .single();
      if (error) throw error;
      if (data) setNeeds((prev) => [data, ...prev]);
      setNeedTitle('');
      setNeedDetails('');
      setNeedTimeframe('');
      setShowNeedModal(false);
      showToast('Posted to DFW Needs');
    } catch (err: any) {
      alert('Could not post need: ' + err.message);
    } finally {
      setIsPostingNeed(false);
    }
  };

  const handleDeleteNeed = async (id: string) => {
    if (id.startsWith('demo-need-')) {
      setDemoNeeds((prev) => prev.filter((n) => n.id !== id));
      return;
    }
    if (!supabase) return;
    const { error } = await supabase.from('podcast_needs').delete().eq('id', id);
    if (!error) setNeeds((prev) => prev.filter((n) => n.id !== id));
  };

  const handlePostStudio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studioName.trim()) return;

    const payload = {
      user_id: effectiveUserId,
      name: studioName.trim(),
      city: studioCity,
      type: studioType,
      mics: studioMics,
      video_cameras: studioCameras,
      rate_label: studioRate.trim() || 'Contact for rate',
      availability: studioAvailability.trim() || 'By appointment',
      contact_info: studioContact.trim(),
    };

    if (demoMode) {
      setDemoStudios((prev) => [{ id: `demo-studio-${Date.now()}`, ...payload }, ...prev]);
      setStudioName('');
      setStudioRate('');
      setStudioAvailability('');
      setStudioContact('');
      setShowStudioModal(false);
      showToast('Studio added to Demo Directory');
      return;
    }

    if (!supabase || !userId) return;
    setIsPostingStudio(true);
    try {
      const { data, error } = await supabase
        .from('podcast_studios')
        .insert([payload])
        .select()
        .single();
      if (error) throw error;
      if (data) setStudios((prev) => [data, ...prev]);
      setStudioName('');
      setStudioRate('');
      setStudioAvailability('');
      setStudioContact('');
      setShowStudioModal(false);
      showToast('Studio listed in DFW directory');
    } catch (err: any) {
      alert('Could not list studio: ' + err.message);
    } finally {
      setIsPostingStudio(false);
    }
  };

  const toggleLane = (lane: string) => {
    setDraftProfile((prev) => ({
      ...prev,
      lanes: prev.lanes.includes(lane)
        ? prev.lanes.filter((l) => l !== lane)
        : [...prev.lanes, lane],
    }));
  };

  const toggleVibe = (vibe: string) => {
    setDraftProfile((prev) => ({
      ...prev,
      vibes: prev.vibes.includes(vibe)
        ? prev.vibes.filter((v) => v !== vibe)
        : [...prev.vibes, vibe],
    }));
  };

  const updateSocialField = (field: keyof SocialLinks, value: string) => {
    setDraftProfile((prev) => ({
      ...prev,
      social_links: {
        ...(prev.social_links || {}),
        [field]: value,
      },
    }));
  };

  // Swiss-Editorial Monochrome Theme Tokens
  const glassCard = isDarkGlass
    ? 'bg-[#121215]/92 border-white/[0.08] text-[#f5f5f7] shadow-[0_24px_60px_rgba(0,0,0,0.5)]'
    : 'bg-white/95 border-black/[0.07] text-[#111113] shadow-[0_18px_45px_rgba(17,17,19,0.05)]';

  const glassSub = isDarkGlass
    ? 'bg-white/[0.03] border-white/[0.08] text-[#f5f5f7]'
    : 'bg-[#f6f5f2] border-black/[0.06] text-[#111113]';

  const glassPill = isDarkGlass
    ? 'bg-white/[0.05] hover:bg-white/[0.11] border-white/[0.09] text-[#e5e5ea]'
    : 'bg-white hover:bg-[#faf9f7] border-black/[0.08] text-[#1d1d1f] shadow-[0_1px_2px_rgba(0,0,0,0.03)]';

  const iconBadge = isDarkGlass
    ? 'w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.09] flex items-center justify-center shrink-0 text-white'
    : 'w-10 h-10 rounded-xl bg-white border border-black/[0.08] flex items-center justify-center shrink-0 text-[#111113] shadow-2xs';

  const primaryBtn = isDarkGlass
    ? 'bg-[#f5f5f7] hover:bg-white text-[#111113] shadow-sm'
    : 'bg-[#111113] hover:bg-black text-white shadow-sm';

  const inputClass = isDarkGlass
    ? 'w-full rounded-xl px-3.5 py-2.5 text-xs border bg-white/[0.03] border-white/[0.1] text-white placeholder:text-white/35 focus:outline-none focus:border-white/35 transition'
    : 'w-full rounded-xl px-3.5 py-2.5 text-xs border bg-[#f7f6f3] border-black/[0.08] text-[#111113] placeholder:text-black/35 focus:outline-none focus:border-black/30 transition';

  const mutedText = isDarkGlass ? 'text-white/55' : 'text-black/55';
  const subtleText = isDarkGlass ? 'text-white/38' : 'text-black/40';
  const tickColor = isDarkGlass ? 'border-white/20' : 'border-black/15';

  // Section-Specific Surface Distinctions
  const needsBoardSurface = isDarkGlass
    ? 'bg-[#161210]/85 border-[#e85d2a]/[0.18]'
    : 'bg-[#fdf8f5]/95 border-[#e85d2a]/[0.16]';

  const studiosCardSurface = isDarkGlass
    ? 'bg-[#0e0e11]/95 border-white/[0.1] hover:border-white/[0.22]'
    : 'bg-[#faf9f6]/95 border-black/[0.1] hover:border-black/[0.22]';

  const matchesLoungeSurface = isDarkGlass
    ? 'bg-gradient-to-br from-[#151519]/95 via-[#121215]/95 to-[#181311]/95 border-white/[0.1]'
    : 'bg-gradient-to-br from-white/95 via-[#faf9f6]/95 to-[#fdf7f3]/95 border-black/[0.08]';

  const connectOpacity = Math.min(1, Math.max(0, (dragX - 25) / 80));
  const passOpacity = Math.min(1, Math.max(0, (-dragX - 25) / 80));
  const dragIntensity = Math.min(1, Math.abs(dragX) / 140);
  const liveSweepOffset = Math.max(-135, Math.min(135, (dragX / 150) * 115));
  const mySocialPills = getSocialPills(myProfile?.social_links);

  const renderWaveformPlayer = (playerId: string, url?: string, label = '30s Mic Check') => {
    if (!url) return null;
    const isPlaying = playingMicId === playerId;
    const filledCount = isPlaying ? Math.round(audioProgress * WAVEFORM_BARS.length) : 0;

    return (
      <button
        type="button"
        onClick={() => toggleMicCheck(playerId, url)}
        className={`w-full px-4 py-3 rounded-2xl border flex items-center gap-3 transition active:scale-[0.99] ${
          isPlaying
            ? isDarkGlass
              ? 'bg-white/[0.09] border-white/25'
              : 'bg-black/[0.06] border-black/20'
            : glassSub
        }`}
      >
        <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition ${primaryBtn}`}>
          {isPlaying ? <Pause size={12} /> : <Play size={12} className="ml-0.5" />}
        </span>
        <div className="flex-1 min-w-0 text-left space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold">
              {isPlaying ? 'Playing Mic Check...' : label}
            </span>
            <span className={`text-[10px] font-medium tabular-nums ${isPlaying ? 'text-[#e85d2a]' : mutedText}`}>
              {isPlaying ? formatAudioSeconds(audioRemainingSec) : '0:30'}
            </span>
          </div>
          <div className="flex items-end gap-[3px] h-3.5">
            {WAVEFORM_BARS.map((height, idx) => {
              const isFilled = isPlaying && idx <= filledCount;
              return (
                <span
                  key={idx}
                  style={{ height: `${height}%` }}
                  className={`flex-1 rounded-full transition-colors duration-150 ${
                    isFilled
                      ? 'bg-[#e85d2a]'
                      : isDarkGlass
                      ? 'bg-white/25'
                      : 'bg-black/20'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </button>
    );
  };

  return (
    <>
      <style>{`
        @keyframes pn-section-in {
          0% { opacity: 0; transform: translateY(14px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes pn-halation-breath {
          0%, 76%, 100% { opacity: 0; transform: translate3d(0, 0, 0) scale(1); }
          86% { opacity: 0.28; transform: translate3d(-10px, 5px, 0) scale(1.04); }
          93% { opacity: 0.16; transform: translate3d(4px, -3px, 0) scale(1.02); }
        }
        @keyframes pn-grain-drift {
          0% { transform: translate(0, 0); }
          50% { transform: translate(-1.5%, 1%); }
          100% { transform: translate(0, 0); }
        }
        @keyframes pn-cc-sweep {
          0% { transform: translateX(-145%) skewX(-22deg); opacity: 0; }
          18% { opacity: 0.8; }
          75% { opacity: 0.6; }
          100% { transform: translateX(165%) skewX(-22deg); opacity: 0; }
        }
        @keyframes pn-apple-halo-burst {
          0% { transform: scale(0.72); opacity: 0; filter: blur(8px); }
          28% { opacity: 0.85; filter: blur(2px); }
          65% { opacity: 0.55; filter: blur(10px); }
          100% { transform: scale(1.55); opacity: 0; filter: blur(24px); }
        }
        @keyframes pn-card-rise {
          0% { transform: scale(0.95) translateY(14px); opacity: 0.55; filter: blur(2px); }
          100% { transform: scale(1) translateY(0); opacity: 1; filter: blur(0px); }
        }
        @keyframes pn-modal-pop {
          0% { opacity: 0; transform: translateY(14px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .pn-section-enter { animation: pn-section-in 560ms cubic-bezier(0.22, 1, 0.36, 1) both; }
        .pn-ambient-halation { animation: pn-halation-breath 30s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .pn-grain-motion { animation: pn-grain-drift 2.2s steps(3) infinite; }
        .pn-cc-sweep-run { animation: pn-cc-sweep 950ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .pn-halo-burst-run { animation: pn-apple-halo-burst 880ms cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .pn-card-rise-run { animation: pn-card-rise 520ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .pn-modal-pop { animation: pn-modal-pop 380ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      `}</style>

      <input ref={avatarInputRef} type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
      <input ref={audioInputRef} type="file" accept="audio/*" hidden onChange={handleAudioUpload} />

      {toast && (
        <div
          className={`fixed top-6 left-1/2 -translate-x-1/2 z-[110] px-4 py-2 rounded-full text-xs font-bold tracking-tight shadow-2xl border backdrop-blur-xl pn-modal-pop ${
            isDarkGlass
              ? 'bg-[#1c1c20]/95 border-white/15 text-white'
              : 'bg-[#111113]/95 border-black/10 text-white'
          }`}
        >
          {toast}
        </div>
      )}

      <div
        className={`fixed inset-0 ${standalone ? '' : 'md:left-64'} z-[15] flex flex-col overflow-hidden transition-colors duration-500 ${
          isDarkGlass ? 'bg-[#09090b]' : 'bg-[#f5f4f0]'
        }`}
      >
        {/* SUBTLE ARCHITECTURAL LINE-GRID PATTERN */}
        <div
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            backgroundImage: isDarkGlass
              ? 'linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)'
              : 'linear-gradient(to right, rgba(17,17,19,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,19,0.045) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        {/* SUBTLE AMBIENT HALATION */}
        <div
          className="pointer-events-none fixed inset-0 z-0 pn-ambient-halation"
          style={{
            background: isDarkGlass
              ? 'radial-gradient(ellipse at 86% 10%, rgba(232, 93, 42, 0.16) 0%, transparent 55%)'
              : 'radial-gradient(ellipse at 84% 12%, rgba(232, 93, 42, 0.09) 0%, transparent 50%)',
          }}
        />

        {/* MOTION-ACTIVATED HALATION & FILM GRAIN */}
        <div
          className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-700 ease-out"
          style={{
            opacity: isInMotion ? 1 : 0,
            background: isDarkGlass
              ? 'radial-gradient(ellipse at 80% 18%, rgba(232, 93, 42, 0.18) 0%, transparent 50%), radial-gradient(ellipse at 22% 76%, rgba(125, 178, 255, 0.12) 0%, transparent 52%)'
              : 'radial-gradient(ellipse at 80% 18%, rgba(232, 93, 42, 0.11) 0%, transparent 50%)',
          }}
        />

        <div
          className={`pointer-events-none fixed -inset-4 z-[1] transition-opacity duration-500 ease-out ${
            isInMotion ? 'pn-grain-motion' : ''
          }`}
          style={{
            opacity: isInMotion ? (isDarkGlass ? 0.14 : 0.07) : 0,
            mixBlendMode: isDarkGlass ? 'overlay' : 'multiply',
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          }}
        />

        {/* WEBSITE-WIDE SWISS-EDITORIAL HEADER */}
        <header
          className={`relative z-10 shrink-0 px-4 sm:px-6 lg:px-8 py-3.5 border-b backdrop-blur-2xl ${
            isDarkGlass
              ? 'bg-[#09090b]/85 border-white/[0.07] text-[#f5f5f7]'
              : 'bg-[#f5f4f0]/90 border-black/[0.06] text-[#111113]'
          }`}
        >
          <div className="max-w-6xl mx-auto w-full flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 p-1 ${
                  isDarkGlass
                    ? 'bg-white/[0.04] border-white/[0.1]'
                    : 'bg-white border-black/[0.08] shadow-2xs'
                }`}
              >
                <img src={LOGO_MARK} alt={BRAND_NAME} className="w-full h-full object-contain" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-extrabold uppercase tracking-[0.18em] shrink-0">
                    {BRAND_NAME}
                  </span>
                  {demoMode ? (
                    <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/35 text-amber-500 text-[8px] font-black uppercase tracking-wider shrink-0">
                      DEMO
                    </span>
                  ) : (
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest shrink-0 ${
                        isDarkGlass
                          ? 'bg-[#e85d2a]/15 text-[#f08c62] border border-[#e85d2a]/25'
                          : 'bg-[#e85d2a]/10 text-[#c94e22] border border-[#e85d2a]/20'
                      }`}
                    >
                      DFW
                    </span>
                  )}
                </div>
                <p className={`text-[10px] font-medium truncate ${mutedText}`}>
                  {myFollowerCount} Followers • {myFollowingCount} Following
                </p>
              </div>
            </div>

            {/* Desktop Top Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              {[
                { id: 'sec-discover', label: 'Discover' },
                { id: 'sec-needs', label: 'DFW Needs' },
                { id: 'sec-studios', label: 'Studios' },
                { id: 'sec-matches', label: 'Matches' },
              ].map((nav) => (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => scrollToSection(nav.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                    isDarkGlass
                      ? 'text-white/65 hover:text-white hover:bg-white/[0.06]'
                      : 'text-black/60 hover:text-black hover:bg-black/[0.05]'
                  }`}
                >
                  {nav.label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleOpenNotifications}
                title="Activity, DMs & Match Alerts"
                className={`relative w-8 h-8 rounded-full border flex items-center justify-center transition ${glassPill}`}
              >
                <Bell size={13} />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#e85d2a]" />
                )}
              </button>
              <button
                type="button"
                onClick={handleToggleDemoMode}
                title={demoMode ? 'Exit Demo Mode' : 'Load Demo Data'}
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition ${
                  demoMode
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-500'
                    : glassPill
                }`}
              >
                <FlaskConical size={13} />
              </button>
              <button
                type="button"
                onClick={() => setIsDarkGlass((d) => !d)}
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition ${glassPill}`}
                title="Toggle Light / Dark"
              >
                {isDarkGlass ? <Sun size={13} /> : <Moon size={13} />}
              </button>
              <button
                type="button"
                onClick={handleOpenMyKit}
                className={`inline-flex items-center gap-1.5 px-3 h-8 rounded-full text-[11px] font-bold transition active:scale-95 ${primaryBtn}`}
              >
                <IconMediaKit className="w-3.5 h-3.5" /> Kit
              </button>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition ${glassPill}`}
              >
                <LogOut size={13} />
              </button>
            </div>
          </div>
        </header>

        {/* MAIN SCROLLABLE WEBSITE CANVAS (WIDE DESKTOP LAYOUT) */}
        <main className={`relative z-10 flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-8 lg:pt-12 ${standalone ? 'pb-24' : 'pb-36 md:pb-24'}`}>
          <div className="max-w-6xl mx-auto space-y-16 lg:space-y-20">
            {isLoading ? (
              <div className="py-28 flex flex-col items-center justify-center gap-3">
                <img src={LOGO_MARK} alt={BRAND_NAME} className="w-8 h-8 object-contain animate-pulse" />
                <p className={`text-[11px] font-bold uppercase tracking-[0.18em] ${mutedText}`}>
                  Setting the table...
                </p>
              </div>
            ) : (
              <>
                {/* ======================== 1. HERO MASTHEAD: LUKE 24:17 & WHY WE EXIST ======================== */}
                <FadeInSection delay={0}>
                  <div className={`relative rounded-[32px] border backdrop-blur-2xl p-6 sm:p-8 lg:p-10 overflow-hidden ${glassCard}`}>
                    {/* Architectural Corner Ticks */}
                    <span className={`pointer-events-none absolute top-5 left-5 w-3 h-3 border-t border-l ${tickColor}`} />
                    <span className={`pointer-events-none absolute top-5 right-5 w-3 h-3 border-t border-r ${tickColor}`} />
                    <span className={`pointer-events-none absolute bottom-5 left-5 w-3 h-3 border-b border-l ${tickColor}`} />
                    <span className={`pointer-events-none absolute bottom-5 right-5 w-3 h-3 border-b border-r ${tickColor}`} />

                    {/* Faint Oversized TABLE 24 Watermark */}
                    <img
                      src={isDarkGlass ? LOGO_WATERMARK_DARK : LOGO_WATERMARK_LIGHT}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-10 -bottom-10 w-64 h-64 object-contain opacity-[0.04] rotate-[-6deg]"
                    />

                    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                      {/* Left Column: Mission & Navigation */}
                      <div className="lg:col-span-7 space-y-5">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.18em] ${
                              isDarkGlass
                                ? 'bg-[#e85d2a]/15 text-[#f08c62] border border-[#e85d2a]/25'
                                : 'bg-[#e85d2a]/10 text-[#c94e22] border border-[#e85d2a]/20'
                            }`}
                          >
                            <IconScripture className="w-3.5 h-3.5" /> Luke 24:17
                          </span>
                          <span className={`text-[11px] font-semibold tracking-wide ${subtleText}`}>
                            {myProfile?.name ? `Welcome back, ${myProfile.name.split(' ')[0]}` : 'DFW Christian Podcast Network'}
                          </span>
                        </div>

                        <div className="space-y-3">
                          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.1]">
                            Have a Seat at the Table
                          </h1>
                          <p className={`text-sm sm:text-[15px] leading-relaxed max-w-2xl ${mutedText}`}>
                            Just as Jesus stepped into the conversation on the road to Emmaus,{' '}
                            <span className={isDarkGlass ? 'text-white font-semibold' : 'text-[#111113] font-semibold'}>
                              {BRAND_NAME}
                            </span>{' '}
                            exists to bring Christian creatives in the podcast space together. Connect with local hosts, guests, and studios so every episode becomes an invitation to point the world to Christ.
                          </p>
                        </div>

                        {/* Branded Quick-Jump Pills */}
                        <div className="flex items-center gap-2 flex-wrap pt-1">
                          <button
                            type="button"
                            onClick={() => scrollToSection('sec-discover')}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-[11px] font-bold whitespace-nowrap transition active:scale-95 ${glassPill}`}
                          >
                            <IconDiscover className="w-3.5 h-3.5" /> Discover ({swipeDeck.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => scrollToSection('sec-needs')}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-[11px] font-bold whitespace-nowrap transition active:scale-95 ${glassPill}`}
                          >
                            <IconNeeds className="w-3.5 h-3.5" /> Needs ({effectiveNeeds.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => scrollToSection('sec-studios')}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-[11px] font-bold whitespace-nowrap transition active:scale-95 ${glassPill}`}
                          >
                            <IconStudios className="w-3.5 h-3.5" /> Studios ({effectiveStudios.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => scrollToSection('sec-matches')}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-[11px] font-bold whitespace-nowrap transition active:scale-95 ${glassPill}`}
                          >
                            <IconMatches className="w-3.5 h-3.5" /> Matches ({mutualProfiles.length})
                          </button>
                        </div>
                      </div>

                      {/* Right Column: Framed Scripture Anchor */}
                      <div className="lg:col-span-5">
                        <div
                          className={`p-6 rounded-[24px] border-l-4 border-l-[#e85d2a] border space-y-4 ${
                            isDarkGlass
                              ? 'bg-white/[0.03] border-white/[0.08]'
                              : 'bg-[#f8f7f4] border-black/[0.06]'
                          }`}
                        >
                          <p className={`text-[10px] font-bold uppercase tracking-[0.2em] text-[#e85d2a]`}>
                            Why We Exist
                          </p>
                          <p className={`text-base sm:text-lg italic leading-relaxed font-medium ${isDarkGlass ? 'text-white/90' : 'text-black/85'}`}>
                            “And he said to them, ‘What is this conversation that you are holding with each other as you walk?’”
                          </p>
                          <div className="flex items-center justify-between pt-2 border-t border-current/10">
                            <span className={`text-[11px] font-bold uppercase tracking-[0.16em] ${mutedText}`}>
                              Luke 24:17 (ESV)
                            </span>
                            <img src={LOGO_MARK} alt="" className="w-5 h-5 object-contain opacity-80" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </FadeInSection>

                {/* Incomplete Kit Prompt */}
                {!myProfile && !demoMode && (
                  <FadeInSection delay={60}>
                    <div className={`p-5 sm:p-6 rounded-[24px] border backdrop-blur-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${glassCard}`}>
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className={iconBadge}>
                          <IconMediaKit className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold">Finish Your Media Kit</p>
                          <p className={`text-xs ${mutedText}`}>
                            Answer 4 quick questions so DFW hosts &amp; guests can match with you.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setWizardStep(0);
                          setShowOnboardingWizard(true);
                        }}
                        className={`px-5 py-2.5 rounded-full text-xs font-bold shrink-0 transition active:scale-95 ${primaryBtn}`}
                      >
                        Start Setup
                      </button>
                    </div>
                  </FadeInSection>
                )}

                <SectionDivider isDark={isDarkGlass} />

                {/* ======================== 2. DISCOVER DFW (SPLIT DESKTOP STAGE) ======================== */}
                <FadeInSection id="sec-discover" delay={90}>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                    {/* Left Control Rail */}
                    <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-6">
                      <div className="flex items-center gap-3.5">
                        <div className={iconBadge}>
                          <IconDiscover className="w-4 h-4" />
                        </div>
                        <div>
                          <p className={`text-[10px] font-bold uppercase tracking-[0.2em] text-[#e85d2a]`}>
                            01 • Connect
                          </p>
                          <h2 className="text-2xl font-bold tracking-tight leading-tight">Discover DFW</h2>
                        </div>
                      </div>

                      <p className={`text-xs sm:text-sm leading-relaxed ${mutedText}`}>
                        Swipe right to connect with local hosts, guests, and creatives. Flip any card to preview their full Media Kit and 30s Mic Check.
                      </p>

                      {/* View Switcher */}
                      <div
                        className={`grid grid-cols-3 p-1 rounded-full border ${
                          isDarkGlass ? 'bg-white/[0.03] border-white/[0.08]' : 'bg-black/[0.04] border-black/[0.06]'
                        }`}
                      >
                        {(['all', 'following', 'connected'] as const).map((nf) => (
                          <button
                            key={nf}
                            type="button"
                            onClick={() => setNetworkFilter(nf)}
                            className={`py-2 rounded-full text-[11px] font-bold transition ${
                              networkFilter === nf
                                ? primaryBtn
                                : isDarkGlass
                                ? 'text-white/55 hover:text-white'
                                : 'text-black/55 hover:text-black'
                            }`}
                          >
                            {nf === 'all' ? `Deck (${swipeDeck.length})` : nf === 'following' ? 'Following' : 'Mutual'}
                          </button>
                        ))}
                      </div>

                      {/* Search & Filters */}
                      <div className="space-y-3">
                        <div className="relative">
                          <Search size={14} className={`absolute left-4 top-1/2 -translate-y-1/2 ${subtleText}`} />
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search hosts, guests, topics, cities..."
                            className={`w-full rounded-full pl-10 pr-4 py-2.5 text-xs font-medium border focus:outline-none transition ${
                              isDarkGlass
                                ? 'bg-white/[0.03] border-white/[0.09] text-white placeholder:text-white/35 focus:border-white/25'
                                : 'bg-white border-black/[0.07] text-[#111113] placeholder:text-black/35 focus:border-black/25'
                            }`}
                          />
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => setDfwOnly((v) => !v)}
                            className={`px-3 py-1.5 rounded-full border text-[10px] font-bold whitespace-nowrap transition ${
                              dfwOnly ? primaryBtn : glassPill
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
                              className={`px-3 py-1.5 rounded-full border text-[10px] font-bold whitespace-nowrap transition ${
                                roleFilter === r ? primaryBtn : glassPill
                              }`}
                            >
                              {r}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right Interactive Stage */}
                    <div className="lg:col-span-7">
                      {networkFilter === 'all' ? (
                        currentSwipeCard ? (
                          <div className="max-w-md mx-auto space-y-5">
                            <div className="relative select-none" style={{ perspective: '1400px' }}>
                              {haloBurst && (
                                <div
                                  key={haloBurst.key}
                                  className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-visible"
                                >
                                  <div
                                    className="w-72 h-72 rounded-full pn-halo-burst-run"
                                    style={{
                                      border:
                                        haloBurst.type === 'connect'
                                          ? '3px solid rgba(255, 255, 255, 0.92)'
                                          : '2px solid rgba(220, 226, 238, 0.55)',
                                      boxShadow:
                                        haloBurst.type === 'connect'
                                          ? '0 0 38px 10px rgba(255, 255, 255, 0.45), 0 0 80px 24px rgba(232, 93, 42, 0.35)'
                                          : '0 0 32px 8px rgba(200, 210, 225, 0.2)',
                                    }}
                                  />
                                </div>
                              )}

                              {nextSwipeCard && (
                                <div
                                  className={`pointer-events-none absolute inset-x-3 top-3 bottom-0 rounded-[28px] border transition-all duration-300 ${glassCard}`}
                                  style={{
                                    opacity: 0.4 + dragIntensity * 0.28,
                                    transform: `scale(${0.95 + dragIntensity * 0.03}) translateY(${6 - dragIntensity * 6}px)`,
                                  }}
                                />
                              )}

                              {(() => {
                                const { profile, score } = currentSwipeCard;
                                const followsMe = isFollowedBy(profile.user_id);
                                const followerCount = getFollowerCount(profile.user_id);
                                const socialPills = getSocialPills(profile.social_links);
                                const isFlipped = flippedCardId === profile.user_id;
                                const talkingPoints = profile.talking_points || [];

                                return (
                                  <div
                                    key={profile.user_id}
                                    onPointerDown={handlePointerDown}
                                    onPointerMove={handlePointerMove}
                                    onPointerUp={handlePointerUp}
                                    onPointerCancel={handlePointerUp}
                                    style={{
                                      transform: `translate3d(${dragX}px, ${dragY}px, 0) rotate(${dragX * 0.042}deg)`,
                                      transition: isDragging
                                        ? 'none'
                                        : 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
                                    }}
                                    className={`relative z-10 touch-pan-y cursor-grab active:cursor-grabbing ${
                                      isCardEntering ? 'pn-card-rise-run' : ''
                                    }`}
                                  >
                                    {connectOpacity > 0 && (
                                      <div
                                        style={{ opacity: connectOpacity }}
                                        className="pointer-events-none absolute top-8 left-5 z-40 px-3.5 py-1 rounded-xl border border-white/60 bg-black/60 backdrop-blur-md text-white font-bold text-sm tracking-[0.18em] uppercase -rotate-6"
                                      >
                                        CONNECT
                                      </div>
                                    )}
                                    {passOpacity > 0 && (
                                      <div
                                        style={{ opacity: passOpacity }}
                                        className="pointer-events-none absolute top-8 right-5 z-40 px-3.5 py-1 rounded-xl border border-white/35 bg-black/60 backdrop-blur-md text-white/80 font-bold text-sm tracking-[0.18em] uppercase rotate-6"
                                      >
                                        PASS
                                      </div>
                                    )}

                                    <div
                                      style={{
                                        transformStyle: 'preserve-3d',
                                        transform: isFlipped
                                          ? 'rotateY(180deg) scale(0.995)'
                                          : 'rotateY(0deg) scale(1)',
                                        transition: 'transform 640ms cubic-bezier(0.22, 1, 0.36, 1)',
                                      }}
                                      className="relative w-full"
                                    >
                                      {/* FRONT FACE */}
                                      <div
                                        style={{
                                          backfaceVisibility: 'hidden',
                                          WebkitBackfaceVisibility: 'hidden',
                                        }}
                                        className={`relative rounded-[28px] border backdrop-blur-2xl overflow-hidden transition-shadow duration-300 ${glassCard} ${
                                          isFlipped ? 'pointer-events-none' : ''
                                        }`}
                                      >
                                        <div
                                          className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[28px] transition-opacity duration-300"
                                          style={{ opacity: isDragging ? Math.max(0.24, dragIntensity * 0.85) : 0 }}
                                        >
                                          <div
                                            className="absolute -inset-y-12 left-0 w-[68%] h-[140%]"
                                            style={{
                                              transform: `translateX(${liveSweepOffset}%) skewX(-22deg)`,
                                              background:
                                                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.06) 24%, rgba(255,255,255,0.34) 48%, rgba(232,93,42,0.16) 68%, transparent 100%)',
                                              mixBlendMode: 'screen',
                                            }}
                                          />
                                        </div>

                                        <div
                                          key={`front-sweep-${sweepKey}`}
                                          className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[28px]"
                                        >
                                          <div
                                            className="absolute -inset-y-12 left-0 w-[58%] h-[140%] pn-cc-sweep-run"
                                            style={{
                                              background:
                                                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.04) 22%, rgba(255,255,255,0.28) 50%, rgba(232,93,42,0.12) 72%, transparent 100%)',
                                              mixBlendMode: 'screen',
                                            }}
                                          />
                                        </div>

                                        <div className="relative px-6 pt-48 pb-4 flex flex-col justify-end overflow-hidden">
                                          <div
                                            className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden"
                                            style={{
                                              maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 52%, rgba(0,0,0,0) 100%)',
                                              WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 52%, rgba(0,0,0,0) 100%)',
                                            }}
                                          >
                                            {profile.photo_url ? (
                                              <img
                                                src={profile.photo_url}
                                                alt={profile.name}
                                                draggable={false}
                                                className="w-full h-full object-cover object-center"
                                              />
                                            ) : (
                                              <div className="w-full h-full flex items-center justify-center bg-white/[0.03] text-5xl font-black opacity-25">
                                                {getInitials(profile.name)}
                                              </div>
                                            )}
                                            <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/35" />
                                          </div>

                                          <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-1.5">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                              <span className="px-2.5 py-1 rounded-full bg-black/55 border border-white/15 backdrop-blur-xl text-[10px] font-semibold text-white/95 flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-[#e85d2a]" />
                                                {score}% Match
                                              </span>
                                              {followsMe && (
                                                <span className="px-2.5 py-1 rounded-full bg-white/90 text-[#111113] text-[9px] font-bold uppercase tracking-wider">
                                                  Follows You
                                                </span>
                                              )}
                                            </div>
                                            <span className="px-2.5 py-1 rounded-full bg-black/45 border border-white/10 backdrop-blur-xl text-[10px] font-semibold text-white/80 flex items-center gap-1 shrink-0">
                                              <Users size={10} /> {followerCount}
                                            </span>
                                          </div>

                                          <div className="relative z-10 space-y-1.5">
                                            <h3 className="text-2xl font-bold tracking-tight">{profile.name}</h3>
                                            <p className={`text-xs font-medium ${mutedText}`}>
                                              {profile.headline || profile.role} • {profile.city}
                                            </p>

                                            {profile.show_name && (
                                              <p className={`text-[11px] font-semibold flex items-center gap-1.5 pt-0.5 ${isDarkGlass ? 'text-[#f08c62]' : 'text-[#c94e22]'}`}>
                                                <Radio size={11} /> {profile.show_name}
                                              </p>
                                            )}

                                            <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
                                              <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-semibold ${glassPill}`}>
                                                {profile.role}
                                              </span>
                                              {profile.in_person_dfw && (
                                                <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-semibold inline-flex items-center gap-1 ${glassPill}`}>
                                                  <MapPin size={9} /> In-Person DFW
                                                </span>
                                              )}
                                              {profile.ready_this_week && (
                                                <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-semibold inline-flex items-center gap-1 ${glassPill}`}>
                                                  <Clock size={9} /> Ready This Week
                                                </span>
                                              )}
                                            </div>
                                          </div>
                                        </div>

                                        <div className="px-6 pb-6 space-y-3.5">
                                          {renderWaveformPlayer(profile.user_id, profile.mic_check_url)}

                                          {profile.bio && (
                                            <p className={`text-xs leading-relaxed line-clamp-2 ${mutedText}`}>
                                              {profile.bio}
                                            </p>
                                          )}

                                          <button
                                            type="button"
                                            onClick={() => triggerCardFlip(profile.user_id)}
                                            className={`w-full py-2.5 rounded-2xl border text-[11px] font-semibold flex items-center justify-center gap-1.5 transition active:scale-[0.99] ${glassPill}`}
                                          >
                                            <RefreshCw size={12} className={mutedText} /> Flip for Full Kit
                                          </button>
                                        </div>
                                      </div>

                                      {/* BACK FACE (FULL MEDIA KIT) */}
                                      <div
                                        style={{
                                          transform: 'rotateY(180deg)',
                                          backfaceVisibility: 'hidden',
                                          WebkitBackfaceVisibility: 'hidden',
                                        }}
                                        className={`absolute inset-0 rounded-[28px] border backdrop-blur-2xl flex flex-col overflow-hidden ${
                                          isDarkGlass
                                            ? 'bg-[#121215]/96 border-white/[0.12] text-[#f5f5f7] shadow-[0_24px_60px_rgba(0,0,0,0.65)]'
                                            : 'bg-white/96 border-black/[0.08] text-[#111113] shadow-[0_20px_50px_rgba(17,17,19,0.1)]'
                                        } ${!isFlipped ? 'pointer-events-none' : ''}`}
                                      >
                                        <div
                                          className={`shrink-0 px-5 py-4 border-b flex items-center justify-between gap-2 ${
                                            isDarkGlass ? 'border-white/[0.08]' : 'border-black/[0.06]'
                                          }`}
                                        >
                                          <div className="flex items-center gap-2.5 min-w-0">
                                            <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0 bg-white/[0.06] flex items-center justify-center font-bold text-xs">
                                              {profile.photo_url ? (
                                                <img src={profile.photo_url} alt={profile.name} className="w-full h-full object-cover" />
                                              ) : (
                                                getInitials(profile.name)
                                              )}
                                            </div>
                                            <div className="min-w-0">
                                              <p className="text-sm font-bold truncate">{profile.name}</p>
                                              <p className={`text-[10px] font-medium truncate ${mutedText}`}>
                                                {profile.role} • {profile.city}
                                              </p>
                                            </div>
                                          </div>

                                          <button
                                            type="button"
                                            onClick={() => triggerCardFlip(null)}
                                            className={`px-3 py-1.5 rounded-full border text-[10px] font-semibold inline-flex items-center gap-1 shrink-0 transition active:scale-95 ${glassPill}`}
                                          >
                                            <RefreshCw size={11} /> Flip Back
                                          </button>
                                        </div>

                                        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
                                          {profile.show_name && (
                                            <p className={`text-xs font-semibold flex items-center gap-1.5 ${isDarkGlass ? 'text-[#f08c62]' : 'text-[#c94e22]'}`}>
                                              <Radio size={12} /> {profile.show_name}
                                            </p>
                                          )}

                                          {profile.bio && (
                                            <div className="space-y-1">
                                              <p className={`text-[9px] font-bold uppercase tracking-widest ${subtleText}`}>About</p>
                                              <p className={`text-xs leading-relaxed ${mutedText}`}>{profile.bio}</p>
                                            </div>
                                          )}

                                          {profile.testimony_hook && (
                                            <div className={`p-3.5 rounded-2xl border space-y-1 ${glassSub}`}>
                                              <p className={`text-[9px] font-bold uppercase tracking-widest flex items-center gap-1 ${subtleText}`}>
                                                <Sparkles size={10} className="text-[#e85d2a]" /> Testimony / Hook
                                              </p>
                                              <p className="text-xs leading-relaxed">{profile.testimony_hook}</p>
                                            </div>
                                          )}

                                          {talkingPoints.length > 0 && (
                                            <div className={`p-3.5 rounded-2xl border space-y-1.5 ${glassSub}`}>
                                              <p className={`text-[9px] font-bold uppercase tracking-widest ${subtleText}`}>
                                                Episode Topics
                                              </p>
                                              <ul className="space-y-1 text-xs opacity-85">
                                                {talkingPoints.map((tp, idx) => (
                                                  <li key={idx} className="flex items-start gap-1.5">
                                                    <span className="text-[#e85d2a]">•</span>
                                                    <span>{tp}</span>
                                                  </li>
                                                ))}
                                              </ul>
                                            </div>
                                          )}

                                          {socialPills.length > 0 && (
                                            <div className="space-y-1.5">
                                              <p className={`text-[9px] font-bold uppercase tracking-widest ${subtleText}`}>
                                                Podcast &amp; Socials
                                              </p>
                                              <div className="flex flex-wrap gap-1.5">
                                                {socialPills.map((sp) => (
                                                  <a
                                                    key={sp.key}
                                                    href={sp.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={`px-2.5 py-1 rounded-full border text-[10px] font-semibold inline-flex items-center gap-1 transition ${glassPill}`}
                                                  >
                                                    {sp.key === 'podcast' ? (
                                                      <Radio size={10} />
                                                    ) : sp.key === 'website' ? (
                                                      <Globe size={10} />
                                                    ) : (
                                                      <ExternalLink size={10} />
                                                    )}
                                                    {sp.label}
                                                  </a>
                                                ))}
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>

                            <div className="flex items-center justify-center gap-5 pt-1">
                              <button
                                type="button"
                                onClick={() => triggerSwipeAction('left', currentSwipeCard.profile)}
                                title="Pass"
                                className={`w-[52px] h-[52px] rounded-full border flex items-center justify-center transition active:scale-90 ${glassPill}`}
                              >
                                <X size={19} />
                              </button>

                              {effectivePassedIds.length > 0 && (
                                <button
                                  type="button"
                                  onClick={handleUndoPass}
                                  title="Undo Pass"
                                  className={`w-10 h-10 rounded-full border flex items-center justify-center transition active:scale-90 ${glassPill}`}
                                >
                                  <RotateCcw size={14} />
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => triggerSwipeAction('right', currentSwipeCard.profile)}
                                title="Connect"
                                className={`w-[52px] h-[52px] rounded-full flex items-center justify-center transition active:scale-90 ${primaryBtn}`}
                              >
                                <Plus size={21} />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className={`p-10 rounded-[28px] border text-center space-y-3 ${glassCard}`}>
                            <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center mx-auto ${glassSub}`}>
                              <CheckCircle2 size={18} />
                            </div>
                            <p className="text-sm font-bold">You’ve seen everyone in the deck</p>
                            <p className={`text-xs ${mutedText}`}>
                              {effectivePassedIds.length > 0
                                ? `${effectivePassedIds.length} passed profiles ready to review.`
                                : 'Invite another Christian podcaster or guest to pull up a seat.'}
                            </p>
                            <div className="flex items-center justify-center gap-2 pt-1">
                              {effectivePassedIds.length > 0 && (
                                <button
                                  type="button"
                                  onClick={handleResetDeck}
                                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition ${primaryBtn}`}
                                >
                                  <RotateCcw size={13} /> Review Passed
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={handleInviteCreator}
                                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-semibold transition ${glassPill}`}
                              >
                                <UserPlus size={13} /> Invite Creator
                              </button>
                            </div>
                          </div>
                        )
                      ) : matchedProfiles.length === 0 ? (
                        <div className={`p-10 rounded-[26px] border text-center space-y-2 ${glassCard}`}>
                          <p className="text-sm font-bold">
                            {networkFilter === 'following' ? 'Not following anyone yet' : 'No mutual matches yet'}
                          </p>
                          <p className={`text-xs ${mutedText}`}>
                            Switch back to Deck and swipe right to connect.
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {matchedProfiles.map(({ profile, score }) => {
                            const following = isFollowing(profile.user_id);
                            const mutual = following && isFollowedBy(profile.user_id);
                            return (
                              <div
                                key={profile.user_id}
                                className={`p-5 rounded-[24px] border backdrop-blur-2xl space-y-3.5 transition-transform duration-300 hover:-translate-y-0.5 ${glassCard}`}
                              >
                                <div className="flex items-center gap-3.5">
                                  <div className="w-11 h-11 rounded-2xl overflow-hidden shrink-0 bg-white/[0.06] flex items-center justify-center font-bold text-xs">
                                    {profile.photo_url ? (
                                      <img src={profile.photo_url} alt={profile.name} className="w-full h-full object-cover" />
                                    ) : (
                                      getInitials(profile.name)
                                    )}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5">
                                      <h3 className="text-sm font-bold truncate">{profile.name}</h3>
                                      {mutual && (
                                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[9px] font-bold uppercase shrink-0">
                                          Connected
                                        </span>
                                      )}
                                    </div>
                                    <p className={`text-[11px] font-medium truncate ${mutedText}`}>
                                      {profile.headline || profile.role} • {profile.city} • {score}%
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={togglingFollowId === profile.user_id}
                                    onClick={() => handleToggleFollow(profile)}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition ${glassPill}`}
                                  >
                                    <UserCheck size={13} /> {mutual ? 'Connected' : 'Following'}
                                  </button>
                                  {mutual ? (
                                    <button
                                      type="button"
                                      onClick={() => handleDirectMessage(profile.user_id, profile.name, profile.photo_url)}
                                      className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${primaryBtn}`}
                                    >
                                      <MessageCircle size={13} /> Message
                                    </button>
                                  ) : (
                                    <div className={`flex-1 py-2 px-2 rounded-xl border text-[10px] font-medium flex items-center justify-center gap-1 opacity-55 ${glassSub}`}>
                                      <Lock size={11} /> Awaiting Mutual
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </FadeInSection>

                <SectionDivider isDark={isDarkGlass} />

                {/* ======================== 3. DFW NEEDS (WARM EDITORIAL BULLETIN BOARD) ======================== */}
                <FadeInSection id="sec-needs" delay={140}>
                  <div className={`rounded-[32px] border p-6 sm:p-8 lg:p-10 space-y-6 ${needsBoardSurface}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-current/10">
                      <div className="flex items-center gap-3.5">
                        <div className={iconBadge}>
                          <IconNeeds className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#e85d2a]">
                            02 • Bulletin Board
                          </p>
                          <h2 className="text-2xl font-bold tracking-tight leading-tight">DFW Needs</h2>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowNeedModal(true)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#e85d2a] hover:bg-[#d65020] text-white text-xs font-bold transition active:scale-95 shrink-0"
                      >
                        <Plus size={13} /> Post Need
                      </button>
                    </div>

                    {effectiveNeeds.length === 0 ? (
                      <div className={`p-8 rounded-[22px] border text-center space-y-1.5 ${glassSub}`}>
                        <p className="text-sm font-bold">No active DFW needs yet</p>
                        <p className={`text-xs ${mutedText}`}>
                          Need a last-minute guest, editor, or trailer swap? Tap Post Need.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {effectiveNeeds.map((n) => (
                          <div
                            key={n.id}
                            className={`p-5 sm:p-6 rounded-[20px] border border-l-[3px] border-l-[#e85d2a] backdrop-blur-xl flex flex-col justify-between gap-3 transition-all duration-300 hover:-translate-y-0.5 ${glassCard}`}
                          >
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                                    isDarkGlass
                                      ? 'bg-[#e85d2a]/15 text-[#f08c62]'
                                      : 'bg-[#e85d2a]/10 text-[#c94e22]'
                                  }`}
                                >
                                  {n.tag}
                                </span>
                                <div className="flex items-center gap-2">
                                  <span className={`text-[10px] font-medium ${mutedText}`}>
                                    {n.city} • {formatShortDate(n.created_at)}
                                  </span>
                                  {(n.user_id === effectiveUserId || n.id.startsWith('demo-need-')) && (
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteNeed(n.id)}
                                      className="opacity-45 hover:text-red-400"
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  )}
                                </div>
                              </div>
                              <h3 className="text-[15px] font-bold leading-snug">{n.title}</h3>
                              {n.details && <p className={`text-xs leading-relaxed ${mutedText}`}>{n.details}</p>}
                            </div>
                            <div className="pt-3 border-t border-current/10 flex items-center justify-between">
                              <span className={`text-[11px] font-semibold flex items-center gap-1.5 ${mutedText}`}>
                                <Clock size={11} className="text-[#e85d2a]" /> {n.timeframe || 'Flexible'}
                              </span>
                              <span className={`text-[11px] font-medium ${subtleText}`}>{n.author_name}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </FadeInSection>

                <SectionDivider isDark={isDarkGlass} />

                {/* ======================== 4. DFW STUDIOS (ARCHITECTURAL SPEC DIRECTORY) ======================== */}
                <FadeInSection id="sec-studios" delay={180} className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 px-1">
                    <div className="flex items-center gap-3.5">
                      <div className={iconBadge}>
                        <IconStudios className="w-4 h-4" />
                      </div>
                      <div>
                        <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${subtleText}`}>
                          03 • Spec Directory
                        </p>
                        <h2 className="text-2xl font-bold tracking-tight leading-tight">DFW Studios &amp; Media Rooms</h2>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowStudioModal(true)}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold transition active:scale-95 shrink-0 ${primaryBtn}`}
                    >
                      <Plus size={13} /> List Space
                    </button>
                  </div>

                  {effectiveStudios.length === 0 ? (
                    <div className={`p-8 rounded-[24px] border text-center space-y-1.5 ${glassCard}`}>
                      <p className="text-sm font-bold">No DFW studios listed yet</p>
                      <p className={`text-xs ${mutedText}`}>
                        Have a church media room or creator studio? Tap List Space to share it.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {effectiveStudios.map((st) => (
                        <div
                          key={st.id}
                          className={`rounded-[22px] border p-6 flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-0.5 ${studiosCardSurface}`}
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className={`font-mono text-[10px] font-bold uppercase tracking-widest ${subtleText}`}>
                                {st.type}
                              </span>
                              <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold shrink-0 ${primaryBtn}`}>
                                {st.rate_label}
                              </span>
                            </div>

                            <div className="space-y-1">
                              <h3 className="text-base font-bold tracking-tight">{st.name}</h3>
                              <p className={`text-xs font-medium flex items-center gap-1.5 ${mutedText}`}>
                                <MapPin size={12} className="text-[#e85d2a] shrink-0" /> {st.city}
                              </p>
                              <p className={`text-[11px] ${subtleText}`}>{st.availability}</p>
                            </div>
                          </div>

                          <div className="space-y-3 pt-4 border-t border-current/10">
                            <div className="grid grid-cols-2 gap-2 font-mono text-[11px] font-bold">
                              <div className={`px-3 py-2 rounded-xl border flex items-center gap-1.5 ${glassSub}`}>
                                <Mic size={11} className="text-[#e85d2a]" /> {st.mics} MICS
                              </div>
                              <div className={`px-3 py-2 rounded-xl border flex items-center gap-1.5 ${glassSub}`}>
                                <Camera size={11} className="text-[#e85d2a]" /> {st.video_cameras} CAMS
                              </div>
                            </div>
                            {st.contact_info && (
                              <p className="text-[11px] font-semibold text-[#e85d2a] truncate">
                                Contact: {st.contact_info}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </FadeInSection>

                <SectionDivider isDark={isDarkGlass} />

                {/* ======================== 5. MUTUAL CONNECTIONS ("YOUR TABLE" LOUNGE) ======================== */}
                <FadeInSection id="sec-matches" delay={220}>
                  <div className={`rounded-[32px] border p-6 sm:p-8 lg:p-10 space-y-6 ${matchesLoungeSurface}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className={iconBadge}>
                          <IconMatches className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#e85d2a]">
                            04 • Your Table
                          </p>
                          <h2 className="text-2xl font-bold tracking-tight leading-tight">Mutual Connections</h2>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleInviteCreator}
                        className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full border text-xs font-bold transition active:scale-95 shrink-0 ${glassPill}`}
                      >
                        <UserPlus size={12} /> Invite a Creator
                      </button>
                    </div>

                    {mutualProfiles.length === 0 ? (
                      <div className={`p-8 rounded-[22px] border text-center space-y-2 ${glassSub}`}>
                        <p className="text-sm font-bold">No mutual matches yet</p>
                        <p className={`text-xs ${mutedText}`}>
                          Swipe right in Discover — once they connect back, Direct Messaging unlocks right here.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {mutualProfiles.map((profile) => (
                          <div
                            key={profile.user_id}
                            className={`p-4 sm:p-5 rounded-[22px] border backdrop-blur-2xl flex items-center justify-between gap-3 transition-all duration-300 hover:-translate-y-0.5 ${glassCard}`}
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 bg-white/[0.06] flex items-center justify-center font-bold text-xs">
                                {profile.photo_url ? (
                                  <img src={profile.photo_url} alt={profile.name} className="w-full h-full object-cover" />
                                ) : (
                                  getInitials(profile.name)
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-bold truncate">{profile.name}</p>
                                <p className={`text-[11px] font-medium truncate ${mutedText}`}>
                                  {profile.role} • {profile.city}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDirectMessage(profile.user_id, profile.name, profile.photo_url)}
                              className={`px-4 py-2 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 shrink-0 transition ${primaryBtn}`}
                            >
                              <MessageCircle size={12} /> Message
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </FadeInSection>

                {/* Minimal Brand Footer */}
                <div className="pt-4 pb-6 flex flex-col items-center justify-center gap-2.5 text-center">
                  <img
                    src={isDarkGlass ? LOGO_WATERMARK_DARK : LOGO_WATERMARK_LIGHT}
                    alt={BRAND_NAME}
                    className="w-6 h-6 object-contain opacity-45"
                  />
                  <p className={`text-[10px] font-bold uppercase tracking-[0.24em] ${subtleText}`}>
                    {BRAND_NAME} • DFW • LUKE 24:17
                  </p>
                </div>
              </>
            )}
          </div>
        </main>
      </div>

      {/* ======================== MODAL: BUILT-IN DIRECT MESSAGE CHAT ======================== */}
      {activeDmTarget && (
        <div
          className="fixed inset-0 z-[98] bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActiveDmTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full sm:max-w-md h-[82vh] sm:h-[74vh] rounded-t-[28px] sm:rounded-[28px] border backdrop-blur-3xl flex flex-col overflow-hidden shadow-2xl pn-modal-pop ${
              isDarkGlass ? 'bg-[#121215]/98 border-white/15 text-[#f5f5f7]' : 'bg-white border-black/10 text-[#111113]'
            }`}
          >
            <div
              className={`shrink-0 px-5 py-4 border-b flex items-center justify-between gap-2 ${
                isDarkGlass ? 'border-white/[0.08]' : 'border-black/[0.06]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0 bg-white/[0.06] flex items-center justify-center font-bold text-xs">
                  {activeDmTarget.photo_url ? (
                    <img src={activeDmTarget.photo_url} alt={activeDmTarget.name} className="w-full h-full object-cover" />
                  ) : (
                    getInitials(activeDmTarget.name)
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">{activeDmTarget.name}</p>
                  <p className={`text-[10px] font-medium ${mutedText}`}>Direct Message</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveDmTarget(null)}
                className={`w-7 h-7 rounded-full border flex items-center justify-center ${glassPill}`}
              >
                <X size={13} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2.5">
              {activeDmMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-6 space-y-2">
                  <IconMatches className="w-7 h-7 opacity-60" />
                  <p className="text-xs font-bold">Start the conversation</p>
                  <p className={`text-[11px] ${mutedText}`}>
                    Coordinate recording times, studio spots, or episode ideas with {activeDmTarget.name}.
                  </p>
                </div>
              ) : (
                activeDmMessages.map((msg) => {
                  const isMine = msg.sender_id === effectiveUserId;
                  return (
                    <div key={msg.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                      <div
                        className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                          isMine
                            ? isDarkGlass
                              ? 'bg-[#f5f5f7] text-[#111113] rounded-br-sm'
                              : 'bg-[#111113] text-white rounded-br-sm'
                            : isDarkGlass
                            ? 'bg-white/[0.08] text-white rounded-bl-sm'
                            : 'bg-[#f2f1ed] text-[#111113] rounded-bl-sm'
                        }`}
                      >
                        {msg.body}
                      </div>
                      <span className={`text-[9px] mt-1 px-1 ${subtleText}`}>
                        {formatMessageTime(msg.created_at)}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={dmBottomRef} />
            </div>

            <form
              onSubmit={handleSendDm}
              className={`shrink-0 p-3.5 border-t flex items-center gap-2 ${
                isDarkGlass ? 'border-white/[0.08]' : 'border-black/[0.06]'
              }`}
            >
              <input
                type="text"
                value={dmInput}
                onChange={(e) => setDmInput(e.target.value)}
                placeholder={`Message ${activeDmTarget.name}...`}
                className={`${inputClass} rounded-full`}
              />
              <button
                type="submit"
                disabled={isSendingDm || !dmInput.trim()}
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 disabled:opacity-40 transition ${primaryBtn}`}
              >
                {isSendingDm ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================== MODAL: ACTIVITY & MATCH NOTIFICATIONS ======================== */}
      {showNotifModal && (
        <div
          className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowNotifModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm max-h-[80vh] overflow-y-auto rounded-[28px] border backdrop-blur-3xl p-6 space-y-4 shadow-2xl pn-modal-pop ${
              isDarkGlass ? 'bg-[#121215]/98 border-white/15 text-[#f5f5f7]' : 'bg-white border-black/10 text-[#111113]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Activity</h3>
                <p className={`text-[11px] ${mutedText}`}>Messages &amp; Mutual Matches</p>
              </div>
              <button
                type="button"
                onClick={() => setShowNotifModal(false)}
                className={`w-7 h-7 rounded-full border flex items-center justify-center ${glassPill}`}
              >
                <X size={13} />
              </button>
            </div>

            {notifications.length === 0 ? (
              <p className={`text-xs text-center py-8 ${mutedText}`}>
                No recent activity yet. Swipe right on creators in the Deck to start matching!
              </p>
            ) : (
              <div className="space-y-2.5">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      setShowNotifModal(false);
                      if (n.dmTarget) {
                        handleDirectMessage(n.dmTarget.userId, n.dmTarget.name);
                      } else if (n.type === 'match') {
                        scrollToSection('sec-matches');
                      } else {
                        scrollToSection('sec-discover');
                      }
                    }}
                    className={`w-full text-left p-3.5 rounded-2xl border transition ${glassSub}`}
                  >
                    <p className="text-xs font-bold">{n.title}</p>
                    <p className={`text-[11px] mt-0.5 line-clamp-2 ${mutedText}`}>{n.subtitle}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================== MODAL: SHARED PUBLIC MEDIA KIT VIEWER (?kit=<id>) ======================== */}
      {sharedKitProfile && (
        <div
          className="fixed inset-0 z-[96] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSharedKitProfile(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md max-h-[85vh] overflow-y-auto rounded-[28px] border backdrop-blur-3xl p-6 space-y-4 shadow-2xl pn-modal-pop ${
              isDarkGlass ? 'bg-[#121215]/98 border-white/15 text-[#f5f5f7]' : 'bg-[#f6f5f2] border-black/10 text-[#111113]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 ${subtleText}`}>
                <img src={LOGO_MARK} alt={BRAND_NAME} className="w-4 h-4 object-contain" /> {BRAND_NAME} • Shared Media Kit
              </span>
              <button
                type="button"
                onClick={() => setSharedKitProfile(null)}
                className={`w-7 h-7 rounded-full border flex items-center justify-center ${glassPill}`}
              >
                <X size={13} />
              </button>
            </div>

            <div className={`p-4 rounded-2xl border space-y-3 ${glassCard}`}>
              <div className="flex items-center gap-3.5">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white/[0.06] flex items-center justify-center font-bold text-lg shrink-0">
                  {sharedKitProfile.photo_url ? (
                    <img src={sharedKitProfile.photo_url} alt={sharedKitProfile.name} className="w-full h-full object-cover" />
                  ) : (
                    getInitials(sharedKitProfile.name)
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-lg font-bold tracking-tight truncate">{sharedKitProfile.name}</h4>
                  <p className={`text-xs font-medium truncate ${mutedText}`}>
                    {sharedKitProfile.headline || sharedKitProfile.role}
                  </p>
                  <p className={`text-[11px] font-medium ${subtleText}`}>{sharedKitProfile.city}</p>
                </div>
              </div>
              {sharedKitProfile.bio && <p className={`text-xs leading-relaxed ${mutedText}`}>{sharedKitProfile.bio}</p>}
            </div>

            {renderWaveformPlayer(`shared-${sharedKitProfile.user_id}`, sharedKitProfile.mic_check_url)}

            {(sharedKitProfile.talking_points || []).length > 0 && (
              <div className={`p-4 rounded-2xl border space-y-2 ${glassCard}`}>
                <p className={`text-[10px] font-bold uppercase tracking-widest ${subtleText}`}>Episode Topics</p>
                <ul className="space-y-1 text-xs opacity-85">
                  {sharedKitProfile.talking_points.map((tp, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#e85d2a]">•</span>
                      <span>{tp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {sharedKitProfile.user_id !== userId && (
              <button
                type="button"
                onClick={() => {
                  handleToggleFollow(sharedKitProfile);
                  setSharedKitProfile(null);
                }}
                className={`w-full py-2.5 rounded-full text-xs font-bold transition ${primaryBtn}`}
              >
                {isFollowing(sharedKitProfile.user_id) ? 'Connected / Following' : `Connect with ${sharedKitProfile.name}`}
              </button>
            )}
          </div>
        </div>
      )}

      {/* ======================== MODAL: FIRST-TIME KIT SETUP WIZARD ======================== */}
      {showOnboardingWizard && (
        <div className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div
            className={`w-full max-w-md max-h-[86vh] overflow-y-auto rounded-[28px] border backdrop-blur-3xl p-6 space-y-5 shadow-2xl pn-modal-pop ${
              isDarkGlass ? 'bg-[#121215]/98 border-white/15 text-[#f5f5f7]' : 'bg-white border-black/10 text-[#111113]'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 ${subtleText}`}>
                  <img src={LOGO_MARK} alt={BRAND_NAME} className="w-4 h-4 object-contain" /> Set Up Your Kit • Step {wizardStep + 1} of 4
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (isRecordingMic) stopMicRecording();
                    setShowOnboardingWizard(false);
                  }}
                  className={`text-[10px] font-semibold ${mutedText} hover:underline`}
                >
                  Skip for now
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[0, 1, 2, 3].map((step) => (
                  <div
                    key={step}
                    className={`h-1 rounded-full transition-all ${
                      step <= wizardStep
                        ? 'bg-[#e85d2a]'
                        : isDarkGlass
                        ? 'bg-white/15'
                        : 'bg-black/10'
                    }`}
                  />
                ))}
              </div>
            </div>

            {wizardStep === 0 && (
              <div className="space-y-3.5">
                <div>
                  <h3 className="text-lg font-bold tracking-tight">Welcome to {BRAND_NAME}</h3>
                  <p className={`text-xs ${mutedText}`}>
                    Let’s build your Media Kit in 4 quick questions. Who are you &amp; where are you based?
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={isUploadingAvatar}
                    className={`relative w-16 h-16 rounded-2xl overflow-hidden border flex items-center justify-center font-bold text-lg shrink-0 ${glassSub}`}
                  >
                    {isUploadingAvatar ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : draftProfile.photo_url ? (
                      <img src={draftProfile.photo_url} alt="Me" className="w-full h-full object-cover object-center" />
                    ) : (
                      <Camera size={18} className={mutedText} />
                    )}
                  </button>
                  <div className="flex-1 space-y-1.5">
                    <input
                      type="text"
                      value={draftProfile.name}
                      onChange={(e) => setDraftProfile((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Your Full Name *"
                      className={inputClass}
                    />
                    <select
                      value={draftProfile.city}
                      onChange={(e) => setDraftProfile((p) => ({ ...p, city: e.target.value }))}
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

                <div className="space-y-1.5">
                  <p className={`text-[10px] font-bold uppercase tracking-widest ${subtleText}`}>Main Role</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Host', 'Guest', 'Creative', 'Studio Host'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setDraftProfile((p) => ({ ...p, role: r }))}
                        className={`py-2.5 rounded-xl border text-xs font-bold transition ${
                          draftProfile.role === r ? primaryBtn : glassSub
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setDraftProfile((p) => ({ ...p, in_person_dfw: !p.in_person_dfw }))}
                  className={`w-full py-2.5 px-3 rounded-xl border text-xs font-semibold transition ${
                    draftProfile.in_person_dfw ? primaryBtn : glassSub
                  }`}
                >
                  {draftProfile.in_person_dfw ? '✓ Open to In-Person DFW Recordings' : 'Remote Recordings Only'}
                </button>
              </div>
            )}

            {wizardStep === 1 && (
              <div className="space-y-3">
                <div>
                  <h3 className="text-lg font-bold tracking-tight">Tell Your Story</h3>
                  <p className={`text-xs ${mutedText}`}>
                    Give hosts and guests a quick snapshot of what you do.
                  </p>
                </div>

                <input
                  type="text"
                  value={draftProfile.headline || ''}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, headline: e.target.value }))}
                  placeholder="One-Line Headline (e.g. Host • Faith & Culture Pod)"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={draftProfile.show_name || ''}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, show_name: e.target.value }))}
                  placeholder="Podcast or Brand Name (optional)"
                  className={inputClass}
                />
                <textarea
                  rows={2}
                  value={draftProfile.bio || ''}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, bio: e.target.value }))}
                  placeholder="Short bio..."
                  className={`${inputClass} resize-none`}
                />
                <input
                  type="text"
                  value={draftProfile.testimony_hook || ''}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, testimony_hook: e.target.value }))}
                  placeholder="Testimony / Episode Hook"
                  className={inputClass}
                />
              </div>
            )}

            {wizardStep === 2 && (
              <div className="space-y-3.5">
                <div>
                  <h3 className="text-lg font-bold tracking-tight">Pick Your Lanes &amp; Vibe</h3>
                  <p className={`text-xs ${mutedText}`}>
                    Powers your DFW Match % so you see the best fits first.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className={`text-[10px] font-bold uppercase tracking-widest ${subtleText}`}>Content Lanes</p>
                  <div className="flex flex-wrap gap-1.5">
                    {FAITH_LANES.map((lane) => {
                      const active = draftProfile.lanes.includes(lane);
                      return (
                        <button
                          key={lane}
                          type="button"
                          onClick={() => toggleLane(lane)}
                          className={`px-2.5 py-1.5 rounded-full border text-[10px] font-semibold transition ${
                            active ? primaryBtn : glassSub
                          }`}
                        >
                          {lane}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className={`text-[10px] font-bold uppercase tracking-widest ${subtleText}`}>Show Vibe</p>
                  <div className="flex flex-wrap gap-1.5">
                    {SHOW_VIBES.map((vibe) => {
                      const active = draftProfile.vibes.includes(vibe);
                      return (
                        <button
                          key={vibe}
                          type="button"
                          onClick={() => toggleVibe(vibe)}
                          className={`px-2.5 py-1.5 rounded-full border text-[10px] font-semibold transition ${
                            active ? primaryBtn : glassSub
                          }`}
                        >
                          {vibe}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {wizardStep === 3 && (
              <div className="space-y-3">
                <div>
                  <h3 className="text-lg font-bold tracking-tight">Voice &amp; Platforms</h3>
                  <p className={`text-xs ${mutedText}`}>
                    Optional — add a 30s voice intro and links so people can check out your work.
                  </p>
                </div>

                <div className={`p-3 rounded-2xl border space-y-2 ${glassSub}`}>
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold flex items-center gap-1.5">
                      <Mic size={13} /> 30s Mic Check Intro
                    </p>
                    {draftProfile.mic_check_url && !isRecordingMic && (
                      <button
                        type="button"
                        onClick={() => toggleMicCheck('wizard-preview', draftProfile.mic_check_url)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-semibold ${glassPill}`}
                      >
                        {playingMicId === 'wizard-preview' ? <Pause size={10} /> : <Play size={10} />}
                        {playingMicId === 'wizard-preview' ? 'Pause' : 'Preview'}
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {isRecordingMic ? (
                      <button
                        type="button"
                        onClick={stopMicRecording}
                        className="col-span-2 py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center gap-2 animate-pulse"
                      >
                        <Square size={12} className="fill-white" /> Stop (0:{recordSecondsLeft.toString().padStart(2, '0')})
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={startMicRecording}
                          disabled={isUploadingAudio}
                          className={`py-2 px-3 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 ${primaryBtn}`}
                        >
                          <Mic size={13} /> Record 30s
                        </button>
                        <button
                          type="button"
                          onClick={() => audioInputRef.current?.click()}
                          disabled={isUploadingAudio}
                          className={`py-2 px-3 rounded-xl border text-[11px] font-semibold flex items-center justify-center gap-1.5 ${glassPill}`}
                        >
                          {isUploadingAudio ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                          Upload
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    value={draftProfile.social_links?.podcast || ''}
                    onChange={(e) => updateSocialField('podcast', e.target.value)}
                    placeholder="Podcast Link (Spotify / Apple)"
                    className={inputClass}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={draftProfile.social_links?.instagram || ''}
                      onChange={(e) => updateSocialField('instagram', e.target.value)}
                      placeholder="Instagram (@handle)"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={draftProfile.social_links?.youtube || ''}
                      onChange={(e) => updateSocialField('youtube', e.target.value)}
                      placeholder="YouTube URL"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 pt-2">
              {wizardStep > 0 && (
                <button
                  type="button"
                  onClick={() => setWizardStep((s) => s - 1)}
                  className={`px-4 py-2.5 rounded-full border text-xs font-semibold flex items-center gap-1 ${glassPill}`}
                >
                  <ArrowLeft size={13} /> Back
                </button>
              )}

              {wizardStep < 3 ? (
                <button
                  type="button"
                  disabled={wizardStep === 0 && !draftProfile.name.trim()}
                  onClick={() => setWizardStep((s) => s + 1)}
                  className={`flex-1 py-2.5 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-40 transition ${primaryBtn}`}
                >
                  Next <ArrowRight size={13} />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSavingProfile || isRecordingMic || !draftProfile.name.trim()}
                  onClick={() => handleSaveProfile()}
                  className={`flex-1 py-2.5 rounded-full text-xs font-bold disabled:opacity-40 transition ${primaryBtn}`}
                >
                  {isSavingProfile ? 'Saving...' : 'Finish & Launch Kit'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================== MODAL: MY MEDIA KIT ======================== */}
      {showProfileModal && myProfile && (
        <div
          className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => {
            if (isRecordingMic) stopMicRecording();
            setIsEditingKit(false);
            setShowProfileModal(false);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md max-h-[85vh] overflow-y-auto rounded-[28px] border backdrop-blur-3xl p-6 space-y-4 shadow-2xl pn-modal-pop ${
              isDarkGlass ? 'bg-[#121215]/98 border-white/15 text-[#f5f5f7]' : 'bg-[#f6f5f2] border-black/10 text-[#111113]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <IconMediaKit className="w-5 h-5" />
                <div>
                  <h3 className="text-base font-bold tracking-tight">{isEditingKit ? 'Edit Media Kit' : 'My Kit'}</h3>
                  <p className={`text-[11px] ${mutedText}`}>
                    {isEditingKit ? 'Changes save once you tap Save Changes' : 'How DFW hosts & guests see you'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {!isEditingKit && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftProfile({ ...myProfile, social_links: myProfile.social_links || {} });
                      setTalkingPointsText((myProfile.talking_points || []).join('\n'));
                      setIsEditingKit(true);
                    }}
                    className={`inline-flex items-center gap-1 px-3 h-7 rounded-full border text-[10px] font-bold transition ${glassPill}`}
                  >
                    <Edit2 size={10} /> Edit
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (isRecordingMic) stopMicRecording();
                    setIsEditingKit(false);
                    setShowProfileModal(false);
                  }}
                  className={`w-7 h-7 rounded-full border flex items-center justify-center ${glassPill}`}
                >
                  <X size={13} />
                </button>
              </div>
            </div>

            {!isEditingKit ? (
              <div className="space-y-3.5">
                <div className={`p-4 rounded-2xl border space-y-3 ${glassCard}`}>
                  <div className="flex items-center gap-3.5">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white/[0.06] flex items-center justify-center font-bold text-lg shrink-0">
                      {myProfile.photo_url ? (
                        <img src={myProfile.photo_url} alt={myProfile.name} className="w-full h-full object-cover object-center" />
                      ) : (
                        getInitials(myProfile.name)
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-lg font-bold tracking-tight truncate">{myProfile.name}</h4>
                      <p className={`text-xs font-medium truncate ${mutedText}`}>
                        {myProfile.headline || myProfile.role}
                      </p>
                      <p className={`text-[11px] font-medium ${subtleText}`}>{myProfile.city}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-semibold ${glassPill}`}>
                      {myProfile.role}
                    </span>
                    {myProfile.in_person_dfw && (
                      <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-semibold ${glassPill}`}>
                        In-Person DFW
                      </span>
                    )}
                    {myProfile.ready_this_week && (
                      <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-semibold ${glassPill}`}>
                        Ready This Week
                      </span>
                    )}
                  </div>

                  {myProfile.bio && <p className={`text-xs leading-relaxed ${mutedText}`}>{myProfile.bio}</p>}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleShareMyKit}
                    className={`py-2.5 px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${primaryBtn}`}
                  >
                    <Share2 size={13} /> Share Kit Link
                  </button>
                  <button
                    type="button"
                    onClick={handleInviteCreator}
                    className={`py-2.5 px-3 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${glassPill}`}
                  >
                    <UserPlus size={13} /> Invite Creator
                  </button>
                </div>

                {renderWaveformPlayer('my-kit-view', myProfile.mic_check_url, 'My 30s Mic Check')}

                {(myProfile.talking_points || []).length > 0 && (
                  <div className={`p-4 rounded-2xl border space-y-2 ${glassCard}`}>
                    <p className={`text-[10px] font-bold uppercase tracking-widest ${subtleText}`}>Episode Topics</p>
                    <ul className="space-y-1.5 text-xs opacity-85">
                      {myProfile.talking_points.map((tp, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#e85d2a]">•</span>
                          <span>{tp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {mySocialPills.length > 0 && (
                  <div className={`p-4 rounded-2xl border space-y-2 ${glassCard}`}>
                    <p className={`text-[10px] font-bold uppercase tracking-widest ${subtleText}`}>Podcast &amp; Socials</p>
                    <div className="flex flex-wrap gap-1.5">
                      {mySocialPills.map((sp) => (
                        <a
                          key={sp.key}
                          href={sp.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`px-2.5 py-1 rounded-full border text-[10px] font-semibold inline-flex items-center gap-1 transition ${glassPill}`}
                        >
                          {sp.key === 'podcast' ? (
                            <Radio size={10} />
                          ) : sp.key === 'website' ? (
                            <Globe size={10} />
                          ) : (
                            <ExternalLink size={10} />
                          )}
                          {sp.label}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleSaveProfile} className="space-y-3.5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={isUploadingAvatar}
                    className={`relative w-16 h-16 rounded-2xl overflow-hidden border flex items-center justify-center font-bold text-lg shrink-0 ${glassSub}`}
                  >
                    {isUploadingAvatar ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : draftProfile.photo_url ? (
                      <img src={draftProfile.photo_url} alt="Me" className="w-full h-full object-cover object-center" />
                    ) : (
                      getInitials(draftProfile.name || 'T')
                    )}
                  </button>
                  <div className="flex-1 space-y-1.5">
                    <input
                      type="text"
                      required
                      value={draftProfile.name}
                      onChange={(e) => setDraftProfile((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Your Full Name"
                      className={inputClass}
                    />
                    <select
                      value={draftProfile.city}
                      onChange={(e) => setDraftProfile((p) => ({ ...p, city: e.target.value }))}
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

                <div className="grid grid-cols-4 gap-1.5">
                  {(['Host', 'Guest', 'Creative', 'Studio Host'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setDraftProfile((p) => ({ ...p, role: r }))}
                      className={`py-1.5 rounded-xl border text-[10px] font-bold transition ${
                        draftProfile.role === r ? primaryBtn : glassSub
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={draftProfile.headline || ''}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, headline: e.target.value }))}
                  placeholder="Headline (e.g. Host • Faith & Culture Pod)"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={draftProfile.show_name || ''}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, show_name: e.target.value }))}
                  placeholder="Podcast / Brand Name (optional)"
                  className={inputClass}
                />
                <textarea
                  rows={2}
                  value={draftProfile.bio || ''}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, bio: e.target.value }))}
                  placeholder="Short bio..."
                  className={`${inputClass} resize-none`}
                />
                <input
                  type="text"
                  value={draftProfile.testimony_hook || ''}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, testimony_hook: e.target.value }))}
                  placeholder="Episode / Testimony Hook"
                  className={inputClass}
                />
                <textarea
                  rows={2}
                  value={talkingPointsText}
                  onChange={(e) => setTalkingPointsText(e.target.value)}
                  placeholder="Talking Points (one per line)"
                  className={`${inputClass} resize-none`}
                />

                <div className={`p-3 rounded-2xl border space-y-2 ${glassSub}`}>
                  <p className="text-[11px] font-bold flex items-center gap-1.5">
                    <Link2 size={13} /> Podcast &amp; Social Links
                  </p>
                  <input
                    type="text"
                    value={draftProfile.social_links?.podcast || ''}
                    onChange={(e) => updateSocialField('podcast', e.target.value)}
                    placeholder="Podcast Link (Spotify, Apple, RSS)"
                    className={inputClass}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={draftProfile.social_links?.youtube || ''}
                      onChange={(e) => updateSocialField('youtube', e.target.value)}
                      placeholder="YouTube URL"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={draftProfile.social_links?.instagram || ''}
                      onChange={(e) => updateSocialField('instagram', e.target.value)}
                      placeholder="Instagram (@handle)"
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={draftProfile.social_links?.tiktok || ''}
                      onChange={(e) => updateSocialField('tiktok', e.target.value)}
                      placeholder="TikTok (@handle)"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={draftProfile.social_links?.website || ''}
                      onChange={(e) => updateSocialField('website', e.target.value)}
                      placeholder="Website / Linktree"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className={`p-3 rounded-2xl border space-y-2 ${glassSub}`}>
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold flex items-center gap-1.5">
                      <Mic size={13} /> 30s Mic Check Intro
                    </p>
                    {draftProfile.mic_check_url && !isRecordingMic && (
                      <button
                        type="button"
                        onClick={() => toggleMicCheck('draft-preview', draftProfile.mic_check_url)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-semibold ${glassPill}`}
                      >
                        {playingMicId === 'draft-preview' ? <Pause size={10} /> : <Play size={10} />}
                        {playingMicId === 'draft-preview' ? 'Pause' : 'Preview'}
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {isRecordingMic ? (
                      <button
                        type="button"
                        onClick={stopMicRecording}
                        className="col-span-2 py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center gap-2 animate-pulse"
                      >
                        <Square size={12} className="fill-white" /> Stop (0:{recordSecondsLeft.toString().padStart(2, '0')})
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={startMicRecording}
                          disabled={isUploadingAudio}
                          className={`py-2 px-3 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 ${primaryBtn}`}
                        >
                          <Mic size={13} /> Record 30s
                        </button>
                        <button
                          type="button"
                          onClick={() => audioInputRef.current?.click()}
                          disabled={isUploadingAudio}
                          className={`py-2 px-3 rounded-xl border text-[11px] font-semibold flex items-center justify-center gap-1.5 ${glassPill}`}
                        >
                          {isUploadingAudio ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                          Upload File
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDraftProfile((p) => ({ ...p, in_person_dfw: !p.in_person_dfw }))}
                    className={`py-2 px-3 rounded-xl border text-[10px] font-bold transition ${
                      draftProfile.in_person_dfw ? primaryBtn : glassSub
                    }`}
                  >
                    {draftProfile.in_person_dfw ? '✓ In-Person DFW' : 'Remote Only'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftProfile((p) => ({ ...p, ready_this_week: !p.ready_this_week }))}
                    className={`py-2 px-3 rounded-xl border text-[10px] font-bold transition ${
                      draftProfile.ready_this_week ? primaryBtn : glassSub
                    }`}
                  >
                    {draftProfile.ready_this_week ? '✓ Ready This Week' : 'Standard Booking'}
                  </button>
                </div>

                <div className="space-y-1.5">
                  <p className={`text-[10px] font-bold uppercase tracking-widest ${subtleText}`}>Content Lanes</p>
                  <div className="flex flex-wrap gap-1.5">
                    {FAITH_LANES.map((lane) => {
                      const active = draftProfile.lanes.includes(lane);
                      return (
                        <button
                          key={lane}
                          type="button"
                          onClick={() => toggleLane(lane)}
                          className={`px-2.5 py-1 rounded-full border text-[10px] font-semibold transition ${
                            active ? primaryBtn : glassSub
                          }`}
                        >
                          {lane}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className={`text-[10px] font-bold uppercase tracking-widest ${subtleText}`}>Show Vibe</p>
                  <div className="flex flex-wrap gap-1.5">
                    {SHOW_VIBES.map((vibe) => {
                      const active = draftProfile.vibes.includes(vibe);
                      return (
                        <button
                          key={vibe}
                          type="button"
                          onClick={() => toggleVibe(vibe)}
                          className={`px-2.5 py-1 rounded-full border text-[10px] font-semibold transition ${
                            active ? primaryBtn : glassSub
                          }`}
                        >
                          {vibe}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCancelKitEdit}
                    className={`px-4 py-2.5 rounded-full border text-xs font-semibold ${glassPill}`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingProfile || isRecordingMic || !draftProfile.name.trim()}
                    className={`flex-1 py-2.5 rounded-full text-xs font-bold disabled:opacity-40 transition ${primaryBtn}`}
                  >
                    {isSavingProfile ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            )}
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
            className={`w-full max-w-sm rounded-[28px] border backdrop-blur-3xl p-6 space-y-3.5 shadow-2xl pn-modal-pop ${
              isDarkGlass ? 'bg-[#121215]/98 border-white/15 text-[#f5f5f7]' : 'bg-white border-black/10 text-[#111113]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IconNeeds className="w-4 h-4" />
                <h3 className="text-base font-bold">Post to DFW Needs</h3>
              </div>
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
              disabled={isPostingNeed}
              className={`w-full py-2.5 rounded-full text-xs font-bold disabled:opacity-50 transition ${primaryBtn}`}
            >
              {isPostingNeed ? 'Publishing...' : 'Publish to DFW Board'}
            </button>
          </form>
        </div>
      )}

      {/* ======================== MODAL: LIST DFW STUDIO ======================== */}
      {showStudioModal && (
        <div
          className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowStudioModal(false)}
        >
          <form
            onSubmit={handlePostStudio}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm rounded-[28px] border backdrop-blur-3xl p-6 space-y-3.5 shadow-2xl pn-modal-pop ${
              isDarkGlass ? 'bg-[#121215]/98 border-white/15 text-[#f5f5f7]' : 'bg-white border-black/10 text-[#111113]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IconStudios className="w-4 h-4" />
                <h3 className="text-base font-bold">List a DFW Studio</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowStudioModal(false)}
                className={`w-7 h-7 rounded-full border flex items-center justify-center ${glassPill}`}
              >
                <X size={13} />
              </button>
            </div>
            <input
              type="text"
              required
              value={studioName}
              onChange={(e) => setStudioName(e.target.value)}
              placeholder="Studio or Church Media Room Name"
              className={inputClass}
            />
            <div className="grid grid-cols-2 gap-2">
              <select value={studioCity} onChange={(e) => setStudioCity(e.target.value)} className={inputClass}>
                {DFW_CITIES.map((c) => (
                  <option key={c} value={c} className="text-slate-900">{c}</option>
                ))}
              </select>
              <select
                value={studioType}
                onChange={(e) => setStudioType(e.target.value as any)}
                className={inputClass}
              >
                <option value="Creator Studio" className="text-slate-900">Creator Studio</option>
                <option value="Church Media Room" className="text-slate-900">Church Media Room</option>
                <option value="Partner Space" className="text-slate-900">Partner Space</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={1}
                value={studioMics}
                onChange={(e) => setStudioMics(Number(e.target.value))}
                placeholder="Mics"
                className={inputClass}
              />
              <input
                type="number"
                min={0}
                value={studioCameras}
                onChange={(e) => setStudioCameras(Number(e.target.value))}
                placeholder="Cameras"
                className={inputClass}
              />
            </div>
            <input
              type="text"
              value={studioRate}
              onChange={(e) => setStudioRate(e.target.value)}
              placeholder="Rate (e.g. Free for Members, $60/hr)"
              className={inputClass}
            />
            <input
              type="text"
              value={studioAvailability}
              onChange={(e) => setStudioAvailability(e.target.value)}
              placeholder="Availability (e.g. Mon–Thu Daytime)"
              className={inputClass}
            />
            <input
              type="text"
              value={studioContact}
              onChange={(e) => setStudioContact(e.target.value)}
              placeholder="Booking Email, IG, or Link"
              className={inputClass}
            />
            <button
              type="submit"
              disabled={isPostingStudio}
              className={`w-full py-2.5 rounded-full text-xs font-bold disabled:opacity-50 transition ${primaryBtn}`}
            >
              {isPostingStudio ? 'Saving...' : 'Add to DFW Directory'}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
