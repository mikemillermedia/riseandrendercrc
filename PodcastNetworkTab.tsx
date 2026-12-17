import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  User,
  UserPlus,
  UserCheck,
  Users,
  Camera,
  Link2,
  Clock,
  ShieldCheck,
  PenTool,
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
  Award,
  Coffee,
  Lock,
  Radio,
  Globe,
  ExternalLink,
  Edit2,
  RefreshCw,
} from 'lucide-react';

// Swap this anytime once you lock in the official brand name
const BRAND_NAME = 'TABLE';

export type MemberRole = 'Host' | 'Guest' | 'Creative' | 'Studio Host';
export type BookingFormat = 'In-Person (DFW)' | 'Remote' | '15-Min Coffee / Vibe Check';

interface PodcastNetworkTabProps {
  supabase?: any;
  userId?: string | null;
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

export interface PodcastKudo {
  id: string;
  booking_id: string;
  from_user_id: string;
  to_user_id: string;
  badge: string;
  created_at?: string;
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

export interface EpisodeBooking {
  id: string;
  host_user_id: string;
  guest_user_id: string;
  host_name: string;
  guest_name: string;
  guest_headline?: string;
  guest_city?: string;
  guest_photo_url?: string;
  guest_bio?: string;
  guest_talking_points: string[];
  show_title: string;
  date_label?: string;
  format: BookingFormat;
  status: 'Confirmed' | 'Pending';
  prep_questions: string[];
  release_signed: boolean;
  release_signed_at?: string;
  release_signature_data_url?: string;
  clip_links: { label: string; url: string }[];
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

const KUDOS_BADGES = [
  'Showed Up Prepared',
  'Great On-Mic Energy',
  'Published & Shared Clips',
];

const WAVEFORM_BARS = [35, 65, 90, 50, 80, 45, 95, 60, 75, 40, 85, 55, 70, 45];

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

export default function PodcastNetworkTab({ supabase, userId }: PodcastNetworkTabProps) {
  const navigate = useNavigate();
  const [isDarkGlass, setIsDarkGlass] = useState(true);
  const [activeTab, setActiveTab] = useState<'matches' | 'needs' | 'studios' | 'bookings'>('matches');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | MemberRole>('All');
  const [networkFilter, setNetworkFilter] = useState<'all' | 'following' | 'connected'>('all');
  const [dfwOnly, setDfwOnly] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Live Supabase Data
  const [myProfile, setMyProfile] = useState<PodcastProfile | null>(null);
  const [profiles, setProfiles] = useState<PodcastProfile[]>([]);
  const [connections, setConnections] = useState<PodcastConnection[]>([]);
  const [kudos, setKudos] = useState<PodcastKudo[]>([]);
  const [needs, setNeeds] = useState<DfwNeedPost[]>([]);
  const [studios, setStudios] = useState<DfwStudio[]>([]);
  const [bookings, setBookings] = useState<EpisodeBooking[]>([]);
  const [togglingFollowId, setTogglingFollowId] = useState<string | null>(null);
  const [togglingKudoBadge, setTogglingKudoBadge] = useState<string | null>(null);

  // First-Time Onboarding Wizard & My Kit View/Edit State
  const [showOnboardingWizard, setShowOnboardingWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState(0);
  const [isEditingKit, setIsEditingKit] = useState(false);

  // Swipe Deck & 3D Flip State
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);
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

  // Draft Profile Form State (for Onboarding Wizard & Editing My Kit)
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

  // Active Views & Modals
  const [activeBookingId, setActiveBookingId] = useState<string | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNeedModal, setShowNeedModal] = useState(false);
  const [showStudioModal, setShowStudioModal] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [bookingTarget, setBookingTarget] = useState<PodcastProfile | null>(null);
  const [playingMicId, setPlayingMicId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Booking Request Form
  const [bookDate, setBookDate] = useState('');
  const [bookFormat, setBookFormat] = useState<BookingFormat>('In-Person (DFW)');
  const [bookQuestion, setBookQuestion] = useState('');
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);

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

  // New Clip Link Form inside Episode Room
  const [clipLabel, setClipLabel] = useState('');
  const [clipUrl, setClipUrl] = useState('');

