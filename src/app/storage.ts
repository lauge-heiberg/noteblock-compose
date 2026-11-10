// What the browser remembers between visits: the song and the player's settings.

import { parse, serialize } from '../core/save';
import type { Song } from '../core/song';

const SONG = 'noteblock-compose.song';
const SETTINGS = 'noteblock-compose.settings';

export interface Settings {
  volume: number;
  rollOpen: boolean;
  rollLane: string | null;
}

// Storage can be blocked or full; then nothing is remembered, and that's all.
const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* not remembered */
  }
};

export const loadSong = (): Song | null => parse(read(SONG) ?? '');
export const saveSong = (song: Song): void => write(SONG, serialize(song));

export function loadSettings(): Settings {
  let raw: Partial<Record<keyof Settings, unknown>> = {};
  try {
    raw = JSON.parse(read(SETTINGS) ?? '{}') ?? {};
  } catch {
    /* damaged: use the defaults */
  }
  return {
    volume: typeof raw.volume === 'number' && raw.volume >= 0 && raw.volume <= 1 ? raw.volume : 0.5,
    rollOpen: raw.rollOpen !== false,
    rollLane: typeof raw.rollLane === 'string' ? raw.rollLane : null,
  };
}
export const saveSettings = (settings: Settings): void => write(SETTINGS, JSON.stringify(settings));
