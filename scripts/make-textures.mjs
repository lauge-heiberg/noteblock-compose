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

  sand() {
    const t = speckle(11, [4, 2], ['#c9b886', '#d8c998', '#e2d5a8', '#ece1ba'], [2, 5, 6, 2], 0.45);
    for (const [x, y] of [[2, 3], [10, 1], [6, 7], [13, 9], [4, 12], [9, 14]]) t.set(x, y, '#b39f6c').set(x + 1, y, '#f5edcf');
    return t;
  },

  glass() {
    const t = new Pixels().fill(() => '#cfeef51c');
    t.bevel('#e6f8fb', '#9cc6d2');
    t.set(0, 15, '#c4e4ec').set(15, 0, '#c4e4ec');
    for (const [x, y, n] of [[3, 7, 4], [4, 8, 2], [9, 12, 3], [2, 4, 2]]) {
      for (let i = 0; i < n; i++) t.set(x + i, y - i, '#ffffffc0');
    }
    return t;
  },

  wool() {
    // Knitted: rows of small V stitches.
    const soft = noise(17, 5, 5, 0.3);
    return new Pixels().fill((x, y) => {
      const v = (y + (x % 4 < 2 ? x % 2 : 1 - (x % 2))) % 4;
      const base = ['#ffffff', '#f1f3f3', '#dfe3e4', '#c9ced1'][v];
      return soft(x, y) > 0.86 ? '#d5dadc' : base;
    });
  },

  clay() {
    const t = speckle(23, [6, 3], ['#8f96a5', '#9aa1b0', '#a4abb9', '#aeb5c2'], [1.5, 4, 5, 2], 0.18);
    for (const [x, y, w] of [[1, 5, 5], [8, 11, 6], [10, 3, 4]]) t.rect(x, y, w, 1, '#868d9d');
    return t;
  },

  gold() {
    return metal({
      edge: ['#fff6a8', '#b1791c'],
      inner: ['#f7d74a', '#e3b52c'],
      body: ['#e9bf33', '#f3cf43', '#fbe264', '#fff4a0'],
      seed: 31,
    });
  },

  ice() {
    const t = speckle(37, [5, 5], ['#7ba6ee', '#8bb3f5', '#9bc0fa', '#acccfd'], [2, 4, 4, 1.5], 0.12);
    const crack = [[0, 5], [1, 5], [2, 4], [3, 4], [4, 3], [5, 3], [6, 2], [7, 1], [8, 0]];
    for (const [x, y] of crack) t.set(x, y, '#dcebff').set(x + 7, y + 8, '#dcebff').set(x + 7, y + 9, '#6c97e2');
    for (const [x, y] of [[4, 9], [5, 10], [5, 11], [12, 3], [13, 4]]) t.set(x, y, '#c6dcff');
    return t;
  },

  bone() {
    const t = new Pixels();
    const n = noise(41, 1.4, 6, 0.2);
    const tone = tones(['#cfc7a6', '#dcd5b8', '#e8e3cb', '#f3efdd'], [2, 4, 5, 3]);
    t.fill((x, y) => tone(n(x, y)));
    for (const x of [4, 11]) t.rect(x, 0, 1, SIZE, '#bdb48f').rect(x + 1, 0, 1, SIZE, '#f8f5e8');
    // Hollows in the bone.
    for (const [x, y] of [[1, 3], [7, 8], [13, 4], [2, 12], [13, 13]]) t.rect(x, y, 2, 1, '#a79d78').rect(x, y + 1, 2, 1, '#8f8563');
    return t;
  },

  iron() {
    const t = new Pixels();
    const n = noise(43, 7, 1.2, 0.15);
    // Stacked bars, each lit along its top.
    t.fill((x, y) => ['#f4f4f4', '#e2e2e2', '#d6d6d6', '#bcbcbc'][y % 4]);
    t.fill((x, y) => (n(x, y) > 0.8 && y % 4 !== 3 ? '#ebebeb' : n(x, y) < 0.12 && y % 4 !== 0 ? '#cbcbcb' : null));
    return t.bevel('#ffffff', '#8f8f8f');
  },

  soul_sand() {
    const t = speckle(47, [3, 3], ['#3b2c22', '#4a382b', '#594435', '#695141'], [2, 4, 4, 2], 0.45);
    // Faces pressed into the sand.
    const face = ['.lll.', 'loool', 'ldldl', 'ooooo', '.ddd.', '.odo.'];
    const p = { l: '#7d6350', o: '#51402f', d: '#1f1610' };
    return t.art(face, p, 1, 1).art(face, p, 9, 8);
  },

  pumpkin() {
    const n = noise(53, 2, 5, 0.3);
    // Rounded ribs, dark in the grooves.
    const shade = { 0: '#a3520f', 1: '#cc6d17', 2: '#e07d1f', 3: '#ec9233' };
    const ribs = '0123210123321012';
    const t = new Pixels().fill((x, y) => {
      const c = shade[ribs[x]];
      return n(x, y) > 0.88 ? '#f4a94c' : n(x, y) < 0.08 ? '#c1660f' : c;
    });
    t.rect(0, 0, SIZE, 1, '#b8620f').rect(0, 15, SIZE, 1, '#8a430b');
    for (const x of [3, 8, 14]) t.rect(x, 0, 2, 1, '#7f9a36').set(x, 1, '#5f7a27');
    return t;
  },

  emerald() {
    // A cut gem: facets stepping in to a bright table.
    const rings = ['#0f7a38', '#1fae52', '#35d672', '#22bd5c', '#3fe384'];
    const t = new Pixels().fill((x, y) => {
      const d = Math.min(x, y, 15 - x, 15 - y);
      return rings[Math.min(4, Math.floor(d / 1.5))];
    });
    for (let i = 0; i < 6; i++) t.set(i, i, '#8af5b4').set(15 - i, 15 - i, '#0b6a2f').set(15 - i, i, '#2dc768').set(i, 15 - i, '#17914a');
    t.rect(1, 0, 14, 1, '#6cf0a0').rect(0, 1, 1, 14, '#55e58d').rect(1, 15, 15, 1, '#0a5c29').rect(15, 1, 1, 14, '#0a5c29');
    for (const [x, y] of [[7, 6], [6, 7], [8, 5]]) t.set(x, y, '#d8ffe6');
    return t.set(9, 9, '#c0fbd6').set(10, 8, '#9bf5bd');
  },

  hay() {
    const n = noise(59, 1.2, 5, 0.35);
    const tone = tones(['#8a6a0c', '#b08d14', '#cba823', '#e0c23f', '#efd968'], [1.5, 3, 4, 3, 1.5]);
    const t = new Pixels().fill((x, y) => tone(n(x, y)));
    for (const y of [3, 11]) {
      for (let x = 0; x < SIZE; x++) {
        t.set(x, y, x % 3 ? '#b2432a' : '#c95a3b').set(x, y + 1, x % 3 ? '#83291a' : '#963525').set(x, y + 2, '#6b5108');
      }
    }
    return t;
  },

  glowstone() {
    const n = noise(61, 3.2, 3.2, 0.12);
    const tone = tones(['#5e3d1b', '#8a5e29', '#c08a3a', '#ecc067', '#ffe39a', '#fffbe0'], [2, 3, 3, 3.5, 3, 2]);
    return new Pixels().fill((x, y) => tone(n(x, y)));
  },

  copper: () => copper(['#a24f38', '#bd634a', '#d07a5d', '#e59a7c'], null, 0),
  copper_exposed: () => copper(['#8a6350', '#a07864', '#b28d78', '#c8a893'], ['#75907a', '#8aa58c'], 0.22),
  copper_weathered: () => copper(['#4f7a58', '#649168', '#7ba67b', '#97bd92'], ['#8f7a5a', '#a28c68'], 0.16),
  copper_oxidized: () => copper(['#357c67', '#459279', '#58a98d', '#7cc4a8'], ['#63b89b', '#3f8a72'], 0.25),
};

