import React, { useState, useEffect, useRef } from 'react';
import {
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
  Radio,
} from 'lucide-react';
import { supabase } from './supabaseClient';
import PodcastNetworkTab from './PodcastNetworkTab';

const BRAND_NAME = 'TABLE 24';

// Optional: Paste a real .mp4 URL to use a video file instead of the built-in walkthrough
const DEMO_VIDEO_URL = '';

// Custom TABLE 24 Geometric Mark with Terracotta Orange Speech Bubble
function Table24Mark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className} aria-label="TABLE 24">
      <rect x="6" y="6" width="88" height="88" rx="6" stroke="currentColor" strokeWidth="7" />
      <rect x="6" y="24" width="38" height="10" fill="currentColor" />
      <rect x="62" y="6" width="10" height="28" fill="currentColor" />
      <path d="M22 46H78V76H65L78 92L54 76H22V46Z" fill="#e85d2a" />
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

const DEMO_SLIDES = [
  {
    step: '01',
    tag: 'MEDIA KIT',
    headline: 'Your kit in 60 seconds.',
    sub: 'Add your show, lanes, social links, and record a 30s Mic Check right in the browser.',
    caption: 'Step 1 of 3 • Media Kit & Voice Intro',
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
    sub: 'Swipe through DFW hosts, guests, and creatives. Mutual matches unlock direct messaging.',
    caption: 'Step 2 of 3 • Local DFW Swipe Deck',
    rows: [
      { label: 'Match Score', value: '94%', status: 'DFW LOCAL' },
      { label: 'Swipe Right', value: 'CONNECT', status: 'MUTUAL DMs' },
      { label: 'Card Flip', value: '3D KIT', status: 'TOPICS + LINKS' },
    ],
  },
  {
    step: '03',
    tag: 'DFW DIRECTORY',
    headline: 'Local rooms & real-time needs.',
    sub: 'Fill last-minute guest spots, swap trailers, or find church media rooms & creator studios nearby.',
    caption: 'Step 3 of 3 • Studios & DFW Needs',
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
    <div className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 animate-[t24ModalFade_320ms_cubic-bezier(0.22,1,0.36,1)_forwards]">
      <div
        className={`relative w-full max-w-md rounded-[30px] border overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.75)] animate-[t24PopIn_420ms_cubic-bezier(0.22,1,0.36,1)_forwards] ${
          isDark
            ? 'bg-[#0f0f12] border-white/[0.1] text-[#f5f5f7]'
            : 'bg-[#f8f7f4] border-black/[0.08] text-[#111113]'
        }`}
      >
        <div className="px-6 pt-5 pb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Table24Mark className="w-5 h-5" />
            <span className={`text-[10px] font-bold uppercase tracking-[0.18em] ${mutedText}`}>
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

        <div className="px-6 pb-6 space-y-5">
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
            <div className="space-y-4">
              <div className="space-y-1.5 min-h-[76px]">
                <h2 className="text-2xl font-bold tracking-tight leading-tight">
                  {slide.headline}
                </h2>
                <p className={`text-xs leading-relaxed ${mutedText}`}>{slide.sub}</p>
              </div>

              <div
                className="relative rounded-[22px] p-4 overflow-hidden shadow-inner"
                style={{
                  background:
                    'linear-gradient(135deg, #e85d2a 0%, #241915 55%, #111114 100%)',
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2 py-0.5 rounded-md bg-black/35 backdrop-blur-md text-[9px] font-bold uppercase tracking-widest text-white">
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
                          idx === slideIdx ? 'w-5 bg-white' : 'w-1.5 bg-white/40'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div
                  key={slide.step}
                  className="rounded-2xl bg-[#111114]/95 border border-white/10 p-4 text-white shadow-xl space-y-2.5 animate-[t24PopIn_360ms_cubic-bezier(0.22,1,0.36,1)_forwards]"
                >
                  <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-widest text-white/40 pb-1.5 border-b border-white/[0.07]">
                    <span>Feature</span>
                    <span>Status</span>
                  </div>
                  {slide.rows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-2 text-xs py-0.5"
                    >
                      <span className="font-medium text-white/85 flex items-center gap-1.5">
                        {slideIdx === 0 && <Radio size={11} className="text-[#e85d2a]" />}
                        {slideIdx === 1 && <Sparkles size={11} className="text-[#e85d2a]" />}
                        {slideIdx === 2 && <MapPin size={11} className="text-[#e85d2a]" />}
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
                  {isPaused ? 'Play' : 'Pause'}
                </button>
              </div>
            </div>
          )}

          <div className="pt-1 space-y-2">
            <button
              type="button"
              onClick={onCloseOnce}
              className={`w-full py-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-[0.98] ${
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
    s.targetRy = (nx - 0.5) * 9;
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
        className={`min-h-screen flex flex-col items-center justify-center gap-3 ${
          isDark ? 'bg-[#09090b] text-white/60' : 'bg-[#f5f4f0] text-black/55'
        }`}
      >
        <Table24Mark className="w-8 h-8 animate-pulse" />
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase">Loading {BRAND_NAME}</p>
      </div>
    );
  }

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

  const cardClass = isDark
    ? 'bg-[#121215]/94 border-white/[0.09] text-[#f5f5f7] shadow-[0_32px_80px_rgba(0,0,0,0.65)]'
    : 'bg-white/96 border-black/[0.08] text-[#111113] shadow-[0_24px_60px_rgba(17,17,19,0.08)]';

  const inputClass = isDark
    ? 'w-full rounded-xl pl-10 pr-3.5 py-3 text-xs border bg-white/[0.03] border-white/[0.1] text-white placeholder:text-white/35 focus:outline-none focus:border-white/35 transition'
    : 'w-full rounded-xl pl-10 pr-3.5 py-3 text-xs border bg-[#f7f6f3] border-black/[0.08] text-[#111113] placeholder:text-black/35 focus:outline-none focus:border-black/30 transition';

  const primaryBtn = isDark
    ? 'bg-[#f5f5f7] hover:bg-white text-[#111113]'
    : 'bg-[#111113] hover:bg-black text-white';

  const mutedText = isDark ? 'text-white/55' : 'text-black/55';
  const tickColor = isDark ? 'border-white/20' : 'border-black/20';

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
        className={`relative min-h-screen flex flex-col items-center justify-center p-5 overflow-hidden transition-colors duration-500 ${
          isDark ? 'bg-[#09090b] text-[#f5f5f7]' : 'bg-[#f5f4f0] text-[#111113]'
        }`}
      >
        {/* Faint Architectural Dot-Grid Pattern */}
        <div
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            backgroundImage: isDark
              ? 'radial-gradient(rgba(255,255,255,0.065) 1px, transparent 1px)'
              : 'radial-gradient(rgba(17,17,19,0.075) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
          }}
        />

        {/* Subtle warm halation corner glow */}
        <div
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            background: isDark
              ? 'radial-gradient(ellipse at 85% 12%, rgba(232, 93, 42, 0.14) 0%, transparent 55%)'
              : 'radial-gradient(ellipse at 85% 12%, rgba(232, 93, 42, 0.09) 0%, transparent 50%)',
          }}
        />

        {/* Motion-activated analog film grain */}
        <div
          className="pointer-events-none fixed -inset-4 z-[1] transition-opacity duration-700"
          style={{
            opacity: isCardMoving ? (isDark ? 0.13 : 0.06) : 0,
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

        {/* 3D Spring-Physics Auth Card */}
        <div className="relative z-10 w-full max-w-sm t24-card-enter">
          {submitHaloKey && (
            <div
              key={submitHaloKey}
              className="pointer-events-none absolute -inset-4 rounded-[38px] border border-[#e85d2a]/40 t24-submit-halo"
              style={{
                boxShadow: '0 0 42px rgba(232, 93, 42, 0.25)',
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
            className={`relative rounded-[28px] border backdrop-blur-2xl p-7 space-y-6 overflow-hidden ${cardClass}`}
          >
            {/* Subtle Hairline Corner Ticks */}
            <span className={`pointer-events-none absolute top-4 left-4 w-2.5 h-2.5 border-t border-l ${tickColor}`} />
            <span className={`pointer-events-none absolute top-4 right-4 w-2.5 h-2.5 border-t border-r ${tickColor}`} />
            <span className={`pointer-events-none absolute bottom-4 left-4 w-2.5 h-2.5 border-b border-l ${tickColor}`} />
            <span className={`pointer-events-none absolute bottom-4 right-4 w-2.5 h-2.5 border-b border-r ${tickColor}`} />

            {/* Oversized Faint Brand Watermark */}
            <div className="pointer-events-none absolute -right-10 -bottom-10 opacity-[0.045] rotate-[-8deg]">
              <Table24Mark className="w-44 h-44" />
            </div>

            <div ref={sheenRef} className="pointer-events-none absolute inset-0 z-0 opacity-0" />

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
            <div className="relative z-10 space-y-3.5 text-center pt-1">
              <div
                className={`w-13 h-13 rounded-2xl border flex items-center justify-center mx-auto p-2.5 ${
                  isDark ? 'bg-white/[0.04] border-white/[0.1]' : 'bg-[#f6f5f2] border-black/[0.08]'
                }`}
              >
                <Table24Mark className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-center gap-2">
                  <h1 className="text-xl font-extrabold uppercase tracking-[0.22em] leading-none">
                    {BRAND_NAME}
                  </h1>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest ${
                      isDark
                        ? 'bg-[#e85d2a]/15 text-[#f08c62] border border-[#e85d2a]/25'
                        : 'bg-[#e85d2a]/10 text-[#c94e22] border border-[#e85d2a]/20'
                    }`}
                  >
                    DFW
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${mutedText}`}>
                  Have a seat at the table. Connect with Christian podcasters, guests &amp; studios.
                </p>
              </div>
            </div>

            <div
              className={`relative z-10 grid grid-cols-2 p-1 rounded-full border ${
                isDark ? 'bg-white/[0.03] border-white/[0.08]' : 'bg-black/[0.04] border-black/[0.05]'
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
                  className={`py-2 rounded-full text-[11px] font-bold transition ${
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
                className={`w-full py-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-[0.98] disabled:opacity-45 ${primaryBtn}`}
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

            <div
              className={`relative z-10 pt-4 border-t text-center space-y-1.5 ${
                isDark ? 'border-white/[0.07]' : 'border-black/[0.06]'
              }`}
            >
              <p className={`text-[11px] italic leading-relaxed ${mutedText}`}>
                “What is this conversation that you are holding with each other as you walk?”
              </p>
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#e85d2a] flex items-center justify-center gap-1.5">
                <IconScripture className="w-3.5 h-3.5" /> Luke 24:17
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
