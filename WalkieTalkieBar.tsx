import React, { useState, useEffect, useRef } from 'react';
import { Radio, Mic, Volume2, VolumeX, X, Play, Square, Loader2 } from 'lucide-react';

interface WalkieTalkieBarProps {
  supabase: any;
  userId: string | null;
  profile: any;
  familyMembers: any[];
}

export default function WalkieTalkieBar({
  supabase,
  userId,
  profile,
  familyMembers,
}: WalkieTalkieBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isRadioOn, setIsRadioOn] = useState(false); // Unlocks auto-play on mobile
  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [activeSpeaker, setActiveSpeaker] = useState<{ id: string; name: string } | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordStartRef = useRef<number>(0);
  const channelRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const getMember = (id: string) => familyMembers.find((m) => m.id === id);

  // Fetch last 10 voice drops
  const fetchRecentMessages = async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from('walkie_talkie_messages')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);
    if (data) setMessages(data);
  };

  useEffect(() => {
    fetchRecentMessages();
  }, [supabase]);

  // Realtime Broadcast for live "talking" state + instant audio delivery
  useEffect(() => {
    if (!supabase || !userId) return;

    const channel = supabase.channel('millerites-walkie-talkie', {
      config: { broadcast: { self: false } },
    });

    channel
      .on('broadcast', { event: 'talking_start' }, ({ payload }: any) => {
        setActiveSpeaker({ id: payload.userId, name: payload.name });
      })
      .on('broadcast', { event: 'talking_stop' }, () => {
        setActiveSpeaker(null);
      })
      .on('broadcast', { event: 'new_voice' }, ({ payload }: any) => {
        setActiveSpeaker(null);
        setMessages((prev) => [payload.message, ...prev.slice(0, 9)]);

        if (!isOpen) {
          setUnreadCount((c) => c + 1);
        }

        // Auto-play incoming voice if user has Radio toggled ON
        if (isRadioOn && payload.message?.audio_url) {
          playAudio(payload.message.id, payload.message.audio_url);
        }
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, userId, isRadioOn, isOpen]);

  const playAudio = (id: string, url: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    if (playingId === id) {
      setPlayingId(null);
      return;
    }

    const audio = new Audio(url);
    audioRef.current = audio;
    setPlayingId(id);

    audio.onended = () => {
      setPlayingId(null);
      audioRef.current = null;
    };
    audio.onerror = () => {
      setPlayingId(null);
      audioRef.current = null;
    };

    audio.play().catch(() => {
      setPlayingId(null);
    });
  };

  const getSupportedMimeType = () => {
    const types = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'];
    for (const type of types) {
      if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    }
    return '';
  };

  const startTalking = async () => {
    if (!supabase || !userId || isRecording || isUploading) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = getSupportedMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recordStartRef.current = Date.now();

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const durationSec = Math.max(1, Math.round((Date.now() - recordStartRef.current) / 1000));
        const finalType = mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: finalType });

        // Ignore accidental taps shorter than 0.4s
        if (Date.now() - recordStartRef.current < 400 || blob.size < 500) {
          channelRef.current?.send({
            type: 'broadcast',
            event: 'talking_stop',
            payload: { userId },
          });
          return;
        }

        setIsUploading(true);
        try {
          const ext = finalType.includes('mp4') ? 'm4a' : 'webm';
          const filePath = `${userId}/${Date.now()}.${ext}`;

          const { error: uploadError } = await supabase.storage
            .from('walkie-talkie')
            .upload(filePath, blob, { contentType: finalType });

          if (uploadError) throw uploadError;

          const { data: urlData } = supabase.storage
            .from('walkie-talkie')
            .getPublicUrl(filePath);

          const { data: inserted, error: dbError } = await supabase
            .from('walkie_talkie_messages')
            .insert([
              {
                user_id: userId,
                audio_url: urlData.publicUrl,
                duration_sec: durationSec,
              },
            ])
            .select()
            .single();

          if (dbError) throw dbError;

          setMessages((prev) => [inserted, ...prev.slice(0, 9)]);

          channelRef.current?.send({
            type: 'broadcast',
            event: 'new_voice',
            payload: { message: inserted },
          });
        } catch (err: any) {
          console.error('Walkie-talkie send error:', err);
          alert('Could not send voice message: ' + err.message);
        } finally {
          setIsUploading(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setIsRadioOn(true); // Interacting unlocks audio playback

      channelRef.current?.send({
        type: 'broadcast',
        event: 'talking_start',
        payload: { userId, name: profile?.first_name || 'Family' },
      });
    } catch (err) {
      alert('Microphone permission is needed to use the Walkie-Talkie.');
    }
  };

  const stopTalking = () => {
    if (!isRecording || !mediaRecorderRef.current) return;
    setIsRecording(false);
    mediaRecorderRef.current.stop();
    mediaRecorderRef.current = null;
  };

  const formatShortTime = (iso: string) =>
    new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  return (
    <div className="fixed bottom-24 right-4 md:bottom-6 md:right-6 z-40 flex flex-col items-end gap-2.5">
      {/* EXPANDED WALKIE-TALKIE PANEL */}
      {isOpen && (
        <div className="w-80 max-w-[calc(100vw-2rem)] bg-[#141210]/95 backdrop-blur-2xl border border-[#C9A86A]/40 text-[#F6F3EC] rounded-[28px] shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  activeSpeaker || isRecording
                    ? 'bg-[#ff4d00] animate-ping'
                    : isRadioOn
                    ? 'bg-[#10B981]'
                    : 'bg-slate-500'
                }`}
              />
              <span className="text-xs font-black uppercase tracking-wider">
                Family Walkie-Talkie
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsRadioOn((v) => !v)}
                title={isRadioOn ? 'Auto-play On (Tap to mute)' : 'Auto-play Off (Tap to tune in)'}
                className={`p-1.5 rounded-full transition-colors ${
                  isRadioOn
                    ? 'bg-[#10B981]/20 text-[#10B981]'
                    : 'bg-white/10 text-white/50 hover:text-white'
                }`}
              >
                {isRadioOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-full bg-white/10 text-white/60 hover:text-white transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Live Status Banner */}
          <div className="px-4 py-2 bg-white/5 border-b border-white/5 text-[11px] font-semibold flex items-center justify-between">
            <span className="text-white/70 truncate">
              {isRecording
                ? '🔴 Transmitting live...'
                : isUploading
                ? 'Sending voice drop...'
                : activeSpeaker
                ? `🎙️ ${activeSpeaker.name} is talking...`
                : isRadioOn
                ? 'Live — incoming voice plays automatically'
                : 'Muted — tap speaker icon to auto-play'}
            </span>
          </div>

          {/* Recent Voice Drops */}
          <div className="max-h-48 overflow-y-auto p-3 space-y-2 custom-scrollbar">
            {messages.length === 0 ? (
              <p className="text-center text-xs text-white/40 py-5">
                Channel is quiet. Hold the button below to say hey!
              </p>
            ) : (
              messages.map((msg) => {
                const sender = getMember(msg.user_id);
                const isMe = msg.user_id === userId;
                const isPlaying = playingId === msg.id;

                return (
                  <div
                    key={msg.id}
                    className={`flex items-center justify-between gap-2.5 p-2.5 rounded-2xl border transition-all ${
                      isPlaying
                        ? 'bg-[#ff4d00]/15 border-[#ff4d00]/50'
                        : 'bg-white/5 border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-white/10 overflow-hidden shrink-0 flex items-center justify-center text-xs font-bold">
                        {sender?.avatar_url ? (
                          <img src={sender.avatar_url} className="w-full h-full object-cover" />
                        ) : (
                          sender?.first_name?.[0] || 'M'
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">
                          {isMe ? 'You' : sender?.first_name || 'Family'}
                        </p>
                        <p className="text-[10px] text-white/45">
                          {msg.duration_sec}s • {formatShortTime(msg.created_at)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => playAudio(msg.id, msg.audio_url)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isPlaying
                          ? 'bg-[#ff4d00] text-white'
                          : 'bg-white/10 hover:bg-white/20 text-white'
                      }`}
                    >
                      {isPlaying ? <Square size={12} /> : <Play size={13} className="ml-0.5" />}
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* PUSH-TO-TALK BUTTON */}
          <div className="p-3.5 border-t border-white/10 bg-black/30">
            <button
              type="button"
              onMouseDown={startTalking}
              onMouseUp={stopTalking}
              onMouseLeave={stopTalking}
              onTouchStart={(e) => {
                e.preventDefault();
                startTalking();
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                stopTalking();
              }}
              disabled={isUploading}
              className={`w-full py-3.5 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 select-none touch-none transition-all ${
                isRecording
                  ? 'bg-[#ff4d00] text-white scale-[0.98] shadow-[0_0_24px_rgba(255,77,0,0.65)]'
                  : 'bg-[#C9A86A] hover:bg-[#d8ba7e] text-[#141210] shadow-lg'
              } disabled:opacity-50`}
            >
              {isUploading ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Sending...
                </>
              ) : isRecording ? (
                <>
                  <Mic size={16} className="animate-pulse" /> Release to Send
                </>
              ) : (
                <>
                  <Mic size={16} /> Hold to Talk
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* COLLAPSED FLOATING PILL */}
      <button
        type="button"
        onClick={() => {
          setIsOpen((v) => !v);
          setUnreadCount(0);
          if (!isRadioOn) setIsRadioOn(true);
        }}
        className={`relative flex items-center gap-2 px-4 py-3 rounded-full font-black text-xs uppercase tracking-wider shadow-xl border backdrop-blur-xl transition-all active:scale-95 ${
          activeSpeaker || isRecording
            ? 'bg-[#ff4d00] text-white border-orange-300 shadow-[0_0_20px_rgba(255,77,0,0.6)] animate-pulse'
            : 'bg-[#1C1C2E]/95 hover:bg-[#272740] text-white border-white/15'
        }`}
      >
        <Radio size={16} className={activeSpeaker ? 'text-white' : 'text-[#42D4D4]'} />
        <span>
          {activeSpeaker ? `${activeSpeaker.name}...` : isOpen ? 'Hide' : 'Talk'}
        </span>

        {unreadCount > 0 && !isOpen && (
          <span className="absolute -top-1.5 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#ff4d00] text-white text-[10px] font-black flex items-center justify-center ring-2 ring-white">
            {unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}
