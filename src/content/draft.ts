// Copy that goes beyond the facts in Aman's content brief is wrapped in draft().
// It still appears on the site, but a production build fails while any draft remains.
// To approve a line, remove the draft() wrapper around it.
const drafts = new Set<string>();

export function draft(text: string): string {
  drafts.add(text);
  return text;
}

export function isDraft(text: string): boolean {
  return drafts.has(text);
}

export function listDrafts(): string[] {
  return [...drafts];
}

// Marks a gap that only Aman can fill. A production build fails while any gap remains.
export const GAP_OPEN = '[[To confirm: ';
export function gap(what: string): string {
  return `${GAP_OPEN}${what}]]`;
}
