// The Cloudflare Worker that serves the site. Read by `cf deploy` and `cf previews deploy`.
// The enquiry settings (ENQUIRY_TO, ENQUIRY_FROM, RESEND_API_KEY) are secrets. They are set on
// Cloudflare and never here. See README.md.
import { bindings, defineConfig } from 'cf/config';
import { enquiriesOpen } from './src/content/features.ts';

export default defineConfig(({ isPreview }) => ({
  worker: {
    name: 'aman-accountants',
    compatibilityDate: '2026-12-01',
    assets: {
      // Serves /start and /privacy without a trailing slash, as the site links to them.
      htmlHandling: 'drop-trailing-slash',
      // Leave notFoundHandling unset. "404-page" answers page navigations before the Worker sees
      // them, which would break sending the form without JavaScript. The Worker serves the 404.
    },
    // With the form switched on, production refuses to deploy until all three are set on Cloudflare.
    // A preview may go without: its form then shows the failure message.
    env: isPreview || !enquiriesOpen
      ? {}
      : { ENQUIRY_TO: bindings.secret(), ENQUIRY_FROM: bindings.secret(), RESEND_API_KEY: bindings.secret() },
    // Attached by the first production deploy. Previews never touch it.
    domains: ['amanaccountant.co.uk'],
    workersDev: true,
    previewUrls: true,
  },
}));
