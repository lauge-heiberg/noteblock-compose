// The note block's instruments: the block underneath picks the sound, and right
// clicks tune it over two octaves, F# to F#.

export const MAX_PITCH = 24;
export const PITCHES = MAX_PITCH + 1;
/** The pitch at which the sound file plays at its own speed. */
export const DEFAULT_PITCH = 12;

export interface Instrument {
  id: string;
  name: string;
  /** The block to put under the note block. */
  block: string;
  /** File name in assets/note, without the extension. */
  sound: string;
  /** File name in assets/textures/block, without the extension. */
  texture: string;
  /** MIDI number of pitch 0, or null for drums, which have no note names. */
  lowest: number | null;
}

const define = (
  id: string,
  name: string,
  block: string,
  sound: string,
  texture: string,
  lowest: number | null,
): Instrument => ({ id, name, block, sound, texture, lowest });

export const INSTRUMENTS: readonly Instrument[] = [
  define('harp', 'Harp', 'Dirt, or any other block', 'harp', 'dirt', 54),
  define('bass', 'Bass', 'Oak Planks', 'bass', 'planks', 30),
  define('basedrum', 'Bass Drum', 'Stone', 'bd', 'stone', null),
  define('snare', 'Snare Drum', 'Sand', 'snare', 'sand', null),
  define('hat', 'Hat', 'Glass', 'hat', 'glass', null),
  define('guitar', 'Guitar', 'White Wool', 'guitar', 'wool', 42),
  define('flute', 'Flute', 'Clay', 'flute', 'clay', 66),
  define('bell', 'Bell', 'Block of Gold', 'bell', 'gold', 78),
  define('chime', 'Chime', 'Packed Ice', 'icechime', 'ice', 78),
  define('xylophone', 'Xylophone', 'Bone Block', 'xylobone', 'bone', 78),
  define('iron_xylophone', 'Iron Xylophone', 'Block of Iron', 'iron_xylophone', 'iron', 54),
  define('cow_bell', 'Cow Bell', 'Soul Sand', 'cow_bell', 'soul_sand', 66),
  define('didgeridoo', 'Didgeridoo', 'Pumpkin', 'didgeridoo', 'pumpkin', 30),
  define('bit', 'Bit', 'Block of Emerald', 'bit', 'emerald', 54),
  define('banjo', 'Banjo', 'Hay Bale', 'banjo', 'hay', 54),
  define('pling', 'Pling', 'Glowstone', 'pling', 'glowstone', 54),
  define('trumpet', 'Trumpet', 'Block of Copper', 'trumpet', 'copper', 54),
  define('trumpet_exposed', 'Exposed Trumpet', 'Exposed Copper', 'trumpet_exposed', 'copper_exposed', 54),
  define('trumpet_weathered', 'Weathered Trumpet', 'Weathered Copper', 'trumpet_weathered', 'copper_weathered', 42),
  define('trumpet_oxidized', 'Oxidized Trumpet', 'Oxidized Copper', 'trumpet_oxidized', 'copper_oxidized', 42),
];

export const DEFAULT_INSTRUMENT = INSTRUMENTS[0]!;

const byId = new Map(INSTRUMENTS.map((i) => [i.id, i]));
export const isInstrument = (id: unknown): id is string => typeof id === 'string' && byId.has(id);
export const instrument = (id: string): Instrument => byId.get(id) ?? DEFAULT_INSTRUMENT;

/** How fast the game plays the sound file for a pitch. */
export const playbackRate = (pitch: number): number => 2 ** ((pitch - DEFAULT_PITCH) / 12);

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const LOWEST_CLASS = 6; // every range starts on F#

/** 0 for C up to 11 for B. The same for every instrument; drums borrow it. */
export const pitchClass = (pitch: number): number => (((pitch + LOWEST_CLASS) % 12) + 12) % 12;

export const isBlackKey = (pitch: number): boolean => NOTE_NAMES[pitchClass(pitch)]!.endsWith('#');

/** "F#4", or null for drums. */
export function noteName(inst: Instrument, pitch: number): string | null {
  if (inst.lowest === null) return null;
  const midi = inst.lowest + pitch;
  return `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
}

/** What to write on a note: its name, or for drums its number of clicks. */
export const noteLabel = (inst: Instrument, pitch: number): string => noteName(inst, pitch) ?? `${pitch}`;

export const rangeLabel = (inst: Instrument): string =>
  inst.lowest === null ? 'Drum, 0-24' : `${noteName(inst, 0)} to ${noteName(inst, MAX_PITCH)}`;

export const clampPitch = (pitch: number): number => Math.min(MAX_PITCH, Math.max(0, Math.round(pitch)));