/** A polished block of metal: a frame, and light falling across the plate. */
function metal({ edge, inner, body, seed }) {
  const n = noise(seed, 6, 6, 0.2);
  const t = new Pixels().fill((x, y) => {
    const band = (((x + y) % 11) + 11) % 11;
    if (band === 3 || band === 4) return body[3];
    if (band === 2 || band === 5) return body[2];
    return n(x, y) > 0.55 ? body[1] : body[0];
  });
  return t.bevel(edge[0], edge[1]).bevel(inner[1], inner[0], 1);
}

/** Four riveted plates; `spots` of verdigris (or bare metal) cover a share. */
function copper([dark, mid, base, light], spots, share) {
  const n = noise(67, 5, 5, 0.25);
  const patches = noise(71, 3.4, 3.4, 0.2);
  const t = new Pixels().fill((x, y) => {
    const [px, py] = [x % 8, y % 8];
    if (px === 7 || py === 7) return dark;
    if (px === 0 || py === 0) return light;
    if (spots && patches(x, y) < share) return spots[patches(x, y) < share / 2 ? 1 : 0];
    return n(x, y) > 0.6 ? base : mid;
  });
  for (const x of [2, 5, 10, 13]) for (const y of [2, 5, 10, 13]) if ((x + y) % 2) t.set(x, y, light).set(x, y + 1, dark);
  return t;
}

