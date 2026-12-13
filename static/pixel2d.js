/**
 * Antigravity Corp — 16-Bit Cozy Cutaway 2D Pixel Art Office
 * Strict pixel grid, hue-shifted shading, selective outlines, stepped sunset sky,
 * distinct room props per division, ambient occlusion, and clean hover-only nameplates.
 */
import { STATE_LABELS, STATE_COLORS, createOfficeController } from "./shared-ui.js";

// -------------------- 16-Bit Hue-Shifted Cozy Palette --------------------
const PAL = {
  label: "16-Bit Cozy HQ",
  outline: "#361f18",
  outlineSoft: "#543328",
  ao: "rgba(42, 22, 14, 0.24)",
  aoLight: "rgba(42, 22, 14, 0.13)",

  // Stepped sunset sky bands (day) & starry twilight (night)
  skyDayBands: ["#8f759c", "#b87e91", "#da9384", "#f0b184", "#fad29c", "#fce8b6"],
  skyNightBands: ["#121026", "#1a1738", "#241f4a", "#30275c", "#3d306e"],

  // 2-layer city skyline
  cityFarDay: "#a689a3",
  cityFarWinDay: "#f5d7b0",
  cityNearDay: "#7d6482",
  cityNearShadeDay: "#624d69",
  cityNearWinDay: "#fde49e",

  cityFarNight: "#1e1838",
  cityFarWinNight: "#a88b4a",
  cityNearNight: "#151129",
  cityNearShadeNight: "#0d0a1a",
  cityNearWinNight: "#fbbf24",

  // Ground, grass, sidewalk, road
  grassDay: "#699c4c",
  grassLightDay: "#82b85c",
  grassDarkDay: "#4c7a38",
  grassNight: "#1d3826",
  grassLightNight: "#284d34",
  grassDarkNight: "#122619",

  sidewalkDay: "#d4c3b0",
  sidewalkHiDay: "#eadbc8",
  sidewalkEdgeDay: "#9e8b78",
  sidewalkNight: "#4a434a",
  sidewalkHiNight: "#615961",
  sidewalkEdgeNight: "#2f2a30",

  roadMain: "#4d4c5c",
  roadDark: "#3c3b4a",
  roadSpeck: "#5f5e70",

  // Trees
  trunkMain: "#6e4229",
  trunkLight: "#8c5738",
  trunkDark: "#4a2a18",
  leafDark: "#2d6336",
  leafMid: "#478c43",
  leafLight: "#76b856",
  leafHi: "#a3d66b",

  // Building exterior & wood structure
  brickMain: "#b5694c",
  brickLight: "#cc8062",
  brickDark: "#8c4a34",
  sideWallDay: "#99573f",
  sideWallDark: "#7a422e",
  sideWallNight: "#3d2520",
  roofBase: "#bd4f37",
  roofHi: "#db6d4f",
  roofDark: "#873322",
  roofNight: "#54221a",

  slabMain: "#7d4a2d",
  slabTop: "#ab6d46",
  slabBot: "#4d2b18",
  trussDark: "#5e3620",

  signBg: "#4a2a1a",
  signBorder: "#9e6238",
  signHi: "#c9854f",
  signText: "#fff3c4",

  // Interior walls & floors
  wallDay: "#f7ead2",
  wallShadeDay: "#e6d3b5",
  wallNight: "#4f3d36",
  wallShadeNight: "#3d2e29",

  wainscotDay: "#c28857",
  wainscotDark: "#9c663c",
  wainscotNight: "#3b2920",

  woodFloorA: "#c48956",
  woodFloorB: "#b57a48",
  woodLine: "#8f5b32",
  woodFloorNightA: "#6e4b34",
  woodFloorNightB: "#5e3f2b",

  tileA: "#f5e6cf",
  tileB: "#e3ccb0",
  tileNightA: "#4a3d38",
  tileNightB: "#3d312d",

  winSkyDay: "#9ed6eb",
  winSkyHi: "#d4f1fc",
  winNight: "#fde047",
  curtainMain: "#c44b47",
  curtainDark: "#8f2e2b",
  curtainHi: "#de6c68",

  deskTop: "#edd4b2",
  deskFront: "#b57a4a",
  deskDark: "#82522d",

  sofaMain: "#cc6845",
  sofaBack: "#9e492d",
  sofaHi: "#e38462",

  elevFrame: "#3b3e4a",
  elevShaft: "#22242e",
  elevRail: "#525766",
  elevDoor: "#9ca3b0",
  elevDoorHi: "#bcc3cf",
  elevDoorDark: "#6e7582",
  elevCab: "#e39b52",
  elevInner: "#fff4cc",
};

// -------------------- 3-Story Cutaway Building Layout --------------------
const BLDG = {
  left: 56,
  right: 364,
  depthW: 13,
  elevX: 347,
  elevLeft: 337,
  elevW: 20,
  floors: {
    3: { ceilingY: 50,  floorY: 112, hallY: 105, label: "LT.3" },
    2: { ceilingY: 122, floorY: 184, hallY: 177, label: "LT.2" },
    1: { ceilingY: 194, floorY: 256, hallY: 249, label: "LT.1" },
  },
};

const ROOMS = {
  "Divisi Engineering": { x: 62,  y: 52,  w: 90,  h: 60, floor: 3, color: "#3b82f6", floorTint: "#6c89a6" },
  "Ruang CEO":          { x: 154, y: 52,  w: 92,  h: 60, floor: 3, color: "#6366f1", floorTint: "#8c6b7e" },
  "Studio Desain":      { x: 248, y: 52,  w: 88,  h: 60, floor: 3, color: "#ec4899", floorTint: "#b8748a" },
  "Lab Riset":          { x: 62,  y: 124, w: 90,  h: 60, floor: 2, color: "#0891b2", floorTint: "#8fb5bd" },
  "Studio Konten":      { x: 154, y: 124, w: 92,  h: 60, floor: 2, color: "#d97706", floorTint: "#b88a56" },
  "Divisi Operasional": { x: 248, y: 124, w: 88,  h: 60, floor: 2, color: "#059669", floorTint: "#8fa37c" },
  "Pantry & Lounge":    { x: 62,  y: 196, w: 274, h: 60, floor: 1, color: "#d97706", floorTint: null },
};

const DESK_SPOTS = {
  "tim-ngoding": { x: 104, y: 92,  dir: "up", floor: 3, room: "Divisi Engineering" },
  "koordinator": { x: 200, y: 92,  dir: "up", floor: 3, room: "Ruang CEO" },
  "tim-desain":  { x: 292, y: 92,  dir: "up", floor: 3, room: "Studio Desain" },
  "tim-riset":   { x: 92,  y: 164, dir: "up", floor: 2, room: "Lab Riset" },
  "tim-konten":  { x: 200, y: 164, dir: "up", floor: 2, room: "Studio Konten" },
  "tim-kantor":  { x: 292, y: 164, dir: "up", floor: 2, room: "Divisi Operasional" },
};

const SUBAGENT_DESK_SLOTS = [
  { x: 132, y: 166, dir: "up", floor: 2 },
  { x: 132, y: 94,  dir: "up", floor: 3 },
  { x: 116, y: 174, dir: "up", floor: 2 },
  { x: 272, y: 94,  dir: "up", floor: 3 },
];

const LOUNGE_SPOTS = {
  coffee: [
    { x: 178, y: 230, dir: "up",   floor: 1 },
    { x: 198, y: 230, dir: "up",   floor: 1 },
    { x: 120, y: 242, dir: "left", floor: 1 },
  ],
  rest: [
    { x: 188, y: 244, dir: "down",  floor: 1 },
    { x: 208, y: 244, dir: "down",  floor: 1 },
    { x: 162, y: 242, dir: "right", floor: 1 },
    { x: 232, y: 242, dir: "left",  floor: 1 },
    { x: 146, y: 248, dir: "up",    floor: 1 },
  ],
  gaming: [
    { x: 282, y: 246, dir: "up", floor: 1 },
    { x: 306, y: 246, dir: "up", floor: 1 },
  ],
};

// -------------------- Canvas & Smooth Camera Setup --------------------
const canvas = document.getElementById("office-canvas");
const ctx = canvas.getContext("2d");
const labelsLayer = document.getElementById("labels-layer");
const appEl = document.getElementById("app");
const styleBadgeEl = document.getElementById("style-badge");
if (styleBadgeEl) styleBadgeEl.textContent = PAL.label;

const cam = {
  cx: 216,
  cy: 152,
  zoom: 2.3,
  dragging: false,
  downX: 0,
  downY: 0,
  lastX: 0,
  lastY: 0,
  goal: null,
};

let hoveredAgentId = null;

function drawerOffsetForZoom(z) {
  const drawerOpen = window.innerWidth > 820 && !document.getElementById("side-drawer")?.classList.contains("collapsed");
  return drawerOpen ? (325 / 2) / z : 0;
}

