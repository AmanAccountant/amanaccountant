// A calendar file for 31 January, with a reminder one month before.
import { deadline, site } from '../content/site';

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

// Lines longer than 75 octets are folded, as RFC 5545 asks.
const fold = (line: string) => line.replace(/(.{73})(?=.)/g, '$1\r\n ');

export function deadlineIcs(dueYear: number, siteUrl: string): string {
  const host = new URL(siteUrl).host;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${site.name}//Self Assessment deadline//EN`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:self-assessment-${dueYear}@${host}`,
    `DTSTAMP:${dueYear - 1}0406T000000Z`,
    `DTSTART;VALUE=DATE:${dueYear}0131`,
    `DTEND;VALUE=DATE:${dueYear}0201`,
    `SUMMARY:${esc(deadline.calendarTitle)}`,
    `DESCRIPTION:${esc(deadline.calendarNote)}`,
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc(deadline.calendarTitle)}`,
    // 31 days before 31 January is 31 December.
    'TRIGGER:-P31D',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(fold)
    .join('\r\n');
}

export { icsPath } from './deadline';
