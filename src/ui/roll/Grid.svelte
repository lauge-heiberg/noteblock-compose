<script lang="ts">
  // A row per beat, running down, and a column per key. Left paints: one note a
  // beat, at the key under the pointer. Right erases.
  import { composer } from '../../app/composer.svelte';
  import { MAX_PITCH, PITCHES, clampPitch, instrument, isBlackKey, noteLabel } from '../../core/instruments';
  import { noteAt, songLength, type Lane } from '../../core/song';
  import { firstDrawn, lastDrawn } from '../kit/visible';
  import { cssTexture } from '../../theme/textures';

  let { lane, col }: { lane: Lane; col: number } = $props();

  const ROW = 32;
  const SPARE_ROWS = 32; // empty beats to write on below the end of the song

  interface Cell {
    beat: number;
    pitch: number;
  }

  let view: HTMLElement;
  let viewHeight = $state(0);
  let scrolled = $state(0);
  let hover = $state.raw<Cell | null>(null);
  let stroke: { erase: boolean; at: Cell; gesture: symbol } | null = null;

  let inst = $derived(instrument(lane.instrument));
  let rows = $derived(Math.max(Math.ceil(viewHeight / ROW), songLength(composer.song) + SPARE_ROWS));
  let first = $derived(firstDrawn(scrolled / ROW));
  let last = $derived(lastDrawn((scrolled + viewHeight) / ROW));
  let drawn = $derived(lane.notes.filter((n) => n.beat >= first && n.beat <= last));
  let bar = $derived(composer.song.beatsPerBar * ROW);

  export const scrollBy = (pixels: number) => view.scrollBy(0, pixels);

  // Keep the playbar in view.
  $effect(() => {
    if (composer.position === null) return;
    const y = composer.position * ROW;
    if (y < view.scrollTop || y > view.scrollTop + viewHeight - ROW * 2) view.scrollTop = y - ROW;
  });

  function cellAt(e: PointerEvent): Cell & { inside: boolean } {
    const box = view.getBoundingClientRect();
    const pitch = Math.floor((e.clientX - box.left) / col);
    return {
      beat: Math.max(0, Math.floor((e.clientY - box.top + view.scrollTop) / ROW)),
      pitch: clampPitch(pitch),
      inside: pitch >= 0 && pitch <= MAX_PITCH,
    };
  }

  function touch({ beat, pitch }: Cell) {
    if (stroke!.erase) {
      if (noteAt(lane, beat)?.pitch === pitch) composer.removeNote(lane.id, beat, stroke!.gesture);
    } else if (noteAt(lane, beat)?.pitch !== pitch) {
      composer.putNote(lane.id, beat, pitch, stroke!.gesture);
      composer.listen({ laneId: lane.id, beat, pitch });
    }
  }

  function press(e: PointerEvent) {
    const cell = cellAt(e);
    if (!cell.inside || (e.button !== 0 && e.button !== 2)) return;
    view.setPointerCapture(e.pointerId);
    stroke = { erase: e.button === 2, at: cell, gesture: Symbol() };
    // Pressing a note that is already there plays it.
    if (!stroke.erase && noteAt(lane, cell.beat)?.pitch === cell.pitch) composer.listen({ laneId: lane.id, ...pick(cell) });
    touch(cell);
  }

  const pick = ({ beat, pitch }: Cell): Cell => ({ beat, pitch });

  function move(e: PointerEvent) {
    const cell = cellAt(e);
    hover = cell.inside ? cell : null;
    if (!stroke) return;
    // Walk every cell since the last event, so fast strokes leave no gaps.
    const { at } = stroke;
    const steps = Math.max(Math.abs(cell.beat - at.beat), Math.abs(cell.pitch - at.pitch));
    for (let i = 1; i <= steps; i++) {
      const along = (from: number, to: number) => Math.round(from + ((to - from) * i) / steps);
      const next = { beat: along(at.beat, cell.beat), pitch: along(at.pitch, cell.pitch) };
      // Within a beat only the last key counts, so passing over others is silent.
      const last = i === steps || Math.round(at.beat + ((cell.beat - at.beat) * (i + 1)) / steps) !== next.beat;
      if (stroke.erase || last) touch(next);
    }
    stroke.at = cell;
  }

  const end = () => (stroke = null);
</script>

<div
  bind:this={view}
  bind:clientHeight={viewHeight}
  class="view"
  onscroll={() => (scrolled = view.scrollTop)}
  style:width="{col * PITCHES + 16}px"
  role="application"
  aria-label="Notes of {lane.name}, a row per beat"
  onpointerdown={press}
  onpointermove={move}
  onpointerup={end}
  onpointercancel={end}
  onpointerleave={() => (hover = null)}
>
  <div class="sheet" style:width="{col * PITCHES}px" style:height="{rows * ROW}px" style:--row="{ROW}px" style:--bar="{bar}px" style:--col="{col}px">
    {#each { length: PITCHES }, p}
      <i class={{ dark: isBlackKey(p) }} style:left="{p * col}px"></i>
    {/each}
    <div class="lines"></div>

    {#if hover}
      <div class="cell ghost" style:left="{hover.pitch * col}px" style:top="{hover.beat * ROW}px"></div>
    {/if}
    {#each drawn as note (note.beat)}
      <div
        class={['cell note label', { tiny: inst.lowest !== null, playing: composer.beat === note.beat && !lane.muted, small: col < 28 }]}
        style:left="{note.pitch * col}px"
        style:top="{note.beat * ROW}px"
        style:background-image={cssTexture(`block/${inst.texture}`)}
      >
        <span>{noteLabel(inst, note.pitch)}</span>
      </div>
    {/each}

    {#if composer.position !== null}
      <div class="playbar" style:transform="translateY({composer.position * ROW}px)"></div>
    {/if}
  </div>
</div>

<style>
  .view { flex: 1; min-height: 0; overflow: hidden scroll; cursor: crosshair; background: #08080a; }
  .sheet { position: relative; overflow: hidden; }
  i { position: absolute; top: 0; bottom: 0; width: calc(var(--col) - 1px); background: #2b2c32; }
  i.dark { background: #1e1f24; }
  /* A line on every beat and a brighter, thicker one on every bar. */
  .lines {
    position: absolute; inset: 0;
    background:
      linear-gradient(#8f929c 2px, transparent 2px) 0 0 / 100% var(--bar),
      linear-gradient(#43454d 1px, transparent 1px) 0 0 / 100% var(--row);
  }
  .cell { position: absolute; width: calc(var(--col) - 1px); height: var(--row); pointer-events: none; }
  .ghost { background: #ffffff24; }
  .note {
    display: grid; place-content: center; background-size: 32px; background-position: center; background-color: #1b2a30;
    border: 2px solid var(--outline); 
  }
  /* The name stays readable on any block. */
  .note span { padding: 2px 0 2px 2px; background: #000000b8; text-shadow: none; }
  .small span { padding: 1px; font-size: 8px; }
  .playing { border-color: var(--lit); filter: brightness(1.25); }
  .playbar { position: absolute; left: 0; right: 0; top: -1px; height: 3px; background: var(--redstone); pointer-events: none; }
</style>
