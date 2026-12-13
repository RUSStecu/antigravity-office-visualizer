import type { AgentState, AvatarConfig, Direction, SpriteData } from '../core/types';
import { shadeColor } from './palette';

export const CHAR_W = 22;
export const CHAR_H = 34;

const spriteSheetCache = new Map<string, SpriteData>();

function createEmptyGrid(): SpriteData {
  return Array.from({ length: CHAR_H }, () => Array<string>(CHAR_W).fill(''));
}

function setPx(grid: SpriteData, x: number, y: number, color: string): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (iy >= 0 && iy < CHAR_H && ix >= 0 && ix < CHAR_W && color) {
    grid[iy][ix] = color;
  }
}

function fillRect(
  grid: SpriteData,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      setPx(grid, x + dx, y + dy, color);
    }
  }
}

function addOutline(grid: SpriteData, outlineColor: string): SpriteData {
  const out = grid.map((row) => [...row]);
  const dirs = [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0],
  ];
  for (let y = 0; y < CHAR_H; y++) {
    for (let x = 0; x < CHAR_W; x++) {
      if (grid[y][x] !== '') continue;
      for (const [dx, dy] of dirs) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < CHAR_W && ny >= 0 && ny < CHAR_H && grid[ny][nx] !== '') {
          out[y][x] = outlineColor;
          break;
        }
      }
    }
  }
  return out;
}

