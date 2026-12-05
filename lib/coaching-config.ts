/**
 * Personal coaching funnel (/vsl) configuration. Every value is env driven, so
 * a number, a link or the video can change with no code change.
 *
 * All NEXT_PUBLIC_, so they are built into the site: a change needs a redeploy.
 */

function env(value: string | undefined, fallback: string): string {
  const v = (value ?? '').trim();
  return v.length > 0 ? v : fallback;
}

function num(value: string | undefined, fallback: number): number {
  const n = Number.parseInt(env(value, String(fallback)), 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export const COACHING_CONFIG = {
  /** The number Sonali's team answers ("The Soul Space"), digits with country code. */
  whatsappNumber: env(process.env.NEXT_PUBLIC_COACHING_WHATSAPP_NUMBER, '918591811515').replace(/\D/g, ''),
  /** Route B: the masterclass registration page a not-qualified applicant lands on. */
  masterclassUrl: env(process.env.NEXT_PUBLIC_COACHING_MASTERCLASS_URL, 'https://www.sonalibadani.com/masterclass'),
  /**
   * Sonali's video. Defaults to the copy hosted with the site, in /public.
   * Any Vimeo, YouTube or direct .mp4 / .m3u8 link replaces it.
   */
  videoUrl: env(process.env.NEXT_PUBLIC_VSL_VIDEO_URL, '/videos/vsl.mp4'),
  /** Optional .vtt captions file, for a direct video file. */
  captionsUrl: env(process.env.NEXT_PUBLIC_VSL_CAPTIONS_URL, ''),
  /** Seconds of video before the apply buttons appear. 0 shows them at once. */
  ctaDelaySeconds: num(process.env.NEXT_PUBLIC_VSL_CTA_DELAY_SECONDS, 0),
} as const;

/** "+91 85918 11515", for showing the number to her. */
export function displayWhatsapp(): string {
  const n = COACHING_CONFIG.whatsappNumber;
  if (n.startsWith('91') && n.length === 12) return `+91 ${n.slice(2, 7)} ${n.slice(7)}`;
  return `+${n}`;
}
