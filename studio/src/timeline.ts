import {FPS} from './theme';
import {Word} from './lib/motion';

export type Timings = {
  provider: string;
  audio?: string; // single narration file (e.g. uploaded from openai.fm), word times absolute
  beats: {audio?: string; clip?: string; start?: number; duration: number; words: Word[]}[];
};

/** One scene on the timeline. Word times are seconds from the slot's first frame. */
export type Slot = {from: number; dur: number; audio?: string; audioAt: number; words: Word[]};

export const LEAD = 10; // frames of picture before the first word
const GAP = 12; // breathing room after each beat (per-beat audio mode)
const TAIL = 45;

const shiftWords = (w: Word[], by: number) => w.map((x) => ({...x, start: x.start + by, end: x.end + by}));

export const buildTimeline = (t: Timings): {slots: Slot[]; total: number} => {
  const slots: Slot[] = [];
  if (t.audio) {
    // single file: beat i starts at its first word; the narration plays once at frame LEAD
    const starts = t.beats.map((b, i) => (i === 0 ? 0 : LEAD + Math.round((b.start ?? 0) * FPS) - 4));
    t.beats.forEach((b, i) => {
      const from = starts[i];
      const end = i + 1 < t.beats.length ? starts[i + 1] : LEAD + Math.round(((b.start ?? 0) + b.duration) * FPS) + TAIL;
      const slotStartSec = (from - LEAD) / FPS; // narration time at slot start
      slots.push({from, dur: end - from, audioAt: 0, words: shiftWords(b.words, (b.start ?? 0) - slotStartSec)});
    });
  } else {
    let cur = 0;
    t.beats.forEach((b, i) => {
      const audioAt = i === 0 ? LEAD : 0;
      const dur = audioAt + Math.ceil(b.duration * FPS) + (b.clip ? 2 : GAP) + (i === t.beats.length - 1 ? TAIL : 0);
      slots.push({from: cur, dur, audio: b.audio, audioAt, words: shiftWords(b.words, audioAt / FPS)});
      cur += dur;
    });
  }
  const last = slots[slots.length - 1];
  return {slots, total: last.from + last.dur};
};
