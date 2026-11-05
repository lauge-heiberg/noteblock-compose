// The song and every way to edit it. Songs are immutable: an edit returns a new
// song (or the same one when nothing changed), which is what makes undo simple.
//
// Notes sit on whole beats, so nothing can be shorter than a beat, and changing
// the tempo changes the speed without moving a note off its beat.

import { DEFAULT_INSTRUMENT, clampPitch } from './instruments';
import { BEATS_PER_BAR, TICKS_PER_BEAT } from './timing';

export interface Note {
  readonly beat: number;
  readonly pitch: number;
}

export interface Lane {
  readonly id: string;
  readonly name: string;
  readonly instrument: string;
  readonly muted: boolean;
  /** The beat of the first note, or where it will go in an empty lane. */
  readonly start: number;
  /** In order, at most one per beat. */
  readonly notes: readonly Note[];
}

export interface Song {
  readonly ticksPerBeat: number;
  readonly beatsPerBar: number;
  readonly lanes: readonly Lane[];
}

const clamp = (v: number, { min, max }: { min: number; max: number }) => Math.min(max, Math.max(min, Math.round(v)));

export const newLane = (id: string, number: number): Lane => ({
  id,
  name: `Bane ${number}`,
  instrument: DEFAULT_INSTRUMENT.id,
  muted: false,
  start: 0,
  notes: [],
});

export const newSong = (laneId: string): Song => ({
  ticksPerBeat: TICKS_PER_BEAT.default,
  beatsPerBar: BEATS_PER_BAR.default,
  lanes: [newLane(laneId, 1)],
});
