// The save format. Everything read is checked, so a damaged save can't break the
// app. When the format changes, raise VERSION and add the step from the version
// before it to MIGRATIONS.

import { DEFAULT_INSTRUMENT, MAX_PITCH, isInstrument } from './instruments';
import { newLane, type Lane, type Note, type Song } from './song';
import { BEATS_PER_BAR, TICKS_PER_BEAT } from './timing';

export const VERSION = 1;
const MAX_BEAT = 100_000;

type Json = Record<string, unknown>;
/** MIGRATIONS[n] turns a version n save into version n + 1. */
const MIGRATIONS: Record<number, (save: Json) => Json> = {};

const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const isInt = (v: unknown, min: number, max: number): v is number =>
  Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

export const serialize = (song: Song): string => JSON.stringify({ version: VERSION, ...song });

/** The song in a save, or null if it isn't one this version can read. */
export function parse(text: string): Song | null {
  let save: unknown;
  try {
    save = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isObject(save) || !isInt(save.version, 1, VERSION)) return null;
  for (let v = save.version; v < VERSION; v++) save = MIGRATIONS[v]!(save as Json);
  return readSong(save as Json);
}

function readSong(raw: Json): Song | null {
  if (!Array.isArray(raw.lanes)) return null;
  const ids = new Set<string>();
  const lanes = raw.lanes.filter(isObject).map((l, i) => {
    const lane = readLane(l, i, ids);
    ids.add(lane.id);
    return lane;
  });
  if (!lanes.length) return null;
  const { ticksPerBeat: ticks, beatsPerBar: beats } = raw;
  return {
    ticksPerBeat: isInt(ticks, TICKS_PER_BEAT.min, TICKS_PER_BEAT.max) ? ticks : TICKS_PER_BEAT.default,
    beatsPerBar: isInt(beats, BEATS_PER_BAR.min, BEATS_PER_BAR.max) ? beats : BEATS_PER_BAR.default,
    lanes,
  };
}

function readLane(raw: Json, index: number, taken: Set<string>): Lane {
  const id = typeof raw.id === 'string' && raw.id && !taken.has(raw.id) ? raw.id : `restored-${index}`;
  const notes = readNotes(raw.notes);
  return {
    ...newLane(id, index + 1),
    ...(typeof raw.name === 'string' && raw.name.trim() ? { name: raw.name } : {}),
    instrument: isInstrument(raw.instrument) ? raw.instrument : DEFAULT_INSTRUMENT.id,
    muted: raw.muted === true,
    notes,
    start: notes[0]?.beat ?? (isInt(raw.start, 0, MAX_BEAT) ? raw.start : 0),
  };
}

function readNotes(raw: unknown): Note[] {
  if (!Array.isArray(raw)) return [];
  const byBeat = new Map<number, Note>();
  for (const n of raw) {
    if (isObject(n) && isInt(n.beat, 0, MAX_BEAT) && isInt(n.pitch, 0, MAX_PITCH)) {
      byBeat.set(n.beat, { beat: n.beat, pitch: n.pitch });
    }
  }
  return [...byBeat.values()].sort((a, b) => a.beat - b.beat);
}
