import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Mic,
  Play,
  Square,
  Volume2,
  VolumeX,
  X,
  Radio,
  Trash2,
  RotateCcw,
  Sparkles,
  Bell,
} from 'lucide-react';

interface WalkieTalkieBarProps {
  supabase: any;
  userId: string | null;
  familyMembers: any[];
  /** Optional override if you switch tabs via state in Hub.tsx */
  isFamilyPage?: boolean;
}

type VoiceEffect = 'normal' | 'radio' | 'chipmunk' | 'deep';

interface WalkieNote {
  id: string;
  user_id: string;
  audio_url: string;
  storage_path: string;
  duration_seconds: number;
  effect: VoiceEffect;
  reactions: Record<string, string[]>;
  created_at: string;
}

const WALKIE_TABLE = 'miller_walkie_notes';
const WALKIE_BUCKET = 'miller-walkie';
const ALLOWED_PATHS = ['/family', '/miller', '/hub', '/dms', '/games'];

const VOICE_EFFECTS: { id: VoiceEffect; label: string; emoji: string }[] = [
  { id: 'normal', label: 'Normal', emoji: '🎙️' },
  { id: 'radio', label: 'Radio', emoji: '📻' },
  { id: 'chipmunk', label: 'Chipmunk', emoji: '🐿️' },
  { id: 'deep', label: 'Deep', emoji: '🤖' },
];

const QUICK_CHIMES = [
  { id: 'dinner', label: 'Dinner!', emoji: '🔔', freq: 880 },
  { id: 'race', label: 'Kart Race!', emoji: '🏎️', freq: 660 },
  { id: 'prayer', label: 'Prayer Time', emoji: '🙏', freq: 523 },
];

const REACTION_EMOJIS = ['❤️', '😂', '🔥', '🙌'];

// Synthesized retro walkie-talkie beeps (zero external audio files needed)
function playWalkieTone(type: 'start' | 'roger' | 'chime', baseFreq = 780) {
  try {
    const AudioCtx =
      window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === 'start') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.11);
    } else if (type === 'roger') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1040, now);
      osc.frequency.setValueAtTime(1320, now + 0.07);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.19);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.setValueAtTime(baseFreq * 1.25, now + 0.14);
      osc.frequency.setValueAtTime(baseFreq * 1.5, now + 0.28);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.start(now);
      osc.stop(now + 0.56);
    }
  } catch {
    // Ignore autoplay restriction errors
  }
}

