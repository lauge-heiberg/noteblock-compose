<script lang="ts">
  // The redstone before a note: dust, and the repeaters that make the delay.
  import { composer } from '../../app/composer.svelte';
  import { minGap, type Lane } from '../../core/song';
  import { delay, describeDelay, formatDelay } from '../../core/timing';
  import { cssTexture, texture } from '../../theme/textures';
  import { drag } from '../kit/drag';
  import { TILE, TOP, yOf } from './scale';

  interface Props {
    lane: Lane;
    /** The note it leads to; in an empty lane, where the first one will go. */
    index: number;
    beats: number;
  }
  let { lane, index, beats }: Props = $props();

  const PIXELS_PER_BEAT = 32;

  let to = $derived(lane.notes[index]?.beat ?? lane.start);
  let from = $derived(to - beats);
  let top = $derived(index === 0 ? TOP : yOf(from) + TILE);
  let height = $derived(yOf(to) - top);
  let built = $derived(delay(beats * composer.song.ticksPerBeat));
  let live = $derived(!lane.muted && composer.beat !== null && composer.beat >= from && composer.beat < to);

  // Spread the repeaters over the tiles; if they don't all fit, show what does.
  let repeaters = $derived.by(() => {
    const tiles = Math.round(height / TILE);
    const shown = built.repeaters.slice(0, tiles);
    return shown.map((clicks, i) => ({ clicks, y: Math.floor(((i + 0.5) * tiles) / shown.length) * TILE }));
  });

  let typing = $state(false);
  const focus = (input: HTMLInputElement) => input.select();
  function commit(e: Event) {
    const typed = parseFloat((e.target as HTMLInputElement).value);
    typing = false;
    if (Number.isFinite(typed)) composer.setGap(lane.id, index, typed);
  }
  function key(e: KeyboardEvent) {
    if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
    if (e.key === 'Escape') typing = false;
  }
</script>

<div class={['wire', { odd: built.spareTick, live }]} style:top="{top}px" style:height="{height}px">
  <button
    type="button"
    class="line"
    style:background-image={cssTexture('redstone/dust')}
    aria-label="Delay of {beats} {beats === 1 ? 'beat' : 'beats'}"
    data-tip={`${beats} ${beats === 1 ? 'beat' : 'beats'}\n${describeDelay(built)}\nDrag down or up to change\nClick to type it in beats`}
    {@attach drag(() => ({
      axis: 'y',
      from: () => beats,
      move: (start, distance, gesture) =>
        composer.setGap(lane.id, index, start + Math.round(distance / PIXELS_PER_BEAT), gesture),
      click: () => (typing = true),
    }))}
  >
    {#each repeaters as { clicks, y }}
      <img src={texture(`redstone/repeater_${clicks}`)} alt="" style:top="{y}px" draggable="false" />
    {/each}
  </button>
  {#if typing}
    <input class="slot bevel sunken" type="number" min={minGap(index)} step="1" value={beats} aria-label="Beats" {@attach focus} onblur={commit} onkeydown={key} />
  {:else}
    <span class="label">{formatDelay(built)}</span>
  {/if}
</div>

<style>
  .wire { position: absolute; left: 50%; width: var(--tile); margin-left: calc(var(--tile) / -2); }
  .line {
    position: absolute; inset: 0; border: 0; background-color: transparent; background-size: var(--tile);
    cursor: ns-resize; touch-action: none; filter: brightness(0.62);
  }
  .line:hover { filter: brightness(0.85); }
  .live .line { filter: brightness(1.15); }
  img { position: absolute; left: 0; width: var(--tile); height: var(--tile); }
  span, input { position: absolute; left: calc(100% + 8px); top: 50%; translate: 0 -50%; }
  span { pointer-events: none; white-space: nowrap; }
  .odd span { color: var(--odd); }
  input { width: 48px; height: 32px; padding: 0 6px; text-align: center; appearance: textfield; }
  input::-webkit-inner-spin-button { display: none; }
</style>
