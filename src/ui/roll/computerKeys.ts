// The computer keyboard as a piano, by the keys' places rather than letters:
// the bottom row and the one above for the low octave, the two on top for the
// high one, blacks above whites.

const CODES = [
  'KeyA', 'KeyZ', 'KeyS', 'KeyX', 'KeyD', 'KeyC', 'KeyV', 'KeyG', 'KeyB', 'KeyH', 'KeyN', 'KeyM', 'KeyK',
  'Comma', 'KeyL', 'Period', 'Semicolon', 'Slash', 'KeyQ', 'Digit2', 'KeyW', 'Digit3', 'KeyE', 'KeyR', 'Digit5',
];
const US: Record<string, string> = { Comma: ',', Period: '.', Semicolon: ';', Slash: '/' };

export const pitchOfKey = (code: string): number | null => {
  const pitch = CODES.indexOf(code);
  return pitch < 0 ? null : pitch;
};

const usLabels = CODES.map((code) => US[code] ?? code.slice(-1));

/** What the keys say: on this keyboard where the browser can tell, else a US one. */
export async function keyLabels(): Promise<string[]> {
  const keyboard = (navigator as { keyboard?: { getLayoutMap?(): Promise<Map<string, string>> } }).keyboard;
  try {
    const layout = await keyboard?.getLayoutMap?.();
    return CODES.map((code, i) => layout?.get(code)?.toUpperCase() ?? usLabels[i]!);
  } catch {
    return usLabels;
  }
}
export const defaultKeyLabels = usLabels;
