/**
 * Antigravity Corp — Isometric Stardew Valley Diorama Office
 * Floating 3/4 isometric pixel-art island with pastel sky, fluffy clouds,
 * earthy soil rim, wooden fences, Stardew trees, pumpkin garden, cozy open-wall
 * studio deck, Y-sorted (u+v) depth, and human-like AI agent interactions.
 */
import { STATE_LABELS, STATE_COLORS, createOfficeController } from "./shared-ui.js";

// -------------------- Cozy Stardew Palette --------------------
const PALETTE = {
  outline: "#381f14",
  skyDayTop: "#fcd9c8",
  skyDayBot: "#fce6d8",
  skyNightTop: "#1b1630",
  skyNightBot: "#2b2247",
  cloudTop: "#ffffff",
  cloudShade: "#d4d8f2",
  cloudNightTop: "#5c5482",
  cloudNightShade: "#3f3861",
  grassA: "#73a83b",
  grassB: "#82b846",
  grassDark: "#578728",
  grassNightA: "#27452e",
  grassNightB: "#2f5236",
  grassNightDark: "#1b3020",
  soilTop: "#5c341f",
  soilSideL: "#472716",
  soilSideR: "#381d10",
  woodA: "#d99d66",
  woodB: "#cc8f58",
  woodLine: "#9c6334",
  woodNightA: "#63442e",
  woodNightB: "#573b27",
  woodNightLine: "#382416",
  wallTop: "#faecd2",
  wallWainscot: "#9e6236",
  wallNightTop: "#473b4f",
  wallNightWain: "#4d3222",
  fenceMain: "#8c5b38",
  fenceHi: "#b0784d",
  deskTop: "#e3af78",
  deskHi: "#f0c392",
  deskFront: "#a3683b",
  sofaMain: "#d4654a",
  sofaHi: "#e88268",
  sofaDark: "#9c3e28",
  parchmentBg: "#f5deb3",
  parchmentShade: "#e0be84",
  parchmentBorder: "#7a4424",
};

let isNightTheme = false;

// -------------------- Isometric World & Grid Geometry --------------------
const WORLD_W = 540;
const WORLD_H = 360;
const ORIGIN_X = 270;
const ORIGIN_Y = 74;
const TILE_W = 24; // half-width = 12
const TILE_H = 12; // half-height = 6
const GRID_U = 16; // 0..16
const GRID_V = 16; // 0..16

function iso(u, v) {
  return {
    x: ORIGIN_X + (u - v) * (TILE_W * 0.5),
    y: ORIGIN_Y + (u + v) * (TILE_H * 0.5),
  };
}

// Desk & lounge spots in isometric (u, v) coordinates on the 16x16 island
const DESK_SPOTS = {
  "tim-ngoding": { u: 3.4, v: 3.6, dir: "up",   room: "Divisi Engineering" },
  "koordinator": { u: 7.4, v: 3.2, dir: "up",   room: "Ruang CEO" },
  "tim-desain":  { u: 11.4, v: 3.6, dir: "up",  room: "Studio Desain" },
  "tim-riset":   { u: 3.4, v: 7.4, dir: "up",   room: "Lab Riset" },
  "tim-konten":  { u: 11.4, v: 7.4, dir: "up",  room: "Studio Konten" },
  "tim-kantor":  { u: 11.4, v: 11.0, dir: "up", room: "Divisi Operasional" },
};

const SUBAGENT_DESK_SLOTS = [
  { u: 5.2, v: 7.4, dir: "up" },
  { u: 5.2, v: 3.6, dir: "up" },
  { u: 9.2, v: 3.6, dir: "up" },
  { u: 9.2, v: 7.4, dir: "up" },
  { u: 6.2, v: 5.2, dir: "up" },
];

const LOUNGE_SPOTS = {
  coffee: [
    { u: 3.2, v: 11.8, dir: "up" },
    { u: 4.3, v: 12.1, dir: "up" },
    { u: 5.2, v: 12.2, dir: "left" },
  ],
  rest: [
    { u: 6.8, v: 11.5, dir: "down" },
    { u: 7.8, v: 11.5, dir: "down" },
    { u: 6.4, v: 12.5, dir: "right" },
    { u: 8.2, v: 12.5, dir: "left" },
    { u: 7.3, v: 13.0, dir: "up" },
  ],
  gaming: [
    { u: 9.5, v: 12.6, dir: "up" },
    { u: 10.6, v: 12.6, dir: "up" },
  ],
};

// -------------------- Canvas & Smooth Camera Setup --------------------
const canvas = document.getElementById("office-canvas");
const ctx = canvas.getContext("2d");
const labelsLayer = document.getElementById("labels-layer");
const appEl = document.getElementById("app");
const styleBadgeEl = document.getElementById("style-badge");
if (styleBadgeEl) styleBadgeEl.textContent = "Stardew Isometric";

const cam = {
  cx: WORLD_W * 0.5,
  cy: WORLD_H * 0.5,
  zoom: 2.0,
  dragging: false,
  downX: 0,
  downY: 0,
  lastX: 0,
  lastY: 0,
  goal: null,
};

function drawerOffsetForZoom(z) {
  const drawerOpen = window.innerWidth > 820 && !document.getElementById("side-drawer")?.classList.contains("collapsed");
  return drawerOpen ? (325 / 2) / z : 0;
}

