/**
 * Antigravity Corp — Stardew-Style 3/4 Top-Down 2D Pixel Art AI Office
 * Cozy Pelican-Town inspired single-floor studio with rich pixel textures,
 * warm outlines, fireplace, mullioned windows with curtains, tasseled rugs,
 * Y-sorted depth, 2D aisle pathfinding, and 3 switchable pixel art styles.
 */
import { STATE_LABELS, STATE_COLORS, createOfficeController } from "./shared-ui.js";

// -------------------- 3 Cozy Pixel Art Style Presets --------------------
const PIXEL_STYLES = {
  retro16: {
    id: "retro16",
    label: "Stardew Klasik",
    outline: "#3b2112",
    grassDay: "#6ca64b",
    grassMidDay: "#7ab556",
    grassSpeckDay: "#568b38",
    grassNight: "#1f3a2a",
    grassMidNight: "#274734",
    grassSpeckNight: "#162b1f",
    pathDay: "#d9b382",
    pathEdgeDay: "#b08452",
    pathStoneDay: "#c49a68",
    pathNight: "#5c4a38",
    pathEdgeNight: "#3d3024",
    pathStoneNight: "#4d3e2f",
    treeTrunk: "#7a4424",
    treeTrunkHi: "#9c5c34",
    treeDark: "#2d6a32",
    treeMid: "#479441",
    treeLight: "#76c456",
    roofDay: "#b55239",
    roofHiDay: "#cf694e",
    roofTrimDay: "#5c321c",
    roofNight: "#542419",
    roofHiNight: "#6b3123",
    roofTrimNight: "#2b160c",
    wallTopDay: "#f7e8c8",
    wallShadeDay: "#ebd7b0",
    wallWainscotDay: "#9e6236",
    wallWainscotHiDay: "#b87646",
    wallTopNight: "#473c4f",
    wallShadeNight: "#382f40",
    wallWainscotNight: "#4d3222",
    wallWainscotHiNight: "#61412d",
    woodA: "#d69b63",
    woodB: "#cc8e55",
    woodHi: "#e0aa74",
    woodLine: "#9c6334",
    woodNightA: "#5e412c",
    woodNightB: "#543926",
    woodNightHi: "#6b4b33",
    woodNightLine: "#3b2517",
    tileA: "#f5ebd6",
    tileB: "#e3d1b4",
    tileNightA: "#3d3538",
    tileNightB: "#2e272a",
    trimOuter: "#3b2112",
    trimInner: "#874f28",
    winDay: "#9cd3f7",
    winNight: "#fde047",
    curtainMain: "#c94c4c",
    curtainDark: "#943232",
    deskTop: "#e3af78",
    deskHi: "#f0c392",
    deskFront: "#a86c3d",
    sofaMain: "#c95b42",
    sofaHi: "#de755d",
    sofaDark: "#963c28",
    counterTop: "#f7eedc",
    counterFront: "#a66d42",
    neonTrim: null,
    fairyLights: false,
    extraPlants: true,
  },
  cozy: {
    id: "cozy",
    label: "Cozy Autumn",
    outline: "#381f14",
    grassDay: "#b59645",
    grassMidDay: "#c7a854",
    grassSpeckDay: "#947832",
    grassNight: "#2b2a24",
    grassMidNight: "#38352c",
    grassSpeckNight: "#1e1d18",
    pathDay: "#e3c598",
    pathEdgeDay: "#b89161",
    pathStoneDay: "#cfa776",
    pathNight: "#544538",
    pathEdgeNight: "#382d24",
    pathStoneNight: "#473a2f",
    treeTrunk: "#6e3d24",
    treeTrunkHi: "#8c5132",
    treeDark: "#9e4722",
    treeMid: "#cf6a2b",
    treeLight: "#f09d43",
    roofDay: "#9e4332",
    roofHiDay: "#ba5643",
    roofTrimDay: "#4d2718",
    roofNight: "#471e17",
    roofHiNight: "#5c2920",
    roofTrimNight: "#24110a",
    wallTopDay: "#faecd2",
    wallShadeDay: "#edd9b7",
    wallWainscotDay: "#8c5230",
    wallWainscotHiDay: "#a6653f",
    wallTopNight: "#423347",
    wallShadeNight: "#332638",
    wallWainscotNight: "#472c1e",
    wallWainscotHiNight: "#593827",
    woodA: "#c78954",
    woodB: "#bd7e48",
    woodHi: "#d49863",
    woodLine: "#875126",
    woodNightA: "#573b27",
    woodNightB: "#4d3321",
    woodNightHi: "#63442e",
    woodNightLine: "#332013",
    tileA: "#f7ebd7",
    tileB: "#e6cfb1",
    tileNightA: "#3d3336",
    tileNightB: "#2e2528",
    trimOuter: "#381f14",
    trimInner: "#7d4627",
    winDay: "#fde68a",
    winNight: "#fbbf24",
    curtainMain: "#638c5e",
    curtainDark: "#456641",
    deskTop: "#dba26b",
    deskHi: "#ebb784",
    deskFront: "#995f34",
    sofaMain: "#d97745",
    sofaHi: "#eb9163",
    sofaDark: "#a35027",
    counterTop: "#faf0dc",
    counterFront: "#9c5e35",
    neonTrim: null,
    fairyLights: true,
    extraPlants: true,
  },
  cyber: {
    id: "cyber",
    label: "Cyber Neon",
    outline: "#0b1120",
    grassDay: "#1e293b",
    grassMidDay: "#263449",
    grassSpeckDay: "#0f172a",
    grassNight: "#090f1d",
    grassMidNight: "#111a2e",
    grassSpeckNight: "#050914",
    pathDay: "#334155",
    pathEdgeDay: "#1e293b",
    pathStoneDay: "#475569",
    pathNight: "#1e293b",
    pathEdgeNight: "#0f172a",
    pathStoneNight: "#334155",
    treeTrunk: "#334155",
    treeTrunkHi: "#475569",
    treeDark: "#065f46",
    treeMid: "#0d9488",
    treeLight: "#2dd4bf",
    roofDay: "#1e293b",
    roofHiDay: "#334155",
    roofTrimDay: "#0f172a",
    roofNight: "#0f172a",
    roofHiNight: "#1e293b",
    roofTrimNight: "#020617",
    wallTopDay: "#162032",
    wallShadeDay: "#111929",
    wallWainscotDay: "#0f172a",
    wallWainscotHiDay: "#1e293b",
    wallTopNight: "#0f172a",
    wallShadeNight: "#090f1d",
    wallWainscotNight: "#070c17",
    wallWainscotHiNight: "#131c2e",
    woodA: "#1e293b",
    woodB: "#192333",
    woodHi: "#28354a",
    woodLine: "#0f172a",
    woodNightA: "#131c2e",
    woodNightB: "#0f1726",
    woodNightHi: "#1b273d",
    woodNightLine: "#090f1a",
    tileA: "#0f172a",
    tileB: "#162032",
    tileNightA: "#090f1d",
    tileNightB: "#0f172a",
    trimOuter: "#020617",
    trimInner: "#22d3ee",
    winDay: "#38bdf8",
    winNight: "#a855f7",
    curtainMain: "#6366f1",
    curtainDark: "#4338ca",
    deskTop: "#334155",
    deskHi: "#475569",
    deskFront: "#1e293b",
    sofaMain: "#7c3aed",
    sofaHi: "#8b5cf6",
    sofaDark: "#5b21b6",
    counterTop: "#1e293b",
    counterFront: "#0f172a",
    neonTrim: "#22d3ee",
    fairyLights: false,
    extraPlants: false,
  },
};

