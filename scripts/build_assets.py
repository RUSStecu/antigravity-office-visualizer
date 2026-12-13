#!/usr/bin/env python3
"""Generate 640x368 HD 16-bit pixel art assets for Antigravity Corp:
- static/assets/tileset.png (16x16 tileset for LDtk)
- static/assets/props.png + props.json (Aseprite JSON Hash atlas)
- static/assets/characters.png + characters.json (24x32 Aseprite sprite sheet)
- static/assets/emotes.png + emotes.json (16x16 Aseprite emote badges)
- static/assets/office.ldtk (Editable LDtk 1.5.3 project map, 40x23 tiles)

Pure Python stdlib (zero external dependencies).
"""

from __future__ import annotations

import json
import struct
import zlib
from pathlib import Path
from typing import Any

ASSETS_DIR = Path(__file__).resolve().parent.parent / "static" / "assets"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)


def hex_rgba(hex_str: str, alpha: int = 255) -> tuple[int, int, int, int]:
    h = hex_str.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), alpha)


class Surface:
    def __init__(self, w: int, h: int) -> None:
        self.w = w
        self.h = h
        self.buf = bytearray(w * h * 4)

    def px(self, x: int, y: int, col: str | tuple[int, int, int, int]) -> None:
        if x < 0 or y < 0 or x >= self.w or y >= self.h:
            return
        rgba = hex_rgba(col) if isinstance(col, str) else col
        idx = (y * self.w + x) * 4
        self.buf[idx : idx + 4] = bytes(rgba)

    def rect(self, x: int, y: int, w: int, h: int, col: str | tuple[int, int, int, int]) -> None:
        rgba = hex_rgba(col) if isinstance(col, str) else col
        x0, y0 = max(0, x), max(0, y)
        x1, y1 = min(self.w, x + w), min(self.h, y + h)
        if x0 >= x1 or y0 >= y1:
            return
        row = bytes(rgba) * (x1 - x0)
        for yy in range(y0, y1):
            start = (yy * self.w + x0) * 4
            self.buf[start : start + len(row)] = row

    def box(self, x: int, y: int, w: int, h: int, fill: str, outline: str) -> None:
        self.rect(x, y, w, h, outline)
        if w > 2 and h > 2:
            self.rect(x + 1, y + 1, w - 2, h - 2, fill)

    def blit(self, src: "Surface", dx: int, dy: int) -> None:
        for sy in range(src.h):
            ty = dy + sy
            if ty < 0 or ty >= self.h:
                continue
            for sx in range(src.w):
                tx = dx + sx
                if tx < 0 or tx >= self.w:
                    continue
                sidx = (sy * src.w + sx) * 4
                if src.buf[sidx + 3] == 0:
                    continue
                tidx = (ty * self.w + tx) * 4
                self.buf[tidx : tidx + 4] = src.buf[sidx : sidx + 4]

    def upscale(self, factor: int) -> "Surface":
        out = Surface(self.w * factor, self.h * factor)
        for y in range(self.h):
            for x in range(self.w):
                sidx = (y * self.w + x) * 4
                if self.buf[sidx + 3] == 0:
                    continue
                px_bytes = self.buf[sidx : sidx + 4]
                for dy in range(factor):
                    ty = y * factor + dy
                    for dx in range(factor):
                        tx = x * factor + dx
                        tidx = (ty * out.w + tx) * 4
                        out.buf[tidx : tidx + 4] = px_bytes
        return out

    def save_png(self, path: Path) -> None:
        def chunk(tag: bytes, data: bytes) -> bytes:
            return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

        raw = bytearray()
        stride = self.w * 4
        for y in range(self.h):
            raw.append(0)
            raw.extend(self.buf[y * stride : (y + 1) * stride])
        ihdr = struct.pack(">IIBBBBB", self.w, self.h, 8, 6, 0, 0, 0)
        png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
        path.write_bytes(png)


