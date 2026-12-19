// Long songs have thousands of notes, so only those near the view are drawn.

const STEP = 8; // beats; the range moves in steps, not at every pixel

/** The beats to draw for a view showing `first` to `last`, with some to spare. */
export const firstDrawn = (first: number): number => (Math.floor(first / STEP) - 1) * STEP;
export const lastDrawn = (last: number): number => (Math.ceil(last / STEP) + 1) * STEP;
