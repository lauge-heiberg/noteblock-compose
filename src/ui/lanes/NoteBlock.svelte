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
  aria-label="{inst.name} {noteLabel(inst, note.pitch)}, {note.pitch} klik, slag {note.beat + 1}"
  data-tip={`${inst.name}, ${note.pitch} klik\nKlik for at høre\nTræk til siden for at stemme\nDelete fjerner den`}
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
  <span>{noteLabel(inst, note.pitch)}</span>
  {#if inst.lowest !== null}<small>{note.pitch}</small>{/if}
</button>