export function getCharacterFrameSprite(
  avatar: AvatarConfig,
  state: AgentState,
  dir: Direction,
  frame: number,
  isBlinking = false,
): SpriteData {
  const key = `pl22|${avatar.skin}|${avatar.hair}|${avatar.hairStyle}|${avatar.outfit}|${avatar.pants}|${avatar.accessory}|${state}|${dir}|${frame}|${isBlinking ? 1 : 0}`;
  const cached = spriteSheetCache.get(key);
  if (cached) return cached;

  const raw = createEmptyGrid();
  const skin = avatar.skin || '#eab68a';
  const skinShade = shadeColor(skin, 0.86);
  const hair = avatar.hair || '#1f2937';
  const hairHi = shadeColor(hair, 1.24);
  const hairShade = shadeColor(hair, 0.72);
  const outfit = avatar.outfit || '#2563eb';
  const outfitHi = shadeColor(outfit, 1.18);
  const outfitShade = shadeColor(outfit, 0.78);
  const pants = avatar.pants || '#1e293b';
  const pantsShade = shadeColor(pants, 0.78);
  const shoe = '#2a1c14';
  const outline = '#2d1c16';

  const isSeated = state === 'working' || state === 'rest' || state === 'gaming';
  const walkPhase = state === 'walking' ? frame % 4 : 0;
  const bobY =
    state === 'walking'
      ? walkPhase === 1 || walkPhase === 3
        ? -1
        : 0
      : state === 'working' && frame % 2 === 1
        ? 1
        : 0;

  const headY = (isSeated ? 6 : 4) + bobY;
  const bodyY = headY + 11;
  const legY = bodyY + 9;

  // ── 1. Legs & Shoes ──────────────────────────────────────────────────────
  if (isSeated) {
    fillRect(raw, 7, legY, 8, 4, pants);
    fillRect(raw, 7, legY + 3, 3, 2, shoe);
    fillRect(raw, 12, legY + 3, 3, 2, shoe);
  } else if (state === 'walking') {
    const leftOffset = walkPhase === 1 ? -1 : walkPhase === 3 ? 1 : 0;
    const rightOffset = walkPhase === 1 ? 1 : walkPhase === 3 ? -1 : 0;
    fillRect(raw, 7, legY, 3, 6 + leftOffset, pants);
    fillRect(raw, 12, legY, 3, 6 + rightOffset, pantsShade);
    fillRect(raw, 7, legY + 5 + leftOffset, 3, 2, shoe);
    fillRect(raw, 12, legY + 5 + rightOffset, 3, 2, shoe);
  } else {
    fillRect(raw, 7, legY, 3, 6, pants);
    fillRect(raw, 12, legY, 3, 6, pantsShade);
    fillRect(raw, 7, legY + 6, 3, 2, shoe);
    fillRect(raw, 12, legY + 6, 3, 2, shoe);
  }

  // ── 2. Torso & Arms ──────────────────────────────────────────────────────
  fillRect(raw, 6, bodyY, 10, 9, outfit);
  fillRect(raw, 6, bodyY, 10, 2, outfitHi);
  fillRect(raw, 13, bodyY + 2, 3, 7, outfitShade);
  fillRect(raw, 9, bodyY, 4, 2, '#f8fafc');
  fillRect(raw, 10, bodyY + 2, 2, 3, shadeColor(outfit, 0.65));

  if (state === 'working') {
    const armShift = frame % 2 === 0 ? 0 : -1;
    fillRect(raw, 4, bodyY + 2, 2, 4, outfit);
    fillRect(raw, 16, bodyY + 2, 2, 4, outfitShade);
    fillRect(raw, 4, bodyY + 6 + armShift, 2, 2, skin);
    fillRect(raw, 16, bodyY + 6 - armShift, 2, 2, skin);
  } else if (state === 'coffee') {
    fillRect(raw, 4, bodyY + 2, 2, 5, outfit);
    fillRect(raw, 4, bodyY + 7, 2, 2, skin);
    fillRect(raw, 16, bodyY + 2, 2, 4, outfitShade);
    fillRect(raw, 17, bodyY + 4, 2, 2, skin);
    fillRect(raw, 17, bodyY + 1, 3, 3, '#f8fafc');
    fillRect(raw, 17, bodyY + 1, 3, 1, '#92400e');
  } else if (state === 'gaming') {
    fillRect(raw, 4, bodyY + 2, 2, 4, outfit);
    fillRect(raw, 16, bodyY + 2, 2, 4, outfitShade);
    fillRect(raw, 6, bodyY + 5, 2, 2, skin);
    fillRect(raw, 14, bodyY + 5, 2, 2, skin);
    fillRect(raw, 7, bodyY + 5, 8, 3, '#1e293b');
    setPx(raw, 8, bodyY + 6, '#38bdf8');
    setPx(raw, 13, bodyY + 6, '#ec4899');
  } else if (state === 'walking') {
    const swing = walkPhase === 1 ? 1 : walkPhase === 3 ? -1 : 0;
    fillRect(raw, 4, bodyY + 2 + swing, 2, 5, outfit);
    fillRect(raw, 4, bodyY + 7 + swing, 2, 2, skin);
    fillRect(raw, 16, bodyY + 2 - swing, 2, 5, outfitShade);
    fillRect(raw, 16, bodyY + 7 - swing, 2, 2, skin);
  } else {
    fillRect(raw, 4, bodyY + 2, 2, 5, outfit);
    fillRect(raw, 4, bodyY + 7, 2, 2, skin);
    fillRect(raw, 16, bodyY + 2, 2, 5, outfitShade);
    fillRect(raw, 16, bodyY + 7, 2, 2, skin);
  }

  // ── 3. Head & Face (10x10 rounded head) ──────────────────────────────────
  fillRect(raw, 6, headY + 1, 10, 9, skin);
  fillRect(raw, 7, headY, 8, 1, skin);
  fillRect(raw, 6, headY + 9, 10, 1, skinShade);

  if (dir !== 'up') {
    const eyeShift = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    const eyeY = headY + 5;
    if (isBlinking) {
      fillRect(raw, 8 + eyeShift, eyeY + 1, 2, 1, '#1e293b');
      fillRect(raw, 12 + eyeShift, eyeY + 1, 2, 1, '#1e293b');
    } else {
      fillRect(raw, 8 + eyeShift, eyeY, 2, 2, '#1e293b');
      fillRect(raw, 12 + eyeShift, eyeY, 2, 2, '#1e293b');
      setPx(raw, 8 + eyeShift, eyeY, '#ffffff');
      setPx(raw, 12 + eyeShift, eyeY, '#ffffff');
      setPx(raw, 7 + eyeShift, eyeY + 2, '#fda4af');
      setPx(raw, 14 + eyeShift, eyeY + 2, '#fda4af');
    }
  }

  // ── 4. Hair Styles ───────────────────────────────────────────────────────
  const style = avatar.hairStyle || 'short_fade';
  if (style === 'hijab') {
    fillRect(raw, 6, headY - 1, 10, 4, hair);
    fillRect(raw, 5, headY + 2, 2, 8, hairShade);
    fillRect(raw, 15, headY + 2, 2, 8, hairShade);
    fillRect(raw, 6, headY + 9, 10, 2, hair);
    fillRect(raw, 8, headY, 6, 1, hairHi);
  } else if (style === 'bob') {
    fillRect(raw, 6, headY - 1, 10, 4, hair);
    fillRect(raw, 5, headY + 2, 2, 7, hairShade);
    fillRect(raw, 15, headY + 2, 2, 7, hair);
    fillRect(raw, 8, headY, 6, 1, hairHi);
  } else if (style === 'ponytail') {
    fillRect(raw, 6, headY - 1, 10, 4, hair);
    fillRect(raw, 8, headY, 6, 1, hairHi);
    fillRect(raw, 16, headY + 3, 2, 6, hairShade);
    setPx(raw, 15, headY + 3, '#f43f5e');
  } else if (style === 'pompadour') {
    fillRect(raw, 6, headY - 3, 10, 5, hair);
    fillRect(raw, 8, headY - 3, 6, 2, hairHi);
    fillRect(raw, 5, headY + 1, 1, 4, hairShade);
    fillRect(raw, 16, headY + 1, 1, 4, hairShade);
  } else if (style === 'executive') {
    fillRect(raw, 6, headY - 1, 10, 4, hair);
    fillRect(raw, 8, headY - 1, 5, 1, hairHi);
    fillRect(raw, 5, headY + 2, 1, 3, hairShade);
    fillRect(raw, 16, headY + 2, 1, 3, hairShade);
  } else {
    fillRect(raw, 6, headY - 1, 10, 4, hair);
    fillRect(raw, 8, headY - 1, 6, 1, hairHi);
    fillRect(raw, 5, headY + 2, 1, 3, hairShade);
    fillRect(raw, 16, headY + 2, 1, 3, hairShade);
  }

  if (dir === 'up') {
    fillRect(raw, 6, headY + 1, 10, 8, hair);
    fillRect(raw, 8, headY + 1, 6, 2, hairHi);
  }

  // ── 5. Accessories ───────────────────────────────────────────────────────
  if (dir !== 'up') {
    const acc = avatar.accessory || 'none';
    if (acc === 'glasses' || acc === 'round_glasses') {
      const frameCol = acc === 'round_glasses' ? '#fbbf24' : '#334155';
      const lensCol = '#bae6fd';
      fillRect(raw, 7, headY + 4, 3, 3, frameCol);
      setPx(raw, 8, headY + 5, lensCol);
      setPx(raw, 10, headY + 5, frameCol);
      fillRect(raw, 11, headY + 4, 3, 3, frameCol);
      setPx(raw, 12, headY + 5, lensCol);
    } else if (acc === 'headset' || acc === 'mic_headset') {
      fillRect(raw, 6, headY - 1, 10, 1, '#38bdf8');
      fillRect(raw, 5, headY + 4, 1, 3, '#0284c7');
      fillRect(raw, 16, headY + 4, 1, 3, '#0284c7');
      if (acc === 'mic_headset') {
        fillRect(raw, 14, headY + 8, 2, 1, '#f97316');
      }
    } else if (acc === 'badge') {
      fillRect(raw, 8, bodyY + 3, 2, 2, '#facc15');
    }
  }

  const outlined = addOutline(raw, outline);

  for (let x = 6; x < 16; x++) {
    if (outlined[CHAR_H - 1][x] === '') {
      outlined[CHAR_H - 1][x] = '#0f172a40';
    }
  }

  spriteSheetCache.set(key, outlined);
  return outlined;
}
