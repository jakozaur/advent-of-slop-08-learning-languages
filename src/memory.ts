// What the page remembers about each card, and when it wants to show it again.

export type Rating = 'again' | 'first' | 'know';

export interface Memory {
  /** Position on the ladder of intervals below. */
  step: number;
  /** When the card should come back, in milliseconds since the epoch. */
  due: number;
  seen: number;
  lapses: number;
}

const minute = 60_000;
const day = 24 * 60 * minute;

/** How long a card rests after "Knew it", by how many times in a row it was known. */
export const ladder = [day, 3 * day, 7 * day, 16 * day, 35 * day, 90 * day];
const againDelay = minute;
const firstDelay = 10 * minute;

/** How long the card would rest if rated so now. */
export const delayFor = (memory: Memory | undefined, rating: Rating): number => {
  if (rating === 'again') return againDelay;
  if (rating === 'first') return firstDelay;
  const step = Math.min(memory?.step ?? 0, ladder.length - 1);
  return ladder[step] as number;
};

export const rate = (memory: Memory | undefined, rating: Rating, now: number): Memory => {
  const before = memory ?? { step: 0, due: now, seen: 0, lapses: 0 };
  const seen = before.seen + 1;
  const due = now + delayFor(memory, rating);
  if (rating === 'again') return { step: 0, due, seen, lapses: before.lapses + (memory === undefined ? 0 : 1) };
  if (rating === 'first') return { step: 0, due, seen, lapses: before.lapses };
  return { step: Math.min(before.step + 1, ladder.length), due, seen, lapses: before.lapses };
};

export const humanDelay = (ms: number): string => {
  if (ms < 90_000) return '1 min';
  if (ms < 60 * minute) return `${Math.round(ms / minute)} min`;
  if (ms < day) return `${Math.round(ms / (60 * minute))} h`;
  const days = Math.round(ms / day);
  return days === 1 ? '1 day' : `${days} days`;
};

// Storage. One key; a broken or foreign value is reported, not silently replaced.
const key = 'elvish-flashcards-v1';

export interface Saved {
  memory: Record<string, Memory>;
  lang: 'all' | 'Q' | 'S';
  /** Lessons switched off by the learner. */
  off: number[];
}

const empty = (): Saved => ({ memory: {}, lang: 'all', off: [] });

export const load = (): Saved => {
  const raw = localStorage.getItem(key);
  if (raw === null) return empty();
  const parsed = JSON.parse(raw) as Partial<Saved>;
  if (typeof parsed !== 'object' || parsed === null || typeof parsed.memory !== 'object') {
    throw new Error(`Saved progress under "${key}" is not readable: ${raw.slice(0, 80)}`);
  }
  return { ...empty(), ...parsed } as Saved;
};

export const save = (saved: Saved): void => localStorage.setItem(key, JSON.stringify(saved));
