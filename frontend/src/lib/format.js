// Albanian formatting with the built-in Intl API (no date library needed):
// "21 nëntor 2026", "10:30", "2 orë më parë".

const dateFmt = new Intl.DateTimeFormat('sq', { day: 'numeric', month: 'long', year: 'numeric' });
const timeFmt = new Intl.DateTimeFormat('sq', { hour: '2-digit', minute: '2-digit', hour12: false });
const relativeFmt = new Intl.RelativeTimeFormat('sq', { numeric: 'auto' });

export const formatDate = (iso) => dateFmt.format(new Date(iso));
export const formatTime = (iso) => timeFmt.format(new Date(iso));
export const formatDuration = (sec) => `${Math.max(1, Math.round(sec / 60))} min`;

const UNITS = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
];

export function formatRelative(iso) {
  const diffSec = (new Date(iso).getTime() - Date.now()) / 1000;
  for (const [unit, size] of UNITS) {
    if (Math.abs(diffSec) >= size) return relativeFmt.format(Math.round(diffSec / size), unit);
  }
  return 'tani';
}

// "1 shënim", "3 shënime"
export const formatNoteCount = (n) => `${n} ${n === 1 ? 'shënim' : 'shënime'}`;
