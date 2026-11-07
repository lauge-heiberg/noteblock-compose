// Web Audio: the note block sounds, loaded once and pitched like the game does.

import { INSTRUMENTS, instrument, playbackRate } from '../core/instruments';

const urls = import.meta.glob<string>('../../assets/note/*.ogg', { query: '?url', import: 'default', eager: true });

export class AudioEngine {
  #context: AudioContext | null = null;
  #master: GainNode | null = null;
  #volume = 0.5;
  #sounds = new Map<string, AudioBuffer>();
  #playing = new Set<AudioBufferSourceNode>();

  async load(): Promise<void> {
    // Decoding needs no permission to make sound, unlike the real context.
    const decoder = new OfflineAudioContext(1, 1, 48000);
    await Promise.all(
      INSTRUMENTS.map(async ({ sound }) => {
        const response = await fetch(urls[`../../assets/note/${sound}.ogg`]!);
        this.#sounds.set(sound, await decoder.decodeAudioData(await response.arrayBuffer()));
      }),
    );
  }

  set volume(value: number) {
    this.#volume = value;
    if (this.#master) this.#master.gain.value = value;
  }

  /** The clock to schedule by. The first use must follow a click or key press. */
  start(): AudioContext {
    if (!this.#context) {
      this.#context = new AudioContext();
      this.#master = this.#context.createGain();
      this.#master.gain.value = this.#volume;
      this.#master.connect(this.#context.destination);
    }
    if (this.#context.state === 'suspended') void this.#context.resume();
    return this.#context;
  }

  play(instrumentId: string, pitch: number, when = 0): void {
    const context = this.start();
    const buffer = this.#sounds.get(instrument(instrumentId).sound);
    if (!buffer) return; // still loading
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = playbackRate(pitch);
    source.connect(this.#master!);
    source.onended = () => this.#playing.delete(source);
    this.#playing.add(source);
    source.start(when);
  }

  silence(): void {
    for (const source of this.#playing) source.stop();
    this.#playing.clear();
  }
}
