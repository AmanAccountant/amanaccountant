// The one place the hosting adapter is chosen. Cloudflare Workers is the default.
// ADAPTER=node builds a standalone Node server, used for local runs and tests.
import cloudflare from '@astrojs/cloudflare';
import node from '@astrojs/node';

export const adapter =
  process.env.ADAPTER === 'node'
    ? node({ mode: 'standalone' })
    : cloudflare({
        // Pages are built in Node, because the build reads SITE_ENV and similar settings.
        prerenderEnvironment: 'node',
        // The site has no images that need transforming, so it needs no image service.
        imageService: 'passthrough',
      });
