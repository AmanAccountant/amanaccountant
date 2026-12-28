// Adds the security headers to pages the server renders. Static files get them from public/_headers.
import { defineMiddleware } from 'astro:middleware';
import { securityHeaders } from './lib/security-headers';

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  for (const [name, value] of Object.entries(securityHeaders)) response.headers.set(name, value);
  return response;
});