function getDefaultCamera() {
  const drawerOpen = window.innerWidth > 820 && !document.getElementById("side-drawer")?.classList.contains("collapsed");
  const usableW = drawerOpen ? window.innerWidth - 330 : window.innerWidth;
  const usableH = window.innerHeight - 120;
  const zoom = Math.max(1.15, Math.min(usableW / 460, usableH / 315));
  return { cx: WORLD_W * 0.5 + drawerOffsetForZoom(zoom), cy: WORLD_H * 0.5 + 2, zoom };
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

function focusCameraAt(wx, wy, zoom = 2.95) {
  cam.goal = { cx: wx + drawerOffsetForZoom(zoom), cy: wy, zoom };
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
}
resizeCanvas();

function screenToWorld(sx, sy) {
  return {
    x: (sx - window.innerWidth * 0.5) / cam.zoom + cam.cx,
    y: (sy - window.innerHeight * 0.5) / cam.zoom + cam.cy,
  };
}

function worldToScreen(wx, wy) {
  return {
    x: (wx - cam.cx) * cam.zoom + window.innerWidth * 0.5,
    y: (wy - cam.cy) * cam.zoom + window.innerHeight * 0.5,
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
      const p = iso(ch.u, ch.v);
      if (w.x >= p.x - 10 && w.x <= p.x + 10 && w.y >= p.y - 24 && w.y <= p.y + 5) {
        const d = Math.hypot(w.x - p.x, w.y - (p.y - 10));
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
  const dx = e.clientX - cam.lastX;
  const dy = e.clientY - cam.lastY;
  cam.lastX = e.clientX;
  cam.lastY = e.clientY;
  cam.cx -= dx / cam.zoom;
  cam.cy -= dy / cam.zoom;
});
canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  cam.goal = null;
  const factor = e.deltaY < 0 ? 1.1 : 0.9;
  cam.zoom = Math.max(1.05, Math.min(5.0, cam.zoom * factor));
}, { passive: false });

document.querySelectorAll("[data-cam]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const p = btn.dataset.cam;
    if (p === "all" || p === "iso" || p === "top") fitDefaultCamera(true);
    if (p === "lounge") {
      const pt = iso(7.0, 12.0);
      focusCameraAt(pt.x, pt.y, 2.95);
    }
  });
});

document.querySelectorAll("[data-zone]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const z = btn.dataset.zone;
    let pt = iso(7.5, 7.5);
    if (z === "ceo") pt = iso(7.4, 3.4);
    if (z === "eng") pt = iso(3.8, 5.2);
    if (z === "design") pt = iso(11.4, 5.2);
    if (z === "ops") pt = iso(11.4, 11.0);
    focusCameraAt(pt.x, pt.y, 2.95);
  });
});

const themeBtn = document.getElementById("theme-btn");
themeBtn.addEventListener("click", () => {
  isNightTheme = !isNightTheme;
  appEl.classList.toggle("night-theme", isNightTheme);
  themeBtn.textContent = isNightTheme ? "Malam" : "Siang";
});

// -------------------- Pixel & Isometric Primitives --------------------
function r(targetCtx, x, y, w, h, col) {
  targetCtx.fillStyle = col;
  targetCtx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function poly(targetCtx, pts, fill, stroke = null) {
  targetCtx.beginPath();
  targetCtx.moveTo(Math.round(pts[0].x), Math.round(pts[0].y));
  for (let i = 1; i < pts.length; i++) {
    targetCtx.lineTo(Math.round(pts[i].x), Math.round(pts[i].y));
  }
  targetCtx.closePath();
  targetCtx.fillStyle = fill;
  targetCtx.fill();
  if (stroke) {
    targetCtx.strokeStyle = stroke;
    targetCtx.lineWidth = 1;
    targetCtx.stroke();
  }
}

function drawIsoTile(targetCtx, u, v, fill, stroke = null) {
  const p0 = iso(u, v);
  const p1 = iso(u + 1, v);
  const p2 = iso(u + 1, v + 1);
  const p3 = iso(u, v + 1);
  poly(targetCtx, [p0, p1, p2, p3], fill, stroke);
}

function drawStardewCloud(targetCtx, cx, cy, scale, night) {
  const top = night ? PALETTE.cloudNightTop : PALETTE.cloudTop;
  const shade = night ? PALETTE.cloudNightShade : PALETTE.cloudShade;
  const s = scale;
  r(targetCtx, cx - 22 * s, cy + 2 * s, 44 * s, 6 * s, shade);
  r(targetCtx, cx - 18 * s, cy - 3 * s, 36 * s, 7 * s, top);
  r(targetCtx, cx - 10 * s, cy - 8 * s, 16 * s, 6 * s, top);
  r(targetCtx, cx + 2 * s, cy - 6 * s, 10 * s, 5 * s, top);
  r(targetCtx, cx - 16 * s, cy + 5 * s, 32 * s, 2 * s, shade);
}

function drawParchmentBanner(targetCtx, bx, by, w, text, night) {
  const bg = night ? "#4a3525" : PALETTE.parchmentBg;
  const sh = night ? "#362519" : PALETTE.parchmentShade;
  const bd = night ? "#1f140c" : PALETTE.parchmentBorder;
  const txtCol = night ? "#fde68a" : "#3b2112";
  r(targetCtx, bx - w * 0.5, by, w, 16, bd);
  r(targetCtx, bx - w * 0.5 + 1, by + 1, w - 2, 14, bg);
  r(targetCtx, bx - w * 0.5 + 1, by + 12, w - 2, 3, sh);
  // Scroll end caps
  r(targetCtx, bx - w * 0.5 - 3, by + 1, 4, 14, bd);
  r(targetCtx, bx - w * 0.5 - 2, by + 2, 2, 12, sh);
  r(targetCtx, bx + w * 0.5 - 1, by + 1, 4, 14, bd);
  r(targetCtx, bx + w * 0.5, by + 2, 2, 12, sh);

  targetCtx.fillStyle = txtCol;
  targetCtx.font = "bold 7px monospace";
  targetCtx.textAlign = "center";
  targetCtx.fillText(text, bx, by + 10);
}

function drawPineTree(targetCtx, x, y, phase, t) {
  const sway = Math.round(Math.sin(t * 1.2 + phase) * 0.5);
  r(targetCtx, x - 7, y - 1, 14, 4, "rgba(35, 20, 10, 0.25)");
  r(targetCtx, x - 3, y - 10, 6, 11, PALETTE.outline);
  r(targetCtx, x - 2, y - 9, 4, 10, "#6e3d24");
  // Layered pine tiers
  const tiers = [
    { dy: -16, w: 22, h: 9, c1: "#1e5128", c2: "#2d7335" },
    { dy: -24, w: 18, h: 9, c1: "#245e2e", c2: "#3a8c40" },
    { dy: -31, w: 13, h: 8, c1: "#2d7335", c2: "#56ab4b" },
    { dy: -37, w: 7,  h: 6, c1: "#3a8c40", c2: "#76c456" },
  ];
  tiers.forEach((tr) => {
    r(targetCtx, x - tr.w * 0.5 + sway, y + tr.dy, tr.w, tr.h, PALETTE.outline);
    r(targetCtx, x - tr.w * 0.5 + 1 + sway, y + tr.dy + 1, tr.w - 2, tr.h - 2, tr.c1);
    r(targetCtx, x - tr.w * 0.5 + 2 + sway, y + tr.dy + 1, tr.w - 6, Math.ceil(tr.h * 0.5), tr.c2);
  });
}

function drawPlumTree(targetCtx, x, y, phase, t) {
  const sway = Math.round(Math.sin(t * 1.3 + phase) * 0.6);
  r(targetCtx, x - 8, y - 1, 16, 4, "rgba(35, 20, 10, 0.25)");
  r(targetCtx, x - 3, y - 11, 6, 12, PALETTE.outline);
  r(targetCtx, x - 2, y - 10, 4, 11, "#7a4424");
  r(targetCtx, x - 11 + sway, y - 28, 22, 17, PALETTE.outline);
  r(targetCtx, x - 9 + sway, y - 32, 18, 19, PALETTE.outline);
  r(targetCtx, x - 10 + sway, y - 27, 20, 15, "#7c2254");
  r(targetCtx, x - 8 + sway, y - 31, 16, 15, "#a8336e");
  r(targetCtx, x - 6 + sway, y - 30, 9, 8, "#d95b96");
  r(targetCtx, x + 2 + sway, y - 24, 4, 4, "#f472b6");
}

function drawFencePost(targetCtx, x, y) {
  r(targetCtx, x - 2, y - 10, 5, 11, PALETTE.outline);
  r(targetCtx, x - 1, y - 9, 3, 9, PALETTE.fenceMain);
  r(targetCtx, x - 1, y - 9, 3, 2, PALETTE.fenceHi);
}

function drawIsoFenceRun(targetCtx, u1, v1, u2, v2, steps) {
  const pA = iso(u1, v1);
  const pB = iso(u2, v2);
  // Two horizontal wooden rails
  targetCtx.strokeStyle = PALETTE.outline;
  targetCtx.lineWidth = 3;
  targetCtx.beginPath();
  targetCtx.moveTo(pA.x, pA.y - 7);
  targetCtx.lineTo(pB.x, pB.y - 7);
  targetCtx.moveTo(pA.x, pA.y - 3);
  targetCtx.lineTo(pB.x, pB.y - 3);
  targetCtx.stroke();

  targetCtx.strokeStyle = PALETTE.fenceMain;
  targetCtx.lineWidth = 1.6;
  targetCtx.beginPath();
  targetCtx.moveTo(pA.x, pA.y - 7);
  targetCtx.lineTo(pB.x, pB.y - 7);
  targetCtx.moveTo(pA.x, pA.y - 3);
  targetCtx.lineTo(pB.x, pB.y - 3);
  targetCtx.stroke();

  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const p = iso(u1 + (u2 - u1) * f, v1 + (v2 - v1) * f);
    drawFencePost(targetCtx, p.x, p.y);
  }
}

