// Calendar files for the next few 31 Januaries, built ahead of time so the button
// works without JavaScript. The browser points the button at the right year.
import type { APIRoute, GetStaticPaths } from 'astro';
import { deadlineFor } from '../../lib/deadline';
import { deadlineIcs } from '../../lib/ics';
import { siteUrl } from '../../lib/build-env';

export const getStaticPaths: GetStaticPaths = () => {
  const first = deadlineFor().dueYear;
  return Array.from({ length: 6 }, (_, i) => ({ params: { year: String(first + i) } }));
};

export const GET: APIRoute = ({ params }) =>
  new Response(deadlineIcs(Number(params.year), siteUrl), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
