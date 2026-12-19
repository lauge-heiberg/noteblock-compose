<script lang="ts">
  import { composer } from '../../app/composer.svelte';
  import { instrument } from '../../core/instruments';
  import { appendBeat, gapBefore, type Lane } from '../../core/song';
  import { cssTexture } from '../../theme/textures';
  import Button from '../kit/Button.svelte';
  import { confirm } from '../kit/confirm.svelte';
  import { drag } from '../kit/drag';
  import Icon from '../kit/Icon.svelte';
  import InstrumentPicker from './InstrumentPicker.svelte';
  import NoteBlock from './NoteBlock.svelte';
  import Particles from './Particles.svelte';
  import { TILE, yOf } from './scale';
  import Wire from './Wire.svelte';

  interface Props {
    lane: Lane;
    height: number;
    /** The beats in view. */
    first: number;
    last: number;
  }
  let { lane, height, first, last }: Props = $props();

  // A note is drawn with the wire before it, so either being in view will do.
  let drawn = $derived(
    [...lane.notes.keys()].filter((i) => lane.notes[i]!.beat >= first && lane.notes[i]!.beat - gapBefore(lane, i) <= last),
  );

  let inRoll = $derived(composer.rollOpen && composer.rollLane.id === lane.id);

  function rename(e: Event) {
    const input = e.target as HTMLInputElement;
    const name = input.value.trim();
    if (name) composer.setLane(lane.id, { name });
    else input.value = lane.name;
  }

  async function remove() {
    const count = lane.notes.length;
    const sure =
      !count ||
      (await confirm({ title: `Delete ${lane.name}?`, text: `Its ${count} ${count === 1 ? 'note goes' : 'notes go'} with it.`, yes: 'Delete' }));
    if (sure) composer.removeLane(lane.id);
  }
</script>

<section class="lane" aria-label={lane.name} style:--ground={cssTexture(`block/${instrument(lane.instrument).texture}`)}>
  <header class="bevel stone">
    <div class="row">
      <input
        class="label"
        value={lane.name}
        maxlength="40"
        aria-label="Lane name"
        onchange={rename}
        onkeydown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      />
      {#if composer.song.lanes.length > 1}
        <Button square tone="red" tip="Delete lane" onclick={remove}><Icon name="cross" /></Button>
      {/if}
    </div>
    <div class="row">
      <InstrumentPicker {lane} />
      <Button square tone={inRoll ? 'green' : 'stone'} tip={inRoll ? 'Shown in the piano roll' : 'Show in the piano roll'} aria-pressed={inRoll} onclick={() => composer.openRoll(lane.id)}>
        <Icon name="piano" />
      </Button>
      <Button square tone={lane.muted ? 'red' : 'stone'} tip={lane.muted ? 'Unmute' : 'Mute'} aria-pressed={lane.muted} onclick={() => composer.setLane(lane.id, { muted: !lane.muted })}>
        <Icon name={lane.muted ? 'muted' : 'sound'} />
      </Button>
    </div>
  </header>

  <div class={['track', { muted: lane.muted }]} style:height="{height}px">
    <button
      type="button"
      class="input"
      style:background-image={cssTexture('redstone/input')}
      aria-label="Start of the line"
      data-tip={'Start of the line\nDrag down or up for beats before the first note'}
      {@attach drag(() => ({
        axis: 'y',
        from: () => lane.start,
        move: (from, distance, gesture) => composer.setGap(lane.id, 0, from + Math.round(distance / 32), gesture),
      }))}
    ></button>

    {#if !lane.notes.length && lane.start > 0}<Wire {lane} index={0} beats={lane.start} />{/if}
    <!-- By place in the lane, not by beat: dragging a delay moves the same elements. -->
    {#each drawn as i (i)}
      {#if gapBefore(lane, i) > 0}<Wire {lane} index={i} beats={gapBefore(lane, i)} />{/if}
      <NoteBlock {lane} note={lane.notes[i]!} />
    {/each}

    <div class="append" style:top="{yOf(appendBeat(lane)) - (lane.notes.length ? TILE - 8 : -8)}px">
      <Button square tip={'Add a note\nA beat after the last one'} onclick={() => composer.appendNote(lane)}><Icon name="plus" /></Button>
    </div>
    <Particles laneId={lane.id} />
  </div>
</section>

<style>
  .lane { flex: none; width: calc(var(--u) * 15); }
  header { position: sticky; top: 0; z-index: 4; padding: 8px; display: flex; flex-direction: column; gap: 6px; }
  .row { display: flex; gap: 6px; }
  .row input {
    flex: 1; min-width: 0; height: calc(var(--u) * 2); padding: 0 6px; background: none; border: 2px solid transparent;
  }
  .row input:hover, .row input:focus { background: #0006; border-color: var(--outline); outline: 0; }

  .track { position: relative; }
  /* The ground the line is built on: the instrument's own block, in the dark. */
  .track::before {
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(#0e0e12c9, #0e0e12c9), var(--ground) 0 0 / var(--tile), #1d1d21;
    border: solid var(--outline); border-width: 0 2px;
  }
  .muted > :global(:not(.append)) { opacity: 0.55; }
  .muted::before { filter: grayscale(1); }
  .input, .append { position: absolute; left: 50%; }
  .input {
    top: 8px; width: var(--tile); height: var(--tile); margin-left: calc(var(--tile) / -2); border: 0;
    background-size: 100%; background-color: transparent; cursor: ns-resize; touch-action: none;
  }
  .input:hover { filter: brightness(1.2); }
  .append { margin-left: calc(var(--u) * -1); z-index: 1; }
</style>
