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
  define('harp', 'Harpe', 'Jord, eller alle andre blokke', 'harp', 'dirt', 54),
  define('bass', 'Bas', 'Egeplanker', 'bass', 'planks', 30),
  define('basedrum', 'Stortromme', 'Sten', 'bd', 'stone', null),
  define('snare', 'Lilletromme', 'Sand', 'snare', 'sand', null),
  define('hat', 'Hihat', 'Glas', 'hat', 'glass', null),
  define('guitar', 'Guitar', 'Hvid uld', 'guitar', 'wool', 42),
  define('flute', 'Fløjte', 'Ler', 'flute', 'clay', 66),
  define('bell', 'Klokke', 'Guldblok', 'bell', 'gold', 78),
  define('chime', 'Klokkespil', 'Pakket is', 'icechime', 'ice', 78),
  define('xylophone', 'Xylofon', 'Knogleblok', 'xylobone', 'bone', 78),
  define('iron_xylophone', 'Jernxylofon', 'Jernblok', 'iron_xylophone', 'iron', 54),
  define('cow_bell', 'Koklokke', 'Sjælesand', 'cow_bell', 'soul_sand', 66),
  define('didgeridoo', 'Didgeridoo', 'Græskar', 'didgeridoo', 'pumpkin', 30),
  define('bit', 'Bit', 'Smaragdblok', 'bit', 'emerald', 54),
  define('banjo', 'Banjo', 'Høballe', 'banjo', 'hay', 54),
  define('pling', 'Pling', 'Glødesten', 'pling', 'glowstone', 54),
  define('trumpet', 'Trompet', 'Kobberblok', 'trumpet', 'copper', 54),
  define('trumpet_exposed', 'Eksponeret trompet', 'Eksponeret kobber', 'trumpet_exposed', 'copper_exposed', 54),
  define('trumpet_weathered', 'Forvitret trompet', 'Forvitret kobber', 'trumpet_weathered', 'copper_weathered', 42),
  define('trumpet_oxidized', 'Oxideret trompet', 'Oxideret kobber', 'trumpet_oxidized', 'copper_oxidized', 42),
];

export const DEFAULT_INSTRUMENT = INSTRUMENTS[0]!;

const byId = new Map(INSTRUMENTS.map((i) => [i.id, i]));
export const isInstrument = (id: unknown): id is string => typeof id === 'string' && byId.has(id);
export const instrument = (id: string): Instrument => byId.get(id) ?? DEFAULT_INSTRUMENT;

/** How fast the game plays the sound file for a pitch. */
export const playbackRate = (pitch: number): number => 2 ** ((pitch - DEFAULT_PITCH) / 12);
