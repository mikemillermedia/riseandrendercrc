import React, { useEffect, useRef, useState } from 'react';
import { Sun, Moon, Lock, X, Copy, Check, ArrowRight, Loader2 } from 'lucide-react';

interface WaitlistGateProps {
  supabase: any;
  onUnlock: () => void;
}

const INVITE_CODE = 'TABLE24DFW';
const LAYERS = Array.from({ length: 15 }, (_, i) => (i - 7) * 2); // -14px to +14px

function Logo24Svg({
  variant,
  isDark,
}: {
  variant: 'front' | 'back' | 'core' | 'slice';
  isDark: boolean;
}) {
  const fill =
    variant === 'core'
      ? 'rgba(255, 106, 43, 0.52)'
      : variant === 'slice'
      ? isDark
        ? 'rgba(255, 130, 72, 0.14)'
        : 'rgba(232, 93, 42, 0.12)'
      : isDark
      ? 'rgba(255, 255, 255, 0.14)'
      : 'rgba(255, 255, 255, 0.45)';

  const stroke =
    variant === 'front' || variant === 'back'
      ? isDark
        ? 'rgba(255, 255, 255, 0.72)'
        : 'rgba(232, 93, 42, 0.65)'
      : variant === 'core'
      ? 'rgba(255, 122, 64, 0.9)'
      : 'rgba(255, 150, 100, 0.28)';

  return (
    <svg viewBox="0 0 200 200" className="w-full h-full overflow-visible">
      <path
        d="M 40 24 H 116 V 76 H 148 V 24 H 160 C 171 24 176 29 176 40 V 160 C 176 171 171 176 160 176 H 148 L 128 150 H 56 V 96 H 148 V 146 L 148 176 H 40 C 29 176 24 171 24 160 V 76 H 90 V 58 H 24 V 40 C 24 29 29 24 40 24 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={variant === 'front' || variant === 'back' ? 2.4 : 1.5}
        fillRule="evenodd"
      />
    </svg>
  );
}

