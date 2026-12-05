import { describe, expect, it } from 'vitest';
import { isBlackKey } from '../src/core/instruments';
import { pianoKeys } from '../src/ui/roll/pianoLayout';

const COLUMN = 32;
const keys = pianoKeys(COLUMN);

describe('piano layout', () => {
  it('has a key for each of the 25 pitches', () => {
    expect(keys.filter((k) => k.playable).map((k) => k.pitch)).toEqual([...Array(25).keys()]);
  });

  it('puts every key over its own column', () => {
    for (const k of keys) expect(k.left + k.column).toBe((k.pitch + 0.5) * COLUMN);
  });

  it('keeps white fronts even', () => {
    const middles = keys.filter((k) => !k.black).map((k) => k.left + k.front);
    const steps = middles.slice(1).map((m, i) => m - middles[i]!);
    expect(Math.max(...steps) - Math.min(...steps)).toBeLessThanOrEqual(4);
  });

  it('draws the colours of a real piano', () => {
    for (const k of keys) expect(k.black).toBe(isBlackKey(k.pitch));
  });
});
