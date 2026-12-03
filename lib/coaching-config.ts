/**
 * Personal coaching funnel (/vsl) configuration. Every value is env driven, so
 * the team can change a number, a link or a date with no code change.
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
  /** The number Sonali's team answers, digits only with country code. */
  whatsappNumber: env(process.env.NEXT_PUBLIC_COACHING_WHATSAPP_NUMBER, '918591811515').replace(/\D/g, ''),
  /** Where a not-a-fit applicant is sent: the next live webinar's registration page. */
  masterclassUrl: env(process.env.NEXT_PUBLIC_COACHING_MASTERCLASS_URL, 'https://sonalibadani.com/masterclass'),
  masterclassTitle: env(process.env.NEXT_PUBLIC_COACHING_MASTERCLASS_TITLE, 'Love Legacy Masterclass'),
  /** e.g. "Saturday, 20 December, 11:30 am". Empty hides the date line. */
  masterclassDateText: env(process.env.NEXT_PUBLIC_COACHING_MASTERCLASS_DATE_TEXT, ''),
  /** Purchase link for the Rewired Love Method. Empty hides that block. */
  rlmUrl: env(process.env.NEXT_PUBLIC_COACHING_RLM_URL, ''),
  /** The lowest typed amount that still qualifies, in rupees. */
  minCustomAmount: num(process.env.NEXT_PUBLIC_COACHING_MIN_CUSTOM_AMOUNT, 10000),
  /** Sonali's video: Vimeo, YouTube (unlisted), or a direct .mp4 / .m3u8 link. */
  videoUrl: env(process.env.NEXT_PUBLIC_VSL_VIDEO_URL, ''),
  /** Optional .vtt captions file, for a direct video link. */
  captionsUrl: env(process.env.NEXT_PUBLIC_VSL_CAPTIONS_URL, ''),
  /** Seconds of video before the apply button under the video appears. 0 shows it at once. */
  ctaDelaySeconds: num(process.env.NEXT_PUBLIC_VSL_CTA_DELAY_SECONDS, 0),
} as const;

/** The highest amount the custom field accepts: ₹10,00,000. */
export const MAX_CUSTOM_AMOUNT = 1_000_000;
