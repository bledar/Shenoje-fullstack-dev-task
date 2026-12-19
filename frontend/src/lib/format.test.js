import { describe, expect, test } from 'vitest';
import { formatDate, formatDuration, formatNoteCount, formatRelative, formatTime } from './format.js';

// Dates are built in local time, as the UI shows them in the user's time zone.
const local = (...parts) => new Date(...parts).toISOString();

describe('format', () => {
  test('dates are in Albanian in every browser', () => {
    expect(formatDate(local(2026, 10, 27))).toBe('27 nëntor 2026');
    expect(formatDate(local(2027, 0, 3))).toBe('3 janar 2027');
    expect(formatDate(local(2026, 11, 31))).toBe('31 dhjetor 2026');
  });

  test('times are 24-hour with two digits', () => {
    expect(formatTime(local(2026, 9, 30, 20, 0))).toBe('20:00');
    expect(formatTime(local(2026, 9, 30, 9, 5))).toBe('09:05');
  });

  test('durations are in whole minutes, at least 1', () => {
    expect(formatDuration(2280)).toBe('38 min');
    expect(formatDuration(20)).toBe('1 min');
  });

  test('relative times use Albanian words and plurals', () => {
    const now = new Date(2026, 11, 19, 12, 0).getTime();
    const ago = (seconds) => formatRelative(new Date(now - seconds * 1000).toISOString(), now);

    expect(ago(30)).toBe('tani');
    expect(ago(-120)).toBe('tani'); // a little in the future
    expect(ago(60)).toBe('1 minutë më parë');
    expect(ago(5 * 60)).toBe('5 minuta më parë');
    expect(ago(3600)).toBe('1 orë më parë');
    expect(ago(3 * 3600)).toBe('3 orë më parë');
    expect(ago(30 * 3600)).toBe('dje');
    expect(ago(4 * 24 * 3600)).toBe('4 ditë më parë');
    expect(ago(60 * 24 * 3600)).toBe('2 muaj më parë');
    expect(ago(365 * 24 * 3600)).toBe('1 vit më parë');
    expect(ago(800 * 24 * 3600)).toBe('2 vjet më parë');
  });

  test('note counts', () => {
    expect(formatNoteCount(1)).toBe('1 shënim');
    expect(formatNoteCount(3)).toBe('3 shënime');
  });
});