# -------------------- 1. Tileset (16x16 grid, 16 cols x 8 rows) --------------------
def build_tileset() -> None:
    cols, rows = 16, 8
    s = Surface(cols * 16, rows * 16)

    def tile_xy(tid: int) -> tuple[int, int]:
        return (tid % cols) * 16, (tid // cols) * 16

    # 1: Upper Cream Plaster Wall + Ceiling Beam
    x, y = tile_xy(1)
    s.rect(x, y, 16, 16, "#faedd4")
    s.rect(x, y, 16, 2, "#8c5837")
    s.rect(x, y + 2, 16, 2, "#edd7b4")

    # 2: Mid Cream Plaster Wall
    x, y = tile_xy(2)
    s.rect(x, y, 16, 16, "#faedd4")
    s.rect(x, y + 14, 16, 2, "#e8d2ab")

    # 3: Lower Wall + Oak Wainscoting
    x, y = tile_xy(3)
    s.rect(x, y, 16, 8, "#faedd4")
    s.rect(x, y + 8, 16, 8, "#b88254")
    s.rect(x, y + 8, 16, 1, "#5c3924")
    for wx in (2, 7, 12):
        s.rect(x + wx, y + 10, 1, 5, "#8c5a34")

    # 4: L1 Warm Cream Plaster Wall
    x, y = tile_xy(4)
    s.rect(x, y, 16, 16, "#f5ebe0")
    s.rect(x, y, 16, 2, "#7f5032")

    # 5: L1 Mid Wall
    x, y = tile_xy(5)
    s.rect(x, y, 16, 16, "#f5ebe0")
    s.rect(x, y + 15, 16, 1, "#d9c5b2")

    # 6: L1 Lower Wainscoting
    x, y = tile_xy(6)
    s.rect(x, y, 16, 8, "#f5ebe0")
    s.rect(x, y + 8, 16, 8, "#a67553")
    s.rect(x, y + 8, 16, 1, "#5c3924")

    # 7: Oak Floorboard Plank (Lt.3 & Lt.2)
    x, y = tile_xy(7)
    s.rect(x, y, 16, 16, "#b87f4f")
    s.rect(x, y, 16, 1, "#d19866")
    s.rect(x, y + 5, 16, 1, "#96633c")
    s.rect(x, y + 11, 16, 1, "#96633c")
    s.rect(x + 4, y + 1, 1, 4, "#96633c")
    s.rect(x + 12, y + 6, 1, 5, "#96633c")
    s.rect(x + 7, y + 12, 1, 4, "#96633c")

    # 8: Pantry Checkered Floor Tile (Lt.1)
    x, y = tile_xy(8)
    for ty in range(0, 16, 4):
        for tx in range(0, 16, 4):
            col = "#f7ebd9" if ((tx // 4 + ty // 4) % 2 == 0) else "#e0cbb5"
            s.rect(x + tx, y + ty, 4, 4, col)

    # 9: Floor Slab Beam (wood beam + trim)
    x, y = tile_xy(9)
    s.rect(x, y, 16, 8, "#7f5032")
    s.rect(x, y, 16, 2, "#b57e56")
    s.rect(x, y + 6, 16, 2, "#472918")
    s.rect(x, y + 8, 16, 8, "#faedd4")
    s.rect(x, y + 8, 16, 2, "#8c5837")

    # 10: Foundation Slab (under Lt.1)
    x, y = tile_xy(10)
    s.rect(x, y, 16, 8, "#7f5032")
    s.rect(x, y, 16, 2, "#b57e56")
    s.rect(x, y + 6, 16, 2, "#472918")
    s.rect(x, y + 8, 16, 8, "#ebd9c5")
    s.rect(x, y + 14, 16, 2, "#bfa68e")

    # 11: Left Brick Exterior Pillar + Wall
    x, y = tile_xy(11)
    s.rect(x, y, 16, 16, "#faedd4")
    s.rect(x, y, 7, 16, "#a66446")
    s.rect(x, y, 1, 16, "#472918")
    s.rect(x + 7, y, 1, 16, "#5c3924")
    for by in (2, 7, 12):
        s.rect(x + 1, y + by, 6, 1, "#7d442b")

    # 12: Right Brick Exterior Pillar + Wall
    x, y = tile_xy(12)
    s.rect(x, y, 16, 16, "#faedd4")
    s.rect(x + 9, y, 7, 16, "#94553a")
    s.rect(x + 8, y, 1, 16, "#5c3924")
    s.rect(x + 15, y, 1, 16, "#472918")
    for by in (2, 7, 12):
        s.rect(x + 9, y + by, 6, 1, "#6e3b25")

    # 13: Wood Room Partition + Angled Brace
    x, y = tile_xy(13)
    s.rect(x, y, 16, 16, "#faedd4")
    s.rect(x + 7, y, 2, 16, "#7f5032")

    # 14: Curtained Mullioned Window (Left half)
    x, y = tile_xy(14)
    s.rect(x, y, 16, 16, "#faedd4")
    s.box(x + 1, y + 2, 15, 13, "#a8dcf5", "#5c3924")
    s.rect(x + 2, y + 3, 13, 2, "#e0f2fe")
    s.rect(x + 8, y + 3, 1, 11, "#7f5032")
    s.rect(x + 1, y + 2, 4, 13, "#c9534f")
    s.rect(x + 2, y + 9, 2, 6, "#963532")

    # 15: Curtained Mullioned Window (Right half)
    x, y = tile_xy(15)
    s.rect(x, y, 16, 16, "#faedd4")
    s.box(x, y + 2, 15, 13, "#a8dcf5", "#5c3924")
    s.rect(x + 1, y + 3, 13, 2, "#e0f2fe")
    s.rect(x + 7, y + 3, 1, 11, "#7f5032")
    s.rect(x + 11, y + 2, 4, 13, "#c9534f")
    s.rect(x + 12, y + 9, 2, 6, "#963532")

    # 16: Shingled Terracotta Roof Tile
    x, y = tile_xy(16)
    s.rect(x, y + 4, 16, 12, "#a84e38")
    s.rect(x, y + 4, 16, 2, "#c26148")
    s.rect(x, y + 14, 16, 2, "#472918")
    for rx in (1, 9):
        s.rect(x + rx, y + 7, 6, 2, "#c26148")
        s.rect(x + rx + 4, y + 11, 5, 2, "#873b29")

    # 17: Roof Left Cap
    x, y = tile_xy(17)
    s.rect(x + 1, y + 4, 15, 12, "#a84e38")
    s.rect(x + 1, y + 4, 15, 2, "#c26148")
    s.rect(x, y + 4, 1, 12, "#472918")
    s.rect(x, y + 14, 16, 2, "#472918")

    # 18: Roof Right Cap
    x, y = tile_xy(18)
    s.rect(x, y + 4, 15, 12, "#a84e38")
    s.rect(x, y + 4, 15, 2, "#c26148")
    s.rect(x + 15, y + 4, 1, 12, "#472918")
    s.rect(x, y + 14, 16, 2, "#472918")

    # 19: Elevator Shaft Back (steel & wood rail)
    x, y = tile_xy(19)
    s.rect(x, y, 16, 16, "#2b2528")
    s.rect(x, y, 2, 16, "#4a3d42")
    s.rect(x + 14, y, 2, 16, "#4a3d42")
    s.rect(x + 4, y, 1, 16, "#695a60")
    s.rect(x + 11, y, 1, 16, "#695a60")

    # 20: Meadow Grass Tile A
    x, y = tile_xy(20)
    s.rect(x, y, 16, 16, "#6fa155")
    s.rect(x + 3, y + 4, 2, 1, "#588740")
    s.rect(x + 10, y + 11, 3, 1, "#82b865")

    # 21: Meadow Grass Tile B (wildflowers)
    x, y = tile_xy(21)
    s.rect(x, y, 16, 16, "#6fa155")
    s.rect(x + 4, y + 7, 3, 2, "#479441")
    s.rect(x + 4, y + 6, 2, 2, "#f472b6")
    s.rect(x + 11, y + 10, 2, 2, "#fde047")

    # 22: Sidewalk Stone Tile
    x, y = tile_xy(22)
    s.rect(x, y, 16, 6, "#6fa155")
    s.rect(x, y + 6, 16, 10, "#ebd9c5")
    s.rect(x, y + 6, 16, 1, "#f7efe4")
    s.rect(x + 7, y + 7, 1, 8, "#d4c0ab")
    s.rect(x, y + 14, 16, 2, "#bfa68e")

    # 23: Road Top (dashed lane)
    x, y = tile_xy(23)
    s.rect(x, y, 16, 16, "#444761")
    s.rect(x, y, 16, 1, "#32344a")
    s.rect(x + 3, y + 12, 10, 2, "#f5ebe0")

    # 24: Road Bottom
    x, y = tile_xy(24)
    s.rect(x, y, 16, 16, "#444761")
    s.rect(x, y + 14, 16, 2, "#32344a")

    # 25..30: Woven Zone Rug Tiles (Eng, CEO, Design, Research, Content, Ops)
    rug_cols = ["#4a78a8", "#75528a", "#b85679", "#5c949c", "#b88246", "#6b8f5e"]
    for idx, rc in enumerate(rug_cols):
        x, y = tile_xy(25 + idx)
        s.rect(x, y, 16, 16, "#b87f4f")
        s.rect(x, y + 2, 16, 12, rc)
        s.rect(x, y + 3, 16, 1, "#fffdf5")
        s.rect(x, y + 12, 16, 1, "#fffdf5")

    # 31: Entrance Double Door (Lt.1 left)
    x, y = tile_xy(31)
    s.rect(x, y, 16, 16, "#f5ebe0")
    s.box(x + 1, y + 1, 14, 15, "#a8dcf5", "#5c3924")
    s.rect(x + 7, y + 1, 2, 15, "#5c3924")
    s.rect(x + 2, y + 2, 4, 2, "#e0f2fe")
    s.rect(x + 10, y + 2, 4, 2, "#e0f2fe")

    s.upscale(2).save_png(ASSETS_DIR / "tileset.png")


# -------------------- 2. Aseprite Emotes (16x16 x 5 frames) --------------------
def build_emotes() -> None:
    names = ["alert", "think", "star", "heart", "music"]
    tints = {
        "alert": "#8f1d1d",
        "think": "#0e5a8a",
        "star": "#8f540a",
        "heart": "#9e2a4b",
        "music": "#156e4b",
    }
    sheet = Surface(len(names) * 16, 16)
    frames: dict[str, Any] = {}
    tags: list[dict[str, Any]] = []

    for i, name in enumerate(names):
        ox = i * 16
        tint = tints[name]
        sheet.rect(ox + 3, 2, 10, 11, "#fffdf5")
        sheet.rect(ox + 4, 1, 8, 1, tint)
        sheet.rect(ox + 4, 13, 8, 1, tint)
        sheet.rect(ox + 2, 3, 1, 9, tint)
        sheet.rect(ox + 13, 3, 1, 9, tint)
        sheet.px(ox + 3, 2, tint)
        sheet.px(ox + 12, 2, tint)
        sheet.px(ox + 3, 12, tint)
        sheet.px(ox + 12, 12, tint)

        if name == "alert":
            sheet.rect(ox + 7, 4, 2, 5, "#ef4444")
            sheet.rect(ox + 7, 10, 2, 2, "#ef4444")
        elif name == "think":
            sheet.rect(ox + 6, 4, 4, 1, "#0284c7")
            sheet.rect(ox + 9, 5, 1, 2, "#0284c7")
            sheet.rect(ox + 7, 7, 2, 1, "#0284c7")
            sheet.rect(ox + 7, 10, 2, 2, "#0284c7")
        elif name == "star":
            sheet.rect(ox + 7, 4, 2, 7, "#f59e0b")
            sheet.rect(ox + 5, 6, 6, 3, "#f59e0b")
            sheet.rect(ox + 6, 5, 4, 5, "#fde047")
        elif name == "heart":
            sheet.rect(ox + 5, 5, 2, 2, "#ec4899")
            sheet.rect(ox + 9, 5, 2, 2, "#ec4899")
            sheet.rect(ox + 5, 7, 6, 2, "#ec4899")
            sheet.rect(ox + 6, 9, 4, 1, "#ec4899")
            sheet.rect(ox + 7, 10, 2, 1, "#ec4899")
        elif name == "music":
            sheet.rect(ox + 6, 4, 5, 1, "#10b981")
            sheet.rect(ox + 6, 5, 1, 5, "#10b981")
            sheet.rect(ox + 10, 5, 1, 4, "#10b981")
            sheet.rect(ox + 5, 9, 2, 2, "#10b981")
            sheet.rect(ox + 9, 8, 2, 2, "#10b981")

        frames[str(i)] = {
            "frame": {"x": ox * 2, "y": 0, "w": 32, "h": 32},
            "rotated": False,
            "trimmed": False,
            "spriteSourceSize": {"x": 0, "y": 0, "w": 32, "h": 32},
            "sourceSize": {"w": 32, "h": 32},
            "duration": 200,
        }
        tags.append({"name": name, "from": i, "to": i, "direction": "forward"})

    sheet2 = sheet.upscale(2)
    sheet2.save_png(ASSETS_DIR / "emotes.png")
    (ASSETS_DIR / "emotes.json").write_text(
        json.dumps({
            "frames": frames,
            "meta": {
                "app": "https://www.aseprite.org/",
                "version": "1.3",
                "image": "emotes.png",
                "format": "RGBA8888",
                "size": {"w": sheet2.w, "h": sheet2.h},
                "scale": "1",
                "frameTags": tags,
            },
        }, indent=2),
        encoding="utf-8",
    )


# -------------------- 3. Rich Aseprite Props Atlas (64x48 max cells) --------------------
def build_props() -> None:
    prop_specs: list[tuple[str, Surface]] = []

    def make_desk(accent: str, frame_idx: int) -> Surface:
        p = Surface(48, 36)
        # Chair
        p.box(18, 22, 12, 11, accent, "#3b2112")
        p.rect(20, 32, 8, 2, "#1e293b")
        # Desk
        p.box(2, 14, 44, 11, "#b57c4e", "#3b2112")
        p.rect(3, 15, 42, 3, "#f2dec0")
        p.rect(5, 25, 3, 9, "#7f5032")
        p.rect(40, 25, 3, 9, "#7f5032")
        # Dual monitors
        p.box(9, 4, 13, 9, accent, "#3b2112")
        p.box(26, 4, 13, 9, "#38bdf8", "#3b2112")
        if frame_idx % 2 == 0:
            p.rect(11, 6, 6, 1, "#fffbeb")
            p.rect(28, 8, 5, 1, "#fffbeb")
        else:
            p.rect(11, 8, 5, 1, "#fffbeb")
            p.rect(28, 6, 6, 1, "#fffbeb")
        # Lamp & mug
        p.rect(4, 9, 2, 5, "#3b2112")
        p.rect(3, 7, 4, 2, "#fde047")
        p.rect(40, 14, 3, 3, "#fef3c7")
        p.rect(18, 17, 12, 2, "#6c584c")
        return p

    for key, col in (
        ("desk_blue", "#3b82f6"),
        ("desk_indigo", "#6366f1"),
        ("desk_pink", "#ec4899"),
        ("desk_teal", "#0891b2"),
        ("desk_amber", "#d97706"),
        ("desk_emerald", "#059669"),
        ("desk_cyan", "#0284c7"),
    ):
        prop_specs.append((f"{key}_0", make_desk(col, 0)))
        prop_specs.append((f"{key}_1", make_desk(col, 1)))

    # Research Chemistry Lab Bench (2 frames bubbling flasks!)
    for fi in range(2):
        lb = Surface(64, 38)
        lb.box(2, 18, 60, 12, "#cbd5e1", "#3b2112")
        lb.rect(3, 19, 58, 3, "#f8fafc")
        lb.rect(5, 30, 3, 7, "#64748b")
        lb.rect(56, 30, 3, 7, "#64748b")
        # Microscope
        lb.rect(10, 8, 3, 10, "#334155")
        lb.rect(8, 15, 7, 3, "#475569")
        lb.rect(12, 9, 4, 2, "#94a3b8")
        # Glowing flasks & test tubes
        lb.box(22, 11, 10, 7, "#bae6fd", "#3b2112")
        lb.rect(24, 13 - fi, 2, 4, "#22c55e")
        lb.rect(28, 12 + fi, 2, 5, "#ec4899")
        # Research monitor
        lb.box(40, 5, 16, 11, "#0891b2", "#3b2112")
        lb.rect(42, 7 + fi, 8, 2, "#a5f3fc")
        prop_specs.append((f"lab_bench_{fi}", lb))

    # Content Studio Camera Tripod & Glowing Ring Light (2 frames)
    for ci in range(2):
        cs = Surface(44, 42)
        # Camera on tripod (left)
        cs.box(4, 16, 12, 9, "#1e293b", "#0f172a")
        cs.rect(16, 18, 4, 5, "#334155")
        cs.rect(6, 18, 4, 4, "#38bdf8" if ci == 0 else "#ef4444")
        cs.rect(9, 25, 2, 14, "#475569")
        cs.rect(5, 31, 2, 9, "#475569")
        cs.rect(13, 31, 2, 9, "#475569")
        # Ring Light (right)
        cs.rect(32, 20, 2, 19, "#334155")
        cs.rect(28, 38, 10, 2, "#1e293b")
        cs.box(26, 6, 14, 14, "#fef9c3" if ci == 0 else "#fffdf5", "#3b2112")
        cs.rect(29, 9, 8, 8, "#faedd4")
        prop_specs.append((f"studio_rig_{ci}", cs))

    # Design Drawing Tablet & Purple Beanbag
    dt = Surface(40, 26)
    # Beanbag (left)
    dt.box(2, 10, 16, 13, "#9333ea", "#3b2112")
    dt.rect(4, 12, 10, 4, "#a855f7")
    # Angled drawing tablet stand (right)
    dt.box(23, 8, 14, 10, "#1e293b", "#3b2112")
    dt.rect(25, 10, 10, 6, "#f472b6")
    dt.rect(28, 18, 4, 6, "#475569")
    prop_specs.append(("design_props", dt))

    # CEO Trophy & Side Cabinet
    tr = Surface(20, 24)
    tr.box(2, 12, 16, 11, "#8c5633", "#3b2112")
    tr.rect(7, 3, 6, 5, "#fbbf24")
    tr.rect(9, 8, 2, 3, "#d97706")
    tr.rect(7, 10, 6, 2, "#78350f")
    prop_specs.append(("ceo_trophy", tr))

    # Ops Filing Cabinet
    fc = Surface(18, 28)
    fc.box(2, 2, 14, 25, "#94a3b8", "#3b2112")
    for dy in (4, 11, 18):
        fc.rect(4, dy, 10, 5, "#cbd5e1")
        fc.rect(7, dy + 2, 4, 1, "#475569")
    prop_specs.append(("filing_cabinet", fc))

    # Bookshelf
    bs = Surface(24, 22)
    bs.box(1, 2, 22, 19, "#6c4228", "#3b2112")
    for idx, bc in enumerate(("#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#a855f7", "#ec4899")):
        bs.rect(3 + idx * 3, 4, 2, 7, bc)
        bs.rect(3 + idx * 3, 13, 2, 6, bc)
    prop_specs.append(("bookshelf", bs))

    # Potted plant
    pl = Surface(14, 22)
    pl.box(3, 14, 8, 7, "#d97757", "#3b2112")
    pl.rect(2, 13, 10, 2, "#e89274")
    pl.rect(2, 6, 10, 7, "#2d6a32")
    pl.rect(4, 3, 6, 6, "#479441")
    pl.rect(5, 4, 3, 3, "#76c456")
    prop_specs.append(("plant_pot", pl))

    # Coffee Bar + Barstools + Vending Machine
    for ci in range(2):
        cb = Surface(64, 38)
        # Fridge/Vending on left
        cb.box(2, 4, 16, 32, "#e2e8f0", "#3b2112")
        cb.box(4, 7, 12, 16, "#bae6fd", "#475569")
        cb.rect(6, 10, 3, 4, "#ef4444")
        cb.rect(11, 10, 3, 4, "#22c55e")
        cb.rect(6, 17, 3, 4, "#f59e0b")
        cb.rect(11, 17, 3, 4, "#3b82f6")
        # Wooden coffee counter
        cb.box(20, 18, 42, 13, "#b57c4e", "#3b2112")
        cb.rect(21, 19, 40, 3, "#f2dec0")
        cb.box(24, 9, 12, 9, "#475569", "#3b2112")
        cb.rect(27, 13, 6, 2, "#f59e0b")
        cb.rect(29, 5 if ci == 0 else 4, 2, 2, "#fffdf8")
        # Stools
        cb.box(28, 28, 8, 8, "#8c5633", "#3b2112")
        cb.box(46, 28, 8, 8, "#8c5633", "#3b2112")
        prop_specs.append((f"coffee_bar_{ci}", cb))

    # Sofa + Coffee Table
    sf = Surface(56, 30)
    sf.box(4, 3, 48, 15, "#de6e52", "#3b2112")
    sf.rect(5, 4, 46, 4, "#b54b32")
    sf.rect(8, 8, 7, 5, "#fbbf24")
    sf.rect(41, 8, 7, 5, "#f472b6")
    sf.box(16, 20, 24, 9, "#8c5633", "#3b2112")
    sf.rect(17, 21, 22, 2, "#b57c4e")
    prop_specs.append(("sofa_lounge", sf))

    # PS5 + TV + Arcade Cabinet (2 frames)
    for gi in range(2):
        tv = Surface(64, 42)
        tv.box(2, 4, 42, 20, "#1e1b4b", "#3b2112")
        tv.rect(4, 6, 10, 2, "#22c55e")
        tv.rect(30, 6, 10, 2, "#ef4444")
        tv.rect(8, 11 + gi * 2, 4, 5, "#38bdf8")
        tv.rect(32, 13 - gi * 2, 4, 5, "#f472b6")
        tv.rect(20 + gi * 4, 12, 2, 2, "#fde047")
        tv.box(1, 25, 44, 8, "#5c4d42", "#3b2112")
        # Arcade cabinet on right
        tv.box(48, 8, 14, 32, "#7c3aed", "#3b2112")
        tv.box(50, 12, 10, 9, "#22d3ee" if gi == 0 else "#f472b6", "#1e293b")
        tv.rect(50, 22, 10, 3, "#fbbf24")
        prop_specs.append((f"tv_ps5_{gi}", tv))

    # Server Rack (2 frames)
    for si in range(2):
        sr = Surface(18, 28)
        sr.box(1, 2, 16, 25, "#334155", "#1e293b")
        sr.rect(4, 6, 3, 2, "#22c55e" if si == 0 else "#15803d")
        sr.rect(10, 10, 3, 2, "#38bdf8" if si == 1 else "#0369a1")
        sr.rect(4, 16, 10, 2, "#64748b")
        prop_specs.append((f"server_rack_{si}", sr))

    # Org Chart Board
    ob = Surface(56, 20)
    ob.box(1, 1, 54, 18, "#fffdf8", "#7f5032")
    ob.rect(22, 3, 12, 4, "#6366f1")
    ob.rect(8, 11, 10, 3, "#3b82f6")
    ob.rect(23, 11, 10, 3, "#ec4899")
    ob.rect(38, 11, 10, 3, "#0891b2")
    prop_specs.append(("org_board", ob))

    # Outdoor Stardew Oak Tree (2 frames)
    for ti in range(2):
        tr = Surface(32, 44)
        tr.rect(13, 27, 6, 15, "#704226")
        tr.rect(14, 28, 2, 13, "#8c5837")
        sw = ti
        tr.rect(4 + sw, 9, 24, 19, "#2d6a32")
        tr.rect(7 + sw, 4, 18, 19, "#479441")
        tr.rect(9 + sw, 6, 10, 8, "#76c456")
        prop_specs.append((f"tree_oak_{ti}", tr))

    # Streetlamp (2 frames)
    for li in range(2):
        sl = Surface(14, 38)
        sl.rect(6, 10, 2, 26, "#334155")
        sl.rect(4, 34, 6, 3, "#1e293b")
        sl.box(3, 2, 8, 8, "#fef08a" if li == 0 else "#fde047", "#1e293b")
        prop_specs.append((f"streetlamp_{li}", sl))

    # Chimney (2 frames)
    for ci in range(2):
        ch = Surface(22, 32)
        ch.box(3, 14, 16, 17, "#9e4736", "#3b2112")
        ch.rect(2, 13, 18, 3, "#6e2e21")
        ch.rect(8 + ci, 7 - ci * 2, 5, 3, "#fff5eb")
        ch.rect(11 - ci, 3 - ci, 3, 2, "#fde8d7")
        prop_specs.append((f"chimney_{ci}", ch))

    cell_w, cell_h = 64, 44
    cols = 6
    rows = (len(prop_specs) + cols - 1) // cols
    sheet = Surface(cols * cell_w, rows * cell_h)
    frames: dict[str, Any] = {}
    tags: list[dict[str, Any]] = []

    for idx, (name, surf) in enumerate(prop_specs):
        cx = (idx % cols) * cell_w
        cy = (idx // cols) * cell_h
        sheet.blit(surf, cx, cy)
        frames[str(idx)] = {
            "frame": {"x": cx * 2, "y": cy * 2, "w": surf.w * 2, "h": surf.h * 2},
            "rotated": False,
            "trimmed": False,
            "spriteSourceSize": {"x": 0, "y": 0, "w": surf.w * 2, "h": surf.h * 2},
            "sourceSize": {"w": surf.w * 2, "h": surf.h * 2},
            "duration": 280,
        }

    name_to_idx = {n: i for i, (n, _) in enumerate(prop_specs)}
    for base, count in (
        ("desk_blue", 2), ("desk_indigo", 2), ("desk_pink", 2), ("desk_teal", 2),
        ("desk_amber", 2), ("desk_emerald", 2), ("desk_cyan", 2),
        ("lab_bench", 2), ("studio_rig", 2), ("coffee_bar", 2), ("tv_ps5", 2),
        ("server_rack", 2), ("tree_oak", 2), ("streetlamp", 2), ("chimney", 2),
    ):
        start = name_to_idx[f"{base}_0"]
        tags.append({"name": base, "from": start, "to": start + count - 1, "direction": "forward"})
    for single in ("design_props", "ceo_trophy", "filing_cabinet", "bookshelf", "plant_pot", "sofa_lounge", "org_board"):
        idx = name_to_idx[single]
        tags.append({"name": single, "from": idx, "to": idx, "direction": "forward"})

    sheet2 = sheet.upscale(2)
    sheet2.save_png(ASSETS_DIR / "props.png")
    (ASSETS_DIR / "props.json").write_text(
        json.dumps({
            "frames": frames,
            "meta": {
                "app": "https://www.aseprite.org/",
                "version": "1.3",
                "image": "props.png",
                "format": "RGBA8888",
                "size": {"w": sheet2.w, "h": sheet2.h},
                "scale": "1",
                "frameTags": tags,
            },
        }, indent=2),
        encoding="utf-8",
    )


# -------------------- 4. Aseprite 24x32 Characters Sprite Sheet --------------------
PERSONAS = [
    {"id": "budi",   "gender": "male",   "skin": "#eab68a", "hair": "#2d2420", "hairStyle": "executive",  "outfit": "#312e81", "pants": "#1e293b", "acc": "glasses"},
    {"id": "raka",   "gender": "male",   "skin": "#d99b72", "hair": "#1f1b18", "hairStyle": "short_fade", "outfit": "#2563eb", "pants": "#1e293b", "acc": "headset"},
    {"id": "nadia",  "gender": "female", "skin": "#f1c29b", "hair": "#4a2c18", "hairStyle": "bob",        "outfit": "#db2777", "pants": "#334155", "acc": "glasses"},
    {"id": "sari",   "gender": "female", "skin": "#e6b088", "hair": "#0f766e", "hairStyle": "hijab",      "outfit": "#f8fafc", "pants": "#0f766e", "acc": "glasses"},
    {"id": "dimas",  "gender": "male",   "skin": "#c98b63", "hair": "#292524", "hairStyle": "pompadour",  "outfit": "#d97706", "pants": "#292524", "acc": "headset"},
    {"id": "ayu",    "gender": "female", "skin": "#f3c7a4", "hair": "#241d19", "hairStyle": "ponytail",   "outfit": "#059669", "pants": "#1e293b", "acc": "badge"},
    {"id": "fajar",  "gender": "male",   "skin": "#e5b288", "hair": "#1e293b", "hairStyle": "short_fade", "outfit": "#0284c7", "pants": "#0f172a", "acc": "headset"},
    {"id": "intan",  "gender": "female", "skin": "#f0c39d", "hair": "#be123c", "hairStyle": "hijab",      "outfit": "#7c3aed", "pants": "#1e293b", "acc": "glasses"},
    {"id": "reza",   "gender": "male",   "skin": "#c88a64", "hair": "#1c1917", "hairStyle": "pompadour",  "outfit": "#0f766e", "pants": "#27272a", "acc": "glasses"},
    {"id": "putri",  "gender": "female", "skin": "#ebb890", "hair": "#451a03", "hairStyle": "ponytail",   "outfit": "#e11d48", "pants": "#1e293b", "acc": "badge"},
    {"id": "hendra", "gender": "male",   "skin": "#dda277", "hair": "#27272a", "hairStyle": "executive",  "outfit": "#4f46e5", "pants": "#1e293b", "acc": "none"},
    {"id": "maya",   "gender": "female", "skin": "#f2c6a5", "hair": "#292524", "hairStyle": "bob",        "outfit": "#0891b2", "pants": "#334155", "acc": "glasses"},
]

ANIM_DEFS = [
    ("idle",   2, 420),
    ("walk",   4, 130),
    ("work",   2, 180),
    ("coffee", 2, 360),
    ("gaming", 2, 160),
    ("chat",   2, 220),
]


def draw_char_frame(p: dict[str, str], state: str, fidx: int) -> Surface:
    cw, ch = 24, 32
    s = Surface(cw, ch)
    cx = 12
    bob = -1 if (state == "walk" and fidx % 2 == 1) else (1 if (state == "chat" and fidx == 1) else 0)
    seat = 1 if state in ("work", "gaming") else 0
    by = 30 + bob + seat

    outline = "#3b2112"
    skin = p["skin"]
    hair = p["hair"]
    outfit = p["outfit"]
    pants = p["pants"]
    hs = p["hairStyle"]
    is_fem = p["gender"] == "female"

    # Shoes & Legs (32px tall proportions)
    if state == "walk":
        ls = -2 if fidx == 1 else (1 if fidx == 3 else 0)
        rs = -2 if fidx == 3 else (1 if fidx == 1 else 0)
        s.rect(cx - 4, by - 7 + ls, 3, 6, pants)
        s.rect(cx + 1, by - 7 + rs, 3, 6, pants)
        s.rect(cx - 4, by - 2 + ls, 3, 2, outline)
        s.rect(cx + 1, by - 2 + rs, 3, 2, outline)
    else:
        s.rect(cx - 4, by - 7, 3, 6, pants)
        s.rect(cx + 1, by - 7, 3, 6, pants)
        s.rect(cx - 4, by - 2, 3, 2, outline)
        s.rect(cx + 1, by - 2, 3, 2, outline)

    # Jacket / Shirt / Lab Coat Torso
    s.rect(cx - 5, by - 16, 10, 10, outline)
    s.rect(cx - 4, by - 15, 8, 8, outfit)
    if is_fem:
        s.rect(cx - 4, by - 9, 8, 2, pants)
    s.rect(cx - 1, by - 15, 2, 2, "#fffdf8")
    if p["id"] == "budi":
        s.rect(cx - 1, by - 13, 2, 4, "#ef4444")  # executive tie

    # Arms + Hands + Props
    if state == "work":
        alt = fidx % 2
        s.rect(cx - 6, by - 15 - alt, 2, 5, outfit)
        s.rect(cx + 4, by - 15 - (1 - alt), 2, 5, outfit)
    elif state == "coffee":
        sip = -2 if fidx == 1 else 0
        s.rect(cx - 6, by - 15, 2, 6, outfit)
        s.rect(cx + 4, by - 15 + sip, 2, 5, outfit)
        s.box(cx + 5, by - 15 + sip, 4, 5, "#fffdf8", outline)
    elif state == "gaming":
        tap = fidx % 2
        s.rect(cx - 6, by - 15 - tap, 2, 5, outfit)
        s.rect(cx + 4, by - 15 - (1 - tap), 2, 5, outfit)
        s.box(cx - 3, by - 13, 7, 3, "#f8fafc", outline)
        s.rect(cx - 1, by - 12, 3, 1, "#38bdf8")
    elif state == "chat":
        gest = fidx % 2
        s.rect(cx - 6, by - 15 + gest, 2, 5, outfit)
        s.rect(cx + 4, by - 16 + (1 - gest), 2, 5, outfit)
    elif state == "walk":
        sw = -1 if fidx == 1 else (1 if fidx == 3 else 0)
        s.rect(cx - 6, by - 15 + sw, 2, 6, outfit)
        s.rect(cx + 4, by - 15 - sw, 2, 6, outfit)
    else:
        s.rect(cx - 6, by - 15, 2, 6, outfit)
        s.rect(cx + 4, by - 15, 2, 6, outfit)

    # Round-ish 10x9 Chibi Head
    s.rect(cx - 4, by - 26, 8, 10, outline)
    s.rect(cx - 5, by - 25, 10, 8, outline)
    s.rect(cx - 4, by - 25, 8, 8, skin)

    # Symmetrical 1x2 Eyes + Rosy Cheeks
    if state == "idle" and fidx == 1:
        s.rect(cx - 3, by - 20, 2, 1, outline)
        s.rect(cx + 1, by - 20, 2, 1, outline)
    else:
        s.rect(cx - 3, by - 21, 1, 2, outline)
        s.rect(cx + 2, by - 21, 1, 2, outline)
    s.px(cx - 4, by - 19, "#f4a29e")
    s.px(cx + 3, by - 19, "#f4a29e")

    # Hair
    if hs == "hijab":
        s.rect(cx - 5, by - 26, 10, 4, hair)
        s.rect(cx - 5, by - 22, 2, 6, hair)
        s.rect(cx + 3, by - 22, 2, 6, hair)
        s.rect(cx - 4, by - 17, 8, 2, hair)
    elif hs in ("bob", "ponytail"):
        s.rect(cx - 5, by - 26, 10, 4, hair)
        s.rect(cx - 5, by - 22, 1, 6, hair)
        s.rect(cx + 4, by - 22, 1, 6, hair)
    elif hs == "pompadour":
        s.rect(cx - 4, by - 28, 8, 5, hair)
        s.rect(cx - 3, by - 29, 6, 1, hair)
    else:
        s.rect(cx - 4, by - 26, 8, 4, hair)

    if p["acc"] == "glasses":
        s.rect(cx - 4, by - 21, 3, 2, "#4a3324")
        s.rect(cx + 1, by - 21, 3, 2, "#4a3324")
    elif p["acc"] == "headset":
        s.rect(cx - 5, by - 26, 10, 1, "#38bdf8")
        s.rect(cx - 5, by - 22, 1, 4, "#38bdf8")
        s.rect(cx + 4, by - 22, 1, 4, "#38bdf8")

    # Upscale to 48x64 and add crisp 1px high-res 64px details
    s64 = s.upscale(2)
    if not (state == "idle" and fidx == 1):
        s64.px((cx - 3) * 2, (by - 21) * 2, "#ffffff")
        s64.px((cx + 2) * 2, (by - 21) * 2, "#ffffff")
    return s64


def build_characters() -> None:
    cols = sum(cnt for _, cnt, _ in ANIM_DEFS)  # 14 frames per persona
    rows = len(PERSONAS)
    cw, ch = 48, 64
    sheet = Surface(cols * cw, rows * ch)
    frames: dict[str, Any] = {}
    tags: list[dict[str, Any]] = []

    frame_counter = 0
    for row_idx, persona in enumerate(PERSONAS):
        col_cursor = 0
        for anim_name, count, dur in ANIM_DEFS:
            tag_from = frame_counter
            for fidx in range(count):
                surf = draw_char_frame(persona, anim_name, fidx)
                fx = col_cursor * cw
                fy = row_idx * ch
                sheet.blit(surf, fx, fy)
                frames[str(frame_counter)] = {
                    "frame": {"x": fx, "y": fy, "w": cw, "h": ch},
                    "rotated": False,
                    "trimmed": False,
                    "spriteSourceSize": {"x": 0, "y": 0, "w": cw, "h": ch},
                    "sourceSize": {"w": cw, "h": ch},
                    "duration": dur,
                }
                col_cursor += 1
                frame_counter += 1
            tags.append({
                "name": f"{persona['id']}:{anim_name}",
                "from": tag_from,
                "to": frame_counter - 1,
                "direction": "forward",
            })

    sheet.save_png(ASSETS_DIR / "characters.png")
    (ASSETS_DIR / "characters.json").write_text(
        json.dumps({
            "frames": frames,
            "meta": {
                "app": "https://www.aseprite.org/",
                "version": "1.3",
                "image": "characters.png",
                "format": "RGBA8888",
                "size": {"w": sheet.w, "h": sheet.h},
                "scale": "1",
                "frameTags": tags,
            },
        }, indent=2),
        encoding="utf-8",
    )


# -------------------- 5. Valid Editable 1280x736 LDtk 1.5.3 Project --------------------
def build_ldtk_map() -> None:
    cols, rows = 40, 23  # 1280 x 736 px world (32px tiles)
    gs = 32

    def tile_entry(gx: int, gy: int, tid: int) -> dict[str, Any]:
        tx, ty = (tid % 16) * gs, (tid // 16) * gs
        return {
            "px": [gx * gs, gy * gs],
            "src": [tx, ty],
            "f": 0,
            "t": tid,
            "d": [gy * cols + gx],
            "a": 1,
        }

    ext_tiles: list[dict[str, Any]] = []
    wall_tiles: list[dict[str, Any]] = []
    trim_tiles: list[dict[str, Any]] = []

    # Exterior grass, sidewalk, and road across full 640px width
    for gx in range(cols):
        ext_tiles.append(tile_entry(gx, 18, 21 if gx % 3 == 0 else 20))
        ext_tiles.append(tile_entry(gx, 19, 22 if 6 <= gx <= 33 else (20 if gx % 2 == 0 else 21)))
        ext_tiles.append(tile_entry(gx, 20, 23))
        ext_tiles.append(tile_entry(gx, 21, 24))
        ext_tiles.append(tile_entry(gx, 22, 24))

    # Rooftop shingles (y = 2, x = 7..32)
    for gx in range(7, 33):
        tid = 17 if gx == 7 else (18 if gx == 32 else 16)
        trim_tiles.append(tile_entry(gx, 2, tid))

    # 3 Spacious Floors: Lt.3 (y=3..7), Lt.2 (y=8..12), Lt.1 (y=13..17)
    for fl_idx, base_y in enumerate((3, 8, 13)):
        fl_num = 3 - fl_idx
        for gx in range(7, 33):
            if gx in (30, 31):
                # Elevator shaft
                for dy in range(4):
                    wall_tiles.append(tile_entry(gx, base_y + dy, 19))
            else:
                if gx == 7:
                    for dy in range(4):
                        wall_tiles.append(tile_entry(gx, base_y + dy, 11))
                elif gx == 32:
                    for dy in range(4):
                        wall_tiles.append(tile_entry(gx, base_y + dy, 12))
                elif gx in (15, 23) and fl_num in (3, 2):
                    for dy in range(3):
                        wall_tiles.append(tile_entry(gx, base_y + dy, 13))
                    wall_tiles.append(tile_entry(gx, base_y + 3, 7))
                else:
                    # Row 0: Upper wall/ceiling beam
                    wall_tiles.append(tile_entry(gx, base_y, 4 if fl_num == 1 else 1))
                    # Row 1: Windows or mid wall
                    is_win_l = gx in (9, 11, 17, 19, 25, 27) and not (fl_num == 1 and gx in (17, 19))
                    is_win_r = gx in (10, 12, 18, 20, 26, 28) and not (fl_num == 1 and gx in (18, 20))
                    if is_win_l:
                        wall_tiles.append(tile_entry(gx, base_y + 1, 14))
                    elif is_win_r:
                        wall_tiles.append(tile_entry(gx, base_y + 1, 15))
                    else:
                        wall_tiles.append(tile_entry(gx, base_y + 1, 5 if fl_num == 1 else 2))
                    # Row 2: Wainscoting or L1 entrance door
                    if fl_num == 1 and gx == 11:
                        wall_tiles.append(tile_entry(gx, base_y + 2, 31))
                    else:
                        wall_tiles.append(tile_entry(gx, base_y + 2, 6 if fl_num == 1 else 3))
                    # Row 3: Walkable Floor (with woven rug accents)
                    if fl_num == 1:
                        wall_tiles.append(tile_entry(gx, base_y + 3, 8))
                    else:
                        rug_id = None
                        if fl_num == 3 and 10 <= gx <= 12:
                            rug_id = 25
                        elif fl_num == 3 and 18 <= gx <= 20:
                            rug_id = 26
                        elif fl_num == 3 and 25 <= gx <= 27:
                            rug_id = 27
                        elif fl_num == 2 and 10 <= gx <= 12:
                            rug_id = 28
                        elif fl_num == 2 and 18 <= gx <= 20:
                            rug_id = 29
                        elif fl_num == 2 and 25 <= gx <= 27:
                            rug_id = 30
                        wall_tiles.append(tile_entry(gx, base_y + 3, rug_id if rug_id else 7))

            # Slab under floor (y = base_y + 4)
            trim_tiles.append(tile_entry(gx, base_y + 4, 10 if fl_num == 1 else 9))

    entities: list[dict[str, Any]] = []

    def add_entity(ident: str, px16: int, py16: int, w: int, h: int, fields: dict[str, Any]) -> None:
        px, py = px16 * 2, py16 * 2
        entities.append({
            "__identifier": ident,
            "__grid": [px // gs, py // gs],
            "__pivot": [0.5, 1.0],
            "__tags": [],
            "__tile": None,
            "iid": f"ent_{len(entities)}",
            "width": w * 2,
            "height": h * 2,
            "px": [px, py],
            "fieldInstances": [
                {"__identifier": k, "__value": v, "__type": "String" if isinstance(v, str) else "Int"}
                for k, v in fields.items()
            ],
        })

    # Desk Spots (Lt.3 walkable y=110, Lt.2 y=190, Lt.1 y=270)
    add_entity("DeskSpot", 184, 108, 16, 16, {"agentId": "tim-ngoding", "room": "Divisi Engineering", "floor": 3, "dir": "up"})
    add_entity("DeskSpot", 308, 108, 16, 16, {"agentId": "koordinator", "room": "Ruang CEO", "floor": 3, "dir": "up"})
    add_entity("DeskSpot", 424, 108, 16, 16, {"agentId": "tim-desain", "room": "Studio Desain", "floor": 3, "dir": "up"})
    add_entity("DeskSpot", 174, 188, 16, 16, {"agentId": "tim-riset", "room": "Lab Riset", "floor": 2, "dir": "up"})
    add_entity("DeskSpot", 308, 188, 16, 16, {"agentId": "tim-konten", "room": "Studio Konten", "floor": 2, "dir": "up"})
    add_entity("DeskSpot", 424, 188, 16, 16, {"agentId": "tim-kantor", "room": "Divisi Operasional", "floor": 2, "dir": "up"})

    # Subagent Slots
    add_entity("SubagentSlot", 216, 188, 16, 16, {"floor": 2, "dir": "up"})
    add_entity("SubagentSlot", 218, 108, 16, 16, {"floor": 3, "dir": "up"})
    add_entity("SubagentSlot", 342, 188, 16, 16, {"floor": 2, "dir": "up"})
    add_entity("SubagentSlot", 392, 108, 16, 16, {"floor": 3, "dir": "up"})

    # Lounge Spots (Lt.1 y = 268)
    for lx, act, d in (
        (244, "coffee", "up"), (264, "coffee", "up"), (284, "coffee", "left"),
        (312, "rest", "down"), (332, "rest", "down"), (294, "rest", "right"), (352, "rest", "left"), (322, "rest", "up"),
        (416, "gaming", "up"), (442, "gaming", "up"),
    ):
        add_entity("LoungeSpot", lx, 268, 16, 16, {"activity": act, "floor": 1, "dir": d})

    # Rich Multi-Tile Aseprite Props per Division
    for px, py, anim in (
        # Lt.3
        (140, 94, "bookshelf"), (184, 108, "desk_blue"), (228, 96, "server_rack"),
        (308, 80, "org_board"), (308, 108, "desk_indigo"), (354, 108, "ceo_trophy"),
        (424, 108, "desk_pink"), (414, 108, "design_props"), (468, 108, "plant_pot"),
        # Lt.2
        (140, 174, "bookshelf"), (186, 188, "lab_bench"),
        (274, 188, "studio_rig"), (308, 188, "desk_amber"),
        (424, 188, "desk_emerald"), (466, 188, "filing_cabinet"),
        # Lt.1
        (152, 268, "desk_cyan"),
        (254, 268, "coffee_bar"), (322, 268, "sofa_lounge"), (428, 268, "tv_ps5"),
        # Exterior
        (34, 304, "tree_oak"), (78, 304, "tree_oak"), (556, 304, "tree_oak"), (602, 304, "tree_oak"),
        (14, 304, "streetlamp"), (98, 304, "streetlamp"), (538, 304, "streetlamp"), (622, 304, "streetlamp"),
        (152, 38, "chimney"),
    ):
        add_entity("Prop", px, py, 32, 32, {"anim": anim})

    # Room Labels
    for name, rx, ry, col in (
        ("Divisi Engineering", 184, 118, "#3b82f6"),
        ("Ruang CEO", 308, 118, "#6366f1"),
        ("Studio Desain", 424, 118, "#ec4899"),
        ("Lab Riset", 184, 198, "#0891b2"),
        ("Studio Konten", 308, 198, "#d97706"),
        ("Divisi Operasional", 424, 198, "#059669"),
        ("Pantry & Lounge", 320, 278, "#d97706"),
    ):
        add_entity("RoomLabel", rx, ry, 80, 12, {"name": name, "color": col})

    ldtk = {
        "__header__": {"fileType": "LDtk Project JSON", "app": "LDtk", "schema": "https://ldtk.io/files/JSON_SCHEMA"},
        "jsonVersion": "1.5.3",
        "worldGridWidth": cols * gs,
        "worldGridHeight": rows * gs,
        "defaultGridSize": gs,
        "bgColor": "#8f759c",
        "defs": {
            "layers": [
                {"identifier": "Entities", "type": "Entities", "gridSize": gs, "uid": 1},
                {"identifier": "Floors_Trim", "type": "Tiles", "gridSize": gs, "tilesetDefUid": 100, "uid": 2},
                {"identifier": "Back_Walls", "type": "Tiles", "gridSize": gs, "tilesetDefUid": 100, "uid": 3},
                {"identifier": "Exterior_Ground", "type": "Tiles", "gridSize": gs, "tilesetDefUid": 100, "uid": 4},
            ],
            "entities": [
                {"identifier": "DeskSpot", "width": 16, "height": 16, "uid": 10},
                {"identifier": "SubagentSlot", "width": 16, "height": 16, "uid": 11},
                {"identifier": "LoungeSpot", "width": 16, "height": 16, "uid": 12},
                {"identifier": "Prop", "width": 32, "height": 32, "uid": 13},
                {"identifier": "RoomLabel", "width": 80, "height": 12, "uid": 14},
            ],
            "tilesets": [
                {
                    "identifier": "OfficeTiles",
                    "uid": 100,
                    "relPath": "tileset.png",
                    "pxWid": 512,
                    "pxHei": 256,
                    "tileGridSize": gs,
                    "spacing": 0,
                    "padding": 0,
                }
            ],
        },
        "levels": [
            {
                "identifier": "AntigravityHQ",
                "uid": 0,
                "worldX": 0,
                "worldY": 0,
                "pxWid": cols * gs,
                "pxHei": rows * gs,
                "bgColor": "#8f759c",
                "layerInstances": [
                    {
                        "__identifier": "Entities",
                        "__type": "Entities",
                        "__cWid": cols,
                        "__cHei": rows,
                        "__gridSize": gs,
                        "entityInstances": entities,
                    },
                    {
                        "__identifier": "Floors_Trim",
                        "__type": "Tiles",
                        "__cWid": cols,
                        "__cHei": rows,
                        "__gridSize": gs,
                        "__tilesetDefUid": 100,
                        "__tilesetRelPath": "tileset.png",
                        "gridTiles": trim_tiles,
                    },
                    {
                        "__identifier": "Back_Walls",
                        "__type": "Tiles",
                        "__cWid": cols,
                        "__cHei": rows,
                        "__gridSize": gs,
                        "__tilesetDefUid": 100,
                        "__tilesetRelPath": "tileset.png",
                        "gridTiles": wall_tiles,
                    },
                    {
                        "__identifier": "Exterior_Ground",
                        "__type": "Tiles",
                        "__cWid": cols,
                        "__cHei": rows,
                        "__gridSize": gs,
                        "__tilesetDefUid": 100,
                        "__tilesetRelPath": "tileset.png",
                        "gridTiles": ext_tiles,
                    },
                ],
            }
        ],
    }

    (ASSETS_DIR / "office.ldtk").write_text(json.dumps(ldtk, indent=2), encoding="utf-8")


if __name__ == "__main__":
    build_tileset()
    build_emotes()
    build_props()
    build_characters()
    build_ldtk_map()
    print("640x368 assets built successfully in", ASSETS_DIR)
