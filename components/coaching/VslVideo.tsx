'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Play } from 'lucide-react';

import { COACHING_CONFIG } from '@/lib/coaching-config';
import { VSL } from '@/lib/coaching-content';

type Kind =
  | { type: 'youtube'; id: string }
  | { type: 'vimeo'; id: string; hash: string }
  | { type: 'file'; src: string }
  | { type: 'none' };

function parse(url: string): Kind {
  if (!url) return { type: 'none' };
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return { type: 'youtube', id: yt[1] };
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([\da-f]+))?/);
  if (vm) {
    const h = url.match(/[?&]h=([\da-f]+)/);
    return { type: 'vimeo', id: vm[1], hash: vm[2] || h?.[1] || '' };
  }
  return { type: 'file', src: url };
}

/**
 * Sonali's video. 16:9, captions on by default, sound on (it only plays after
 * a tap, so the browser allows sound).
 *
 * Until she taps, only a still of Sonali with "Watch first" is shown: no video
 * player loads, which keeps the page fast on 4G. The tap loads the player and
 * starts it straight away.
 *
 * Reports watch progress (seconds and percent) for the VideoProgress events,
 * the sheet's video_watch_pct and the optional delayed apply button. Works for
 * a direct file, Vimeo and YouTube.
 */
export default function VslVideo({ onProgress }: { onProgress: (seconds: number, pct: number) => void }) {
  const kind = parse(COACHING_CONFIG.videoUrl);
  const [playing, setPlaying] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cb = useRef(onProgress);
  cb.current = onProgress;

  // Vimeo and YouTube report progress over postMessage.
  useEffect(() => {
    if (!playing || (kind.type !== 'vimeo' && kind.type !== 'youtube')) return;
    let duration = 0;
    const onMessage = (e: MessageEvent) => {
      if (!/vimeo\.com|youtube\.com|youtube-nocookie\.com/.test(e.origin)) return;
      let data: Record<string, unknown>;
      try {
        data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      if (kind.type === 'vimeo') {
        if (data.event === 'ready') {
          iframeRef.current?.contentWindow?.postMessage(
            JSON.stringify({ method: 'addEventListener', value: 'timeupdate' }),
            '*'
          );
        }
        if (data.event === 'timeupdate') {
          const d = data.data as { seconds?: number; percent?: number };
          cb.current(d.seconds || 0, (d.percent || 0) * 100);
        }
      } else if (data.event === 'infoDelivery') {
        const info = (data.info || {}) as { currentTime?: number; duration?: number };
        if (info.duration) duration = info.duration;
        if (typeof info.currentTime === 'number' && duration > 0) {
          cb.current(info.currentTime, (info.currentTime / duration) * 100);
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [playing, kind.type]);

  // A direct .m3u8 link plays through hls.js where the browser cannot.
  useEffect(() => {
    if (!playing || kind.type !== 'file') return;
    const video = videoRef.current;
    if (!video) return;
    let hls: { destroy: () => void } | null = null;
    const src = kind.src;
    (async () => {
      if (/\.m3u8(\?|$)/i.test(src)) {
        const { default: Hls } = await import('hls.js');
        if (Hls.isSupported()) {
          const h = new Hls();
          h.loadSource(src);
          h.attachMedia(video);
          hls = h;
        } else {
          video.src = src;
        }
      } else {
        video.src = src;
      }
      void video.play().catch(() => {});
    })();
    return () => hls?.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  const onIframeLoad = () => {
    // YouTube starts sending progress once told someone is listening.
    if (kind.type === 'youtube') {
      iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1 }), '*');
    }
  };

  let player: React.ReactNode = null;
  if (playing) {
    if (kind.type === 'youtube') {
      const origin = typeof window !== 'undefined' ? encodeURIComponent(window.location.origin) : '';
      player = (
        <iframe
          ref={iframeRef}
          onLoad={onIframeLoad}
          src={`https://www.youtube-nocookie.com/embed/${kind.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1&cc_load_policy=1&cc_lang_pref=en&enablejsapi=1&origin=${origin}`}
          title="Sonali Badani's video"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      );
    } else if (kind.type === 'vimeo') {
      player = (
        <iframe
          ref={iframeRef}
          src={`https://player.vimeo.com/video/${kind.id}?${kind.hash ? `h=${kind.hash}&` : ''}autoplay=1&playsinline=1&texttrack=en&title=0&byline=0&portrait=0&dnt=1&api=1`}
          title="Sonali Badani's video"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      );
    } else if (kind.type === 'file') {
      player = (
        <video
          ref={videoRef}
          controls
          playsInline
          autoPlay
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (v.duration > 0) cb.current(v.currentTime, (v.currentTime / v.duration) * 100);
          }}
          className="absolute inset-0 h-full w-full bg-black object-contain"
        >
          {COACHING_CONFIG.captionsUrl && (
            <track kind="captions" src={COACHING_CONFIG.captionsUrl} srcLang="en" label="English" default />
          )}
        </video>
      );
    }
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-[#1E3A5F] shadow-[0_24px_60px_-28px_rgba(30,58,95,0.8)] sm:rounded-3xl">
      {player ?? (
        <button
          type="button"
          onClick={() => kind.type !== 'none' && setPlaying(true)}
          disabled={kind.type === 'none'}
          aria-label={kind.type === 'none' ? VSL.videoSoon : 'Play Sonali’s video'}
          className="group absolute inset-0 block h-full w-full text-left"
        >
          <Image
            src="/Hero-Image/sonali-main-hero-image.JPG"
            alt="Sonali Badani"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 720px"
            className="object-cover object-[50%_22%]"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-[#1E3A5F]/85 via-[#1E3A5F]/25 to-transparent" />
          {kind.type === 'none' ? (
            // No video link set yet: a quiet note, and nothing to tap.
            <span className="absolute bottom-3 left-4 text-[13px] font-semibold text-white/85 sm:bottom-5 sm:left-6 sm:text-[15px]">
              {VSL.videoSoon}
            </span>
          ) : (
            <>
              <span className="absolute inset-0 grid place-items-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-[#F59075] text-[#1E3A5F] shadow-[0_10px_30px_-8px_rgba(245,144,117,0.9)] transition-transform duration-200 group-hover:scale-105 sm:h-20 sm:w-20">
                  <Play className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8" strokeWidth={0} />
                </span>
              </span>
              <span className="vsl-serif absolute bottom-3 left-4 text-[22px] font-semibold italic text-white sm:bottom-5 sm:left-6 sm:text-[30px]">
                {VSL.watchFirst}
              </span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
