import {Easing, interpolate, spring} from 'remotion';
import {FPS} from '../theme';

export type Word = {word: string; start: number; end: number};

/** Frame (relative to the beat) where the first word matching `re` starts; fallback if missing. */
export const wordFrame = (words: Word[], re: RegExp, fallback = 0) => {
  const w = words.find((x) => re.test(x.word.toLowerCase()));
  return w ? Math.round(w.start * FPS) : fallback;
};

export const pop = (frame: number, at: number, fps = FPS, damping = 12) =>
  spring({frame: frame - at, fps, config: {damping, stiffness: 180, mass: 0.7}});

export const ease = (frame: number, from: number, to: number, a: number, b: number) =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

/** Count from a to b between frames start..start+dur, with ease-out. */
export const count = (frame: number, a: number, b: number, start: number, dur: number) =>
  interpolate(frame, [start, start + dur], [a, b], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

export const fmtK = (n: number) => {
  const s = Math.round(Math.abs(n)).toLocaleString('en-US');
  return (n < 0 ? '−' : '') + s;
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '').replace(/'s$/, '');

/** Frame where the first word starting with `cue` is spoken (after word index `after`). */
export const cueFrame = (words: Word[], cue: string | undefined, fallback = 0, after = 0) => {
  if (!cue) return fallback;
  const c = norm(cue);
  for (let i = after; i < words.length; i++) if (norm(words[i].word).startsWith(c)) return Math.round(words[i].start * FPS);
  return fallback;
};

/** Index in `words` where the token sequence of `phrase` begins (first 3 tokens), or -1. */
export const phraseIndex = (words: Word[], phrase: string) => {
  const p = phrase.split(/\s+/).map(norm).filter(Boolean).slice(0, 3);
  for (let i = 0; i + p.length <= words.length; i++) if (p.every((t, k) => norm(words[i + k].word) === t)) return i;
  return -1;
};

/** 0→1 entrance at `at`, 1→0 exit at `out` (both eased, ~8 frames). */
export const life = (frame: number, at: number, out = 1e9, len = 8) =>
  Math.min(ease(frame, at, at + len, 0, 1), ease(frame, out, out + len, 1, 0));
