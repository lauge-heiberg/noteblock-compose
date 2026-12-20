// The one store. It holds all state; the interface reads it and changes it only
// through the methods here, so every view agrees and every edit can be undone.

import { AudioEngine } from '../audio/engine';
import { Player } from '../audio/player';
import { firstSong } from '../core/firstSong';
import { History } from '../core/history';
import { DEFAULT_PITCH, clampPitch } from '../core/instruments';
import * as songs from '../core/song';
import type { Lane, Note, Song } from '../core/song';
import { loadSettings, loadSong, saveSettings, saveSong } from './storage';

/** A note that sounds. One without a beat is only tried out, not in the song. */
export interface Sound {
  laneId: string;
  pitch: number;
  beat?: number;
}

const newId = (): string => Math.random().toString(36).slice(2, 10);

class Composer {
  #song = $state.raw<Song>(loadSong() ?? firstSong(newId()));
  #settings = $state(loadSettings());
  #selection = $state.raw<{ laneId: string; beat: number } | null>(null);
  #position = $state<number | null>(null);
  #playing = $state(false);

  #history = new History<Song>();
  #lastPitch = new Map<string, number>();
  #listeners = new Set<(sound: Sound) => void>();
  #engine = new AudioEngine();
  #player = new Player(this.#engine, {
    song: () => this.#song,
    onPosition: (beat) => (this.#position = beat),
    onHit: (hit) => this.#announce(hit),
    onStop: () => {
      this.#playing = false;
      this.#position = null;
    },
  });

  constructor() {
    this.#engine.volume = this.#settings.volume;
    this.#engine.load().catch((error) => console.error('Kunne ikke hente lydene', error));
  }

  // ---- the song ----

  get song(): Song {
    return this.#song;
  }

  #apply(song: Song, gesture?: symbol): void {
    if (song === this.#song) return;
    this.#history.record(this.#song, gesture);
    this.#show(song);
  }

  #show(song: Song): void {
    this.#song = song;
    if (this.#selection && !this.selected) this.#selection = null;
    saveSong(song);
  }

  undo(): void {
    const song = this.#history.undo(this.#song);
    if (song) this.#show(song);
  }

  redo(): void {
    const song = this.#history.redo(this.#song);
    if (song) this.#show(song);
  }

  newSong(): void {
    this.stop();
    this.#apply(songs.newSong(newId()));
  }

  setTempo(tempo: Parameters<typeof songs.setTempo>[1], gesture?: symbol): void {
    this.#apply(songs.setTempo(this.#song, tempo), gesture);
  }

  addLane(): void {
    this.#apply(songs.addLane(this.#song, newId()));
  }

  removeLane(laneId: string): void {
    this.#apply(songs.removeLane(this.#song, laneId));
  }

  setLane(laneId: string, patch: Parameters<typeof songs.setLane>[2]): void {
    this.#apply(songs.setLane(this.#song, laneId, patch));
  }

  putNote(laneId: string, beat: number, pitch: number, gesture?: symbol): void {
    this.#apply(songs.putNote(this.#song, laneId, beat, pitch), gesture);
  }

  removeNote(laneId: string, beat: number, gesture?: symbol): void {
    this.#apply(songs.removeNote(this.#song, laneId, beat), gesture);
  }

  setGap(laneId: string, index: number, beats: number, gesture?: symbol): void {
    const before = songs.findLane(this.#song, laneId);
    const selectedIndex = before?.notes.findIndex((n) => this.isSelected(laneId, n.beat)) ?? -1;
    this.#apply(songs.setGap(this.#song, laneId, index, beats), gesture);
    // The selection stays on its note when the note moves.
    const moved = songs.findLane(this.#song, laneId)?.notes[selectedIndex];
    if (moved) this.#selection = { laneId, beat: moved.beat };
  }

  /** Add a note a beat after the lane's last one, at the pitch last used in it. */
  appendNote(lane: Lane): void {
    const beat = songs.appendBeat(lane);
    const pitch = this.#lastPitch.get(lane.id) ?? lane.notes.at(-1)?.pitch ?? DEFAULT_PITCH;
    this.putNote(lane.id, beat, pitch);
    this.select(lane.id, beat);
    this.listen({ laneId: lane.id, beat, pitch });
  }

  // ---- the selected note ----

  get selected(): { lane: Lane; note: Note } | null {
    const lane = songs.findLane(this.#song, this.#selection?.laneId);
    const note = lane && songs.noteAt(lane, this.#selection!.beat);
    return note ? { lane, note } : null;
  }

  isSelected(laneId: string, beat: number): boolean {
    return this.#selection?.laneId === laneId && this.#selection.beat === beat;
  }

  select(laneId: string, beat: number): void {
    this.#selection = { laneId, beat };
  }

  deselect(): void {
    this.#selection = null;
  }

  /** Select the next note in the lane, or the one before it, and listen to it. */
  stepSelection(by: 1 | -1): void {
    const at = this.selected;
    const note = at?.lane.notes[at.lane.notes.indexOf(at.note) + by];
    if (!at || !note) return;
    this.select(at.lane.id, note.beat);
    this.listen({ laneId: at.lane.id, ...note });
  }

  tuneSelection(by: number): void {
    const at = this.selected;
    if (at) this.tune(at.lane.id, at.note, at.note.pitch + by);
  }

  tune(laneId: string, note: Note, pitch: number, gesture?: symbol): void {
    const tuned = clampPitch(pitch);
    if (tuned === note.pitch) return;
    this.putNote(laneId, note.beat, tuned, gesture);
    this.select(laneId, note.beat);
    this.listen({ laneId, beat: note.beat, pitch: tuned });
  }

  removeSelection(): void {
    const at = this.selected;
    if (!at) return;
    const i = at.lane.notes.indexOf(at.note);
    const next = at.lane.notes[i + 1] ?? at.lane.notes[i - 1];
    this.removeNote(at.lane.id, at.note.beat);
    if (next) this.select(at.lane.id, next.beat);
  }

  // ---- sound ----

  get playing(): boolean {
    return this.#playing;
  }

  /** Where playback is, in beats, or null when stopped. */
  get position(): number | null {
    return this.#position;
  }

  #beat = $derived(this.#position === null ? null : Math.floor(this.#position));
  /** The beat that is playing. Changes once a beat, where position does every frame. */
  get beat(): number | null {
    return this.#beat;
  }

  stop(): void {
    this.#player.stop();
  }

  togglePlay(): void {
    if (this.#playing) return this.stop();
    this.#player.play();
    this.#playing = this.#player.playing;
  }

  get volume(): number {
    return this.#settings.volume;
  }

  set volume(value: number) {
    this.#settings.volume = value;
    this.#engine.volume = value;
    saveSettings(this.#settings);
  }

  /** Play one note now, on its lane's instrument. */
  listen(sound: Sound): void {
    const lane = songs.findLane(this.#song, sound.laneId);
    if (!lane) return;
    this.#lastPitch.set(lane.id, sound.pitch);
    this.#engine.play(lane.instrument, sound.pitch);
    this.#announce(sound);
  }

  /** Be told of every note that sounds. Returns how to stop being told. */
  onSound(listener: (sound: Sound) => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  #announce(sound: Sound): void {
    this.#listeners.forEach((listener) => listener(sound));
  }

  // ---- the piano roll ----

  get rollOpen(): boolean {
    return this.#settings.rollOpen;
  }

  /** The lane in the piano roll: the one picked, or the first if it's gone. */
  get rollLane(): Lane {
    return songs.findLane(this.#song, this.#settings.rollLane) ?? this.#song.lanes[0]!;
  }

  openRoll(laneId: string = this.rollLane.id): void {
    this.#settings.rollLane = laneId;
    this.#settings.rollOpen = true;
    saveSettings(this.#settings);
  }

  closeRoll(): void {
    this.#settings.rollOpen = false;
    saveSettings(this.#settings);
  }
}

export const composer = new Composer();
