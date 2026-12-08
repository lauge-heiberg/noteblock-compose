<script lang="ts">
  // The sidebar with one lane's notes under a piano, or folded to a tab.
  import { composer } from '../../app/composer.svelte';
  import { PITCHES, instrument, rangeLabel } from '../../core/instruments';
  import { texture } from '../../theme/textures';
  import Button from '../kit/Button.svelte';
  import Icon from '../kit/Icon.svelte';
  import Grid from './Grid.svelte';
  import Piano from './Piano.svelte';

  const [MIN_COL, MAX_COL] = [16, 32];
  const AROUND = 16 + 24; // the scrollbar and the padding

  let windowWidth = $state(innerWidth);
  let grid = $state<Grid>();
  let lane = $derived(composer.rollLane);
  let inst = $derived(instrument(lane.instrument));
  // Columns as wide as fit in most of the window, in steps of 4 pixels.
  let col = $derived(Math.min(MAX_COL, Math.max(MIN_COL, Math.floor((windowWidth * 0.7 - AROUND) / PITCHES / 4) * 4)));
</script>

<svelte:window bind:innerWidth={windowWidth} />

{#if composer.rollOpen}
  <aside aria-label="Piano roll">
    <header>
      <img src={texture(`block/${inst.texture}`)} alt="" />
      <h2 class="label">{lane.name}</h2>
      <span class="label">{inst.name}, {rangeLabel(inst)}</span>
      <Button square tone={composer.playing ? 'red' : 'green'} tip={`${composer.playing ? 'Stop' : 'Play'}\nSpace`} onclick={() => composer.togglePlay()}>
        <Icon name={composer.playing ? 'stop' : 'play'} />
      </Button>
      <Button square tone="red" tip={'Fold the piano roll away\nEsc'} onclick={() => composer.closeRoll()}><Icon name="collapse" /></Button>
    </header>
    <div class="roll">
      <Piano {lane} {col} onwheel={(e) => grid?.scrollBy(e.deltaY)} />
      {#key lane.id}<Grid bind:this={grid} {lane} {col} />{/key}
    </div>
  </aside>
{:else}
  <button type="button" class="tab bevel stone label" onclick={() => composer.openRoll()}>
    <Icon name="expand" />
    <span>Piano roll</span>
  </button>
{/if}

<style>
  aside {
    flex: none; display: flex; flex-direction: column; border-left: 4px solid var(--outline);
    background: url('../../../assets/textures/gui/wood.png') 0 0 / 32px;
  }
  header { display: flex; align-items: center; gap: 8px; padding: 8px 12px; }
  header img { width: 32px; height: 32px; }
  h2 { margin: 0; font-size: 24px; font-weight: 400; line-height: 1.3; max-width: 240px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  header span { flex: 1; min-width: 0; color: var(--text-dim); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.3; }
  .roll { flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 0 12px 12px; border: 2px solid var(--outline); background: #08080a; }
  .tab { flex: none; width: calc(var(--u) * 2.25); padding: 12px 0; display: flex; flex-direction: column; align-items: center; gap: 12px; cursor: pointer; }
  .tab span { writing-mode: vertical-rl; }
  .tab:hover { filter: brightness(1.15); }
</style>
