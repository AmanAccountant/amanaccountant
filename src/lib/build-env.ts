// Build-time switches. Read once, used by pages and components.
import { isDraft } from '../content/draft';

// Kept in step with integrations/launch-checks.ts: a build is production unless it says otherwise.
export const production =
  process.env.SITE_ENV === 'production' ||
  (process.env.SITE_ENV === undefined && !import.meta.env.DEV && process.env.CLOUDFLARE_PREVIEW_BUILD !== 'true');

/** Sample testimonials: preview only, and only when asked for. */
export const showSamples = !production && import.meta.env.PUBLIC_SHOW_SAMPLES === 'true';

export const siteUrl = (import.meta.env.PUBLIC_SITE_URL || import.meta.env.SITE || 'http://localhost:3170').replace(/\/$/, '');

/** Marks draft copy in preview builds, so reviewers and the launch checks can find it. */
export const d = (text: string): { 'data-draft'?: '' } => (isDraft(text) ? { 'data-draft': '' } : {});