const params = new URLSearchParams(window.location.search);
let activeStyleId = PIXEL_STYLES[params.get("style")] ? params.get("style") : "retro16";
let isNightTheme = false;

// -------------------- Stardew 1-Floor World Geometry --------------------
const WORLD_W = 480;
const WORLD_H = 300;

const OFFICE_BOUNDS = {
  x: 48,
  y: 28,
  w: 384,
  h: 238,
  wallTopH: 32,
  floorY: 60,
  doorX: 240,
};

const AISLES = {
  mainY: 148,
};

const ZONES = [
  { name: "Divisi Engineering", x: 56,  y: 64,  w: 88,  h: 72, col: "#3b82f6", rugFill: "rgba(59,130,246,0.22)", labelX: 100, labelY: 71 },
  { name: "Ruang CEO",          x: 158, y: 64,  w: 164, h: 72, col: "#b94e48", rugFill: "rgba(185,78,72,0.24)",  labelX: 240, labelY: 71 },
  { name: "Studio Desain",      x: 336, y: 64,  w: 88,  h: 72, col: "#d95f8c", rugFill: "rgba(217,95,140,0.22)", labelX: 380, labelY: 71 },
  { name: "Lab Riset",          x: 56,  y: 158, w: 88,  h: 46, col: "#14969e", rugFill: "rgba(20,150,158,0.22)", labelX: 100, labelY: 165 },
  { name: "Studio Konten",      x: 336, y: 158, w: 88,  h: 46, col: "#d9822b", rugFill: "rgba(217,130,43,0.22)", labelX: 380, labelY: 165 },
  { name: "Pantry & Lounge",    x: 56,  y: 208, w: 268, h: 52, col: "#c26d47", rugFill: "rgba(194,109,71,0.20)", labelX: 196, labelY: 215 },
  { name: "Divisi Operasional", x: 336, y: 208, w: 88,  h: 52, col: "#3e8e5c", rugFill: "rgba(62,142,92,0.22)",  labelX: 380, labelY: 215 },
];

const DESK_SPOTS = {
  "tim-ngoding": { x: 96,  y: 108, dir: "up", room: "Divisi Engineering" },
  "koordinator": { x: 240, y: 108, dir: "up", room: "Ruang CEO" },
  "tim-desain":  { x: 380, y: 108, dir: "up", room: "Studio Desain" },
  "tim-riset":   { x: 96,  y: 194, dir: "up", room: "Lab Riset" },
  "tim-konten":  { x: 380, y: 194, dir: "up", room: "Studio Konten" },
  "tim-kantor":  { x: 380, y: 246, dir: "up", room: "Divisi Operasional" },
};

const SUBAGENT_DESK_SLOTS = [
  { x: 126, y: 194, dir: "up" },
  { x: 126, y: 112, dir: "up" },
  { x: 192, y: 116, dir: "up" },
  { x: 288, y: 116, dir: "up" },
  { x: 350, y: 194, dir: "up" },
];

const LOUNGE_SPOTS = {
  coffee: [
    { x: 82,  y: 242, dir: "up" },
    { x: 102, y: 244, dir: "up" },
    { x: 120, y: 244, dir: "left" },
  ],
  rest: [
    { x: 184, y: 234, dir: "down" },
    { x: 204, y: 234, dir: "down" },
    { x: 162, y: 244, dir: "right" },
    { x: 222, y: 244, dir: "left" },
    { x: 192, y: 254, dir: "up" },
  ],
  gaming: [
    { x: 274, y: 248, dir: "up" },
    { x: 298, y: 248, dir: "up" },
  ],
};

// -------------------- Canvas & Smooth Camera Setup --------------------
const canvas = document.getElementById("office-canvas");
const ctx = canvas.getContext("2d");
const labelsLayer = document.getElementById("labels-layer");
const appEl = document.getElementById("app");
const mockupModalEl = document.getElementById("mockup-modal");
const styleBadgeEl = document.getElementById("style-badge");

const cam = {
  cx: WORLD_W * 0.5,
  cy: WORLD_H * 0.5,
  zoom: 2.2,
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
  const usableH = window.innerHeight - 130;
  const zoom = Math.max(1.25, Math.min(usableW / 440, usableH / 290));
  return { cx: WORLD_W * 0.5 + drawerOffsetForZoom(zoom), cy: WORLD_H * 0.5 + 4, zoom };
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

function focusCameraAt(wx, wy, zoom = 3.1) {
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
      if (w.x >= ch.px - 9 && w.x <= ch.px + 9 && w.y >= ch.py - 22 && w.y <= ch.py + 5) {
        const d = Math.hypot(w.x - ch.px, w.y - (ch.py - 9));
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
  cam.zoom = Math.max(1.1, Math.min(5.2, cam.zoom * factor));
}, { passive: false });

document.querySelectorAll("[data-cam]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const p = btn.dataset.cam;
    if (p === "all" || p === "iso" || p === "top") fitDefaultCamera(true);
    if (p === "lounge") focusCameraAt(190, 232, 3.15);
  });
});

document.querySelectorAll("[data-zone]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const z = btn.dataset.zone;
    if (z === "ceo") focusCameraAt(240, 98, 3.1);
    if (z === "eng") focusCameraAt(100, 128, 2.95);
    if (z === "design") focusCameraAt(380, 128, 2.95);
    if (z === "ops") focusCameraAt(380, 232, 3.15);
  });
});

// Style Switcher & 3-Option Mockup Modal
function setStyle(styleId) {
  if (!PIXEL_STYLES[styleId]) return;
  activeStyleId = styleId;
  const st = PIXEL_STYLES[styleId];
  styleBadgeEl.textContent = st.label;
  document.querySelectorAll(".style-switch-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.style === styleId);
  });
  document.querySelectorAll(".mockup-card").forEach((card) => {
    card.classList.toggle("selected", card.dataset.style === styleId);
  });
  appEl.classList.toggle("cyber-ui", styleId === "cyber");
  const url = new URL(window.location.href);
  url.searchParams.set("style", styleId);
  window.history.replaceState({}, "", url);
}

