'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Maximize2, Play, X } from 'lucide-react';

import { COACHING_CONFIG } from '@/lib/coaching-config';
import { VSL } from '@/lib/coaching-content';

type Kind =
  | { type: 'youtube'; id: string }
  | { type: 'vimeo'; id: string; hash: string }
  | { type: 'file'; src: string };

function parse(url: string): Kind {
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
 * Sonali's video, 16:9. Until she taps, only the IMG-1 thumbnail is shown and
 * no player loads, which keeps the page fast on 4G. The tap starts it with
 * sound. Captions are on by default where the source has them.
 *
 * Reports watch progress (seconds, percent) for the VideoProgress events and
 * vsl_max_watch_pct. Works for a direct file (the default, hosted with the
 * site), Vimeo and YouTube.
 */
export default function VslVideo({ onProgress }: { onProgress: (seconds: number, pct: number) => void }) {
  const kind = parse(COACHING_CONFIG.videoUrl);
  const [playing, setPlaying] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const cb = useRef(onProgress);
  cb.current = onProgress;

  // Mini player: once she has started the video and scrolls it out of view,
  // it docks to the bottom right corner (above the sticky apply bar) and keeps
  // playing. Scrolling back up returns it to its place. Closing it pauses the
  // video; it can dock again after she scrolls back and carries on watching.
  const [pastVideo, setPastVideo] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  // Only the direct file reports pause; Vimeo and YouTube count as playing.
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const el = slotRef.current;
    if (!el || !playing) return;
    const io = new IntersectionObserver(
      ([e]) => {
        // Dock only when it has gone off the top, not when it is still below.
        const gone = e.intersectionRatio < 0.4 && e.boundingClientRect.top < 0;
        setPastVideo(gone);
        if (e.intersectionRatio >= 0.4) setDismissed(false);
      },
      { threshold: [0, 0.4, 1] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [playing]);

  // Vimeo and YouTube report progress over postMessage.
  useEffect(() => {
    if (!playing || kind.type === 'file') return;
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

  // A direct file plays in a plain <video>; an .m3u8 through hls.js where needed.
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

  let player: React.ReactNode = null;
  if (playing) {
    if (kind.type === 'youtube') {
      const origin = encodeURIComponent(window.location.origin);
      player = (
        <iframe
          ref={iframeRef}
          onLoad={() =>
            iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1 }), '*')
          }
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
    } else {
      player = (
        <video
          ref={videoRef}
          controls
          playsInline
          autoPlay
          preload="auto"
          poster="/vsl-images/img-1-thumbnail.webp"
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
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

  // Docks only if the video is actually playing as it leaves the screen; once
  // docked it stays docked while paused, so she can resume from the corner.
  const [docked, setDocked] = useState(false);
  useEffect(() => {
    if (!pastVideo) setDocked(false);
    else if (!paused) setDocked(true);
  }, [pastVideo, paused]);

  const floating = playing && docked && !dismissed;

  const closeMini = () => {
    videoRef.current?.pause();
    // Vimeo and YouTube: pause over postMessage.
    const w = iframeRef.current?.contentWindow;
    if (w && kind.type === 'vimeo') w.postMessage(JSON.stringify({ method: 'pause' }), '*');
    if (w && kind.type === 'youtube')
      w.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), '*');
    setDismissed(true);
  };

  const backToVideo = () => {
    const el = slotRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    // The slot keeps the video's space in the page, so nothing jumps when the
    // player docks. The player element itself never moves in the DOM (only its
    // position changes), so playback carries on without a reload.
    <div ref={slotRef} className="relative aspect-video w-full">
      <div
        className={
          floating
            ? 'vsl-mini fixed right-3 z-50 aspect-video w-[min(62vw,260px)] overflow-hidden rounded-[14px] bg-[#203F5C] shadow-[0_18px_50px_-12px_rgba(21,41,60,0.6)] ring-1 ring-white/60 lg:right-6 lg:w-[380px]'
            : 'absolute inset-0 overflow-hidden rounded-[20px] bg-[#203F5C] shadow-[0_24px_60px_-28px_rgba(32,63,92,0.7)]'
        }
        style={floating ? { bottom: 'calc(var(--sticky-h, 0px) + 12px)' } : undefined}
      >
        {floating && (
          <div className="absolute inset-x-0 top-0 z-10 flex justify-between bg-gradient-to-b from-[#15293C]/80 to-transparent p-1.5">
            <button
              type="button"
              onClick={backToVideo}
              aria-label="Back to the video"
              className="grid h-8 w-8 place-items-center rounded-full bg-[#15293C]/70 text-white backdrop-blur-sm transition-colors hover:bg-[#15293C]"
            >
              <Maximize2 className="h-4 w-4" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={closeMini}
              aria-label="Close the mini player"
              className="grid h-8 w-8 place-items-center rounded-full bg-[#15293C]/70 text-white backdrop-blur-sm transition-colors hover:bg-[#15293C]"
            >
              <X className="h-4 w-4" strokeWidth={2.25} />
            </button>
          </div>
        )}
      {player ?? (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label="Play Sonali's video"
          className="group absolute inset-0 block h-full w-full text-left"
        >
          <Image
            src="/vsl-images/img-1-thumbnail.webp"
            alt="Sonali Badani, Marriage Architect & Relationship Transformational Coach"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 720px"
            className="object-cover"
          />
          {/* Navy overlay at 35% */}
          <span className="absolute inset-0 bg-[#203F5C]/35" />
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-[#D9806A] text-[#203F5C] shadow-[0_10px_30px_-8px_rgba(217,128,106,0.9)] transition-transform duration-200 group-hover:scale-105 sm:h-20 sm:w-20">
              <Play className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8" strokeWidth={0} />
            </span>
          </span>
          <span className="vsl-serif absolute inset-x-4 bottom-3 text-[19px] font-semibold leading-tight text-white drop-shadow sm:inset-x-6 sm:bottom-5 sm:text-[26px]">
            {VSL.hero.thumbnailText}
          </span>
        </button>
      )}
      </div>
    </div>
  );
}
