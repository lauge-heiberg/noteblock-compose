// Keys that work anywhere in the app. The letters belong to the piano; see
// ui/roll/computerKeys.ts.

import { composer } from './composer.svelte';

export const isTyping = (e: KeyboardEvent): boolean => e.target instanceof Element && !!e.target.closest('input');
/** A dialog or menu is open, and has the keys. */
export const isBusy = (): boolean => !!document.querySelector('dialog[open], :popover-open');

export function handleShortcut(e: KeyboardEvent): void {
  if (isTyping(e) || isBusy() || e.defaultPrevented) return;
  const action = shortcut(e);
  if (!action) return;
  e.preventDefault();
  action();
}

// Time runs down and pitch rises to the right, in the lanes and the roll alike.
function shortcut(e: KeyboardEvent): (() => void) | undefined {
  if (e.ctrlKey || e.metaKey) {
    const key = e.key.toLowerCase();
    if (key === 'z') return () => (e.shiftKey ? composer.redo() : composer.undo());
    if (key === 'y') return () => composer.redo();
    return undefined;
  }
  switch (e.key) {
    case ' ':
      return e.repeat ? () => {} : () => composer.togglePlay();
    case 'Escape':
      return () => (composer.selected ? composer.deselect() : composer.closeRoll());
  }
  if (!composer.selected) return undefined;
  switch (e.key) {
    case 'ArrowUp':
      return () => composer.stepSelection(-1);
    case 'ArrowDown':
      return () => composer.stepSelection(1);
    case 'ArrowLeft':
      return () => composer.tuneSelection(e.shiftKey ? -12 : -1);
    case 'ArrowRight':
      return () => composer.tuneSelection(e.shiftKey ? 12 : 1);
    case 'Delete':
    case 'Backspace':
      return () => composer.removeSelection();
  }
  return undefined;
}
