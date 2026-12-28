export const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Removes anything that could start a new header line. */
export const headerSafe = (s: string): string => s.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();