export default function WaitlistGate({ supabase, onUnlock }: WaitlistGateProps) {
  const [isDark, setIsDark] = useState(true);
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  // Private Beta Modal
  const [showBetaModal, setShowBetaModal] = useState(false);
  const [betaCode, setBetaCode] = useState('');
  const [betaError, setBetaError] = useState('');
  const [betaGranted, setBetaGranted] = useState(false);

  // 3D Glass Logo Orbit & Smooth Spin
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rotYRef = useRef(0);
  const rotXRef = useRef(-8);
  const draggingRef = useRef(false);
  const lastPtrRef = useRef({ x: 0, y: 0 });
  const [transformStyle, setTransformStyle] = useState('rotateX(-8deg) rotateY(0deg)');

  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      if (!draggingRef.current) {
        rotYRef.current += 0.45;
        rotXRef.current += (-8 - rotXRef.current) * 0.05;
      }
      setTransformStyle(
        `rotateX(${rotXRef.current.toFixed(2)}deg) rotateY(${rotYRef.current.toFixed(2)}deg)`
      );
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    draggingRef.current = true;
    lastPtrRef.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastPtrRef.current.x;
    const dy = e.clientY - lastPtrRef.current.y;
    lastPtrRef.current = { x: e.clientX, y: e.clientY };
    rotYRef.current += dx * 0.65;
    rotXRef.current = Math.max(-35, Math.min(35, rotXRef.current - dy * 0.45));
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleJoinWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      if (supabase) {
        const { error } = await supabase
          .from('podcast_waitlist')
          .insert([{ email: cleanEmail }]);

        if (error) {
          if (error.code === '23505') {
            setStatusNote("You're already on the list. We'll reach out as soon as your seat opens.");
            setSubmitted(true);
            return;
          }
          throw error;
        }
      }
      setStatusNote("You're on the list. We'll send your private invite as DFW seats open.");
      setSubmitted(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {}
  };

  const handleBetaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBetaError('');
    if (betaCode.trim().toUpperCase() === INVITE_CODE) {
      setBetaGranted(true);
      try {
        localStorage.setItem('t24_beta_unlocked', 'true');
      } catch {}
    } else {
      setBetaError('Invalid invite code. Join the waitlist to get yours.');
    }
  };

  const enterApp = () => {
    try {
      localStorage.setItem('t24_beta_unlocked', 'true');
    } catch {}
    onUnlock();
  };

  return (
    <div
      className={`min-h-screen relative overflow-x-hidden transition-colors duration-500 ${
        isDark ? 'bg-[#09090b] text-[#f5f5f7]' : 'bg-[#f5f4f0] text-[#111113]'
      }`}
    >
      <style>{`
        @keyframes t24-halation-pulse {
          0%, 100% { opacity: 0.72; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.07); }
        }
        @keyframes t24-caustic {
          0%, 100% { opacity: 0.48; transform: scaleX(0.92); }
          50% { opacity: 0.82; transform: scaleX(1.08); }
        }
        @keyframes t24-word-glow {
          0%, 100% {
            text-shadow: 0 0 14px rgba(232, 93, 42, 0.65), 0 0 34px rgba(255, 90, 31, 0.38);
          }
          50% {
            text-shadow: 0 0 22px rgba(255, 118, 56, 0.9), 0 0 48px rgba(232, 93, 42, 0.55);
          }
        }
        .t24-glow-word-dark {
          color: #ff9c6e;
          animation: t24-word-glow 5s ease-in-out infinite;
        }
        .t24-glow-word-light {
          color: #d94c1a;
          text-shadow: 0 0 18px rgba(232, 93, 42, 0.35), 0 0 32px rgba(255, 110, 48, 0.18);
        }
      `}</style>

      {/* Architectural Grid */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage: isDark
            ? 'linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(17,17,19,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,19,0.045) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />

      {/* Top Header */}
      <header
        className={`relative z-20 px-4 sm:px-6 py-4 border-b backdrop-blur-xl ${
          isDark ? 'bg-[#09090b]/80 border-white/[0.07]' : 'bg-[#f5f4f0]/85 border-black/[0.06]'
        }`}
      >
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-lg border p-1 flex items-center justify-center ${
                isDark ? 'bg-white/[0.04] border-white/[0.1]' : 'bg-white border-black/[0.08]'
              }`}
            >
              <img
                src="/table-24-mark.svg"
                alt="TABLE 24"
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
            <span className="text-sm font-extrabold uppercase tracking-[0.18em]">TABLE 24</span>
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

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label="Toggle theme"
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition ${
                isDark
                  ? 'bg-white/[0.05] hover:bg-white/[0.1] border-white/[0.1]'
                  : 'bg-white hover:bg-black/[0.03] border-black/[0.08]'
              }`}
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
            <button
              type="button"
              onClick={() => {
                setBetaError('');
                setBetaGranted(false);
                setShowBetaModal(true);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full border text-xs font-bold transition ${
                isDark
                  ? 'bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.12] text-white'
                  : 'bg-white hover:bg-black/[0.04] border-black/[0.1] text-[#111113]'
              }`}
            >
              <Lock size={12} /> Member Access
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pt-10 pb-24 flex flex-col items-center">
        {/* 1. 3D TRANSPARENT GLASS "24" SCULPTURE */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative w-[220px] h-[220px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none touch-none mb-6"
          style={{ perspective: '950px' }}
        >
          {/* Multi-layer Cinema Halation */}
          <div
            className="pointer-events-none absolute -inset-12 rounded-full blur-3xl"
            style={{
              background: isDark
                ? 'radial-gradient(circle, rgba(255,106,43,0.42) 0%, rgba(232,93,42,0.18) 42%, transparent 72%)'
                : 'radial-gradient(circle, rgba(232,93,42,0.26) 0%, rgba(255,118,56,0.1) 45%, transparent 72%)',
              animation: 't24-halation-pulse 5.5s ease-in-out infinite',
            }}
          />

          {/* 15-Layer Optical Glass Extrusion */}
          <div
            className="relative w-[156px] h-[156px]"
            style={{
              transformStyle: 'preserve-3d',
              transform: transformStyle,
            }}
          >
            {LAYERS.map((z, idx) => {
              const isFront = idx === LAYERS.length - 1;
              const isBack = idx === 0;
              const isCore = idx === Math.floor(LAYERS.length / 2);
              return (
                <div
                  key={z}
                  className="absolute inset-0"
                  style={{
                    transform: `translateZ(${z}px)`,
                    filter: isCore
                      ? 'drop-shadow(0 0 18px rgba(255, 102, 40, 0.85))'
                      : isFront
                      ? 'drop-shadow(0 0 10px rgba(255, 255, 255, 0.25))'
                      : undefined,
                  }}
                >
                  <Logo24Svg
                    variant={isFront ? 'front' : isBack ? 'back' : isCore ? 'core' : 'slice'}
                    isDark={isDark}
                  />
                </div>
              );
            })}
          </div>

          {/* Floor Caustic Reflection */}
          <div
            className="pointer-events-none absolute -bottom-3 w-36 h-6 rounded-full blur-xl"
            style={{
              background:
                'radial-gradient(ellipse, rgba(255,120,60,0.65) 0%, rgba(255,255,255,0.22) 45%, transparent 75%)',
              animation: 't24-caustic 5.5s ease-in-out infinite',
            }}
          />
        </div>

        {/* 2. HERO HEADLINE */}
        <div className="text-center space-y-3 max-w-xl mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#e85d2a]">
            Private Beta • Dallas–Fort Worth
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08]">
            Connect with Christian podcasters in DFW.
          </h1>
          <p className={`text-sm sm:text-base ${isDark ? 'text-white/60' : 'text-black/60'}`}>
            Find hosts, guests, and local studios—without the cold DMs.
          </p>
        </div>

        {/* 3. ENLARGED SIMPLE EMAIL WAITLIST BOX */}
        <div className="w-full max-w-[540px] mb-10">
          {submitted ? (
            <div
              className={`rounded-3xl border p-6 sm:p-7 text-center space-y-4 backdrop-blur-2xl ${
                isDark
                  ? 'bg-[#121215]/92 border-[#e85d2a]/35'
                  : 'bg-white/95 border-[#e85d2a]/30 shadow-lg'
              }`}
            >
              <div className="w-11 h-11 rounded-full bg-[#e85d2a]/15 text-[#e85d2a] flex items-center justify-center mx-auto">
                <Check size={20} />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold">Your seat is reserved.</h2>
                <p className={`text-xs sm:text-sm ${isDark ? 'text-white/60' : 'text-black/60'}`}>
                  {statusNote}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyInvite}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold transition ${
                  isDark
                    ? 'bg-white text-[#111113] hover:bg-white/90'
                    : 'bg-[#111113] text-white hover:bg-black'
                }`}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Link Copied' : 'Copy Invite Link'}
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleJoinWaitlist}
              className={`rounded-3xl border p-3 sm:p-3.5 backdrop-blur-2xl shadow-2xl ${
                isDark
                  ? 'bg-[#121215]/92 border-white/[0.1]'
                  : 'bg-white/95 border-black/[0.08]'
              }`}
            >
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  className={`flex-1 h-[58px] px-5 rounded-2xl text-base border focus:outline-none focus:ring-2 focus:ring-[#e85d2a]/40 transition ${
                    isDark
                      ? 'bg-white/[0.04] border-white/[0.1] text-white placeholder:text-white/35 focus:border-[#e85d2a]'
                      : 'bg-[#f7f6f3] border-black/[0.08] text-[#111113] placeholder:text-black/40 focus:border-[#e85d2a]'
                  }`}
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-[58px] px-7 rounded-2xl bg-[#e85d2a] hover:bg-[#d65020] text-white text-base font-bold inline-flex items-center justify-center gap-2 shrink-0 disabled:opacity-50 transition active:scale-[0.98]"
                >
                  {submitting ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <>
                      Join Waitlist <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
              {errorMsg && (
                <p className="text-xs text-rose-400 font-medium px-3 pt-2.5">{errorMsg}</p>
              )}
            </form>
          )}
        </div>

        {/* 4. BRIEF ONE-LINE "WHAT TO EXPECT" EXPLAINERS */}
        <div className="w-full max-w-[540px] space-y-3 mb-20 px-2">
          <p
            className={`text-[10px] font-bold uppercase tracking-[0.22em] ${
              isDark ? 'text-white/40' : 'text-black/40'
            }`}
          >
            What to Expect
          </p>
          {[
            'Build a clean Media Kit with a 30-second voice intro in two minutes.',
            'Swipe to match with vetted DFW hosts, guests, and creatives.',
            'Direct messaging unlocks only on mutual matches—zero cold spam.',
            'Browse local church media rooms, partner studios, and last-minute guest spots.',
          ].map((line, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e85d2a] mt-2 shrink-0 shadow-[0_0_8px_rgba(232,93,42,0.8)]" />
              <p className={`text-sm leading-relaxed ${isDark ? 'text-white/75' : 'text-black/75'}`}>
                {line}
              </p>
            </div>
          ))}
        </div>

        {/* 5. BIG EDITORIAL "WHY I'M DOING THIS" MANIFESTO */}
        <section
          className={`relative w-full max-w-[780px] rounded-[32px] border p-7 sm:p-12 lg:p-14 overflow-hidden backdrop-blur-2xl ${
            isDark
              ? 'bg-[#121215]/88 border-white/[0.08]'
              : 'bg-white/92 border-black/[0.07] shadow-sm'
          }`}
        >
          {/* Corner Ticks */}
          <span className={`pointer-events-none absolute top-5 left-5 w-3 h-3 border-t border-l ${isDark ? 'border-white/20' : 'border-black/15'}`} />
          <span className={`pointer-events-none absolute top-5 right-5 w-3 h-3 border-t border-r ${isDark ? 'border-white/20' : 'border-black/15'}`} />
          <span className={`pointer-events-none absolute bottom-5 left-5 w-3 h-3 border-b border-l ${isDark ? 'border-white/20' : 'border-black/15'}`} />
          <span className={`pointer-events-none absolute bottom-5 right-5 w-3 h-3 border-b border-r ${isDark ? 'border-white/20' : 'border-black/15'}`} />

          {/* Ambient Backlight */}
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-30"
            style={{
              background: 'radial-gradient(circle, rgba(232,93,42,0.55) 0%, transparent 70%)',
            }}
          />

          <div className="relative z-10 space-y-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#e85d2a]">
              Why I&apos;m Doing This
            </p>

            <div
              className={`space-y-6 font-semibold tracking-tight leading-[1.28] ${
                isDark ? 'text-white/65' : 'text-black/60'
              }`}
              style={{ fontSize: 'clamp(1.5rem, 3.6vw, 2.35rem)' }}
            >
              <p>
                Creating in the faith space can feel{' '}
                <span className={isDark ? 't24-glow-word-dark' : 't24-glow-word-light'}>
                  isolated
                </span>
                . You have a message worth sharing, but finding{' '}
                <span className={isDark ? 't24-glow-word-dark' : 't24-glow-word-light'}>
                  real people
                </span>{' '}
                in your own city to sit down and hit{' '}
                <span className={isDark ? 't24-glow-word-dark' : 't24-glow-word-light'}>
                  record
                </span>{' '}
                with shouldn&apos;t take fifty cold DMs.
              </p>

              <p>
                In{' '}
                <span className={isDark ? 't24-glow-word-dark' : 't24-glow-word-light'}>
                  Luke 24:17
                </span>
                , Jesus stepped straight into a conversation already happening on the road. I&apos;m
                building{' '}
                <span className={isDark ? 't24-glow-word-dark' : 't24-glow-word-light'}>
                  TABLE 24
                </span>{' '}
                so Christian hosts, guests, and studios across DFW can actually find each other—and
                turn every episode into an invitation that points people to{' '}
                <span className={isDark ? 't24-glow-word-dark' : 't24-glow-word-light'}>
                  Christ
                </span>
                .
              </p>

              <p className={isDark ? 'text-white' : 'text-[#111113]'}>
                Save your seat.{' '}
                <span className={isDark ? 't24-glow-word-dark' : 't24-glow-word-light'}>
                  Let&apos;s build this together.
                </span>
              </p>
            </div>
          </div>
        </section>

        <footer
          className={`mt-16 text-[10px] font-bold uppercase tracking-[0.24em] ${
            isDark ? 'text-white/35' : 'text-black/35'
          }`}
        >
          TABLE 24 • DFW • LUKE 24:17
        </footer>
      </main>

      {/* PRIVATE BETA ACCESS MODAL */}
      {showBetaModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowBetaModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm rounded-[28px] border p-6 space-y-4 shadow-2xl ${
              isDark
                ? 'bg-[#121215] border-white/15 text-white'
                : 'bg-white border-black/10 text-[#111113]'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Private Beta Access</h3>
              <button
                type="button"
                onClick={() => setShowBetaModal(false)}
                className="w-8 h-8 rounded-full border border-current/15 flex items-center justify-center"
              >
                <X size={14} />
              </button>
            </div>

            {betaGranted ? (
              <div className="space-y-4 py-2 text-center">
                <p className="text-sm font-bold text-[#e85d2a]">
                  Access Granted — Welcome to the Table
                </p>
                <button
                  type="button"
                  onClick={enterApp}
                  className="w-full py-3 rounded-2xl bg-[#e85d2a] hover:bg-[#d65020] text-white text-sm font-bold transition"
                >
                  Enter TABLE 24 →
                </button>
              </div>
            ) : (
              <form onSubmit={handleBetaSubmit} className="space-y-3">
                <p className={`text-xs ${isDark ? 'text-white/60' : 'text-black/60'}`}>
                  Enter your DFW beta invite code to unlock the live app.
                </p>
                <input
                  type="text"
                  value={betaCode}
                  onChange={(e) => setBetaCode(e.target.value)}
                  placeholder="Enter invite code..."
                  className={`w-full h-12 px-4 rounded-xl text-sm uppercase tracking-widest border focus:outline-none focus:border-[#e85d2a] ${
                    isDark
                      ? 'bg-white/[0.04] border-white/15 text-white'
                      : 'bg-[#f7f6f3] border-black/10 text-[#111113]'
                  }`}
                />
                {betaError && <p className="text-xs text-rose-400">{betaError}</p>}
                <button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-[#e85d2a] hover:bg-[#d65020] text-white text-sm font-bold transition"
                >
                  Unlock App
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