function drawPumpkin(targetCtx, x, y) {
  r(targetCtx, x - 4, y - 1, 8, 3, "rgba(35, 20, 10, 0.22)");
  r(targetCtx, x - 4, y - 6, 8, 6, PALETTE.outline);
  r(targetCtx, x - 3, y - 5, 6, 4, "#d95b16");
  r(targetCtx, x - 2, y - 5, 4, 3, "#f97316");
  r(targetCtx, x - 1, y - 7, 2, 2, "#3f7d2c");
}

function drawIndoorPlant(targetCtx, x, y) {
  r(targetCtx, x - 4, y - 1, 8, 3, "rgba(35, 20, 10, 0.2)");
  r(targetCtx, x - 3, y - 6, 6, 6, PALETTE.outline);
  r(targetCtx, x - 2, y - 5, 4, 4, "#b85d38");
  r(targetCtx, x - 5, y - 11, 10, 5, "#2d6a32");
  r(targetCtx, x - 4, y - 13, 8, 5, "#479441");
  r(targetCtx, x - 2, y - 12, 3, 2, "#76c456");
}

function drawCozyDesk(targetCtx, x, y, accentCol, night, t, phase = 0) {
  r(targetCtx, x - 11, y - 2, 22, 6, "rgba(35, 20, 10, 0.22)");
  // Desk front & legs
  r(targetCtx, x - 11, y - 9, 22, 9, PALETTE.outline);
  r(targetCtx, x - 10, y - 5, 20, 4, PALETTE.deskFront);
  // Desk top
  r(targetCtx, x - 10, y - 10, 20, 6, PALETTE.deskTop);
  r(targetCtx, x - 10, y - 10, 20, 2, PALETTE.deskHi);
  // Monitor
  const blink = Math.sin(t * 4 + phase) > 0;
  r(targetCtx, x - 5, y - 15, 10, 6, PALETTE.outline);
  r(targetCtx, x - 4, y - 14, 8, 4, night ? "#60a5fa" : accentCol);
  r(targetCtx, x - 3, y - 13, blink ? 4 : 6, 1, "#fffbeb");
  // Mug & tiny lamp
  r(targetCtx, x - 9, y - 9, 3, 3, "#fef3c7");
  r(targetCtx, x + 6, y - 11, 3, 3, "#f59e0b");
  r(targetCtx, x + 7, y - 10, 1, 1, "#fef08a");
}

