<script lang="ts">
  import { composer } from '../../app/composer.svelte';
  import { appendBeat } from '../../core/song';
  import Button from '../kit/Button.svelte';
  import Icon from '../kit/Icon.svelte';
  import { firstDrawn, lastDrawn } from '../kit/visible';
  import LaneColumn from './LaneColumn.svelte';
  import { TILE, beatAt, yOf } from './scale';

  const HEAD = 90; // the lanes' heads, stuck to the top

  let view: HTMLElement;
  let viewHeight = $state(0);
  let scrolled = $state(0);
  let first = $derived(firstDrawn(beatAt(scrolled)));
  let last = $derived(lastDrawn(beatAt(scrolled + viewHeight)));
  let end = $derived(Math.max(...composer.song.lanes.map(appendBeat)));
  let height = $derived(Math.max(viewHeight - HEAD - 16, yOf(end) + TILE * 3));

  // Keep the playbar in view, a little below the heads.
  $effect(() => {
    if (composer.position === null) return;
    const y = yOf(composer.position);
    if (y < view.scrollTop || y > view.scrollTop + viewHeight - HEAD - TILE) view.scrollTop = y - TILE;
  });
</script>

<main bind:this={view} bind:clientHeight={viewHeight} onscroll={() => (scrolled = view.scrollTop)}>
  <div class="lanes">
    {#each composer.song.lanes as lane (lane.id)}<LaneColumn {lane} {height} {first} {last} />{/each}
    {#if composer.position !== null}
      <div class="playbar" style:transform="translateY({HEAD + yOf(composer.position)}px)"></div>
    {/if}
  </div>
  <div class="add"><Button onclick={() => composer.addLane()}><Icon name="plus" /> Add lane</Button></div>
</main>

<style>
  main {
    flex: 1; min-width: 0; overflow: auto; display: flex; align-items: flex-start; gap: 8px; padding: 0 8px;
    background: url('../../../assets/textures/gui/deepslate.png') 0 0 / 32px local;
  }
  .lanes { position: relative; display: flex; gap: 8px; flex: none; }
  .add { position: sticky; top: 8px; flex: none; }
  .playbar {
    position: absolute; left: 0; right: 0; top: -2px; height: 4px; z-index: 3; pointer-events: none;
    background: var(--lit); box-shadow: 0 0 0 2px #0008;
  }
</style>
