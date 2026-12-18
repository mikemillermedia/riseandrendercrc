import React, { useState, useEffect } from 'react';
import { Mic, Mail, Lock, ArrowRight, Loader2, Sun, Moon, Sparkles } from 'lucide-react';
import { supabase } from '../supabaseClient'; // <-- Adjust path to your Supabase client
import PodcastNetworkTab from './PodcastNetworkTab'; // <-- Adjust path if needed

const BRAND_NAME = 'TABLE';

export default function TablePage() {
  const [session, setSession] = useState<any>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isDark, setIsDark] = useState(true);

  // Auth form state
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }: any) => {
      if (!mounted) return;
      setSession(data?.session || null);
      setCheckingAuth(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event: any, nextSession: any) => {
      if (!mounted) return;
      setSession(nextSession || null);
      setCheckingAuth(false);
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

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
        <p className="text-xs font-medium tracking-wide">Loading {BRAND_NAME}...</p>
      </div>
    );
  }

  // Authenticated -> Render TABLE standalone (isolated from Hub.tsx)
  if (session?.user) {
    return (
      <PodcastNetworkTab
        supabase={supabase}
        userId={session.user.id}
        standalone
      />
    );
  }

  // Unauthenticated -> Minimal Neutral Editorial Login / Signup Screen
  const cardClass = isDark
    ? 'bg-[#141417]/90 border-white/[0.09] text-[#f5f5f7] shadow-[0_24px_60px_rgba(0,0,0,0.55)]'
    : 'bg-white/95 border-black/[0.07] text-[#111113] shadow-[0_18px_45px_rgba(17,17,19,0.07)]';

  const inputClass = isDark
    ? 'w-full rounded-xl pl-10 pr-3.5 py-2.5 text-xs border bg-white/[0.04] border-white/[0.1] text-white placeholder:text-white/35 focus:outline-none focus:border-white/35 transition'
    : 'w-full rounded-xl pl-10 pr-3.5 py-2.5 text-xs border bg-[#f7f6f3] border-black/[0.08] text-[#111113] placeholder:text-black/35 focus:outline-none focus:border-black/30 transition';

  const primaryBtn = isDark
    ? 'bg-[#f5f5f7] hover:bg-white text-[#111113]'
    : 'bg-[#111113] hover:bg-black text-white';

  const mutedText = isDark ? 'text-white/55' : 'text-black/50';

  return (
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
            ? 'radial-gradient(ellipse at 84% 14%, rgba(232, 108, 48, 0.2) 0%, rgba(120, 175, 255, 0.07) 34%, transparent 60%)'
            : 'radial-gradient(ellipse at 84% 14%, rgba(232, 128, 72, 0.14) 0%, transparent 55%)',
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

      {/* Auth Card */}
      <div className={`relative z-10 w-full max-w-sm rounded-[28px] border backdrop-blur-2xl p-6 space-y-5 ${cardClass}`}>
        {/* Brand Header */}
        <div className="space-y-3 text-center">
          <div
            className={`w-11 h-11 rounded-2xl border flex items-center justify-center mx-auto ${
              isDark ? 'bg-white/[0.06] border-white/[0.12]' : 'bg-[#f6f5f2] border-black/[0.08]'
            }`}
          >
            <Mic size={19} />
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-center gap-1.5">
              <h1 className="text-lg font-black tracking-[0.08em]">{BRAND_NAME}</h1>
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
              The local podcast network for DFW hosts, guests, creatives &amp; studios.
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div
          className={`grid grid-cols-2 p-1 rounded-full border ${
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
          <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-[11px] font-medium">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div className="px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-medium">
            {infoMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleAuthSubmit} className="space-y-3">
          <div className="relative">
            <Mail size={14} className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`} />
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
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
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min. 6 characters)"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-2.5 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition disabled:opacity-45 ${primaryBtn}`}
          >
            {isSubmitting ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <>
                {mode === 'signin' ? 'Enter TABLE' : 'Join TABLE DFW'} <ArrowRight size={13} />
              </>
            )}
          </button>
        </form>

        <p className={`text-[10px] text-center flex items-center justify-center gap-1 ${mutedText}`}>
          <Sparkles size={10} className="text-[#e85d2a]" />
          Mutual-only booking • Zero cold-pitch spam
        </p>
      </div>
    </div>
  );
}