function drawFireplace(targetCtx, x, y, t) {
  r(targetCtx, x - 11, y - 22, 22, 23, PALETTE.outline);
  r(targetCtx, x - 10, y - 21, 20, 21, "#9e4736");
  r(targetCtx, x - 12, y - 11, 24, 3, PALETTE.deskTop);
  r(targetCtx, x - 6, y - 8, 12, 8, "#1c1917");
  const f = Math.round(Math.sin(t * 9) * 1);
  r(targetCtx, x - 4, y - 5 + f, 8, 5, "#ea580c");
  r(targetCtx, x - 2, y - 6 - f, 4, 5, "#f59e0b");
  r(targetCtx, x - 1, y - 4, 2, 3, "#fef08a");
}

function drawPetCat(targetCtx, u, v, t) {
  const p = iso(u, v);
  const hop = Math.abs(Math.round(Math.sin(t * 3.5) * 1));
  const x = Math.round(p.x);
  const y = Math.round(p.y - hop);
  r(targetCtx, x - 3, p.y - 1, 6, 2, "rgba(35, 20, 10, 0.2)");
  r(targetCtx, x - 3, y - 5, 6, 5, PALETTE.outline);
  r(targetCtx, x - 2, y - 4, 4, 3, "#ffffff");
  r(targetCtx, x - 2, y - 7, 4, 3, "#1f2937"); // cute tuxedo cat head
  r(targetCtx, x - 2, y - 8, 1, 1, "#1f2937"); // ears
  r(targetCtx, x + 1, y - 8, 1, 1, "#1f2937");
  r(targetCtx, x + 2, y - 4, 2, 1, "#1f2937"); // tail
}

