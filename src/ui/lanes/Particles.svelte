<script lang="ts">
  // The note that floats up from a note block when it plays, coloured by pitch
  // like in the game: green at both ends, through red and blue between.
  import { composer } from '../../app/composer.svelte';
  import { MAX_PITCH } from '../../core/instruments';
  import Icon from '../kit/Icon.svelte';
  import { yOf } from './scale';

  let { laneId }: { laneId: string } = $props();

  let notes = $state<{ id: number; y: number; color: string; drift: number }[]>([]);
  let count = 0;

  function color(pitch: number): string {
    const wave = (shift: number) => Math.max(0, Math.sin((pitch / MAX_PITCH + shift) * Math.PI * 2) * 0.65 + 0.35);
    return `rgb(${[0, 1 / 3, 2 / 3].map((s) => Math.round(wave(s) * 255)).join(' ')})`;
  }

  $effect(() =>
    composer.onSound((sound) => {
      if (sound.laneId !== laneId || sound.beat === undefined) return;
      notes.push({ id: count++, y: yOf(sound.beat), color: color(sound.pitch), drift: Math.random() * 16 - 8 });
    }),
  );
</script>

{#each notes as note (note.id)}
  <span
    style:top="{note.y}px"
    style:color={note.color}
    style:--drift="{note.drift}px"
    onanimationend={() => (notes = notes.filter((n) => n.id !== note.id))}
  >
    <Icon name="note" size={24} />
  </span>
{/each}

<style>
  span { position: absolute; left: 50%; margin: -20px 0 0 -12px; z-index: 2; pointer-events: none; animation: rise 1.4s ease-out forwards; }
  @keyframes rise {
    from { transform: translateY(12px); }
    60% { opacity: 1; }
    to { transform: translate(var(--drift), -28px); opacity: 0; }
  }
</style>