function getDefaultCamera() {
  const drawerOpen = window.innerWidth > 820 && !document.getElementById("side-drawer")?.classList.contains("collapsed");
  const usableW = drawerOpen ? window.innerWidth - 330 : window.innerWidth;
  const usableH = window.innerHeight - 136;
  const zoom = Math.max(1.25, Math.min(usableW / 430, usableH / 320));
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

function focusCameraAt(wx, wy, zoom = 3.25) {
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

function hitTestCharacter(sx, sy) {
  const w = screenToWorld(sx, sy);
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
  return hitId;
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
    const hitId = hitTestCharacter(e.clientX, e.clientY);
    if (controller) {
      if (hitId) controller.selectAgent(hitId, true);
      else controller.clearSelection();
    }
  }
  cam.dragging = false;
});

canvas.addEventListener("contextmenu", (e) => e.preventDefault());

window.addEventListener("pointermove", (e) => {
  if (cam.dragging) {
    const dx = e.clientX - cam.lastX;
    const dy = e.clientY - cam.lastY;
    cam.lastX = e.clientX;
    cam.lastY = e.clientY;
    cam.cx -= dx / cam.zoom;
    cam.cy -= dy / cam.zoom;
    return;
  }
  if (e.target === canvas) {
    hoveredAgentId = hitTestCharacter(e.clientX, e.clientY);
    canvas.style.cursor = hoveredAgentId ? "pointer" : "grab";
  } else {
    hoveredAgentId = null;
  }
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
    if (p === "iso" || p === "top" || p === "all") fitDefaultCamera(true);
    if (p === "lounge") focusCameraAt(200, 226, 3.3);
  });
});

document.querySelectorAll("[data-floor]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const f = btn.dataset.floor;
    if (f === "1") focusCameraAt(210, 226, 3.2);
    if (f === "2") focusCameraAt(210, 154, 3.2);
    if (f === "3") focusCameraAt(210, 82, 3.2);
    if (f === "roof") focusCameraAt(210, 32, 3.3);
  });
});

let isNightTheme = false;
document.getElementById("theme-btn").addEventListener("click", (e) => {
  isNightTheme = !isNightTheme;
  appEl.classList.toggle("night", isNightTheme);
  e.target.textContent = isNightTheme ? "Malam" : "Siang";
});

// -------------------- Pixel Drawing Primitives --------------------
function r(targetCtx, x, y, w, h, col) {
  targetCtx.fillStyle = col;
  targetCtx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Outlined pixel box (1px dark border + fill)
function box(targetCtx, x, y, w, h, fill, border = PAL.outline) {
  r(targetCtx, x, y, w, h, border);
  if (w > 2 && h > 2) r(targetCtx, x + 1, y + 1, w - 2, h - 2, fill);
}

function pPoly(targetCtx, pts, col, strokeCol = null) {
  targetCtx.fillStyle = col;
  targetCtx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? targetCtx.moveTo(Math.round(x), Math.round(y)) : targetCtx.lineTo(Math.round(x), Math.round(y))));
  targetCtx.closePath();
  targetCtx.fill();
  if (strokeCol) {
    targetCtx.strokeStyle = strokeCol;
    targetCtx.lineWidth = 1;
    targetCtx.stroke();
  }
}

const cars = [
  { x: -30, y: 274, speed: 26, col: "#d94a3d", hi: "#f07569", type: "hatch", dir: 1 },
  { x: 260, y: 274, speed: 20, col: "#e68a2e", hi: "#f7ad5c", type: "beetle", dir: 1 },
  { x: 460, y: 284, speed: 23, col: "#4585c7", hi: "#73b0eb", type: "van", dir: -1 },
];
const clouds = [
  { x: -10, y: 12, w: 46, speed: 3.2 },
  { x: 120, y: -4, w: 36, speed: 2.4 },
  { x: 370, y: 10, w: 48, speed: 3.6 },
];

const elevatorCab = { y: BLDG.floors[2].hallY };
const elevDoorOpen = { 1: 0, 2: 0, 3: 0 };

// -------------------- Detailed 16-Bit Pixel Props --------------------
function drawPixelCloud(targetCtx, cx, cy, cw) {
  const x = Math.round(cx);
  const y = Math.round(cy);
  const w = Math.round(cw);
  // Shadow underside
  r(targetCtx, x + 2, y + 7, w - 4, 3, "#e3b39f");
  // Main mid body
  r(targetCtx, x, y + 3, w, 5, "#f7d9c1");
  r(targetCtx, x + 5, y - 1, w - 12, 5, "#f7d9c1");
  r(targetCtx, x + Math.floor(w * 0.3), y - 4, Math.floor(w * 0.4), 5, "#fff2e0");
  // Top cream highlights
  r(targetCtx, x + 6, y - 1, Math.floor(w * 0.35), 2, "#fff7eb");
  r(targetCtx, x + Math.floor(w * 0.32), y - 4, Math.floor(w * 0.32), 2, "#fffdf7");
}

function drawOutlinedTree(targetCtx, tx, ty, scale, phase, t, night) {
  const sway = Math.round(Math.sin(t * 1.4 + phase) * 0.6);
  const s = scale || 1;
  // Ground AO shadow
  r(targetCtx, tx - 9 * s, ty + 6, 18 * s, 3, PAL.ao);
  // Outlined trunk
  box(targetCtx, tx - 3, ty - 4, 6, 11, PAL.trunkMain, PAL.outline);
  r(targetCtx, tx - 2, ty - 3, 2, 9, PAL.trunkLight);
  r(targetCtx, tx + 1, ty - 3, 1, 9, PAL.trunkDark);

  // Foliage clusters with dark outline & 3-tone shading
  const ox = tx + sway;
  const dark = night ? "#1b3d24" : PAL.leafDark;
  const mid = night ? "#295c34" : PAL.leafMid;
  const light = night ? "#3f7d47" : PAL.leafLight;
  const hi = night ? "#569959" : PAL.leafHi;

  // Outer silhouette outline
  r(targetCtx, ox - 10 * s, ty - 16 * s, 20 * s, 13 * s, PAL.outline);
  r(targetCtx, ox - 8 * s, ty - 20 * s, 16 * s, 17 * s, PAL.outline);
  r(targetCtx, ox - 5 * s, ty - 22 * s, 10 * s, 4 * s, PAL.outline);

  // Dark base foliage
  r(targetCtx, ox - 9 * s, ty - 15 * s, 18 * s, 11 * s, dark);
  r(targetCtx, ox - 7 * s, ty - 19 * s, 14 * s, 15 * s, dark);

  // Mid leaf clusters
  r(targetCtx, ox - 8 * s, ty - 16 * s, 15 * s, 9 * s, mid);
  r(targetCtx, ox - 6 * s, ty - 19 * s, 12 * s, 10 * s, mid);
  r(targetCtx, ox - 4 * s, ty - 21 * s, 8 * s, 4 * s, mid);

  // Light leaf clusters (top-left lit)
  r(targetCtx, ox - 6 * s, ty - 18 * s, 8 * s, 6 * s, light);
  r(targetCtx, ox - 3 * s, ty - 20 * s, 6 * s, 4 * s, light);
  r(targetCtx, ox + 2 * s, ty - 14 * s, 4 * s, 3 * s, light);

  // Crisp highlight pixels
  r(targetCtx, ox - 4 * s, ty - 19 * s, 3 * s, 2 * s, hi);
  r(targetCtx, ox - 6 * s, ty - 15 * s, 2 * s, 2 * s, hi);
}

function drawStreetLamp(targetCtx, lx, ly, night) {
  r(targetCtx, lx - 3, ly + 1, 7, 2, PAL.ao);
  box(targetCtx, lx - 2, ly - 2, 5, 3, "#4a4e5c", PAL.outline);
  r(targetCtx, lx - 1, ly - 18, 3, 16, PAL.outline);
  r(targetCtx, lx, ly - 17, 1, 15, "#6b7280");
  // Lamp head
  box(targetCtx, lx - 3, ly - 23, 7, 6, night ? "#fef08a" : "#fde68a", PAL.outline);
  r(targetCtx, lx - 4, ly - 24, 9, 2, PAL.outline);
  r(targetCtx, lx - 2, ly - 25, 5, 1, "#4a4e5c");
  if (night) {
    r(targetCtx, lx - 11, ly - 28, 23, 24, "rgba(253, 224, 71, 0.16)");
    r(targetCtx, lx - 7, ly - 25, 15, 15, "rgba(254, 240, 138, 0.22)");
  }
}

function drawFlowerCluster(targetCtx, fx, fy, col) {
  r(targetCtx, fx, fy, 5, 2, PAL.leafDark);
  r(targetCtx, fx + 1, fy - 1, 3, 2, PAL.leafMid);
  r(targetCtx, fx, fy - 1, 2, 2, col);
  r(targetCtx, fx + 3, fy - 2, 2, 2, "#fde047");
}

