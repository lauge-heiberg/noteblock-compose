// Plays a song beat by beat. Sounds are scheduled a moment ahead on the audio
// clock, so they stay in time; the song is read afresh for every beat, so edits
// and tempo changes are heard while it plays.

import { noteAt, songLength, type Song } from '../core/song';
import { beatSeconds } from '../core/timing';
import type { AudioEngine } from './engine';

const LOOK_AHEAD = 0.12; // seconds
const CHECK_EVERY = 25; // milliseconds

export interface Hit {
  laneId: string;
  beat: number;
  pitch: number;
}

interface PlayerEvents {
  song(): Song;
  /** Where the song is, in beats, every frame. */
  onPosition(beat: number): void;
  onHit(hit: Hit): void;
  onStop(): void;
}

interface Step {
  beat: number;
  time: number;
  seconds: number;
  hits: Hit[];
}

export class Player {
  #run: { context: AudioContext; timer: number; frame: number } | null = null;
  #nextBeat = 0;
  #nextTime = 0;
  #upcoming: Step[] = [];
  #current: Step | null = null;

  constructor(
    private readonly engine: AudioEngine,
    private readonly events: PlayerEvents,
  ) {}

  play(): void {
    this.stop();
    if (!songLength(this.events.song())) return;
    const context = this.engine.start();
    this.#nextBeat = 0;
    this.#nextTime = context.currentTime + 0.06;
    this.#run = {
      context,
      timer: window.setInterval(() => this.#schedule(), CHECK_EVERY),
      frame: requestAnimationFrame(() => this.#show()),
    };
    this.#schedule();
  }

  stop(): void {
    if (!this.#run) return;
    clearInterval(this.#run.timer);
    cancelAnimationFrame(this.#run.frame);
    this.#run = null;
    this.#upcoming = [];
    this.#current = null;
    this.engine.silence();
    this.events.onStop();
  }

  get playing(): boolean {
    return this.#run !== null;
  }

  #schedule(): void {
    if (!this.#run) return;
    const song = this.events.song();
    const until = this.#run.context.currentTime + LOOK_AHEAD;
    while (this.#nextTime < until && this.#nextBeat < songLength(song)) {
      const beat = this.#nextBeat++;
      const step: Step = { beat, time: this.#nextTime, seconds: beatSeconds(song.ticksPerBeat), hits: [] };
      for (const lane of song.lanes) {
        const note = lane.muted ? undefined : noteAt(lane, beat);
        if (!note) continue;
        this.engine.play(lane.instrument, note.pitch, step.time);
        step.hits.push({ laneId: lane.id, beat, pitch: note.pitch });
      }
      this.#nextTime += step.seconds;
      this.#upcoming.push(step);
    }
  }

  /** Show what is sounding now. */
  #show(): void {
    if (!this.#run) return;
    const now = this.#run.context.currentTime;
    while (this.#upcoming[0] && this.#upcoming[0].time <= now) {
      this.#current = this.#upcoming.shift()!;
      this.#current.hits.forEach((hit) => this.events.onHit(hit));
    }
    const step = this.#current;
    if (step) {
      const part = (now - step.time) / step.seconds;
      if (part >= 1 && !this.#upcoming.length && step.beat + 1 >= songLength(this.events.song())) {
        this.#finish();
        return;
      }
      this.events.onPosition(step.beat + Math.min(1, part));
    }
    this.#run.frame = requestAnimationFrame(() => this.#show());
  }

  /** The end of the song: stop moving, but let the last notes ring. */
  #finish(): void {
    const { timer } = this.#run!;
    clearInterval(timer);
    this.#run = null;
    this.#current = null;
    this.events.onStop();
  }
}
