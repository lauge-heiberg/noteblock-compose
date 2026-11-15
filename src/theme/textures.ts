// The pixel art in assets/textures by name, as addresses the build knows.

const urls = import.meta.glob<string>('../../assets/textures/**/*.png', { query: '?url', import: 'default', eager: true });

/** For example texture('block/gold'). */
export function texture(name: string): string {
  const url = urls[`../../assets/textures/${name}.png`];
  if (!url) throw new Error(`No texture named ${name}`);
  return url;
}

export const cssTexture = (name: string): string => `url("${texture(name)}")`;
