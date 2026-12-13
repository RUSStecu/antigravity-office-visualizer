/**
 * Antigravity Corp — Chunky 16-Bit GBA / Storybook 2D Pixel Art Office
 * Strict 1:1 native pixel grid with pure integer NEAREST upscaling (zero mixels),
 * pure 2D flat orthographic front view, stepped color bands (zero gradients/glow),
 * warm 1px outlines, and round-headed chibi sprites (~22px native height).
 */
import { STATE_LABELS, STATE_COLORS, createOfficeController } from "./shared-ui.js";

// -------------------- Cozy Pastel Loft Palette (Flat Solid & Stepped Bands) --------------------
const PAL = {
  outline: "#3b2a22",       // Warm dark brown/charcoal 1px outline (never #000000)
  outlineSoft: "#594136",
  skyDay1: "#f59eb0",       // Stepped band 1 (top)
  skyDay2: "#fbbca4",       // Stepped band 2 (mid)
  skyDay3: "#fde5a6",       // Stepped band 3 (horizon)
  skyNight1: "#1c1836",
  skyNight2: "#28224a",
  skyNight3: "#382f62",
  cloudTop: "#fffdf8",
  cloudShade: "#e8d7d5",
  cloudNightTop: "#6d6496",
  cloudNightShade: "#4b4370",
  hillDayBack: "#b58ea6",
  hillDayFront: "#8f7a99",
  hillNightBack: "#2c2447",
  hillNightFront: "#201a36",
  skylineDay: "#9e88a6",
  skylineShadeDay: "#826d8a",
  skylineNight: "#2b2345",
  skylineShadeNight: "#1f1933",
  skylineWinDay: "#fef3c7",
  skylineWinNight: "#fbbf24",
  grassDay: "#6e9963",
  grassBandDay: "#5c8552",
  grassSpeckDay: "#83ad76",
  grassNight: "#234232",
  grassBandNight: "#1a3326",
  grassSpeckNight: "#315743",
  sidewalkDay: "#f5ebe0",
  sidewalkEdgeDay: "#ccb7a6",
  sidewalkNight: "#5c4d42",
  sidewalkEdgeNight: "#40352d",
  road: "#4a4e69",
  roadStripe: "#ede5dc",
  treeTrunk: "#70472e",
  treeTrunkShade: "#52321f",
  treeDark: "#3a6941",
  treeMid: "#5b8f4e",
  treeLight: "#8ab867",
  wallBackDay: "#faedcd",
  wallShadeDay: "#eddab2",
  wallWainscotDay: "#c99668",
  wallBackNight: "#9e7a5c",
  wallShadeNight: "#826247",
  wallL1Day: "#ede6dc",
  wallL1Night: "#8c7f75",
  woodFloor: "#a87349",
  woodFloorAlt: "#96633c",
  tileA: "#f5ebe0",
  tileB: "#decbb8",
  tileNightA: "#6e5f55",
  tileNightB: "#594c44",
  columnMain: "#d9c5b2",
  columnShade: "#b89f8a",
  roofMain: "#9c6240",
  roofHi: "#b87852",
  slabMain: "#7f5236",
  slabTop: "#b8825a",
  slabBot: "#4d3121",
  signBg: "#4a3324",
  signTextDay: "#fef3c7",
  signTextNight: "#fde68a",
  winDay: "#bfe6f7",
  winFrame: "#6c462f",
  winNight: "#fde047",
  deskTop: "#f7ecd2",
  deskFront: "#c79263",
  sofaMain: "#e07a5f",
  sofaBack: "#bd583e",
  elevShaft: "#4a3d36",
  elevInner: "#2b221e",
  elevCab: "#e89858",
  elevCabIn: "#fef3c7",
  selectBg: "#f59e0b",
  shadowFlat: "#4d6b47",
  shadowFloor: "#7a5132",
};

// -------------------- Single 3-Story Flat Orthographic Building Layout --------------------
const BLDG = {
  left: 58,
  right: 366,
  elevX: 349,
  elevLeft: 339,
  elevW: 20,
  floors: {
    3: { ceilingY: 52,  floorY: 114, hallY: 107, label: "LT.3" },
    2: { ceilingY: 124, floorY: 186, hallY: 179, label: "LT.2" },
    1: { ceilingY: 196, floorY: 258, hallY: 251, label: "LT.1" },
  },
};

const ROOMS = {
  "Divisi Engineering": { x: 64,  y: 54,  w: 90,  h: 60, floor: 3, color: "#3b82f6" },
  "Ruang CEO":          { x: 156, y: 54,  w: 92,  h: 60, floor: 3, color: "#6366f1" },
  "Studio Desain":      { x: 250, y: 54,  w: 88,  h: 60, floor: 3, color: "#ec4899" },
  "Lab Riset":          { x: 64,  y: 126, w: 90,  h: 60, floor: 2, color: "#0891b2" },
  "Studio Konten":      { x: 156, y: 126, w: 92,  h: 60, floor: 2, color: "#d97706" },
  "Divisi Operasional": { x: 250, y: 126, w: 88,  h: 60, floor: 2, color: "#059669" },
  "Pantry & Lounge":    { x: 64,  y: 198, w: 274, h: 60, floor: 1, color: "#78716c" },
};

const DESK_SPOTS = {
  "tim-ngoding": { x: 106, y: 94,  dir: "up", floor: 3, room: "Divisi Engineering" },
  "koordinator": { x: 202, y: 94,  dir: "up", floor: 3, room: "Ruang CEO" },
  "tim-desain":  { x: 294, y: 94,  dir: "up", floor: 3, room: "Studio Desain" },
  "tim-riset":   { x: 94,  y: 166, dir: "up", floor: 2, room: "Lab Riset" },
  "tim-konten":  { x: 202, y: 166, dir: "up", floor: 2, room: "Studio Konten" },
  "tim-kantor":  { x: 294, y: 166, dir: "up", floor: 2, room: "Divisi Operasional" },
};

const SUBAGENT_DESK_SLOTS = [
  { x: 134, y: 168, dir: "up", floor: 2 },
  { x: 134, y: 96,  dir: "up", floor: 3 },
  { x: 118, y: 176, dir: "up", floor: 2 },
  { x: 274, y: 96,  dir: "up", floor: 3 },
];

const LOUNGE_SPOTS = {
  coffee: [
    { x: 88,  y: 240, dir: "up",   floor: 1 },
    { x: 110, y: 242, dir: "up",   floor: 1 },
    { x: 128, y: 246, dir: "left", floor: 1 },
  ],
  rest: [
    { x: 190, y: 232, dir: "down",  floor: 1 },
    { x: 210, y: 232, dir: "down",  floor: 1 },
    { x: 166, y: 242, dir: "right", floor: 1 },
    { x: 234, y: 242, dir: "left",  floor: 1 },
    { x: 200, y: 251, dir: "up",    floor: 1 },
  ],
  gaming: [
    { x: 284, y: 247, dir: "up", floor: 1 },
    { x: 308, y: 247, dir: "up", floor: 1 },
  ],
};

// -------------------- 1:1 Native Buffer & Pure Integer NEAREST Camera --------------------
const canvas = document.getElementById("office-canvas");
const ctx = canvas.getContext("2d");
const bufCanvas = document.createElement("canvas");
const bufCtx = bufCanvas.getContext("2d");
const labelsLayer = document.getElementById("labels-layer");
const appEl = document.getElementById("app");
const styleBadgeEl = document.getElementById("style-badge");
if (styleBadgeEl) styleBadgeEl.textContent = "Cozy Pastel Loft";

const cam = {
  cx: 216,
  cy: 152,
  zoom: 3, // Strictly integer 1, 2, 3, 4, 5
  dragging: false,
  downX: 0,
  downY: 0,
  lastX: 0,
  lastY: 0,
  goal: null,
};

function drawerOffsetForZoom(z) {
  const drawerOpen = window.innerWidth > 820 && !document.getElementById("side-drawer")?.classList.contains("collapsed");
  return drawerOpen ? Math.round((325 / 2) / z) : 0;
}

function getDefaultCamera() {
  const drawerOpen = window.innerWidth > 820 && !document.getElementById("side-drawer")?.classList.contains("collapsed");
  const usableW = drawerOpen ? window.innerWidth - 330 : window.innerWidth;
  const usableH = window.innerHeight - 130;
  // Pure integer scale factor (anti-mixel rule)
  const zoom = Math.max(1, Math.min(5, Math.floor(Math.min(usableW / 400, usableH / 296))));
  return { cx: 216 + drawerOffsetForZoom(zoom), cy: 152, zoom };
}

