"""Convert HQ background and 20 furniture items to true 1x native pixel art
using 0x0funky/agent-sprite-forge's forge_hibit pipeline (majority-vote
mode downsample, OKLab/k-means++ palette, binary alpha, crisp 1px outline).
"""

from __future__ import annotations

from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image

import forge_hibit

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "frontend" / "public" / "assets"
FURN_DIR = OUT_DIR / "furniture"

BG_SRC = Path(
    r"C:\Users\ajimiko\.gemini\antigravity\brain\a2ba67d5-e60a-4b90-824b-87b1f813ac9e\.user_uploaded\media_1797174442873_3030d33e.jpg"
)
FURN_SRC = Path(
    r"C:\Users\ajimiko\.gemini\antigravity\brain\a2ba67d5-e60a-4b90-824b-87b1f813ac9e\.user_uploaded\media_1797174440429_38b6c66e.jpg"
)

FURNITURE_NAMES = [
    "desk_dual",
    "desk_ceo",
    "drafting_table",
    "server_rack",
    "bookshelf",
    "water_cooler",
    "dna_tank",
    "lab_bench",
    "greenscreen",
    "camera_tripod",
    "softbox",
    "color_chart",
    "coffee_bar",
    "pastry_case",
    "vending_green",
    "vending_red",
    "arcade",
    "sofa",
    "turnstile",
    "plant",
]

# Native 1x heights inside the 512x288 world (1/2 of 1024x576)
TARGET_HEIGHTS_1X: dict[str, int] = {
    "desk_dual": 17,
    "desk_ceo": 22,
    "drafting_table": 19,
    "server_rack": 26,
    "bookshelf": 24,
    "water_cooler": 23,
    "dna_tank": 28,
    "lab_bench": 20,
    "greenscreen": 24,
    "camera_tripod": 21,
    "softbox": 22,
    "color_chart": 17,
    "coffee_bar": 22,
    "pastry_case": 21,
    "vending_green": 24,
    "vending_red": 24,
    "arcade": 26,
    "sofa": 16,
    "turnstile": 18,
    "plant": 20,
}


def remove_edge_white_bg(img: Image.Image, threshold: int = 232) -> Image.Image:
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    assert px is not None

    visited = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    def is_bg(x: int, y: int) -> bool:
        r, g, b, _ = px[x, y]
        return r >= threshold and g >= threshold and b >= threshold

    for x in range(w):
        if is_bg(x, 0):
            visited[0][x] = True
            q.append((x, 0))
        if is_bg(x, h - 1) and not visited[h - 1][x]:
            visited[h - 1][x] = True
            q.append((x, h - 1))
    for y in range(h):
        if is_bg(0, y) and not visited[y][0]:
            visited[y][0] = True
            q.append((0, y))
        if is_bg(w - 1, y) and not visited[y][w - 1]:
            visited[y][w - 1] = True
            q.append((w - 1, y))

    while q:
        cx, cy = q.popleft()
        px[cx, cy] = (0, 0, 0, 0)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = cx + dx, cy + dy
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx] and is_bg(nx, ny):
                visited[ny][nx] = True
                q.append((nx, ny))

    bbox = rgba.getbbox()
    return rgba.crop(bbox) if bbox else rgba


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    FURN_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Convert HQ background to true 1x 512x288 pixel-art plate
    bg_rgb = np.asarray(Image.open(BG_SRC).convert("RGB"), np.uint8)
    bg_idx, bg_pal = forge_hibit.pixelize_plate(
        bg_rgb, 512, 288, colors=42, smooth=0, seed=7
    )
    bg_rgba = forge_hibit.render(bg_idx, bg_pal)
    Image.fromarray(bg_rgba, "RGBA").save(OUT_DIR / "hq-bg.png", optimize=True)
    print(f"Saved 1x pixelized hq-bg.png: {bg_rgba.shape[1]}x{bg_rgba.shape[0]}")

    # 2. Slice & convert all 20 furniture sprites to true 1x pixel art
    sheet = Image.open(FURN_SRC).convert("RGBA")
    sw, sh = sheet.size
    cols, rows = 5, 4
    cell_w, cell_h = sw / cols, sh / rows

    idx = 0
    for r in range(rows):
        for c in range(cols):
            name = FURNITURE_NAMES[idx]
            idx += 1
            x0, y0 = int(round(c * cell_w)), int(round(r * cell_h))
            x1, y1 = int(round((c + 1) * cell_w)), int(round((r + 1) * cell_h))
            clean = remove_edge_white_bg(sheet.crop((x0, y0, x1, y1)))
            arr = np.asarray(clean, np.uint8)
            out_h = TARGET_HEIGHTS_1X[name]
            spr_idx, spr_pal, info = forge_hibit.pixelize_rgba(
                arr, out_h, colors=16, coverage=0.45, outline="#2d1c16", seed=idx
            )
            spr_rgba = forge_hibit.render(spr_idx, spr_pal)
            out_path = FURN_DIR / f"{name}.png"
            Image.fromarray(spr_rgba, "RGBA").save(out_path, optimize=True)
            print(f"  1x {name}: {spr_rgba.shape[1]}x{spr_rgba.shape[0]} ({info['colors']} colors)")


if __name__ == "__main__":
    main()
