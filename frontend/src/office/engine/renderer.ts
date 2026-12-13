import { CHAR_H, CHAR_W, getCharacterFrameSprite } from '../../characters/paperDoll';
import { WORLD_H, WORLD_W } from '../../core/constants';
import type { InteractionData, LabelMode, OfficeTheme } from '../../core/types';
import { BUILDING, FURNITURE, ROOMS } from '../layout/officeMap';
import {
  type BuildingAssetKey,
  ensureOfficeAssetsLoaded,
  getBuildingImage,
  getFurnitureImage,
} from '../sprites/assetLoader';
import { EMOTE_SPRITES } from '../sprites/furnitureSprites';
import { getCachedSprite, getOutlineSprite } from '../sprites/spriteCache';
import type { CharacterEntity, OfficeEngineState } from './officeState';

export interface RenderOptions {
  theme: OfficeTheme;
  labelMode: LabelMode;
  selectedId: string | null;
  hoveredId: string | null;
  zoom: number;
  panX: number;
  panY: number;
  interactions: InteractionData[];
}

export interface HitBox {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const CHAR_SCALE = 1; // True 1:1 native 22x34 PaperDoll (1px #2D1C16 outline) matching PixelLab assets

function drawTiledRect(
  ctx: CanvasRenderingContext2D,
  key: BuildingAssetKey,
  x: number,
  y: number,
  w: number,
  h: number,
  fallback: string,
): void {
  const img = getBuildingImage(key);
  if (!img || img.width === 0 || img.height === 0) {
    ctx.fillStyle = fallback;
    ctx.fillRect(x, y, w, h);
    return;
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const tw = img.width;
  const th = img.height;
  for (let ty = y; ty < y + h; ty += th) {
    for (let tx = x; tx < x + w; tx += tw) {
      ctx.drawImage(img, tx, ty);
    }
  }
  ctx.restore();
}

export function renderOfficeFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  engine: OfficeEngineState,
  opts: RenderOptions,
): HitBox[] {
  ensureOfficeAssetsLoaded();
  ctx.imageSmoothingEnabled = false;
  const isNight = opts.theme === 'night';

  // Clear entire viewport canvas first so zoom changes never leave trails
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = isNight ? '#0f172a' : '#3f4552';
  ctx.fillRect(0, 0, width, height);

  // ── 1. Stepped Sky Bands & Clouds / Stars ────────────────────────────────
  const skyBands = isNight
    ? ['#0f172a', '#1e1b4b', '#312e81', '#1e293b']
    : ['#7db9e8', '#a2d2f2', '#d7e7df', '#f7deb4'];
  const bandH = Math.ceil(Math.max(500, height) / skyBands.length);
  skyBands.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, i * bandH, width, bandH + 1);
  });

  ctx.save();
  const baseScale = Math.min(width / WORLD_W, height / WORLD_H);
  const scale = baseScale * opts.zoom;
  const offsetX = Math.round(width / 2 - (WORLD_W * scale) / 2 + opts.panX);
  const offsetY = Math.round(height / 2 - (WORLD_H * scale) / 2 + opts.panY);
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  if (isNight) {
    ctx.fillStyle = '#fef08a';
    [[64, 34], [140, 56], [240, 28], [760, 36], [890, 52], [960, 28]].forEach(([sx, sy]) => {
      ctx.fillRect(sx, sy, 4, 4);
    });
  } else {
    ctx.fillStyle = '#ffffff';
    [80, 320, 740, 940].forEach((bx, idx) => {
      const cx = Math.round(((bx + engine.cloudOffset) % 1160) - 80);
      const cy = 36 + (idx % 2) * 18;
      ctx.fillRect(cx, cy, 56, 14);
      ctx.fillRect(cx + 12, cy - 8, 32, 10);
    });
  }

  // City Skyline
  const towers = [
    [6, 300, 44, 270], [54, 254, 48, 316],
    [1178, 280, 46, 290], [1228, 240, 46, 330],
  ];
  towers.forEach(([tx, ty, tw, th]) => {
    ctx.fillStyle = isNight ? '#1e293b' : '#58697d';
    ctx.fillRect(tx, ty, tw, th);
    ctx.fillStyle = isNight ? '#fde047' : '#cbd5e1';
    for (let wy = ty + 14; wy < ty + th - 16; wy += 16) {
      for (let wx = tx + 8; wx < tx + tw - 10; wx += 14) {
        if ((wx + wy) % 3 !== 0) ctx.fillRect(wx, wy, 6, 8);
      }
    }
  });

  // Grass, Sidewalk & Street
  ctx.fillStyle = isNight ? '#166534' : '#6fa843';
  ctx.fillRect(-300, 566, WORLD_W + 600, 34);
  ctx.fillStyle = isNight ? '#475569' : '#b8b2ac';
  ctx.fillRect(-300, 594, WORLD_W + 600, 22);
  ctx.fillStyle = '#2d1c16';
  ctx.fillRect(-300, 616, WORLD_W + 600, 2);
  ctx.fillStyle = '#3f4552';
  ctx.fillRect(-300, 618, WORLD_W + 600, 72);
  ctx.fillStyle = '#f1f5f9';
  for (let lx = -40; lx < WORLD_W + 80; lx += 48) {
    ctx.fillRect(lx, 646, 24, 4);
  }

  // ── 2. Modular 2.5D Building Shell (Tileable PixelLab Parts) ─────────────
  const bLeft = BUILDING.left;
  const bRight = BUILDING.right;
  const bW = bRight - bLeft;
  const bTop = 140;
  const bBottom = 572;

  // Main wooden frame shell
  ctx.fillStyle = '#4f2f1e';
  ctx.fillRect(bLeft - 4, bTop, bW + 8, bBottom - bTop);
  ctx.strokeStyle = '#2d1c16';
  ctx.lineWidth = 2;
  ctx.strokeRect(bLeft - 4, bTop, bW + 8, bBottom - bTop);

  // Right 2.5D Brick Side Wall (tiled with tile_brick.png)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(bRight + 4, bTop);
  ctx.lineTo(bRight + 32, bTop - 22);
  ctx.lineTo(bRight + 32, bBottom - 12);
  ctx.lineTo(bRight + 4, bBottom);
  ctx.closePath();
  ctx.clip();
  drawTiledRect(ctx, 'tile_brick', bRight + 4, bTop - 22, 32, bBottom - bTop + 22, '#9a4f3a');
  ctx.restore();
  ctx.strokeStyle = '#2d1c16';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bRight + 4, bTop);
  ctx.lineTo(bRight + 32, bTop - 22);
  ctx.lineTo(bRight + 32, bBottom - 12);
  ctx.lineTo(bRight + 4, bBottom);
  ctx.closePath();
  ctx.stroke();

  // Angled Terracotta Roof (tiled with tile_roof.png)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(bLeft - 14, bTop);
  ctx.lineTo(bLeft + 24, 82);
  ctx.lineTo(bRight + 10, 82);
  ctx.lineTo(bRight + 38, bTop - 16);
  ctx.lineTo(bRight + 4, bTop);
  ctx.closePath();
  ctx.clip();
  drawTiledRect(ctx, 'tile_roof', bLeft - 14, 82, bW + 56, 64, '#c95d3e');
  ctx.restore();
  ctx.strokeStyle = '#2d1c16';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bLeft - 14, bTop);
  ctx.lineTo(bLeft + 24, 82);
  ctx.lineTo(bRight + 10, 82);
  ctx.lineTo(bRight + 38, bTop - 16);
  ctx.lineTo(bRight + 4, bTop);
  ctx.closePath();
  ctx.stroke();

  // Rooftop AC & Satellite Dish (PixelLab)
  const acImg = getBuildingImage('roof_ac_dish');
  if (acImg) {
    ctx.drawImage(acImg, 220, 46);
    ctx.drawImage(acImg, 1020, 46);
  }

  // Roof Signboard: ANTIGRAVITY CORP HQ
  const signW = 320;
  const signX = Math.round((bLeft + bRight) / 2 - signW / 2);
  ctx.fillStyle = '#633c24';
  ctx.fillRect(signX, 88, signW, 30);
  ctx.strokeStyle = '#2d1c16';
  ctx.lineWidth = 2;
  ctx.strokeRect(signX, 88, signW, 30);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 14px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ANTIGRAVITY CORP HQ', Math.round((bLeft + bRight) / 2), 109);

  // ── 3. Modular Rooms (Wall Tiles + Floor Tiles + Windows + Doors) ────────
  const winImg = getBuildingImage('window_curtain');
  const doorImg = getBuildingImage('room_door');
  const lobbyDoorImg = getBuildingImage('lobby_door');

  for (const room of ROOMS) {
    const isLab = room.id === 'Lab Riset';
    const isPantry = room.id === 'Pantry & Lounge' || room.id === 'Lobby & Resepsionis';
    const wallKey: BuildingAssetKey = isLab ? 'tile_wall_lab' : 'tile_wall_wood';
    const floorKey: BuildingAssetKey = isLab
      ? 'tile_floor_lab'
      : isPantry
        ? 'tile_checker'
        : 'tile_floor_wood';

    const wallH = 74;
    const floorH = room.h - wallH;
    // Tile wall horizontally only so wainscoting/baseboard stays cleanly at the bottom
    const wallImg = getBuildingImage(wallKey);
    if (wallImg && wallImg.width > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(room.x, room.y, room.w, wallH);
      ctx.clip();
      for (let tx = room.x; tx < room.x + room.w; tx += wallImg.width) {
        ctx.drawImage(wallImg, tx, room.y, wallImg.width, wallH);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = '#f5ebd6';
      ctx.fillRect(room.x, room.y, room.w, wallH);
    }
    drawTiledRect(ctx, floorKey, room.x, room.y + wallH, room.w, floorH, '#c88c55');

    // Curtained Windows
    if (winImg && room.id !== 'Lobby & Resepsionis') {
      const count = room.w > 400 ? 4 : 2;
      const spacing = room.w / (count + 1);
      for (let i = 1; i <= count; i++) {
        const wx = Math.round(room.x + spacing * i - winImg.width / 2);
        ctx.drawImage(winImg, wx, room.y + 14);
      }
    }

    // Doors — lobby entrance at front sidewalk level; interior doors flush on wall baseboard
    if (room.id === 'Lobby & Resepsionis' && lobbyDoorImg) {
      ctx.drawImage(lobbyDoorImg, room.x + 10, room.floorY - lobbyDoorImg.height);
    } else if (doorImg && room.x > 200) {
      ctx.drawImage(doorImg, room.x + 6, room.y + wallH - doorImg.height);
    }

    // Room Plaque
    const tagW = Math.min(room.w - 16, room.label.length * 7 + 22);
    const tagX = Math.round(room.x + room.w / 2 - tagW / 2);
    const tagY = room.floorY - 4;
    ctx.fillStyle = '#3b2314';
    ctx.fillRect(tagX, tagY, tagW, 13);
    ctx.strokeStyle = '#1e1b18';
    ctx.lineWidth = 1;
    ctx.strokeRect(tagX, tagY, tagW, 13);
    ctx.fillStyle = room.color;
    ctx.fillRect(tagX + 4, tagY + 4, 5, 5);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 7px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(room.label, Math.round(room.x + room.w / 2 + 4), tagY + 10);
  }

  // Floor Badges (LT.1 - LT.3)
  ([3, 2, 1] as const).forEach((fl) => {
    const fInfo = BUILDING.floors[fl];
    const fy = fInfo.ceilingY + 18;
    ctx.fillStyle = '#3b2314';
    ctx.fillRect(BUILDING.left - 54, fy, 42, 18);
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1;
    ctx.strokeRect(BUILDING.left - 54, fy, 42, 18);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 8px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(fInfo.label, BUILDING.left - 33, fy + 13);
  });

  // ── 3.5 Wall Monitors, Vents & Elevator Call Panels (PixelLab) ───────────
  const monImg = getBuildingImage('wall_monitor');
  if (monImg) {
    ctx.drawImage(monImg, 579, 168); // Divisi Operasional (LT.3)
    ctx.drawImage(monImg, 579, 310); // Divisi Engineering (LT.2)
    ctx.drawImage(monImg, 264, 310); // Lab Riset (LT.2)
  }
  const ventImg = getBuildingImage('wall_vent');
  if (ventImg) {
    ctx.drawImage(ventImg, 456, 158, 22, 22);
    ctx.drawImage(ventImg, 136, 300, 22, 22);
    ctx.drawImage(ventImg, 1026, 300, 22, 22);
  }
  const panelImg = getBuildingImage('elevator_panel');
  const closedDoorImg = getBuildingImage('elevator_cab');
  const openDoorImg = getBuildingImage('elevator_cab_open');

  // ── 4. Elevator Doors on ALL 3 Floors (LT.3, LT.2, LT.1) ────────────────
  // Open only on the floor where someone is entering/exiting; closed otherwise
  ([3, 2, 1] as const).forEach((fl) => {
    const fInfo = BUILDING.floors[fl];
    const wallBottom = fInfo.ceilingY + 74;
    if (panelImg) {
      ctx.drawImage(panelImg, 1026, wallBottom - 22, 10, 18);
    }
    const someoneNearLiftOnFloor = Array.from(engine.characters.values()).some(
      (ch) =>
        ch.floor === fl &&
        ch.floor !== ch.targetFloor &&
        Math.abs(ch.x - BUILDING.elevX) < 36,
    );
    const doorImgToDraw = someoneNearLiftOnFloor ? (openDoorImg ?? closedDoorImg) : (closedDoorImg ?? openDoorImg);
    if (doorImgToDraw) {
      const doorY = wallBottom - doorImgToDraw.height;
      ctx.drawImage(doorImgToDraw, 1040, doorY);
      ctx.drawImage(doorImgToDraw, 1084, doorY);
    }
  });

  if (isNight) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  }

  // ── 5. Outdoor Trees (PixelLab) ──────────────────────────────────────────
  const treeImg = getBuildingImage('tree');
  if (treeImg) {
    [16, 64, 1184, 1224].forEach((tx, idx) => {
      const ty = 516 + (idx % 2) * 8;
      ctx.drawImage(treeImg, tx, ty, Math.round(treeImg.width * 1.4), Math.round(treeImg.height * 1.4));
    });
  }

  // ── 6. Y-Sorted 20 PixelLab Furniture + PaperDoll Characters ─────────────
  type Drawable =
    | { kind: 'furniture'; zY: number; draw: () => void }
    | { kind: 'character'; zY: number; ch: CharacterEntity };

  const drawables: Drawable[] = [];

  for (const item of FURNITURE) {
    drawables.push({
      kind: 'furniture',
      zY: item.zY,
      draw: () => {
        const img = getFurnitureImage(item.asset);
        if (img) {
          ctx.drawImage(img, Math.round(item.x), Math.round(item.y));
        }
      },
    });
  }

  for (const ch of engine.characters.values()) {
    if (ch.inElevator) continue; // Hidden inside elevator while traveling between floors
    drawables.push({ kind: 'character', zY: ch.y, ch });
  }

  drawables.sort((a, b) => a.zY - b.zY);

  const hitBoxes: HitBox[] = [];

  for (const d of drawables) {
    if (d.kind === 'furniture') {
      d.draw();
      continue;
    }

    const ch = d.ch;
    const effectiveState = ch.isMoving ? 'walking' : ch.data.state;
    const sprite = getCharacterFrameSprite(
      ch.data.avatar,
      effectiveState,
      ch.dir,
      ch.frame,
      ch.isBlinking,
    );

    const drawW = CHAR_W * CHAR_SCALE;
    const drawH = CHAR_H * CHAR_SCALE;
    const drawX = Math.round(ch.x - drawW / 2);
    const drawY = Math.round(ch.y - drawH);

    hitBoxes.push({ id: ch.id, x: drawX, y: drawY, w: drawW, h: drawH });

    const isSelected = opts.selectedId === ch.id;
    const isHovered = opts.hoveredId === ch.id;

    if (isSelected || isHovered) {
      const outlineSprite = getOutlineSprite(
        sprite,
        isSelected ? '#facc15' : '#ffffff',
      );
      const outlineCanvas = getCachedSprite(outlineSprite, CHAR_SCALE);
      ctx.drawImage(outlineCanvas, drawX - CHAR_SCALE, drawY - CHAR_SCALE);
    }

    const charCanvas = getCachedSprite(sprite, CHAR_SCALE);
    ctx.drawImage(charCanvas, drawX, drawY);

    const emote = EMOTE_SPRITES[ch.data.state];
    if (
      emote &&
      !ch.isMoving &&
      (isSelected || isHovered || ch.data.state === 'gaming' || ch.data.id === 'koordinator')
    ) {
      const bob = Math.round(Math.sin(engine.time * 4 + ch.x) * 2);
      const emCanvas = getCachedSprite(emote, 2);
      ctx.drawImage(emCanvas, Math.round(ch.x - 10), drawY - 14 + bob);
    }
  }

  // ── 7. Command Beams ─────────────────────────────────────────────────────
  const coord = engine.characters.get('koordinator');
  if (coord) {
    for (const ch of engine.characters.values()) {
      if (ch.id === 'koordinator') continue;
      if (ch.data.state !== 'working' || ch.data.isSpecialist) continue;
      ctx.save();
      ctx.strokeStyle = ch.data.color || '#6366f1';
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(coord.x, coord.y - 24);
      ctx.quadraticCurveTo(
        (coord.x + ch.x) / 2,
        Math.min(coord.y, ch.y) - 44,
        ch.x,
        ch.y - 24,
      );
      ctx.stroke();
      ctx.restore();
    }
  }

  // ── 8. Street Cars (PixelLab) ────────────────────────────────────────────
  const carImg = getBuildingImage('car_blue');
  for (const car of engine.cars) {
    if (carImg) {
      ctx.save();
      if (car.speed < 0) {
        ctx.translate(Math.round(car.x + carImg.width), 620);
        ctx.scale(-1, 1);
        ctx.drawImage(carImg, 0, 0);
      } else {
        ctx.drawImage(carImg, Math.round(car.x), 620);
      }
      ctx.restore();
    }
  }

  // ── 9. Nameplates (Hover/Select by default) ──────────────────────────────
  for (const ch of engine.characters.values()) {
    if (ch.inElevator) continue;
    const isSelected = opts.selectedId === ch.id;
    const isHovered = opts.hoveredId === ch.id;
    const show =
      opts.labelMode === 'all' ||
      (opts.labelMode === 'auto' && !ch.data.isSpecialist) ||
      isSelected ||
      isHovered;
    if (!show) continue;

    const label = ch.data.name;
    const sub = isSelected || isHovered ? ch.data.thoughtBubble.slice(0, 32) : '';

    ctx.font = '600 10px Inter, sans-serif';
    const textW = Math.max(ctx.measureText(label).width, sub ? ctx.measureText(sub).width : 0);
    const boxW = Math.ceil(textW + 16);
    const boxH = sub ? 30 : 18;
    const bx = Math.round(ch.x - boxW / 2);
    const by = Math.round(ch.y - CHAR_H * CHAR_SCALE - boxH - 6);

    ctx.fillStyle = isSelected ? 'rgba(30, 27, 75, 0.92)' : 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.strokeStyle = isSelected ? '#facc15' : ch.data.color || '#64748b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, boxW, boxH);

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.fillText(label, ch.x, by + 12);
    if (sub) {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '500 9px Inter, sans-serif';
      ctx.fillText(sub, ch.x, by + 24);
    }
  }

  ctx.restore();
  return hitBoxes;
}