function fitDefaultCamera(animate = false) {
  const def = getDefaultCamera();
  if (animate) {
    cam.goal = def;
  } else {
    cam.cx = def.cx;
    cam.cy = def.cy;
    cam.zoom = def.zoom;
    cam.goal = null;
  }
}
fitDefaultCamera(false);

function focusCameraAt(wx, wy, zoom = 3) {
  const intZ = Math.max(1, Math.min(5, Math.round(zoom)));
  cam.goal = { cx: wx + drawerOffsetForZoom(intZ), cy: wy, zoom: intZ };
}

function resizeCanvas() {
  // Use pure 1:1 CSS pixels so integer zoom maps exact N x N screen pixels with ZERO mixels
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.imageSmoothingEnabled = false;
}
resizeCanvas();

function screenToWorld(sx, sy) {
  const intZ = Math.max(1, Math.round(cam.zoom));
  return {
    x: (sx - window.innerWidth * 0.5) / intZ + Math.round(cam.cx),
    y: (sy - window.innerHeight * 0.5) / intZ + Math.round(cam.cy),
  };
}

function worldToScreen(wx, wy) {
  const intZ = Math.max(1, Math.round(cam.zoom));
  const halfW = Math.floor(bufCanvas.width * 0.5);
  const halfH = Math.floor(bufCanvas.height * 0.5);
  const offsetX = Math.floor(window.innerWidth * 0.5) - halfW * intZ;
  const offsetY = Math.floor(window.innerHeight * 0.5) - halfH * intZ;
  return {
    x: offsetX + (wx - Math.round(cam.cx) + halfW) * intZ,
    y: offsetY + (wy - Math.round(cam.cy) + halfH) * intZ,
  };
}

let controller = null;

canvas.addEventListener("pointerdown", (e) => {
  cam.dragging = true;
  cam.goal = null;
  cam.downX = e.clientX;
  cam.downY = e.clientY;
  cam.lastX = e.clientX;
  cam.lastY = e.clientY;
});
window.addEventListener("pointerup", (e) => {
  if (cam.dragging && Math.hypot(e.clientX - cam.downX, e.clientY - cam.downY) < 5 && e.target === canvas) {
    const w = screenToWorld(e.clientX, e.clientY);
    let hitId = null;
    let bestDist = Infinity;
    for (const ch of characterMap.values()) {
      if (w.x >= ch.px - 9 && w.x <= ch.px + 9 && w.y >= ch.py - 23 && w.y <= ch.py + 4) {
        const d = Math.hypot(w.x - ch.px, w.y - (ch.py - 10));
        if (d < bestDist) {
          bestDist = d;
          hitId = ch.data.id;
        }
      }
    }
    if (controller) {
      if (hitId) controller.selectAgent(hitId, true);
      else controller.clearSelection();
    }
  }
  cam.dragging = false;
});
canvas.addEventListener("contextmenu", (e) => e.preventDefault());
window.addEventListener("pointermove", (e) => {
  if (!cam.dragging) return;
  const intZ = Math.max(1, Math.round(cam.zoom));
  const dx = e.clientX - cam.lastX;
  const dy = e.clientY - cam.lastY;
  cam.lastX = e.clientX;
  cam.lastY = e.clientY;
  cam.cx -= dx / intZ;
  cam.cy -= dy / intZ;
});
canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  cam.goal = null;
  // Strictly integer zoom steps (1x, 2x, 3x, 4x, 5x)
  cam.zoom = Math.max(1, Math.min(5, cam.zoom + (e.deltaY < 0 ? 1 : -1)));
}, { passive: false });

document.querySelectorAll("[data-cam]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const p = btn.dataset.cam;
    if (p === "iso" || p === "top" || p === "all") fitDefaultCamera(true);
    if (p === "lounge") focusCameraAt(202, 228, 3);
  });
});

document.querySelectorAll("[data-floor]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const f = btn.dataset.floor;
    if (f === "1") focusCameraAt(212, 228, 3);
    if (f === "2") focusCameraAt(212, 156, 3);
    if (f === "3") focusCameraAt(212, 84, 3);
    if (f === "roof") focusCameraAt(212, 34, 3);
  });
});

let isNightTheme = false;
document.getElementById("theme-btn").addEventListener("click", (e) => {
  isNightTheme = !isNightTheme;
  appEl.classList.toggle("night", isNightTheme);
  e.target.textContent = isNightTheme ? "Malam" : "Siang";
});

