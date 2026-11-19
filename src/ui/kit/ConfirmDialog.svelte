<script lang="ts">
  import Button from './Button.svelte';
  import { asking } from './confirm.svelte';

  let question = $derived(asking.question);
</script>

{#if question}
  <dialog {@attach (dialog: HTMLDialogElement) => dialog.showModal()} class="bevel dark label" oncancel={() => question.answer(false)}>
    <h2>{question.title}</h2>
    <p>{question.text}</p>
    <div>
      <Button onclick={() => question.answer(false)}>Annuller</Button>
      <Button tone="red" onclick={() => question.answer(true)}>{question.yes}</Button>
    </div>
  </dialog>
{/if}

<style>
  dialog { width: 360px; padding: 20px; color: inherit; line-height: 1.3; }
  dialog::backdrop { background: #000a; }
  h2 { margin: 0 0 12px; font-size: 20px; font-weight: 400; }
  p { margin: 0 0 20px; color: var(--text-dim); }
  div { display: flex; justify-content: flex-end; gap: 8px; }
</style>
