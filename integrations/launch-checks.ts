// Checks the finished build. In production these are failures, anywhere else they are warnings.
//   - no sample testimonials            (brief 6.6)
//   - no copy still marked as a draft   (brief 6.0 and 14)
//   - no gaps left for Aman to fill     (brief 12)
// One check always fails the build, in every mode: the private enquiry address must not appear
// anywhere in the output.
import type { AstroIntegration } from 'astro';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listDrafts, GAP_OPEN } from '../src/content/index';

const TEXT = new Set(['.html', '.js', '.mjs', '.css', '.json', '.xml', '.txt', '.ics', '.webmanifest', '.svg', '.map']);

function* walk(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (TEXT.has(extname(name))) yield path;
  }
}

// A build counts as production unless it says otherwise, so `cf deploy` always gets the checks.
// `cf previews deploy` sets CLOUDFLARE_PREVIEW_BUILD.
export const isProduction = () =>
  process.env.SITE_ENV === 'production' ||
  (process.env.SITE_ENV === undefined && process.env.CLOUDFLARE_PREVIEW_BUILD !== 'true');

export default function launchChecks(): AstroIntegration {
  let root = '';
  return {
    name: 'launch-checks',
    hooks: {
      'astro:config:done': ({ config }) => {
        root = fileURLToPath(config.root);
      },
      'astro:build:done': ({ dir, logger }) => {
        const production = isProduction();
        const problems: string[] = [];
        const fatal: string[] = [];
        const clientDir = fileURLToPath(dir);
        const inbox = process.env.ENQUIRY_TO?.trim().toLowerCase();

        if (production && process.env.PUBLIC_SHOW_SAMPLES === 'true')
          problems.push('PUBLIC_SHOW_SAMPLES is "true". It must be off in production.');

        const drafts = listDrafts();
        if (drafts.length)
          problems.push(`${drafts.length} lines of copy are still marked draft(). See docs/to-confirm.md.`);

        const seen = { sample: new Set<string>(), gap: new Set<string>(), draft: new Set<string>() };
        for (const file of walk(clientDir)) {
          const body = readFileSync(file, 'utf8');
          const short = file.slice(clientDir.length);
          if (body.includes('Sample:') || body.includes('data-sample')) seen.sample.add(short);
          if (body.includes(GAP_OPEN)) seen.gap.add(short);
          if (body.includes('data-draft')) seen.draft.add(short);
        }
        if (seen.sample.size) problems.push(`Sample testimonials are in the output: ${[...seen.sample].join(', ')}`);
        if (seen.gap.size) problems.push(`Gaps for Aman to fill remain in: ${[...seen.gap].join(', ')}`);
        if (seen.draft.size) problems.push(`Draft markers remain in: ${[...seen.draft].join(', ')}`);

        if (inbox) {
          for (const out of [join(root, 'dist'), join(root, '.cloudflare', 'output')]) {
            if (!existsSync(out)) continue;
            for (const file of walk(out)) {
              if (readFileSync(file, 'utf8').toLowerCase().includes(inbox))
                fatal.push(`The private enquiry address appears in ${file.slice(root.length)}`);
            }
          }
        }

        if (fatal.length) throw new Error(`Build stopped.\n- ${fatal.join('\n- ')}`);
        if (!problems.length) return logger.info('Launch checks passed.');
        if (production)
          throw new Error(`This build is not ready for production.\n- ${problems.join('\n- ')}`);
        logger.warn(`Not ready for production yet:\n- ${problems.join('\n- ')}`);
      },
    },
  };
}