// -------------------- Integer 1:1 Pixel Drawing Primitives --------------------
function r(targetCtx, x, y, w, h, col) {
  targetCtx.fillStyle = col;
  targetCtx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawOutlinedBox(targetCtx, x, y, w, h, fill, outlineCol = PAL.outline) {
  r(targetCtx, x, y, w, h, outlineCol);
  if (w > 2 && h > 2) r(targetCtx, x + 1, y + 1, w - 2, h - 2, fill);
}

const cars = [
  { x: -40, y: 274, speed: 28, col: "#e05a47", dir: 1 },
  { x: 460, y: 284, speed: 22, col: "#4a90d9", dir: -1 },
];
const clouds = [
  { x: 18, y: -4, w: 30, speed: 4 },
  { x: 158, y: 4, w: 38, speed: 3 },
  { x: 348, y: -2, w: 26, speed: 5 },
];

const elevatorCab = { y: BLDG.floors[2].hallY };
const elevDoorOpen = { 1: 0, 2: 0, 3: 0 };

function drawPixelTree(targetCtx, tx, ty, phase, t) {
  const sway = Math.round(Math.sin(t * 2 + phase) * 0.7);
  // Flat ground strip shadow (no alpha)
  r(targetCtx, tx - 6, ty + 6, 12, 2, PAL.shadowFlat);
  // 1px outlined trunk
  drawOutlinedBox(targetCtx, tx - 2, ty - 2, 5, 9, PAL.treeTrunk);
  r(targetCtx, tx, ty - 1, 1, 7, PAL.treeTrunkShade);
  // Chunky GBA foliage with 1px warm outline & 3 stepped greens
  r(targetCtx, tx - 8 + sway, ty - 15, 16, 13, PAL.outline);
  r(targetCtx, tx - 6 + sway, ty - 18, 12, 4, PAL.outline);
  r(targetCtx, tx - 7 + sway, ty - 14, 14, 11, PAL.treeDark);
  r(targetCtx, tx - 6 + sway, ty - 17, 12, 9, PAL.treeMid);
  r(targetCtx, tx - 4 + sway, ty - 16, 7, 5, PAL.treeLight);
}

function drawIndoorPotPlant(targetCtx, px, py) {
  drawOutlinedBox(targetCtx, px - 3, py - 5, 7, 5, "#d97a54");
  r(targetCtx, px - 4, py - 10, 9, 5, PAL.outline);
  r(targetCtx, px - 3, py - 9, 7, 4, PAL.treeDark);
  r(targetCtx, px - 2, py - 11, 5, 3, PAL.treeLight);
}

function drawPixelDesk(targetCtx, night, dx, dy, accentCol, t, phase = 0) {
  // Chair (pure flat 2D orthographic front view)
  drawOutlinedBox(targetCtx, dx - 6, dy + 1, 12, 7, accentCol);
  r(targetCtx, dx - 5, dy + 6, 10, 2, PAL.outline);
  // Desk body with 1px warm outline
  drawOutlinedBox(targetCtx, dx - 16, dy - 9, 32, 11, PAL.deskFront);
  r(targetCtx, dx - 15, dy - 8, 30, 4, PAL.deskTop);
  // Dual Monitors (1px warm outline)
  drawOutlinedBox(targetCtx, dx - 12, dy - 15, 10, 6, night ? "#60a5fa" : accentCol);
  drawOutlinedBox(targetCtx, dx + 2,  dy - 15, 10, 6, "#38bdf8");
  if (Math.floor(t * 3 + phase) % 2 === 0) {
    r(targetCtx, dx - 9, dy - 13, 4, 1, "#fffbeb");
    r(targetCtx, dx + 5, dy - 13, 3, 1, "#fffbeb");
  }
  // Desk lamp & keyboard & mug
  r(targetCtx, dx - 15, dy - 13, 2, 4, PAL.outline);
  r(targetCtx, dx - 16, dy - 15, 4, 2, night ? "#fef08a" : "#e8d5b7");
  r(targetCtx, dx - 5, dy - 5, 10, 2, PAL.outlineSoft);
  r(targetCtx, dx + 9, dy - 6, 3, 3, accentCol);
}

function drawBookshelf(targetCtx, bx, by) {
  drawOutlinedBox(targetCtx, bx, by, 16, 11, "#6b4026");
  const cols = ["#d9534f", "#4a90d9", "#5cb85c", "#f0ad4e"];
  for (let i = 0; i < 4; i++) {
    r(targetCtx, bx + 2 + i * 3, by + 2, 2, 7, cols[i]);
  }
}

function drawPixelWorld(targetCtx, t, night) {
  // 1. Stepped Color-Band Sky (NO smooth gradient, NO glow)
  if (night) {
    r(targetCtx, -420, -320, 1340, 340, PAL.skyNight1);
    r(targetCtx, -420, 20,   1340, 80,  PAL.skyNight2);
    r(targetCtx, -420, 100,  1340, 140, PAL.skyNight3);
    [[14, 10], [88, 18], [150, -2], [260, 6], [390, 14], [430, 38], [-12, 42]].forEach(([sx, sy], i) => {
      if (Math.floor(t * 2 + i) % 3 !== 0) r(targetCtx, sx, sy, 2, 2, "#fef08a");
    });
  } else {
    r(targetCtx, -420, -320, 1340, 355, PAL.skyDay1);
    r(targetCtx, -420, 35,   1340, 75,  PAL.skyDay2);
    r(targetCtx, -420, 110,  1340, 130, PAL.skyDay3);
    // Flat chunky white clouds with 1px pastel bottom shade
    clouds.forEach((c) => {
      r(targetCtx, c.x, c.y, c.w, 6, PAL.cloudTop);
      r(targetCtx, c.x + 5, c.y - 4, c.w - 10, 4, PAL.cloudTop);
      r(targetCtx, c.x + 1, c.y + 5, c.w - 2, 1, PAL.cloudShade);
    });
  }

  // Layered distant hills (flat stepped bands)
  r(targetCtx, -420, 204, 1340, 32, night ? PAL.hillNightBack : PAL.hillDayBack);
  r(targetCtx, -420, 218, 1340, 20, night ? PAL.hillNightFront : PAL.hillDayFront);

  // Simple flat background city silhouettes
  const skyBuildings = [
    [-20, 118, 28, 118], [10, 92, 26, 144], [38, 140, 20, 96],
    [380, 104, 30, 132], [414, 82, 32, 154], [450, 128, 28, 108],
  ];
  skyBuildings.forEach(([bx, by, bw, bh], idx) => {
    r(targetCtx, bx, by, bw, bh, night ? PAL.skylineNight : PAL.skylineDay);
    r(targetCtx, bx + bw - 4, by, 4, bh, night ? PAL.skylineShadeNight : PAL.skylineShadeDay);
    const winCol = night ? PAL.skylineWinNight : PAL.skylineWinDay;
    for (let wy = by + 6; wy < by + bh - 8; wy += 7) {
      for (let wx = bx + 4; wx < bx + bw - 6; wx += 6) {
        if ((wx + wy + idx) % 3 !== 0) r(targetCtx, wx, wy, 3, 3, winCol);
      }
    }
  });

  // 2. Flat Ground Strip & Road at Bottom (consistent ~10px strips)
  r(targetCtx, -420, 234, 1340, 18, night ? PAL.grassNight : PAL.grassDay);
  r(targetCtx, -420, 252, 1340, 18, night ? PAL.grassBandNight : PAL.grassBandDay);
  for (let gx = -20; gx < 470; gx += 22) {
    r(targetCtx, gx, 240, 3, 2, night ? PAL.grassSpeckNight : PAL.grassSpeckDay);
  }

  // Flat sidewalk strip
  drawOutlinedBox(targetCtx, 46, 258, 336, 12, night ? PAL.sidewalkNight : PAL.sidewalkDay);
  r(targetCtx, 47, 267, 334, 2, night ? PAL.sidewalkEdgeNight : PAL.sidewalkEdgeDay);

  // Flat road strip
  r(targetCtx, -420, 270, 1340, 24, PAL.road);
  r(targetCtx, -420, 270, 1340, 1, PAL.outline);
  for (let lx = -80; lx < 520; lx += 20) {
    r(targetCtx, lx, 281, 10, 2, PAL.roadStripe);
  }
  cars.forEach((c) => {
    drawOutlinedBox(targetCtx, c.x, c.y, 14, 7, c.col);
    r(targetCtx, c.x + 3, c.y - 3, 8, 3, PAL.outline);
    r(targetCtx, c.x + 4, c.y - 2, 6, 2, "#e2e8f0");
    r(targetCtx, c.x + 2, c.y + 6, 3, 2, PAL.outline);
    r(targetCtx, c.x + 9, c.y + 6, 3, 2, PAL.outline);
    if (night) {
      r(targetCtx, c.dir > 0 ? c.x + 14 : c.x - 4, c.y + 2, 4, 2, "#fef08a");
    }
  });

  // 3. PURE 2D FLAT ORTHOGRAPHIC 3-STORY BUILDING (NO 3/4 skew or pPoly)
  const { left, right } = BLDG;
  const bTop = 40;
  const bBottom = 260;
  const bW = right - left;

  // Main exterior building frame (1px warm outline)
  drawOutlinedBox(targetCtx, left, bTop, bW, bBottom - bTop, PAL.slabBot);

  // Flat Front Roof Parapet & Rooftop Props
  drawOutlinedBox(targetCtx, left - 2, bTop - 4, bW + 4, 8, PAL.roofMain);
  r(targetCtx, left - 1, bTop - 3, bW + 2, 2, PAL.roofHi);
  drawOutlinedBox(targetCtx, 76, bTop - 12, 22, 8, "#8c7a6b");
  r(targetCtx, 312, bTop - 18, 2, 14, PAL.outline);
  r(targetCtx, 311, bTop - 20, 4, 3, Math.floor(t * 2) % 2 === 0 ? "#e05a47" : "#f59e0b");

  // Rooftop Signboard (1px warm outline)
  drawOutlinedBox(targetCtx, 148, bTop - 20, 124, 15, PAL.signBg);
  targetCtx.font = "bold 7px monospace";
  targetCtx.fillStyle = night ? PAL.signTextNight : PAL.signTextDay;
  targetCtx.fillText("ANTIGRAVITY CORP HQ", 160, bTop - 10);

  // 4. INTERIOR FLOORS (Lt.3, Lt.2, Lt.1) — Flat Front View
  [3, 2].forEach((flNum) => {
    const fl = BLDG.floors[flNum];
    const topY = fl.ceilingY;
    const h = fl.floorY - fl.ceilingY;

    // Stepped wall bands (upper cream + wainscoting band)
    r(targetCtx, left + 4, topY, bW - 8, 16, night ? PAL.wallBackNight : PAL.wallBackDay);
    r(targetCtx, left + 4, topY + 16, bW - 8, 6, night ? PAL.wallShadeNight : PAL.wallWainscotDay);
    r(targetCtx, left + 4, topY + 22, bW - 8, 1, PAL.outline);

    // Windows with 1px warm outline (NO smooth highlight gradients)
    [72, 166, 260].forEach((wx) => {
      drawOutlinedBox(targetCtx, wx, topY + 4, 68, 14, night ? PAL.winNight : PAL.winDay, PAL.winFrame);
      r(targetCtx, wx + 22, topY + 5, 1, 12, PAL.winFrame);
      r(targetCtx, wx + 45, topY + 5, 1, 12, PAL.winFrame);
      if (!night) {
        r(targetCtx, wx + 2, topY + 6, 6, 2, "#ffffff");
        r(targetCtx, wx + 24, topY + 6, 6, 2, "#ffffff");
      }
    });

    // Flat wood floor planks (stepped alternating bands)
    r(targetCtx, left + 4, topY + 23, bW - 8, h - 23, PAL.woodFloor);
    for (let y = topY + 28; y < fl.floorY; y += 6) {
      r(targetCtx, left + 4, y, bW - 8, 1, PAL.woodFloorAlt);
    }

    // Cozy string fairy lights (crisp 2px bulbs, NO bloom)
    for (let fx = left + 14; fx < right - 32; fx += 12) {
      const bulbCol = (fx % 24 === 0) ? "#fde047" : "#fda4af";
      r(targetCtx, fx, topY + 2 + ((fx / 12) % 2), 2, 2, bulbCol);
    }
  });

  // Lantai 1 (Pantry & Lounge)
  const fl1 = BLDG.floors[1];
  r(targetCtx, left + 4, fl1.ceilingY, bW - 8, 22, night ? PAL.wallL1Night : PAL.wallL1Day);
  r(targetCtx, left + 4, fl1.ceilingY + 22, bW - 8, 1, PAL.outline);
  drawOutlinedBox(targetCtx, 160, fl1.ceilingY + 4, 44, 18, night ? PAL.winNight : PAL.winDay, PAL.winFrame);
  r(targetCtx, 181, fl1.ceilingY + 5, 2, 16, PAL.winFrame);

  // Checkered tile floor on Lt.1
  r(targetCtx, left + 4, fl1.ceilingY + 23, bW - 8, fl1.floorY - (fl1.ceilingY + 23), night ? PAL.tileNightA : PAL.tileA);
  for (let ty = fl1.ceilingY + 23; ty < fl1.floorY; ty += 6) {
    for (let tx = left + 4; tx < right - 6; tx += 8) {
      if (((tx + ty) / 6) % 2 === 0) r(targetCtx, tx, ty, 8, 5, night ? PAL.tileNightB : PAL.tileB);
    }
  }
  for (let fx = left + 14; fx < right - 32; fx += 12) {
    r(targetCtx, fx, fl1.ceilingY + 2 + ((fx / 12) % 2), 2, 2, "#fde047");
  }

  // Room Floor Rug Strips (flat solid colors, NO alpha)
  Object.entries(ROOMS).forEach(([name, rm]) => {
    if (name === "Pantry & Lounge") return;
    r(targetCtx, rm.x + 10, rm.y + 28, rm.w - 20, 2, rm.color);
  });

  // Room dividers (1px warm outline)
  [154, 248].forEach((px) => {
    r(targetCtx, px, BLDG.floors[3].ceilingY + 2, 2, 42, PAL.outlineSoft);
    r(targetCtx, px, BLDG.floors[2].ceilingY + 2, 2, 42, PAL.outlineSoft);
  });

  // 5. VERTICAL ELEVATOR SHAFT + ANIMATED SLIDING DOORS
  drawOutlinedBox(targetCtx, BLDG.elevLeft, 50, BLDG.elevW, 210, PAL.elevInner, PAL.elevShaft);
  r(targetCtx, BLDG.elevLeft + 4, 52, 1, 206, PAL.outlineSoft);
  r(targetCtx, BLDG.elevLeft + BLDG.elevW - 5, 52, 1, 206, PAL.outlineSoft);

  const cabTop = Math.round(elevatorCab.y - 20);
  drawOutlinedBox(targetCtx, BLDG.elevLeft + 3, cabTop, BLDG.elevW - 6, 18, PAL.elevCab);
  r(targetCtx, BLDG.elevLeft + 5, cabTop + 2, BLDG.elevW - 10, 13, PAL.elevCabIn);
  r(targetCtx, BLDG.elevLeft + 9, cabTop - 2, 4, 2, "#f59e0b");

  [3, 2, 1].forEach((f) => {
    const fy = BLDG.floors[f].floorY - 22;
    const doorOpen = elevDoorOpen[f] || 0;
    const halfW = (BLDG.elevW - 6) * 0.5;
    const panelW = Math.max(1, Math.round(halfW * (1 - doorOpen * 0.85)));
    drawOutlinedBox(targetCtx, BLDG.elevLeft + 2, fy, BLDG.elevW - 4, 20, PAL.elevShaft);
    r(targetCtx, BLDG.elevLeft + 3, fy + 2, panelW, 17, "#9e8b7d");
    r(targetCtx, BLDG.elevLeft + BLDG.elevW - 3 - panelW, fy + 2, panelW, 17, "#9e8b7d");
    const cabAtThisFloor = Math.abs(elevatorCab.y - BLDG.floors[f].hallY) < 10;
    r(targetCtx, BLDG.elevLeft + 9, fy, 3, 2, cabAtThisFloor ? "#22c55e" : PAL.outlineSoft);
  });

  // Floor Slabs (flat stepped bands with 1px warm outline)
  [BLDG.floors[3].floorY, BLDG.floors[2].floorY, BLDG.floors[1].floorY].forEach((sy) => {
    drawOutlinedBox(targetCtx, left, sy, bW, 10, PAL.slabMain);
    r(targetCtx, left + 1, sy + 1, bW - 2, 2, PAL.slabTop);
    r(targetCtx, left + 1, sy + 7, bW - 2, 2, PAL.slabBot);
  });

  // Side Columns (pure flat front view)
  drawOutlinedBox(targetCtx, left, bTop, 6, bBottom - bTop, PAL.columnMain);
  drawOutlinedBox(targetCtx, right - 6, bTop, 6, bBottom - bTop, PAL.columnShade);

  // Floor Badges (LT.3, LT.2, LT.1)
  [3, 2, 1].forEach((f) => {
    const fl = BLDG.floors[f];
    drawOutlinedBox(targetCtx, left - 22, fl.ceilingY + 24, 20, 10, PAL.signBg);
    targetCtx.font = "bold 5px monospace";
    targetCtx.fillStyle = PAL.signTextDay;
    targetCtx.fillText(fl.label, left - 19, fl.ceilingY + 31);
  });

  // 6. FURNITURE & PROPS (1px warm outline, pure flat front view)
  // Org Chart Board in CEO room
  drawOutlinedBox(targetCtx, 180, 58, 44, 13, "#fffdf8");
  r(targetCtx, 197, 60, 10, 3, "#6366f1");
  r(targetCtx, 186, 65, 7, 2, "#3b82f6");
  r(targetCtx, 198, 65, 7, 2, "#ec4899");
  r(targetCtx, 210, 65, 7, 2, "#0891b2");

  // Server rack in Engineering
  drawOutlinedBox(targetCtx, 138, 64, 11, 16, "#475569");
  if (Math.floor(t * 4) % 2 === 0) r(targetCtx, 141, 68, 2, 2, "#22c55e");
  if (Math.floor(t * 3) % 2 === 1) r(targetCtx, 144, 72, 2, 2, "#38bdf8");

  drawBookshelf(targetCtx, 70, 68);
  drawPixelDesk(targetCtx, night, 106, 86, "#3b82f6", t, 1);
  drawPixelDesk(targetCtx, night, 202, 86, "#6366f1", t, 0);
  drawPixelDesk(targetCtx, night, 294, 86, "#ec4899", t, 2);

  drawBookshelf(targetCtx, 70, 140);
  drawBookshelf(targetCtx, 318, 140);
  drawPixelDesk(targetCtx, night, 94,  158, "#0891b2", t, 3);
  drawPixelDesk(targetCtx, night, 134, 160, "#0284c7", t, 4);
  drawPixelDesk(targetCtx, night, 202, 158, "#d97706", t, 5);
  drawPixelDesk(targetCtx, night, 294, 158, "#059669", t, 6);

  // Studio lamp & printer on Lt.2
  r(targetCtx, 226, 150, 2, 10, PAL.outline);
  drawOutlinedBox(targetCtx, 223, 144, 8, 8, "#fef08a");
  drawOutlinedBox(targetCtx, 320, 166, 14, 10, "#f1ebe4");
  r(targetCtx, 322, 168, 10, 4, "#64748b");
  r(targetCtx, 330, 173, 2, 2, "#22c55e");

  // Indoor potted plants
  drawIndoorPotPlant(targetCtx, 162, 112);
  drawIndoorPotPlant(targetCtx, 258, 112);
  drawIndoorPotPlant(targetCtx, 162, 184);
  drawIndoorPotPlant(targetCtx, 258, 184);

  // Pantry Counter & Espresso Machine (Lt.1)
  drawOutlinedBox(targetCtx, 70, 216, 52, 13, PAL.deskFront);
  r(targetCtx, 71, 217, 50, 3, PAL.deskTop);
  drawOutlinedBox(targetCtx, 72, 219, 7, 8, "#e2e8f0");
  drawOutlinedBox(targetCtx, 73, 214, 5, 5, "#38bdf8");
  drawOutlinedBox(targetCtx, 88, 216, 10, 10, "#5c4d42");
  r(targetCtx, 91, 221, 4, 2, "#f59e0b");
  const steamY = 212 - (Math.floor(t * 4) % 4);
  r(targetCtx, 92, steamY, 2, 2, "#fffdf8");

  // Lounge Sofa & Table (Lt.1)
  drawOutlinedBox(targetCtx, 178, 218, 42, 14, PAL.sofaMain);
  r(targetCtx, 179, 219, 40, 4, PAL.sofaBack);
  r(targetCtx, 182, 221, 6, 5, "#fbbf24");
  r(targetCtx, 210, 221, 6, 5, "#f472b6");
  drawOutlinedBox(targetCtx, 188, 238, 22, 9, "#8c5633");
  drawOutlinedBox(targetCtx, 160, 240, 10, 8, "#38bdf8");
  drawOutlinedBox(targetCtx, 228, 240, 10, 8, "#8b5cf6");

  // PS5 Gaming Corner (Lt.1)
  drawOutlinedBox(targetCtx, 274, 205, 42, 19, "#2d2a4a");
  r(targetCtx, 278, 209, 10, 2, "#22c55e");
  r(targetCtx, 302, 209, 10, 2, "#ef4444");
  const p1y = 214 + Math.round(Math.sin(t * 5) * 2);
  const p2y = 214 + Math.round(Math.cos(t * 4.5) * 2);
  r(targetCtx, 283, p1y, 4, 5, "#38bdf8");
  r(targetCtx, 303, p2y, 4, 5, "#f472b6");
  r(targetCtx, 292 + Math.round(Math.sin(t * 7) * 6), 215, 2, 2, "#fde047");
  drawOutlinedBox(targetCtx, 272, 225, 54, 7, "#64564b");
  drawOutlinedBox(targetCtx, 317, 212, 7, 13, "#f8fafc");
  r(targetCtx, 319, 213, 3, 11, PAL.outline);
  r(targetCtx, 320, 214, 1, 9, "#38bdf8");
  drawOutlinedBox(targetCtx, 277, 239, 14, 10, "#3b82f6");
  drawOutlinedBox(targetCtx, 301, 239, 14, 10, "#8b5cf6");

  // Front Door Threshold
  drawOutlinedBox(targetCtx, 170, 260, 28, 8, "#b8a898");
  r(targetCtx, 172, 262, 24, 4, "#ede5dc");

  // Outdoor Trees
  [[24, 250, 0], [38, 252, 1.4], [394, 250, 2.5], [414, 252, 3.8]].forEach(([tx, ty, ph]) => {
    drawPixelTree(targetCtx, tx, ty, ph, t);
  });

  // Room Badges (solid opaque flat tags, 1px warm outline, NO alpha)
  Object.entries(ROOMS).forEach(([name, rm]) => {
    const label = name.toUpperCase();
    targetCtx.font = "bold 4.8px monospace";
    const tw = Math.ceil(targetCtx.measureText(label).width) + 7;
    const lx = Math.round(rm.x + rm.w * 0.5 - tw * 0.5);
    const ly = Math.round(rm.y + rm.h - 10);
    r(targetCtx, lx, ly, tw, 8, PAL.outline);
    r(targetCtx, lx + 1, ly + 1, tw - 2, 6, PAL.signBg);
    r(targetCtx, lx + 2, ly + 2, 2, 4, rm.color);
    targetCtx.fillStyle = "#fffdf8";
    targetCtx.fillText(label, lx + 5, ly + 6);
  });
}

// -------------------- 16x16 Jappa-Style Crisp Emote Badges --------------------
const EMOTE_TINTS = {
  alert: "#8f1d1d",
  think: "#0e5a8a",
  star:  "#8f540a",
  heart: "#9e2a4b",
  music: "#156e4b",
};

function drawPixelEmote(targetCtx, emote, ex, ey, t) {
  if (!emote) return;
  const bob = Math.round(Math.sin(t * 6) * 1);
  const bx = Math.round(ex);
  const by = Math.round(ey + bob);
  const tint = EMOTE_TINTS[emote] || PAL.outline;

  // 1px dark-tinted outline & flat solid ivory interior (NO anti-aliasing / fringe)
  r(targetCtx, bx - 4, by - 4, 9, 8, "#fffdf5");
  r(targetCtx, bx - 3, by - 5, 7, 1, tint);
  r(targetCtx, bx - 3, by + 4, 7, 1, tint);
  r(targetCtx, bx - 5, by - 3, 1, 6, tint);
  r(targetCtx, bx + 5, by - 3, 1, 6, tint);

  if (emote === "alert") {
    r(targetCtx, bx, by - 3, 1, 4, "#e03e3e");
    r(targetCtx, bx, by + 2, 1, 1, "#e03e3e");
  } else if (emote === "think") {
    r(targetCtx, bx - 1, by - 3, 3, 1, "#0284c7");
    r(targetCtx, bx + 1, by - 2, 1, 2, "#0284c7");
    r(targetCtx, bx, by, 1, 1, "#0284c7");
    r(targetCtx, bx, by + 2, 1, 1, "#0284c7");
  } else if (emote === "star") {
    r(targetCtx, bx, by - 3, 1, 6, "#f59e0b");
    r(targetCtx, bx - 2, by - 1, 5, 2, "#f59e0b");
    r(targetCtx, bx - 1, by - 2, 3, 4, "#fde047");
  } else if (emote === "heart") {
    r(targetCtx, bx - 2, by - 2, 2, 2, "#ec4899");
    r(targetCtx, bx + 1, by - 2, 2, 2, "#ec4899");
    r(targetCtx, bx - 2, by, 5, 1, "#ec4899");
    r(targetCtx, bx - 1, by + 1, 3, 1, "#ec4899");
    r(targetCtx, bx, by + 2, 1, 1, "#ec4899");
  } else if (emote === "music") {
    r(targetCtx, bx - 1, by - 3, 3, 1, "#10b981");
    r(targetCtx, bx - 1, by - 2, 1, 4, "#10b981");
    r(targetCtx, bx + 1, by - 2, 1, 3, "#10b981");
    r(targetCtx, bx - 2, by + 1, 2, 2, "#10b981");
    r(targetCtx, bx + 1, by, 2, 2, "#10b981");
  }
}

// -------------------- Round-Headed Chibi Sprite (~22px native height) --------------------
function drawPixelCharacter(targetCtx, ch, t) {
  const x = Math.round(ch.px);
  const y = Math.round(ch.py);
  const ag = ch.data;
  const av = ag.avatar || {};
  const isFemale = ag.gender === "female";
  const skin = av.skin || "#eab68a";
  const hair = av.hair || "#4a3022";
  const outfit = av.outfit || ag.color || "#3b82f6";
  const pants = av.pants || "#334155";
  const hairStyle = av.hairStyle || (isFemale ? "ponytail" : "short_fade");
  const accessory = av.accessory || "none";
  const isTalkingPose = Boolean(ch.socialPose === "chat" && !ch.isWalking);
  const st = ch.isWalking ? "walking" : (isTalkingPose ? "chatting" : ag.state);

  // Solid flat selection base or solid ground shadow (NO alpha glow)
  if (ch.isSelected) {
    r(targetCtx, x - 6, y, 12, 3, PAL.selectBg);
  } else {
    r(targetCtx, x - 4, y + 1, 8, 2, PAL.shadowFloor);
  }

  const walkFrame = Math.floor(t * 8 + ch.phase) % 4;
  const bobY = st === "walking" ? (walkFrame % 2 === 1 ? -1 : 0) : (st === "chatting" ? Math.round(Math.sin(t * 4 + ch.phase) * 0.6) : 0);
  const seatOffset = (st === "working" || st === "rest" || st === "gaming") ? 2 : 0;
  const baseY = y + bobY + seatOffset;

  // Legs with 1px warm outline
  if (st === "working" || st === "rest" || st === "gaming") {
    r(targetCtx, x - 4, baseY - 4, 8, 4, PAL.outline);
    r(targetCtx, x - 3, baseY - 4, 2, 3, pants);
    r(targetCtx, x + 1, baseY - 4, 2, 3, pants);
  } else if (st === "walking") {
    const lStep = walkFrame === 1 ? -2 : (walkFrame === 3 ? 1 : 0);
    const rStep = walkFrame === 3 ? -2 : (walkFrame === 1 ? 1 : 0);
    r(targetCtx, x - 3, baseY - 5 + lStep, 3, 5, PAL.outline);
    r(targetCtx, x - 2, baseY - 5 + lStep, 2, 4, pants);
    r(targetCtx, x + 1, baseY - 5 + rStep, 3, 5, PAL.outline);
    r(targetCtx, x + 1, baseY - 5 + rStep, 2, 4, pants);
  } else {
    r(targetCtx, x - 4, baseY - 5, 8, 5, PAL.outline);
    r(targetCtx, x - 3, baseY - 5, 2, 4, pants);
    r(targetCtx, x + 1, baseY - 5, 2, 4, pants);
  }

  // Chunky Torso with 1px warm outline
  r(targetCtx, x - 5, baseY - 12, 10, 8, PAL.outline);
  r(targetCtx, x - 4, baseY - 11, 8, 6, outfit);
  if (isFemale) r(targetCtx, x - 4, baseY - 7, 8, 2, pants);
  r(targetCtx, x - 1, baseY - 11, 2, 1, "#fffdf8");

  // Arms & Chunky Props
  const isStretching = st === "working" && ((t + ch.phase * 2.1) % 14.0) > 12.8;
  if (isStretching) {
    drawOutlinedBox(targetCtx, x - 6, baseY - 16, 3, 6, outfit);
    drawOutlinedBox(targetCtx, x + 3, baseY - 16, 3, 6, outfit);
  } else if (st === "working") {
    const typeAlt = Math.floor(t * 9 + ch.phase) % 2;
    r(targetCtx, x - 5, baseY - 11 - typeAlt, 2, 4, outfit);
    r(targetCtx, x + 3, baseY - 11 - (1 - typeAlt), 2, 4, outfit);
  } else if (st === "coffee") {
    const sip = Math.sin(t * 2 + ch.phase) > 0.5 ? -2 : 0;
    r(targetCtx, x - 5, baseY - 11, 2, 4, outfit);
    r(targetCtx, x + 3, baseY - 12 + sip, 2, 4, outfit);
    drawOutlinedBox(targetCtx, x + 4, baseY - 12 + sip, 4, 4, "#fffdf8");
  } else if (st === "gaming") {
    const tap = Math.floor(t * 8 + ch.phase) % 2;
    r(targetCtx, x - 5, baseY - 11 - tap, 2, 4, outfit);
    r(targetCtx, x + 3, baseY - 11 - (1 - tap), 2, 4, outfit);
    drawOutlinedBox(targetCtx, x - 3, baseY - 10, 6, 3, "#f8fafc");
    r(targetCtx, x - 1, baseY - 9, 2, 1, "#38bdf8");
  } else if (st === "chatting") {
    const gest = Math.floor(t * 5 + ch.phase) % 2;
    r(targetCtx, x - 5, baseY - 12 + gest, 2, 4, outfit);
    r(targetCtx, x + 3, baseY - 13 + (1 - gest), 2, 4, outfit);
  } else if (st === "walking") {
    const swing = walkFrame === 1 ? -1 : (walkFrame === 3 ? 1 : 0);
    r(targetCtx, x - 5, baseY - 11 + swing, 2, 4, outfit);
    r(targetCtx, x + 3, baseY - 11 - swing, 2, 4, outfit);
  } else {
    r(targetCtx, x - 5, baseY - 11, 2, 4, outfit);
    r(targetCtx, x + 3, baseY - 11, 2, 4, outfit);
  }

  // Round-Proportional Chibi Head (clipped corners + 1px warm outline, NOT boxy)
  r(targetCtx, x - 3, baseY - 21, 6, 1, PAL.outline);
  r(targetCtx, x - 4, baseY - 20, 8, 7, PAL.outline);
  r(targetCtx, x - 3, baseY - 13, 6, 1, PAL.outline);
  r(targetCtx, x - 3, baseY - 20, 6, 7, skin);
  r(targetCtx, x - 4, baseY - 19, 8, 5, skin);

  // Symmetrical 1x2 px Vertical Dot Eyes (strictly 1x2 px, clean spacing)
  if (ch.dir !== "up") {
    const isBlinking = ((t + ch.phase * 1.3) % 3.8) > 3.66;
    const glance = st === "working" ? (Math.sin(t * 1.1 + ch.phase) > 0.35 ? 1 : (Math.sin(t * 1.1 + ch.phase) < -0.35 ? -1 : 0)) : 0;
    const ex = ch.dir === "left" ? -1 : (ch.dir === "right" ? 1 : glance);
    if (isBlinking) {
      r(targetCtx, x - 2 + ex, baseY - 16, 1, 1, PAL.outline);
      r(targetCtx, x + 1 + ex, baseY - 16, 1, 1, PAL.outline);
    } else {
      r(targetCtx, x - 2 + ex, baseY - 17, 1, 2, PAL.outline);
      r(targetCtx, x + 1 + ex, baseY - 17, 1, 2, PAL.outline);
    }
    if (ch.dir === "down") {
      r(targetCtx, x - 3, baseY - 15, 1, 1, "#f29d99");
      r(targetCtx, x + 2, baseY - 15, 1, 1, "#f29d99");
    }
  }

  // Chunky Layered Hair (2 stepped tones + 1px warm outline)
  if (hairStyle === "hijab") {
    r(targetCtx, x - 4, baseY - 21, 8, 3, PAL.outline);
    r(targetCtx, x - 4, baseY - 20, 8, 3, hair);
    r(targetCtx, x - 4, baseY - 18, 1, 5, hair);
    r(targetCtx, x + 3, baseY - 18, 1, 5, hair);
    r(targetCtx, x - 3, baseY - 14, 6, 2, hair);
  } else if (hairStyle === "bob") {
    r(targetCtx, x - 4, baseY - 21, 8, 3, hair);
    r(targetCtx, x - 4, baseY - 18, 1, 5, hair);
    r(targetCtx, x + 3, baseY - 18, 1, 5, hair);
  } else if (hairStyle === "ponytail") {
    r(targetCtx, x - 3, baseY - 21, 6, 3, hair);
    r(targetCtx, x - 4, baseY - 18, 2, 4, hair);
  } else if (hairStyle === "pompadour") {
    r(targetCtx, x - 3, baseY - 22, 6, 4, hair);
    r(targetCtx, x - 2, baseY - 23, 4, 1, hair);
  } else {
    r(targetCtx, x - 3, baseY - 21, 6, 3, hair);
  }

  // Chunky Accessories (1px crisp)
  if (accessory === "glasses" || accessory === "round_glasses") {
    if (ch.dir !== "up") {
      r(targetCtx, x - 3, baseY - 17, 2, 2, PAL.outlineSoft);
      r(targetCtx, x + 1, baseY - 17, 2, 2, PAL.outlineSoft);
    }
  } else if (accessory === "headset" || accessory === "mic_headset") {
    r(targetCtx, x - 4, baseY - 21, 8, 1, "#38bdf8");
    r(targetCtx, x - 4, baseY - 18, 1, 3, "#38bdf8");
    r(targetCtx, x + 3, baseY - 18, 1, 3, "#38bdf8");
  }

  if (ch.emote && ch.emoteUntil > t) {
    drawPixelEmote(targetCtx, ch.emote, x + 9, baseY - 22, t);
  }
}

// -------------------- Human-Like Social Engine, Pathfinding & Agent Sync --------------------
const characterMap = new Map();
const activeBeams = [];
const pairGreetCooldowns = new Map();
let globalNextMeetingAt = 0;
let nextLoungeBanterAt = 3.5;

const REPLY_LINES_DELEGATE = [
  "Siap, langsung kucek!",
  "Oke Bos, OTW!",
  "Beres, langsung dikerjain!",
  "Mantap, aku pegang sekarang!",
];
const REPLY_LINES_DONE = [
  "Keren, makasih ya!",
  "Mantap, lanjut istirahat!",
  "Sip, hasilnya top!",
  "Nice work!",
];
const CORRIDOR_GREETINGS = [
  ["Pagi!", "Pagi juga!"],
  ["Semangat!", "Sama-sama!"],
  ["Lanjut dulu ya", "Gas terus!"],
  ["Abis ngopi nih", "Mantap segar!"],
];
const PS5_BANTER = ["GG nih!", "Gol!!", "Awas combo!", "Rematch yuk!"];
const LOUNGE_BANTER = ["Kopinya mantap", "Break bentar ah", "Sprint aman?", "Santai dulu~"];

function setSocialReaction(ch, text, emote, durationSec, tNow, pose = null) {
  if (!ch) return;
  if (text) ch.socialBubble = text;
  ch.socialUntil = tNow + durationSec;
  if (emote) {
    ch.emote = emote;
    ch.emoteUntil = tNow + durationSec;
  }
  if (pose) ch.socialPose = pose;
}

function clearMeeting(ch) {
  if (!ch || !ch.meeting) return;
  const partner = characterMap.get(ch.meeting.partnerId);
  ch.meeting = null;
  ch.socialPose = null;
  if (partner && partner.meeting && partner.meeting.partnerId === ch.data.id) {
    partner.meeting = null;
    partner.socialPose = null;
  }
}

function floorFromY(y) {
  if (y < 120) return 3;
  if (y < 192) return 2;
  return 1;
}

function computeWaypoints(fx, fy, tx, ty, targetFloor) {
  const fromFloor = floorFromY(fy);
  const toFloor = targetFloor || floorFromY(ty);
  const pts = [];

  if (fromFloor === toFloor) {
    if (Math.hypot(tx - fx, ty - fy) < 28) {
      pts.push({ x: tx, y: ty });
      return pts;
    }
    const hallY = BLDG.floors[fromFloor].hallY;
    pts.push({ x: fx, y: hallY });
    pts.push({ x: tx, y: hallY });
    pts.push({ x: tx, y: ty });
    return pts;
  }

  const srcHallY = BLDG.floors[fromFloor].hallY;
  const dstHallY = BLDG.floors[toFloor].hallY;
  pts.push({ x: fx, y: srcHallY });
  pts.push({ x: BLDG.elevX, y: srcHallY, elev: true });
  pts.push({ x: BLDG.elevX, y: dstHallY, elev: true });
  pts.push({ x: tx, y: dstHallY });
  pts.push({ x: tx, y: ty });
  return pts;
}

function getTargetSpot(agent, index) {
  if (agent.state === "working" || agent.state === "chatting") {
    if (DESK_SPOTS[agent.id]) return DESK_SPOTS[agent.id];
    return SUBAGENT_DESK_SLOTS[index % SUBAGENT_DESK_SLOTS.length];
  }
  const pool = LOUNGE_SPOTS[agent.state] || LOUNGE_SPOTS.rest;
  return pool[index % pool.length];
}

function syncAgents(agents, selectedId = null) {
  const activeIds = new Set(agents.map((a) => a.id));
  for (const [id, ch] of characterMap.entries()) {
    if (!activeIds.has(id)) {
      ch.hudEl.remove();
      characterMap.delete(id);
    }
  }

  agents.forEach((ag, idx) => {
    const spot = getTargetSpot(ag, idx);
    let ch = characterMap.get(ag.id);
    if (!ch) {
      const hudEl = document.createElement("div");
      hudEl.className = "char-hud";
      const bubbleEl = document.createElement("div");
      bubbleEl.className = "char-bubble";
      const pillEl = document.createElement("div");
      pillEl.className = "char-pill";
      const dotEl = document.createElement("i");
      dotEl.className = "dot";
      const nameSpan = document.createElement("span");
      const roleSpan = document.createElement("span");
      roleSpan.className = "char-role";
      const titleParts = (ag.fullTitle || ag.name).split("·");
      nameSpan.textContent = ag.name;
      roleSpan.textContent = titleParts[1] ? `·${titleParts[1]}` : "";
      pillEl.append(dotEl, nameSpan, roleSpan);
      hudEl.append(bubbleEl, pillEl);
      labelsLayer.appendChild(hudEl);

      ch = {
        px: spot.x,
        py: spot.y,
        dir: spot.dir || "down",
        targetDir: spot.dir || "down",
        destX: spot.x,
        destY: spot.y,
        waypoints: [],
        isWalking: false,
        isSelected: false,
        meeting: null,
        socialBubble: "",
        socialUntil: 0,
        socialPose: null,
        emote: null,
        emoteUntil: 0,
        phase: idx * 1.5,
        hudEl,
        bubbleEl,
        dotEl,
        nameSpan,
        roleSpan,
        data: ag,
      };
      characterMap.set(ag.id, ch);
    } else {
      const titleParts = (ag.fullTitle || ag.name).split("·");
      ch.nameSpan.textContent = ag.name;
      ch.roleSpan.textContent = titleParts[1] ? `·${titleParts[1]}` : "";
      if (Math.abs(ch.destX - spot.x) > 2 || Math.abs(ch.destY - spot.y) > 2) {
        clearMeeting(ch);
        ch.destX = spot.x;
        ch.destY = spot.y;
        ch.destFloor = spot.floor;
        ch.waypoints = computeWaypoints(ch.px, ch.py, spot.x, spot.y, spot.floor);
      }
      ch.targetDir = spot.dir || "down";
      ch.data = ag;
    }

    if (!ch.destFloor) ch.destFloor = spot.floor;
    ch.isSelected = ag.id === selectedId;
    ch.hudEl.classList.toggle("selected", ch.isSelected);
    ch.dotEl.style.background = STATE_COLORS[ag.state] || "#94a3b8";
  });
}

function spawnBeam(fromId, toId, type, label = "") {
  const dst = characterMap.get(toId);
  if (!dst) return;
  const src = fromId === "user" ? null : characterMap.get(fromId);
  if (fromId !== "user" && (!src || src === dst)) return;

  const col = type === "reply" ? "#22c55e" : (type === "delegate" ? "#38bdf8" : "#f59e0b");
  const tag = type === "reply" ? "TERIMA" : (type === "delegate" ? "KIRIM" : "PROMPT");
  activeBeams.push({
    fromId,
    toId,
    x1: src ? src.px : 184,
    y1: src ? src.py - 12 : 252,
    x2: dst.px,
    y2: dst.py - 12,
    col,
    tag,
    progress: 0,
  });

  if (!src) {
    setSocialReaction(dst, (label || "Prompt baru masuk!").slice(0, 44), "alert", 2.4, performance.now() / 1000);
    return;
  }

  const tNow = performance.now() / 1000;
  const anyBusy = [...characterMap.values()].some((c) => Boolean(c.meeting));
  if (!anyBusy && tNow >= globalNextMeetingAt && (type === "delegate" || type === "reply")) {
    globalNextMeetingAt = tNow + 6.5;
    const meetOffset = dst.destX > 212 ? -15 : 15;
    const meetX = Math.max(72, Math.min(332, dst.destX + meetOffset));
    const meetY = dst.destY;
    const meetFloor = floorFromY(meetY);
    const msgA = (label || (type === "delegate" ? "Tolong cek ini ya" : "Task sudah beres!")).slice(0, 48);
    const msgB = type === "delegate"
      ? REPLY_LINES_DELEGATE[Math.floor(Math.random() * REPLY_LINES_DELEGATE.length)]
      : REPLY_LINES_DONE[Math.floor(Math.random() * REPLY_LINES_DONE.length)];

    src.meeting = { partnerId: toId, role: "visitor", phase: "approaching", timer: 0, msgA, msgB };
    dst.meeting = { partnerId: fromId, role: "host", phase: "waiting", timer: 0, msgA, msgB };
    src.waypoints = computeWaypoints(src.px, src.py, meetX, meetY, meetFloor);
    setSocialReaction(src, msgA, type === "delegate" ? "alert" : "star", 2.4, tNow);
  } else {
    setSocialReaction(dst, null, type === "delegate" ? "think" : "star", 2.0, tNow);
  }
}

controller = createOfficeController({
  themeLabel: "Cozy Pastel Loft",
  syncAgents,
  spawnBeam,
  focusAgent: (id) => {
    const ch = characterMap.get(id);
    if (ch) focusCameraAt(ch.px, ch.py - 12, 3);
  },
  onDrawerToggle: () => fitDefaultCamera(true),
});

// -------------------- Main 1:1 Native Buffer Animation Loop --------------------
let lastTime = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  const t = now / 1000;

  if (cam.goal) {
    const k = Math.min(1, dt * 7);
    cam.cx += (cam.goal.cx - cam.cx) * k;
    cam.cy += (cam.goal.cy - cam.cy) * k;
    cam.zoom = cam.goal.zoom;
    if (Math.hypot(cam.goal.cx - cam.cx, cam.goal.cy - cam.cy) < 0.5) {
      cam.goal = null;
    }
  }

  clouds.forEach((c) => {
    c.x += c.speed * dt;
    if (c.x > 460) c.x = -50;
  });
  cars.forEach((c) => {
    c.x += c.speed * c.dir * dt;
    if (c.dir > 0 && c.x > 480) c.x = -40;
    if (c.dir < 0 && c.x < -60) c.x = 480;
  });

  let walkingCount = 0;
  let elevRiderY = null;
  const doorActivity = { 1: false, 2: false, 3: false };

  for (const ch of characterMap.values()) {
    ch.isWalking = false;
    if (ch.waypoints.length > 0) {
      const wp = ch.waypoints[0];
      const dx = wp.x - ch.px;
      const dy = wp.y - ch.py;
      const dist = Math.hypot(dx, dy);
      const speed = wp.elev ? 68 : 42;
      if (dist > 1.2) {
        ch.isWalking = true;
        walkingCount += 1;
        const step = Math.min(dist, speed * dt);
        ch.px += (dx / dist) * step;
        ch.py += (dy / dist) * step;
        if (wp.elev && Math.abs(ch.px - BLDG.elevX) < 3) {
          elevRiderY = ch.py;
        }
        ch.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
      } else {
        ch.px = wp.x;
        ch.py = wp.y;
        ch.waypoints.shift();
        if (ch.waypoints.length > 0) ch.isWalking = true;
      }

      [1, 2, 3].forEach((f) => {
        if (Math.abs(ch.px - BLDG.elevX) < 20 && Math.abs(ch.py - BLDG.floors[f].hallY) < 10) {
          doorActivity[f] = true;
        }
      });
    } else {
      if (ch.meeting) {
        const partner = characterMap.get(ch.meeting.partnerId);
        if (!partner) {
          ch.meeting = null;
          ch.socialPose = null;
        } else if (ch.meeting.role === "visitor" && ch.meeting.phase === "approaching") {
          ch.meeting.phase = "talking";
          ch.meeting.timer = 0;
          if (partner.meeting) partner.meeting.phase = "talking";
          setSocialReaction(ch, ch.meeting.msgA, "heart", 1.5, t, "chat");
          partner.socialPose = "chat";
        } else if (ch.meeting.phase === "talking") {
          ch.meeting.timer += dt;
          ch.dir = ch.px < partner.px ? "right" : "left";
          ch.socialPose = "chat";
          if (ch.meeting.role === "visitor") {
            if (ch.meeting.timer > 1.3 && ch.meeting.timer < 1.3 + dt * 1.5) {
              setSocialReaction(partner, ch.meeting.msgB, "star", 1.5, t, "chat");
            }
            if (ch.meeting.timer >= 2.8) {
              const host = partner;
              ch.meeting = null;
              ch.socialPose = null;
              host.meeting = null;
              host.socialPose = null;
              host.dir = host.targetDir;
              ch.waypoints = computeWaypoints(ch.px, ch.py, ch.destX, ch.destY, ch.destFloor);
            }
          }
        } else {
          ch.dir = ch.targetDir;
        }
      } else {
        ch.socialPose = null;
        ch.dir = ch.targetDir;
      }
    }
  }

  const allChars = [...characterMap.values()];
  for (let i = 0; i < allChars.length; i++) {
    for (let j = i + 1; j < allChars.length; j++) {
      const a = allChars[i];
      const b = allChars[j];
      if (a.meeting || b.meeting) continue;
      if (!a.isWalking && !b.isWalking) continue;
      if (floorFromY(a.py) !== floorFromY(b.py)) continue;
      if (Math.hypot(a.px - b.px, a.py - b.py) < 20) {
        const pairKey = a.data.id < b.data.id ? `${a.data.id}|${b.data.id}` : `${b.data.id}|${a.data.id}`;
        if ((pairGreetCooldowns.get(pairKey) || 0) < t) {
          pairGreetCooldowns.set(pairKey, t + 14);
          const pair = CORRIDOR_GREETINGS[Math.floor(Math.random() * CORRIDOR_GREETINGS.length)];
          setSocialReaction(a, pair[0], "heart", 1.9, t);
          setSocialReaction(b, pair[1], "music", 1.9, t);
        }
      }
    }
  }

  if (t >= nextLoungeBanterAt) {
    nextLoungeBanterAt = t + 4.8;
    const gamers = allChars.filter((c) => !c.isWalking && !c.meeting && c.data.state === "gaming");
    if (gamers.length >= 1) {
      const g = gamers[Math.floor(Math.random() * gamers.length)];
      const line = PS5_BANTER[Math.floor(Math.random() * PS5_BANTER.length)];
      setSocialReaction(g, line, Math.random() > 0.5 ? "star" : "alert", 2.0, t);
    }
    const chillers = allChars.filter((c) => !c.isWalking && !c.meeting && (c.data.state === "coffee" || c.data.state === "rest"));
    if (chillers.length >= 2) {
      const c1 = chillers[Math.floor(Math.random() * chillers.length)];
      const line = LOUNGE_BANTER[Math.floor(Math.random() * LOUNGE_BANTER.length)];
      setSocialReaction(c1, line, "music", 2.2, t);
    }
  }

  if (elevRiderY !== null) {
    elevatorCab.y = elevRiderY;
  } else {
    elevatorCab.y += (BLDG.floors[2].hallY - elevatorCab.y) * Math.min(1, dt * 2.5);
  }
  [1, 2, 3].forEach((f) => {
    const target = doorActivity[f] && Math.abs(elevatorCab.y - BLDG.floors[f].hallY) < 8 ? 1 : 0;
    elevDoorOpen[f] += (target - elevDoorOpen[f]) * Math.min(1, dt * 8);
  });

  const walkEl = document.getElementById("cnt-walking");
  if (walkEl && walkingCount > 0) walkEl.textContent = String(walkingCount);

  // Resize offscreen 1:1 native buffer for integer NEAREST scale
  const intZ = Math.max(1, Math.round(cam.zoom));
  const natW = Math.ceil(window.innerWidth / intZ) + 2;
  const natH = Math.ceil(window.innerHeight / intZ) + 2;
  if (bufCanvas.width !== natW || bufCanvas.height !== natH) {
    bufCanvas.width = natW;
    bufCanvas.height = natH;
  }

  const halfW = Math.floor(natW * 0.5);
  const halfH = Math.floor(natH * 0.5);

  bufCtx.setTransform(1, 0, 0, 1, 0, 0);
  bufCtx.imageSmoothingEnabled = false;
  bufCtx.clearRect(0, 0, natW, natH);
  bufCtx.translate(halfW - Math.round(cam.cx), halfH - Math.round(cam.cy));

  drawPixelWorld(bufCtx, t, isNightTheme);

  const sortedChars = [...allChars].sort((a, b) => a.py - b.py);
  sortedChars.forEach((ch) => drawPixelCharacter(bufCtx, ch, t));

  // Crisp stepped pixel command arcs (ZERO glow / zero blur)
  for (let i = activeBeams.length - 1; i >= 0; i--) {
    const b = activeBeams[i];
    b.progress += dt * 0.38;
    if (b.progress >= 1) {
      activeBeams.splice(i, 1);
      continue;
    }
    const liveSrc = b.fromId === "user" ? null : characterMap.get(b.fromId);
    const liveDst = characterMap.get(b.toId);
    if (liveSrc) { b.x1 = liveSrc.px; b.y1 = liveSrc.py - 12; }
    if (liveDst) { b.x2 = liveDst.px; b.y2 = liveDst.py - 12; }

    const p = b.progress;
    const mx = (b.x1 + b.x2) * 0.5 + (b.y1 === b.y2 ? 0 : (b.x1 < b.x2 ? -12 : 12));
    const my = Math.min(b.y1, b.y2) - 24;
    const bx = (1 - p) * (1 - p) * b.x1 + 2 * (1 - p) * p * mx + p * p * b.x2;
    const by = (1 - p) * (1 - p) * b.y1 + 2 * (1 - p) * p * my + p * p * b.y2;

    // Stepped solid pixel dashed arc (1px crisp segments)
    for (let s = 0; s < 18; s++) {
      const sp = s / 18;
      if ((s + Math.floor(t * 10)) % 2 === 0) {
        const sx = (1 - sp) * (1 - sp) * b.x1 + 2 * (1 - sp) * sp * mx + sp * sp * b.x2;
        const sy = (1 - sp) * (1 - sp) * b.y1 + 2 * (1 - sp) * sp * my + sp * sp * b.y2;
        r(bufCtx, sx, sy, 2, 2, b.col);
      }
    }
    // Crisp 1px-outlined midpoint label (KIRIM / TERIMA / PROMPT)
    const lx = Math.round((b.x1 + 2 * mx + b.x2) * 0.25);
    const ly = Math.round((b.y1 + 2 * my + b.y2) * 0.25);
    bufCtx.font = "bold 4.5px monospace";
    const tw = Math.ceil(bufCtx.measureText(b.tag).width) + 6;
    drawOutlinedBox(bufCtx, lx - Math.floor(tw * 0.5), ly - 5, tw, 8, PAL.signBg);
    bufCtx.fillStyle = b.col;
    bufCtx.fillText(b.tag, lx - Math.floor(tw * 0.5) + 3, ly + 1);

    // Chunky outlined packet orb
    drawOutlinedBox(bufCtx, bx - 3, by - 3, 6, 6, b.col);
    r(bufCtx, bx - 1, by - 1, 2, 2, "#fffdf8");
  }

  // Integer NEAREST blit from 1:1 native buffer to display canvas (ZERO mixels)
  const offsetX = Math.floor(window.innerWidth * 0.5) - halfW * intZ;
  const offsetY = Math.floor(window.innerHeight * 0.5) - halfH * intZ;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bufCanvas, 0, 0, natW, natH, offsetX, offsetY, natW * intZ, natH * intZ);

  const placedPills = [];
  for (const ch of sortedChars) {
    const hasSocial = Boolean(ch.socialBubble && ch.socialUntil > t);
    const ag = ch.data;
    if (hasSocial) {
      ch.bubbleEl.textContent = ch.socialBubble;
      ch.bubbleEl.style.display = "block";
    } else {
      ch.bubbleEl.textContent = ag.thoughtBubble || STATE_LABELS[ag.state] || "Aktif";
      ch.bubbleEl.style.display = (ag.state === "working" || ag.state === "chatting" || ch.isSelected) ? "block" : "none";
    }
    const scr = worldToScreen(ch.px, ch.py - 22);
    let sx = scr.x;
    let sy = scr.y;
    for (const prev of placedPills) {
      if (Math.abs(sx - prev.x) < 76 && Math.abs(sy - prev.y) < 22) {
        sy = prev.y - 22;
      }
    }
    placedPills.push({ x: sx, y: sy });
    ch.hudEl.style.display = "flex";
    ch.hudEl.style.left = `${sx}px`;
    ch.hudEl.style.top = `${sy}px`;
  }
}
requestAnimationFrame(frame);

window.addEventListener("resize", () => {
  resizeCanvas();
  fitDefaultCamera(false);
});

controller.startLiveMode();
