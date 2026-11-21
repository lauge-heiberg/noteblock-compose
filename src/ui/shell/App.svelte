<script lang="ts">
  import ConfirmDialog from '../kit/ConfirmDialog.svelte';
  import Tooltip from '../kit/Tooltip.svelte';
  import LaneView from '../lanes/LaneView.svelte';

  // Right click erases in the roll, so the browser's menu only opens on text.
  const contextmenu = (e: MouseEvent) => {
    if (!(e.target instanceof HTMLInputElement)) e.preventDefault();
  };
</script>

<svelte:window oncontextmenu={contextmenu} />

<div class="app">
  <div class="work">
    <LaneView />
  </div>
</div>
<ConfirmDialog />
<Tooltip />

<style>
  .app { height: 100%; display: flex; flex-direction: column; }
  .work { flex: 1; min-height: 0; display: flex; }
</style>
