import type { SpriteData } from '../../core/types';

const zoomCaches = new Map<number, WeakMap<SpriteData, HTMLCanvasElement>>();
const outlineCaches = new Map<string, WeakMap<SpriteData, SpriteData>>();

/**
 * Generates a 1px solid outline SpriteData (2px larger in each dimension)
 * around all opaque pixels of a sprite (used for crisp hover/selection highlight).
 */
export function getOutlineSprite(sprite: SpriteData, outlineColor = '#FFFFFF'): SpriteData {
  let colorMap = outlineCaches.get(outlineColor);
  if (!colorMap) {
    colorMap = new WeakMap();
    outlineCaches.set(outlineColor, colorMap);
  }
  const cached = colorMap.get(sprite);
  if (cached) return cached;

  const rows = sprite.length;
  const cols = sprite[0]?.length ?? 0;
  const outline: string[][] = Array.from({ length: rows + 2 }, () =>
    new Array<string>(cols + 2).fill(''),
  );

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = sprite[r][c];
      // Skip empty or semi-transparent shadow pixels
      if (!px || px.length === 9) continue;
      const er = r + 1;
      const ec = c + 1;
      if (outline[er - 1][ec] === '') outline[er - 1][ec] = outlineColor;
      if (outline[er + 1][ec] === '') outline[er + 1][ec] = outlineColor;
      if (outline[er][ec - 1] === '') outline[er][ec - 1] = outlineColor;
      if (outline[er][ec + 1] === '') outline[er][ec + 1] = outlineColor;
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = sprite[r][c];
      if (px && px.length !== 9) {
        outline[r + 1][c + 1] = '';
      }
    }
  }

  colorMap.set(sprite, outline);
  return outline;
}

/**
 * Compiles a SpriteData hex-grid into an offscreen HTMLCanvasElement at an exact
 * integer pixel scale with imageSmoothingEnabled = false.
 */
export function getCachedSprite(sprite: SpriteData, scale = 1): HTMLCanvasElement {
  const intScale = Math.max(1, Math.round(scale));
  let cache = zoomCaches.get(intScale);
  if (!cache) {
    cache = new WeakMap();
    zoomCaches.set(intScale, cache);
  }

  const cached = cache.get(sprite);
  if (cached) return cached;

  const rows = sprite.length;
  const cols = sprite[0]?.length ?? 0;
  const canvas = document.createElement('canvas');
  canvas.width = cols * intScale;
  canvas.height = rows * intScale;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const color = sprite[r][c];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(c * intScale, r * intScale, intScale, intScale);
      }
    }
  }

  cache.set(sprite, canvas);
  return canvas;
}