export default function WalkieTalkieBar({
  supabase,
  userId,
  familyMembers,
  isFamilyPage: isFamilyPageProp,
}: WalkieTalkieBarProps) {
  const location = useLocation();

  // Strictly lock to Millerite family members on Miller family pages
  const isMillerMember = Boolean(
    userId && familyMembers.some((m) => m.id === userId)
  );
  const isRouteAllowed = ALLOWED_PATHS.some((path) =>
    location.pathname.toLowerCase().startsWith(path)
  );
  const canShow =
    isMillerMember &&
    (typeof isFamilyPageProp === 'boolean' ? isFamilyPageProp : isRouteAllowed);

  const [isOpen, setIsOpen] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);
  const [notes, setNotes] = useState<WalkieNote[]>([]);
  const [selectedEffect, setSelectedEffect] = useState<VoiceEffect>('normal');
  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [statusText, setStatusText] = useState(
    'Live — incoming voice plays automatically'
  );
  const [activeTalkers, setActiveTalkers] = useState<string[]>([]);
  const [onlineCount, setOnlineCount] = useState<number>(1);
  const [chimeBanner, setChimeBanner] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordStartRef = useRef<number>(0);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const channelRef = useRef<any>(null);
  const autoPlayRef = useRef(autoPlay);
  const isOpenRef = useRef(isOpen);

  const me = familyMembers.find((m) => m.id === userId);
  const myName = me?.first_name || 'Millerite';

  useEffect(() => {
    autoPlayRef.current = autoPlay;
  }, [autoPlay]);

  useEffect(() => {
    isOpenRef.current = isOpen;
    if (isOpen) setUnreadCount(0);
  }, [isOpen]);

  // Pause audio if leaving Miller family pages
  useEffect(() => {
    if (!canShow && audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      setPlayingId(null);
    }
  }, [canShow]);

  // Realtime DB + Presence + Broadcast Chimes
  useEffect(() => {
    if (!supabase || !canShow || !userId) return;

    const loadNotes = async () => {
      const { data, error } = await supabase
        .from(WALKIE_TABLE)
        .select('*')
        .order('created_at', { ascending: false })
        .limit(15);

      if (!error && data) {
        setNotes(data);
      }
    };

    loadNotes();

    const channel = supabase.channel('millerites-walkie-channel', {
      config: { presence: { key: userId }, broadcast: { self: false } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const users = Object.values(state).map((entries: any) => entries[0]);
        setOnlineCount(Math.max(1, users.length));
        setActiveTalkers(
          users
            .filter((u: any) => u?.talking && u?.id !== userId)
            .map((u: any) => u.name)
        );
      })
      .on('broadcast', { event: 'family_chime' }, ({ payload }: any) => {
        playWalkieTone('chime', payload.freq || 780);
        setChimeBanner(`${payload.emoji} ${payload.senderName}: ${payload.label}`);
        setTimeout(() => setChimeBanner(null), 4000);
      })
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: WALKIE_TABLE },
        (payload: any) => {
          const newNote = payload.new as WalkieNote;
          setNotes((prev) => {
            if (prev.some((n) => n.id === newNote.id)) return prev;
            return [newNote, ...prev].slice(0, 15);
          });

          if (newNote.user_id !== userId) {
            if (!isOpenRef.current) setUnreadCount((c) => c + 1);
            if (autoPlayRef.current) {
              playWalkieTone('roger');
              setTimeout(() => playAudio(newNote), 200);
            }
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: WALKIE_TABLE },
        (payload: any) => {
          const updated = payload.new as WalkieNote;
          setNotes((prev) =>
            prev.map((n) => (n.id === updated.id ? updated : n))
          );
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: WALKIE_TABLE },
        (payload: any) => {
          setNotes((prev) => prev.filter((n) => n.id !== payload.old.id));
          if (playingId === payload.old.id) {
            audioPlayerRef.current?.pause();
            setPlayingId(null);
          }
        }
      )
      .subscribe(async (status: string) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ id: userId, name: myName, talking: false });
        }
      });

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [supabase, userId, canShow, myName]);

  if (!canShow) return null;

  const playAudio = (note: WalkieNote) => {
    if (playingId === note.id && audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      setPlayingId(null);
      return;
    }

    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }

    const audio = new Audio(note.audio_url);
    audio.crossOrigin = 'anonymous';
    audioPlayerRef.current = audio;

    // Apply Voice Effects
    if (note.effect === 'chipmunk') {
      audio.playbackRate = 1.42;
      (audio as any).preservesPitch = false;
    } else if (note.effect === 'deep') {
      audio.playbackRate = 0.78;
      (audio as any).preservesPitch = false;
    } else if (note.effect === 'radio') {
      try {
        const AudioCtx =
          window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const source = ctx.createMediaElementSource(audio);
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.value = 1400;
          filter.Q.value = 2.2;
          source.connect(filter);
          filter.connect(ctx.destination);
        }
      } catch {
        // Fallback to standard playback if browser blocks Web Audio routing
      }
    }

    setPlayingId(note.id);
    audio.onended = () => {
      setPlayingId(null);
      playWalkieTone('roger');
    };
    audio.onerror = () => setPlayingId(null);
    audio.play().catch(() => setPlayingId(null));
  };

  const startRecording = async () => {
    if (isRecording || isUploading || !userId) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Pick a MIME type supported by both iPhone Safari and Android/Desktop Chrome
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recordStartRef.current = Date.now();

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        channelRef.current?.track({ id: userId, name: myName, talking: false });

        const duration = Math.max(
          1,
          Math.round((Date.now() - recordStartRef.current) / 1000)
        );
        const finalType = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: finalType });

        if (blob.size < 600) {
          setStatusText('Hold a little longer to record');
          return;
        }

        await uploadVoiceNote(blob, finalType, duration);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      playWalkieTone('start');
      setStatusText('🎙️ On Air — release to transmit');
      channelRef.current?.track({ id: userId, name: myName, talking: true });
    } catch (err: any) {
      console.error('Mic access error:', err);
      setStatusText(err?.message || 'Microphone permission needed');
    }
  };

  const stopRecording = () => {
    if (!isRecording || !mediaRecorderRef.current) return;
    mediaRecorderRef.current.stop();
    setIsRecording(false);
    playWalkieTone('roger');
  };

  const uploadVoiceNote = async (
    blob: Blob,
    mimeType: string,
    duration: number
  ) => {
    if (!supabase || !userId) return;
    setIsUploading(true);
    setStatusText('Transmitting to Millerites...');

    try {
      const ext = mimeType.includes('mp4') ? 'm4a' : 'webm';
      const filePath = `${userId}/${Date.now()}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from(WALKIE_BUCKET)
        .upload(filePath, blob, { contentType: mimeType });

      if (uploadErr) throw uploadErr;

      const { data: urlData } = supabase.storage
        .from(WALKIE_BUCKET)
        .getPublicUrl(filePath);

      const { data: inserted, error: insertErr } = await supabase
        .from(WALKIE_TABLE)
        .insert([
          {
            user_id: userId,
            audio_url: urlData.publicUrl,
            storage_path: filePath,
            duration_seconds: duration,
            effect: selectedEffect,
            reactions: {},
          },
        ])
        .select()
        .single();

      if (insertErr) throw insertErr;

      if (inserted) {
        setNotes((prev) =>
          prev.some((n) => n.id === inserted.id)
            ? prev
            : [inserted, ...prev].slice(0, 15)
        );
      }

      setStatusText('Live — incoming voice plays automatically');
    } catch (err: any) {
      console.error('Walkie upload failed:', err);
      setStatusText(`Send failed: ${err?.message || 'Try again'}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteEntry = async (note: WalkieNote) => {
    if (!supabase || !userId || note.user_id !== userId) return;

    if (playingId === note.id) {
      audioPlayerRef.current?.pause();
      setPlayingId(null);
    }

    setNotes((prev) => prev.filter((n) => n.id !== note.id));

    await supabase
      .from(WALKIE_TABLE)
      .delete()
      .eq('id', note.id)
      .eq('user_id', userId);

    if (note.storage_path) {
      await supabase.storage.from(WALKIE_BUCKET).remove([note.storage_path]);
    }
  };

  const handleRedoEntry = async (note: WalkieNote) => {
    await handleDeleteEntry(note);
    setStatusText('Deleted — hold the mic to record your redo');
  };

  const handleToggleReaction = async (note: WalkieNote, emoji: string) => {
    if (!supabase || !userId) return;
    const current = { ...(note.reactions || {}) };
    const users = new Set<string>(current[emoji] || []);

    if (users.has(userId)) {
      users.delete(userId);
    } else {
      users.add(userId);
    }

    if (users.size === 0) {
      delete current[emoji];
    } else {
      current[emoji] = Array.from(users);
    }

    // Optimistic update
    setNotes((prev) =>
      prev.map((n) => (n.id === note.id ? { ...n, reactions: current } : n))
    );

    await supabase
      .from(WALKIE_TABLE)
      .update({ reactions: current })
      .eq('id', note.id);
  };

  const sendFamilyChime = (chime: (typeof QUICK_CHIMES)[number]) => {
    playWalkieTone('chime', chime.freq);
    setChimeBanner(`${chime.emoji} You sent: ${chime.label}`);
    setTimeout(() => setChimeBanner(null), 3000);

    channelRef.current?.send({
      type: 'broadcast',
      event: 'family_chime',
      payload: {
        senderName: myName,
        label: chime.label,
        emoji: chime.emoji,
        freq: chime.freq,
      },
    });
  };

  const getSender = (uid: string) => {
    const member = familyMembers.find((m) => m.id === uid);
    return {
      name: uid === userId ? 'You' : member?.first_name || 'Millerite',
      avatar: member?.avatar_url || member?.arcade_avatar_url || null,
    };
  };

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  return (
    <div className="fixed bottom-24 right-4 z-40 flex flex-col items-end gap-2.5">
      {/* Live Chime Toast */}
      {chimeBanner && (
        <div className="px-4 py-2 rounded-full bg-amber-400 text-[#141210] text-xs font-black shadow-xl animate-bounce">
          {chimeBanner}
        </div>
      )}

      {isOpen && (
        <div className="w-[340px] sm:w-[375px] rounded-[28px] bg-[#141210] border border-white/10 shadow-2xl overflow-hidden text-white">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-black tracking-[0.16em] uppercase">
                  Millerites Radio
                </span>
              </div>
              <p className="text-[10px] text-emerald-400/80 font-semibold mt-0.5">
                {onlineCount} {onlineCount === 1 ? 'member' : 'members'} tuned in
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoPlay((v) => !v)}
                title={autoPlay ? 'Mute auto-play' : 'Enable auto-play'}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition ${
                  autoPlay
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-white/10 text-white/40'
                }`}
              >
                {autoPlay ? <Volume2 size={15} /> : <VolumeX size={15} />}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/70 flex items-center justify-center"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Live Talking Banner or Status Strip */}
          {activeTalkers.length > 0 ? (
            <div className="px-5 py-2 bg-red-500/20 border-b border-red-500/30 flex items-center justify-between">
              <span className="text-xs font-bold text-red-300">
                🔴 {activeTalkers.join(', ')} talking live...
              </span>
              <div className="flex items-end gap-0.5 h-3">
                <span className="w-1 bg-red-400 h-2 animate-bounce" />
                <span className="w-1 bg-red-400 h-3 animate-pulse" />
                <span className="w-1 bg-red-400 h-1.5 animate-bounce" />
              </div>
            </div>
          ) : (
            <div className="px-5 py-2 text-[11px] text-white/60 border-b border-white/5">
              {statusText}
            </div>
          )}

          {/* Quick Family All-Call Chimes */}
          <div className="px-3 py-2 border-b border-white/5 flex items-center gap-1.5 overflow-x-auto">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/40 flex items-center gap-1 pl-1 shrink-0">
              <Bell size={10} /> Ping:
            </span>
            {QUICK_CHIMES.map((chime) => (
              <button
                key={chime.id}
                type="button"
                onClick={() => sendFamilyChime(chime)}
                className="px-2.5 py-1 rounded-full bg-white/[0.07] hover:bg-amber-400/20 text-[11px] font-bold text-white/85 hover:text-amber-300 transition shrink-0"
              >
                {chime.emoji} {chime.label}
              </button>
            ))}
          </div>

          {/* Voice Entries List */}
          <div className="max-h-56 overflow-y-auto p-3 space-y-2">
            {notes.length === 0 ? (
              <p className="text-center text-xs text-white/40 py-6">
                Channel is clear. Hold the button below to talk!
              </p>
            ) : (
              notes.map((note) => {
                const sender = getSender(note.user_id);
                const isMine = note.user_id === userId;
                const isPlaying = playingId === note.id;
                const effectMeta = VOICE_EFFECTS.find((e) => e.id === note.effect);

                return (
                  <div
                    key={note.id}
                    className="bg-white/[0.06] border border-white/5 rounded-2xl p-2.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-white/10 overflow-hidden shrink-0 flex items-center justify-center font-bold text-xs">
                          {sender.avatar ? (
                            <img
                              src={sender.avatar}
                              alt={sender.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            sender.name[0]
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-bold truncate">
                              {sender.name}
                            </p>
                            {note.effect !== 'normal' && effectMeta && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-amber-300">
                                {effectMeta.emoji}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-white/50">
                            {note.duration_seconds}s • {formatTime(note.created_at)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isMine && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleRedoEntry(note)}
                              title="Delete & Redo"
                              className="w-8 h-8 rounded-full bg-white/5 hover:bg-amber-500/20 text-white/55 hover:text-amber-300 flex items-center justify-center transition"
                            >
                              <RotateCcw size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteEntry(note)}
                              title="Delete"
                              className="w-8 h-8 rounded-full bg-white/5 hover:bg-red-500/20 text-white/55 hover:text-red-400 flex items-center justify-center transition"
                            >
                              <Trash2 size={13} />
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => playAudio(note)}
                          className={`w-9 h-9 rounded-full flex items-center justify-center transition ${
                            isPlaying
                              ? 'bg-[#D4B06A] text-[#141210]'
                              : 'bg-white/10 hover:bg-white/20 text-white'
                          }`}
                        >
                          {isPlaying ? (
                            <Square size={13} fill="currentColor" />
                          ) : (
                            <Play size={14} />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Interactive Emoji Reactions */}
                    <div className="flex items-center gap-1 pt-0.5">
                      {REACTION_EMOJIS.map((emoji) => {
                        const reactors = note.reactions?.[emoji] || [];
                        const active = userId ? reactors.includes(userId) : false;
                        return (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => handleToggleReaction(note, emoji)}
                            className={`px-2 py-0.5 rounded-full text-[11px] flex items-center gap-1 transition ${
                              active
                                ? 'bg-amber-400/25 border border-amber-400/50 text-amber-200'
                                : 'bg-white/[0.04] hover:bg-white/10 text-white/60'
                            }`}
                          >
                            <span>{emoji}</span>
                            {reactors.length > 0 && (
                              <span className="font-bold">{reactors.length}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Voice Filter Selector */}
          <div className="px-3 pt-1 pb-2 flex items-center justify-between gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/40 flex items-center gap-1">
              <Sparkles size={10} /> Voice:
            </span>
            <div className="flex items-center gap-1">
              {VOICE_EFFECTS.map((fx) => (
                <button
                  key={fx.id}
                  type="button"
                  onClick={() => setSelectedEffect(fx.id)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold transition ${
                    selectedEffect === fx.id
                      ? 'bg-[#D4B06A] text-[#141210]'
                      : 'bg-white/[0.06] text-white/60 hover:text-white'
                  }`}
                >
                  {fx.emoji} {fx.label}
                </button>
              ))}
            </div>
          </div>

          {/* Hold To Talk Button */}
          <div className="p-3 pt-0">
            <button
              type="button"
              disabled={isUploading}
              onMouseDown={startRecording}
              onMouseUp={stopRecording}
              onMouseLeave={stopRecording}
              onTouchStart={(e) => {
                e.preventDefault();
                startRecording();
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                stopRecording();
              }}
              className={`w-full py-3.5 rounded-2xl font-black text-xs tracking-[0.16em] uppercase flex items-center justify-center gap-2 transition select-none touch-none ${
                isRecording
                  ? 'bg-red-500 text-white scale-[0.98] shadow-lg shadow-red-500/30'
                  : 'bg-[#D4B06A] hover:bg-[#dec082] text-[#141210]'
              }`}
            >
              <Mic size={16} />
              {isRecording
                ? 'On Air — Release to Send'
                : isUploading
                ? 'Transmitting...'
                : 'Hold to Talk'}
            </button>
          </div>
        </div>
      )}

      {/* Floating Toggle Pill with Unread Badge */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="relative px-4 py-2.5 rounded-full bg-[#1C1C2E] text-white text-xs font-black tracking-wider uppercase shadow-xl flex items-center gap-2 border border-white/10"
      >
        <Radio
          size={15}
          className={
            activeTalkers.length > 0
              ? 'text-red-400 animate-ping'
              : 'text-cyan-400'
          }
        />
        {isOpen ? 'Hide' : 'Walkie'}
        {!isOpen && unreadCount > 0 && (
          <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-red-500 text-[10px] font-black text-white">
            {unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}
