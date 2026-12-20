import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  Mail,
  Lock,
  ArrowRight,
  Loader2,
  Sun,
  Moon,
  Sparkles,
  Play,
  Pause,
  X,
  Check,
  MapPin,
  ShieldCheck,
  Radio,
  BookOpen,
} from 'lucide-react';
import { supabase } from './supabaseClient';
import PodcastNetworkTab from './PodcastNetworkTab';

const BRAND_NAME = 'TABLE 24';
const LOGO_URL = ''; // Paste your logo image URL here later (e.g. '/table24-logo.png')

// Optional: Paste a real .mp4 URL (e.g. from Supabase Storage or '/demo.mp4') to use a video file
// Leave empty ('') to run the built-in animated app walkthrough
const DEMO_VIDEO_URL = '';

const DEMO_SLIDES = [
  {
    step: '01',
    tag: 'MEDIA KIT',
    headline: 'Your kit in 60 seconds.',
    sub: 'Add your show, lanes, social links, and record a 30s Mic Check right in the browser.',
    caption: 'Step 1 of 4 • Media Kit & Voice Intro',
    rows: [
      { label: '30s Mic Check', value: '0:30', status: 'RECORDED' },
      { label: 'DFW Match Lanes', value: '3 TAGS', status: 'ACTIVE' },
      { label: 'Public Kit Link', value: 'LIVE', status: 'SHAREABLE' },
    ],
  },
  {
    step: '02',
    tag: 'DISCOVER DECK',
    headline: 'Less cold-pitching. More chemistry.',
    sub: 'Swipe through DFW hosts, guests, and creatives. Flip any card to read their full Media Kit.',
    caption: 'Step 2 of 4 • Local DFW Swipe Deck',
    rows: [
      { label: 'Match Score', value: '94%', status: 'DFW LOCAL' },
      { label: 'Swipe Right', value: 'CONNECT', status: 'MUTUAL ONLY' },
      { label: 'Card Flip', value: '3D KIT', status: 'TOPICS + LINKS' },
    ],
  },
  {
    step: '03',
    tag: 'EPISODE ROOMS',
    headline: 'Mutual matches unlock booking.',
    sub: 'Open a shared Episode Room with prep questions, direct messaging, and a digital media release.',
    caption: 'Step 3 of 4 • Booking, DMs & Release',
    rows: [
      { label: 'Coffee / Vibe Check', value: '15 MIN', status: 'UNLOCKED' },
      { label: 'Media Release', value: 'SIGNED', status: 'DIGITAL PAD' },
      { label: 'Reputation Kudos', value: '+3', status: 'VERIFIED' },
    ],
  },
  {
    step: '04',
    tag: 'DFW DIRECTORY',
    headline: 'Local rooms & real-time needs.',
    sub: 'Fill last-minute guest spots, swap trailers, or book church media rooms & creator studios nearby.',
    caption: 'Step 4 of 4 • Studios & DFW Needs',
    rows: [
      { label: 'DFW Studios', value: '4 MICS', status: 'AUDIO + 4K' },
      { label: 'Last-Minute Guest', value: 'OPEN', status: 'THIS WEEK' },
      { label: 'Direct Messages', value: 'LIVE', status: 'IN-APP' },
    ],
  },
];

interface DemoWalkthroughModalProps {
  isDark: boolean;
  onCloseOnce: () => void;
  onDismissForever: () => void;
}

