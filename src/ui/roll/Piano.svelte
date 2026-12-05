<script lang="ts">
  // Played with the mouse, sliding from key to key, or the computer keyboard.
  import { SvelteMap, SvelteSet } from 'svelte/reactivity';
  import { composer } from '../../app/composer.svelte';
  import { isBusy, isTyping } from '../../app/shortcuts';
  import { instrument, noteName } from '../../core/instruments';
  import type { Lane } from '../../core/song';
  import { defaultKeyLabels, keyLabels, pitchOfKey } from './computerKeys';
  import { BLACK_HEIGHT, KEY_HEIGHT, pianoKeys } from './pianoLayout';

  let { lane, col, onwheel }: { lane: Lane; col: number; onwheel: (e: WheelEvent) => void } = $props();

  const FLASH = 160; // milliseconds a key stays lit for a note that just plays

  let inst = $derived(instrument(lane.instrument));
  let keys = $derived(pianoKeys(col));
  let labels = $state(defaultKeyLabels);
  keyLabels().then((l) => (labels = l));

  const held = new SvelteSet<string>(); // a computer key's code, or 'pointer'
  let pointerPitch = $state<number | null>(null);
  const flashes = new SvelteMap<number, number>(); // pitch to timer
  let lit = $derived(new Set([...flashes.keys(), ...[...held].map(pitchOfKey), pointerPitch]));

  $effect(() => {
    const { id } = lane;
    return composer.onSound(({ laneId, pitch }) => {
      if (laneId !== id) return;
      clearTimeout(flashes.get(pitch));
      flashes.set(pitch, window.setTimeout(() => flashes.delete(pitch), FLASH));
    });
  });

  const play = (pitch: number) => composer.listen({ laneId: lane.id, pitch });

  function slide(e: PointerEvent) {
    const key = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-pitch]');
    const pitch = key ? Number(key.dataset.pitch) : null;
    if (pitch === pointerPitch) return;
    pointerPitch = pitch;
    if (pitch !== null) play(pitch);
  }
  let sliding = false;
  function press(e: PointerEvent) {
    if (e.button !== 0) return;
    sliding = true;
    slide(e);
  }
  function release() {
    sliding = false;
    pointerPitch = null;
  }

  function keydown(e: KeyboardEvent) {
    const pitch = pitchOfKey(e.code);
    if (pitch === null || e.repeat || e.ctrlKey || e.metaKey || e.altKey || isTyping(e) || isBusy()) return;
    held.add(e.code);
    play(pitch);
  }
</script>

<svelte:window
  onkeydown={keydown}
  onkeyup={(e) => held.delete(e.code)}
  onblur={() => (held.clear(), release())}
  onpointermove={(e) => sliding && slide(e)}
  onpointerup={release}
  onpointercancel={release}
/>

<div class="piano" style:width="{col * 25}px" style:height="{KEY_HEIGHT}px" role="group" aria-label="Piano" onpointerdown={press} {onwheel}>
  {#each keys as key (key.pitch)}
    <div
      class={['key', key.black ? 'black' : 'white', { lit: lit.has(key.pitch), spare: !key.playable }]}
      style:left="{key.left}px"
      style:width="{key.width}px"
      style:height="{key.black ? BLACK_HEIGHT : KEY_HEIGHT}px"
      style:clip-path={key.shape}
      data-pitch={key.playable ? key.pitch : undefined}
    >
      {#if key.playable}
        <kbd style:left="{key.column}px">{labels[key.pitch]}</kbd>
        <span style:left="{key.front}px">
          {#if col >= 24 && noteName(inst, key.pitch)}{noteName(inst, key.pitch)}<br />{/if}
          <b>{key.pitch}</b>
        </span>
      {/if}
    </div>
  {/each}
</div>
