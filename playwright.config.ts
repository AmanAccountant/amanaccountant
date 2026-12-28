import { defineConfig } from '@playwright/test';

// The tests run against a real production build on the standalone Node server.
// A stand-in for the email provider records what would have been sent.
export const SITE = 'http://localhost:3181';
export const MAIL = 'http://localhost:3182';
export const UNCONFIGURED = 'http://localhost:3183';
// A second configured copy for the questionnaire tests, so the two sets of tests do not share
// one allowance of sends (the form allows five in ten minutes from one address).
export const START_SITE = 'http://localhost:3184';
export const TEST_INBOX = 'private-inbox@example.test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  timeout: 30_000,
  reporter: [['list']],
  use: {
    baseURL: SITE,
    // System Chrome, so no browser download is needed. Remove `channel` to use Playwright's own.
    channel: 'chrome',
    viewport: { width: 1440, height: 900 },
  },
  webServer: [
    { command: 'PORT=3182 node tests/mock-mail.mjs', url: `${MAIL}/__sent`, reuseExistingServer: false },
    {
      command: `npm run build:local && HOST=localhost PORT=3181 ENQUIRY_TO=${TEST_INBOX} ENQUIRY_FROM=enquiries@example.test RESEND_API_KEY=test-key RESEND_API_URL=${MAIL} node ./dist/server/entry.mjs`,
      url: SITE,
      timeout: 180_000,
      reuseExistingServer: false,
    },
    {
      command: `HOST=localhost PORT=3184 ENQUIRY_TO=${TEST_INBOX} ENQUIRY_FROM=enquiries@example.test RESEND_API_KEY=test-key RESEND_API_URL=${MAIL} node ./dist/server/entry.mjs`,
      url: START_SITE,
      reuseExistingServer: false,
    },
    // The same build with no email settings, to test that it fails honestly.
    { command: 'HOST=localhost PORT=3183 node ./dist/server/entry.mjs', url: UNCONFIGURED, reuseExistingServer: false },
  ],
});
