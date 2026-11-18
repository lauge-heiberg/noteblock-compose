// Press and drag along one axis, or just click. Used as `{@attach drag(() => ({...}))}`;
// the options are read afresh at every step, so they never go stale.

const DEAD_ZONE = 6; // pixels to move before a click becomes a drag

export interface Drag {
  axis: 'x' | 'y';
  /** The value when the drag starts, handed back to every move. */
  from: () => number;
  /** `distance` is in pixels, right or down; `gesture` is the same through one drag. */
  move: (from: number, distance: number, gesture: symbol) => void;
  click?: () => void;
}

export const drag = (options: () => Drag) => (node: HTMLElement) => {
  function press(down: PointerEvent) {
    if (down.button !== 0 || (down.target as Element).closest('input')) return;
    down.preventDefault();
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    const { axis, from: start } = options();
    const from = start();
    const gesture = Symbol();
    let dragging = false;

    // On the window, so the drag goes on when the pointer leaves the element.
    const controller = new AbortController();
    const { signal } = controller;
    const end = (clicked: boolean) => {
      controller.abort();
      document.body.classList.remove('drag-x', 'drag-y');
      if (clicked && !dragging) options().click?.();
    };
    window.addEventListener(
      'pointermove',
      (e) => {
        const distance = axis === 'x' ? e.clientX - down.clientX : e.clientY - down.clientY;
        if (!dragging && Math.abs(distance) < DEAD_ZONE) return;
        dragging = true;
        document.body.classList.add(`drag-${axis}`);
        options().move(from, distance, gesture);
      },
      { signal },
    );
    window.addEventListener('pointerup', () => end(true), { signal });
    window.addEventListener('pointercancel', () => end(false), { signal });
  }

  // Enter on a focused button: a click without a pointer.
  const click = (e: MouseEvent) => e.detail === 0 && options().click?.();

  node.addEventListener('pointerdown', press);
  node.addEventListener('click', click);
  return () => {
    node.removeEventListener('pointerdown', press);
    node.removeEventListener('click', click);
  };
};
