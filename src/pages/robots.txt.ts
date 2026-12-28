import type { APIRoute } from 'astro';
import { siteUrl } from '../lib/build-env';

export const GET: APIRoute = () =>
  new Response(`User-agent: *\nAllow: /\nDisallow: /enquiry\nDisallow: /enquiry-sent\n\nSitemap: ${siteUrl}/sitemap-index.xml\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