function DemoWalkthroughModal({
  isDark,
  onCloseOnce,
  onDismissForever,
}: DemoWalkthroughModalProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (DEMO_VIDEO_URL || isPaused) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % DEMO_SLIDES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [isPaused]);

  const slide = DEMO_SLIDES[slideIdx];
  const mutedText = isDark ? 'text-white/55' : 'text-black/55';

  return (
    <div className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 animate-[t24ModalFade_360ms_cubic-bezier(0.22,1,0.36,1)_forwards]">
      <div
        className={`relative w-full max-w-md rounded-[30px] border overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.75)] animate-[t24PopIn_460ms_cubic-bezier(0.22,1,0.36,1)_forwards] ${
          isDark
            ? 'bg-[#0f0f12] border-white/[0.1] text-[#f5f5f7]'
            : 'bg-[#f8f7f4] border-black/[0.08] text-[#111113]'
        }`}
      >
        {/* Top Bar */}
        <div className="px-5 pt-4 pb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#e85d2a]" />
            <span className={`text-[10px] font-bold uppercase tracking-[0.16em] ${mutedText}`}>
              How {BRAND_NAME} Works
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseOnce}
            title="Close for now"
            className={`w-7 h-7 rounded-full border flex items-center justify-center transition ${
              isDark
                ? 'bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.1] text-white/75'
                : 'bg-white hover:bg-black/[0.04] border-black/[0.08] text-black/70'
            }`}
          >
            <X size={13} />
          </button>
        </div>

        {/* Content Body */}
        <div className="px-5 pb-5 space-y-4">
          {DEMO_VIDEO_URL ? (
            <div className="space-y-3">
              <div className="rounded-[22px] overflow-hidden border border-white/10 bg-black aspect-video">
                <video
                  src={DEMO_VIDEO_URL}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              </div>
              <p className={`text-xs leading-relaxed ${mutedText}`}>
                Quick 30-second tour of how DFW hosts, guests, and studios connect on {BRAND_NAME}.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {/* Editorial Headline */}
              <div className="space-y-1 min-h-[76px]">
                <h2 className="text-2xl font-bold tracking-tight leading-tight">
                  {slide.headline}
                </h2>
                <p className={`text-xs leading-relaxed ${mutedText}`}>{slide.sub}</p>
              </div>

              {/* Animated Gradient Stage */}
              <div
                className="relative rounded-[22px] p-4 overflow-hidden shadow-inner"
                style={{
                  background:
                    'linear-gradient(135deg, #e85d2a 0%, #f09b6e 48%, #c9b9f0 100%)',
                }}
              >
                {/* Step Badge & Progress Dots */}
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2 py-0.5 rounded-md bg-black/20 backdrop-blur-md text-[9px] font-bold uppercase tracking-widest text-white">
                    {slide.tag}
                  </span>
                  <div className="flex items-center gap-1">
                    {DEMO_SLIDES.map((s, idx) => (
                      <button
                        key={s.step}
                        type="button"
                        onClick={() => setSlideIdx(idx)}
                        aria-label={`Go to step ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === slideIdx ? 'w-5 bg-white' : 'w-1.5 bg-white/45'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Dark Floating Interactive Card */}
                <div
                  key={slide.step}
                  className="rounded-2xl bg-[#141417]/95 border border-white/10 p-3.5 text-white shadow-xl space-y-2.5 animate-[t24PopIn_380ms_cubic-bezier(0.22,1,0.36,1)_forwards]"
                >
                  <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-widest text-white/40 pb-1 border-b border-white/[0.07]">
                    <span>Feature</span>
                    <span>Status</span>
                  </div>
                  {slide.rows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-2 text-xs py-0.5"
                    >
                      <span className="font-medium text-white/85 flex items-center gap-1.5">
                        {slideIdx === 0 && <Radio size={11} className="text-[#f08c62]" />}
                        {slideIdx === 1 && <Sparkles size={11} className="text-[#f08c62]" />}
                        {slideIdx === 2 && <ShieldCheck size={11} className="text-[#f08c62]" />}
                        {slideIdx === 3 && <MapPin size={11} className="text-[#f08c62]" />}
                        {row.label}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-1.5 py-0.5 rounded bg-white/[0.08] font-mono text-[10px] font-bold text-white">
                          {row.value}
                        </span>
                        <span className="text-[9px] font-bold tracking-wider text-emerald-400">
                          {row.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Caption + Pause Animation Control */}
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[11px] font-medium ${mutedText}`}>{slide.caption}</span>
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-semibold transition ${
                    isDark
                      ? 'bg-white/[0.05] hover:bg-white/[0.1] border-white/[0.1] text-white/80'
                      : 'bg-white hover:bg-black/[0.03] border-black/[0.08] text-black/75'
                  }`}
                >
                  {isPaused ? <Play size={10} /> : <Pause size={10} />}
                  {isPaused ? 'Play animation' : 'Pause animation'}
                </button>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-1 space-y-2">
            <button
              type="button"
              onClick={onCloseOnce}
              className={`w-full py-2.5 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-[0.98] ${
                isDark
                  ? 'bg-[#f5f5f7] hover:bg-white text-[#111113]'
                  : 'bg-[#111113] hover:bg-black text-white'
              }`}
            >
              Enter {BRAND_NAME} <ArrowRight size={13} />
            </button>

            <button
              type="button"
              onClick={onDismissForever}
              className={`w-full py-2 rounded-full text-[11px] font-semibold flex items-center justify-center gap-1.5 transition ${
                isDark
                  ? 'text-white/50 hover:text-white/85 hover:bg-white/[0.04]'
                  : 'text-black/50 hover:text-black/85 hover:bg-black/[0.04]'
              }`}
            >
              <Check size={12} /> Don’t show this again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TableApp() {
  const [session, setSession] = useState<any>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isDark, setIsDark] = useState(true);
  const [showDemoModal, setShowDemoModal] = useState(false);

  // Auth form state
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // 3D Spring-Physics & Whisper-Soft Light Sweep State
  const cardRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const isTypingRef = useRef(false);
  const [sweepCount, setSweepCount] = useState(1);
  const [submitHaloKey, setSubmitHaloKey] = useState<number | null>(null);
  const [isCardMoving, setIsCardMoving] = useState(false);

  const springRef = useRef({
    rx: 0,
    ry: 0,
    tz: 0,
    vrx: 0,
    vry: 0,
    vtz: 0,
    targetRx: 0,
    targetRy: 0,
    targetTz: 0,
    sheenX: 50,
    sheenY: 50,
    targetSheenX: 50,
    targetSheenY: 50,
    sheenOpacity: 0,
    targetSheenOpacity: 0,
  });

  const checkShouldShowDemo = (userId: string | undefined) => {
    if (!userId) {
      setShowDemoModal(false);
      return;
    }
    try {
      const dismissed = localStorage.getItem(`table_demo_dismissed_${userId}`) === 'true';
      setShowDemoModal(!dismissed);
    } catch {
      setShowDemoModal(true);
    }
  };

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }: any) => {
      if (!mounted) return;
      const nextSession = data?.session || null;
      setSession(nextSession);
      checkShouldShowDemo(nextSession?.user?.id);
      setCheckingAuth(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event: any, nextSession: any) => {
      if (!mounted) return;
      setSession(nextSession || null);
      checkShouldShowDemo(nextSession?.user?.id);
      setCheckingAuth(false);
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  // Slow, weighted 3D spring loop (0.018 stiffness / 0.89 damping, max ±4.5deg)
  useEffect(() => {
    if (session?.user || checkingAuth) return;
    let rafId = 0;

    const tick = () => {
      const s = springRef.current;
      const stiffness = 0.018;
      const damping = 0.89;

      if (isTypingRef.current) {
        s.targetRx = 0;
        s.targetRy = 0;
        s.targetTz = 0;
        s.targetSheenOpacity = 0;
      }

      s.vrx = (s.vrx + (s.targetRx - s.rx) * stiffness) * damping;
      s.vry = (s.vry + (s.targetRy - s.ry) * stiffness) * damping;
      s.vtz = (s.vtz + (s.targetTz - s.tz) * stiffness) * damping;

      s.rx += s.vrx;
      s.ry += s.vry;
      s.tz += s.vtz;

      s.sheenX += (s.targetSheenX - s.sheenX) * 0.06;
      s.sheenY += (s.targetSheenY - s.sheenY) * 0.06;
      s.sheenOpacity += (s.targetSheenOpacity - s.sheenOpacity) * 0.06;

      if (cardRef.current) {
        cardRef.current.style.transform = `perspective(1200px) rotateX(${s.rx.toFixed(3)}deg) rotateY(${s.ry.toFixed(3)}deg) translateZ(${s.tz.toFixed(2)}px)`;
      }

      if (sheenRef.current) {
        sheenRef.current.style.opacity = s.sheenOpacity.toFixed(3);
        sheenRef.current.style.background = `radial-gradient(circle at ${s.sheenX.toFixed(1)}% ${s.sheenY.toFixed(1)}%, rgba(255,255,255,0.11) 0%, rgba(232,108,48,0.05) 35%, transparent 72%)`;
      }

      const velocity = Math.abs(s.vrx) + Math.abs(s.vry) + Math.abs(s.rx) + Math.abs(s.ry);
      setIsCardMoving(velocity > 0.12);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [session?.user, checkingAuth]);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isTypingRef.current || !cardRef.current) return;
    if ((e.target as HTMLElement).closest('input, button')) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const s = springRef.current;
    s.targetRy = (nx - 0.5) * 9; // max ±4.5deg
    s.targetRx = (0.5 - ny) * 9;
    s.targetSheenX = nx * 100;
    s.targetSheenY = ny * 100;
    s.targetSheenOpacity = 1;
  };

  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isTypingRef.current || !cardRef.current) return;
    if ((e.target as HTMLElement).closest('input, button')) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const s = springRef.current;
    s.vry += (nx - 0.5) * 1.4;
    s.vrx += (0.5 - ny) * 1.4;
    s.targetTz = -8;
    setSweepCount((c) => c + 1);
  };

  const handleCardPointerUpOrLeave = () => {
    const s = springRef.current;
    s.targetRx = 0;
    s.targetRy = 0;
    s.targetTz = 0;
    s.targetSheenOpacity = 0;
  };

  const handleInputFocus = () => {
    isTypingRef.current = true;
    const s = springRef.current;
    s.targetRx = 0;
    s.targetRy = 0;
    s.targetTz = 0;
    s.targetSheenOpacity = 0;
  };

  const handleInputBlur = () => {
    isTypingRef.current = false;
  };

  const handleDismissDemoForever = () => {
    const uid = session?.user?.id;
    if (uid) {
      try {
        localStorage.setItem(`table_demo_dismissed_${uid}`, 'true');
      } catch {}
    }
    setShowDemoModal(false);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setSubmitHaloKey(Date.now());
    setIsSubmitting(true);
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        if (!data?.session) {
          setInfoMsg('Check your inbox to confirm your email, then sign in.');
          setMode('signin');
        }
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Authentication failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (checkingAuth) {
    return (
      <div
        className={`min-h-screen flex flex-col items-center justify-center gap-2 ${
          isDark ? 'bg-[#0b0b0d] text-white/60' : 'bg-[#f3f2ee] text-black/55'
        }`}
      >
        <Loader2 size={20} className="animate-spin" />
        <p className="text-xs font-medium tracking-[0.14em] uppercase">Loading {BRAND_NAME}...</p>
      </div>
    );
  }

  // Authenticated -> Render TABLE 24 standalone + Post-Login Demo Walkthrough
  if (session?.user) {
    return (
      <>
        <style>{`
          @keyframes t24ModalFade {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes t24PopIn {
            0% { opacity: 0; transform: translateY(14px) scale(0.96); }
            100% { opacity: 1; transform: translateY(0) scale(1); }
          }
        `}</style>
        <PodcastNetworkTab
          supabase={supabase}
          userId={session.user.id}
          standalone
        />
        {showDemoModal && (
          <DemoWalkthroughModal
            isDark={isDark}
            onCloseOnce={() => setShowDemoModal(false)}
            onDismissForever={handleDismissDemoForever}
          />
        )}
      </>
    );
  }

  // Unauthenticated -> 3D Spring-Physics Editorial Login / Signup Screen
  const cardClass = isDark
    ? 'bg-[#141417]/92 border-white/[0.09] text-[#f5f5f7] shadow-[0_28px_70px_rgba(0,0,0,0.6)]'
    : 'bg-white/95 border-black/[0.07] text-[#111113] shadow-[0_20px_50px_rgba(17,17,19,0.08)]';

  const inputClass = isDark
    ? 'w-full rounded-xl pl-10 pr-3.5 py-2.5 text-xs border bg-white/[0.04] border-white/[0.1] text-white placeholder:text-white/35 focus:outline-none focus:border-white/35 transition'
    : 'w-full rounded-xl pl-10 pr-3.5 py-2.5 text-xs border bg-[#f7f6f3] border-black/[0.08] text-[#111113] placeholder:text-black/35 focus:outline-none focus:border-black/30 transition';

  const primaryBtn = isDark
    ? 'bg-[#f5f5f7] hover:bg-white text-[#111113]'
    : 'bg-[#111113] hover:bg-black text-white';

  const mutedText = isDark ? 'text-white/55' : 'text-black/50';

  return (
    <>
      <style>{`
        @keyframes t24LoginSweep {
          0% { transform: translateX(-160%) skewX(-22deg); opacity: 0; }
          25% { opacity: 0.12; }
          70% { opacity: 0.09; }
          100% { transform: translateX(180%) skewX(-22deg); opacity: 0; }
        }
        @keyframes t24SubmitHalo {
          0% { transform: scale(0.82); opacity: 0; filter: blur(6px); }
          30% { opacity: 0.55; filter: blur(2px); }
          100% { transform: scale(1.42); opacity: 0; filter: blur(20px); }
        }
        @keyframes t24CardEnter {
          0% { opacity: 0; transform: translateY(18px) scale(0.97); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .t24-login-sweep {
          animation: t24LoginSweep 6800ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .t24-submit-halo {
          animation: t24SubmitHalo 1900ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .t24-card-enter {
          animation: t24CardEnter 700ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      <div
        className={`relative min-h-screen flex flex-col items-center justify-center p-4 overflow-hidden transition-colors duration-500 ${
          isDark ? 'bg-[#0b0b0d] text-[#f5f5f7]' : 'bg-[#f3f2ee] text-[#111113]'
        }`}
      >
        {/* Subtle warm halation corner glow */}
        <div
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            background: isDark
              ? 'radial-gradient(ellipse at 84% 14%, rgba(232, 108, 48, 0.18) 0%, rgba(120, 175, 255, 0.06) 36%, transparent 62%)'
              : 'radial-gradient(ellipse at 84% 14%, rgba(232, 128, 72, 0.12) 0%, transparent 55%)',
          }}
        />

        {/* Motion-activated analog film grain */}
        <div
          className="pointer-events-none fixed -inset-4 z-[1] transition-opacity duration-700"
          style={{
            opacity: isCardMoving ? (isDark ? 0.14 : 0.07) : 0,
            mixBlendMode: isDark ? 'overlay' : 'multiply',
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Light / Dark Toggle */}
        <button
          type="button"
          onClick={() => setIsDark((d) => !d)}
          title="Toggle Light / Dark"
          className={`fixed top-5 right-5 z-20 w-9 h-9 rounded-full border flex items-center justify-center transition ${
            isDark
              ? 'bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.1] text-white'
              : 'bg-white hover:bg-[#faf9f7] border-black/[0.08] text-[#111113] shadow-xs'
          }`}
        >
          {isDark ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        {/* 3D Spring-Physics Auth Card Container */}
        <div className="relative z-10 w-full max-w-sm t24-card-enter">
          {/* Submit Halation Ring */}
          {submitHaloKey && (
            <div
              key={submitHaloKey}
              className="pointer-events-none absolute -inset-4 rounded-[38px] border border-[#e85d2a]/40 t24-submit-halo"
              style={{
                boxShadow:
                  '0 0 42px rgba(232, 93, 42, 0.25), 0 0 70px rgba(120, 175, 255, 0.18)',
              }}
            />
          )}

          <div
            ref={cardRef}
            onPointerMove={handleCardPointerMove}
            onPointerDown={handleCardPointerDown}
            onPointerUp={handleCardPointerUpOrLeave}
            onPointerLeave={handleCardPointerUpOrLeave}
            style={{ willChange: 'transform', transformStyle: 'preserve-3d' }}
            className={`relative rounded-[28px] border backdrop-blur-2xl p-6 space-y-5 overflow-hidden ${cardClass}`}
          >
            {/* Spring-lagged cursor sheen */}
            <div
              ref={sheenRef}
              className="pointer-events-none absolute inset-0 z-0 opacity-0"
            />

            {/* Whisper-soft 6.8s CC Light Sweep */}
            <div
              key={sweepCount}
              className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[28px]"
            >
              <div
                className="absolute -inset-y-12 left-0 w-[62%] h-[140%] t24-login-sweep"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.22) 45%, rgba(232,128,72,0.18) 62%, transparent 100%)',
                  mixBlendMode: 'screen',
                }}
              />
            </div>

            {/* Brand Header */}
            <div className="relative z-10 space-y-3 text-center">
              <div
                className={`w-11 h-11 rounded-2xl border flex items-center justify-center mx-auto overflow-hidden ${
                  isDark ? 'bg-white/[0.06] border-white/[0.12]' : 'bg-[#f6f5f2] border-black/[0.08]'
                }`}
              >
                {LOGO_URL ? (
                  <img src={LOGO_URL} alt={BRAND_NAME} className="w-full h-full object-contain p-1.5" />
                ) : (
                  <Mic size={19} />
                )}
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-center gap-2">
                  <h1 className="text-lg font-extrabold uppercase tracking-[0.18em] leading-none">
                    {BRAND_NAME}
                  </h1>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${
                      isDark
                        ? 'bg-[#e85d2a]/15 text-[#f08c62] border border-[#e85d2a]/25'
                        : 'bg-black/[0.06] text-black/65'
                    }`}
                  >
                    DFW
                  </span>
                </div>
                <p className={`text-xs ${mutedText}`}>
                  Have a seat at the table. Connect with Christian podcasters, guests &amp; studios.
                </p>
              </div>
            </div>

            {/* Mode Switcher */}
            <div
              className={`relative z-10 grid grid-cols-2 p-1 rounded-full border ${
                isDark ? 'bg-white/[0.04] border-white/[0.08]' : 'bg-black/[0.05] border-black/[0.04]'
              }`}
            >
              {(['signin', 'signup'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMode(m);
                    setErrorMsg(null);
                    setInfoMsg(null);
                  }}
                  className={`py-1.5 rounded-full text-[11px] font-bold transition ${
                    mode === m
                      ? isDark
                        ? 'bg-white/[0.14] text-white'
                        : 'bg-white text-[#111113] shadow-xs'
                      : isDark
                      ? 'text-white/50 hover:text-white/80'
                      : 'text-black/45 hover:text-black/80'
                  }`}
                >
                  {m === 'signin' ? 'Sign In' : 'Create Account'}
                </button>
              ))}
            </div>

            {errorMsg && (
              <div className="relative z-10 px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-[11px] font-medium">
                {errorMsg}
              </div>
            )}

            {infoMsg && (
              <div className="relative z-10 px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-medium">
                {infoMsg}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleAuthSubmit} className="relative z-10 space-y-3">
              <div className="relative">
                <Mail size={14} className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`} />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onFocus={handleInputFocus}
                  onBlur={handleInputBlur}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className={inputClass}
                />
              </div>

              <div className="relative">
                <Lock size={14} className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`} />
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onFocus={handleInputFocus}
                  onBlur={handleInputBlur}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (min. 6 characters)"
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-2.5 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-[0.98] disabled:opacity-45 ${primaryBtn}`}
              >
                {isSubmitting ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <>
                    {mode === 'signin' ? `Enter ${BRAND_NAME}` : `Join ${BRAND_NAME} DFW`} <ArrowRight size={13} />
                  </>
                )}
              </button>
            </form>

            {/* Luke 24:17 Anchor */}
            <div
              className={`relative z-10 pt-3 border-t text-center space-y-1 ${
                isDark ? 'border-white/[0.07]' : 'border-black/[0.06]'
              }`}
            >
              <p className={`text-[10.5px] italic leading-relaxed ${mutedText}`}>
                “What is this conversation that you are holding with each other as you walk?”
              </p>
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#e85d2a] flex items-center justify-center gap-1">
                <BookOpen size={10} /> Luke 24:17
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
