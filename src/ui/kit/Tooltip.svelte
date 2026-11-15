<script lang="ts">
  // The game's tooltip: it follows the pointer over anything with a data-tip.
  // The first line is the title; the rest are dimmer.
  let lines = $state<string[]>([]);
  let x = $state(0);
  let y = $state(0);
  let width = $state(0);
  let height = $state(0);

  function follow(e: PointerEvent) {
    const over = e.pointerType === 'mouse' && !e.buttons && e.target instanceof Element ? e.target.closest('[data-tip]') : null;
    const tip = over?.getAttribute('data-tip') ?? '';
    if (tip !== lines.join('\n')) lines = tip ? tip.split('\n') : [];
    x = e.clientX;
    y = e.clientY;
  }
  let left = $derived(x + 16 + width > innerWidth ? Math.max(0, x - 12 - width) : x + 16);
  let top = $derived(Math.max(4, Math.min(y - 24, innerHeight - height - 4)));
</script>

<svelte:window onpointermove={follow} onpointerdown={() => (lines = [])} onkeydown={() => (lines = [])} />
<svelte:document onpointerleave={() => (lines = [])} />

{#if lines.length}
  <div class="tip label" bind:offsetWidth={width} bind:offsetHeight={height} style:left="{left}px" style:top="{top}px" role="tooltip">
    {#each lines as line}<p>{line}</p>{/each}
  </div>
{/if}

<style>
  .tip {
    position: fixed; z-index: 100; max-width: 340px; padding: 8px 10px; pointer-events: none; line-height: 1.25;
    background: #140a1ef2; border: 2px solid #4a1f96; outline: 2px solid #140a1ef2;
  }
  p { margin: 0; }
  p + p { color: var(--text-dim); }
</style>