function drawIndoorPotPlant(targetCtx, px, py, tall = false) {
  r(targetCtx, px - 4, py - 1, 8, 2, PAL.ao);
  // Terracotta pot with outline
  box(targetCtx, px - 3, py - 5, 6, 5, "#cc6e4b", PAL.outline);
  box(targetCtx, px - 4, py - 6, 8, 2, "#e08965", PAL.outline);
  // Outlined foliage
  const h = tall ? 9 : 6;
  r(targetCtx, px - 5, py - 6 - h, 10, h, PAL.outline);
  r(targetCtx, px - 4, py - 5 - h, 8, h - 1, PAL.leafDark);
  r(targetCtx, px - 3, py - 6 - h, 6, h - 2, PAL.leafMid);
  r(targetCtx, px - 2, py - 5 - h, 3, 2, PAL.leafLight);
  if (tall) {
    r(targetCtx, px + 1, py - 10, 2, 2, PAL.leafLight);
  }
}

function drawCurtainedWindow(targetCtx, wx, wy, w, h, night) {
  // Curtain rod
  r(targetCtx, wx - 2, wy - 1, w + 4, 2, PAL.outline);
  // Outer frame
  box(targetCtx, wx, wy, w, h, night ? PAL.winNight : PAL.winSkyDay, PAL.outline);
  if (!night) {
    // Crisp sky reflection streaks
    r(targetCtx, wx + 2, wy + 2, w - 4, 3, PAL.winSkyHi);
    r(targetCtx, wx + 7, wy + 5, 4, 5, PAL.winSkyHi);
    r(targetCtx, wx + w - 15, wy + 4, 3, 6, PAL.winSkyHi);
  } else {
    r(targetCtx, wx + 2, wy + 2, w - 4, 2, "#fef9c3");
  }
  // Wooden muntins & sill
  const mid1 = wx + Math.floor(w * 0.5);
  r(targetCtx, mid1, wy + 1, 2, h - 2, PAL.slabMain);
  r(targetCtx, wx + 1, wy + Math.floor(h * 0.52), w - 2, 1, PAL.slabMain);
  r(targetCtx, wx - 1, wy + h - 1, w + 2, 2, PAL.slabTop);

  // Shaded fabric curtains with dark outline
  box(targetCtx, wx, wy, 6, h, PAL.curtainMain, PAL.outline);
  r(targetCtx, wx + 1, wy + 1, 1, h - 2, PAL.curtainHi);
  r(targetCtx, wx + 4, wy + 2, 1, h - 3, PAL.curtainDark);

  box(targetCtx, wx + w - 6, wy, 6, h, PAL.curtainMain, PAL.outline);
  r(targetCtx, wx + w - 5, wy + 1, 1, h - 2, PAL.curtainHi);
  r(targetCtx, wx + w - 2, wy + 2, 1, h - 3, PAL.curtainDark);
}

function drawCozyDesk(targetCtx, night, dx, dy, accentCol, t, phase = 0, dualMon = true) {
  // Ambient occlusion under desk & chair
  r(targetCtx, dx - 17, dy + 1, 34, 4, PAL.ao);
  if (night) {
    r(targetCtx, dx - 18, dy - 16, 36, 22, "rgba(253, 224, 71, 0.14)");
  }
  // Outlined office chair
  box(targetCtx, dx - 6, dy + 2, 12, 7, accentCol, PAL.outline);
  r(targetCtx, dx - 4, dy + 3, 8, 2, "rgba(255,255,255,0.22)");

  // Outlined oak desk
  box(targetCtx, dx - 16, dy - 10, 32, 12, PAL.deskFront, PAL.outline);
  r(targetCtx, dx - 15, dy - 9, 30, 4, PAL.deskTop);
  r(targetCtx, dx - 15, dy - 5, 30, 1, PAL.deskDark);
  // Desk legs / drawer panel
  r(targetCtx, dx - 14, dy - 4, 7, 5, PAL.deskDark);
  r(targetCtx, dx + 7, dy - 4, 7, 5, PAL.deskDark);
  r(targetCtx, dx - 12, dy - 2, 3, 1, PAL.deskTop);
  r(targetCtx, dx + 9, dy - 2, 3, 1, PAL.deskTop);

  // Monitors with dark outline & animated scanline
  box(targetCtx, dx - 12, dy - 16, 11, 7, accentCol, PAL.outline);
  r(targetCtx, dx - 8, dy - 9, 3, 1, PAL.outline);
  if (dualMon) {
    box(targetCtx, dx + 1, dy - 16, 11, 7, "#38bdf8", PAL.outline);
    r(targetCtx, dx + 5, dy - 9, 3, 1, PAL.outline);
  }
  if (Math.floor(t * 3 + phase) % 2 === 0) {
    r(targetCtx, dx - 10, dy - 14, 5, 1, "#fffbeb");
    r(targetCtx, dx - 10, dy - 12, 3, 1, "rgba(255,255,255,0.6)");
    if (dualMon) r(targetCtx, dx + 3, dy - 14, 5, 1, "#fffbeb");
  }
  // Keyboard & coffee mug
  r(targetCtx, dx - 5, dy - 7, 10, 2, "#4a4e5c");
  box(targetCtx, dx + 10, dy - 9, 4, 4, "#fef3c7", PAL.outline);
}

function drawBookshelf(targetCtx, bx, by) {
  r(targetCtx, bx, by + 11, 16, 2, PAL.ao);
  box(targetCtx, bx, by, 16, 12, "#6c4228", PAL.outline);
  r(targetCtx, bx + 1, by + 6, 14, 1, PAL.slabMain);
  const cols = ["#d9534f", "#4a90d9", "#5cb85c", "#f0ad4e"];
  for (let i = 0; i < 4; i++) {
    r(targetCtx, bx + 2 + i * 3, by + 2, 2, 4, cols[i]);
    r(targetCtx, bx + 2 + i * 3, by + 7, 2, 4, cols[(i + 2) % 4]);
  }
}

function drawPixelCar(targetCtx, c, night) {
  const x = Math.round(c.x);
  const y = Math.round(c.y);
  // Shadow
  r(targetCtx, x - 1, y + 6, 18, 2, "rgba(20, 18, 30, 0.35)");
  // Body with outline
  box(targetCtx, x, y, 16, 6, c.col, PAL.outline);
  r(targetCtx, x + 1, y + 1, 14, 2, c.hi);
  // Roof & windows
  if (c.type === "van") {
    box(targetCtx, x + 2, y - 4, 12, 5, c.col, PAL.outline);
    r(targetCtx, x + 3, y - 3, 4, 3, "#d4f1fc");
    r(targetCtx, x + 8, y - 3, 4, 3, "#d4f1fc");
  } else {
    box(targetCtx, x + 3, y - 3, 10, 4, "#d4f1fc", PAL.outline);
    r(targetCtx, x + 7, y - 2, 2, 2, c.col);
  }
  // Wheels
  r(targetCtx, x + 2, y + 5, 4, 3, PAL.outline);
  r(targetCtx, x + 3, y + 6, 2, 1, "#cbd5e1");
  r(targetCtx, x + 10, y + 5, 4, 3, PAL.outline);
  r(targetCtx, x + 11, y + 6, 2, 1, "#cbd5e1");
  // Headlight
  const hx = c.dir > 0 ? x + 15 : x - 1;
  r(targetCtx, hx, y + 2, 2, 2, "#fef08a");
  if (night) {
    r(targetCtx, c.dir > 0 ? x + 16 : x - 8, y + 1, 8, 4, "rgba(254, 240, 138, 0.25)");
  }
}

