<script lang="ts">
  // The value is on the knob. Drag it, press the groove, or use the arrow keys.
  interface Props {
    value: number;
    min: number;
    max: number;
    label: string;
    tip?: string;
    /** Written after the value on the knob. */
    unit?: string;
    tone?: 'stone' | 'orange';
    /** In units. */
    width?: number;
    knob?: number;
    /** `gesture` is the same through one drag. */
    onchange: (value: number, gesture?: symbol) => void;
  }
  let { value, min, max, label, tip, unit = '', tone = 'stone', width = 8, knob = 40, onchange }: Props = $props();

  let track: HTMLElement;
  let part = $derived((value - min) / (max - min));
  let gesture: symbol | null = null;
  let grab = 0; // where on the knob it is held, from its middle

  function set(to: number) {
    const next = Math.min(max, Math.max(min, Math.round(to)));
    if (next !== value) onchange(next, gesture ?? undefined);
  }

  function follow(e: PointerEvent) {
    const left = track.getBoundingClientRect().left + track.clientLeft + knob / 2;
    set(min + ((e.clientX - grab - left) / (track.clientWidth - knob)) * (max - min));
  }

  function press(e: PointerEvent) {
    if (e.button !== 0) return;
    track.setPointerCapture(e.pointerId);
    gesture = Symbol();
    const held = (e.target as Element).closest('.knob')?.getBoundingClientRect();
    grab = held ? e.clientX - (held.left + held.width / 2) : 0;
    if (!held) follow(e);
  }

  function key(e: KeyboardEvent) {
    const page = Math.max(1, Math.round((max - min) / 8));
    const steps: Record<string, number> = {
      ArrowRight: value + 1, ArrowUp: value + 1, ArrowLeft: value - 1, ArrowDown: value - 1,
      PageUp: value + page, PageDown: value - page, Home: min, End: max,
    };
    const to = steps[e.key];
    if (to === undefined) return;
    e.preventDefault();
    e.stopPropagation();
    set(to);
  }
</script>

<div
  bind:this={track}
  class="track bevel sunken slot"
  style:width="calc(var(--u) * {width})"
  role="slider"
  tabindex="0"
  aria-label={label}
  aria-valuemin={min}
  aria-valuemax={max}
  aria-valuenow={value}
  aria-valuetext="{value}{unit ? ` ${unit}` : ''}"
  data-tip={tip}
  onpointerdown={press}
  onpointermove={(e) => gesture && follow(e)}
  onpointerup={() => (gesture = null)}
  onpointercancel={() => (gesture = null)}
  onkeydown={key}
>
  <span class="fill" style:width="calc({knob / 2}px + (100% - {knob}px) * {part})"></span>
  <span class={['knob bevel label', tone]} style:width="{knob}px" style:left="calc((100% - {knob}px) * {part})">
    {value}{#if unit}<small class="tiny">{unit.toUpperCase()}</small>{/if}
  </span>
</div>

<style>
  .track { position: relative; flex: none; height: calc(var(--u) * 2); cursor: pointer; touch-action: none; }
  .fill { position: absolute; left: 2px; top: 12px; height: 4px; background: var(--redstone); }
  .knob { position: absolute; top: 0; bottom: 0; display: flex; align-items: center; justify-content: center; gap: 3px; }
  .track:hover .knob { filter: brightness(1.15); }
</style>
