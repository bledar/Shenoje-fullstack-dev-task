// Albanian formatting: "21 nëntor 2026", "10:30", "2 orë më parë".
//
// Written out by hand instead of Intl: Chrome ships trimmed locale data
// without Albanian, so Intl.DateTimeFormat('sq') silently falls back to
// English there ("21 November 2026") while Node and Firefox show Albanian.

const MONTHS = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];
const pad = (n) => String(n).padStart(2, '0');

// In the user's own time zone, like the rest of the UI.
export function formatDate(iso) {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatTime(iso) {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const formatDuration = (sec) => `${Math.max(1, Math.round(sec / 60))} min`;

// [seconds in one unit, singular, plural]
const UNITS = [
  [365 * 24 * 3600, 'vit', 'vjet'],
  [30 * 24 * 3600, 'muaj', 'muaj'],
  [24 * 3600, 'ditë', 'ditë'],
  [3600, 'orë', 'orë'],
  [60, 'minutë', 'minuta'],
];

// How long ago: "tani", "5 minuta më parë", "dje", "2 muaj më parë".
// Only used for past times (when a note was last changed); a time slightly in
// the future (clocks out of step) counts as "tani".
export function formatRelative(iso, now = Date.now()) {
  const seconds = (now - new Date(iso).getTime()) / 1000;
  for (const [size, one, many] of UNITS) {
    if (seconds >= size) {
      const n = Math.floor(seconds / size);
      if (one === 'ditë' && n === 1) return 'dje';
      return `${n} ${n === 1 ? one : many} më parë`;
    }
  }
  return 'tani';
}

// "1 shënim", "3 shënime"
export const formatNoteCount = (n) => `${n} ${n === 1 ? 'shënim' : 'shënime'}`;