// -------------------- World Renderer (16-Bit Cozy Cutaway) --------------------
function drawPixelWorld(targetCtx, t, night) {
  // 1. Stepped Pixel-Art Sky Bands + Subtle Dither
  const bands = night ? PAL.skyNightBands : PAL.skyDayBands;
  const skyTop = -140;
  const skyBottom = 236;
  const bandH = Math.ceil((skyBottom - skyTop) / bands.length);
  bands.forEach((col, i) => {
    const by = skyTop + i * bandH;
    r(targetCtx, -420, by, 1340, bandH + 1, col);
    // 2px checkered dither strip at band boundary
    if (i > 0) {
      for (let dx = -120; dx < 540; dx += 4) {
        r(targetCtx, dx, by - 1, 2, 1, col);
        r(targetCtx, dx + 2, by, 2, 1, bands[i - 1]);
      }
    }
  });

  if (night) {
    [[14, 14], [88, 22], [150, 4], [260, 10], [390, 18], [430, 38], [-12, 42], [44, 62]].forEach(([sx, sy], i) => {
      if (Math.floor(t * 2 + i) % 3 !== 0) r(targetCtx, sx, sy, 2, 2, "#fef08a");
    });
  } else {
    clouds.forEach((c) => drawPixelCloud(targetCtx, c.x, c.y, c.w));
  }

  // 2. Layered City Skyline (Far + Near)
  const farBuildings = [
    [-46, 130, 26, 106], [-18, 108, 28, 128], [26, 136, 26, 100],
    [368, 118, 26, 118], [402, 102, 28, 134], [444, 132, 32, 104],
  ];
  farBuildings.forEach(([bx, by, bw, bh]) => {
    r(targetCtx, bx, by, bw, bh, night ? PAL.cityFarNight : PAL.cityFarDay);
    const wc = night ? PAL.cityFarWinNight : PAL.cityFarWinDay;
    for (let wy = by + 6; wy < by + bh - 12; wy += 7) {
      for (let wx = bx + 4; wx < bx + bw - 5; wx += 6) {
        if ((wx + wy) % 3 !== 0) r(targetCtx, wx, wy, 2, 3, wc);
      }
    }
  });

  const nearBuildings = [
    [-26, 116, 30, 120], [8, 92, 28, 144], [38, 148, 20, 88],
    [380, 104, 30, 132], [414, 82, 34, 154], [452, 124, 28, 112],
  ];
  nearBuildings.forEach(([bx, by, bw, bh], idx) => {
    box(targetCtx, bx, by, bw, bh, night ? PAL.cityNearNight : PAL.cityNearDay, PAL.outlineSoft);
    r(targetCtx, bx + bw - 5, by + 1, 4, bh - 2, night ? PAL.cityNearShadeNight : PAL.cityNearShadeDay);
    // Rooftop lip
    r(targetCtx, bx - 1, by, bw + 2, 2, PAL.outlineSoft);
    const wc = night ? PAL.cityNearWinNight : PAL.cityNearWinDay;
    for (let wy = by + 7; wy < by + bh - 10; wy += 7) {
      for (let wx = bx + 4; wx < bx + bw - 7; wx += 6) {
        if ((wx + wy + idx) % 4 !== 0) r(targetCtx, wx, wy, 3, 3, wc);
      }
    }
  });

  // 3. Meadow Grass, Textured Sidewalk & Asphalt Road
  r(targetCtx, -420, 232, 1340, 420, night ? PAL.grassNight : PAL.grassDay);
  r(targetCtx, -420, 232, 1340, 2, night ? PAL.grassDarkNight : PAL.grassDarkDay);
  for (let gx = -40; gx < 480; gx += 16) {
    for (let gy = 238; gy < 262; gy += 10) {
      if ((gx + gy) % 3 === 0) r(targetCtx, gx, gy, 3, 1, night ? PAL.grassLightNight : PAL.grassLightDay);
      if ((gx + gy) % 5 === 0) r(targetCtx, gx + 5, gy + 2, 2, 2, night ? PAL.grassDarkNight : PAL.grassDarkDay);
    }
  }
  drawFlowerCluster(targetCtx, 8, 254, "#f472b6");
  drawFlowerCluster(targetCtx, 42, 255, "#fb7185");
  drawFlowerCluster(targetCtx, 424, 254, "#f472b6");

  // Paved sidewalk with curb & stone tile joints
  r(targetCtx, -420, 256, 1340, 14, night ? PAL.sidewalkNight : PAL.sidewalkDay);
  r(targetCtx, -420, 256, 1340, 2, night ? PAL.sidewalkHiNight : PAL.sidewalkHiDay);
  r(targetCtx, -420, 268, 1340, 2, night ? PAL.sidewalkEdgeNight : PAL.sidewalkEdgeDay);
  r(targetCtx, -420, 270, 1340, 1, PAL.outline);
  for (let sx = -100; sx < 520; sx += 18) {
    r(targetCtx, sx, 258, 1, 10, night ? PAL.sidewalkEdgeNight : PAL.sidewalkEdgeDay);
  }

  // Asphalt road with subtle speckles & lane markings
  r(targetCtx, -420, 271, 1340, 26, PAL.roadMain);
  r(targetCtx, -420, 271, 1340, 2, PAL.roadDark);
  r(targetCtx, -420, 295, 1340, 2, PAL.roadDark);
  for (let rx = -80; rx < 520; rx += 17) {
    r(targetCtx, rx, 276 + (rx % 5), 2, 1, PAL.roadSpeck);
    r(targetCtx, rx + 7, 288 + (rx % 4), 2, 1, PAL.roadDark);
  }
  for (let lx = -80; lx < 520; lx += 22) {
    r(targetCtx, lx, 283, 11, 2, "#f1f5f9");
  }
  // Bottom grass verge under road
  r(targetCtx, -420, 297, 1340, 120, night ? PAL.grassNight : PAL.grassDay);
  r(targetCtx, -420, 297, 1340, 2, PAL.outline);

  cars.forEach((c) => drawPixelCar(targetCtx, c, night));

  // 4. 2.5D CUTAWAY BUILDING SHELL WITH BRICK & SHINGLE TEXTURE
  const { left, right, depthW } = BLDG;
  const bTop = 38;
  const bBottom = 258;
  const bW = right - left;

  // Ground shadow under building
  r(targetCtx, left - 2, bBottom, bW + depthW + 4, 4, PAL.ao);

  // Right 2.5D Brick Side Wall
  pPoly(targetCtx, [
    [right, bTop],
    [right + depthW, bTop - 8],
    [right + depthW, bBottom - 5],
    [right, bBottom],
  ], night ? PAL.sideWallNight : PAL.sideWallDay, PAL.outline);

  // Subtle brick lines on side wall
  for (let by = bTop + 4; by < bBottom - 10; by += 10) {
    r(targetCtx, right + 2, by, depthW - 3, 1, PAL.sideWallDark);
  }

  // Side wall framed windows
  [58, 130, 202].forEach((wy) => {
    box(targetCtx, right + 3, wy, 7, 20, night ? PAL.cityNearWinNight : PAL.winSkyDay, PAL.outline);
    r(targetCtx, right + 6, wy + 1, 1, 18, PAL.slabMain);
    r(targetCtx, right + 4, wy + 10, 5, 1, PAL.slabMain);
  });

  // Angled Shingled Terracotta Roof
  pPoly(targetCtx, [
    [left - 2, bTop],
    [left + depthW, bTop - 9],
    [right + depthW + 1, bTop - 9],
    [right + 1, bTop],
  ], night ? PAL.roofNight : PAL.roofBase, PAL.outline);

  // Terracotta shingle rows
  for (let row = 0; row < 3; row++) {
    const ry = bTop - 8 + row * 3;
    for (let rx = left + 4 - row * 2; rx < right + depthW - 4; rx += 7) {
      r(targetCtx, rx, ry, 5, 2, night ? "#3d1812" : (row === 0 ? PAL.roofHi : PAL.roofBase));
      r(targetCtx, rx, ry + 2, 6, 1, PAL.roofDark);
    }
  }

  // Main front building frame (dark outline)
  box(targetCtx, left, bTop, bW, bBottom - bTop, PAL.slabBot, PAL.outline);

  // Brick Chimney on Left Roof with Brick Pattern & Fluffy Smoke
  box(targetCtx, 74, bTop - 19, 14, 15, PAL.brickMain, PAL.outline);
  r(targetCtx, 75, bTop - 14, 12, 1, PAL.brickDark);
  r(targetCtx, 75, bTop - 9, 12, 1, PAL.brickDark);
  r(targetCtx, 80, bTop - 14, 1, 5, PAL.brickDark);
  box(targetCtx, 72, bTop - 21, 18, 4, PAL.brickLight, PAL.outline);
  const sOff = Math.round((t * 5) % 12);
  r(targetCtx, 79 + Math.round(Math.sin(t * 2) * 1.5), bTop - 25 - sOff, 5, 4, "rgba(255,248,238,0.65)");
  r(targetCtx, 82 - Math.round(Math.sin(t * 2) * 1.5), bTop - 32 - sOff, 4, 3, "rgba(255,248,238,0.4)");

  // Red & White Radio Antenna on Right Roof
  r(targetCtx, 314, bTop - 23, 2, 16, PAL.outline);
  r(targetCtx, 315, bTop - 22, 1, 4, "#ef4444");
  r(targetCtx, 315, bTop - 18, 1, 4, "#f8fafc");
  r(targetCtx, 315, bTop - 14, 1, 4, "#ef4444");
  r(targetCtx, 311, bTop - 12, 8, 1, PAL.outline);
  r(targetCtx, 312, bTop - 16, 6, 1, PAL.outline);
  r(targetCtx, 313, bTop - 25, 4, 3, Math.floor(t * 2.5) % 2 === 0 ? "#ef4444" : "#fbbf24");

  // Rooftop Wooden Marquee Signboard ("ANTIGRAVITY CORP HQ")
  box(targetCtx, 143, bTop - 23, 134, 16, PAL.signBorder, PAL.outline);
  r(targetCtx, 144, bTop - 22, 132, 1, PAL.signHi);
  box(targetCtx, 147, bTop - 20, 126, 10, PAL.signBg, PAL.outline);
  // Glowing marquee bulbs along border
  for (let bx = 145; bx <= 274; bx += 8) {
    const lit = (Math.floor(t * 3) + Math.floor(bx / 8)) % 2 === 0;
    const bc = lit ? "#fef08a" : "#f59e0b";
    r(targetCtx, bx, bTop - 22, 2, 2, bc);
    r(targetCtx, bx, bTop - 9, 2, 2, bc);
  }
  targetCtx.font = "bold 7.2px 'Press Start 2P', monospace";
  targetCtx.fillStyle = "#2b160c";
  targetCtx.fillText("ANTIGRAVITY CORP HQ", 156, bTop - 11.5);
  targetCtx.fillStyle = PAL.signText;
  targetCtx.fillText("ANTIGRAVITY CORP HQ", 155, bTop - 12.5);

  // 5. COZY INTERIORS (Lt.3, Lt.2, Lt.1)
  [3, 2].forEach((flNum) => {
    const fl = BLDG.floors[flNum];
    const topY = fl.ceilingY;
    const h = fl.floorY - fl.ceilingY;

    // Cream plaster upper wall + wainscoting
    r(targetCtx, left + 5, topY, bW - 10, 18, night ? PAL.wallNight : PAL.wallDay);
    r(targetCtx, left + 5, topY + 18, bW - 10, 6, night ? PAL.wainscotNight : PAL.wainscotDay);
    r(targetCtx, left + 5, topY + 18, bW - 10, 1, PAL.outlineSoft);
    // Ceiling shadow AO
    r(targetCtx, left + 5, topY, bW - 10, 3, PAL.ao);

    // Curtained windows per room
    [70, 164, 258].forEach((wx) => {
      drawCurtainedWindow(targetCtx, wx, topY + 3, 72, 14, night);
    });

    // Wood plank floor base
    r(targetCtx, left + 5, topY + 24, bW - 10, h - 24, night ? PAL.woodFloorNightA : PAL.woodFloorA);
    for (let y = topY + 28; y < fl.floorY; y += 5) {
      r(targetCtx, left + 5, y, bW - 10, 1, PAL.woodLine);
      if (((y - topY) / 5) % 2 === 0) {
        r(targetCtx, left + 5, y + 1, bW - 10, 2, night ? PAL.woodFloorNightB : PAL.woodFloorB);
      }
    }
    // Wall-floor junction AO shadow
    r(targetCtx, left + 5, topY + 24, bW - 10, 2, PAL.ao);

    if (night) {
      r(targetCtx, left + 6, topY + 3, bW - 14, h - 6, "rgba(254, 225, 138, 0.08)");
    }
  });

  // Lantai 1 (Pantry & Lounge)
  const fl1 = BLDG.floors[1];
  r(targetCtx, left + 5, fl1.ceilingY, bW - 10, 20, night ? PAL.wallNight : PAL.wallDay);
  r(targetCtx, left + 5, fl1.ceilingY + 20, bW - 10, 4, night ? PAL.wainscotNight : PAL.wainscotDay);
  r(targetCtx, left + 5, fl1.ceilingY, bW - 10, 3, PAL.ao);

  // Checkered floor tiles in Lt.1
  r(targetCtx, left + 5, fl1.ceilingY + 24, bW - 10, fl1.floorY - (fl1.ceilingY + 24), night ? PAL.tileNightA : PAL.tileA);
  for (let ty = fl1.ceilingY + 24; ty < fl1.floorY; ty += 6) {
    for (let tx = left + 5; tx < BLDG.elevLeft; tx += 7) {
      if ((Math.floor(tx / 7) + Math.floor(ty / 6)) % 2 === 0) {
        r(targetCtx, tx, ty, 7, 6, night ? PAL.tileNightB : PAL.tileB);
      }
    }
  }
  r(targetCtx, left + 5, fl1.ceilingY + 24, bW - 10, 2, PAL.ao);

  // Hanging warm pendant lights in Lt.1
  for (let lx = 74; lx < 328; lx += 22) {
    r(targetCtx, lx, fl1.ceilingY + 1, 1, 4, PAL.outlineSoft);
    box(targetCtx, lx - 2, fl1.ceilingY + 5, 5, 3, "#fef08a", PAL.outline);
    r(targetCtx, lx - 5, fl1.ceilingY + 8, 11, 6, "rgba(254, 240, 138, 0.14)");
  }

  // Distinct Room Floor Zones / Woven Rugs (Lt.3 & Lt.2)
  Object.entries(ROOMS).forEach(([name, rm]) => {
    if (!rm.floorTint) return;
    targetCtx.save();
    targetCtx.globalAlpha = night ? 0.25 : 0.42;
    r(targetCtx, rm.x + 2, rm.y + 22, rm.w - 4, rm.h - 24, rm.floorTint);
    targetCtx.restore();
    // Subtle woven rug border
    r(targetCtx, rm.x + 3, rm.y + 23, rm.w - 6, 1, "rgba(255,255,255,0.18)");
  });

  // Wooden Room Dividers + Exposed Knee-Braces (Matching 16-bit PNG!)
  [152, 246].forEach((px) => {
    [3, 2].forEach((f) => {
      const cy = BLDG.floors[f].ceilingY;
      box(targetCtx, px - 1, cy, 4, 62, PAL.slabMain, PAL.outline);
      r(targetCtx, px, cy + 1, 1, 60, PAL.slabTop);
      // Diagonal knee-braces left & right of pillar
      for (let d = 0; d < 6; d++) {
        r(targetCtx, px - 2 - d, cy + 6 - d, 2, 2, PAL.slabMain);
        r(targetCtx, px + 3 + d, cy + 6 - d, 2, 2, PAL.slabMain);
      }
    });
  });

  // 6. VERTICAL ELEVATOR SHAFT + METALLIC SLIDING DOORS
  box(targetCtx, BLDG.elevLeft, 48, BLDG.elevW, 210, PAL.elevShaft, PAL.outline);
  r(targetCtx, BLDG.elevLeft + 3, 50, 1, 206, PAL.elevRail);
  r(targetCtx, BLDG.elevLeft + BLDG.elevW - 4, 50, 1, 206, PAL.elevRail);
  // Elevator cables
  r(targetCtx, BLDG.elevLeft + 8, 50, 1, Math.max(2, Math.round(elevatorCab.y - 70)), "#6b7280");
  r(targetCtx, BLDG.elevLeft + 11, 50, 1, Math.max(2, Math.round(elevatorCab.y - 70)), "#6b7280");

  // Moving elevator cab
  const cabTop = Math.round(elevatorCab.y - 20);
  box(targetCtx, BLDG.elevLeft + 3, cabTop, BLDG.elevW - 6, 18, PAL.elevCab, PAL.outline);
  r(targetCtx, BLDG.elevLeft + 5, cabTop + 2, BLDG.elevW - 10, 14, PAL.elevInner);

  [3, 2, 1].forEach((f) => {
    const fy = BLDG.floors[f].floorY - 22;
    const doorOpen = elevDoorOpen[f] || 0;
    const halfW = (BLDG.elevW - 6) * 0.5;
    const panelW = Math.max(1, Math.round(halfW * (1 - doorOpen * 0.85)));
    box(targetCtx, BLDG.elevLeft + 2, fy, BLDG.elevW - 4, 21, PAL.elevFrame, PAL.outline);
    // Left & right metallic doors
    r(targetCtx, BLDG.elevLeft + 3, fy + 3, panelW, 17, PAL.elevDoor);
    r(targetCtx, BLDG.elevLeft + 4, fy + 4, Math.max(1, panelW - 2), 15, PAL.elevDoorHi);
    r(targetCtx, BLDG.elevLeft + BLDG.elevW - 3 - panelW, fy + 3, panelW, 17, PAL.elevDoor);
    r(targetCtx, BLDG.elevLeft + BLDG.elevW - 2 - panelW, fy + 4, Math.max(1, panelW - 2), 15, PAL.elevDoorDark);
    // Floor indicator light
    const cabHere = Math.abs(elevatorCab.y - BLDG.floors[f].hallY) < 10;
    r(targetCtx, BLDG.elevLeft + 8, fy + 1, 4, 1, cabHere ? "#22c55e" : "#fbbf24");
  });

  // Floor Slabs with Wooden Truss Pattern
  [BLDG.floors[3].floorY, BLDG.floors[2].floorY, BLDG.floors[1].floorY].forEach((sy) => {
    box(targetCtx, left, sy, bW, 10, PAL.slabMain, PAL.outline);
    r(targetCtx, left + 1, sy + 1, bW - 2, 2, PAL.slabTop);
    r(targetCtx, left + 1, sy + 7, bW - 2, 2, PAL.slabBot);
    // Subtle diagonal truss marks inside slab
    for (let tx = left + 10; tx < right - 12; tx += 16) {
      r(targetCtx, tx, sy + 4, 2, 1, PAL.trussDark);
      r(targetCtx, tx + 2, sy + 5, 2, 1, PAL.trussDark);
      r(targetCtx, tx + 4, sy + 6, 2, 1, PAL.trussDark);
    }
  });

  // Left & Right Brick Structural Columns
  box(targetCtx, left, bTop, 6, bBottom - bTop, PAL.brickMain, PAL.outline);
  box(targetCtx, right - 5, bTop, 5, bBottom - bTop, PAL.brickDark, PAL.outline);
  for (let by = bTop + 4; by < bBottom - 4; by += 8) {
    r(targetCtx, left + 1, by, 4, 1, PAL.brickDark);
    r(targetCtx, left + 1, by + 1, 2, 2, PAL.brickLight);
    r(targetCtx, right - 4, by, 3, 1, PAL.outline);
  }

  // Wooden Floor Plaques on Left Wall (LT.3, LT.2, LT.1)
  [3, 2, 1].forEach((f) => {
    const fl = BLDG.floors[f];
    const py = fl.ceilingY + 24;
    r(targetCtx, left - 2, py + 4, 3, 2, PAL.outline);
    box(targetCtx, left - 22, py, 20, 11, PAL.signBg, PAL.outline);
    r(targetCtx, left - 21, py + 1, 18, 1, PAL.signBorder);
    targetCtx.font = "bold 5px 'Press Start 2P', monospace";
    targetCtx.fillStyle = PAL.signText;
    targetCtx.fillText(fl.label, left - 19, py + 8);
  });

  // 7. DISTINCT PER-ROOM FURNITURE & PROPS

  // --- LT.3 LEFT: DIVISI ENGINEERING ---
  drawBookshelf(targetCtx, 66, 66);
  // Outlined Server Rack with blinking LEDs
  r(targetCtx, 134, 80, 12, 2, PAL.ao);
  box(targetCtx, 134, 60, 12, 20, "#334155", PAL.outline);
  r(targetCtx, 136, 62, 8, 3, "#1e293b");
  r(targetCtx, 136, 67, 8, 3, "#1e293b");
  r(targetCtx, 136, 72, 8, 3, "#1e293b");
  r(targetCtx, 137, 63, 2, 1, Math.floor(t * 4) % 2 === 0 ? "#22c55e" : "#14532d");
  r(targetCtx, 141, 68, 2, 1, Math.floor(t * 3) % 2 === 1 ? "#38bdf8" : "#0c4a6e");
  r(targetCtx, 137, 73, 2, 1, "#f59e0b");
  drawCozyDesk(targetCtx, night, 104, 84, "#3b82f6", t, 1, true);

  // --- LT.3 CENTER: RUANG CEO ---
  // Whiteboard with charts
  box(targetCtx, 174, 55, 50, 15, "#fffdf8", PAL.outline);
  r(targetCtx, 177, 64, 4, 4, "#3b82f6");
  r(targetCtx, 182, 61, 4, 7, "#6366f1");
  r(targetCtx, 187, 59, 4, 9, "#ec4899");
  r(targetCtx, 198, 60, 8, 7, "#fde047");
  r(targetCtx, 202, 60, 4, 4, "#22c55e");
  r(targetCtx, 211, 59, 9, 1, "#94a3b8");
  r(targetCtx, 211, 62, 7, 1, "#94a3b8");
  r(targetCtx, 211, 65, 8, 1, "#94a3b8");
  // Golden trophy pedestal
  box(targetCtx, 232, 70, 9, 10, PAL.slabMain, PAL.outline);
  r(targetCtx, 234, 65, 5, 4, "#f59e0b");
  r(targetCtx, 235, 66, 3, 2, "#fef08a");
  r(targetCtx, 235, 69, 3, 1, PAL.outline);
  drawIndoorPotPlant(targetCtx, 161, 106, false);
  drawCozyDesk(targetCtx, night, 200, 84, "#6366f1", t, 0, true);

  // --- LT.3 RIGHT: STUDIO DESAIN ---
  // Cozy purple beanbag
  r(targetCtx, 255, 92, 14, 3, PAL.ao);
  box(targetCtx, 255, 83, 14, 10, "#9333ea", PAL.outline);
  r(targetCtx, 257, 84, 9, 3, "#c084fc");
  // Drawing tablet / angled drafting stand
  r(targetCtx, 316, 94, 12, 2, PAL.ao);
  box(targetCtx, 315, 81, 13, 10, "#cbd5e1", PAL.outline);
  r(targetCtx, 317, 83, 9, 6, "#1e293b");
  r(targetCtx, 319, 85, 4, 2, "#ec4899");
  r(targetCtx, 318, 91, 2, 4, PAL.outline);
  r(targetCtx, 324, 91, 2, 4, PAL.outline);
  drawIndoorPotPlant(targetCtx, 326, 107, true);
  drawCozyDesk(targetCtx, night, 292, 84, "#ec4899", t, 2, true);

  // --- LT.2 LEFT: LAB RISET ---
  drawBookshelf(targetCtx, 66, 138);
  // Lab test tube & microscope bench
  box(targetCtx, 66, 152, 16, 8, "#e2e8f0", PAL.outline);
  r(targetCtx, 69, 148, 2, 4, "#22c55e");
  r(targetCtx, 72, 147, 2, 5, "#38bdf8");
  r(targetCtx, 75, 149, 2, 3, "#f472b6");
  // Microscope on right desk
  r(targetCtx, 118, 143, 3, 6, "#334155");
  r(targetCtx, 116, 148, 7, 2, PAL.outline);
  r(targetCtx, 117, 142, 4, 2, "#94a3b8");
  drawCozyDesk(targetCtx, night, 96, 156, "#0891b2", t, 3, true);
  drawCozyDesk(targetCtx, night, 132, 158, "#0284c7", t, 4, false);

  // --- LT.2 CENTER: STUDIO KONTEN ---
  // Dark acoustic wall panels
  r(targetCtx, 158, 140, 82, 10, "#4a434a");
  for (let ax = 160; ax < 238; ax += 6) {
    r(targetCtx, ax, 141, 4, 8, "#5c535c");
  }
  // Tripod Video Camera (left)
  r(targetCtx, 168, 164, 1, 9, PAL.outline);
  r(targetCtx, 166, 166, 1, 7, PAL.outline);
  r(targetCtx, 170, 166, 1, 7, PAL.outline);
  box(targetCtx, 163, 158, 10, 6, "#334155", PAL.outline);
  r(targetCtx, 173, 159, 3, 4, "#1e293b");
  r(targetCtx, 165, 159, 2, 2, "#ef4444");
  // Glowing Ring Light (right)
  r(targetCtx, 226, 154, 2, 16, PAL.outline);
  box(targetCtx, 222, 144, 10, 10, "#fef08a", PAL.outline);
  box(targetCtx, 224, 146, 6, 6, night ? PAL.wallNight : PAL.wallDay, PAL.outline);
  drawIndoorPotPlant(targetCtx, 161, 178, false);
  drawCozyDesk(targetCtx, night, 200, 156, "#d97706", t, 5, true);

  // --- LT.2 RIGHT: DIVISI OPERASIONAL ---
  // Metal Filing Cabinet
  r(targetCtx, 315, 157, 14, 2, PAL.ao);
  box(targetCtx, 315, 138, 14, 19, "#94a3b8", PAL.outline);
  r(targetCtx, 317, 141, 10, 4, "#cbd5e1");
  r(targetCtx, 317, 147, 10, 4, "#cbd5e1");
  r(targetCtx, 317, 153, 10, 3, "#cbd5e1");
  r(targetCtx, 321, 142, 2, 1, PAL.outline);
  r(targetCtx, 321, 148, 2, 1, PAL.outline);
  // Printer / AC unit lower right
  box(targetCtx, 316, 164, 15, 10, "#e2e8f0", PAL.outline);
  r(targetCtx, 318, 166, 11, 3, "#64748b");
  r(targetCtx, 327, 171, 2, 2, "#22c55e");
  drawIndoorPotPlant(targetCtx, 255, 178, false);
  drawCozyDesk(targetCtx, night, 290, 156, "#059669", t, 6, true);

  // --- LT.1: PANTRY & LOUNGE ---
  // Reception Counter (left)
  r(targetCtx, 66, 228, 26, 3, PAL.ao);
  box(targetCtx, 66, 218, 26, 10, PAL.deskFront, PAL.outline);
  r(targetCtx, 67, 219, 24, 3, PAL.deskTop);
  box(targetCtx, 74, 212, 9, 6, "#38bdf8", PAL.outline);

  // Double Glass Entrance Doors
  box(targetCtx, 102, 202, 24, 20, "#bae6fd", PAL.outline);
  r(targetCtx, 113, 203, 2, 18, PAL.outline);
  r(targetCtx, 104, 204, 7, 4, "#e0f2fe");
  r(targetCtx, 116, 204, 7, 4, "#e0f2fe");
  r(targetCtx, 111, 212, 1, 3, PAL.outline);
  r(targetCtx, 116, 212, 1, 3, PAL.outline);

  // Vending Machine
  r(targetCtx, 146, 222, 13, 2, PAL.ao);
  box(targetCtx, 146, 201, 13, 21, "#475569", PAL.outline);
  r(targetCtx, 148, 203, 9, 12, "#1e293b");
  r(targetCtx, 149, 204, 2, 2, "#ef4444");
  r(targetCtx, 152, 204, 2, 2, "#22c55e");
  r(targetCtx, 155, 204, 2, 2, "#38bdf8");
  r(targetCtx, 149, 208, 2, 2, "#f59e0b");
  r(targetCtx, 152, 208, 2, 2, "#ec4899");
  r(targetCtx, 155, 208, 2, 2, "#fde047");
  r(targetCtx, 148, 217, 9, 3, "#0f172a");

  // Coffee Bar Counter (center-left)
  r(targetCtx, 162, 226, 56, 3, PAL.ao);
  box(targetCtx, 162, 216, 56, 11, PAL.deskFront, PAL.outline);
  r(targetCtx, 163, 217, 54, 3, PAL.deskTop);
  // Espresso Machine + Steam
  box(targetCtx, 182, 208, 12, 9, "#64748b", PAL.outline);
  r(targetCtx, 185, 212, 6, 3, "#1e293b");
  r(targetCtx, 187, 213, 2, 2, "#f59e0b");
  const steamY = 205 - (Math.floor(t * 4) % 4);
  r(targetCtx, 187, steamY, 2, 2, "rgba(255,255,255,0.8)");
  // Pastry display case
  box(targetCtx, 166, 210, 12, 7, "#e0f2fe", PAL.outline);
  r(targetCtx, 168, 214, 3, 2, "#d97706");
  r(targetCtx, 173, 214, 3, 2, "#f59e0b");
  // Bar stools
  [172, 188, 204].forEach((sx) => {
    r(targetCtx, sx, 229, 2, 4, PAL.outline);
    box(targetCtx, sx - 2, 226, 6, 3, "#c44b47", PAL.outline);
  });

  // Cozy Lounge Sofa & Coffee Table (center)
  r(targetCtx, 178, 246, 38, 3, PAL.ao);
  box(targetCtx, 178, 236, 38, 10, PAL.sofaMain, PAL.outline);
  box(targetCtx, 178, 234, 38, 4, PAL.sofaBack, PAL.outline);
  r(targetCtx, 180, 238, 10, 3, PAL.sofaHi);
  r(targetCtx, 204, 238, 10, 3, PAL.sofaHi);
  box(targetCtx, 224, 240, 10, 8, "#8b5cf6", PAL.outline);

  // PS5 / Large TV Lounge Corner (right)
  box(targetCtx, 268, 202, 44, 20, "#1e1b4b", PAL.outline);
  r(targetCtx, 270, 204, 40, 16, "#1e293b");
  r(targetCtx, 272, 206, 11, 2, "#22c55e");
  r(targetCtx, 297, 206, 11, 2, "#ef4444");
  const p1y = 211 + Math.round(Math.sin(t * 5) * 2);
  const p2y = 211 + Math.round(Math.cos(t * 4.5) * 2);
  r(targetCtx, 277, p1y, 4, 5, "#38bdf8");
  r(targetCtx, 299, p2y, 4, 5, "#f472b6");
  r(targetCtx, 288 + Math.round(Math.sin(t * 7) * 6), 212, 2, 2, "#fde047");
  // Media console & PS5
  box(targetCtx, 266, 223, 52, 7, PAL.slabMain, PAL.outline);
  r(targetCtx, 267, 224, 50, 2, PAL.slabTop);
  // Water dispenser
  box(targetCtx, 320, 213, 8, 14, "#e2e8f0", PAL.outline);
  box(targetCtx, 321, 207, 6, 6, "#38bdf8", PAL.outline);
  // Gaming armchairs
  r(targetCtx, 274, 247, 14, 2, PAL.ao);
  box(targetCtx, 274, 237, 14, 10, "#2563eb", PAL.outline);
  r(targetCtx, 276, 238, 10, 3, "#60a5fa");
  r(targetCtx, 299, 247, 14, 2, PAL.ao);
  box(targetCtx, 299, 237, 14, 10, "#7c3aed", PAL.outline);
  r(targetCtx, 301, 238, 10, 3, "#a78bfa");

  // Front Entrance Steps
  box(targetCtx, 166, 258, 32, 8, PAL.sidewalkDay, PAL.outline);
  r(targetCtx, 167, 262, 30, 1, PAL.sidewalkEdgeDay);

  // Outdoor Outlined Trees & Vintage Streetlights
  drawOutlinedTree(targetCtx, 12, 246, 1.15, 0.2, t, night);
  drawOutlinedTree(targetCtx, 36, 249, 0.85, 1.6, t, night);
  drawOutlinedTree(targetCtx, 392, 249, 0.85, 2.5, t, night);
  drawOutlinedTree(targetCtx, 418, 246, 1.15, 3.8, t, night);

  drawStreetLamp(targetCtx, 47, 258, night);
  drawStreetLamp(targetCtx, 382, 258, night);

  // Crisp Outlined Room Name Plaques
  Object.entries(ROOMS).forEach(([name, rm]) => {
    const label = name.toUpperCase();
    targetCtx.font = "bold 4.4px 'Press Start 2P', monospace";
    const tw = Math.ceil(targetCtx.measureText(label).width) + 9;
    const lx = Math.round(rm.x + rm.w * 0.5 - tw * 0.5);
    const ly = Math.round(rm.y + rm.h - 10);
    box(targetCtx, lx, ly, tw, 8, "rgba(54, 31, 24, 0.92)", PAL.outline);
    r(targetCtx, lx + 2, ly + 2, 2, 4, rm.color);
    targetCtx.fillStyle = "#fffdf8";
    targetCtx.fillText(label, lx + 6, ly + 6);
  });
}

