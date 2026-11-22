<script lang="ts">
  // The lane's instrument, picked from an inventory of blocks.
  import { composer } from '../../app/composer.svelte';
  import { DEFAULT_PITCH, INSTRUMENTS, instrument, rangeLabel, type Instrument } from '../../core/instruments';
  import type { Lane } from '../../core/song';
  import { texture } from '../../theme/textures';

  let { lane }: { lane: Lane } = $props();

  let button: HTMLButtonElement;
  let menu: HTMLElement;
  let inst = $derived(instrument(lane.instrument));
  let pointed = $state<Instrument | null>(null);
  let shown = $derived(pointed ?? inst);

  function place(e: ToggleEvent) {
    if (e.newState !== 'open') return;
    const r = button.getBoundingClientRect();
    menu.style.left = `${Math.max(4, Math.min(r.left, innerWidth - menu.offsetWidth - 4))}px`;
    menu.style.top = `${Math.max(4, Math.min(r.bottom + 4, innerHeight - menu.offsetHeight - 4))}px`;
  }

  function pick(picked: Instrument) {
    menu.hidePopover();
    composer.setLane(lane.id, { instrument: picked.id });
    composer.listen({ laneId: lane.id, pitch: lane.notes[0]?.pitch ?? DEFAULT_PITCH });
  }
</script>

<button
  bind:this={button}
  type="button"
  class="current bevel dark label"
  data-tip={`${inst.name}\n${inst.block}\n${rangeLabel(inst)}`}
  onclick={() => menu.togglePopover()}
>
  <img src={texture(`block/${inst.texture}`)} alt="" />
  <span>{inst.name}</span>
</button>

<div bind:this={menu} class="menu bevel dark label" popover="auto" ontoggle={place}>
  <div class="slots">
    {#each INSTRUMENTS as i (i.id)}
      <button
        type="button"
        class={['item bevel sunken slot', { on: i.id === inst.id }]}
        aria-label="{i.name}, {i.block}"
        onclick={() => pick(i)}
        onpointerenter={() => (pointed = i)}
        onpointerleave={() => (pointed = null)}
        onfocus={() => (pointed = i)}
      >
        <img src={texture(`block/${i.texture}`)} alt="" />
      </button>
    {/each}
  </div>
  <p>{shown.name}</p>
  <p class="dim">{shown.block}</p>
  <p class="dim">{rangeLabel(shown)}</p>
</div>

<style>
  .current {
    flex: 1; min-width: 0; height: calc(var(--u) * 2); padding: 0 8px;
    display: flex; align-items: center; gap: 8px; cursor: pointer;
  }
  .current img { width: 16px; height: 16px; flex: none; }
  .current span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.3; }
  .current:hover { filter: brightness(1.2); }

  .menu { position: fixed; inset: auto; margin: 0; padding: 12px; color: inherit; }
  .slots { display: grid; grid-template-columns: repeat(5, 48px); gap: 2px; margin-bottom: 10px; }
  .item { width: 48px; height: 48px; display: grid; place-items: center; cursor: pointer; }
  .item img { width: 32px; height: 32px; }
  .item:hover, .item:focus-visible { filter: brightness(1.3); }
  .on { outline: 2px solid var(--text); outline-offset: -2px; z-index: 1; }
  p { margin: 0; line-height: 1.35; }
  .dim { color: var(--text-dim); }
</style>