  // Refs
  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingSigRef = useRef(false);
  const hasDrawnSigRef = useRef(false);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  // Sign out handler
  const handleLogout = async () => {
    try {
      localStorage.removeItem('millerites_temp_session');
      sessionStorage.removeItem('millerites_active_tab');
      if (supabase) await supabase.auth.signOut();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      navigate('/', { replace: true });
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
      const [profRes, connRes, kudosRes, needsRes, studiosRes, bookingsRes] = await Promise.all([
        supabase.from('podcast_profiles').select('*').order('updated_at', { ascending: false }),
        supabase.from('podcast_connections').select('*'),
        supabase.from('podcast_kudos').select('*'),
        supabase.from('podcast_needs').select('*').order('created_at', { ascending: false }),
        supabase.from('podcast_studios').select('*').order('created_at', { ascending: false }),
        userId
          ? supabase
              .from('podcast_bookings')
              .select('*')
              .or(`host_user_id.eq.${userId},guest_user_id.eq.${userId}`)
              .order('created_at', { ascending: false })
          : Promise.resolve({ data: [] }),
      ]);

      const allProfiles: PodcastProfile[] = profRes.data || [];
      setProfiles(allProfiles);
      setConnections(connRes.data || []);
      setKudos(kudosRes.data || []);
      setNeeds(needsRes.data || []);
      setStudios(studiosRes.data || []);
      setBookings(bookingsRes.data || []);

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

  // Cleanup audio & recorder on unmount
  useEffect(() => {
    return () => {
      audioPlayerRef.current?.pause();
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Open My Kit (View Mode if profile exists, Onboarding Wizard if not)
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

  // Cancel editing inside My Kit -> revert unsaved changes & return to View Mode
  const handleCancelKitEdit = () => {
    if (isRecordingMic) stopMicRecording();
    if (myProfile) {
      setDraftProfile({ ...myProfile, social_links: myProfile.social_links || {} });
      setTalkingPointsText((myProfile.talking_points || []).join('\n'));
    }
    setIsEditingKit(false);
  };

  // In-Browser 30-Second Voice Recording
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

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const preferredTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
      ];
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

  // Follow / Unfollow helpers
  const isFollowing = (targetId: string) =>
    connections.some((c) => c.follower_id === userId && c.following_id === targetId);

  const isFollowedBy = (targetId: string) =>
    connections.some((c) => c.follower_id === targetId && c.following_id === userId);

  const isMutualConnection = (targetId: string) =>
    isFollowing(targetId) && isFollowedBy(targetId);

  const getFollowerCount = (targetId: string) =>
    connections.filter((c) => c.following_id === targetId).length;

  const getProfileKudos = (targetId: string) => {
    const counts: Record<string, number> = {};
    kudos
      .filter((k) => k.to_user_id === targetId)
      .forEach((k) => {
        counts[k.badge] = (counts[k.badge] || 0) + 1;
      });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  };

  const myFollowingCount = useMemo(
    () => connections.filter((c) => c.follower_id === userId).length,
    [connections, userId]
  );

  const myFollowerCount = useMemo(
    () => connections.filter((c) => c.following_id === userId).length,
    [connections, userId]
  );

  const handleToggleFollow = async (target: PodcastProfile) => {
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

  // Toggle One-Click Kudos inside Episode Room
  const handleToggleKudo = async (booking: EpisodeBooking, badge: string) => {
    if (!supabase || !userId) return;
    const toUserId = booking.host_user_id === userId ? booking.guest_user_id : booking.host_user_id;
    if (!toUserId || toUserId === userId) return;

    setTogglingKudoBadge(badge);
    try {
      const existing = kudos.find(
        (k) => k.booking_id === booking.id && k.from_user_id === userId && k.badge === badge
      );
      if (existing) {
        const { error } = await supabase.from('podcast_kudos').delete().eq('id', existing.id);
        if (error) throw error;
        setKudos((prev) => prev.filter((k) => k.id !== existing.id));
      } else {
        const { data, error } = await supabase
          .from('podcast_kudos')
          .insert([
            {
              booking_id: booking.id,
              from_user_id: userId,
              to_user_id: toUserId,
              badge,
            },
          ])
          .select()
          .single();
        if (error) throw error;
        if (data) setKudos((prev) => [...prev, data]);
        showToast(`Awarded "${badge}"`);
      }
    } catch (err: any) {
      alert('Could not save kudos: ' + err.message);
    } finally {
      setTogglingKudoBadge(null);
    }
  };

  // Real Audio Playback for 30s Mic Check
  const toggleMicCheck = (id: string, url?: string) => {
    if (!url) {
      showToast('No voice intro uploaded yet');
      return;
    }
    if (playingMicId === id) {
      audioPlayerRef.current?.pause();
      setPlayingMicId(null);
      return;
    }
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }
    const audio = new Audio(url);
    audioPlayerRef.current = audio;
    audio.onended = () => setPlayingMicId(null);
    audio.play().catch(() => showToast('Could not play audio clip'));
    setPlayingMicId(id);
  };

  const matchedProfiles = useMemo(() => {
    return profiles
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
  }, [profiles, myProfile, userId, roleFilter, networkFilter, dfwOnly, searchQuery, connections]);

  // Swipe Deck: unseen profiles (not yet followed and not yet passed)
  const swipeDeck = useMemo(() => {
    return matchedProfiles.filter(
      ({ profile }) => !isFollowing(profile.user_id) && !passedIds.includes(profile.user_id)
    );
  }, [matchedProfiles, passedIds, connections]);

  const currentSwipeCard = swipeDeck[0] || null;
  const nextSwipeCard = swipeDeck[1] || null;

  const triggerSwipeAction = (direction: 'left' | 'right', target: PodcastProfile) => {
    if (exitDirection) return;
    audioPlayerRef.current?.pause();
    setPlayingMicId(null);
    setFlippedCardId(null);
    setExitDirection(direction);
    setDragX(direction === 'right' ? 420 : -420);

    setTimeout(() => {
      if (direction === 'right') {
        handleToggleFollow(target);
      } else {
        setPassedIds((prev) => (prev.includes(target.user_id) ? prev : [...prev, target.user_id]));
        showToast(`Passed on ${target.name}`);
      }
      setExitDirection(null);
      setDragX(0);
      setDragY(0);
      setIsDragging(false);
    }, 220);
  };

  const handleUndoPass = () => {
    if (passedIds.length === 0) return;
    setFlippedCardId(null);
    setPassedIds((prev) => prev.slice(0, -1));
    showToast('Brought back previous profile');
  };

  const handleResetDeck = () => {
    setFlippedCardId(null);
    setPassedIds([]);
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
    setDragY((e.clientY - dragStartRef.current.y) * 0.25);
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

  const activeBooking = bookings.find((b) => b.id === activeBookingId) || null;

  // Save My Media Kit Profile to Supabase (used by both Onboarding Wizard & Edit Mode)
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

  // Upload Avatar to Supabase Storage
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

  // Upload 30s Mic Check Audio to Supabase Storage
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

  // Create Booking -> Opens Episode Room
  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !userId || !bookingTarget) return;
    setIsCreatingBooking(true);
    try {
      const hostName = myProfile?.name || 'Host';
      const payload = {
        host_user_id: userId,
        guest_user_id: bookingTarget.user_id,
        host_name: hostName,
        guest_name: bookingTarget.name,
        guest_headline: bookingTarget.headline || bookingTarget.role,
        guest_city: bookingTarget.city,
        guest_photo_url: bookingTarget.photo_url || null,
        guest_bio: bookingTarget.bio || '',
        guest_talking_points: bookingTarget.talking_points || [],
        show_title:
          bookFormat === '15-Min Coffee / Vibe Check'
            ? `Coffee / Vibe Check — ${hostName} × ${bookingTarget.name}`
            : myProfile?.show_name || `${hostName} × ${bookingTarget.name}`,
        date_label: bookDate.trim() || 'TBD',
        format: bookFormat,
        status: 'Confirmed',
        prep_questions: bookQuestion.trim() ? [bookQuestion.trim()] : [],
        release_signed: false,
        clip_links: [],
      };

      const { data, error } = await supabase
        .from('podcast_bookings')
        .insert([payload])
        .select()
        .single();

      if (error) throw error;

      if (data) {
        setBookings((prev) => [data, ...prev]);
        setBookingTarget(null);
        setBookDate('');
        setBookQuestion('');
        setActiveTab('bookings');
        setActiveBookingId(data.id);
        showToast(`Episode Room created with ${bookingTarget.name}`);
      }
    } catch (err: any) {
      alert('Could not create Episode Room: ' + err.message);
    } finally {
      setIsCreatingBooking(false);
    }
  };

  // Post a DFW Need
  const handlePostNeed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !userId || !needTitle.trim()) return;
    setIsPostingNeed(true);
    try {
      const payload = {
        user_id: userId,
        author_name: myProfile?.name || 'Member',
        author_role: myProfile?.role || 'Host',
        city: myProfile?.city || 'Dallas, TX',
        title: needTitle.trim(),
        details: needDetails.trim(),
        timeframe: needTimeframe.trim() || 'Flexible',
        tag: needTag,
      };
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
    if (!supabase) return;
    const { error } = await supabase.from('podcast_needs').delete().eq('id', id);
    if (!error) setNeeds((prev) => prev.filter((n) => n.id !== id));
  };

  // List a DFW Studio
  const handlePostStudio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !userId || !studioName.trim()) return;
    setIsPostingStudio(true);
    try {
      const payload = {
        user_id: userId,
        name: studioName.trim(),
        city: studioCity,
        type: studioType,
        mics: studioMics,
        video_cameras: studioCameras,
        rate_label: studioRate.trim() || 'Contact for rate',
        availability: studioAvailability.trim() || 'By appointment',
        contact_info: studioContact.trim(),
      };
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

  const saveReleaseSignature = async () => {
    if (!supabase || !activeBooking || !sigCanvasRef.current || !hasDrawnSigRef.current) return;
    const dataUrl = sigCanvasRef.current.toDataURL('image/png');
    const stamp = new Date().toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });

    const { error } = await supabase
      .from('podcast_bookings')
      .update({
        release_signed: true,
        release_signed_at: stamp,
        release_signature_data_url: dataUrl,
      })
      .eq('id', activeBooking.id);

    if (error) {
      alert('Could not save signature: ' + error.message);
      return;
    }

    setBookings((prev) =>
      prev.map((b) =>
        b.id === activeBooking.id
          ? {
              ...b,
              release_signed: true,
              release_signed_at: stamp,
              release_signature_data_url: dataUrl,
            }
          : b
      )
    );
    setShowSignatureModal(false);
    showToast('Media Release signed & saved');
  };

  const handleAddClipLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !activeBooking || !clipUrl.trim()) return;
    const updatedLinks = [
      ...(activeBooking.clip_links || []),
      { label: clipLabel.trim() || 'Episode Link / Clip', url: clipUrl.trim() },
    ];
    const { error } = await supabase
      .from('podcast_bookings')
      .update({ clip_links: updatedLinks })
      .eq('id', activeBooking.id);

    if (error) {
      alert('Could not save link: ' + error.message);
      return;
    }

    setBookings((prev) =>
      prev.map((b) => (b.id === activeBooking.id ? { ...b, clip_links: updatedLinks } : b))
    );
    setClipLabel('');
    setClipUrl('');
    showToast('Dropped link into Episode Room');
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

  // Theme tokens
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

  const connectOpacity = Math.min(1, Math.max(0, (dragX - 25) / 80));
  const passOpacity = Math.min(1, Math.max(0, (-dragX - 25) / 80));

  const mySocialPills = getSocialPills(myProfile?.social_links);

