<script lang="ts">
  import { composer } from '../../app/composer.svelte';
  import { instrument, noteLabel } from '../../core/instruments';
  import type { Lane, Note } from '../../core/song';
  import { cssTexture } from '../../theme/textures';
  import { drag } from '../kit/drag';
  import { yOf } from './scale';

  let { lane, note }: { lane: Lane; note: Note } = $props();

  const PIXELS_PER_PITCH = 8;
  let inst = $derived(instrument(lane.instrument));
</script>

<button
  type="button"
  class={['note label', { selected: composer.isSelected(lane.id, note.beat), playing: !lane.muted && composer.beat === note.beat }]}
  style:top="{yOf(note.beat)}px"
  style:background-image={cssTexture('redstone/noteblock')}
  aria-label="{inst.name} {noteLabel(inst, note.pitch)}, {note.pitch} clicks, beat {note.beat + 1}"
  data-tip={`${inst.name}, ${note.pitch} ${note.pitch === 1 ? 'click' : 'clicks'}\nClick to listen\nDrag left or right to tune\nDelete removes it`}
  {@attach drag(() => ({
    axis: 'x',
    from: () => note.pitch,
    move: (from, distance, gesture) => composer.tune(lane.id, note, from + Math.trunc(distance / PIXELS_PER_PITCH), gesture),
    click: () => {
      composer.select(lane.id, note.beat);
      composer.listen({ laneId: lane.id, ...note });
    },
  }))}
>
  <span class={{ tiny: inst.lowest !== null }}>{noteLabel(inst, note.pitch)}</span>
  {#if inst.lowest !== null}<small class="tiny">{note.pitch}</small>{/if}
</button>

<style>
  .note {
    position: absolute; left: 50%; width: var(--tile); height: var(--tile); margin-left: calc(var(--tile) / -2); z-index: 1;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
    border: 0; background-size: 100%; background-color: transparent; cursor: ew-resize; touch-action: none;
  }
  .note:hover { filter: brightness(1.2); }
  small { color: var(--odd); }
  .selected { outline: 2px solid var(--text); outline-offset: 2px; }
  .playing { filter: brightness(1.45); box-shadow: 0 0 0 3px var(--lit); }
</style>
