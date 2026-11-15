<script lang="ts">
  import { ICONS, type IconName } from './icons';

  let { name, size = 16 }: { name: IconName; size?: number } = $props();

  const path = (mark: string) =>
    ICONS[name].map((row, y) => [...row].map((c, x) => (c === mark ? `M${x} ${y}h1v1h-1z` : '')).join('')).join('');
</script>

<svg viewBox="0 0 8 8" width={size} height={size} shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">
  <path d={path('#')} />
  <path d={path('+')} opacity="0.4" />
</svg>

<style>
  svg { display: block; flex: none; filter: drop-shadow(1px 1px 0 var(--shadow)); }
</style>