// -------------------- Outlined Pixel Emotes & 16-Bit Chibi Characters --------------------
function drawPixelEmote(targetCtx, emote, ex, ey, t) {
  if (!emote) return;
  const bob = Math.round(Math.sin(t * 6) * 1);
  const bx = Math.round(ex);
  const by = Math.round(ey + bob);
  box(targetCtx, bx - 5, by - 5, 11, 10, "#fffdf5", PAL.outline);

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
  const x = Math.round(ch.px);
  const y = Math.round(ch.py);
  const ag = ch.data;
  const av = ag.avatar || {};
  const isFemale = ag.gender === "female";
  const skin = av.skin || "#e5b288";
  const hair = av.hair || "#3b2314";
  const outfit = av.outfit || ag.color || "#3b82f6";
  const pants = av.pants || "#1e293b";
  const hairStyle = av.hairStyle || (isFemale ? "ponytail" : "short_fade");
  const accessory = av.accessory || "none";
  const isTalkingPose = Boolean(ch.socialPose === "chat" && !ch.isWalking);
  const st = ch.isWalking ? "walking" : (isTalkingPose ? "chatting" : ag.state);
  const isHovered = hoveredAgentId === ag.id;

  // Selection or hover ring
  if (ch.isSelected || isHovered) {
    r(targetCtx, x - 7, y, 14, 4, ch.isSelected ? "rgba(251, 191, 36, 0.85)" : "rgba(255, 255, 255, 0.5)");
  }
  // Ground AO shadow
  r(targetCtx, x - 5, y + 1, 10, 3, PAL.ao);

  const walkFrame = Math.floor(t * 8 + ch.phase) % 4;
  const bobY = st === "walking" ? (walkFrame % 2 === 1 ? -1 : 0) : (st === "chatting" ? Math.round(Math.sin(t * 4 + ch.phase) * 0.6) : 0);
  const seatOffset = (st === "working" || st === "rest" || st === "gaming") ? 2 : 0;
  const baseY = y + bobY + seatOffset;

  // Legs with crisp dark outline
  if (st === "working" || st === "rest" || st === "gaming") {
    box(targetCtx, x - 4, baseY - 5, 4, 5, pants, PAL.outline);
    box(targetCtx, x, baseY - 5, 4, 5, pants, PAL.outline);
  } else if (st === "walking") {
    const lStep = walkFrame === 1 ? -2 : (walkFrame === 3 ? 1 : 0);
    const rStep = walkFrame === 3 ? -2 : (walkFrame === 1 ? 1 : 0);
    box(targetCtx, x - 4, baseY - 6 + lStep, 4, 6, pants, PAL.outline);
    box(targetCtx, x, baseY - 6 + rStep, 4, 6, pants, PAL.outline);
  } else {
    box(targetCtx, x - 4, baseY - 6, 4, 6, pants, PAL.outline);
    box(targetCtx, x, baseY - 6, 4, 6, pants, PAL.outline);
  }

  // Torso with selective outline + collar highlight
  if (isFemale) {
    box(targetCtx, x - 4, baseY - 13, 8, 8, outfit, PAL.outline);
    r(targetCtx, x - 4, baseY - 7, 8, 2, pants);
  } else {
    box(targetCtx, x - 5, baseY - 13, 10, 8, outfit, PAL.outline);
  }
  r(targetCtx, x - 1, baseY - 12, 2, 2, "#fffdf8");

  // Arms with outline
  const isStretching = st === "working" && ((t + ch.phase * 2.1) % 14.0) > 12.8;
  if (isStretching) {
    box(targetCtx, x - 6, baseY - 16, 3, 6, outfit, PAL.outline);
    box(targetCtx, x + 3, baseY - 16, 3, 6, outfit, PAL.outline);
  } else if (st === "working") {
    const typeAlt = Math.floor(t * 9 + ch.phase) % 2;
    box(targetCtx, x - 6, baseY - 12 - typeAlt, 3, 5, outfit, PAL.outline);
    box(targetCtx, x + 3, baseY - 12 - (1 - typeAlt), 3, 5, outfit, PAL.outline);
  } else if (st === "coffee") {
    const sip = Math.sin(t * 2 + ch.phase) > 0.5 ? -2 : 0;
    box(targetCtx, x - 6, baseY - 12, 3, 6, outfit, PAL.outline);
    box(targetCtx, x + 3, baseY - 13 + sip, 3, 5, outfit, PAL.outline);
    box(targetCtx, x + 4, baseY - 12 + sip, 3, 3, "#fffdf8", PAL.outline);
  } else if (st === "gaming") {
    const tap = Math.floor(t * 8 + ch.phase) % 2;
    box(targetCtx, x - 6, baseY - 12 - tap, 3, 5, outfit, PAL.outline);
    box(targetCtx, x + 3, baseY - 12 - (1 - tap), 3, 5, outfit, PAL.outline);
    box(targetCtx, x - 3, baseY - 10, 6, 3, "#f8fafc", PAL.outline);
    r(targetCtx, x - 1, baseY - 9, 2, 1, "#38bdf8");
  } else if (st === "chatting") {
    const gest = Math.floor(t * 5 + ch.phase) % 2;
    box(targetCtx, x - 6, baseY - 13 + gest, 3, 5, outfit, PAL.outline);
    box(targetCtx, x + 3, baseY - 14 + (1 - gest), 3, 5, outfit, PAL.outline);
  } else if (st === "walking") {
    const swing = walkFrame === 1 ? -1 : (walkFrame === 3 ? 1 : 0);
    box(targetCtx, x - 6, baseY - 12 + swing, 3, 6, outfit, PAL.outline);
    box(targetCtx, x + 3, baseY - 12 - swing, 3, 6, outfit, PAL.outline);
  } else {
    box(targetCtx, x - 6, baseY - 12, 3, 6, outfit, PAL.outline);
    box(targetCtx, x + 3, baseY - 12, 3, 6, outfit, PAL.outline);
  }

  // Head with crisp 1px dark outline
  box(targetCtx, x - 4, baseY - 20, 8, 8, skin, PAL.outline);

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
      r(targetCtx, x - 3, baseY - 15, 1, 1, "#f4a29e");
      r(targetCtx, x + 2, baseY - 15, 1, 1, "#f4a29e");
    }
  }

  // Outlined Hairstyles
  if (hairStyle === "hijab") {
    box(targetCtx, x - 5, baseY - 21, 10, 4, hair, PAL.outline);
    box(targetCtx, x - 5, baseY - 18, 2, 6, hair, PAL.outline);
    box(targetCtx, x + 3, baseY - 18, 2, 6, hair, PAL.outline);
    r(targetCtx, x - 3, baseY - 14, 6, 2, hair);
  } else if (hairStyle === "bob") {
    box(targetCtx, x - 5, baseY - 21, 10, 4, hair, PAL.outline);
    r(targetCtx, x - 5, baseY - 18, 2, 5, hair);
    r(targetCtx, x + 3, baseY - 18, 2, 5, hair);
  } else if (hairStyle === "ponytail") {
    box(targetCtx, x - 4, baseY - 21, 8, 4, hair, PAL.outline);
    box(targetCtx, x - 5, baseY - 18, 2, 5, hair, PAL.outline);
  } else if (hairStyle === "pompadour") {
    box(targetCtx, x - 4, baseY - 22, 8, 4, hair, PAL.outline);
    r(targetCtx, x - 2, baseY - 23, 4, 2, hair);
  } else {
    box(targetCtx, x - 4, baseY - 21, 8, 4, hair, PAL.outline);
  }

  // Accessories
  if (accessory === "glasses" || accessory === "round_glasses") {
    if (ch.dir !== "up") {
      r(targetCtx, x - 3, baseY - 17, 2, 2, "#361f18");
      r(targetCtx, x + 1, baseY - 17, 2, 2, "#361f18");
    }
  } else if (accessory === "headset" || accessory === "mic_headset") {
    r(targetCtx, x - 5, baseY - 21, 10, 1, "#38bdf8");
    r(targetCtx, x - 5, baseY - 18, 1, 3, "#38bdf8");
    r(targetCtx, x + 4, baseY - 18, 1, 3, "#38bdf8");
  }

  if (ch.emote && ch.emoteUntil > t) {
    drawPixelEmote(targetCtx, ch.emote, x + 10, baseY - 22, t);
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
  if (y < 118) return 3;
  if (y < 190) return 2;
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
        pillEl,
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
    x1: src ? src.px : 182,
    y1: src ? src.py - 12 : 250,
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
    const meetOffset = dst.destX > 210 ? -15 : 15;
    const meetX = Math.max(70, Math.min(330, dst.destX + meetOffset));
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
  themeLabel: PAL.label,
  syncAgents,
  spawnBeam,
  focusAgent: (id) => {
    const ch = characterMap.get(id);
    if (ch) focusCameraAt(ch.px, ch.py - 12, 3.25);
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

  clouds.forEach((c) => {
    c.x += c.speed * dt;
    if (c.x > 470) c.x = -60;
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

  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  ctx.save();
  ctx.translate(window.innerWidth * 0.5, window.innerHeight * 0.5);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.cx, -cam.cy);
  ctx.imageSmoothingEnabled = false;

  drawPixelWorld(ctx, t, isNightTheme);

  const sortedChars = [...allChars].sort((a, b) => a.py - b.py);
  sortedChars.forEach((ch) => drawPixelCharacter(ctx, ch, t));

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
    box(ctx, Math.round(lx - tw * 0.5), Math.round(ly - 5), Math.round(tw), 7, "rgba(54, 31, 24, 0.92)", PAL.outline);
    ctx.fillStyle = b.col;
    ctx.fillText(b.tag, Math.round(lx - tw * 0.5 + 3), Math.round(ly + 0.5));

    ctx.globalAlpha = alpha;
    box(ctx, bx - 3, by - 3, 6, 6, b.col, PAL.outline);
    r(ctx, bx - 1, by - 1, 2, 2, "#ffffff");
    ctx.restore();
  }

  ctx.restore();

  // Clean Hover/Select-Only Nameplates & Crisp Pixel Speech Bubbles
  const placedBubbles = [];
  for (const ch of sortedChars) {
    const ag = ch.data;
    const hasSocial = Boolean(ch.socialBubble && ch.socialUntil > t);
    const isHovered = hoveredAgentId === ag.id;
    const showPill = ch.isSelected || isHovered;
    const showBubble = hasSocial || ch.isSelected;

    ch.pillEl.style.display = showPill ? "flex" : "none";

    if (showBubble) {
      ch.bubbleEl.textContent = hasSocial ? ch.socialBubble : (ag.thoughtBubble || STATE_LABELS[ag.state] || "Aktif");
      ch.bubbleEl.style.display = "block";
    } else {
      ch.bubbleEl.style.display = "none";
    }

    if (!showPill && !showBubble) {
      ch.hudEl.style.display = "none";
      continue;
    }

    const scr = worldToScreen(ch.px, ch.py - 23);
    let sx = Math.round(scr.x);
    let sy = Math.round(scr.y);
    for (const prev of placedBubbles) {
      if (Math.abs(sx - prev.x) < 92 && Math.abs(sy - prev.y) < 26) {
        sy = prev.y - 26;
      }
    }
    placedBubbles.push({ x: sx, y: sy });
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
