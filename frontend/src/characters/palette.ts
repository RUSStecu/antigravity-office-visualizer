export function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.slice(0, 6);
  const n = parseInt(full || '888888', 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function toHex(r: number, g: number, b: number, a?: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const base =
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('');
  if (a !== undefined && a < 255) {
    return base + clamp(a).toString(16).padStart(2, '0');
  }
  return base;
}

export function shadeColor(hex: string, factor: number): string {
  const [r, g, b] = parseHex(hex);
  if (factor >= 1) {
    const t = factor - 1;
    return toHex(r + (255 - r) * t, g + (255 - g) * t, b + (255 - b) * t);
  }
  return toHex(r * factor, g * factor, b * factor);
}

export function mixColor(hexA: string, hexB: string, t: number): string {
  const [r1, g1, b1] = parseHex(hexA);
  const [r2, g2, b2] = parseHex(hexB);
  return toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}
