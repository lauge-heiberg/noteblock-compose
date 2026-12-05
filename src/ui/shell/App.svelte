<script lang="ts">
  import { handleShortcut } from '../../app/shortcuts';
  import ConfirmDialog from '../kit/ConfirmDialog.svelte';
  import Tooltip from '../kit/Tooltip.svelte';
  import LaneView from '../lanes/LaneView.svelte';
  import PianoRoll from '../roll/PianoRoll.svelte';
  import Toolbar from './Toolbar.svelte';

  // Right click erases in the roll, so the browser's menu only opens on text.
  const contextmenu = (e: MouseEvent) => {
    if (!(e.target instanceof HTMLInputElement)) e.preventDefault();
  };
</script>

<svelte:window onkeydown={handleShortcut} oncontextmenu={contextmenu} />

<div class="app">
  <Toolbar />
  <div class="work">
    <LaneView />
    <PianoRoll />
  </div>
</div>
<ConfirmDialog />
<Tooltip />

<style>
  .app { height: 100%; display: flex; flex-direction: column; }
  .work { flex: 1; min-height: 0; display: flex; }
</style>
