/**
 * Antigravity Corp — 3-Story Isometric Stardew Valley Diorama Office
 * Floating 3/4 isometric pixel-art island with 3 cutaway floors (Lt.1–Lt.3),
 * animated isometric elevator, pastel sky, fluffy clouds, earthy soil rim,
 * Stardew trees, pumpkin garden, fireplace, and human-like AI agent interactions.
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
  soilSideL: "#472716",
  soilSideR: "#381d10",
  woodA: "#d99d66",
  woodB: "#cc8f58",
  woodLine: "#9c6334",
  woodNightA: "#63442e",
  woodNightB: "#573b27",
  woodNightLine: "#382416",
  slabEdgeL: "#8c5230",
  slabEdgeR: "#6e3e22",
  wallTop: "#faecd2",
  wallWainscot: "#9e6236",
  wallNightTop: "#473b4f",
  wallNightWain: "#4d3222",
  fenceMain: "#8c5b38",
  fenceHi: "#b0784d",
  deskTop: "#e3af78",
  deskHi: "#f0c392",
  deskFront: "#a3683b",
  parchmentBg: "#f5deb3",
  parchmentShade: "#e0be84",
  parchmentBorder: "#7a4424",
};

let isNightTheme = false;

// -------------------- 3-Story Isometric World Geometry --------------------
const WORLD_W = 540;
const WORLD_H = 420;
const ORIGIN_X = 270;
const ORIGIN_Y = 186;
const TILE_W = 24;
const TILE_H = 12;
const GRID_U = 16;
const GRID_V = 16;

const FLOOR_Z = {
  1: 0,
  2: 56,
  3: 112,
};

const BLDG = {
  u0: 2,
  u1: 12,
  v0: 2,
  v1: 7,
  wallH: 30,
  elevU: 12.6,
  elevV: 4.5,
};

function iso(u, v, zPx = 0) {
  return {
    x: ORIGIN_X + (u - v) * (TILE_W * 0.5),
    y: ORIGIN_Y + (u + v) * (TILE_H * 0.5) - zPx,
  };
}

const DESK_SPOTS = {
  "tim-ngoding": { u: 3.6,  v: 4.5, floor: 3, dir: "up", room: "Divisi Engineering" },
  "koordinator": { u: 7.0,  v: 4.3, floor: 3, dir: "up", room: "Ruang CEO" },
  "tim-desain":  { u: 10.4, v: 4.5, floor: 3, dir: "up", room: "Studio Desain" },
  "tim-riset":   { u: 3.6,  v: 4.5, floor: 2, dir: "up", room: "Lab Riset" },
  "tim-konten":  { u: 7.0,  v: 4.5, floor: 2, dir: "up", room: "Studio Konten" },
  "tim-kantor":  { u: 10.4, v: 4.5, floor: 2, dir: "up", room: "Divisi Operasional" },
};

const SUBAGENT_DESK_SLOTS = [
  { u: 5.2, v: 5.0, floor: 2, dir: "up" },
  { u: 5.2, v: 5.0, floor: 3, dir: "up" },
  { u: 8.8, v: 5.0, floor: 2, dir: "up" },
  { u: 8.8, v: 5.0, floor: 3, dir: "up" },
  { u: 7.0, v: 5.6, floor: 2, dir: "up" },
];

const LOUNGE_SPOTS = {
  coffee: [
    { u: 3.6, v: 5.2, floor: 1, dir: "up" },
    { u: 4.8, v: 5.4, floor: 1, dir: "up" },
    { u: 5.8, v: 5.4, floor: 1, dir: "left" },
  ],
  rest: [
    { u: 6.4, v: 10.6, floor: 1, dir: "down" },
    { u: 7.6, v: 10.6, floor: 1, dir: "down" },
    { u: 6.0, v: 11.8, floor: 1, dir: "right" },
    { u: 8.0, v: 11.8, floor: 1, dir: "left" },
    { u: 7.0, v: 12.2, floor: 1, dir: "up" },
  ],
  gaming: [
    { u: 9.4,  v: 5.2, floor: 1, dir: "up" },
    { u: 10.6, v: 5.2, floor: 1, dir: "up" },
  ],
};

// -------------------- Canvas & Smooth Camera Setup --------------------
const canvas = document.getElementById("office-canvas");
const ctx = canvas.getContext("2d");
const labelsLayer = document.getElementById("labels-layer");
const appEl = document.getElementById("app");
const styleBadgeEl = document.getElementById("style-badge");
if (styleBadgeEl) styleBadgeEl.textContent = "Stardew 3 Lantai";

const cam = {
  cx: WORLD_W * 0.5,
  cy: WORLD_H * 0.5 - 14,
  zoom: 1.85,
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
  const zoom = Math.max(1.05, Math.min(usableW / 460, usableH / 380));
  return { cx: WORLD_W * 0.5 + drawerOffsetForZoom(zoom), cy: WORLD_H * 0.5 - 12, zoom };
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

function focusCameraAt(wx, wy, zoom = 2.8) {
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
      const p = iso(ch.u, ch.v, ch.z);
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
  cam.zoom = Math.max(1.0, Math.min(4.8, cam.zoom * factor));
}, { passive: false });

document.querySelectorAll("[data-cam]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const p = btn.dataset.cam;
    if (p === "all" || p === "iso" || p === "top") fitDefaultCamera(true);
    if (p === "lounge") {
      const pt = iso(7.0, 11.2, 0);
      focusCameraAt(pt.x, pt.y, 2.75);
    }
  });
});

document.querySelectorAll("[data-floor]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const f = btn.dataset.floor;
    if (f === "1") {
      const pt = iso(7.0, 5.5, FLOOR_Z[1] + 10);
      focusCameraAt(pt.x, pt.y, 2.75);
    } else if (f === "2") {
      const pt = iso(7.0, 4.5, FLOOR_Z[2] + 10);
      focusCameraAt(pt.x, pt.y, 2.75);
    } else if (f === "3") {
      const pt = iso(7.0, 4.5, FLOOR_Z[3] + 10);
      focusCameraAt(pt.x, pt.y, 2.75);
    } else if (f === "roof") {
      const pt = iso(7.0, 4.5, FLOOR_Z[3] + 38);
      focusCameraAt(pt.x, pt.y, 2.65);
    }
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

function drawIsoTile(targetCtx, u, v, zPx, fill, stroke = null) {
  const p0 = iso(u, v, zPx);
  const p1 = iso(u + 1, v, zPx);
  const p2 = iso(u + 1, v + 1, zPx);
  const p3 = iso(u, v + 1, zPx);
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
  r(targetCtx, bx - w * 0.5, by, w, 15, bd);
  r(targetCtx, bx - w * 0.5 + 1, by + 1, w - 2, 13, bg);
  r(targetCtx, bx - w * 0.5 + 1, by + 11, w - 2, 3, sh);
  r(targetCtx, bx - w * 0.5 - 3, by + 1, 4, 13, bd);
  r(targetCtx, bx - w * 0.5 - 2, by + 2, 2, 11, sh);
  r(targetCtx, bx + w * 0.5 - 1, by + 1, 4, 13, bd);
  r(targetCtx, bx + w * 0.5, by + 2, 2, 11, sh);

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
  const pA = iso(u1, v1, 0);
  const pB = iso(u2, v2, 0);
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
    const p = iso(u1 + (u2 - u1) * f, v1 + (v2 - v1) * f, 0);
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
  r(targetCtx, x - 10, y - 2, 20, 5, "rgba(35, 20, 10, 0.22)");
  r(targetCtx, x - 10, y - 9, 20, 9, PALETTE.outline);
  r(targetCtx, x - 9, y - 5, 18, 4, PALETTE.deskFront);
  r(targetCtx, x - 9, y - 10, 18, 6, PALETTE.deskTop);
  r(targetCtx, x - 9, y - 10, 18, 2, PALETTE.deskHi);
  const blink = Math.sin(t * 4 + phase) > 0;
  r(targetCtx, x - 5, y - 15, 10, 6, PALETTE.outline);
  r(targetCtx, x - 4, y - 14, 8, 4, night ? "#60a5fa" : accentCol);
  r(targetCtx, x - 3, y - 13, blink ? 4 : 6, 1, "#fffbeb");
  r(targetCtx, x - 8, y - 9, 3, 3, "#fef3c7");
  r(targetCtx, x + 5, y - 11, 3, 3, "#f59e0b");
}

function drawFireplace(targetCtx, x, y, t) {
  r(targetCtx, x - 10, y - 20, 20, 21, PALETTE.outline);
  r(targetCtx, x - 9, y - 19, 18, 19, "#9e4736");
  r(targetCtx, x - 11, y - 10, 22, 3, PALETTE.deskTop);
  r(targetCtx, x - 5, y - 7, 10, 7, "#1c1917");
  const f = Math.round(Math.sin(t * 9) * 1);
  r(targetCtx, x - 4, y - 5 + f, 8, 5, "#ea580c");
  r(targetCtx, x - 2, y - 6 - f, 4, 5, "#f59e0b");
  r(targetCtx, x - 1, y - 4, 2, 3, "#fef08a");
}

function drawPetCat(targetCtx, u, v, t) {
  const p = iso(u, v, 0);
  const hop = Math.abs(Math.round(Math.sin(t * 3.5) * 1));
  const x = Math.round(p.x);
  const y = Math.round(p.y - hop);
  r(targetCtx, x - 3, p.y - 1, 6, 2, "rgba(35, 20, 10, 0.2)");
  r(targetCtx, x - 3, y - 5, 6, 5, PALETTE.outline);
  r(targetCtx, x - 2, y - 4, 4, 3, "#ffffff");
  r(targetCtx, x - 2, y - 7, 4, 3, "#1f2937");
  r(targetCtx, x - 2, y - 8, 1, 1, "#1f2937");
  r(targetCtx, x + 1, y - 8, 1, 1, "#1f2937");
  r(targetCtx, x + 2, y - 4, 2, 1, "#1f2937");
}

// -------------------- Floor Shell & Cutaway Building Renderer --------------------
function drawBuildingFloor(targetCtx, f, t, night, charsOnFloor, elevatorCabZ) {
  const z = FLOOR_Z[f];
  const wA = night ? PALETTE.woodNightA : PALETTE.woodA;
  const wB = night ? PALETTE.woodNightB : PALETTE.woodB;
  const wLine = night ? PALETTE.woodNightLine : PALETTE.woodLine;

  // Floor Slab Thickness for Lt.2 & Lt.3
  if (f > 1) {
    const pFL = iso(BLDG.u0, BLDG.v1, z);
    const pFC = iso(BLDG.u1, BLDG.v1, z);
    const pFR = iso(BLDG.u1, BLDG.v0, z);
    poly(targetCtx, [pFL, pFC, { x: pFC.x, y: pFC.y + 5 }, { x: pFL.x, y: pFL.y + 5 }], PALETTE.slabEdgeL, PALETTE.outline);
    poly(targetCtx, [pFC, pFR, { x: pFR.x, y: pFR.y + 5 }, { x: pFC.x, y: pFC.y + 5 }], PALETTE.slabEdgeR, PALETTE.outline);
  }

  // Wood Plank Floor Tiles
  for (let u = BLDG.u0; u < BLDG.u1; u++) {
    for (let v = BLDG.v0; v < BLDG.v1; v++) {
      const alt = (u + v) % 2 === 0;
      drawIsoTile(targetCtx, u, v, z, alt ? wA : wB, wLine);
    }
  }

  // Open-Air Cutaway Back Walls (v = v0 and u = u0)
  const wTop = night ? PALETTE.wallNightTop : PALETTE.wallTop;
  const wWain = night ? PALETTE.wallNightWain : PALETTE.wallWainscot;
  const pBL = iso(BLDG.u0, BLDG.v0, z);
  const pBR = iso(BLDG.u1, BLDG.v0, z);
  const pBD = iso(BLDG.u0, BLDG.v1, z);

  // Back-right wall
  poly(targetCtx, [pBL, pBR, { x: pBR.x, y: pBR.y - BLDG.wallH }, { x: pBL.x, y: pBL.y - BLDG.wallH }], wTop, PALETTE.outline);
  poly(targetCtx, [pBL, pBR, { x: pBR.x, y: pBR.y - 9 }, { x: pBL.x, y: pBL.y - 9 }], wWain, PALETTE.outline);

  // Back-left wall
  poly(targetCtx, [pBL, pBD, { x: pBD.x, y: pBD.y - BLDG.wallH }, { x: pBL.x, y: pBL.y - BLDG.wallH }], wTop, PALETTE.outline);
  poly(targetCtx, [pBL, pBD, { x: pBD.x, y: pBD.y - 9 }, { x: pBL.x, y: pBL.y - 9 }], wWain, PALETTE.outline);

  // Mullioned Windows on Back Wall
  [3.6, 10.2].forEach((wu) => {
    const wp = iso(wu, BLDG.v0, z);
    r(targetCtx, wp.x - 6, wp.y - 24, 12, 11, PALETTE.outline);
    r(targetCtx, wp.x - 5, wp.y - 23, 10, 9, night ? "#fde047" : "#9cd3f7");
    r(targetCtx, wp.x - 1, wp.y - 23, 2, 9, PALETTE.outline);
  });

  // Floor Badge on Left Wall Edge
  const badgePos = iso(BLDG.u0, BLDG.v1, z);
  r(targetCtx, badgePos.x - 16, badgePos.y - 22, 18, 9, PALETTE.outline);
  r(targetCtx, badgePos.x - 15, badgePos.y - 21, 16, 7, PALETTE.parchmentBg);
  targetCtx.fillStyle = PALETTE.outline;
  targetCtx.font = "bold 5px monospace";
  targetCtx.textAlign = "center";
  targetCtx.fillText(`LT.${f}`, badgePos.x - 7, badgePos.y - 16);

  // Y-Sorted (u + v) Furniture & Characters on this Floor
  const items = [];
  const push = (depth, drawFn) => items.push({ depth, drawFn });

  if (f === 3) {
    push(9.2, () => {
      const fp = iso(7.0, 2.3, z);
      drawFireplace(targetCtx, fp.x, fp.y, t);
    });
    [
      { u: 3.6, v: 3.9, col: "#3b82f6", ph: 0.2 },
      { u: 7.0, v: 3.7, col: "#6366f1", ph: 1.1 },
      { u: 10.4, v: 3.9, col: "#ec4899", ph: 2.0 },
    ].forEach((d) => {
      push(d.u + d.v, () => {
        const p = iso(d.u, d.v, z);
        drawCozyDesk(targetCtx, p.x, p.y, d.col, night, t, d.ph);
      });
    });
    push(4.8, () => { const p = iso(2.4, 2.4, z); drawIndoorPlant(targetCtx, p.x, p.y); });
    push(14.0, () => { const p = iso(11.5, 2.5, z); drawIndoorPlant(targetCtx, p.x, p.y); });
  } else if (f === 2) {
    [
      { u: 3.6, v: 3.9, col: "#0891b2", ph: 3.1 },
      { u: 7.0, v: 3.9, col: "#d97706", ph: 4.0 },
      { u: 10.4, v: 3.9, col: "#10b981", ph: 4.9 },
    ].forEach((d) => {
      push(d.u + d.v, () => {
        const p = iso(d.u, d.v, z);
        drawCozyDesk(targetCtx, p.x, p.y, d.col, night, t, d.ph);
      });
    });
    push(4.8, () => { const p = iso(2.4, 2.4, z); drawIndoorPlant(targetCtx, p.x, p.y); });
  } else if (f === 1) {
    // Pantry Coffee Counter (Lt.1 inside left)
    push(8.4, () => {
      const p = iso(4.2, 4.2, z);
      r(targetCtx, p.x - 14, p.y - 10, 28, 11, PALETTE.outline);
      r(targetCtx, p.x - 13, p.y - 9, 26, 5, "#faf0dc");
      r(targetCtx, p.x - 13, p.y - 4, 26, 4, "#9c5e35");
      r(targetCtx, p.x - 8, p.y - 14, 8, 6, PALETTE.outline);
      r(targetCtx, p.x - 7, p.y - 13, 6, 4, "#b45309");
      const steamY = Math.round((t * 6) % 4);
      r(targetCtx, p.x - 5, p.y - 17 - steamY, 2, 2, "rgba(255,255,255,0.75)");
    });
    // PS5 Gaming Corner (Lt.1 inside right)
    push(14.4, () => {
      const p = iso(10.0, 4.4, z);
      r(targetCtx, p.x - 12, p.y - 11, 24, 11, PALETTE.outline);
      r(targetCtx, p.x - 11, p.y - 10, 22, 6, "#1e293b");
      const gx = Math.round((t * 14) % 14);
      r(targetCtx, p.x - 9 + gx, p.y - 8, 3, 2, "#22d3ee");
      r(targetCtx, p.x + 6, p.y - 8, 2, 3, "#ec4899");
    });
  }

  for (const ch of charsOnFloor) {
    push(ch.u + ch.v, () => drawPixelCharacter(targetCtx, ch, t));
  }

  items.sort((a, b) => a.depth - b.depth);
  for (const it of items) {
    it.drawFn();
  }

  // Front Corner Wooden Pillars (thin so they frame the cutaway cleanly)
  const pFrontR = iso(BLDG.u1, BLDG.v0, z);
  r(targetCtx, pFrontR.x - 2, pFrontR.y - BLDG.wallH, 4, BLDG.wallH, PALETTE.outline);
  r(targetCtx, pFrontR.x - 1, pFrontR.y - BLDG.wallH + 1, 2, BLDG.wallH - 2, PALETTE.fenceHi);

  // Elevator Cab segment if near this floor
  if (Math.abs(elevatorCabZ - z) < 28) {
    const ep = iso(BLDG.elevU, BLDG.elevV, elevatorCabZ);
    r(targetCtx, ep.x - 9, ep.y - 22, 18, 22, PALETTE.outline);
    r(targetCtx, ep.x - 8, ep.y - 21, 16, 20, "rgba(186, 230, 253, 0.72)");
    r(targetCtx, ep.x - 8, ep.y - 4, 16, 3, PALETTE.woodA);
  }
}

function drawPixelWorld(targetCtx, t, night, chars = [], elevatorCabZ = 56) {
  // 1. Pastel Peach Sky Backdrop + Fluffy Stardew Clouds
  const skyGrad = targetCtx.createLinearGradient(0, 0, 0, WORLD_H);
  skyGrad.addColorStop(0, night ? PALETTE.skyNightTop : PALETTE.skyDayTop);
  skyGrad.addColorStop(1, night ? PALETTE.skyNightBot : PALETTE.skyDayBot);
  targetCtx.fillStyle = skyGrad;
  targetCtx.fillRect(0, 0, WORLD_W, WORLD_H);

  drawStardewCloud(targetCtx, 88 + Math.sin(t * 0.25) * 4, 118, 1.0, night);
  drawStardewCloud(targetCtx, 155 + Math.cos(t * 0.2) * 3, 68, 0.85, night);
  drawStardewCloud(targetCtx, 388 + Math.sin(t * 0.22) * 4, 82, 1.05, night);
  drawStardewCloud(targetCtx, 452 + Math.cos(t * 0.18) * 3, 142, 0.9, night);

  drawParchmentBanner(targetCtx, WORLD_W * 0.5, 14, 194, "Antigravity Corp · 3 Lantai", night);
  drawParchmentBanner(targetCtx, WORLD_W * 0.5, WORLD_H - 26, 158, "Stardew Cozy Studio", night);

  // 2. Floating Isometric Diorama Earth Slab
  const topCorner = iso(0, 0, 0);
  const rightCorner = iso(GRID_U, 0, 0);
  const bottomCorner = iso(GRID_U, GRID_V, 0);
  const leftCorner = iso(0, GRID_V, 0);
  const SLAB_D = 16;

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
  poly(
    targetCtx,
    [leftCorner, bottomCorner, { x: bottomCorner.x, y: bottomCorner.y + SLAB_D }, { x: leftCorner.x, y: leftCorner.y + SLAB_D }],
    PALETTE.soilSideL,
    PALETTE.outline
  );
  poly(
    targetCtx,
    [bottomCorner, rightCorner, { x: rightCorner.x, y: rightCorner.y + SLAB_D }, { x: bottomCorner.x, y: bottomCorner.y + SLAB_D }],
    PALETTE.soilSideR,
    PALETTE.outline
  );

  // 3. Base Island Grass & Pumpkin Garden Tiles
  const gA = night ? PALETTE.grassNightA : PALETTE.grassA;
  const gB = night ? PALETTE.grassNightB : PALETTE.grassB;

  for (let u = 0; u < GRID_U; u++) {
    for (let v = 0; v < GRID_V; v++) {
      const alt = (u + v) % 2 === 0;
      const inGarden = u >= 12 && u <= 14 && v >= 9 && v <= 13;
      drawIsoTile(targetCtx, u, v, 0, inGarden ? (alt ? "#b07d4f" : "#9c6b3f") : (alt ? gA : gB));
    }
  }

  // Overhanging grass tufts along bottom-left & bottom-right island rim
  const rimCol = night ? PALETTE.grassNightDark : PALETTE.grassDark;
  for (let i = 0; i < 15; i++) {
    const pL = iso(i + 0.4, GRID_V, 0);
    r(targetCtx, pL.x - 2, pL.y - 1, 5, 4, rimCol);
    const pR = iso(GRID_U, i + 0.4, 0);
    r(targetCtx, pR.x - 2, pR.y - 1, 5, 4, rimCol);
  }

  // Checkered Red-Cream Picnic Lounge Rug on sunny front lawn (u: 6..9, v: 10..13)
  for (let u = 6; u < 9; u++) {
    for (let v = 10; v < 13; v++) {
      const chk = (u + v) % 2 === 0;
      drawIsoTile(targetCtx, u, v, 0, chk ? "#d9534f" : "#faecd2");
    }
  }

  // Isometric Glass Elevator Shaft Frame on Right Side of Building
  const epBot = iso(BLDG.elevU, BLDG.elevV, 0);
  const epTop = iso(BLDG.elevU, BLDG.elevV, FLOOR_Z[3] + BLDG.wallH);
  r(targetCtx, epBot.x - 10, epTop.y, 20, epBot.y - epTop.y, "rgba(56, 189, 248, 0.14)");
  r(targetCtx, epBot.x - 10, epTop.y, 2, epBot.y - epTop.y, PALETTE.outline);
  r(targetCtx, epBot.x + 8, epTop.y, 2, epBot.y - epTop.y, PALETTE.outline);

  // 4. Draw 3 Cutaway Floors Bottom-to-Top (Lt.1 -> Lt.2 -> Lt.3)
  [1, 2, 3].forEach((f) => {
    const floorChars = chars.filter((c) => Math.round(c.currentFloor || 1) === f);
    drawBuildingFloor(targetCtx, f, t, night, floorChars, elevatorCabZ);
  });

  // Shingled Cottage Roof Overhang along the Back Walls of Lt.3
  const roofZ = FLOOR_Z[3] + BLDG.wallH;
  const rBL = iso(BLDG.u0 - 0.3, BLDG.v0 - 0.3, roofZ);
  const rBR = iso(BLDG.u1 + 0.2, BLDG.v0 - 0.3, roofZ);
  const rBD = iso(BLDG.u0 - 0.3, BLDG.v1 + 0.2, roofZ);
  poly(targetCtx, [rBL, rBR, { x: rBR.x, y: rBR.y - 9 }, { x: rBL.x, y: rBL.y - 9 }], "#b55239", PALETTE.outline);
  poly(targetCtx, [rBL, rBD, { x: rBD.x, y: rBD.y - 9 }, { x: rBL.x, y: rBL.y - 9 }], "#963f2a", PALETTE.outline);

  // 5. Exterior Yard Props (Trees, Fences, Pumpkins, Tuxedo Cat, Lawn Characters)
  const lawnItems = [];
  const pushLawn = (depth, drawFn) => lawnItems.push({ depth, drawFn });

  pushLawn(6.5, () => { const p = iso(0.9, 5.5, 0); drawPlumTree(targetCtx, p.x, p.y, 0.4, t); });
  pushLawn(9.0, () => { const p = iso(1.1, 7.9, 0); drawPineTree(targetCtx, p.x, p.y, 1.4, t); });
  pushLawn(11.5, () => { const p = iso(0.9, 10.4, 0); drawPlumTree(targetCtx, p.x, p.y, 2.2, t); });

  pushLawn(24.5, () => drawIsoFenceRun(targetCtx, 9.2, 15.1, 14.5, 15.1, 4));
  pushLawn(25.0, () => drawIsoFenceRun(targetCtx, 1.2, 15.1, 5.2, 15.1, 3));

  for (let pv = 9.4; pv <= 12.6; pv += 1.6) {
    pushLawn(12.6 + pv, () => { const p = iso(12.6, pv, 0); drawPumpkin(targetCtx, p.x, p.y); });
    pushLawn(13.8 + pv, () => { const p = iso(13.8, pv + 0.5, 0); drawPumpkin(targetCtx, p.x, p.y); });
  }

  pushLawn(7.4 + 12.6, () => drawPetCat(targetCtx, 7.4 + Math.sin(t * 0.6) * 0.3, 12.6, t));

  // Characters currently on the front lawn (v > BLDG.v1 on Lt.1)
  chars
    .filter((c) => Math.round(c.currentFloor || 1) === 1 && c.v > BLDG.v1)
    .forEach((ch) => pushLawn(ch.u + ch.v, () => drawPixelCharacter(targetCtx, ch, t)));

  lawnItems.sort((a, b) => a.depth - b.depth);
  for (const it of lawnItems) {
    it.drawFn();
  }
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
  const pos = iso(ch.u, ch.v, ch.z);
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

// -------------------- Multi-Floor Social Engine, Iso Elevator & Beams --------------------
const characterMap = new Map();
const activeBeams = [];
const pairGreetCooldowns = new Map();
let globalNextMeetingAt = 0;
let nextLoungeBanterAt = 3.5;
let elevatorCabZ = FLOOR_Z[2];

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

function computeWaypoints(fu, fv, ff, tu, tv, tf) {
  const pts = [];
  const fz = FLOOR_Z[ff];
  const tz = FLOOR_Z[tf];

  if (ff === tf) {
    if (Math.hypot(tu - fu, tv - fv) < 2.2) {
      pts.push({ u: tu, v: tv, z: tz, floor: tf });
      return pts;
    }
    const aisleV = ff === 1 && (fv > 7 || tv > 7) ? 8.2 : 5.8;
    pts.push({ u: fu, v: aisleV, z: fz, floor: ff });
    pts.push({ u: tu, v: aisleV, z: fz, floor: ff });
    pts.push({ u: tu, v: tv, z: tz, floor: tf });
    return pts;
  }

  pts.push({ u: fu, v: 5.8, z: fz, floor: ff });
  pts.push({ u: BLDG.elevU, v: BLDG.elevV, z: fz, floor: ff, elev: true });
  pts.push({ u: BLDG.elevU, v: BLDG.elevV, z: tz, floor: tf, elev: true });
  pts.push({ u: tu, v: 5.8, z: tz, floor: tf });
  pts.push({ u: tu, v: tv, z: tz, floor: tf });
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
        z: FLOOR_Z[spot.floor],
        currentFloor: spot.floor,
        dir: spot.dir || "down",
        targetDir: spot.dir || "down",
        destU: spot.u,
        destV: spot.v,
        destFloor: spot.floor,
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
      if (Math.abs(ch.destU - spot.u) > 0.15 || Math.abs(ch.destV - spot.v) > 0.15 || ch.destFloor !== spot.floor) {
        clearMeeting(ch);
        ch.destU = spot.u;
        ch.destV = spot.v;
        ch.destFloor = spot.floor;
        ch.waypoints = computeWaypoints(ch.u, ch.v, ch.currentFloor, spot.u, spot.v, spot.floor);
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

  const pSrc = src ? iso(src.u, src.v, src.z) : iso(7.0, 14.5, 0);
  const pDst = iso(dst.u, dst.v, dst.z);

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
    const meetOffset = dst.destU > 7.0 ? -1.1 : 1.1;
    const meetU = Math.max(2.6, Math.min(11.4, dst.destU + meetOffset));
    const meetV = dst.destV;
    const meetFloor = dst.destFloor;
    const msgA = (label || (type === "delegate" ? "Tolong cek ini ya" : "Task sudah beres!")).slice(0, 48);
    const msgB = type === "delegate"
      ? REPLY_LINES_DELEGATE[Math.floor(Math.random() * REPLY_LINES_DELEGATE.length)]
      : REPLY_LINES_DONE[Math.floor(Math.random() * REPLY_LINES_DONE.length)];

    src.meeting = { partnerId: toId, role: "visitor", phase: "approaching", timer: 0, msgA, msgB };
    dst.meeting = { partnerId: fromId, role: "host", phase: "waiting", timer: 0, msgA, msgB };
    src.waypoints = computeWaypoints(src.u, src.v, src.currentFloor, meetU, meetV, meetFloor);
    setSocialReaction(src, msgA, type === "delegate" ? "alert" : "star", 2.4, tNow);
  } else {
    setSocialReaction(dst, null, type === "delegate" ? "think" : "star", 2.0, tNow);
  }
}

controller = createOfficeController({
  themeLabel: "Stardew 3 Lantai",
  syncAgents,
  spawnBeam,
  focusAgent: (id) => {
    const ch = characterMap.get(id);
    if (ch) {
      const p = iso(ch.u, ch.v, ch.z);
      focusCameraAt(p.x, p.y - 10, 2.95);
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
  let elevRiderZ = null;
  for (const ch of characterMap.values()) {
    ch.isWalking = false;
    if (ch.waypoints.length > 0) {
      const wp = ch.waypoints[0];
      const du = wp.u - ch.u;
      const dv = wp.v - ch.v;
      const dz = wp.z - ch.z;
      const distUV = Math.hypot(du, dv);
      const distZ = Math.abs(dz);

      if (distUV > 0.08) {
        ch.isWalking = true;
        walkingCount += 1;
        const step = Math.min(distUV, 3.0 * dt);
        ch.u += (du / distUV) * step;
        ch.v += (dv / distUV) * step;
        const scrDx = du - dv;
        const scrDy = du + dv;
        ch.dir = Math.abs(scrDx) > Math.abs(scrDy) ? (scrDx > 0 ? "right" : "left") : (scrDy > 0 ? "down" : "up");
      } else if (distZ > 1.0) {
        ch.isWalking = true;
        walkingCount += 1;
        const stepZ = Math.min(distZ, 78 * dt);
        ch.z += Math.sign(dz) * stepZ;
        elevRiderZ = ch.z;
        ch.currentFloor = ch.z > 84 ? 3 : (ch.z > 28 ? 2 : 1);
      } else {
        ch.u = wp.u;
        ch.v = wp.v;
        ch.z = wp.z;
        ch.currentFloor = wp.floor;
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
          const pA = iso(ch.u, ch.v, ch.z);
          const pB = iso(partner.u, partner.v, partner.z);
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
              ch.waypoints = computeWaypoints(ch.u, ch.v, ch.currentFloor, ch.destU, ch.destV, ch.destFloor);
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

  if (elevRiderZ !== null) {
    elevatorCabZ = elevRiderZ;
  } else {
    elevatorCabZ += (FLOOR_Z[2] - elevatorCabZ) * Math.min(1, dt * 2.5);
  }

  const allChars = [...characterMap.values()];
  for (let i = 0; i < allChars.length; i++) {
    for (let j = i + 1; j < allChars.length; j++) {
      const a = allChars[i];
      const b = allChars[j];
      if (a.meeting || b.meeting) continue;
      if (!a.isWalking && !b.isWalking) continue;
      if (a.currentFloor !== b.currentFloor) continue;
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

  drawPixelWorld(ctx, t, isNightTheme, allChars, elevatorCabZ);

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
      const ps = iso(liveSrc.u, liveSrc.v, liveSrc.z);
      b.x1 = ps.x;
      b.y1 = ps.y - 12;
    }
    if (liveDst) {
      const pd = iso(liveDst.u, liveDst.v, liveDst.z);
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

  const sortedChars = [...allChars].sort((a, b) => (a.currentFloor - b.currentFloor) || ((a.u + a.v) - (b.u + b.v)));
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
    const p = iso(ch.u, ch.v, ch.z);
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