// -------------------- Stardew Isometric Diorama World Renderer --------------------
function drawPixelWorld(targetCtx, t, night, chars = []) {
  // 1. Pastel Peach Sky Backdrop + Fluffy Stardew Clouds
  const skyGrad = targetCtx.createLinearGradient(0, 0, 0, WORLD_H);
  skyGrad.addColorStop(0, night ? PALETTE.skyNightTop : PALETTE.skyDayTop);
  skyGrad.addColorStop(1, night ? PALETTE.skyNightBot : PALETTE.skyDayBot);
  targetCtx.fillStyle = skyGrad;
  targetCtx.fillRect(0, 0, WORLD_W, WORLD_H);

  drawStardewCloud(targetCtx, 95 + Math.sin(t * 0.25) * 4, 92, 1.0, night);
  drawStardewCloud(targetCtx, 180 + Math.cos(t * 0.2) * 3, 62, 0.8, night);
  drawStardewCloud(targetCtx, 355 + Math.sin(t * 0.22) * 4, 72, 1.05, night);
  drawStardewCloud(targetCtx, 445 + Math.cos(t * 0.18) * 3, 112, 0.9, night);

  // Top & Bottom Stardew Parchment Banners
  drawParchmentBanner(targetCtx, WORLD_W * 0.5, 16, 178, "Antigravity Corp Studio", night);
  drawParchmentBanner(targetCtx, WORLD_W * 0.5, WORLD_H - 30, 152, "Cozy Loft · Open Office", night);

  // 2. Floating Isometric Diorama Earth Slab (Bottom Cut Edges)
  const topCorner = iso(0, 0);
  const rightCorner = iso(GRID_U, 0);
  const bottomCorner = iso(GRID_U, GRID_V);
  const leftCorner = iso(0, GRID_V);
  const SLAB_D = 16;

  // Drop shadow below floating island
  poly(
    targetCtx,
    [
      { x: leftCorner.x + 4, y: leftCorner.y + SLAB_D + 6 },
      { x: bottomCorner.x, y: bottomCorner.y + SLAB_D + 10 },
      { x: rightCorner.x - 4, y: rightCorner.y + SLAB_D + 6 },
      { x: topCorner.x, y: topCorner.y + SLAB_D + 2 },
    ],
    "rgba(56, 31, 20, 0.16)"
  );

  // Left soil face
  poly(
    targetCtx,
    [
      leftCorner,
      bottomCorner,
      { x: bottomCorner.x, y: bottomCorner.y + SLAB_D },
      { x: leftCorner.x, y: leftCorner.y + SLAB_D },
    ],
    PALETTE.soilSideL,
    PALETTE.outline
  );
  // Right soil face
  poly(
    targetCtx,
    [
      bottomCorner,
      rightCorner,
      { x: rightCorner.x, y: rightCorner.y + SLAB_D },
      { x: bottomCorner.x, y: bottomCorner.y + SLAB_D },
    ],
    PALETTE.soilSideR,
    PALETTE.outline
  );

  // 3. Isometric Ground Tiles (Grass + Wooden Office Deck + Pumpkin Garden)
  const gA = night ? PALETTE.grassNightA : PALETTE.grassA;
  const gB = night ? PALETTE.grassNightB : PALETTE.grassB;
  const wA = night ? PALETTE.woodNightA : PALETTE.woodA;
  const wB = night ? PALETTE.woodNightB : PALETTE.woodB;

  for (let u = 0; u < GRID_U; u++) {
    for (let v = 0; v < GRID_V; v++) {
      const alt = (u + v) % 2 === 0;
      const inOfficeDeck = u >= 2 && u <= 12 && v >= 2 && v <= 10;
      const inGarden = u >= 13 && u <= 14 && v >= 6 && v <= 12;

      let fill = alt ? gA : gB;
      let stroke = null;
      if (inOfficeDeck) {
        fill = alt ? wA : wB;
        stroke = night ? PALETTE.woodNightLine : PALETTE.woodLine;
      } else if (inGarden) {
        fill = alt ? "#b07d4f" : "#9c6b3f";
      }
      drawIsoTile(targetCtx, u, v, fill, stroke);
    }
  }

  // Overhanging grass tufts along bottom-left & bottom-right island rim
  const rimCol = night ? PALETTE.grassNightDark : PALETTE.grassDark;
  for (let i = 0; i < 15; i++) {
    const pL = iso(i + 0.4, GRID_V);
    r(targetCtx, pL.x - 2, pL.y - 1, 5, 4, rimCol);
    const pR = iso(GRID_U, i + 0.4);
    r(targetCtx, pR.x - 2, pR.y - 1, 5, 4, rimCol);
  }

  // Cozy Red & Cream Checkered Picnic/Lounge Rug on grass (u: 6..9, v: 11..13)
  for (let u = 6; u < 9; u++) {
    for (let v = 11; v < 14; v++) {
      const chk = (u + v) % 2 === 0;
      drawIsoTile(targetCtx, u, v, chk ? "#d9534f" : "#faecd2");
    }
  }

  // 4. Open-Air Back Walls (along u=2..13 at v=2, and along u=2 at v=2..11)
  const wTop = night ? PALETTE.wallNightTop : PALETTE.wallTop;
  const wWain = night ? PALETTE.wallNightWain : PALETTE.wallWainscot;
  const WALL_H = 22;

  const pBackL = iso(2, 2);
  const pBackR = iso(13, 2);
  const pBackD = iso(2, 11);

  // Back-right wall (CEO / Engineering / Design)
  poly(
    targetCtx,
    [
      pBackL,
      pBackR,
      { x: pBackR.x, y: pBackR.y - WALL_H },
      { x: pBackL.x, y: pBackL.y - WALL_H },
    ],
    wTop,
    PALETTE.outline
  );
  poly(
    targetCtx,
    [
      pBackL,
      pBackR,
      { x: pBackR.x, y: pBackR.y - 8 },
      { x: pBackL.x, y: pBackL.y - 8 },
    ],
    wWain,
    PALETTE.outline
  );

  // Back-left wall (Lab Riset)
  poly(
    targetCtx,
    [
      pBackL,
      pBackD,
      { x: pBackD.x, y: pBackD.y - WALL_H },
      { x: pBackL.x, y: pBackL.y - WALL_H },
    ],
    wTop,
    PALETTE.outline
  );
  poly(
    targetCtx,
    [
      pBackL,
      pBackD,
      { x: pBackD.x, y: pBackD.y - 8 },
      { x: pBackL.x, y: pBackL.y - 8 },
    ],
    wWain,
    PALETTE.outline
  );

  // Cottage Windows on back-right wall
  [4.5, 10.2].forEach((wu) => {
    const wp = iso(wu, 2);
    r(targetCtx, wp.x - 6, wp.y - 19, 12, 10, PALETTE.outline);
    r(targetCtx, wp.x - 5, wp.y - 18, 10, 8, night ? "#fde047" : "#9cd3f7");
    r(targetCtx, wp.x - 1, wp.y - 18, 2, 8, PALETTE.outline);
  });

  // 5. Y-Sorted (u + v) Renderables: Fences, Trees, Pumpkins, Furniture, Cat, Characters
  const renderables = [];
  const push = (depth, drawFn) => renderables.push({ depth, drawFn });

  // Wooden Fences on island perimeter
  push(1.2, () => drawIsoFenceRun(targetCtx, 3.2, 0.7, 9.5, 0.7, 4));
  push(24.5, () => drawIsoFenceRun(targetCtx, 9.5, 15.1, 14.5, 15.1, 4));

  // Stardew Trees & Golden Harvest Crates on left lush corner
  push(3.5, () => {
    const p = iso(0.9, 2.2);
    drawPlumTree(targetCtx, p.x, p.y, 0.4, t);
  });
  push(5.5, () => {
    const p = iso(1.2, 4.3);
    drawPineTree(targetCtx, p.x, p.y, 1.4, t);
  });
  push(7.5, () => {
    const p = iso(0.9, 6.6);
    drawPlumTree(targetCtx, p.x, p.y, 2.2, t);
  });

  // Pumpkin Garden (u: 13.5..14.5, v: 6.5..11.5)
  for (let pv = 6.6; pv <= 11.6; pv += 1.6) {
    push(13.5 + pv, () => {
      const p = iso(13.5, pv);
      drawPumpkin(targetCtx, p.x, p.y);
    });
    push(14.5 + pv, () => {
      const p = iso(14.5, pv + 0.5);
      drawPumpkin(targetCtx, p.x, p.y);
    });
  }

  // Cozy Fireplace at CEO back wall (u: 7.4, v: 2.3)
  push(9.6, () => {
    const p = iso(7.4, 2.3);
    drawFireplace(targetCtx, p.x, p.y, t);
  });

  // Office Desks
  const deskDefs = [
    { u: 3.4,  v: 3.2, col: "#3b82f6", ph: 0.2 },
    { u: 7.4,  v: 2.9, col: "#6366f1", ph: 1.0 },
    { u: 11.4, v: 3.2, col: "#ec4899", ph: 2.1 },
    { u: 3.4,  v: 7.0, col: "#0891b2", ph: 3.0 },
    { u: 11.4, v: 7.0, col: "#d97706", ph: 3.9 },
    { u: 11.4, v: 10.6, col: "#10b981", ph: 4.7 },
  ];
  deskDefs.forEach((d) => {
    push(d.u + d.v, () => {
      const p = iso(d.u, d.v);
      drawCozyDesk(targetCtx, p.x, p.y, d.col, night, t, d.ph);
    });
  });

  // Potted Plants
  [
    { u: 2.3, v: 2.5 },
    { u: 12.4, v: 2.5 },
    { u: 2.3, v: 10.2 },
    { u: 12.4, v: 10.2 },
  ].forEach((pl) => {
    push(pl.u + pl.v, () => {
      const p = iso(pl.u, pl.v);
      drawIndoorPlant(targetCtx, p.x, p.y);
    });
  });

  // Pantry Coffee Bar (u: 3.8, v: 11.4)
  push(15.2, () => {
    const p = iso(3.8, 11.4);
    r(targetCtx, p.x - 14, p.y - 10, 28, 11, PALETTE.outline);
    r(targetCtx, p.x - 13, p.y - 9, 26, 5, "#faf0dc");
    r(targetCtx, p.x - 13, p.y - 4, 26, 4, "#9c5e35");
    r(targetCtx, p.x - 8, p.y - 14, 8, 6, PALETTE.outline);
    r(targetCtx, p.x - 7, p.y - 13, 6, 4, "#b45309");
    const steamY = Math.round((t * 6) % 4);
    r(targetCtx, p.x - 5, p.y - 17 - steamY, 2, 2, "rgba(255,255,255,0.75)");
  });

  // PS5 Gaming Corner (u: 10.0, v: 12.0)
  push(22.0, () => {
    const p = iso(10.0, 12.0);
    r(targetCtx, p.x - 12, p.y - 11, 24, 11, PALETTE.outline);
    r(targetCtx, p.x - 11, p.y - 10, 22, 6, "#1e293b");
    const gx = Math.round((t * 14) % 14);
    r(targetCtx, p.x - 9 + gx, p.y - 8, 3, 2, "#22d3ee");
    r(targetCtx, p.x + 6, p.y - 8, 2, 3, "#ec4899");
  });

  // Cute Tuxedo Office Cat near the picnic rug!
  push(7.5 + 12.2, () => drawPetCat(targetCtx, 7.5 + Math.sin(t * 0.6) * 0.3, 12.2, t));

  // Push all AI Agent characters
  for (const ch of chars) {
    push(ch.u + ch.v, () => drawPixelCharacter(targetCtx, ch, t));
  }

  renderables.sort((a, b) => a.depth - b.depth);
  for (const item of renderables) {
    item.drawFn();
  }

  // Zone Labels (subtle Stardew parchment tags)
  const zoneLabels = [
    { u: 3.4, v: 2.3, text: "ENG" },
    { u: 7.4, v: 2.3, text: "CEO" },
    { u: 11.4, v: 2.3, text: "DESAIN" },
    { u: 3.4, v: 6.3, text: "RISET" },
    { u: 11.4, v: 6.3, text: "KONTEN" },
    { u: 7.3, v: 13.7, text: "LOUNGE" },
  ];
  targetCtx.font = "bold 5px monospace";
  targetCtx.textAlign = "center";
  zoneLabels.forEach((zl) => {
    const p = iso(zl.u, zl.v);
    targetCtx.fillStyle = night ? "rgba(254, 243, 199, 0.78)" : "rgba(56, 31, 20, 0.72)";
    targetCtx.fillText(zl.text, p.x, p.y - 24);
  });
}

