import { describe, expect, it } from 'vitest';
import { firstSong } from '../src/core/firstSong';
import { History } from '../src/core/history';
import { INSTRUMENTS, instrument, isBlackKey, noteLabel, noteName, playbackRate } from '../src/core/instruments';
import { VERSION, parse, serialize } from '../src/core/save';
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

describe('song', () => {
  it('keeps notes in order, one per beat', () => {
    const s = putNote(song(4, 1), 'a', 4, 3);
    expect(lane(s).notes).toEqual([
      { beat: 1, pitch: 12 },
      { beat: 4, pitch: 3 },
    ]);
  });

  it('returns the same song when nothing changes', () => {
    const s = song(2);
    expect(putNote(s, 'a', 2, 12)).toBe(s);
    expect(removeNote(s, 'a', 3)).toBe(s);
    expect(setGap(s, 'a', 0, 2)).toBe(s);
    expect(removeLane(s, 'a')).toBe(s);
  });

  it('moves the rest of the lane with a gap, never closer than a beat', () => {
    const s = song(1, 2, 5);
    expect(beats(setGap(s, 'a', 1, 3))).toEqual([1, 4, 7]);
    expect(beats(setGap(s, 'a', 2, -9))).toEqual([1, 2, 3]);
    expect(beats(setGap(s, 'a', 0, -9))).toEqual([0, 1, 4]);
  });

  it('keeps a lead-in on an empty lane, and after deleting every note', () => {
    const empty = setGap(newSong('a'), 'a', 0, 3);
    expect(appendBeat(lane(empty))).toBe(3);
    const cleared = removeNote(song(5), 'a', 5);
    expect(gapBefore(lane(cleared), 0)).toBe(5);
  });

  it('keeps notes on their beats when the tempo changes', () => {
    const s = setTempo(song(0, 3), { ticksPerBeat: 999 });
    expect(s.ticksPerBeat).toBe(32);
    expect(beats(s)).toEqual([0, 3]);
  });

  it('lasts until the end of its last note', () => {
    expect(songLength(newSong('a'))).toBe(0);
    expect(songLength(addLane(song(0, 3), 'b'))).toBe(4);
  });
});

describe('save', () => {
  it('reads back what it wrote', () => {
    const s = addLane(setTempo(song(0, 3), { ticksPerBeat: 9, beatsPerBar: 3 }), 'b');
    expect(parse(serialize(s))).toEqual(s);
  });

  it('refuses what is not a save it knows', () => {
    for (const text of ['', '{}', '[]', 'null', JSON.stringify({ version: VERSION + 1, lanes: [{}] })]) {
      expect(parse(text)).toBeNull();
    }
  });

  it('repairs damaged parts', () => {
    const s = parse(
      JSON.stringify({
        version: 1,
        ticksPerBeat: 'fast',
        lanes: [
          { id: 'x', instrument: 'kazoo', notes: [{ beat: 2, pitch: 5 }, { beat: -1, pitch: 5 }, { beat: 1, pitch: 99 }, 7] },
          { id: 'x', notes: 'none' },
        ],
      }),
    )!;
    expect(s.ticksPerBeat).toBe(8);
    expect(s.lanes[0]).toMatchObject({ instrument: 'harp', start: 2, notes: [{ beat: 2, pitch: 5 }] });
    expect(s.lanes[1]!.id).not.toBe('x');
  });
});

describe('history', () => {
  it('undoes and redoes, with one step per gesture', () => {
    const h = new History<number>();
    const drag = Symbol();
    h.record(0);
    h.record(1, drag);
    h.record(2, drag);
    expect(h.undo(3)).toBe(1);
    expect(h.undo(1)).toBe(0);
    expect(h.undo(0)).toBeUndefined();
    expect(h.redo(0)).toBe(1);
    h.record(1);
    expect(h.redo(5)).toBeUndefined();
  });
});

describe('first song', () => {
  it('is Wet Hands, in range, and survives saving', () => {
    const first = firstSong('a');
    const [lane] = first.lanes;
    expect(lane!.notes.map((n) => noteName(instrument('harp'), n.pitch)).join(' ')).toBe(
      'A3 E4 A4 B4 C#5 B4 A4 E4 D4 F#4 C#5 E5 C#5 A4',
    );
    expect(parse(serialize(first))).toEqual(first);
  });
});
