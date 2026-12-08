import React, { useState, useEffect } from 'react';
import { ExternalLink, Play, Globe, Instagram } from 'lucide-react';

interface LinkPreviewCardProps {
  url: string;
}

interface PreviewData {
  title: string;
  description?: string;
  image?: string;
  logo?: string;
  publisher?: string;
}

// Helper: extract YouTube ID for instant zero-API thumbnails
function getYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

// Helper: extract Instagram Reel / Post shortcode
function getInstagramShortcode(url: string): { type: 'reel' | 'p'; code: string } | null {
  const match = url.match(/instagram\.com\/(reels?|p)\/([A-Za-z0-9_-]+)/i);
  if (!match) return null;
  return {
    type: match[1].toLowerCase().startsWith('reel') ? 'reel' : 'p',
    code: match[2],
  };
}

export default function LinkPreviewCard({ url }: LinkPreviewCardProps) {
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);

  const normalizedUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`;
  const ytId = getYouTubeId(normalizedUrl);
  const igInfo = getInstagramShortcode(normalizedUrl);
  const isInstagram = Boolean(igInfo) || /instagram\.com/i.test(normalizedUrl);

  let hostname = '';
  try {
    hostname = new URL(normalizedUrl).hostname.replace(/^www\./, '');
  } catch {
    hostname = normalizedUrl;
  }

  useEffect(() => {
    let cancelled = false;
    setImgError(false);

    // 1. Instant YouTube preview (no API call needed)
    if (ytId) {
      setPreview({
        title: 'Watch Video on YouTube',
        image: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
        publisher: 'YouTube',
      });
      setLoading(false);
      return;
    }

    // 2. Fetch thumbnail & metadata via Microlink for Instagram & all other links
    const fetchPreview = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://api.microlink.io/?url=${encodeURIComponent(normalizedUrl)}`
        );
        const json = await res.json();

        if (!cancelled && json?.status === 'success' && json?.data) {
          setPreview({
            title: json.data.title || (isInstagram ? 'Instagram Video' : hostname),
            description: json.data.description,
            image: json.data.image?.url || json.data.screenshot?.url,
            logo: json.data.logo?.url,
            publisher: json.data.publisher || hostname,
          });
        } else if (!cancelled) {
          setPreview({
            title: isInstagram ? 'Watch on Instagram' : hostname,
            publisher: isInstagram ? 'Instagram' : hostname,
          });
        }
      } catch {
        if (!cancelled) {
          setPreview({
            title: isInstagram ? 'Watch on Instagram' : hostname,
            publisher: isInstagram ? 'Instagram' : hostname,
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchPreview();
    return () => {
      cancelled = true;
    };
  }, [normalizedUrl, ytId, isInstagram, hostname]);

  if (loading) {
    return (
      <div className="mt-2.5 rounded-2xl border border-slate-200/80 bg-slate-100/70 p-3 animate-pulse flex items-center gap-3">
        <div className="w-16 h-16 rounded-xl bg-slate-200 shrink-0" />
        <div className="space-y-2 flex-1">
          <div className="h-3 bg-slate-200 rounded w-3/4" />
          <div className="h-2.5 bg-slate-200 rounded w-1/2" />
        </div>
      </div>
    );
  }

  const hasThumbnail = Boolean(preview?.image && !imgError);

  return (
    <a
      href={normalizedUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group mt-2.5 block rounded-2xl overflow-hidden border border-slate-200/80 bg-white shadow-sm hover:shadow-md transition-all"
    >
      {/* Thumbnail Preview */}
      {hasThumbnail ? (
        <div className="relative w-full aspect-video max-h-64 bg-[#141210] overflow-hidden">
          <img
            src={preview!.image}
            alt={preview!.title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />
          {(isInstagram || ytId) && (
            <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-black/65 backdrop-blur-sm border border-white/30 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Play size={20} fill="currentColor" className="ml-0.5" />
              </div>
            </div>
          )}
          <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-sm text-white text-[10px] font-bold flex items-center gap-1">
            {isInstagram ? <Instagram size={11} /> : <Globe size={11} />}
            {preview?.publisher || hostname}
          </span>
        </div>
      ) : igInfo ? (
        /* Fallback: Instagram visual banner if thumbnail is blocked */
        <div className="relative w-full py-7 px-4 bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white flex flex-col items-center justify-center gap-2 text-center">
          <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <Play size={22} fill="currentColor" className="ml-0.5" />
          </div>
          <span className="text-xs font-black uppercase tracking-wider">
            Tap to Watch Instagram {igInfo.type === 'reel' ? 'Reel' : 'Post'}
          </span>
        </div>
      ) : null}

      {/* Link Info Footer */}
      <div className="p-3.5 flex items-center justify-between gap-3 bg-white">
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2">
            {preview?.title || hostname}
          </p>
          {preview?.description && (
            <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
              {preview.description}
            </p>
          )}
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1 truncate">
            {hostname}
          </p>
        </div>

        <span className="shrink-0 w-9 h-9 rounded-full bg-slate-100 group-hover:bg-[#1C1C2E] group-hover:text-white text-slate-600 flex items-center justify-center transition-colors">
          <ExternalLink size={15} />
        </span>
      </div>
    </a>
  );
}