  return (
    <>
      <input ref={avatarInputRef} type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
      <input ref={audioInputRef} type="file" accept="audio/*" hidden onChange={handleAudioUpload} />

      {/* TOAST (Rendered above mobile nav & modals) */}
      {toast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[110] px-4 py-2 rounded-full bg-[#ff4d00] text-white text-xs font-black shadow-2xl">
          {toast}
        </div>
      )}

      <div
        className="fixed inset-0 md:left-64 z-[15] flex flex-col overflow-hidden transition-colors duration-500"
        style={{
          background: isDarkGlass
            ? 'radial-gradient(ellipse at 85% 15%, rgba(255, 77, 0, 0.22) 0%, transparent 48%), radial-gradient(ellipse at 15% 85%, rgba(255, 120, 40, 0.14) 0%, transparent 46%), #0b0d14'
            : 'radial-gradient(ellipse at 82% 20%, rgba(255, 110, 40, 0.15) 0%, transparent 50%), radial-gradient(ellipse at 18% 80%, rgba(148, 163, 184, 0.22) 0%, transparent 50%), #eef0f5',
        }}
      >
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
                {activeBooking
                  ? 'Episode Room'
                  : `${myFollowerCount} Followers • ${myFollowingCount} Following`}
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
              onClick={handleOpenMyKit}
              className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-[#ff4d00] hover:bg-orange-600 text-white text-[11px] font-extrabold shadow transition"
            >
              <User size={12} /> {myProfile ? 'My Kit' : 'Create Kit'}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition ${
                isDarkGlass
                  ? 'bg-white/[0.1] hover:bg-red-500/20 border-white/15 text-white/75 hover:text-red-400 hover:border-red-500/40'
                  : 'bg-white/80 hover:bg-red-50 border-slate-200/90 text-slate-600 hover:text-red-600 hover:border-red-200 shadow-sm'
              }`}
            >
              <LogOut size={14} />
            </button>
          </div>
        </header>

        {/* SEGMENTED NAV */}
        {!activeBooking && (
          <div className="shrink-0 px-4 pt-3 pb-2 max-w-lg w-full mx-auto">
            <div
              className={`grid grid-cols-4 p-1 rounded-full border backdrop-blur-xl ${
                isDarkGlass ? 'bg-white/[0.06] border-white/15' : 'bg-slate-200/70 border-white'
              }`}
            >
              {(
                [
                  { id: 'matches', label: 'Discover' },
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
        <main className="flex-1 overflow-y-auto px-4 pt-2 pb-32 md:pb-10">
          <div className="max-w-lg mx-auto space-y-4">
            {isLoading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-2">
                <Loader2 size={22} className="animate-spin text-[#ff4d00]" />
                <p className={`text-xs font-bold ${mutedText}`}>Loading network...</p>
              </div>
            ) : activeBooking ? (
              /* ======================== EPISODE ROOM VIEW ======================== */
              <div className={`rounded-[30px] border backdrop-blur-3xl overflow-hidden ${glassCard}`}>
                <div className="relative px-5 pt-40 pb-4 flex flex-col justify-end overflow-hidden">
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-48 overflow-hidden"
                    style={{
                      maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 46%, rgba(0,0,0,0) 100%)',
                      WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 46%, rgba(0,0,0,0) 100%)',
                    }}
                  >
                    {activeBooking.guest_photo_url ? (
                      <img
                        src={activeBooking.guest_photo_url}
                        alt={activeBooking.guest_name}
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#ff4d00]/30 to-transparent text-4xl font-black text-[#ff4d00]">
                        {getInitials(activeBooking.guest_name)}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/30" />
                  </div>

                  <div className="absolute top-3.5 right-3.5 z-10 px-3 py-1 rounded-full bg-black/55 border border-[#ff4d00]/50 backdrop-blur-xl text-[10px] font-extrabold text-[#ff9a62] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ff4d00]" />
                    {activeBooking.status} • {activeBooking.date_label}
                  </div>

                  <div className="relative z-10">
                    <h2 className="text-2xl font-black tracking-tight">{activeBooking.guest_name}</h2>
                    <p className={`text-xs font-semibold ${mutedText}`}>
                      {activeBooking.guest_headline} • {activeBooking.guest_city}
                    </p>
                    <p className="text-[11px] font-bold text-[#ff4d00] mt-1">
                      {activeBooking.show_title} ({activeBooking.format})
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-6 space-y-3.5">
                  {/* Auto-Populated Press Kit */}
                  <div className={`p-3.5 rounded-2xl border space-y-2 ${glassSub}`}>
                    <p className="text-xs font-black flex items-center gap-1.5">
                      <FileCheck2 size={14} className="text-[#ff4d00]" /> Guest Press Kit
                    </p>
                    <div className="space-y-1.5 text-xs">
                      {activeBooking.guest_bio && (
                        <p className="flex items-start gap-2">
                          <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                          <span className="opacity-90">{activeBooking.guest_bio}</span>
                        </p>
                      )}
                      {(activeBooking.guest_talking_points || []).length > 0 && (
                        <div className="flex items-start gap-2">
                          <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                          <div className="flex flex-wrap gap-1">
                            {activeBooking.guest_talking_points.map((tp, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-semibold"
                              >
                                {tp}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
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
                            {activeBooking.release_signed
                              ? `Signed ${activeBooking.release_signed_at}`
                              : 'Audio & video broadcast permission'}
                          </p>
                        </div>
                      </div>
                      {activeBooking.release_signed ? (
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
                    {activeBooking.release_signature_data_url && (
                      <div className="p-2 rounded-xl bg-black/25 border border-white/10 flex items-center justify-center">
                        <img
                          src={activeBooking.release_signature_data_url}
                          alt="Digital signature"
                          className="h-12 object-contain"
                        />
                      </div>
                    )}
                  </div>

                  {/* Prep Questions */}
                  {(activeBooking.prep_questions || []).length > 0 && (
                    <div className={`p-3.5 rounded-2xl border space-y-2 ${glassSub}`}>
                      <p className="text-xs font-black">Prep Questions</p>
                      <ol className="list-decimal list-inside space-y-1.5 text-xs opacity-90">
                        {activeBooking.prep_questions.map((q, idx) => (
                          <li key={idx}>{q}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* One-Click Reputation Kudos */}
                  <div className={`p-3.5 rounded-2xl border space-y-2.5 ${glassSub}`}>
                    <div className="flex items-center gap-1.5">
                      <Award size={14} className="text-[#ff4d00]" />
                      <p className="text-xs font-black">Give Reputation Kudos</p>
                    </div>
                    <p className={`text-[10px] ${mutedText}`}>
                      Tap to endorse {activeBooking.host_user_id === userId ? activeBooking.guest_name : activeBooking.host_name} — displays as verified badges on their profile.
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {KUDOS_BADGES.map((badge) => {
                        const awarded = kudos.some(
                          (k) =>
                            k.booking_id === activeBooking.id &&
                            k.from_user_id === userId &&
                            k.badge === badge
                        );
                        return (
                          <button
                            key={badge}
                            type="button"
                            disabled={togglingKudoBadge === badge}
                            onClick={() => handleToggleKudo(activeBooking, badge)}
                            className={`px-3 py-1.5 rounded-full border text-[10px] font-extrabold transition flex items-center gap-1 ${
                              awarded
                                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                                : glassPill
                            }`}
                          >
                            {awarded && <CheckCircle2 size={11} />}
                            {badge}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Post-Episode Promo / Clip Drop */}
                  <div className={`p-3.5 rounded-2xl border space-y-2.5 ${glassSub}`}>
                    <p className="text-xs font-black flex items-center gap-1.5">
                      <Link2 size={14} className="text-[#ff4d00]" /> Episode Links &amp; Promo Clips
                    </p>
                    {(activeBooking.clip_links || []).length > 0 && (
                      <div className="space-y-1.5">
                        {activeBooking.clip_links.map((cl, i) => (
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
                {/* ONBOARDING CARD IF USER SKIPPED THE POPUP */}
                {!myProfile && (
                  <div className={`p-5 rounded-[28px] border backdrop-blur-2xl text-center space-y-3 ${glassCard}`}>
                    <div className="w-11 h-11 rounded-2xl bg-[#ff4d00]/20 text-[#ff4d00] flex items-center justify-center mx-auto">
                      <Mic size={20} />
                    </div>
                    <div>
                      <h2 className="text-base font-black">Finish Your Quick-Start Kit</h2>
                      <p className={`text-xs mt-1 ${mutedText}`}>
                        Answer 4 quick questions so DFW podcasters can swipe right and connect with you.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setWizardStep(0);
                        setShowOnboardingWizard(true);
                      }}
                      className="px-5 py-2.5 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black shadow-lg"
                    >
                      Start Quick Setup
                    </button>
                  </div>
                )}

                {/* ======================== TAB 1: DISCOVER (SWIPE DECK + CONNECTIONS) ======================== */}
                {activeTab === 'matches' && (
                  <div className="space-y-3.5">
                    <div className="space-y-2">
                      <div className="relative">
                        <Search size={14} className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${subtleText}`} />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search hosts, guests, topics, cities..."
                          className={`w-full rounded-full pl-9 pr-4 py-2.5 text-xs font-semibold border focus:outline-none focus:border-[#ff4d00] ${
                            isDarkGlass
                              ? 'bg-white/[0.07] border-white/15 text-white placeholder:text-white/40'
                              : 'bg-white/80 border-slate-200 text-slate-900 placeholder:text-slate-400'
                          }`}
                        />
                      </div>

                      {/* Network + Role Filter Pills */}
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                        {(
                          [
                            { id: 'all', label: `Swipe Deck (${swipeDeck.length})` },
                            { id: 'following', label: 'Following' },
                            { id: 'connected', label: 'Connected' },
                          ] as const
                        ).map((nf) => (
                          <button
                            key={nf.id}
                            type="button"
                            onClick={() => setNetworkFilter(nf.id)}
                            className={`px-3 py-1 rounded-full border text-[10px] font-extrabold whitespace-nowrap transition ${
                              networkFilter === nf.id
                                ? 'bg-[#ff4d00] border-[#ff4d00] text-white'
                                : glassPill
                            }`}
                          >
                            {nf.label}
                          </button>
                        ))}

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

                    {/* SWIPE DECK VIEW (When networkFilter === 'all') */}
                    {networkFilter === 'all' ? (
                      currentSwipeCard ? (
                        <div className="space-y-4">
                          <p className={`text-center text-[10px] font-bold uppercase tracking-widest ${subtleText}`}>
                            Swipe Right to Connect • Swipe Left to Pass ({swipeDeck.length} left)
                          </p>

                          <div className="relative select-none" style={{ perspective: '1400px' }}>
                            {nextSwipeCard && (
                              <div
                                className={`pointer-events-none absolute inset-x-3 top-3 bottom-0 rounded-[28px] border opacity-50 scale-[0.96] transition-transform ${glassCard}`}
                              />
                            )}

                            {(() => {
                              const { profile, score } = currentSwipeCard;
                              const followsMe = isFollowedBy(profile.user_id);
                              const followerCount = getFollowerCount(profile.user_id);
                              const earnedKudos = getProfileKudos(profile.user_id);
                              const socialPills = getSocialPills(profile.social_links);
                              const isFlipped = flippedCardId === profile.user_id;
                              const isPlayingThis = playingMicId === profile.user_id;
                              const talkingPoints = profile.talking_points || [];

                              return (
                                /* OUTER SWIPE WRAPPER */
                                <div
                                  onPointerDown={handlePointerDown}
                                  onPointerMove={handlePointerMove}
                                  onPointerUp={handlePointerUp}
                                  onPointerCancel={handlePointerUp}
                                  style={{
                                    transform: `translate3d(${dragX}px, ${dragY}px, 0) rotate(${dragX * 0.045}deg)`,
                                    transition: isDragging
                                      ? 'none'
                                      : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                                  }}
                                  className="relative z-10 touch-pan-y cursor-grab active:cursor-grabbing"
                                >
                                  {/* CONNECT / PASS SWIPE STAMPS */}
                                  {connectOpacity > 0 && (
                                    <div
                                      style={{ opacity: connectOpacity }}
                                      className="pointer-events-none absolute top-8 left-5 z-40 px-4 py-1.5 rounded-xl border-2 border-emerald-400 bg-emerald-500/20 backdrop-blur-md text-emerald-300 font-black text-lg tracking-widest uppercase -rotate-12"
                                    >
                                      CONNECT
                                    </div>
                                  )}
                                  {passOpacity > 0 && (
                                    <div
                                      style={{ opacity: passOpacity }}
                                      className="pointer-events-none absolute top-8 right-5 z-40 px-4 py-1.5 rounded-xl border-2 border-rose-400 bg-rose-500/20 backdrop-blur-md text-rose-300 font-black text-lg tracking-widest uppercase rotate-12"
                                    >
                                      PASS
                                    </div>
                                  )}

                                  {/* 3D APPLE-MOTION FLIPPER STAGE */}
                                  <div
                                    style={{
                                      transformStyle: 'preserve-3d',
                                      transform: isFlipped
                                        ? 'rotateY(180deg) scale(0.995)'
                                        : 'rotateY(0deg) scale(1)',
                                      transition:
                                        'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)',
                                    }}
                                    className="relative w-full"
                                  >
                                    {/* ==================== FRONT FACE ==================== */}
                                    <div
                                      style={{
                                        backfaceVisibility: 'hidden',
                                        WebkitBackfaceVisibility: 'hidden',
                                      }}
                                      className={`rounded-[28px] border backdrop-blur-3xl overflow-hidden ${glassCard} ${
                                        isFlipped ? 'pointer-events-none' : ''
                                      }`}
                                    >
                                      {/* HERO PHOTO + HEADER */}
                                      <div className="relative px-4 pt-44 pb-3 flex flex-col justify-end overflow-hidden">
                                        <div
                                          className="pointer-events-none absolute inset-x-0 top-0 h-52 overflow-hidden"
                                          style={{
                                            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 48%, rgba(0,0,0,0) 100%)',
                                            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 48%, rgba(0,0,0,0) 100%)',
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
                                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#ff4d00]/25 to-transparent text-5xl font-black text-[#ff4d00]">
                                              {getInitials(profile.name)}
                                            </div>
                                          )}
                                          <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/25" />
                                        </div>

                                        <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-1.5">
                                          <div className="flex items-center gap-1.5 flex-wrap">
                                            <span className="px-2.5 py-1 rounded-full bg-black/55 border border-white/20 backdrop-blur-xl text-[10px] font-black text-white flex items-center gap-1.5">
                                              <span className="w-1.5 h-1.5 rounded-full bg-[#ff4d00]" />
                                              {score}% Match
                                            </span>
                                            {followsMe && (
                                              <span className="px-2.5 py-1 rounded-full bg-emerald-500/90 text-white text-[9px] font-black uppercase">
                                                Follows You
                                              </span>
                                            )}
                                          </div>
                                          <span className="px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-xl text-[10px] font-bold text-white/85 flex items-center gap-1 shrink-0">
                                            <Users size={10} /> {followerCount}
                                          </span>
                                        </div>

                                        <div className="relative z-10 space-y-1">
                                          <h3 className="text-2xl font-black tracking-tight drop-shadow-sm">
                                            {profile.name}
                                          </h3>
                                          <p className={`text-xs font-semibold ${mutedText}`}>
                                            {profile.headline || profile.role} • {profile.city}
                                          </p>

                                          {profile.show_name && (
                                            <p className="text-[11px] font-extrabold text-[#ff4d00] flex items-center gap-1.5 pt-0.5">
                                              <Radio size={11} /> {profile.show_name}
                                            </p>
                                          )}

                                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                            <span className="px-2 py-0.5 rounded-md bg-[#ff4d00]/20 border border-[#ff4d00]/30 text-[#ff4d00] text-[9px] font-black uppercase tracking-wider">
                                              {profile.role}
                                            </span>
                                            {profile.in_person_dfw && (
                                              <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[9px] font-extrabold inline-flex items-center gap-1">
                                                <MapPin size={9} /> In-Person DFW
                                              </span>
                                            )}
                                            {profile.ready_this_week && (
                                              <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[9px] font-extrabold inline-flex items-center gap-1">
                                                <Clock size={9} /> Ready This Week
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      </div>

                                      <div className="px-4 pb-4 space-y-3">
                                        {/* 30s MIC CHECK MINI-PLAYER */}
                                        {profile.mic_check_url && (
                                          <button
                                            type="button"
                                            onClick={() => toggleMicCheck(profile.user_id, profile.mic_check_url)}
                                            className={`w-full px-3 py-2.5 rounded-2xl border flex items-center gap-3 transition ${
                                              isPlayingThis
                                                ? 'bg-[#ff4d00]/15 border-[#ff4d00]/50'
                                                : glassSub
                                            }`}
                                          >
                                            <span className="w-8 h-8 rounded-full bg-[#ff4d00] text-white flex items-center justify-center shadow shrink-0">
                                              {isPlayingThis ? (
                                                <Pause size={13} />
                                              ) : (
                                                <Play size={13} className="ml-0.5" />
                                              )}
                                            </span>
                                            <div className="flex-1 min-w-0 text-left space-y-1">
                                              <div className="flex items-center justify-between">
                                                <span className="text-[11px] font-black">
                                                  {isPlayingThis ? 'Playing 30s Mic Check...' : '30s Mic Check Intro'}
                                                </span>
                                                <span className="text-[10px] font-bold text-[#ff4d00]">0:30</span>
                                              </div>
                                              <div className="flex items-end gap-1 h-4">
                                                {WAVEFORM_BARS.map((height, idx) => (
                                                  <span
                                                    key={idx}
                                                    style={{ height: `${height}%` }}
                                                    className={`flex-1 rounded-full transition-all ${
                                                      isPlayingThis
                                                        ? 'bg-[#ff4d00] animate-pulse'
                                                        : isDarkGlass
                                                        ? 'bg-white/25'
                                                        : 'bg-slate-400/50'
                                                    }`}
                                                  />
                                                ))}
                                              </div>
                                            </div>
                                          </button>
                                        )}

                                        {profile.testimony_hook && (
                                          <p className={`text-xs leading-relaxed px-3 py-2 rounded-2xl border line-clamp-2 ${glassSub}`}>
                                            <Sparkles size={11} className="inline text-[#ff4d00] mr-1.5" />
                                            {profile.testimony_hook}
                                          </p>
                                        )}

                                        {profile.bio && (
                                          <p className={`text-xs leading-relaxed line-clamp-2 ${mutedText}`}>
                                            {profile.bio}
                                          </p>
                                        )}

                                        <div className="flex flex-wrap gap-1.5">
                                          {(profile.lanes || []).slice(0, 3).map((lane) => (
                                            <span
                                              key={lane}
                                              className={`px-2.5 py-1 rounded-full border text-[10px] font-bold ${glassSub}`}
                                            >
                                              {lane}
                                            </span>
                                          ))}
                                          {profile.vibes?.[0] && (
                                            <span className="px-2.5 py-1 rounded-full bg-[#ff4d00]/15 text-[#ff4d00] text-[10px] font-extrabold">
                                              {profile.vibes[0]}
                                            </span>
                                          )}
                                        </div>

                                        {/* ALWAYS-VISIBLE FLIP CARD BUTTON */}
                                        <button
                                          type="button"
                                          onClick={() => setFlippedCardId(profile.user_id)}
                                          className={`w-full py-2 rounded-2xl border text-[11px] font-extrabold flex items-center justify-center gap-1.5 transition active:scale-[0.98] ${
                                            isDarkGlass
                                              ? 'bg-white/[0.08] hover:bg-white/[0.14] border-white/15 text-white/90'
                                              : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800'
                                          }`}
                                        >
                                          <RefreshCw size={12} className="text-[#ff4d00]" /> Flip for Full Kit
                                        </button>
                                      </div>
                                    </div>

                                    {/* ==================== BACK FACE (FULL MEDIA KIT) ==================== */}
                                    <div
                                      style={{
                                        transform: 'rotateY(180deg)',
                                        backfaceVisibility: 'hidden',
                                        WebkitBackfaceVisibility: 'hidden',
                                      }}
                                      className={`absolute inset-0 rounded-[28px] border backdrop-blur-3xl flex flex-col overflow-hidden ${
                                        isDarkGlass
                                          ? 'bg-[#141722]/95 border-white/20 text-white shadow-[0_24px_60px_rgba(0,0,0,0.6)]'
                                          : 'bg-white/95 border-white text-slate-900 shadow-[0_20px_50px_rgba(15,23,42,0.12)]'
                                      } ${!isFlipped ? 'pointer-events-none' : ''}`}
                                    >
                                      {/* Back Header */}
                                      <div className="shrink-0 px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                          <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0 ring-2 ring-[#ff4d00]/60 bg-black/30 flex items-center justify-center font-black text-xs">
                                            {profile.photo_url ? (
                                              <img src={profile.photo_url} alt={profile.name} className="w-full h-full object-cover" />
                                            ) : (
                                              getInitials(profile.name)
                                            )}
                                          </div>
                                          <div className="min-w-0">
                                            <p className="text-sm font-black truncate">{profile.name}</p>
                                            <p className={`text-[10px] font-semibold truncate ${mutedText}`}>
                                              {profile.role} • {profile.city}
                                            </p>
                                          </div>
                                        </div>

                                        <button
                                          type="button"
                                          onClick={() => setFlippedCardId(null)}
                                          className={`px-3 py-1.5 rounded-full border text-[10px] font-extrabold inline-flex items-center gap-1 shrink-0 transition active:scale-95 ${glassPill}`}
                                        >
                                          <RefreshCw size={11} className="text-[#ff4d00]" /> Flip Back
                                        </button>
                                      </div>

                                      {/* Back Scrollable Content */}
                                      <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3">
                                        {profile.show_name && (
                                          <p className="text-xs font-extrabold text-[#ff4d00] flex items-center gap-1.5">
                                            <Radio size={12} /> {profile.show_name}
                                          </p>
                                        )}

                                        {profile.bio && (
                                          <div className="space-y-1">
                                            <p className={`text-[9px] font-black uppercase tracking-wider ${subtleText}`}>About</p>
                                            <p className={`text-xs leading-relaxed ${mutedText}`}>{profile.bio}</p>
                                          </div>
                                        )}

                                        {profile.testimony_hook && (
                                          <div className={`p-3 rounded-2xl border space-y-1 ${glassSub}`}>
                                            <p className="text-[9px] font-black uppercase tracking-wider text-[#ff4d00] flex items-center gap-1">
                                              <Sparkles size={10} /> Testimony / Episode Hook
                                            </p>
                                            <p className="text-xs leading-relaxed">{profile.testimony_hook}</p>
                                          </div>
                                        )}

                                        {talkingPoints.length > 0 && (
                                          <div className={`p-3 rounded-2xl border space-y-1.5 ${glassSub}`}>
                                            <p className={`text-[9px] font-black uppercase tracking-wider ${subtleText}`}>
                                              Episode Topics
                                            </p>
                                            <ul className="space-y-1 text-xs opacity-90">
                                              {talkingPoints.map((tp, idx) => (
                                                <li key={idx} className="flex items-start gap-1.5">
                                                  <span className="text-[#ff4d00] font-black">•</span>
                                                  <span>{tp}</span>
                                                </li>
                                              ))}
                                            </ul>
                                          </div>
                                        )}

                                        {socialPills.length > 0 && (
                                          <div className="space-y-1.5">
                                            <p className={`text-[9px] font-black uppercase tracking-wider ${subtleText}`}>
                                              Podcast &amp; Socials
                                            </p>
                                            <div className="flex flex-wrap gap-1.5">
                                              {socialPills.map((sp) => (
                                                <a
                                                  key={sp.key}
                                                  href={sp.url}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className={`px-2.5 py-1 rounded-full border text-[10px] font-extrabold inline-flex items-center gap-1 transition ${glassPill}`}
                                                >
                                                  {sp.key === 'podcast' ? (
                                                    <Radio size={10} className="text-[#ff4d00]" />
                                                  ) : sp.key === 'website' ? (
                                                    <Globe size={10} className="text-[#ff4d00]" />
                                                  ) : (
                                                    <ExternalLink size={10} className="text-[#ff4d00]" />
                                                  )}
                                                  {sp.label}
                                                </a>
                                              ))}
                                            </div>
                                          </div>
                                        )}

                                        {earnedKudos.length > 0 && (
                                          <div className="space-y-1.5">
                                            <p className={`text-[9px] font-black uppercase tracking-wider ${subtleText}`}>
                                              Verified Kudos
                                            </p>
                                            <div className="flex flex-wrap gap-1.5">
                                              {earnedKudos.map(([badge, count]) => (
                                                <span
                                                  key={badge}
                                                  className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-extrabold inline-flex items-center gap-1"
                                                >
                                                  <Award size={10} /> {badge} {count > 1 ? `×${count}` : ''}
                                                </span>
                                              ))}
                                            </div>
                                          </div>
                                        )}

                                        {((profile.lanes || []).length > 0 || (profile.vibes || []).length > 0) && (
                                          <div className="space-y-1.5">
                                            <p className={`text-[9px] font-black uppercase tracking-wider ${subtleText}`}>
                                              Lanes &amp; Show Vibe
                                            </p>
                                            <div className="flex flex-wrap gap-1.5">
                                              {(profile.lanes || []).map((lane) => (
                                                <span key={lane} className={`px-2.5 py-1 rounded-full border text-[10px] font-bold ${glassSub}`}>
                                                  {lane}
                                                </span>
                                              ))}
                                              {(profile.vibes || []).map((vibe) => (
                                                <span key={vibe} className="px-2.5 py-1 rounded-full bg-[#ff4d00]/15 text-[#ff4d00] text-[10px] font-extrabold">
                                                  {vibe}
                                                </span>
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

                          {/* SWIPE ACTION BUTTONS */}
                          <div className="flex items-center justify-center gap-4 pt-1">
                            <button
                              type="button"
                              onClick={() => triggerSwipeAction('left', currentSwipeCard.profile)}
                              title="Pass"
                              className={`w-14 h-14 rounded-full border flex items-center justify-center text-rose-400 hover:bg-rose-500/15 hover:border-rose-400/50 transition active:scale-90 ${glassCard}`}
                            >
                              <X size={24} />
                            </button>

                            {passedIds.length > 0 && (
                              <button
                                type="button"
                                onClick={handleUndoPass}
                                title="Undo Pass"
                                className={`w-10 h-10 rounded-full border flex items-center justify-center transition active:scale-90 ${glassPill}`}
                              >
                                <RotateCcw size={15} />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => triggerSwipeAction('right', currentSwipeCard.profile)}
                              title="Connect"
                              className="w-14 h-14 rounded-full bg-[#ff4d00] hover:bg-orange-600 text-white flex items-center justify-center shadow-xl shadow-[#ff4d00]/30 transition active:scale-90"
                            >
                              <UserPlus size={22} />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className={`p-8 rounded-[28px] border text-center space-y-3 ${glassCard}`}>
                          <div className="w-12 h-12 rounded-2xl bg-[#ff4d00]/15 text-[#ff4d00] flex items-center justify-center mx-auto">
                            <CheckCircle2 size={24} />
                          </div>
                          <p className="text-base font-black">You’ve seen everyone!</p>
                          <p className={`text-xs ${mutedText}`}>
                            {passedIds.length > 0
                              ? `You’ve cycled through all available profiles (${passedIds.length} passed). Want to take another look?`
                              : 'Check your Connected tab to book episodes or coffee chats, or check back as new DFW creators join.'}
                          </p>
                          {passedIds.length > 0 && (
                            <button
                              type="button"
                              onClick={handleResetDeck}
                              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black shadow-lg"
                            >
                              <RotateCcw size={13} /> Review Passed Profiles
                            </button>
                          )}
                        </div>
                      )
                    ) : /* FOLLOWING / CONNECTED LIST VIEW */ matchedProfiles.length === 0 ? (
                      <div className={`p-8 rounded-[28px] border text-center space-y-2 ${glassCard}`}>
                        <p className="text-sm font-black">
                          {networkFilter === 'following'
                            ? 'You are not following anyone yet'
                            : 'No mutual connections yet'}
                        </p>
                        <p className={`text-xs ${mutedText}`}>
                          Switch back to the Swipe Deck and swipe right on creators you want to connect with.
                        </p>
                      </div>
                    ) : (
                      matchedProfiles.map(({ profile, score }) => {
                        const following = isFollowing(profile.user_id);
                        const followsMe = isFollowedBy(profile.user_id);
                        const mutual = following && followsMe;
                        const earnedKudos = getProfileKudos(profile.user_id);
                        const socialPills = getSocialPills(profile.social_links);

                        return (
                          <div
                            key={profile.user_id}
                            className={`p-4 rounded-[24px] border backdrop-blur-2xl space-y-3 ${glassCard}`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-2xl overflow-hidden shrink-0 ring-2 ring-[#ff4d00]/50 bg-black/20 flex items-center justify-center font-black">
                                {profile.photo_url ? (
                                  <img
                                    src={profile.photo_url}
                                    alt={profile.name}
                                    className="w-full h-full object-cover object-center"
                                  />
                                ) : (
                                  getInitials(profile.name)
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <h3 className="text-sm font-black truncate">{profile.name}</h3>
                                  {mutual && (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[9px] font-black uppercase shrink-0">
                                      Connected
                                    </span>
                                  )}
                                </div>
                                <p className={`text-[11px] font-semibold truncate ${mutedText}`}>
                                  {profile.headline || profile.role} • {profile.city}
                                </p>
                                <p className="text-[10px] font-bold text-[#ff4d00]">{score}% Match</p>
                              </div>
                            </div>

                            {socialPills.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {socialPills.map((sp) => (
                                  <a
                                    key={sp.key}
                                    href={sp.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`px-2.5 py-1 rounded-full border text-[10px] font-bold inline-flex items-center gap-1 transition ${glassPill}`}
                                  >
                                    {sp.key === 'podcast' ? (
                                      <Radio size={10} className="text-[#ff4d00]" />
                                    ) : sp.key === 'website' ? (
                                      <Globe size={10} className="text-[#ff4d00]" />
                                    ) : (
                                      <ExternalLink size={10} className="text-[#ff4d00]" />
                                    )}
                                    {sp.label}
                                  </a>
                                ))}
                              </div>
                            )}

                            {earnedKudos.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {earnedKudos.map(([badge, count]) => (
                                  <span
                                    key={badge}
                                    className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[9px] font-bold inline-flex items-center gap-1"
                                  >
                                    <Award size={9} /> {badge} {count > 1 ? `×${count}` : ''}
                                  </span>
                                ))}
                              </div>
                            )}

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={togglingFollowId === profile.user_id}
                                onClick={() => handleToggleFollow(profile)}
                                className={`flex-1 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 border transition ${glassSub}`}
                              >
                                <UserCheck size={13} /> {mutual ? 'Connected' : 'Following'}
                              </button>

                              {mutual ? (
                                <button
                                  type="button"
                                  onClick={() => setBookingTarget(profile)}
                                  className="flex-1 py-2 rounded-xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow"
                                >
                                  <Calendar size={13} /> Book / Coffee
                                </button>
                              ) : (
                                <div
                                  title="Booking unlocks once they swipe right back"
                                  className={`flex-1 py-2 px-2 rounded-xl border text-[10px] font-bold flex items-center justify-center gap-1 opacity-60 ${glassSub}`}
                                >
                                  <Lock size={11} /> Awaiting Mutual
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {/* ======================== TAB 2: DFW NEEDS ======================== */}
                {activeTab === 'needs' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-sm font-black">DFW Needs</h2>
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

                    {needs.length === 0 ? (
                      <div className={`p-8 rounded-[28px] border text-center space-y-2 ${glassCard}`}>
                        <p className="text-sm font-black">No active DFW needs yet</p>
                        <p className={`text-xs ${mutedText}`}>
                          Need a guest this week, looking for a show to be on, or want to swap promos? Tap "Post Need" above.
                        </p>
                      </div>
                    ) : (
                      needs.map((n) => (
                        <div key={n.id} className={`p-4 rounded-[24px] border backdrop-blur-2xl space-y-2 ${glassCard}`}>
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#ff4d00]/20 text-[#ff4d00] text-[10px] font-black uppercase">
                              {n.tag}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className={`text-[10px] font-semibold ${mutedText}`}>
                                {n.city} • {formatShortDate(n.created_at)}
                              </span>
                              {n.user_id === userId && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteNeed(n.id)}
                                  className="text-white/40 hover:text-red-400"
                                >
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </div>
                          </div>
                          <h3 className="text-sm font-black leading-snug">{n.title}</h3>
                          {n.details && <p className={`text-xs leading-relaxed ${mutedText}`}>{n.details}</p>}
                          <div className="pt-1 flex items-center justify-between">
                            <span className={`text-[11px] font-bold flex items-center gap-1 ${mutedText}`}>
                              <Clock size={11} className="text-[#ff4d00]" /> {n.timeframe || 'Flexible'} • {n.author_name}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* ======================== TAB 3: DFW STUDIOS ======================== */}
                {activeTab === 'studios' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-sm font-black">DFW Studios &amp; Media Rooms</h2>
                        <p className={`text-[11px] ${mutedText}`}>
                          Local spaces for in-person audio &amp; video recordings
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowStudioModal(true)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#ff4d00] text-white text-xs font-extrabold shadow"
                      >
                        <Plus size={13} /> List Space
                      </button>
                    </div>

                    {studios.length === 0 ? (
                      <div className={`p-8 rounded-[28px] border text-center space-y-2 ${glassCard}`}>
                        <p className="text-sm font-black">No DFW studios listed yet</p>
                        <p className={`text-xs ${mutedText}`}>
                          Have a podcast studio or church media room in DFW? Tap "List Space" to add it to the directory.
                        </p>
                      </div>
                    ) : (
                      studios.map((st) => (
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
                              {st.rate_label}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px] font-bold">
                            <span className={`px-2.5 py-1 rounded-xl border ${glassSub}`}>
                              <Mic size={11} className="inline mr-1 text-[#ff4d00]" /> {st.mics} Mics
                            </span>
                            <span className={`px-2.5 py-1 rounded-xl border ${glassSub}`}>
                              <Camera size={11} className="inline mr-1 text-[#ff4d00]" /> {st.video_cameras} Cameras
                            </span>
                          </div>
                          {st.contact_info && (
                            <p className={`text-xs font-semibold ${mutedText}`}>
                              Booking contact: <span className="text-[#ff4d00]">{st.contact_info}</span>
                            </p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* ======================== TAB 4: EPISODE ROOMS ======================== */}
                {activeTab === 'bookings' && (
                  <div className="space-y-3">
                    <div>
                      <h2 className="text-sm font-black">Your Episode Rooms</h2>
                      <p className={`text-[11px] ${mutedText}`}>
                        Tap any room for Press Kit, Prep Questions, Kudos &amp; Release Form
                      </p>
                    </div>

                    {bookings.length === 0 ? (
                      <div className={`p-8 rounded-[28px] border text-center space-y-2 ${glassCard}`}>
                        <p className="text-sm font-black">No Episode Rooms yet</p>
                        <p className={`text-xs ${mutedText}`}>
                          Once you and a creator mutually connect, tap "Book / Coffee" in your Connected tab to open a room.
                        </p>
                      </div>
                    ) : (
                      bookings.map((bk) => (
                        <button
                          key={bk.id}
                          type="button"
                          onClick={() => setActiveBookingId(bk.id)}
                          className={`w-full text-left p-4 rounded-[24px] border backdrop-blur-2xl flex items-center justify-between gap-3 transition active:scale-[0.98] ${glassCard}`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-12 h-12 rounded-2xl overflow-hidden shrink-0 ring-2 ring-[#ff4d00]/50 bg-black/20 flex items-center justify-center font-black">
                              {bk.guest_photo_url ? (
                                <img
                                  src={bk.guest_photo_url}
                                  alt={bk.guest_name}
                                  className="w-full h-full object-cover object-center"
                                />
                              ) : (
                                getInitials(bk.guest_name)
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-black truncate">{bk.guest_name}</p>
                              <p className={`text-[11px] font-semibold truncate ${mutedText}`}>
                                {bk.show_title}
                              </p>
                              <p className="text-[10px] font-bold text-[#ff4d00] mt-0.5">
                                {bk.date_label} • {bk.format}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase shrink-0 ${
                              bk.release_signed
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-[#ff4d00]/20 text-[#ff4d00]'
                            }`}
                          >
                            {bk.release_signed ? 'Release Signed' : 'Sign Release'}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {/* ======================== MODAL: FIRST-TIME QUICK-START WIZARD ======================== */}
      {showOnboardingWizard && (
        <div className="fixed inset-0 z-[95] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div
            className={`w-full max-w-md max-h-[86vh] overflow-y-auto rounded-[28px] border backdrop-blur-3xl p-5 space-y-4 shadow-2xl ${
              isDarkGlass ? 'bg-[#141720]/95 border-white/20 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            {/* Wizard Header & Progress */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#ff4d00]">
                  Quick Setup • Step {wizardStep + 1} of 4
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (isRecordingMic) stopMicRecording();
                    setShowOnboardingWizard(false);
                  }}
                  className={`text-[10px] font-bold ${mutedText} hover:underline`}
                >
                  Skip for now
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[0, 1, 2, 3].map((step) => (
                  <div
                    key={step}
                    className={`h-1.5 rounded-full transition-all ${
                      step <= wizardStep ? 'bg-[#ff4d00]' : 'bg-white/15'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* STEP 1: BASICS */}
            {wizardStep === 0 && (
              <div className="space-y-3.5">
                <div>
                  <h3 className="text-lg font-black">Welcome to {BRAND_NAME}</h3>
                  <p className={`text-xs ${mutedText}`}>
                    Let’s build your Media Kit in 4 quick steps. Who are you &amp; where are you based?
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={isUploadingAvatar}
                    className="relative w-16 h-16 rounded-2xl overflow-hidden ring-2 ring-[#ff4d00] bg-black/30 flex items-center justify-center font-black text-lg shrink-0"
                  >
                    {isUploadingAvatar ? (
                      <Loader2 size={18} className="animate-spin text-[#ff4d00]" />
                    ) : draftProfile.photo_url ? (
                      <img src={draftProfile.photo_url} alt="Me" className="w-full h-full object-cover object-center" />
                    ) : (
                      <Camera size={18} className="text-[#ff4d00]" />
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
                  <p className={`text-[10px] font-black uppercase tracking-wider ${subtleText}`}>What’s your main role?</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Host', 'Guest', 'Creative', 'Studio Host'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setDraftProfile((p) => ({ ...p, role: r }))}
                        className={`py-2.5 rounded-xl border text-xs font-extrabold transition ${
                          draftProfile.role === r ? 'bg-[#ff4d00] border-[#ff4d00] text-white' : glassSub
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
                  className={`w-full py-2.5 px-3 rounded-xl border text-xs font-extrabold transition ${
                    draftProfile.in_person_dfw ? 'bg-[#ff4d00]/20 border-[#ff4d00] text-[#ff4d00]' : glassSub
                  }`}
                >
                  {draftProfile.in_person_dfw ? '✓ Open to In-Person DFW Recordings' : 'Remote Recordings Only'}
                </button>
              </div>
            )}

            {/* STEP 2: STORY */}
            {wizardStep === 1 && (
              <div className="space-y-3">
                <div>
                  <h3 className="text-lg font-black">Tell Your Story</h3>
                  <p className={`text-xs ${mutedText}`}>
                    Give hosts and guests a quick snapshot of what you do and what’s on your heart.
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
                  placeholder="Testimony / Episode Hook (What God's been teaching you)"
                  className={inputClass}
                />
              </div>
            )}

            {/* STEP 3: LANES & VIBE */}
            {wizardStep === 2 && (
              <div className="space-y-3.5">
                <div>
                  <h3 className="text-lg font-black">Pick Your Lanes &amp; Vibe</h3>
                  <p className={`text-xs ${mutedText}`}>
                    This powers your DFW Match % so you see the best fits first.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className={`text-[10px] font-black uppercase tracking-wider ${subtleText}`}>Content Lanes</p>
                  <div className="flex flex-wrap gap-1.5">
                    {FAITH_LANES.map((lane) => {
                      const active = draftProfile.lanes.includes(lane);
                      return (
                        <button
                          key={lane}
                          type="button"
                          onClick={() => toggleLane(lane)}
                          className={`px-2.5 py-1.5 rounded-full border text-[10px] font-bold transition ${
                            active ? 'bg-[#ff4d00] border-[#ff4d00] text-white' : glassSub
                          }`}
                        >
                          {lane}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className={`text-[10px] font-black uppercase tracking-wider ${subtleText}`}>Show Vibe</p>
                  <div className="flex flex-wrap gap-1.5">
                    {SHOW_VIBES.map((vibe) => {
                      const active = draftProfile.vibes.includes(vibe);
                      return (
                        <button
                          key={vibe}
                          type="button"
                          onClick={() => toggleVibe(vibe)}
                          className={`px-2.5 py-1.5 rounded-full border text-[10px] font-bold transition ${
                            active ? 'bg-white text-slate-900 border-white' : glassSub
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

            {/* STEP 4: VOICE & LINKS */}
            {wizardStep === 3 && (
              <div className="space-y-3">
                <div>
                  <h3 className="text-lg font-black">Voice &amp; Platforms</h3>
                  <p className={`text-xs ${mutedText}`}>
                    Optional — add a 30s voice intro and links so people can check out your work before swiping right.
                  </p>
                </div>

                <div className={`p-3 rounded-2xl border space-y-2 ${glassSub}`}>
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-black flex items-center gap-1.5">
                      <Mic size={13} className="text-[#ff4d00]" /> 30s Mic Check Intro
                    </p>
                    {draftProfile.mic_check_url && !isRecordingMic && (
                      <button
                        type="button"
                        onClick={() => toggleMicCheck('wizard-preview', draftProfile.mic_check_url)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ff4d00]/20 text-[#ff4d00] text-[10px] font-black"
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
                        className="col-span-2 py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black flex items-center justify-center gap-2 animate-pulse"
                      >
                        <Square size={12} className="fill-white" /> Stop (0:{recordSecondsLeft.toString().padStart(2, '0')})
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={startMicRecording}
                          disabled={isUploadingAudio}
                          className="py-2 px-3 rounded-xl bg-[#ff4d00] hover:bg-orange-600 text-white text-[11px] font-black flex items-center justify-center gap-1.5 disabled:opacity-50"
                        >
                          <Mic size={13} /> Record 30s
                        </button>
                        <button
                          type="button"
                          onClick={() => audioInputRef.current?.click()}
                          disabled={isUploadingAudio}
                          className={`py-2 px-3 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 ${glassPill}`}
                        >
                          {isUploadingAudio ? <Loader2 size={13} className="animate-spin text-[#ff4d00]" /> : <Upload size={13} className="text-[#ff4d00]" />}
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

            {/* Wizard Navigation */}
            <div className="flex items-center gap-2 pt-2">
              {wizardStep > 0 && (
                <button
                  type="button"
                  onClick={() => setWizardStep((s) => s - 1)}
                  className={`px-4 py-2.5 rounded-2xl border text-xs font-extrabold flex items-center gap-1 ${glassPill}`}
                >
                  <ArrowLeft size={13} /> Back
                </button>
              )}

              {wizardStep < 3 ? (
                <button
                  type="button"
                  disabled={wizardStep === 0 && !draftProfile.name.trim()}
                  onClick={() => setWizardStep((s) => s + 1)}
                  className="flex-1 py-2.5 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 disabled:opacity-40 shadow-lg"
                >
                  Next <ArrowRight size={13} />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSavingProfile || isRecordingMic || !draftProfile.name.trim()}
                  onClick={() => handleSaveProfile()}
                  className="flex-1 py-2.5 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider disabled:opacity-40 shadow-lg"
                >
                  {isSavingProfile ? 'Saving...' : 'Finish & Launch Kit'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================== MODAL: MY MEDIA KIT (CLEAN VIEW + EDIT MODE) ======================== */}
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
            className={`w-full max-w-md max-h-[85vh] overflow-y-auto rounded-[28px] border backdrop-blur-3xl p-5 space-y-4 shadow-2xl ${
              isDarkGlass ? 'bg-[#141720]/95 border-white/20 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-black">{isEditingKit ? 'Edit Media Kit' : 'My Media Kit'}</h3>
                <p className={`text-[11px] ${mutedText}`}>
                  {isEditingKit ? 'Changes save once you tap Save Changes' : 'How DFW hosts & guests see you'}
                </p>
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
                    className="inline-flex items-center gap-1 px-3 h-7 rounded-full bg-[#ff4d00] hover:bg-orange-600 text-white text-[10px] font-black shadow"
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
              /* ---------- CLEAN READ-ONLY VIEW MODE ---------- */
              <div className="space-y-3.5">
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden ring-2 ring-[#ff4d00] bg-black/30 flex items-center justify-center font-black text-lg shrink-0">
                    {myProfile.photo_url ? (
                      <img src={myProfile.photo_url} alt={myProfile.name} className="w-full h-full object-cover object-center" />
                    ) : (
                      getInitials(myProfile.name)
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-lg font-black truncate">{myProfile.name}</h4>
                    <p className={`text-xs font-semibold truncate ${mutedText}`}>
                      {myProfile.headline || myProfile.role}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full bg-[#ff4d00]/20 text-[#ff4d00] text-[9px] font-black uppercase">
                        {myProfile.role}
                      </span>
                      <span className={`text-[10px] font-semibold ${mutedText}`}>
                        {myProfile.city}
                      </span>
                      {myProfile.in_person_dfw && (
                        <span className="text-[10px] font-bold text-emerald-400">• In-Person</span>
                      )}
                    </div>
                  </div>
                </div>

                {myProfile.show_name && (
                  <p className="text-xs font-bold text-[#ff4d00] flex items-center gap-1.5">
                    <Radio size={12} /> {myProfile.show_name}
                  </p>
                )}

                {myProfile.testimony_hook && (
                  <p className={`text-xs leading-relaxed px-3 py-2.5 rounded-2xl border ${glassSub}`}>
                    <Sparkles size={11} className="inline text-[#ff4d00] mr-1.5" />
                    {myProfile.testimony_hook}
                  </p>
                )}

                {myProfile.bio && (
                  <p className={`text-xs leading-relaxed ${mutedText}`}>{myProfile.bio}</p>
                )}

                {myProfile.mic_check_url && (
                  <button
                    type="button"
                    onClick={() => toggleMicCheck('my-kit-view', myProfile.mic_check_url)}
                    className={`w-full px-3 py-2.5 rounded-2xl border flex items-center justify-between transition ${glassSub}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-full bg-[#ff4d00] text-white flex items-center justify-center shadow">
                        {playingMicId === 'my-kit-view' ? <Pause size={12} /> : <Play size={12} className="ml-0.5" />}
                      </span>
                      <span className="text-xs font-bold">
                        {playingMicId === 'my-kit-view' ? 'Playing 30s Mic Check...' : 'Play My 30s Mic Check'}
                      </span>
                    </div>
                  </button>
                )}

                {mySocialPills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {mySocialPills.map((sp) => (
                      <a
                        key={sp.key}
                        href={sp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`px-2.5 py-1 rounded-full border text-[10px] font-extrabold inline-flex items-center gap-1 transition ${glassPill}`}
                      >
                        {sp.key === 'podcast' ? (
                          <Radio size={10} className="text-[#ff4d00]" />
                        ) : sp.key === 'website' ? (
                          <Globe size={10} className="text-[#ff4d00]" />
                        ) : (
                          <ExternalLink size={10} className="text-[#ff4d00]" />
                        )}
                        {sp.label}
                      </a>
                    ))}
                  </div>
                )}

                {((myProfile.lanes || []).length > 0 || (myProfile.vibes || []).length > 0) && (
                  <div className="flex flex-wrap gap-1.5">
                    {(myProfile.lanes || []).map((lane) => (
                      <span key={lane} className={`px-2.5 py-1 rounded-full border text-[10px] font-bold ${glassSub}`}>
                        {lane}
                      </span>
                    ))}
                    {(myProfile.vibes || []).map((vibe) => (
                      <span key={vibe} className="px-2.5 py-1 rounded-full bg-[#ff4d00]/15 text-[#ff4d00] text-[10px] font-extrabold">
                        {vibe}
                      </span>
                    ))}
                  </div>
                )}

                {(myProfile.talking_points || []).length > 0 && (
                  <div className={`p-3 rounded-2xl border space-y-1.5 ${glassSub}`}>
                    <p className={`text-[10px] font-black uppercase tracking-wider ${subtleText}`}>Talking Points</p>
                    <ul className="list-disc list-inside space-y-1 text-xs opacity-90">
                      {myProfile.talking_points.map((tp, idx) => (
                        <li key={idx}>{tp}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              /* ---------- EDIT MODE (SOLIDIFIES ON SUBMIT) ---------- */
              <form onSubmit={handleSaveProfile} className="space-y-3.5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={isUploadingAvatar}
                    className="relative w-16 h-16 rounded-2xl overflow-hidden ring-2 ring-[#ff4d00] bg-black/30 flex items-center justify-center font-black text-lg shrink-0"
                  >
                    {isUploadingAvatar ? (
                      <Loader2 size={18} className="animate-spin text-[#ff4d00]" />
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
                      className={`py-1.5 rounded-xl border text-[10px] font-extrabold transition ${
                        draftProfile.role === r ? 'bg-[#ff4d00] border-[#ff4d00] text-white' : glassSub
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

                {/* Podcast & Social Links */}
                <div className={`p-3 rounded-2xl border space-y-2 ${glassSub}`}>
                  <p className="text-[11px] font-black flex items-center gap-1.5">
                    <Link2 size={13} className="text-[#ff4d00]" /> Podcast &amp; Social Links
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

                {/* 30s Mic Check Recorder */}
                <div className={`p-3 rounded-2xl border space-y-2 ${glassSub}`}>
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-black flex items-center gap-1.5">
                      <Mic size={13} className="text-[#ff4d00]" /> 30s Mic Check Intro
                    </p>
                    {draftProfile.mic_check_url && !isRecordingMic && (
                      <button
                        type="button"
                        onClick={() => toggleMicCheck('draft-preview', draftProfile.mic_check_url)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ff4d00]/20 text-[#ff4d00] text-[10px] font-black"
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
                        className="col-span-2 py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black flex items-center justify-center gap-2 animate-pulse"
                      >
                        <Square size={12} className="fill-white" /> Stop Recording (0:{recordSecondsLeft.toString().padStart(2, '0')})
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={startMicRecording}
                          disabled={isUploadingAudio}
                          className="py-2 px-3 rounded-xl bg-[#ff4d00] hover:bg-orange-600 text-white text-[11px] font-black flex items-center justify-center gap-1.5 disabled:opacity-50"
                        >
                          <Mic size={13} /> Record 30s
                        </button>
                        <button
                          type="button"
                          onClick={() => audioInputRef.current?.click()}
                          disabled={isUploadingAudio}
                          className={`py-2 px-3 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 ${glassPill}`}
                        >
                          {isUploadingAudio ? <Loader2 size={13} className="animate-spin text-[#ff4d00]" /> : <Upload size={13} className="text-[#ff4d00]" />}
                          Upload File
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Toggles */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDraftProfile((p) => ({ ...p, in_person_dfw: !p.in_person_dfw }))}
                    className={`py-2 px-3 rounded-xl border text-[10px] font-extrabold transition ${
                      draftProfile.in_person_dfw ? 'bg-[#ff4d00]/20 border-[#ff4d00] text-[#ff4d00]' : glassSub
                    }`}
                  >
                    {draftProfile.in_person_dfw ? '✓ In-Person DFW' : 'Remote Only'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftProfile((p) => ({ ...p, ready_this_week: !p.ready_this_week }))}
                    className={`py-2 px-3 rounded-xl border text-[10px] font-extrabold transition ${
                      draftProfile.ready_this_week ? 'bg-[#ff4d00]/20 border-[#ff4d00] text-[#ff4d00]' : glassSub
                    }`}
                  >
                    {draftProfile.ready_this_week ? '✓ Ready This Week' : 'Standard Booking'}
                  </button>
                </div>

                {/* Faith Lanes */}
                <div className="space-y-1.5">
                  <p className={`text-[10px] font-black uppercase tracking-wider ${subtleText}`}>Content Lanes</p>
                  <div className="flex flex-wrap gap-1.5">
                    {FAITH_LANES.map((lane) => {
                      const active = draftProfile.lanes.includes(lane);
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
                      const active = draftProfile.vibes.includes(vibe);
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

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCancelKitEdit}
                    className={`px-4 py-2.5 rounded-2xl border text-xs font-extrabold ${glassPill}`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingProfile || isRecordingMic || !draftProfile.name.trim()}
                    className="flex-1 py-2.5 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider disabled:opacity-40 shadow-lg"
                  >
                    {isSavingProfile ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ======================== MODAL: BOOK EPISODE OR COFFEE ======================== */}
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
                      bookFormat === fmt ? 'bg-[#ff4d00] border-[#ff4d00] text-white' : glassSub
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setBookFormat('15-Min Coffee / Vibe Check')}
                className={`w-full py-2 rounded-xl border text-xs font-extrabold transition flex items-center justify-center gap-1.5 ${
                  bookFormat === '15-Min Coffee / Vibe Check'
                    ? 'bg-[#ff4d00] border-[#ff4d00] text-white'
                    : glassSub
                }`}
              >
                <Coffee size={13} /> 15-Min Coffee / Vibe Check
              </button>

              <input
                type="text"
                required
                value={bookDate}
                onChange={(e) => setBookDate(e.target.value)}
                placeholder="Proposed Day & Time (e.g. Thu 2:00 PM CST)"
                className={inputClass}
              />
              <textarea
                rows={2}
                value={bookQuestion}
                onChange={(e) => setBookQuestion(e.target.value)}
                placeholder="First prep question, coffee spot, or episode angle (optional)"
                className={`${inputClass} resize-none`}
              />
            </div>

            <button
              type="submit"
              disabled={isCreatingBooking}
              className="w-full py-2.5 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider shadow-lg disabled:opacity-50"
            >
              {isCreatingBooking ? 'Creating Room...' : 'Open Episode Room'}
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
              <strong>{activeBooking.show_title}</strong> to be published and shared across podcast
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
              disabled={isPostingNeed}
              className="w-full py-2.5 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider disabled:opacity-50"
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
            className={`w-full max-w-sm rounded-[28px] border backdrop-blur-3xl p-5 space-y-3 shadow-2xl ${
              isDarkGlass ? 'bg-[#141720]/95 border-white/20 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black">List a DFW Studio</h3>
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
              className="w-full py-2.5 rounded-2xl bg-[#ff4d00] hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider disabled:opacity-50"
            >
              {isPostingStudio ? 'Saving...' : 'Add to DFW Directory'}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