document.querySelectorAll(".style-switch-btn").forEach((btn) => {
  btn.addEventListener("click", () => setStyle(btn.dataset.style));
});
document.querySelectorAll(".mockup-select-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    setStyle(btn.dataset.pickStyle);
    closeMockupModal();
  });
});

function openMockupModal() {
  mockupModalEl.classList.remove("hidden");
}
function closeMockupModal() {
  mockupModalEl.classList.add("hidden");
}
document.getElementById("open-mockups-btn").addEventListener("click", openMockupModal);
document.getElementById("close-mockups-btn").addEventListener("click", closeMockupModal);
mockupModalEl.addEventListener("click", (e) => {
  if (e.target === mockupModalEl) closeMockupModal();
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !mockupModalEl.classList.contains("hidden")) closeMockupModal();
});

setStyle(activeStyleId);
if (params.get("view") === "mockups") openMockupModal();

const themeBtn = document.getElementById("theme-btn");
themeBtn.addEventListener("click", () => {
  isNightTheme = !isNightTheme;
  appEl.classList.toggle("night-theme", isNightTheme);
  themeBtn.textContent = isNightTheme ? "Malam" : "Siang";
});

// -------------------- Stardew Pixel Drawing Primitives --------------------
function r(targetCtx, x, y, w, h, col) {
  targetCtx.fillStyle = col;
  targetCtx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawGlow(targetCtx, x, y, rad, col) {
  const g = targetCtx.createRadialGradient(x, y, 2, x, y, rad);
  g.addColorStop(0, col);
  g.addColorStop(1, "rgba(255,200,100,0)");
  targetCtx.fillStyle = g;
  targetCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
}

function drawStardewTree(targetCtx, st, tx, ty, phase, t) {
  const sway = Math.round(Math.sin(t * 1.3 + phase) * 0.6);
  // Soft rounded shadow
  r(targetCtx, tx - 10, ty + 1, 20, 4, "rgba(35, 20, 10, 0.22)");
  // Root flare & textured trunk
  r(targetCtx, tx - 4, ty - 1, 8, 3, st.outline);
  r(targetCtx, tx - 3, ty - 9, 6, 10, st.outline);
  r(targetCtx, tx - 2, ty - 8, 4, 9, st.treeTrunk);
  r(targetCtx, tx - 1, ty - 7, 1, 7, st.treeTrunkHi);

  // Lush Stardew rounded multi-cluster canopy
  r(targetCtx, tx - 11 + sway, ty - 22, 22, 14, st.outline);
  r(targetCtx, tx - 9 + sway, ty - 26, 18, 17, st.outline);
  r(targetCtx, tx - 10 + sway, ty - 21, 20, 12, st.treeDark);
  r(targetCtx, tx - 8 + sway, ty - 25, 16, 14, st.treeMid);
  r(targetCtx, tx - 6 + sway, ty - 24, 10, 7, st.treeLight);
  r(targetCtx, tx + 2 + sway, ty - 20, 5, 4, st.treeLight);
  // Leaf dither specks
  r(targetCtx, tx - 4 + sway, ty - 16, 2, 2, st.treeDark);
  r(targetCtx, tx + 4 + sway, ty - 23, 2, 2, st.treeLight);
}

function drawFlowerPatch(targetCtx, fx, fy, petalCol) {
  r(targetCtx, fx - 1, fy, 4, 2, "#3f7d2c");
  r(targetCtx, fx, fy - 2, 2, 2, petalCol);
  r(targetCtx, fx + 3, fy - 1, 2, 2, "#fef08a");
  r(targetCtx, fx + 1, fy + 1, 2, 2, "#ffffff");
}

function drawIndoorPotPlant(targetCtx, st, px, py) {
  r(targetCtx, px - 4, py - 1, 8, 3, "rgba(35, 20, 10, 0.18)");
  r(targetCtx, px - 4, py - 6, 8, 6, st.outline);
  r(targetCtx, px - 3, py - 5, 6, 4, "#b85d38");
  r(targetCtx, px - 4, py - 7, 8, 2, "#d4754e");
  // Bushy fern/monstera leaves
  r(targetCtx, px - 5, py - 12, 10, 6, st.treeDark);
  r(targetCtx, px - 4, py - 14, 8, 6, st.treeMid);
  r(targetCtx, px - 2, py - 13, 3, 3, st.treeLight);
  r(targetCtx, px + 2, py - 11, 2, 2, st.treeLight);
}

function drawCozyDesk(targetCtx, st, night, dx, dy, w, accentCol, t, phase = 0) {
  // Warm drop shadow
  r(targetCtx, dx + 1, dy + 3, w, 13, "rgba(35, 20, 10, 0.2)");
  // Desk legs
  r(targetCtx, dx + 2, dy + 11, 3, 4, st.outline);
  r(targetCtx, dx + w - 5, dy + 11, 3, 4, st.outline);
  // Desk front apron + drawer knobs
  r(targetCtx, dx, dy + 8, w, 5, st.outline);
  r(targetCtx, dx + 1, dy + 8, w - 2, 4, st.deskFront);
  r(targetCtx, dx + 4, dy + 10, 2, 1, "#fde047");
  r(targetCtx, dx + w - 6, dy + 10, 2, 1, "#fde047");
  // Beveled wood desktop
  r(targetCtx, dx, dy, w, 9, st.outline);
  r(targetCtx, dx + 1, dy + 1, w - 2, 7, st.deskTop);
  r(targetCtx, dx + 1, dy + 1, w - 2, 2, st.deskHi);

  // Monitor
  const blink = Math.sin(t * 4.5 + phase) > 0;
  const scrCol = st.id === "cyber" ? "#22d3ee" : (night ? "#60a5fa" : accentCol);
  const mx = dx + Math.floor(w * 0.5) - 6;
  r(targetCtx, mx, dy - 4, 12, 7, st.outline);
  r(targetCtx, mx + 1, dy - 3, 10, 5, scrCol);
  r(targetCtx, mx + 2, dy - 2, blink ? 5 : 7, 1, "#fffbeb");
  r(targetCtx, mx + 4, dy + 3, 4, 2, "#64748b");

  // Tiny warm desk lamp on corner
  r(targetCtx, dx + w - 7, dy + 1, 4, 4, "#f59e0b");
  r(targetCtx, dx + w - 6, dy + 2, 2, 2, "#fef08a");

  // Keyboard & steaming coffee mug
  r(targetCtx, mx + 1, dy + 5, 10, 2, "#e2e8f0");
  r(targetCtx, dx + 3, dy + 3, 3, 3, "#fef3c7");
  r(targetCtx, dx + 4, dy + 3, 1, 1, "#78350f");
}

function drawChair(targetCtx, st, cx, cy, col) {
  r(targetCtx, cx - 4, cy - 2, 8, 3, "rgba(35, 20, 10, 0.16)");
  r(targetCtx, cx - 4, cy - 6, 8, 5, st.outline);
  r(targetCtx, cx - 3, cy - 5, 6, 3, col);
}

function drawBookshelf(targetCtx, st, bx, by, w = 22) {
  r(targetCtx, bx, by - 15, w, 17, st.outline);
  r(targetCtx, bx + 1, by - 14, w - 2, 14, st.deskFront);
  r(targetCtx, bx + 1, by - 14, w - 2, 2, st.deskHi);
  r(targetCtx, bx + 2, by - 11, w - 4, 4, st.outline);
  r(targetCtx, bx + 2, by - 5, w - 4, 4, st.outline);
  const bookCols = ["#d9534f", "#5bc0de", "#f0ad4e", "#5cb85c", "#e879f9", "#a78bfa"];
  for (let i = 0; i < Math.floor((w - 5) / 3); i++) {
    r(targetCtx, bx + 3 + i * 3, by - 11, 2, 4, bookCols[i % bookCols.length]);
    r(targetCtx, bx + 3 + i * 3, by - 5, 2, 4, bookCols[(i + 2) % bookCols.length]);
  }
}

function drawCozySofa(targetCtx, st, sx, sy, w) {
  r(targetCtx, sx, sy + 2, w, 12, "rgba(35, 20, 10, 0.2)");
  r(targetCtx, sx, sy - 6, w, 16, st.outline);
  r(targetCtx, sx + 1, sy - 5, w - 2, 5, st.sofaDark);
  r(targetCtx, sx + 1, sy, w - 2, 8, st.sofaMain);
  r(targetCtx, sx + 2, sy + 1, w - 4, 2, st.sofaHi);
  // Throw pillows
  r(targetCtx, sx + 6, sy - 1, 5, 4, "#fef08a");
  r(targetCtx, sx + w - 11, sy - 1, 5, 4, "#fed7aa");
  // Armrests
  r(targetCtx, sx + 1, sy - 3, 4, 11, st.sofaDark);
  r(targetCtx, sx + w - 5, sy - 3, 4, 11, st.sofaDark);
}

function drawWindowWithCurtains(targetCtx, st, night, wx, wy) {
  r(targetCtx, wx, wy, 20, 14, st.outline);
  r(targetCtx, wx + 1, wy + 1, 18, 12, night ? st.winNight : st.winDay);
  // Windowpanes
  r(targetCtx, wx + 9, wy + 1, 2, 12, st.outline);
  r(targetCtx, wx + 1, wy + 6, 18, 2, st.outline);
  if (!night) {
    r(targetCtx, wx + 3, wy + 2, 4, 2, "#ffffff");
  }
  // Cozy tied curtains on left & right
  r(targetCtx, wx - 1, wy, 4, 13, st.curtainMain);
  r(targetCtx, wx + 1, wy + 7, 2, 5, st.curtainDark);
  r(targetCtx, wx + 17, wy, 4, 13, st.curtainMain);
  r(targetCtx, wx + 17, wy + 7, 2, 5, st.curtainDark);
  // Flower box under window
  r(targetCtx, wx + 2, wy + 13, 16, 3, "#7a4424");
  r(targetCtx, wx + 4, wy + 12, 3, 2, "#f472b6");
  r(targetCtx, wx + 9, wy + 12, 3, 2, "#fde047");
  r(targetCtx, wx + 14, wy + 12, 2, 2, "#4ade80");
}

// -------------------- Stardew 3/4 Top-Down World Renderer --------------------
function drawPixelWorld(targetCtx, styleId, t, night, chars = []) {
  const st = PIXEL_STYLES[styleId] || PIXEL_STYLES.retro16;

  // 1. Exterior Textured Grass & Wildflowers
  r(targetCtx, 0, 0, WORLD_W, WORLD_H, night ? st.grassNight : st.grassDay);
  const gMid = night ? st.grassMidNight : st.grassMidDay;
  const gSpeck = night ? st.grassSpeckNight : st.grassSpeckDay;
  for (let gx = 6; gx < WORLD_W; gx += 16) {
    for (let gy = 6; gy < WORLD_H; gy += 14) {
      if ((gx + gy) % 30 === 0) r(targetCtx, gx, gy, 5, 2, gMid);
      if ((gx * 3 + gy) % 28 === 0) {
        r(targetCtx, gx + 4, gy + 4, 1, 2, gSpeck);
        r(targetCtx, gx + 6, gy + 5, 1, 2, gSpeck);
      }
    }
  }

  // Wildflowers around yard
  drawFlowerPatch(targetCtx, 18, 88, "#f472b6");
  drawFlowerPatch(targetCtx, 28, 198, "#60a5fa");
  drawFlowerPatch(targetCtx, 446, 92, "#fbbf24");
  drawFlowerPatch(targetCtx, 450, 224, "#f472b6");
  drawFlowerPatch(targetCtx, 186, 282, "#a78bfa");
  drawFlowerPatch(targetCtx, 286, 282, "#fb7185");

  // Warm Cobblestone Garden Path leading to front porch
  const pCol = night ? st.pathNight : st.pathDay;
  const pEdge = night ? st.pathEdgeNight : st.pathEdgeDay;
  const pStone = night ? st.pathStoneNight : st.pathStoneDay;
  r(targetCtx, 222, 266, 36, 34, pEdge);
  r(targetCtx, 224, 266, 32, 34, pCol);
  for (let py = 270; py < 298; py += 7) {
    r(targetCtx, 227, py, 11, 4, pStone);
    r(targetCtx, 241, py + 2, 11, 4, pStone);
  }

  // Wooden Picket Fence & Mailbox
  const fenceCol = night ? "#78716c" : "#f5ebd6";
  for (let fx = 52; fx <= 210; fx += 12) {
    r(targetCtx, fx, 272, 3, 9, st.outline);
    r(targetCtx, fx, 272, 3, 7, fenceCol);
  }
  r(targetCtx, 52, 275, 160, 2, fenceCol);
  for (let fx = 268; fx <= 426; fx += 12) {
    r(targetCtx, fx, 272, 3, 9, st.outline);
    r(targetCtx, fx, 272, 3, 7, fenceCol);
  }
  r(targetCtx, 268, 275, 160, 2, fenceCol);
  // Mailbox
  r(targetCtx, 212, 272, 3, 10, st.outline);
  r(targetCtx, 209, 267, 9, 6, st.outline);
  r(targetCtx, 210, 268, 7, 4, "#d9534f");

  // 2. Cottage Exterior Frame, Shingled Roof & Chimney
  const ox = OFFICE_BOUNDS.x;
  const oy = OFFICE_BOUNDS.y;
  const ow = OFFICE_BOUNDS.w;
  const oh = OFFICE_BOUNDS.h;

  r(targetCtx, ox + 4, oy + 5, ow, oh, "rgba(35, 20, 10, 0.25)");
  r(targetCtx, ox - 3, oy - 3, ow + 6, oh + 6, st.trimOuter);
  r(targetCtx, ox - 1, oy - 1, ow + 2, oh + 2, st.trimInner);

  // Shingled roof overhang
  const rMain = night ? st.roofNight : st.roofDay;
  const rHi = night ? st.roofHiNight : st.roofHiDay;
  const rTrim = night ? st.roofTrimNight : st.roofTrimDay;
  r(targetCtx, ox - 2, oy - 10, ow + 4, 14, st.outline);
  r(targetCtx, ox, oy - 9, ow, 11, rMain);
  for (let sx = ox + 4; sx < ox + ow - 6; sx += 10) {
    r(targetCtx, sx, oy - 8, 6, 3, rHi);
    r(targetCtx, sx + 5, oy - 4, 6, 3, rHi);
  }
  r(targetCtx, ox, oy + 2, ow, 2, rTrim);

  // Brick Chimney on top-left roof with gentle smoke puffs
  r(targetCtx, ox + 28, oy - 18, 14, 12, st.outline);
  r(targetCtx, ox + 29, oy - 17, 12, 10, "#9e4736");
  r(targetCtx, ox + 28, oy - 19, 14, 3, "#6b2d21");
  const smokeOff = Math.round((t * 7) % 10);
  r(targetCtx, ox + 33 + Math.round(Math.sin(t * 2) * 1.5), oy - 22 - smokeOff, 4, 3, "rgba(255,250,240,0.45)");
  r(targetCtx, ox + 35 - Math.round(Math.sin(t * 2) * 1.5), oy - 27 - smokeOff, 3, 2, "rgba(255,250,240,0.28)");

  // 3. Textured Oak Wood Floorboards
  const wA = night ? st.woodNightA : st.woodA;
  const wB = night ? st.woodNightB : st.woodB;
  const wHi = night ? st.woodNightHi : st.woodHi;
  const wLine = night ? st.woodNightLine : st.woodLine;

  r(targetCtx, ox, OFFICE_BOUNDS.floorY, ow, oh - OFFICE_BOUNDS.wallTopH, wA);
  for (let py = OFFICE_BOUNDS.floorY; py < oy + oh; py += 6) {
    const rowIdx = Math.floor((py - OFFICE_BOUNDS.floorY) / 6);
    if (rowIdx % 2 === 1) r(targetCtx, ox, py, ow, 6, wB);
    r(targetCtx, ox, py + 5, ow, 1, wLine);
    r(targetCtx, ox, py, ow, 1, wHi);
    const offset = (rowIdx % 2) * 12;
    for (let px = ox + offset; px < ox + ow; px += 24) {
      r(targetCtx, px, py, 1, 6, wLine);
    }
  }

  // Pantry Checkered Tile Floor
  const tA = night ? st.tileNightA : st.tileA;
  const tB = night ? st.tileNightB : st.tileB;
  for (let tx = 54; tx < 150; tx += 8) {
    for (let ty = 206; ty < 262; ty += 8) {
      const alt = ((tx / 8) + (ty / 8)) % 2 === 0;
      r(targetCtx, tx, ty, 8, 8, alt ? tA : tB);
    }
  }

  // 4. Back Wall with Wainscoting, Windows & Curtains
  const wallTop = night ? st.wallTopNight : st.wallTopDay;
  const wallShade = night ? st.wallShadeNight : st.wallShadeDay;
  const wain = night ? st.wallWainscotNight : st.wallWainscotDay;
  const wainHi = night ? st.wallWainscotHiNight : st.wallWainscotHiDay;

  r(targetCtx, ox, oy + 4, ow, 19, wallTop);
  r(targetCtx, ox, oy + 4, ow, 3, wallShade);
  r(targetCtx, ox, oy + 23, ow, 9, wain);
  r(targetCtx, ox, oy + 23, ow, 2, wainHi);
  for (let px = ox + 8; px < ox + ow; px += 12) {
    r(targetCtx, px, oy + 25, 1, 6, st.outline);
  }
  r(targetCtx, ox, oy + 31, ow, 2, st.outline);

  // Mullioned Windows with Curtains
  [74, 118, 354, 398].forEach((wx) => drawWindowWithCurtains(targetCtx, st, night, wx, oy + 7));

  // Cozy Brick Fireplace on Back Wall (center-left of CEO zone)
  r(targetCtx, 174, oy + 8, 28, 24, st.outline);
  r(targetCtx, 175, oy + 9, 26, 22, "#9e4736");
  r(targetCtx, 172, oy + 19, 32, 3, st.deskTop); // wood mantel
  r(targetCtx, 180, oy + 22, 16, 9, "#1c1917"); // hearth
  const f1 = Math.round(Math.sin(t * 9) * 1);
  r(targetCtx, 183, oy + 26 + f1, 10, 5, "#ea580c");
  r(targetCtx, 185, oy + 25 - f1, 6, 5, "#f59e0b");
  r(targetCtx, 187, oy + 27, 3, 3, "#fef08a");

  // Framed Antigravity Wood Sign & Wall Clock
  r(targetCtx, 214, oy + 8, 52, 11, st.outline);
  r(targetCtx, 215, oy + 9, 50, 9, st.id === "cyber" ? "#0f172a" : "#6b3e21");
  targetCtx.fillStyle = st.id === "cyber" ? "#22d3ee" : "#fef08a";
  targetCtx.font = "bold 5px monospace";
  targetCtx.textAlign = "center";
  targetCtx.fillText("ANTIGRAVITY", 240, oy + 15);

  // Wall Clock
  r(targetCtx, 284, oy + 9, 9, 9, st.outline);
  r(targetCtx, 285, oy + 10, 7, 7, "#fef9c3");
  r(targetCtx, 288, oy + 11, 1, 3, st.outline);
  r(targetCtx, 288, oy + 13, 2, 1, "#d9534f");

  // Cozy Fairy Lights
  if (st.fairyLights) {
    for (let fx = ox + 10; fx < ox + ow - 10; fx += 14) {
      const glow = Math.sin(t * 3 + fx * 0.2) > 0 ? "#fde047" : "#fb923c";
      r(targetCtx, fx, oy + 5, 2, 2, glow);
    }
  }
  if (st.neonTrim) {
    r(targetCtx, ox, oy + 31, ow, 1, st.neonTrim);
  }

  // 5. Woven Patterned Rugs with Tassels
  ZONES.forEach((z) => {
    const rx = z.x + 4;
    const ry = z.y + 9;
    const rw = z.w - 8;
    const rh = z.h - 13;
    r(targetCtx, rx, ry, rw, rh, z.rugFill);
    r(targetCtx, rx, ry, rw, 2, z.col);
    r(targetCtx, rx, ry + rh - 2, rw, 2, z.col);
    // Rug tassels on left & right edges
    for (let ty = ry + 2; ty < ry + rh - 2; ty += 4) {
      r(targetCtx, rx - 2, ty, 2, 1, "#f5ebd6");
      r(targetCtx, rx + rw, ty, 2, 1, "#f5ebd6");
    }

    // Zone nameplate
    targetCtx.fillStyle = night ? "rgba(254, 243, 199, 0.8)" : "rgba(59, 33, 18, 0.78)";
    targetCtx.font = "bold 5px monospace";
    targetCtx.textAlign = "center";
    targetCtx.fillText(z.name.toUpperCase(), z.labelX, z.labelY);
  });

  // Welcome Doormat
  r(targetCtx, OFFICE_BOUNDS.doorX - 16, oy + oh - 5, 32, 8, st.outline);
  r(targetCtx, OFFICE_BOUNDS.doorX - 14, oy + oh - 4, 28, 6, "#c26d47");
  r(targetCtx, OFFICE_BOUNDS.doorX - 12, oy + oh - 3, 24, 4, "#e09b6b");

  // 6. Y-Sorted Renderables (Furniture + Props + Trees + Characters)
  const renderables = [];
  const pushProp = (sortY, drawFn) => renderables.push({ sortY, drawFn });

  // Exterior Stardew Oak Trees
  pushProp(74, () => drawStardewTree(targetCtx, st, 22, 74, 0.2, t));
  pushProp(152, () => drawStardewTree(targetCtx, st, 24, 152, 1.3, t));
  pushProp(232, () => drawStardewTree(targetCtx, st, 22, 232, 2.4, t));
  pushProp(78, () => drawStardewTree(targetCtx, st, 458, 78, 0.9, t));
  pushProp(166, () => drawStardewTree(targetCtx, st, 456, 166, 2.1, t));
  pushProp(244, () => drawStardewTree(targetCtx, st, 458, 244, 3.0, t));

  // Engineering
  pushProp(104, () => drawCozyDesk(targetCtx, st, night, 78, 92, 36, "#3b82f6", t, 0.3));
  pushProp(106, () => drawChair(targetCtx, st, 96, 112, "#3b82f6"));
  pushProp(84, () => drawBookshelf(targetCtx, st, 60, 84, 16));
  pushProp(86, () => drawIndoorPotPlant(targetCtx, st, 134, 86));

  // CEO
  pushProp(104, () => drawCozyDesk(targetCtx, st, night, 214, 92, 52, "#6366f1", t, 1.1));
  pushProp(106, () => drawChair(targetCtx, st, 240, 112, "#4f46e5"));
  pushProp(110, () => drawCozyDesk(targetCtx, st, night, 176, 98, 28, "#38bdf8", t, 1.5));
  pushProp(110, () => drawCozyDesk(targetCtx, st, night, 274, 98, 28, "#38bdf8", t, 2.1));
  pushProp(86, () => drawIndoorPotPlant(targetCtx, st, 166, 86));
  pushProp(86, () => drawIndoorPotPlant(targetCtx, st, 312, 86));

  // Design Studio
  pushProp(104, () => drawCozyDesk(targetCtx, st, night, 362, 92, 36, "#ec4899", t, 2.5));
  pushProp(106, () => drawChair(targetCtx, st, 380, 112, "#ec4899"));
  pushProp(86, () => drawBookshelf(targetCtx, st, 404, 84, 16));
  pushProp(88, () => drawIndoorPotPlant(targetCtx, st, 344, 88));

  // Lab Riset
  pushProp(188, () => drawCozyDesk(targetCtx, st, night, 76, 176, 36, "#14969e", t, 3.1));
  pushProp(190, () => drawChair(targetCtx, st, 94, 196, "#14969e"));
  pushProp(188, () => drawCozyDesk(targetCtx, st, night, 116, 178, 22, "#06b6d4", t, 3.6));

  // Studio Konten
  pushProp(188, () => drawCozyDesk(targetCtx, st, night, 362, 176, 36, "#d9822b", t, 4.2));
  pushProp(190, () => drawChair(targetCtx, st, 380, 196, "#d9822b"));
  pushProp(186, () => {
    r(targetCtx, 352, 176, 2, 10, st.outline);
    r(targetCtx, 350, 174, 6, 3, "#f59e0b");
  });

  // Divisi Operasional
  pushProp(240, () => drawCozyDesk(targetCtx, st, night, 362, 228, 36, "#3e8e5c", t, 5.0));
  pushProp(242, () => drawChair(targetCtx, st, 380, 248, "#3e8e5c"));
  pushProp(246, () => drawIndoorPotPlant(targetCtx, st, 412, 246));

  // Pantry Coffee Bar
  pushProp(236, () => {
    r(targetCtx, 66, 224, 58, 12, st.outline);
    r(targetCtx, 67, 225, 56, 7, st.counterTop);
    r(targetCtx, 67, 232, 56, 4, st.counterFront);
    r(targetCtx, 74, 218, 12, 9, st.outline);
    r(targetCtx, 75, 219, 10, 7, "#b45309");
    r(targetCtx, 77, 221, 6, 3, "#fde68a");
    const steamY = Math.round((t * 6) % 5);
    r(targetCtx, 79, 215 - steamY, 2, 2, "rgba(255,250,240,0.75)");
    r(targetCtx, 96, 221, 7, 6, "#bae6fd");
    r(targetCtx, 97, 223, 5, 3, "#d97706");
  });

  // Lounge Sofa + Coffee Table
  pushProp(232, () => drawCozySofa(targetCtx, st, 166, 224, 46));
  pushProp(246, () => {
    r(targetCtx, 176, 239, 26, 8, st.outline);
    r(targetCtx, 177, 240, 24, 5, st.deskTop);
    r(targetCtx, 186, 241, 4, 2, "#d9534f");
  });

  // Gaming Corner (PS5 + TV)
  pushProp(234, () => {
    r(targetCtx, 266, 222, 42, 10, st.outline);
    r(targetCtx, 268, 223, 38, 7, "#1e293b");
    const gx = Math.round((t * 16) % 24);
    r(targetCtx, 270 + gx, 225, 4, 3, "#22d3ee");
    r(targetCtx, 294, 225, 3, 4, "#ec4899");
    r(targetCtx, 310, 224, 5, 8, "#f8fafc");
    r(targetCtx, 312, 225, 1, 6, "#38bdf8");
  });

  if (st.extraPlants) {
    pushProp(152, () => drawIndoorPotPlant(targetCtx, st, 240, 148));
    pushProp(256, () => drawIndoorPotPlant(targetCtx, st, 142, 256));
  }

  for (const ch of chars) {
    pushProp(ch.py, () => drawPixelCharacter(targetCtx, ch, t, st));
  }

  renderables.sort((a, b) => a.sortY - b.sortY);
  for (const item of renderables) {
    item.drawFn();
  }

  // 7. Warm Cozy Lighting Pools (Fireplace + Lamps + Windows)
  if (st.id !== "cyber") {
    drawGlow(targetCtx, 188, oy + 26, 36, night ? "rgba(255, 160, 60, 0.28)" : "rgba(255, 195, 110, 0.14)");
    drawGlow(targetCtx, 240, 100, 32, night ? "rgba(255, 210, 120, 0.2)" : "rgba(255, 225, 150, 0.08)");
  }

  if (night) {
    targetCtx.fillStyle = "rgba(18, 16, 34, 0.24)";
    targetCtx.fillRect(0, 0, WORLD_W, WORLD_H);
  }
}

// -------------------- Stardew-Style Chibi Character Renderer --------------------
function drawPixelEmote(targetCtx, emote, ex, ey, t, outline = "#3b2112") {
  if (!emote) return;
  const bob = Math.round(Math.sin(t * 6) * 1);
  const bx = Math.round(ex);
  const by = Math.round(ey + bob);
  r(targetCtx, bx - 4, by - 4, 9, 8, "#fffbeb");
  r(targetCtx, bx - 3, by - 5, 7, 1, outline);
  r(targetCtx, bx - 3, by + 4, 7, 1, outline);
  r(targetCtx, bx - 5, by - 3, 1, 6, outline);
  r(targetCtx, bx + 5, by - 3, 1, 6, outline);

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

function drawPixelCharacter(targetCtx, ch, t, st) {
  const outline = st?.outline || "#3b2112";
  const av = ch.data.avatar || {};
  const skin = av.skin || "#eab68a";
  const hair = av.hair || "#3b2314";
  const hairStyle = av.hairStyle || "short_fade";
  const outfit = av.outfit || ch.data.color || "#3b82f6";
  const pants = av.pants || "#2d3748";
  const acc = av.accessory || "none";

  const x = Math.round(ch.px);
  const y = Math.round(ch.py);
  const isTalkingPose = Boolean(ch.socialPose === "chat" && !ch.isWalking);
  const state = ch.isWalking ? "walking" : (isTalkingPose ? "chatting" : (ch.data.state || "idle"));
  const walking = ch.isWalking;
  const phase = ch.phase || 0;

  const stride = walking ? Math.round(Math.sin(t * 12 + phase) * 2) : 0;
  const bob = walking ? Math.abs(Math.round(Math.sin(t * 12 + phase))) : (state === "working" ? Math.round(Math.sin(t * 6 + phase) * 0.5) : 0);

  // Soft warm floor shadow
  r(targetCtx, x - 5, y - 1, 10, 3, "rgba(35, 20, 10, 0.24)");
  if (ch.isSelected) {
    r(targetCtx, x - 6, y - 2, 12, 4, "rgba(251, 191, 36, 0.55)");
  }

  // Legs / boots
  r(targetCtx, x - 3, y - 4 + (walking ? stride : 0), 2, 4, pants);
  r(targetCtx, x + 1, y - 4 - (walking ? stride : 0), 2, 4, pants);

  // Torso / cozy sweater
  r(targetCtx, x - 4, y - 10 - bob, 8, 6, outline);
  r(targetCtx, x - 3, y - 9 - bob, 6, 5, outfit);

  // Arms
  const armWave = state === "working" ? Math.round(Math.sin(t * 10 + phase)) : (walking ? -stride : 0);
  r(targetCtx, x - 5, y - 9 - bob + (armWave > 0 ? -1 : 0), 2, 4, outfit);
  r(targetCtx, x + 3, y - 9 - bob + (armWave < 0 ? -1 : 0), 2, 4, outfit);
  r(targetCtx, x - 5, y - 6 - bob + (armWave > 0 ? -1 : 0), 2, 1, skin);
  r(targetCtx, x + 3, y - 6 - bob + (armWave < 0 ? -1 : 0), 2, 1, skin);

  if (state === "coffee" && !walking) {
    r(targetCtx, x + 4, y - 7 - bob, 3, 3, "#fef3c7");
    r(targetCtx, x + 5, y - 7 - bob, 1, 1, "#78350f");
  }

  // Stardew-style rounded chibi head with warm outline
  const hx = x - 4;
  const hy = y - 18 - bob;
  r(targetCtx, hx, hy, 8, 8, outline);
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

  // Facial direction, blinking, eyes & cozy cheek blush
  if (ch.dir === "down") {
    const isBlinking = ((t + ch.phase * 1.3) % 3.8) > 3.66;
    const glance = state === "working" ? (Math.sin(t * 1.1 + ch.phase) > 0.35 ? 1 : (Math.sin(t * 1.1 + ch.phase) < -0.35 ? -1 : 0)) : 0;
    if (isBlinking) {
      r(targetCtx, x - 2 + glance, hy + 5, 1, 1, outline);
      r(targetCtx, x + 1 + glance, hy + 5, 1, 1, outline);
    } else {
      r(targetCtx, x - 2 + glance, hy + 4, 1, 2, outline);
      r(targetCtx, x + 1 + glance, hy + 4, 1, 2, outline);
    }
    r(targetCtx, x - 3, hy + 6, 1, 1, "#f4a29e");
    r(targetCtx, x + 2, hy + 6, 1, 1, "#f4a29e");
    if (acc === "glasses" || acc === "round_glasses") {
      r(targetCtx, x - 3, hy + 4, 3, 2, "rgba(56,189,248,0.4)");
      r(targetCtx, x + 0, hy + 4, 3, 2, "rgba(56,189,248,0.4)");
    }
  } else if (ch.dir === "left") {
    r(targetCtx, x - 2, hy + 4, 1, 2, outline);
  } else if (ch.dir === "right") {
    r(targetCtx, x + 1, hy + 4, 1, 2, outline);
  } else if (ch.dir === "up") {
    r(targetCtx, hx + 1, hy + 1, 6, 5, hair);
  }

  if (acc === "headset" || acc === "mic_headset") {
    r(targetCtx, hx - 1, hy + 2, 1, 3, "#38bdf8");
    r(targetCtx, hx + 8, hy + 2, 1, 3, "#38bdf8");
  }

  if (ch.emote && ch.emoteUntil > t) {
    drawPixelEmote(targetCtx, ch.emote, x + 9, hy - 2, t, outline);
  }
}

// Fallback cast for Mockup previews
const MOCKUP_SAMPLE_CHARS = [
  { px: 240, py: 108, dir: "up", isWalking: false, phase: 0.2, data: { state: "working", color: "#6366f1", avatar: { skin: "#eab68a", hair: "#1f2937", hairStyle: "executive", outfit: "#312e81", pants: "#1e293b", accessory: "glasses" } } },
  { px: 96,  py: 108, dir: "up", isWalking: false, phase: 1.1, data: { state: "working", color: "#2563eb", avatar: { skin: "#d99b72", hair: "#111827", hairStyle: "short_fade", outfit: "#2563eb", pants: "#1e293b", accessory: "headset" } } },
  { px: 380, py: 108, dir: "up", isWalking: false, phase: 2.0, data: { state: "working", color: "#ec4899", avatar: { skin: "#f1c29b", hair: "#3b2314", hairStyle: "bob", outfit: "#db2777", pants: "#334155", accessory: "round_glasses" } } },
  { px: 96,  py: 194, dir: "up", isWalking: false, phase: 2.7, data: { state: "chatting", color: "#0891b2", avatar: { skin: "#e6b088", hair: "#0f766e", hairStyle: "hijab", outfit: "#0d9488", pants: "#1e293b", accessory: "glasses" } } },
  { px: 380, py: 194, dir: "up", isWalking: false, phase: 3.3, data: { state: "working", color: "#d97706", avatar: { skin: "#c98b63", hair: "#292524", hairStyle: "pompadour", outfit: "#d97706", pants: "#292524", accessory: "mic_headset" } } },
  { px: 82,  py: 242, dir: "up", isWalking: false, phase: 4.1, data: { state: "coffee", color: "#059669", avatar: { skin: "#f3c7a4", hair: "#1c1917", hairStyle: "ponytail", outfit: "#059669", pants: "#1e293b", accessory: "badge" } } },
  { px: 274, py: 248, dir: "up", isWalking: false, phase: 4.8, data: { state: "gaming", color: "#0284c7", avatar: { skin: "#e5b288", hair: "#1e293b", hairStyle: "short_fade", outfit: "#0284c7", pants: "#0f172a", accessory: "headset" } } },
];

function renderMockupPreviews(t) {
  if (mockupModalEl.classList.contains("hidden")) return;
  const chars = characterMap.size > 0
    ? [...characterMap.values()]
    : MOCKUP_SAMPLE_CHARS;

  ["retro16", "cozy", "cyber"].forEach((sid) => {
    const mc = document.getElementById(`mockup-canvas-${sid}`);
    if (!mc) return;
    const mctx = mc.getContext("2d");
    mctx.imageSmoothingEnabled = false;
    mctx.clearRect(0, 0, mc.width, mc.height);
    mctx.save();
    const scale = Math.min(mc.width / WORLD_W, mc.height / WORLD_H);
    const ox = (mc.width - WORLD_W * scale) * 0.5;
    const oy = (mc.height - WORLD_H * scale) * 0.5;
    mctx.translate(ox, oy);
    mctx.scale(scale, scale);
    drawPixelWorld(mctx, sid, t, isNightTheme || sid === "cyber", chars);
    mctx.restore();
  });
}

// -------------------- Human-Like Social Engine, 2D Pathfinding & Beams --------------------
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

function computeWaypoints(fx, fy, tx, ty) {
  const pts = [];
  if (Math.hypot(tx - fx, ty - fy) < 32) {
    pts.push({ x: tx, y: ty });
    return pts;
  }
  const aisleY = AISLES.mainY;
  pts.push({ x: fx, y: aisleY });
  pts.push({ x: tx, y: aisleY });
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
        ch.waypoints = computeWaypoints(ch.px, ch.py, spot.x, spot.y);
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

  const col = type === "reply" ? "#22c55e" : (type === "delegate" ? "#38bdf8" : "#f59e0b");
  const tag = type === "reply" ? "TERIMA" : (type === "delegate" ? "KIRIM" : "PROMPT");
  activeBeams.push({
    fromId,
    toId,
    x1: src ? src.px : OFFICE_BOUNDS.doorX,
    y1: src ? src.py - 12 : OFFICE_BOUNDS.y + OFFICE_BOUNDS.h - 4,
    x2: dst.px,
    y2: dst.py - 12,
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
    const meetOffset = dst.destX > 240 ? -16 : 16;
    const meetX = Math.max(66, Math.min(414, dst.destX + meetOffset));
    const meetY = dst.destY;
    const msgA = (label || (type === "delegate" ? "Tolong cek ini ya" : "Task sudah beres!")).slice(0, 48);
    const msgB = type === "delegate"
      ? REPLY_LINES_DELEGATE[Math.floor(Math.random() * REPLY_LINES_DELEGATE.length)]
      : REPLY_LINES_DONE[Math.floor(Math.random() * REPLY_LINES_DONE.length)];

    src.meeting = { partnerId: toId, role: "visitor", phase: "approaching", timer: 0, msgA, msgB };
    dst.meeting = { partnerId: fromId, role: "host", phase: "waiting", timer: 0, msgA, msgB };
    src.waypoints = computeWaypoints(src.px, src.py, meetX, meetY);
    setSocialReaction(src, msgA, type === "delegate" ? "alert" : "star", 2.4, tNow);
  } else {
    setSocialReaction(dst, null, type === "delegate" ? "think" : "star", 2.0, tNow);
  }
}

controller = createOfficeController({
  themeLabel: "Stardew 2D",
  syncAgents,
  spawnBeam,
  focusAgent: (id) => {
    const ch = characterMap.get(id);
    if (ch) focusCameraAt(ch.px, ch.py - 10, 3.25);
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
      const dx = wp.x - ch.px;
      const dy = wp.y - ch.py;
      const dist = Math.hypot(dx, dy);
      const speed = 46;
      if (dist > 1.2) {
        ch.isWalking = true;
        walkingCount += 1;
        const step = Math.min(dist, speed * dt);
        ch.px += (dx / dist) * step;
        ch.py += (dy / dist) * step;
        if (Math.abs(dx) > Math.abs(dy)) {
          ch.dir = dx > 0 ? "right" : "left";
        } else {
          ch.dir = dy > 0 ? "down" : "up";
        }
      } else {
        ch.px = wp.x;
        ch.py = wp.y;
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
              ch.waypoints = computeWaypoints(ch.px, ch.py, ch.destX, ch.destY);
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

  // Human-like spontaneous corridor greetings & lounge banter
  const allChars = [...characterMap.values()];
  for (let i = 0; i < allChars.length; i++) {
    for (let j = i + 1; j < allChars.length; j++) {
      const a = allChars[i];
      const b = allChars[j];
      if (a.meeting || b.meeting) continue;
      if (!a.isWalking && !b.isWalking) continue;
      if (Math.hypot(a.px - b.px, a.py - b.py) < 22) {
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

  drawPixelWorld(ctx, activeStyleId, t, isNightTheme, allChars);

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

  renderMockupPreviews(t);

  const sortedChars = [...allChars].sort((a, b) => a.py - b.py);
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
