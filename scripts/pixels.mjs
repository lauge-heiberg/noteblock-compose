// A tiny pixel canvas for the texture script: drawing, noise and PNG output.

import { deflateSync } from 'node:zlib';

export const SIZE = 16;

const rgba = (hex) => {
  const n = hex.replace('#', '');
  const at = (i) => parseInt(n.slice(i, i + 2), 16);
  return [at(0), at(2), at(4), n.length > 6 ? at(6) : 255];
};

export class Pixels {
  constructor(width = SIZE, height = SIZE) {
    this.width = width;
    this.height = height;
    this.data = new Uint8Array(width * height * 4);
  }

  /** Set a pixel; coordinates wrap, so textures tile. */
  set(x, y, hex) {
    if (!hex) return this;
    const { width: w, height: h } = this;
    this.data.set(rgba(hex), ((((y % h) + h) % h) * w + (((x % w) + w) % w)) * 4);
    return this;
  }

  rect(x, y, w, h, hex) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, hex);
    return this;
  }

  /** Colour every pixel by a function of its position. */
  fill(color) {
    for (let y = 0; y < this.height; y++) for (let x = 0; x < this.width; x++) this.set(x, y, color(x, y));
    return this;
  }

  /** Draw rows of characters, each a colour in the palette; others are skipped. */
  art(rows, palette, x0 = 0, y0 = 0) {
    rows.forEach((row, y) => [...row].forEach((c, x) => this.set(x0 + x, y0 + y, palette[c])));
    return this;
  }

  /** Light on the top and left edges, dark on the bottom and right. */
  bevel(light, dark, inset = 0) {
    const a = inset;
    const b = this.width - 1 - inset;
    for (let i = a; i <= b; i++) this.set(i, b, dark).set(b, i, dark);
    for (let i = a; i < b; i++) this.set(i, a, light).set(a, i, light);
    return this;
  }

  scaled(k) {
    const out = new Pixels(this.width * k, this.height * k);
    for (let y = 0; y < out.height; y++) {
      for (let x = 0; x < out.width; x++) {
        const from = (Math.floor(y / k) * this.width + Math.floor(x / k)) * 4;
        out.data.set(this.data.subarray(from, from + 4), (y * out.width + x) * 4);
      }
    }
    return out;
  }

  png() {
    const raw = Buffer.alloc((this.width * 4 + 1) * this.height);
    for (let y = 0; y < this.height; y++) {
      raw.set(this.data.subarray(y * this.width * 4, (y + 1) * this.width * 4), y * (this.width * 4 + 1) + 1);
    }
    const head = Buffer.alloc(13);
    head.writeUInt32BE(this.width, 0);
    head.writeUInt32BE(this.height, 4);
    head.set([8, 6, 0, 0, 0], 8); // 8 bits, RGBA
    return Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk('IHDR', head),
      chunk('IDAT', deflateSync(raw, { level: 9 })),
      chunk('IEND', Buffer.alloc(0)),
    ]);
  }
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  out.set(body, 4);
  out.writeUInt32BE(crc(body), body.length + 4);
  return out;
}

function crc(buf) {
  let c = ~0;
  for (const byte of buf) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return ~c >>> 0;
}

/** Repeatable random numbers, so the textures come out the same every run. */
export function random(seed) {
  let a = seed * 0x9e3779b1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Noise that tiles, from 0 to 1 and spread evenly, as (x, y) => value. Patches
 * are about `sx` by `sy` pixels; `grit` mixes in single-pixel noise.
 */
export function noise(seed, sx, sy = sx, grit = 0.35) {
  const rnd = random(seed);
  const cols = Math.max(1, Math.round(SIZE / sx));
  const rows = Math.max(1, Math.round(SIZE / sy));
  const grid = Array.from({ length: cols * rows }, rnd);
  const value = [];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const gx = (x / SIZE) * cols;
      const gy = (y / SIZE) * rows;
      const [ix, iy] = [Math.floor(gx), Math.floor(gy)];
      const [fx, fy] = [gx - ix, gy - iy];
      const g = (i, j) => grid[(j % rows) * cols + (i % cols)];
      const smooth =
        (g(ix, iy) * (1 - fx) + g(ix + 1, iy) * fx) * (1 - fy) + (g(ix, iy + 1) * (1 - fx) + g(ix + 1, iy + 1) * fx) * fy;
      value.push(smooth * (1 - grit) + rnd() * grit);
    }
  }
  // Rank the values, so each tone of a palette covers the share it is given.
  const order = value.map((_, i) => i).sort((a, b) => value[a] - value[b]);
  const rank = [];
  order.forEach((i, r) => (rank[i] = r / value.length));
  return (x, y) => rank[(((y % SIZE) + SIZE) % SIZE) * SIZE + (((x % SIZE) + SIZE) % SIZE)];
}

/** Pick from tones, dark to light; `shares` weighs how much each one covers. */
export function tones(colors, shares = colors.map(() => 1)) {
  const total = shares.reduce((a, b) => a + b);
  return (v) => {
    let left = v * total;
    for (let i = 0; i < colors.length; i++) if ((left -= shares[i]) < 0) return colors[i];
    return colors.at(-1);
  };
}