// ---- redstone ----

const redstone = {
  /** The note block: a wooden case around a dark front, where the note is written. */
  noteblock() {
    const n = noise(73, 5, 1.5, 0.3);
    const wood = tones(['#5d3a26', '#6f4730', '#80553a', '#926547'], [2, 4, 4, 2]);
    const front = tones(['#33201a', '#3b261e', '#432c23'], [2, 4, 2]);
    const t = new Pixels().fill((x, y) => (Math.min(x, y, 15 - x, 15 - y) < 2 ? wood(n(x, y)) : front(n(y, x))));
    t.bevel('#ab7d5a', '#3f2517').bevel('#2a1710', '#8a5e42', 2);
    for (const [x, y] of [[1, 1], [14, 1], [1, 14], [14, 14]]) t.set(x, y, '#d9b45a');
    return t;
  },

  /** The app's own icon: a note block with a note on it. */
  logo() {
    const note = ['..##..', '..#.#.', '..#..#', '..#...', '###...', '###...', '.#....'];
    return redstone.noteblock().art(note, { '#': '#3a1408' }, 6, 5).art(note, { '#': '#ffb347' }, 5, 4);
  },

  /** A line of dust running down, on see-through ground. */
  dust() {
    const rnd = random(79);
    const t = new Pixels();
    const tone = tones(['#a01208', '#cc1c0e', '#ee3a22', '#ff6a4a'], [2, 4, 4, 1.5]);
    for (let y = 0; y < SIZE; y++) {
      const left = rnd() < 0.3 ? 5 : 6;
      const right = rnd() < 0.3 ? 10 : 9;
      for (let x = left; x <= right; x++) t.set(x, y, tone(rnd()));
      if (rnd() < 0.3) t.set(rnd() < 0.5 ? 4 : 11, y, '#a01208c0');
      if (rnd() < 0.15) t.set(rnd() < 0.5 ? 3 : 12, y, '#a0120880');
    }
    return t;
  },

  /** The line's input: a button on a stone plate. */
  input() {
    const t = speckle(83, [5, 3], ['#6d6d6d', '#7a7a7a', '#878787'], [1, 3, 2], 0.3).bevel('#a6a6a6', '#4c4c4c');
    t.rect(4, 3, 8, 6, '#2e2e2e').rect(4, 3, 7, 5, '#b9b9b9').rect(5, 4, 6, 4, '#9a9a9a').rect(5, 7, 6, 1, '#777777');
    // An arrow: the signal leaves downward.
    return t.art(['ddddd', '.ddd.', '..d..'], { d: '#e02812' }, 5, 11).art(['ddddd'], { d: '#ff5a3c' }, 5, 10);
  },
};

/** A repeater passing its signal down; the upper torch moves up with the delay. */
function repeater(clicks) {
  const t = speckle(89, [6, 4], ['#969696', '#a2a2a2', '#adadad'], [1, 4, 3], 0.25).bevel('#cdcdcd', '#6a6a6a');
  t.rect(7, 2, 2, 12, '#6e0d06').rect(7, 2, 1, 12, '#a3170c');
  const torch = (y) => {
    t.rect(6, y, 4, 4, '#5d5d5d').rect(6, y, 3, 3, '#ff7d5a').rect(7, y + 1, 2, 2, '#ffd9c4').set(6, y + 3, '#8f1a0e').set(9, y, '#8f1a0e');
  };
  torch(11);
  torch(9 - clicks * 2);
  return t;
}
for (const n of [1, 2, 3, 4]) redstone[`repeater_${n}`] = () => repeater(n);

