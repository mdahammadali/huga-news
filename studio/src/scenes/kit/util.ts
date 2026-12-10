import {Word, wordFrame} from '../../lib/motion';
import {C} from '../../theme';

/** Frame of the first word starting with `stem` (string from script.json). */
export const at = (words: Word[], stem: string | undefined, fallback: number) =>
  stem ? wordFrame(words, new RegExp('^\\W*' + stem.toLowerCase()), fallback) : fallback;

export const col = (name?: string) => (name && (C as any)[name]) || name || C.white;
export const onCol = (name?: string) => (name === 'white' || name === 'paper' || name === 'gold' ? C.navy : C.white);
