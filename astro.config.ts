import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { adapter } from './adapter';
import generatedCss from './integrations/generated-css';
import { enquiriesOpen } from './src/content/features';
import launchChecks, { isProduction } from './integrations/launch-checks';

const building = process.argv.includes('build');
const site =
  process.env.PUBLIC_SITE_URL ||
  (building && isProduction() ? 'https://amanaccountant.co.uk' : 'http://localhost:3170');

export default defineConfig({
  site,
  output: 'static',
  outDir: process.env.OUT_DIR || './dist',
  adapter,
  // No sessions. Without this the Cloudflare adapter would create a key-value store for them.
  session: false,
  compressHTML: true,
  server: { port: 3170 },
  build: { inlineStylesheets: 'never' },
  security: {
    checkOrigin: true,
    // Needed only when self-hosting on Node: the host the site answers to.
    allowedDomains: [{ hostname: new URL(site).hostname }],
    // Strict policy with no third-party origins. Astro adds hashes for anything it inlines.
    // frame-ancestors cannot be set from a meta tag, so it is sent as a header
    // (public/_headers and src/middleware.ts).
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "form-action 'self'",
        "base-uri 'self'",
        "object-src 'none'",
      ],
    },
  },
  env: {
    schema: {
      ENQUIRY_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      ENQUIRY_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      RESEND_API_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
      PUBLIC_SITE_URL: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_SHOW_SAMPLES: envField.string({ context: 'client', access: 'public', optional: true }),
    },
  },
  integrations: [
    generatedCss(),
    sitemap({ filter: (page) => !/\/(enquiry-sent|enquiry|404)\/?$/.test(page) && (enquiriesOpen || !/\/start\/?$/.test(page)) }),
    launchChecks(),
  ],
});
