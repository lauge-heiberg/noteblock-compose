<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  interface Props extends HTMLButtonAttributes {
    tone?: 'stone' | 'dark' | 'green' | 'red' | 'orange';
    /** As wide as it is tall, for an icon. */
    square?: boolean;
    /** The tooltip; also the name of a button that only shows an icon. */
    tip?: string;
    children: Snippet;
  }
  let { tone = 'stone', square = false, tip, children, ...rest }: Props = $props();
</script>

<button type="button" class={['bevel label', tone, { square }]} data-tip={tip} aria-label={square ? tip?.split('\n')[0] : undefined} {...rest}>
  {@render children()}
</button>

<style>
  button {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px; flex: none;
    height: calc(var(--u) * 2); padding: 0 12px; white-space: nowrap; cursor: pointer;
  }
  .square { width: calc(var(--u) * 2); padding: 0; }
  button:hover { filter: brightness(1.15); }
  button:active {
    padding-top: 2px;
    box-shadow: inset 2px 2px 0 var(--lo), inset -2px -2px 0 var(--hi);
  }
</style>
