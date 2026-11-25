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
  name: `Lane ${number}`,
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

// ---- reading ----

export const findLane = (song: Song, laneId: string | null | undefined): Lane | undefined =>
  song.lanes.find((l) => l.id === laneId);

export const noteAt = (lane: Lane, beat: number): Note | undefined => lane.notes.find((n) => n.beat === beat);

/** The beat a new note at the end of the lane goes on. */
export const appendBeat = (lane: Lane): number => {
  const last = lane.notes.at(-1);
  return last ? last.beat + 1 : lane.start;
};

/** How many beats the song lasts. */
export const songLength = (song: Song): number =>
  Math.max(0, ...song.lanes.map((l) => (l.notes.length ? appendBeat(l) : 0)));

/** Beats before a note: since the note before it, or since the start for the first. */
export const gapBefore = (lane: Lane, index: number): number =>
  index === 0 ? lane.start : lane.notes[index]!.beat - lane.notes[index - 1]!.beat;

export const minGap = (index: number): number => (index === 0 ? 0 : 1);

// ---- editing ----

export const setTempo = (song: Song, tempo: Partial<Pick<Song, 'ticksPerBeat' | 'beatsPerBar'>>): Song => ({
  ...song,
  ticksPerBeat: clamp(tempo.ticksPerBeat ?? song.ticksPerBeat, TICKS_PER_BEAT),
  beatsPerBar: clamp(tempo.beatsPerBar ?? song.beatsPerBar, BEATS_PER_BAR),
});

export function addLane(song: Song, id: string): Song {
  return { ...song, lanes: [...song.lanes, newLane(id, song.lanes.length + 1)] };
}

/** A song always keeps at least one lane. */
export function removeLane(song: Song, laneId: string): Song {
  if (song.lanes.length < 2 || !findLane(song, laneId)) return song;
  return { ...song, lanes: song.lanes.filter((l) => l.id !== laneId) };
}

function editLane(song: Song, laneId: string, edit: (lane: Lane) => Lane): Song {
  const lane = findLane(song, laneId);
  if (!lane) return song;
  const edited = edit(lane);
  if (edited === lane) return song;
  return { ...song, lanes: song.lanes.map((l) => (l === lane ? edited : l)) };
}

export const setLane = (song: Song, laneId: string, patch: Partial<Pick<Lane, 'name' | 'instrument' | 'muted'>>): Song =>
  editLane(song, laneId, (lane) => ({ ...lane, ...patch }));

const withNotes = (lane: Lane, notes: readonly Note[]): Lane => ({
  ...lane,
  notes,
  start: notes[0]?.beat ?? lane.start,
});

/** Place a note on a beat, or retune the one already there. */
export function putNote(song: Song, laneId: string, beat: number, pitch: number): Song {
  return editLane(song, laneId, (lane) => {
    const note = { beat: Math.max(0, Math.floor(beat)), pitch: clampPitch(pitch) };
    if (noteAt(lane, note.beat)?.pitch === note.pitch) return lane;
    const others = lane.notes.filter((n) => n.beat !== note.beat);
    return withNotes(lane, [...others, note].sort((a, b) => a.beat - b.beat));
  });
}

export function removeNote(song: Song, laneId: string, beat: number): Song {
  return editLane(song, laneId, (lane) =>
    noteAt(lane, beat) ? withNotes(lane, lane.notes.filter((n) => n.beat !== beat)) : lane,
  );
}

/** Set the beats before a note, moving it and everything after it in the lane. */
export function setGap(song: Song, laneId: string, index: number, beats: number): Song {
  return editLane(song, laneId, (lane) => {
    const move = Math.max(minGap(index), Math.round(beats)) - gapBefore(lane, index);
    if (move === 0) return lane;
    if (!lane.notes.length) return { ...lane, start: lane.start + move };
    return withNotes(
      lane,
      lane.notes.map((n, i) => (i < index ? n : { ...n, beat: n.beat + move })),
    );
  });
}
