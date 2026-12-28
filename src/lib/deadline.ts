// Days to the next 31 January and today's place in the tax year.
// Shared by the build (a sensible first value) and the browser (the exact one).
const DAY = 864e5;
const utcDay = (y: number, m: number, d: number) => Date.UTC(y, m, d) / DAY;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Today's date in the Europe/London time zone. */
export function londonToday(now: Date = new Date()): { y: number; m: number; d: number } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { y: get('year'), m: get('month') - 1, d: get('day') };
}

export interface DeadlineInfo {
  /** Whole days until the next 31 January. 0 on the day itself. */
  days: number;
  dueYear: number;
  /** The serif line under the figure. */
  label: string;
  /** Today's position through the tax year, 0 to 100. */
  position: number;
  /** Where 31 January falls in the current tax year, 0 to 100. */
  duePosition: number;
  /** "28 December", for the marker. */
  todayText: string;
}

export function deadlineFor(now: Date = new Date()): DeadlineInfo {
  const { y, m, d } = londonToday(now);
  const today = utcDay(y, m, d);
  const dueYear = today > utcDay(y, 0, 31) ? y + 1 : y;
  const days = utcDay(dueYear, 0, 31) - today;
  const startYear = today < utcDay(y, 3, 6) ? y - 1 : y;
  const start = utcDay(startYear, 3, 6);
  const span = utcDay(startYear + 1, 3, 5) - start;
  const pos = (day: number) => Math.max(0, Math.min(100, ((day - start) / span) * 100));
  return {
    days,
    dueYear,
    label:
      days === 0
        ? `Due today: 31 January ${dueYear}`
        : `${days === 1 ? 'day' : 'days'} until 31 January ${dueYear}`,
    position: pos(today),
    duePosition: pos(utcDay(startYear + 1, 0, 31)),
    todayText: `${d} ${MONTHS[m]}`,
  };
}

export const icsPath = (dueYear: number) => `/calendar/self-assessment-${dueYear}.ics`;
