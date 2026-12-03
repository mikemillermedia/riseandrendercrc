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
} from 'lucide-react';

interface WalkieTalkieBarProps {
  supabase: any;
  userId: string | null;
  familyMembers: any[];
  /** Optional override if you control visibility via tab state in Hub.tsx */
  isFamilyPage?: boolean;
}

interface WalkieMessage {
  id: string;
  user_id: string;
  audio_url: string;
  storage_path?: string | null;
  duration_seconds: number;
  created_at: string;
}

// Match these to your Supabase table & storage bucket names
const WALKIE_TABLE = 'walkie_messages';
const WALKIE_BUCKET = 'walkie-audio';

// Routes where the Family Walkie-Talkie is allowed to appear
const ALLOWED_PATHS = ['/family', '/miller', '/hub', '/dms', '/games'];

export default function WalkieTalkieBar({
  supabase,
  userId,
  familyMembers,
  isFamilyPage: isFamilyPageProp,
}: WalkieTalkieBarProps) {
  const location = useLocation();
  const isRouteAllowed = ALLOWED_PATHS.some((path) =>
    location.pathname.toLowerCase().startsWith(path)
  );
  const canShow =
    typeof isFamilyPageProp === 'boolean' ? isFamilyPageProp : isRouteAllowed;

  const [isOpen, setIsOpen] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);
  const [messages, setMessages] = useState<WalkieMessage[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [statusText, setStatusText] = useState(
    'Live — incoming voice plays automatically'
  );

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordStartRef = useRef<number>(0);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const autoPlayRef = useRef(autoPlay);

  useEffect(() => {
    autoPlayRef.current = autoPlay;
  }, [autoPlay]);

  // Stop any playing audio if user navigates away from Miller family pages
  useEffect(() => {
    if (!canShow && audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      setPlayingId(null);
    }
  }, [canShow]);

  // Load recent voice notes & subscribe to live INSERT + DELETE only on Miller family pages
  useEffect(() => {
    if (!supabase || !canShow) return;

    const loadMessages = async () => {
      const { data, error } = await supabase
        .from(WALKIE_TABLE)
        .select('*')
        .order('created_at', { ascending: false })
        .limit(12);

      if (!error && data) {
        setMessages(data);
      }
    };

    loadMessages();

    const channel = supabase
      .channel('family-walkie-live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: WALKIE_TABLE },
        (payload: any) => {
          const newMsg = payload.new as WalkieMessage;
          setMessages((prev) => {
            if (prev.some((m) => m.id === newMsg.id)) return prev;
            return [newMsg, ...prev].slice(0, 12);
          });

          // Auto-play incoming voice from other family members
          if (newMsg.user_id !== userId && autoPlayRef.current) {
            playAudio(newMsg);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: WALKIE_TABLE },
        (payload: any) => {
          setMessages((prev) => prev.filter((m) => m.id !== payload.old.id));
          if (playingId === payload.old.id) {
            audioPlayerRef.current?.pause();
            setPlayingId(null);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, userId, canShow]);

  // Hide completely on non-family pages
  if (!canShow) return null;

  const playAudio = (entry: WalkieMessage) => {
    if (playingId === entry.id && audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      setPlayingId(null);
      return;
    }

    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }

    const audio = new Audio(entry.audio_url);
    audioPlayerRef.current = audio;
    setPlayingId(entry.id);

    audio.onended = () => setPlayingId(null);
    audio.onerror = () => setPlayingId(null);
    audio.play().catch(() => setPlayingId(null));
  };

  const startRecording = async () => {
    if (isRecording || isUploading || !userId) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recordStartRef.current = Date.now();

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const duration = Math.max(
          1,
          Math.round((Date.now() - recordStartRef.current) / 1000)
        );
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });

        if (blob.size < 800) {
          setStatusText('Hold a little longer to record');
          return;
        }

        await uploadVoiceNote(blob, duration);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setStatusText('Recording... release to send');
    } catch (err) {
      console.error('Mic access error:', err);
      setStatusText('Microphone permission needed');
    }
  };

  const stopRecording = () => {
    if (!isRecording || !mediaRecorderRef.current) return;
    mediaRecorderRef.current.stop();
    setIsRecording(false);
  };

  const uploadVoiceNote = async (blob: Blob, duration: number) => {
    if (!supabase || !userId) return;
    setIsUploading(true);
    setStatusText('Sending voice note...');

    try {
      const filePath = `${userId}/${Date.now()}.webm`;
      const { error: uploadErr } = await supabase.storage
        .from(WALKIE_BUCKET)
        .upload(filePath, blob, { contentType: 'audio/webm' });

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
          },
        ])
        .select()
        .single();

      if (insertErr) throw insertErr;

      if (inserted) {
        setMessages((prev) =>
          prev.some((m) => m.id === inserted.id)
            ? prev
            : [inserted, ...prev].slice(0, 12)
        );
      }

      setStatusText('Live — incoming voice plays automatically');
    } catch (err) {
      console.error('Walkie upload failed:', err);
      setStatusText('Failed to send — try again');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteEntry = async (entry: WalkieMessage) => {
    if (!supabase || !userId || entry.user_id !== userId) return;

    if (playingId === entry.id) {
      audioPlayerRef.current?.pause();
      setPlayingId(null);
    }

    // Optimistic UI removal
    setMessages((prev) => prev.filter((m) => m.id !== entry.id));

    const { error } = await supabase
      .from(WALKIE_TABLE)
      .delete()
      .eq('id', entry.id)
      .eq('user_id', userId);

    if (error) {
      console.error('Delete failed:', error);
      return;
    }

    if (entry.storage_path) {
      await supabase.storage.from(WALKIE_BUCKET).remove([entry.storage_path]);
    }
  };

  const handleRedoEntry = async (entry: WalkieMessage) => {
    await handleDeleteEntry(entry);
    setStatusText('Deleted — hold the button to record your new take');
  };

  const getSender = (uid: string) => {
    const member = familyMembers.find((m) => m.id === uid);
    return {
      name: uid === userId ? 'You' : member?.first_name || 'Family',
      avatar: member?.avatar_url || member?.arcade_avatar_url || null,
    };
  };

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  return (
    <div className="fixed bottom-24 right-4 z-40 flex flex-col items-end gap-3">
      {isOpen && (
        <div className="w-[330px] sm:w-[360px] rounded-[28px] bg-[#141210] border border-white/10 shadow-2xl overflow-hidden text-white">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-black tracking-[0.16em] uppercase">
                Family Walkie-Talkie
              </span>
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

          {/* Status Strip */}
          <div className="px-5 py-2.5 text-xs text-white/60 border-b border-white/5">
            {statusText}
          </div>

          {/* Voice Entries List */}
          <div className="max-h-60 overflow-y-auto p-3 space-y-2">
            {messages.length === 0 ? (
              <p className="text-center text-xs text-white/40 py-6">
                No voice notes yet. Hold the button below to talk!
              </p>
            ) : (
              messages.map((entry) => {
                const sender = getSender(entry.user_id);
                const isMine = entry.user_id === userId;
                const isPlaying = playingId === entry.id;

                return (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-2 bg-white/[0.06] border border-white/5 rounded-2xl p-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-white/10 overflow-hidden shrink-0 flex items-center justify-center font-bold text-sm">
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
                        <p className="text-sm font-bold truncate">{sender.name}</p>
                        <p className="text-[11px] text-white/50">
                          {entry.duration_seconds}s • {formatTime(entry.created_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isMine && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleRedoEntry(entry)}
                            title="Delete & Redo"
                            className="w-8 h-8 rounded-full bg-white/5 hover:bg-amber-500/20 text-white/55 hover:text-amber-300 flex items-center justify-center transition"
                          >
                            <RotateCcw size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEntry(entry)}
                            title="Delete"
                            className="w-8 h-8 rounded-full bg-white/5 hover:bg-red-500/20 text-white/55 hover:text-red-400 flex items-center justify-center transition"
                          >
                            <Trash2 size={13} />
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => playAudio(entry)}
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
                );
              })
            )}
          </div>

          {/* Hold To Talk Button */}
          <div className="p-3 pt-1">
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
                ? 'Release to Send'
                : isUploading
                ? 'Sending...'
                : 'Hold to Talk'}
            </button>
          </div>
        </div>
      )}

      {/* Floating Toggle Pill */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="px-4 py-2.5 rounded-full bg-[#1C1C2E] text-white text-xs font-black tracking-wider uppercase shadow-xl flex items-center gap-2 border border-white/10"
      >
        <Radio size={15} className="text-cyan-400" />
        {isOpen ? 'Hide' : 'Walkie'}
      </button>
    </div>
  );
}
