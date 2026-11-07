import { describe, expect, it } from 'vitest';
import { INSTRUMENTS, instrument, isBlackKey, noteLabel, noteName, playbackRate } from '../src/core/instruments';
import {
  addLane,
  appendBeat,
  findLane,
  gapBefore,
  newSong,
  putNote,
  removeLane,
  removeNote,
  setGap,
  setTempo,
  songLength,
  type Song,
} from '../src/core/song';
import { bpm, delay, formatBpm, formatDelay } from '../src/core/timing';

const song = (...beats: number[]): Song => beats.reduce((s, b) => putNote(s, 'a', b, 12), newSong('a'));
const lane = (s: Song) => findLane(s, 'a')!;
const beats = (s: Song) => lane(s).notes.map((n) => n.beat);

describe('timing', () => {
  it('turns ticks per beat into BPM', () => {
    expect(bpm(8)).toBe(150);
    expect(formatBpm(bpm(9))).toBe('133.3');
    expect(formatBpm(bpm(32))).toBe('37.5');
  });

  it('chains repeaters of at most 4 clicks', () => {
    expect(delay(8).repeaters).toEqual([4]);
    expect(delay(18).repeaters).toEqual([4, 4, 1]);
    expect(delay(0).repeaters).toEqual([]);
  });

  it('flags the tick repeaters cannot make', () => {
    expect(delay(9)).toMatchObject({ clicks: 4, spareTick: true });
    expect(formatDelay(delay(9))).toBe('4+1gt');
    expect(formatDelay(delay(8))).toBe('4');
  });
});

describe('instruments', () => {
  it('names notes over the F# to F# range', () => {
    expect(noteName(instrument('harp'), 0)).toBe('F#3');
    expect(noteName(instrument('harp'), 24)).toBe('F#5');
    expect(noteName(instrument('harp'), 6)).toBe('C4');
    expect(noteLabel(instrument('snare'), 7)).toBe('7');
  });

  it('starts every pitched range on F#, so one piano fits all', () => {
    for (const i of INSTRUMENTS) if (i.lowest !== null) expect(i.lowest % 12).toBe(6);
  });

  it('has the black keys of a piano', () => {
    const black = Array.from({ length: 25 }, (_, p) => p).filter(isBlackKey);
    expect(black).toEqual([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]);
  });

  it('doubles the speed per octave', () => {
    expect([0, 12, 24].map(playbackRate)).toEqual([0.5, 1, 2]);
  });
});