// -------------------- Stardew-Style Chibi Character Renderer --------------------
function drawPixelEmote(targetCtx, emote, ex, ey, t) {
  if (!emote) return;
  const bob = Math.round(Math.sin(t * 6) * 1);
  const bx = Math.round(ex);
  const by = Math.round(ey + bob);
  r(targetCtx, bx - 4, by - 4, 9, 8, "#fffbeb");
  r(targetCtx, bx - 3, by - 5, 7, 1, PALETTE.outline);
  r(targetCtx, bx - 3, by + 4, 7, 1, PALETTE.outline);
  r(targetCtx, bx - 5, by - 3, 1, 6, PALETTE.outline);
  r(targetCtx, bx + 5, by - 3, 1, 6, PALETTE.outline);

  if (emote === "alert") {
    r(targetCtx, bx, by - 3, 1, 4, "#ef4444");
    r(targetCtx, bx, by + 2, 1, 1, "#ef4444");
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

function drawPixelCharacter(targetCtx, ch, t) {
  const pos = iso(ch.u, ch.v);
  const x = Math.round(pos.x);
  const y = Math.round(pos.y);

  const av = ch.data.avatar || {};
  const skin = av.skin || "#eab68a";
  const hair = av.hair || "#3b2314";
  const hairStyle = av.hairStyle || "short_fade";
  const outfit = av.outfit || ch.data.color || "#3b82f6";
  const pants = av.pants || "#2d3748";
  const acc = av.accessory || "none";

  const isTalkingPose = Boolean(ch.socialPose === "chat" && !ch.isWalking);
  const state = ch.isWalking ? "walking" : (isTalkingPose ? "chatting" : (ch.data.state || "idle"));
  const walking = ch.isWalking;
  const phase = ch.phase || 0;

  const stride = walking ? Math.round(Math.sin(t * 12 + phase) * 2) : 0;
  const bob = walking ? Math.abs(Math.round(Math.sin(t * 12 + phase))) : (state === "working" ? Math.round(Math.sin(t * 6 + phase) * 0.5) : 0);

  r(targetCtx, x - 5, y - 1, 10, 3, "rgba(35, 20, 10, 0.26)");
  if (ch.isSelected) {
    r(targetCtx, x - 6, y - 2, 12, 4, "rgba(251, 191, 36, 0.6)");
  }

  r(targetCtx, x - 3, y - 4 + (walking ? stride : 0), 2, 4, pants);
  r(targetCtx, x + 1, y - 4 - (walking ? stride : 0), 2, 4, pants);

  r(targetCtx, x - 4, y - 10 - bob, 8, 6, PALETTE.outline);
  r(targetCtx, x - 3, y - 9 - bob, 6, 5, outfit);

  const armWave = state === "working" ? Math.round(Math.sin(t * 10 + phase)) : (walking ? -stride : 0);
  r(targetCtx, x - 5, y - 9 - bob + (armWave > 0 ? -1 : 0), 2, 4, outfit);
  r(targetCtx, x + 3, y - 9 - bob + (armWave < 0 ? -1 : 0), 2, 4, outfit);
  r(targetCtx, x - 5, y - 6 - bob + (armWave > 0 ? -1 : 0), 2, 1, skin);
  r(targetCtx, x + 3, y - 6 - bob + (armWave < 0 ? -1 : 0), 2, 1, skin);

  if (state === "coffee" && !walking) {
    r(targetCtx, x + 4, y - 7 - bob, 3, 3, "#fef3c7");
    r(targetCtx, x + 5, y - 7 - bob, 1, 1, "#78350f");
  }

  const hx = x - 4;
  const hy = y - 18 - bob;
  r(targetCtx, hx, hy, 8, 8, PALETTE.outline);
  r(targetCtx, hx + 1, hy + 1, 6, 6, skin);

  if (hairStyle === "hijab") {
    r(targetCtx, hx, hy - 1, 8, 4, hair);
    r(targetCtx, hx, hy + 2, 2, 6, hair);
    r(targetCtx, hx + 6, hy + 2, 2, 6, hair);
  } else if (hairStyle === "bob" || hairStyle === "ponytail") {
    r(targetCtx, hx, hy - 1, 8, 3, hair);
    r(targetCtx, hx, hy + 2, 1, 5, hair);
    r(targetCtx, hx + 7, hy + 2, 1, 5, hair);
    if (hairStyle === "ponytail" && ch.dir === "up") {
      r(targetCtx, x - 1, hy + 4, 2, 4, hair);
    }
  } else if (hairStyle === "pompadour") {
    r(targetCtx, hx, hy - 2, 8, 4, hair);
  } else {
    r(targetCtx, hx, hy - 1, 8, 3, hair);
  }

  if (ch.dir === "down") {
    const isBlinking = ((t + ch.phase * 1.3) % 3.8) > 3.66;
    const glance = state === "working" ? (Math.sin(t * 1.1 + ch.phase) > 0.35 ? 1 : (Math.sin(t * 1.1 + ch.phase) < -0.35 ? -1 : 0)) : 0;
    if (isBlinking) {
      r(targetCtx, x - 2 + glance, hy + 5, 1, 1, PALETTE.outline);
      r(targetCtx, x + 1 + glance, hy + 5, 1, 1, PALETTE.outline);
    } else {
      r(targetCtx, x - 2 + glance, hy + 4, 1, 2, PALETTE.outline);
      r(targetCtx, x + 1 + glance, hy + 4, 1, 2, PALETTE.outline);
    }
    r(targetCtx, x - 3, hy + 6, 1, 1, "#f4a29e");
    r(targetCtx, x + 2, hy + 6, 1, 1, "#f4a29e");
    if (acc === "glasses" || acc === "round_glasses") {
      r(targetCtx, x - 3, hy + 4, 3, 2, "rgba(56,189,248,0.4)");
      r(targetCtx, x + 0, hy + 4, 3, 2, "rgba(56,189,248,0.4)");
    }
  } else if (ch.dir === "left") {
    r(targetCtx, x - 2, hy + 4, 1, 2, PALETTE.outline);
  } else if (ch.dir === "right") {
    r(targetCtx, x + 1, hy + 4, 1, 2, PALETTE.outline);
  } else if (ch.dir === "up") {
    r(targetCtx, hx + 1, hy + 1, 6, 5, hair);
  }

  if (acc === "headset" || acc === "mic_headset") {
    r(targetCtx, hx - 1, hy + 2, 1, 3, "#38bdf8");
    r(targetCtx, hx + 8, hy + 2, 1, 3, "#38bdf8");
  }

  if (ch.emote && ch.emoteUntil > t) {
    drawPixelEmote(targetCtx, ch.emote, x + 9, hy - 2, t);
  }
}

// -------------------- Human-Like Social Engine, Iso Pathfinding & Beams --------------------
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

function computeWaypoints(fu, fv, tu, tv) {
  const pts = [];
  if (Math.hypot(tu - fu, tv - fv) < 2.2) {
    pts.push({ u: tu, v: tv });
    return pts;
  }
  const aisleV = 9.0;
  pts.push({ u: fu, v: aisleV });
  pts.push({ u: tu, v: aisleV });
  pts.push({ u: tu, v: tv });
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
        u: spot.u,
        v: spot.v,
        dir: spot.dir || "down",
        targetDir: spot.dir || "down",
        destU: spot.u,
        destV: spot.v,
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
      if (Math.abs(ch.destU - spot.u) > 0.15 || Math.abs(ch.destV - spot.v) > 0.15) {
        clearMeeting(ch);
        ch.destU = spot.u;
        ch.destV = spot.v;
        ch.waypoints = computeWaypoints(ch.u, ch.v, spot.u, spot.v);
      }
      ch.targetDir = spot.dir || "down";
      ch.data = ag;
    }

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

  const pSrc = src ? iso(src.u, src.v) : iso(7.5, 15.0);
  const pDst = iso(dst.u, dst.v);

  const col = type === "reply" ? "#22c55e" : (type === "delegate" ? "#38bdf8" : "#f59e0b");
  const tag = type === "reply" ? "TERIMA" : (type === "delegate" ? "KIRIM" : "PROMPT");
  activeBeams.push({
    fromId,
    toId,
    x1: pSrc.x,
    y1: pSrc.y - 12,
    x2: pDst.x,
    y2: pDst.y - 12,
    col,
    tag,
    progress: 0,
  });

  const tNow = performance.now() / 1000;
  if (!src) {
    setSocialReaction(dst, (label || "Prompt baru masuk!").slice(0, 44), "alert", 2.4, tNow);
    return;
  }

  const anyBusy = [...characterMap.values()].some((c) => Boolean(c.meeting));
  if (!anyBusy && tNow >= globalNextMeetingAt && (type === "delegate" || type === "reply")) {
    globalNextMeetingAt = tNow + 6.5;
    const meetOffset = dst.destU > 7.5 ? -1.1 : 1.1;
    const meetU = Math.max(2.5, Math.min(12.5, dst.destU + meetOffset));
    const meetV = dst.destV;
    const msgA = (label || (type === "delegate" ? "Tolong cek ini ya" : "Task sudah beres!")).slice(0, 48);
    const msgB = type === "delegate"
      ? REPLY_LINES_DELEGATE[Math.floor(Math.random() * REPLY_LINES_DELEGATE.length)]
      : REPLY_LINES_DONE[Math.floor(Math.random() * REPLY_LINES_DONE.length)];

    src.meeting = { partnerId: toId, role: "visitor", phase: "approaching", timer: 0, msgA, msgB };
    dst.meeting = { partnerId: fromId, role: "host", phase: "waiting", timer: 0, msgA, msgB };
    src.waypoints = computeWaypoints(src.u, src.v, meetU, meetV);
    setSocialReaction(src, msgA, type === "delegate" ? "alert" : "star", 2.4, tNow);
  } else {
    setSocialReaction(dst, null, type === "delegate" ? "think" : "star", 2.0, tNow);
  }
}

controller = createOfficeController({
  themeLabel: "Stardew Isometric",
  syncAgents,
  spawnBeam,
  focusAgent: (id) => {
    const ch = characterMap.get(id);
    if (ch) {
      const p = iso(ch.u, ch.v);
      focusCameraAt(p.x, p.y - 10, 3.05);
    }
  },
  onDrawerToggle: () => fitDefaultCamera(true),
});

// -------------------- Main Pixel Animation Loop --------------------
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
    cam.zoom += (cam.goal.zoom - cam.zoom) * k;
    if (Math.hypot(cam.goal.cx - cam.cx, cam.goal.cy - cam.cy) < 0.4 && Math.abs(cam.goal.zoom - cam.zoom) < 0.02) {
      cam.goal = null;
    }
  }

  let walkingCount = 0;
  for (const ch of characterMap.values()) {
    ch.isWalking = false;
    if (ch.waypoints.length > 0) {
      const wp = ch.waypoints[0];
      const du = wp.u - ch.u;
      const dv = wp.v - ch.v;
      const dist = Math.hypot(du, dv);
      const speed = 2.8;
      if (dist > 0.08) {
        ch.isWalking = true;
        walkingCount += 1;
        const step = Math.min(dist, speed * dt);
        ch.u += (du / dist) * step;
        ch.v += (dv / dist) * step;
        const scrDx = du - dv;
        const scrDy = du + dv;
        if (Math.abs(scrDx) > Math.abs(scrDy)) {
          ch.dir = scrDx > 0 ? "right" : "left";
        } else {
          ch.dir = scrDy > 0 ? "down" : "up";
        }
      } else {
        ch.u = wp.u;
        ch.v = wp.v;
        ch.waypoints.shift();
        if (ch.waypoints.length > 0) ch.isWalking = true;
      }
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
          const pA = iso(ch.u, ch.v);
          const pB = iso(partner.u, partner.v);
          ch.dir = pA.x < pB.x ? "right" : "left";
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
              ch.waypoints = computeWaypoints(ch.u, ch.v, ch.destU, ch.destV);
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
      if (Math.hypot(a.u - b.u, a.v - b.v) < 1.3) {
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

  const walkEl = document.getElementById("cnt-walking");
  if (walkEl && walkingCount > 0) walkEl.textContent = String(walkingCount);

  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  ctx.save();
  ctx.translate(window.innerWidth * 0.5, window.innerHeight * 0.5);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.cx, -cam.cy);
  ctx.imageSmoothingEnabled = false;

  drawPixelWorld(ctx, t, isNightTheme, allChars);

  for (let i = activeBeams.length - 1; i >= 0; i--) {
    const b = activeBeams[i];
    b.progress += dt * 0.38;
    if (b.progress >= 1) {
      activeBeams.splice(i, 1);
      continue;
    }
    const liveSrc = b.fromId === "user" ? null : characterMap.get(b.fromId);
    const liveDst = characterMap.get(b.toId);
    if (liveSrc) {
      const ps = iso(liveSrc.u, liveSrc.v);
      b.x1 = ps.x;
      b.y1 = ps.y - 12;
    }
    if (liveDst) {
      const pd = iso(liveDst.u, liveDst.v);
      b.x2 = pd.x;
      b.y2 = pd.y - 12;
    }

    const p = b.progress;
    const alpha = p > 0.78 ? Math.max(0, (1 - p) / 0.22) : 1;
    const mx = (b.x1 + b.x2) * 0.5 + (b.y1 === b.y2 ? 0 : (b.x1 < b.x2 ? -12 : 12));
    const my = Math.min(b.y1, b.y2) - 24;
    const bx = (1 - p) * (1 - p) * b.x1 + 2 * (1 - p) * p * mx + p * p * b.x2;
    const by = (1 - p) * (1 - p) * b.y1 + 2 * (1 - p) * p * my + p * p * b.y2;

    ctx.save();
    ctx.globalAlpha = 0.28 * alpha;
    ctx.strokeStyle = b.col;
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.quadraticCurveTo(mx, my, b.x2, b.y2);
    ctx.stroke();

    ctx.globalAlpha = 0.95 * alpha;
    ctx.strokeStyle = b.col;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 2.5]);
    ctx.lineDashOffset = -t * 24;
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.quadraticCurveTo(mx, my, b.x2, b.y2);
    ctx.stroke();
    ctx.setLineDash([]);

    const ang = Math.atan2(b.y2 - my, b.x2 - mx);
    const ah = 4.5;
    ctx.fillStyle = b.col;
    ctx.beginPath();
    ctx.moveTo(b.x2, b.y2);
    ctx.lineTo(b.x2 - ah * Math.cos(ang - 0.55), b.y2 - ah * Math.sin(ang - 0.55));
    ctx.lineTo(b.x2 - ah * Math.cos(ang + 0.55), b.y2 - ah * Math.sin(ang + 0.55));
    ctx.closePath();
    ctx.fill();

    const lx = (b.x1 + 2 * mx + b.x2) * 0.25;
    const ly = (b.y1 + 2 * my + b.y2) * 0.25;
    ctx.font = "bold 4.5px monospace";
    const tw = ctx.measureText(b.tag).width + 6;
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    ctx.fillRect(Math.round(lx - tw * 0.5), Math.round(ly - 5), Math.round(tw), 7);
    ctx.fillStyle = b.col;
    ctx.fillText(b.tag, Math.round(lx - tw * 0.5 + 3), Math.round(ly + 0.5));

    ctx.globalAlpha = alpha;
    r(ctx, bx - 3, by - 3, 6, 6, b.col);
    r(ctx, bx - 1.5, by - 1.5, 3, 3, "#ffffff");
    ctx.restore();
  }

  ctx.restore();

  const sortedChars = [...allChars].sort((a, b) => (a.u + a.v) - (b.u + b.v));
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
    const p = iso(ch.u, ch.v);
    const scr = worldToScreen(p.x, p.y - 22);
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
