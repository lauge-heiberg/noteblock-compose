// Draws the app's own pixel art, 16×16 like the game's, into assets/textures.
// Run: npm run textures
// Add --sheet <file.png> to also write every texture enlarged on one picture.

import fs from 'node:fs';
import path from 'node:path';
import { Pixels, SIZE, noise, random, tones } from './pixels.mjs';

const speckle = (seed, size, colors, shares, grit) => {
  const n = noise(seed, size[0], size[1], grit);
  const tone = tones(colors, shares);
  return new Pixels().fill((x, y) => tone(n(x, y)));
};

// ---- the blocks, one per instrument ----

const block = {
  dirt() {
    const t = speckle(3, [3, 2], ['#4f3522', '#67462e', '#7d573a', '#936a48', '#a87d58'], [2, 4, 5, 4, 1.5], 0.5);
    // Pebbles: a light top and a shadow under it.
    for (const [x, y] of [[3, 2], [11, 5], [6, 10], [13, 13]]) {
      t.set(x, y, '#b4a695').set(x + 1, y, '#978a7a').set(x, y + 1, '#6b5f53').set(x + 1, y + 1, '#4a321f');
    }
    return t;
  },

  planks() {
    const t = new Pixels();
    const seams = [11, 3, 13, 6];
    for (let board = 0; board < 4; board++) {
      const y0 = board * 4;
      const grain = noise(20 + board, 6, 1.4, 0.2);
      const tone = tones(['#94713f', '#a88350', '#b8935d', '#c6a26a'], [1.5, 3, 4, 2]);
      for (let y = 0; y < 3; y++) for (let x = 0; x < SIZE; x++) t.set(x, y0 + y, tone(grain(x, y * 4 + board)));
      for (let x = 0; x < SIZE; x++) if (grain(x, 15) > 0.35) t.set(x, y0, '#d2b07a');
      t.rect(0, y0 + 3, SIZE, 1, '#5f4524');
      t.rect(seams[board], y0, 1, 3, '#6d5029').set(seams[board] + 1, y0, '#dcbc88');
      t.set(seams[board] - 2, y0 + 1, '#6d5029').set(seams[board] + 3, y0 + 1, '#6d5029'); // nails
    }
    return t;
  },

  stone() {
    const t = speckle(7, [5, 2], ['#696969', '#767676', '#828282', '#8f8f8f'], [1.5, 4, 5, 2], 0.25);
    // A few cracks, lit from below.
    for (const [x, y, w] of [[2, 4, 4], [9, 9, 5], [12, 2, 3], [4, 13, 4]]) {
      t.rect(x, y, w, 1, '#5b5b5b').rect(x + 1, y + 1, w - 1, 1, '#999999');
    }
    return t;
  },

};

// ---- output ----

const out = path.join(import.meta.dirname, '..', 'assets', 'textures');
const made = [];
for (const [folder, set] of Object.entries({ block })) {
  fs.mkdirSync(path.join(out, folder), { recursive: true });
  for (const [name, draw] of Object.entries(set)) {
    const texture = draw();
    made.push(texture);
    fs.writeFileSync(path.join(out, folder, `${name}.png`), texture.png());
  }
}
console.log(`Tegnede ${made.length} teksturer i assets/textures`);