// ---- surfaces of the interface, all low in contrast so text stays readable ----

const surface = (seed, colors, size = [4, 2]) => speckle(seed, size, colors, [2, 4, 4, 2], 0.45);

const gui = {
  stone: () => surface(101, ['#5f6166', '#66686e', '#6d6f75', '#74767c']),
  dark: () => surface(103, ['#26272b', '#2a2b30', '#2e2f34', '#323339']),
  green: () => surface(107, ['#3f7a2f', '#458434', '#4b8d39', '#52973f']),
  red: () => surface(109, ['#b12a1e', '#bd3023', '#c83729', '#d23f30']),
  orange: () => surface(113, ['#cf8420', '#da8f28', '#e49a31', '#eda43b']),
  slot: () => surface(127, ['#17181b', '#1a1b1e', '#1d1e22', '#202125']),

  /** Behind everything: deep, dark bricks. */
  deepslate() {
    const n = noise(131, 4, 2, 0.4);
    const tone = tones(['#1d1d21', '#222226', '#27272c', '#2c2c32'], [2, 4, 4, 1.5]);
    return new Pixels().fill((x, y) => {
      const row = Math.floor(y / 8);
      const bx = (x + row * 4) % 8;
      if (y % 8 === 7 || bx === 7) return '#131316';
      if (y % 8 === 0 || bx === 0) return '#34343b';
      return tone(n(x, y));
    });
  },

  /** The bars: dark wooden boards. */
  wood() {
    const t = new Pixels();
    for (let board = 0; board < 2; board++) {
      const grain = noise(137 + board, 7, 1.3, 0.2);
      const tone = tones(['#2f2014', '#372617', '#3e2b1b', '#46321f'], [2, 4, 4, 1.5]);
      for (let y = 0; y < 8; y++) for (let x = 0; x < SIZE; x++) t.set(x, board * 8 + y, tone(grain(x, y)));
      t.rect(0, board * 8, SIZE, 1, '#4f3924').rect(0, board * 8 + 7, SIZE, 1, '#1e140c');
    }
    t.rect(4, 0, 1, 8, '#1e140c').rect(12, 8, 1, 8, '#1e140c');
    return t;
  },

  /** Piano keys: quartz and blackstone. */
  quartz: () => surface(139, ['#e6e2db', '#eae7e1', '#eeebe6', '#f2f0eb'], [2, 7]),
  blackstone: () => surface(149, ['#1d1b20', '#232127', '#29262d', '#302d35'], [3, 5]),
};

// ---- output ----

const out = path.join(import.meta.dirname, '..', 'assets', 'textures');
const made = [];
for (const [folder, set] of Object.entries({ block, redstone, gui })) {
  fs.mkdirSync(path.join(out, folder), { recursive: true });
  for (const [name, draw] of Object.entries(set)) {
    const texture = draw();
    made.push(texture);
    fs.writeFileSync(path.join(out, folder, `${name}.png`), texture.png());
  }
}
console.log(`Tegnede ${made.length} teksturer i assets/textures`);

const sheetAt = process.argv.indexOf('--sheet');
if (sheetAt > 0) {
  const [k, cols, gap] = [7, 9, 12];
  const step = SIZE * k + gap;
  const sheet = new Pixels(cols * step + gap, Math.ceil(made.length / cols) * step + gap).fill(() => '#3a4a5a');
  made.forEach((t, i) => {
    const big = t.scaled(k);
    const [x0, y0] = [gap + (i % cols) * step, gap + Math.floor(i / cols) * step];
    for (let y = 0; y < big.height; y++) {
      for (let x = 0; x < big.width; x++) {
        const from = (y * big.width + x) * 4;
        const to = ((y0 + y) * sheet.width + x0 + x) * 4;
        const a = big.data[from + 3] / 255;
        for (let c = 0; c < 3; c++) sheet.data[to + c] = big.data[from + c] * a + sheet.data[to + c] * (1 - a);
      }
    }
  });
  fs.writeFileSync(process.argv[sheetAt + 1], sheet.png());
}
