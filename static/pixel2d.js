/**
 * Antigravity Corp — 2D Pixel Art Multi-Story AI Office Engine
 * Supports 3 switchable Pixel Art Styles + Live 3-Option Mockup Showcase:
 *   1. retro16 — 16-Bit Studio Klasik (SNES / Kairosoft crisp outlines & oak wood)
 *   2. cozy    — Cozy Pastel Loft (warm walnut, terracotta, string fairy lights)
 *   3. cyber   — Cyber Neon Corp (dark obsidian steel, cyan/magenta neon trims)
 */
import { STATE_LABELS, STATE_COLORS, createOfficeController } from "./shared-ui.js";

// -------------------- 3 Distinct Pixel Art Style Presets --------------------
const PIXEL_STYLES = {
  retro16: {
    id: "retro16",
    label: "16-Bit Klasik",
    skyTopDay: "#60a5fa",
    skyBotDay: "#bae6fd",
    skyTopNight: "#090f24",
    skylineDay: "#7c90a8",
    skylineNight: "#1e293b",
    skylineWinDay: "#bae6fd",
    skylineWinNight: "#fde047",
    grassDay: "#5a8f44",
    grassSpeckDay: "#4a7a36",
    grassNight: "#1f3a22",
    grassSpeckNight: "#162a18",
    sidewalkDay: "#e2e8f0",
    sidewalkEdgeDay: "#cbd5e1",
    sidewalkNight: "#475569",
    sidewalkEdgeNight: "#334155",
    road: "#334155",
    treeTrunk: "#78350f",
    treeDark: "#15803d",
    treeMid: "#16a34a",
    treeLight: "#22c55e",
    wallBackDay: "#f1ede4",
    wallBackNight: "#cbd5e1",
    wallL1Day: "#e2e8f0",
    wallL1Night: "#cbd5e1",
    woodFloor: "#c99e70",
    woodGrain: "rgba(105, 68, 30, 0.22)",
    tileA: "#e2e8f0",
    tileB: "#cbd5e1",
    columnLeft: "#e2e8f0",
    columnRight: "#cbd5e1",
    sideWallDay: "#94a3b8",
    sideWallNight: "#1e293b",
    roofTopDay: "#64748b",
    roofTopNight: "#334155",
    slabMain: "#475569",
    slabTop: "#94a3b8",
    slabBot: "#1e293b",
    signBg: "#1e1b4b",
    signTextDay: "#e0e7ff",
    signTextNight: "#38bdf8",
    winDay: "#93c5fd",
    winNight: "#0f172a",
    deskTop: "#f8fafc",
    deskShadow: "#94a3b8",
    deskOutline: "#0f172a",
    sofaMain: "#1d4ed8",
    sofaBack: "#1e40af",
    tableColor: "#15803d",
    elevCab: "#38bdf8",
    elevInner: "#bae6fd",
    neonTrim: null,
    fairyLights: false,
    extraPlants: false,
  },
  cozy: {
    id: "cozy",
    label: "Cozy Loft",
    skyTopDay: "#fda4af",
    skyBotDay: "#fde68a",
    skyTopNight: "#1e1b4b",
    skylineDay: "#9f87af",
    skylineNight: "#2e1f47",
    skylineWinDay: "#fef3c7",
    skylineWinNight: "#fbbf24",
    grassDay: "#6b9080",
    grassSpeckDay: "#52796f",
    grassNight: "#1b3b36",
    grassSpeckNight: "#122925",
    sidewalkDay: "#f5ebe0",
    sidewalkEdgeDay: "#d5bdaf",
    sidewalkNight: "#5c4d42",
    sidewalkEdgeNight: "#3f342c",
    road: "#4a4e69",
    treeTrunk: "#6c462f",
    treeDark: "#386641",
    treeMid: "#6a994e",
    treeLight: "#a7c957",
    wallBackDay: "#faedcd",
    wallBackNight: "#d4a373",
    wallL1Day: "#edede9",
    wallL1Night: "#d6ccc2",
    woodFloor: "#a47148",
    woodGrain: "rgba(63, 38, 18, 0.24)",
    tileA: "#f5ebe0",
    tileB: "#e3d5ca",
    columnLeft: "#e3d5ca",
    columnRight: "#d5bdaf",
    sideWallDay: "#b08968",
    sideWallNight: "#432818",
    roofTopDay: "#9c6644",
    roofTopNight: "#582f0e",
    slabMain: "#7f5539",
    slabTop: "#b08968",
    slabBot: "#432818",
    signBg: "#3f2e21",
    signTextDay: "#fef3c7",
    signTextNight: "#fde68a",
    winDay: "#fde68a",
    winNight: "#1e1b4b",
    deskTop: "#fefae0",
    deskShadow: "#d4a373",
    deskOutline: "#6c462f",
    sofaMain: "#e07a5f",
    sofaBack: "#c85a3f",
    tableColor: "#588157",
    elevCab: "#f4a261",
    elevInner: "#fef3c7",
    neonTrim: null,
    fairyLights: true,
    extraPlants: true,
  },
  cyber: {
    id: "cyber",
    label: "Cyber Neon",
    skyTopDay: "#1e293b",
    skyBotDay: "#312e81",
    skyTopNight: "#050714",
    skylineDay: "#1e293b",
    skylineNight: "#0b1120",
    skylineWinDay: "#38bdf8",
    skylineWinNight: "#22d3ee",
    grassDay: "#1e293b",
    grassSpeckDay: "#0f172a",
    grassNight: "#090d1a",
    grassSpeckNight: "#1e1b4b",
    sidewalkDay: "#334155",
    sidewalkEdgeDay: "#1e293b",
    sidewalkNight: "#1e293b",
    sidewalkEdgeNight: "#0f172a",
    road: "#090d16",
    treeTrunk: "#334155",
    treeDark: "#065f46",
    treeMid: "#0d9488",
    treeLight: "#2dd4bf",
    wallBackDay: "#1e293b",
    wallBackNight: "#0f172a",
    wallL1Day: "#1e293b",
    wallL1Night: "#0f172a",
    woodFloor: "#162032",
    woodGrain: "rgba(34, 211, 238, 0.14)",
    tileA: "#1e293b",
    tileB: "#0f172a",
    columnLeft: "#334155",
    columnRight: "#1e293b",
    sideWallDay: "#1e293b",
    sideWallNight: "#0b1021",
    roofTopDay: "#0f172a",
    roofTopNight: "#090d1a",
    slabMain: "#0f172a",
    slabTop: "#334155",
    slabBot: "#020617",
    signBg: "#090d1e",
    signTextDay: "#22d3ee",
    signTextNight: "#f472b6",
    winDay: "#0ea5e9",
    winNight: "#082f49",
    deskTop: "#334155",
    deskShadow: "#0f172a",
    deskOutline: "#22d3ee",
    sofaMain: "#7c3aed",
    sofaBack: "#5b21b6",
    tableColor: "#0f766e",
    elevCab: "#ec4899",
    elevInner: "#a5f3fc",
    neonTrim: "#22d3ee",
    fairyLights: false,
    extraPlants: false,
  },
};

const params = new URLSearchParams(window.location.search);
let activeStyleId = PIXEL_STYLES[params.get("style")] ? params.get("style") : "retro16";

// -------------------- Single 3-Story Building Layout --------------------
const BLDG = {
  left: 56,
  right: 364,
  depthW: 12,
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
  "Divisi Engineering": { x: 62,  y: 52,  w: 90,  h: 60, floor: 3, color: "#2563eb" },
  "Ruang CEO":          { x: 154, y: 52,  w: 92,  h: 60, floor: 3, color: "#6366f1" },
  "Studio Desain":      { x: 248, y: 52,  w: 88,  h: 60, floor: 3, color: "#ec4899" },
  "Lab Riset":          { x: 62,  y: 124, w: 90,  h: 60, floor: 2, color: "#0891b2" },
  "Studio Konten":      { x: 154, y: 124, w: 92,  h: 60, floor: 2, color: "#d97706" },
  "Divisi Operasional": { x: 248, y: 124, w: 88,  h: 60, floor: 2, color: "#059669" },
  "Pantry & Lounge":    { x: 62,  y: 196, w: 274, h: 60, floor: 1, color: "#64748b" },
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
    { x: 86,  y: 238, dir: "up",   floor: 1 },
    { x: 108, y: 240, dir: "up",   floor: 1 },
    { x: 126, y: 244, dir: "left", floor: 1 },
  ],
  rest: [
    { x: 188, y: 230, dir: "down",  floor: 1 },
    { x: 208, y: 230, dir: "down",  floor: 1 },
    { x: 164, y: 240, dir: "right", floor: 1 },
    { x: 232, y: 240, dir: "left",  floor: 1 },
    { x: 198, y: 249, dir: "up",    floor: 1 },
  ],
  gaming: [
    { x: 282, y: 245, dir: "up", floor: 1 },
    { x: 306, y: 245, dir: "up", floor: 1 },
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

function drawerOffsetForZoom(z) {
  const drawerOpen = window.innerWidth > 820 && !document.getElementById("side-drawer")?.classList.contains("collapsed");
  return drawerOpen ? (325 / 2) / z : 0;
}

function getDefaultCamera() {
  const drawerOpen = window.innerWidth > 820 && !document.getElementById("side-drawer")?.classList.contains("collapsed");
  const usableW = drawerOpen ? window.innerWidth - 330 : window.innerWidth;
  const usableH = window.innerHeight - 136;
  const zoom = Math.max(1.25, Math.min(usableW / 415, usableH / 320));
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
    if (p === "iso" || p === "top") fitDefaultCamera(true);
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

// Style Switcher & 3-Option Mockup Modal
function setStyle(styleId) {
  if (!PIXEL_STYLES[styleId]) return;
  activeStyleId = styleId;
  styleBadgeEl.textContent = PIXEL_STYLES[styleId].label;
  document.querySelectorAll("[data-style]").forEach((el) => {
    el.classList.toggle("active", el.dataset.style === styleId);
  });
  document.querySelectorAll("[data-pick-style]").forEach((btn) => {
    btn.textContent = btn.dataset.pickStyle === styleId ? "Sedang Dipakai" : "Pakai Style Ini";
  });
  const nextUrl = new URL(window.location.href);
  nextUrl.searchParams.set("style", styleId);
  window.history.replaceState({}, "", nextUrl);
}

document.querySelectorAll(".style-switch-btn").forEach((btn) => {
  btn.addEventListener("click", () => setStyle(btn.dataset.style));
});

document.querySelectorAll("[data-pick-style]").forEach((btn) => {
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

let isNightTheme = false;
document.getElementById("theme-btn").addEventListener("click", (e) => {
  isNightTheme = !isNightTheme;
  appEl.classList.toggle("night", isNightTheme);
  e.target.textContent = isNightTheme ? "Malam" : "Siang";
});

// -------------------- Parameterized Pixel Drawing Engine --------------------
function r(targetCtx, x, y, w, h, col) {
  targetCtx.fillStyle = col;
  targetCtx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function pPoly(targetCtx, pts, col) {
  targetCtx.fillStyle = col;
  targetCtx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? targetCtx.moveTo(x, y) : targetCtx.lineTo(x, y)));
  targetCtx.closePath();
  targetCtx.fill();
}

const cars = [
  { x: -40, y: 274, speed: 32, col: "#ef4444", dir: 1 },
  { x: 460, y: 284, speed: 26, col: "#38bdf8", dir: -1 },
];
const clouds = [
  { x: 20, y: -6, w: 34, speed: 4 },
  { x: 160, y: 2, w: 42, speed: 3 },
  { x: 350, y: -4, w: 28, speed: 5 },
];

const elevatorCab = { y: BLDG.floors[2].hallY };
const elevDoorOpen = { 1: 0, 2: 0, 3: 0 };

function drawPixelTree(targetCtx, st, tx, ty, phase, t) {
  const sway = Math.round(Math.sin(t * 2 + phase) * 0.8);
  r(targetCtx, tx - 6, ty + 6, 14, 4, "rgba(0,0,0,0.22)");
  r(targetCtx, tx - 2, ty - 2, 4, 10, st.treeTrunk);
  r(targetCtx, tx - 8 + sway, ty - 14, 16, 12, st.treeDark);
  r(targetCtx, tx - 6 + sway, ty - 17, 12, 5, st.treeMid);
  r(targetCtx, tx - 5 + sway, ty - 13, 6, 5, st.treeLight);
}

function drawIndoorPotPlant(targetCtx, st, px, py) {
  r(targetCtx, px - 3, py - 4, 6, 4, st.id === "cozy" ? "#e07a5f" : "#cbd5e1");
  r(targetCtx, px - 4, py - 9, 8, 5, st.treeDark);
  r(targetCtx, px - 3, py - 11, 6, 3, st.treeLight);
}

function drawPixelDesk(targetCtx, st, night, dx, dy, accentCol, t, phase = 0) {
  if (night || st.id === "cyber") {
    const glow = st.id === "cyber" ? "rgba(34, 211, 238, 0.14)" : "rgba(253, 224, 71, 0.14)";
    r(targetCtx, dx - 18, dy - 16, 36, 22, glow);
  }
  r(targetCtx, dx - 6, dy + 2, 12, 7, "#1e293b");
  r(targetCtx, dx - 5, dy + 6, 10, 3, accentCol);
  r(targetCtx, dx - 16, dy - 8, 32, 10, st.deskShadow);
  r(targetCtx, dx - 15, dy - 9, 30, 9, st.deskTop);
  if (st.id === "retro16") {
    // Crisp 1px 16-bit dark outline on top edge
    r(targetCtx, dx - 15, dy - 9, 30, 1, st.deskOutline);
  }
  r(targetCtx, dx - 12, dy - 14, 10, 6, "#0f172a");
  r(targetCtx, dx - 11, dy - 13, 8, 4, st.id === "cyber" ? "#22d3ee" : accentCol);
  r(targetCtx, dx + 2,  dy - 14, 10, 6, "#0f172a");
  r(targetCtx, dx + 3,  dy - 13, 8, 4, st.id === "cyber" ? "#f472b6" : "#38bdf8");
  if (Math.floor(t * 3 + phase) % 2 === 0) {
    r(targetCtx, dx - 9, dy - 11, 4, 1, "#ffffff");
    r(targetCtx, dx + 5, dy - 11, 3, 1, "#ffffff");
  }
  r(targetCtx, dx - 15, dy - 12, 3, 4, "#334155");
  r(targetCtx, dx - 16, dy - 14, 4, 2, (night || st.id === "cyber") ? "#fef08a" : "#e2e8f0");
  r(targetCtx, dx - 5, dy - 4, 10, 2, "#334155");
  r(targetCtx, dx + 9, dy - 5, 3, 3, accentCol);
}

function drawBookshelf(targetCtx, bx, by) {
  r(targetCtx, bx, by, 16, 10, "#78350f");
  r(targetCtx, bx + 1, by + 1, 14, 8, "#451a03");
  const cols = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#a855f7"];
  for (let i = 0; i < 4; i++) {
    r(targetCtx, bx + 2 + i * 3, by + 2, 2, 6, cols[i]);
  }
}

function drawPixelWorld(targetCtx, styleId, t, night) {
  const st = PIXEL_STYLES[styleId] || PIXEL_STYLES.retro16;
  const darkSky = night || st.id === "cyber";

  // 1. Sky & City Horizon (full bleed top/sides)
  if (darkSky) {
    r(targetCtx, -420, -320, 1340, 560, st.skyTopNight);
    [[14, 10], [88, 18], [150, -2], [260, 6], [390, 14], [430, 38], [-12, 42]].forEach(([sx, sy], i) => {
      if (Math.floor(t * 2 + i) % 3 !== 0) r(targetCtx, sx, sy, 2, 2, st.id === "cyber" ? "#22d3ee" : "#fef08a");
    });
  } else {
    r(targetCtx, -420, -320, 1340, 380, st.skyTopDay);
    r(targetCtx, -420, 60,   1340, 180, st.skyBotDay);
    clouds.forEach((c) => {
      r(targetCtx, c.x, c.y, c.w, 6, st.id === "cozy" ? "#fff1f2" : "#ffffff");
      r(targetCtx, c.x + 5, c.y - 4, c.w - 10, 4, "#f8fafc");
    });
  }

  const skyBuildings = [
    [-20, 118, 28, 118], [10, 92, 26, 144], [38, 140, 20, 96],
    [378, 104, 30, 132], [412, 82, 32, 154], [448, 128, 28, 108],
  ];
  skyBuildings.forEach(([bx, by, bw, bh], idx) => {
    r(targetCtx, bx, by, bw, bh, darkSky ? st.skylineNight : st.skylineDay);
    const winCol = darkSky ? st.skylineWinNight : st.skylineWinDay;
    for (let wy = by + 6; wy < by + bh - 8; wy += 7) {
      for (let wx = bx + 4; wx < bx + bw - 4; wx += 6) {
        if ((wx + wy + idx) % 3 !== 0) {
          r(targetCtx, wx, wy, 3, 3, (st.id === "cyber" && (wx + idx) % 2 === 0) ? "#f472b6" : winCol);
        }
      }
    }
  });

  // 2. Ground Level Campus Grass, Sidewalk & Street (full bleed bottom/sides)
  r(targetCtx, -420, 232, 1340, 420, night ? st.grassNight : st.grassDay);
  for (let gx = -20; gx < 470; gx += 22) {
    for (let gy = 236; gy < 268; gy += 14) {
      if ((gx + gy) % 4 === 0) r(targetCtx, gx, gy, 3, 2, night ? st.grassSpeckNight : st.grassSpeckDay);
    }
  }
  r(targetCtx, 44, 254, 344, 16, night ? st.sidewalkEdgeNight : st.sidewalkEdgeDay);
  r(targetCtx, 48, 256, 336, 12, night ? st.sidewalkNight : st.sidewalkDay);

  r(targetCtx, -420, 270, 1340, 26, st.road);
  for (let lx = -80; lx < 520; lx += 20) {
    r(targetCtx, lx, 282, 10, 2, st.id === "cyber" ? "#22d3ee" : "#f8fafc");
  }
  cars.forEach((c) => {
    r(targetCtx, c.x, c.y, 14, 7, c.col);
    r(targetCtx, c.x + 3, c.y - 3, 8, 3, "#e2e8f0");
    r(targetCtx, c.x + 2, c.y + 6, 3, 2, "#0f172a");
    r(targetCtx, c.x + 9, c.y + 6, 3, 2, "#0f172a");
    if (darkSky) {
      r(targetCtx, c.dir > 0 ? c.x + 14 : c.x - 4, c.y + 2, 4, 2, "#fef08a");
    }
  });

  // 3. SINGLE-BUILDING 2.5D SHELL
  const { left, right, depthW } = BLDG;
  const bTop = 38;
  const bBottom = 258;
  const bW = right - left;

  pPoly(targetCtx, [
    [right, bTop],
    [right + depthW, bTop - 8],
    [right + depthW, bBottom - 6],
    [right, bBottom],
  ], darkSky ? st.sideWallNight : st.sideWallDay);

  pPoly(targetCtx, [
    [left, bTop],
    [left + depthW, bTop - 8],
    [right + depthW, bTop - 8],
    [right, bTop],
  ], darkSky ? st.roofTopNight : st.roofTopDay);

  [58, 130, 202].forEach((wy) => {
    for (let s = 0; s < 2; s++) {
      r(targetCtx, right + 3 + s * 4, wy, 3, 22, darkSky ? st.skylineWinNight : st.winDay);
    }
  });

  r(targetCtx, left, bTop, bW, bBottom - bTop, st.slabBot);

  // Rooftop Parapet, Cornice & Sign
  r(targetCtx, left - 2, bTop - 2, bW + 4, 6, st.slabMain);
  r(targetCtx, left, bTop + 4, bW, 8, st.slabBot);
  r(targetCtx, 76, bTop - 13, 22, 8, "#64748b");
  r(targetCtx, 78, bTop - 11, 18, 4, "#475569");
  r(targetCtx, 312, bTop - 19, 2, 14, "#94a3b8");
  r(targetCtx, 311, bTop - 21, 4, 3, Math.floor(t * 2) % 2 === 0 ? "#ef4444" : "#f87171");
  r(targetCtx, 148, bTop - 22, 124, 15, st.neonTrim || "#0f172a");
  r(targetCtx, 150, bTop - 20, 120, 11, st.signBg);
  targetCtx.font = "bold 7px monospace";
  targetCtx.fillStyle = darkSky ? st.signTextNight : st.signTextDay;
  targetCtx.fillText("ANTIGRAVITY CORP HQ", 160, bTop - 12);

  // 4. INTERIOR FLOORS
  [3, 2].forEach((flNum) => {
    const fl = BLDG.floors[flNum];
    const topY = fl.ceilingY;
    const h = fl.floorY - fl.ceilingY;
    r(targetCtx, left + 4, topY, bW - 8, 22, night ? st.wallBackNight : st.wallBackDay);
    r(targetCtx, left + 12, topY + 1, bW - 48, 2, st.neonTrim || (night ? "#fde047" : "#fef9c3"));
    [72, 166, 260].forEach((wx) => {
      r(targetCtx, wx, topY + 4, 68, 14, darkSky ? st.winNight : st.winDay);
      r(targetCtx, wx + 1, topY + 5, 66, 2, st.id === "cyber" ? "#22d3ee" : (darkSky ? "#1e3a5f" : "#e0f2fe"));
      r(targetCtx, wx + 22, topY + 4, 1, 14, "#475569");
      r(targetCtx, wx + 45, topY + 4, 1, 14, "#475569");
    });
    r(targetCtx, left + 4, topY + 22, bW - 8, h - 22, st.woodFloor);
    for (let y = topY + 26; y < fl.floorY; y += 6) {
      r(targetCtx, left + 4, y, bW - 8, 1, st.woodGrain);
    }
    if (st.fairyLights) {
      for (let fx = left + 14; fx < right - 32; fx += 12) {
        const bulbCol = (fx % 24 === 0) ? "#fde047" : "#fda4af";
        r(targetCtx, fx, topY + 3 + ((fx / 12) % 2), 2, 2, bulbCol);
      }
    }
    if (night) {
      r(targetCtx, left + 6, topY + 3, bW - 14, h - 6, "rgba(254, 240, 138, 0.08)");
    }
  });

  // Lantai 1
  const fl1 = BLDG.floors[1];
  r(targetCtx, left + 4, fl1.ceilingY, bW - 8, 22, night ? st.wallL1Night : st.wallL1Day);
  r(targetCtx, left + 12, fl1.ceilingY + 1, bW - 48, 2, st.neonTrim || (night ? "#fde047" : "#fef9c3"));
  r(targetCtx, 160, fl1.ceilingY + 4, 44, 18, darkSky ? st.winNight : st.winDay);
  r(targetCtx, 181, fl1.ceilingY + 4, 2, 18, "#334155");
  r(targetCtx, left + 4, fl1.ceilingY + 22, bW - 8, fl1.floorY - (fl1.ceilingY + 22), st.tileA);
  for (let ty = fl1.ceilingY + 22; ty < fl1.floorY; ty += 6) {
    for (let tx = left + 4; tx < right - 6; tx += 8) {
      if (((tx + ty) / 6) % 2 === 0) r(targetCtx, tx, ty, 8, 6, st.tileB);
    }
  }
  if (st.fairyLights) {
    for (let fx = left + 14; fx < right - 32; fx += 12) {
      r(targetCtx, fx, fl1.ceilingY + 3 + ((fx / 12) % 2), 2, 2, "#fde047");
    }
  }

  Object.entries(ROOMS).forEach(([name, rm]) => {
    if (name === "Pantry & Lounge") return;
    targetCtx.save();
    targetCtx.globalAlpha = st.id === "cyber" ? 0.18 : 0.22;
    r(targetCtx, rm.x + 8, rm.y + 24, rm.w - 16, rm.h - 28, rm.color);
    targetCtx.restore();
  });

  [152, 246].forEach((px) => {
    const partCol = st.id === "cyber" ? "#22d3ee" : "#475569";
    r(targetCtx, px, BLDG.floors[3].ceilingY + 2, 2, 44, partCol);
    r(targetCtx, px, BLDG.floors[2].ceilingY + 2, 2, 44, partCol);
  });

  // 5. VERTICAL ELEVATOR SHAFT + ANIMATED SLIDING DOORS
  r(targetCtx, BLDG.elevLeft, 48, BLDG.elevW, 210, "#1e293b");
  r(targetCtx, BLDG.elevLeft + 2, 50, BLDG.elevW - 4, 206, "#0f172a");
  r(targetCtx, BLDG.elevLeft + 4, 50, 1, 206, "#475569");
  r(targetCtx, BLDG.elevLeft + BLDG.elevW - 5, 50, 1, 206, "#475569");

  const cabTop = Math.round(elevatorCab.y - 20);
  r(targetCtx, BLDG.elevLeft + 3, cabTop, BLDG.elevW - 6, 18, st.elevCab);
  r(targetCtx, BLDG.elevLeft + 4, cabTop + 2, BLDG.elevW - 8, 14, st.elevInner);
  r(targetCtx, BLDG.elevLeft + 9, cabTop - 2, 4, 2, "#f59e0b");

  [3, 2, 1].forEach((f) => {
    const fy = BLDG.floors[f].floorY - 22;
    const doorOpen = elevDoorOpen[f] || 0;
    const innerW = BLDG.elevW - 6;
    const halfW = innerW * 0.5;
    const panelW = Math.max(1, Math.round(halfW * (1 - doorOpen * 0.85)));
    r(targetCtx, BLDG.elevLeft + 2, fy, BLDG.elevW - 4, 20, "#334155");
    r(targetCtx, BLDG.elevLeft + 3, fy + 2, panelW, 17, "#64748b");
    r(targetCtx, BLDG.elevLeft + BLDG.elevW - 3 - panelW, fy + 2, panelW, 17, "#64748b");
    const cabAtThisFloor = Math.abs(elevatorCab.y - BLDG.floors[f].hallY) < 10;
    r(targetCtx, BLDG.elevLeft + 9, fy, 3, 2, cabAtThisFloor ? "#22c55e" : "#475569");
  });

  // Floor Slabs
  [BLDG.floors[3].floorY, BLDG.floors[2].floorY, BLDG.floors[1].floorY].forEach((sy, idx) => {
    r(targetCtx, left, sy, bW, 10, st.slabMain);
    r(targetCtx, left, sy + 1, bW, 2, st.neonTrim ? (idx % 2 === 0 ? "#22d3ee" : "#a855f7") : st.slabTop);
    r(targetCtx, left, sy + 7, bW, 3, st.slabBot);
  });

  r(targetCtx, left, bTop, 6, bBottom - bTop, st.columnLeft);
  r(targetCtx, right - 5, bTop, 5, bBottom - bTop, st.columnRight);
  [3, 2, 1].forEach((f) => {
    const fl = BLDG.floors[f];
    r(targetCtx, left - 21, fl.ceilingY + 24, 19, 10, "#0f172a");
    targetCtx.font = "bold 5px monospace";
    targetCtx.fillStyle = st.neonTrim || "#f8fafc";
    targetCtx.fillText(fl.label, left - 18, fl.ceilingY + 31);
  });

  // 6. FURNITURE & PROPS
  r(targetCtx, 178, 56, 44, 13, "#334155");
  r(targetCtx, 180, 57, 40, 11, "#f8fafc");
  r(targetCtx, 195, 58, 10, 3, "#6366f1");
  r(targetCtx, 184, 63, 7, 2, "#2563eb");
  r(targetCtx, 196, 63, 7, 2, "#ec4899");
  r(targetCtx, 208, 63, 7, 2, "#0891b2");

  r(targetCtx, 136, 62, 11, 16, "#1e293b");
  if (Math.floor(t * 4) % 2 === 0) r(targetCtx, 139, 66, 2, 2, "#22c55e");
  if (Math.floor(t * 3) % 2 === 1) r(targetCtx, 142, 70, 2, 2, "#38bdf8");
  drawBookshelf(targetCtx, 68, 66);
  drawPixelDesk(targetCtx, st, darkSky, 104, 84, "#2563eb", t, 1);
  drawPixelDesk(targetCtx, st, darkSky, 200, 84, "#6366f1", t, 0);
  drawPixelDesk(targetCtx, st, darkSky, 292, 84, "#ec4899", t, 2);

  drawBookshelf(targetCtx, 68, 138);
  drawBookshelf(targetCtx, 316, 138);
  drawPixelDesk(targetCtx, st, darkSky, 92,  156, "#0891b2", t, 3);
  drawPixelDesk(targetCtx, st, darkSky, 132, 158, "#0284c7", t, 4);
  drawPixelDesk(targetCtx, st, darkSky, 200, 156, "#d97706", t, 5);
  drawPixelDesk(targetCtx, st, darkSky, 292, 156, "#059669", t, 6);
  r(targetCtx, 224, 148, 2, 10, "#1e293b");
  r(targetCtx, 221, 142, 8, 8, "#fef08a");
  r(targetCtx, 223, 144, 4, 4, "#d97706");
  r(targetCtx, 318, 164, 14, 10, "#f1f5f9");
  r(targetCtx, 320, 166, 10, 4, "#475569");
  r(targetCtx, 328, 171, 2, 2, "#22c55e");

  if (st.extraPlants) {
    drawIndoorPotPlant(targetCtx, st, 160, 110);
    drawIndoorPotPlant(targetCtx, st, 256, 110);
    drawIndoorPotPlant(targetCtx, st, 160, 182);
    drawIndoorPotPlant(targetCtx, st, 256, 182);
  }

  r(targetCtx, 68, 214, 52, 13, st.deskTop);
  r(targetCtx, 68, 214, 52, 4, "#334155");
  r(targetCtx, 70, 217, 7, 8, "#e2e8f0");
  r(targetCtx, 71, 212, 5, 5, "#38bdf8");
  r(targetCtx, 86, 215, 10, 10, "#1e293b");
  r(targetCtx, 89, 220, 4, 2, "#f59e0b");
  const steamY = 211 - (Math.floor(t * 4) % 4);
  r(targetCtx, 90, steamY, 2, 2, "rgba(255,255,255,0.7)");

  r(targetCtx, 176, 218, 42, 12, st.sofaMain);
  r(targetCtx, 176, 216, 42, 4, st.sofaBack);
  r(targetCtx, 180, 219, 6, 5, "#fbbf24");
  r(targetCtx, 208, 219, 6, 5, "#f472b6");
  r(targetCtx, 186, 236, 22, 9, "#78350f");
  r(targetCtx, 158, 238, 10, 8, "#0ea5e9");
  r(targetCtx, 226, 238, 10, 8, "#8b5cf6");

  // PS5 Gaming Corner: Wall TV + Animated Game + PS5 Tower + Gaming Beanbags
  r(targetCtx, 272, 203, 42, 19, "#0f172a");
  r(targetCtx, 274, 205, 38, 15, "#1e1b4b");
  // Animated pixel game scene on TV screen
  r(targetCtx, 276, 207, 10, 2, "#22c55e");
  r(targetCtx, 300, 207, 10, 2, "#ef4444");
  const p1y = 212 + Math.round(Math.sin(t * 5) * 2);
  const p2y = 212 + Math.round(Math.cos(t * 4.5) * 2);
  r(targetCtx, 281, p1y, 4, 5, "#38bdf8");
  r(targetCtx, 301, p2y, 4, 5, "#f472b6");
  r(targetCtx, 290 + Math.round(Math.sin(t * 7) * 6), 213, 2, 2, "#fde047");
  // Media console + PS5 vertical console with blue LED strip
  r(targetCtx, 270, 223, 54, 7, "#334155");
  r(targetCtx, 270, 223, 54, 2, "#475569");
  r(targetCtx, 315, 210, 7, 13, "#f8fafc");
  r(targetCtx, 317, 211, 3, 12, "#0f172a");
  r(targetCtx, 318, 212, 1, 9, "#38bdf8");
  // Two gaming beanbags facing TV
  r(targetCtx, 275, 237, 14, 10, "#1e40af");
  r(targetCtx, 277, 235, 10, 3, "#3b82f6");
  r(targetCtx, 299, 237, 14, 10, "#6d28d9");
  r(targetCtx, 301, 235, 10, 3, "#8b5cf6");

  r(targetCtx, 168, 258, 28, 8, "#94a3b8");
  r(targetCtx, 170, 260, 24, 4, "#e2e8f0");

  [[24, 248, 0], [38, 250, 1.4], [392, 248, 2.5], [412, 250, 3.8]].forEach(([tx, ty, ph]) => {
    drawPixelTree(targetCtx, st, tx, ty, ph, t);
  });

  Object.entries(ROOMS).forEach(([name, rm]) => {
    const label = name.toUpperCase();
    targetCtx.font = "bold 4.8px monospace";
    const tw = targetCtx.measureText(label).width + 6;
    const lx = rm.x + rm.w * 0.5 - tw * 0.5;
    const ly = rm.y + rm.h - 9;
    targetCtx.fillStyle = "rgba(15, 23, 42, 0.8)";
    targetCtx.fillRect(Math.round(lx), Math.round(ly), Math.round(tw), 7);
    targetCtx.fillStyle = rm.color;
    targetCtx.fillRect(Math.round(lx) + 1, Math.round(ly) + 1, 2, 5);
    targetCtx.fillStyle = "#f8fafc";
    targetCtx.fillText(label, Math.round(lx) + 4, Math.round(ly) + 5.5);
  });
}

function drawPixelEmote(targetCtx, emote, ex, ey, t) {
  if (!emote) return;
  const bob = Math.round(Math.sin(t * 6) * 1);
  const bx = Math.round(ex);
  const by = Math.round(ey + bob);
  // Crisp speech badge background
  r(targetCtx, bx - 4, by - 4, 9, 8, "#ffffff");
  r(targetCtx, bx - 3, by - 5, 7, 1, "#0f172a");
  r(targetCtx, bx - 3, by + 4, 7, 1, "#0f172a");
  r(targetCtx, bx - 5, by - 3, 1, 6, "#0f172a");
  r(targetCtx, bx + 5, by - 3, 1, 6, "#0f172a");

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
  const hair = av.hair || "#1e293b";
  const outfit = av.outfit || ag.color || "#3b82f6";
  const pants = av.pants || "#1e293b";
  const hairStyle = av.hairStyle || (isFemale ? "ponytail" : "short_fade");
  const accessory = av.accessory || "none";
  const isTalkingPose = Boolean(ch.socialPose === "chat" && !ch.isWalking);
  const st = ch.isWalking ? "walking" : (isTalkingPose ? "chatting" : ag.state);

  if (ch.isSelected) {
    r(targetCtx, x - 7, y, 14, 5, "rgba(129, 140, 248, 0.72)");
  }
  r(targetCtx, x - 5, y + 1, 10, 3, "rgba(0,0,0,0.28)");

  const walkFrame = Math.floor(t * 8 + ch.phase) % 4;
  const bobY = st === "walking" ? (walkFrame % 2 === 1 ? -1 : 0) : (st === "chatting" ? Math.round(Math.sin(t * 4 + ch.phase) * 0.6) : 0);
  const seatOffset = (st === "working" || st === "rest" || st === "gaming") ? 2 : 0;
  const baseY = y + bobY + seatOffset;

  if (st === "working" || st === "rest" || st === "gaming") {
    r(targetCtx, x - 3, baseY - 4, 2, 4, pants);
    r(targetCtx, x + 1, baseY - 4, 2, 4, pants);
  } else if (st === "walking") {
    const lStep = walkFrame === 1 ? -2 : (walkFrame === 3 ? 1 : 0);
    const rStep = walkFrame === 3 ? -2 : (walkFrame === 1 ? 1 : 0);
    r(targetCtx, x - 3, baseY - 5 + lStep, 2, 5, pants);
    r(targetCtx, x + 1, baseY - 5 + rStep, 2, 5, pants);
    r(targetCtx, x - 3, baseY - 1 + lStep, 2, 1, "#0f172a");
    r(targetCtx, x + 1, baseY - 1 + rStep, 2, 1, "#0f172a");
  } else {
    r(targetCtx, x - 3, baseY - 5, 2, 5, pants);
    r(targetCtx, x + 1, baseY - 5, 2, 5, pants);
  }

  if (isFemale) {
    r(targetCtx, x - 3, baseY - 12, 6, 7, outfit);
    r(targetCtx, x - 4, baseY - 7, 8, 2, pants);
  } else {
    r(targetCtx, x - 4, baseY - 12, 8, 7, outfit);
  }
  r(targetCtx, x - 1, baseY - 12, 2, 1, "#ffffff");

  const isStretching = st === "working" && ((t + ch.phase * 2.1) % 14.0) > 12.8;
  if (isStretching) {
    // Periodic human desk stretch
    r(targetCtx, x - 5, baseY - 16, 2, 5, outfit);
    r(targetCtx, x + 3, baseY - 16, 2, 5, outfit);
  } else if (st === "working") {
    const typeAlt = Math.floor(t * 9 + ch.phase) % 2;
    r(targetCtx, x - 5, baseY - 11 - typeAlt, 2, 4, outfit);
    r(targetCtx, x + 3, baseY - 11 - (1 - typeAlt), 2, 4, outfit);
  } else if (st === "coffee") {
    const sip = Math.sin(t * 2 + ch.phase) > 0.5 ? -2 : 0;
    r(targetCtx, x - 5, baseY - 11, 2, 5, outfit);
    r(targetCtx, x + 3, baseY - 12 + sip, 2, 4, outfit);
    r(targetCtx, x + 4, baseY - 11 + sip, 2, 2, "#ffffff");
  } else if (st === "gaming") {
    const tap = Math.floor(t * 8 + ch.phase) % 2;
    r(targetCtx, x - 5, baseY - 11 - tap, 2, 4, outfit);
    r(targetCtx, x + 3, baseY - 11 - (1 - tap), 2, 4, outfit);
    r(targetCtx, x - 3, baseY - 10, 6, 3, "#f8fafc");
    r(targetCtx, x - 1, baseY - 9, 2, 1, "#0f172a");
    r(targetCtx, x - 1, baseY - 10, 2, 1, "#38bdf8");
  } else if (st === "chatting") {
    const gest = Math.floor(t * 5 + ch.phase) % 2;
    r(targetCtx, x - 5, baseY - 12 + gest, 2, 4, outfit);
    r(targetCtx, x + 3, baseY - 13 + (1 - gest), 2, 4, outfit);
  } else if (st === "walking") {
    const swing = walkFrame === 1 ? -1 : (walkFrame === 3 ? 1 : 0);
    r(targetCtx, x - 5, baseY - 11 + swing, 2, 5, outfit);
    r(targetCtx, x + 3, baseY - 11 - swing, 2, 5, outfit);
  } else {
    r(targetCtx, x - 5, baseY - 11, 2, 5, outfit);
    r(targetCtx, x + 3, baseY - 11, 2, 5, outfit);
  }

  r(targetCtx, x - 3, baseY - 19, 6, 7, skin);
  if (ch.dir !== "up") {
    const isBlinking = ((t + ch.phase * 1.3) % 3.8) > 3.66;
    const glance = st === "working" ? (Math.sin(t * 1.1 + ch.phase) > 0.35 ? 1 : (Math.sin(t * 1.1 + ch.phase) < -0.35 ? -1 : 0)) : 0;
    const ex = ch.dir === "left" ? -1 : (ch.dir === "right" ? 1 : glance);
    if (isBlinking) {
      r(targetCtx, x - 2 + ex, baseY - 15, 1, 1, "#0f172a");
      r(targetCtx, x + 1 + ex, baseY - 15, 1, 1, "#0f172a");
    } else {
      r(targetCtx, x - 2 + ex, baseY - 16, 1, 2, "#0f172a");
      r(targetCtx, x + 1 + ex, baseY - 16, 1, 2, "#0f172a");
    }
  }

  if (hairStyle === "hijab") {
    r(targetCtx, x - 4, baseY - 20, 8, 3, hair);
    r(targetCtx, x - 4, baseY - 18, 1, 6, hair);
    r(targetCtx, x + 3, baseY - 18, 1, 6, hair);
    r(targetCtx, x - 3, baseY - 13, 6, 2, hair);
  } else if (hairStyle === "bob") {
    r(targetCtx, x - 4, baseY - 20, 8, 3, hair);
    r(targetCtx, x - 4, baseY - 18, 1, 5, hair);
    r(targetCtx, x + 3, baseY - 18, 1, 5, hair);
  } else if (hairStyle === "ponytail") {
    r(targetCtx, x - 3, baseY - 20, 6, 3, hair);
    r(targetCtx, x - 4, baseY - 18, 2, 4, hair);
  } else if (hairStyle === "pompadour") {
    r(targetCtx, x - 3, baseY - 21, 6, 4, hair);
    r(targetCtx, x - 2, baseY - 22, 4, 1, hair);
  } else {
    r(targetCtx, x - 3, baseY - 20, 6, 3, hair);
  }

  if (accessory === "glasses" || accessory === "round_glasses") {
    if (ch.dir !== "up") {
      r(targetCtx, x - 3, baseY - 16, 2, 2, "#1e293b");
      r(targetCtx, x + 1, baseY - 16, 2, 2, "#1e293b");
    }
  } else if (accessory === "headset" || accessory === "mic_headset") {
    r(targetCtx, x - 4, baseY - 20, 8, 1, "#38bdf8");
    r(targetCtx, x - 4, baseY - 17, 1, 3, "#38bdf8");
    r(targetCtx, x + 3, baseY - 17, 1, 3, "#38bdf8");
  }

  if (ch.emote && ch.emoteUntil > t) {
    drawPixelEmote(targetCtx, ch.emote, x + 9, baseY - 21, t);
  }
}

// Fallback cast for Mockup previews if live transcript has few active teams
const MOCKUP_SAMPLE_CHARS = [
  { px: 200, py: 92,  dir: "up", phase: 0, isWalking: false, isSelected: false, data: { gender: "male", state: "chatting", avatar: { skin: "#eab68a", hair: "#1f2937", hairStyle: "executive", outfit: "#312e81", pants: "#1e293b", accessory: "glasses" } } },
  { px: 104, py: 92,  dir: "up", phase: 1, isWalking: false, isSelected: false, data: { gender: "male", state: "working", avatar: { skin: "#d99b72", hair: "#111827", hairStyle: "short_fade", outfit: "#2563eb", pants: "#1e293b", accessory: "headset" } } },
  { px: 292, py: 92,  dir: "up", phase: 2, isWalking: false, isSelected: false, data: { gender: "female", state: "working", avatar: { skin: "#f1c29b", hair: "#3b2314", hairStyle: "bob", outfit: "#db2777", pants: "#334155", accessory: "round_glasses" } } },
  { px: 92,  py: 164, dir: "up", phase: 3, isWalking: false, isSelected: false, data: { gender: "female", state: "working", avatar: { skin: "#e6b088", hair: "#0f766e", hairStyle: "hijab", outfit: "#0d9488", pants: "#1e293b", accessory: "glasses" } } },
  { px: 200, py: 164, dir: "up", phase: 4, isWalking: false, isSelected: false, data: { gender: "male", state: "working", avatar: { skin: "#c98b63", hair: "#292524", hairStyle: "pompadour", outfit: "#d97706", pants: "#292524", accessory: "mic_headset" } } },
  { px: 86,  py: 238, dir: "up", phase: 5, isWalking: false, isSelected: false, data: { gender: "female", state: "coffee", avatar: { skin: "#f3c7a4", hair: "#1c1917", hairStyle: "ponytail", outfit: "#059669", pants: "#1e293b", accessory: "badge" } } },
  { px: 282, py: 245, dir: "up", phase: 6, isWalking: false, isSelected: false, data: { gender: "male", state: "gaming", avatar: { skin: "#e5b288", hair: "#1e293b", hairStyle: "short_fade", outfit: "#0284c7", pants: "#0f172a", accessory: "headset" } } },
  { px: 306, py: 245, dir: "up", phase: 7, isWalking: false, isSelected: false, data: { gender: "female", state: "gaming", avatar: { skin: "#f0c39d", hair: "#be123c", hairStyle: "hijab", outfit: "#7c3aed", pants: "#1e293b", accessory: "round_glasses" } } },
];

function renderMockupPreviews(t) {
  if (mockupModalEl.classList.contains("hidden")) return;
  const cast = characterMap.size >= 4
    ? [...characterMap.values()].sort((a, b) => a.py - b.py)
    : MOCKUP_SAMPLE_CHARS;

  ["retro16", "cozy", "cyber"].forEach((sid) => {
    const mc = document.getElementById(`mockup-canvas-${sid}`);
    if (!mc) return;
    const mctx = mc.getContext("2d");
    mctx.imageSmoothingEnabled = false;
    mctx.clearRect(0, 0, mc.width, mc.height);
    mctx.save();
    mctx.translate(mc.width * 0.5, mc.height * 0.5);
    mctx.scale(1.04, 1.04);
    mctx.translate(-214, -150);
    drawPixelWorld(mctx, sid, t, isNightTheme);
    cast.forEach((ch) => drawPixelCharacter(mctx, ch, t));
    mctx.restore();
  });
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
  ch.socialBubble = text;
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
  // Trigger human-like face-to-face desk visit when not already in a meeting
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
  themeLabel: "Pixel 2D",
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

  // Human-like spontaneous corridor greetings & lounge banter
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

  drawPixelWorld(ctx, activeStyleId, t, isNightTheme);

  const sortedChars = [...characterMap.values()].sort((a, b) => a.py - b.py);
  sortedChars.forEach((ch) => drawPixelCharacter(ctx, ch, t));

  for (let i = activeBeams.length - 1; i >= 0; i--) {
    const b = activeBeams[i];
    b.progress += dt * 0.38; // ~2.6s clear visibility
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
    // Outer soft glow arc
    ctx.globalAlpha = 0.28 * alpha;
    ctx.strokeStyle = b.col;
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.quadraticCurveTo(mx, my, b.x2, b.y2);
    ctx.stroke();

    // Crisp animated dashed command line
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

    // Target directional arrowhead
    const ang = Math.atan2(b.y2 - my, b.x2 - mx);
    const ah = 4.5;
    ctx.fillStyle = b.col;
    ctx.beginPath();
    ctx.moveTo(b.x2, b.y2);
    ctx.lineTo(b.x2 - ah * Math.cos(ang - 0.55), b.y2 - ah * Math.sin(ang - 0.55));
    ctx.lineTo(b.x2 - ah * Math.cos(ang + 0.55), b.y2 - ah * Math.sin(ang + 0.55));
    ctx.closePath();
    ctx.fill();

    // Midpoint mini label (KIRIM / TERIMA / PROMPT)
    const lx = (b.x1 + 2 * mx + b.x2) * 0.25;
    const ly = (b.y1 + 2 * my + b.y2) * 0.25;
    ctx.font = "bold 4.5px monospace";
    const tw = ctx.measureText(b.tag).width + 6;
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    ctx.fillRect(Math.round(lx - tw * 0.5), Math.round(ly - 5), Math.round(tw), 7);
    ctx.fillStyle = b.col;
    ctx.fillText(b.tag, Math.round(lx - tw * 0.5 + 3), Math.round(ly + 0.5));

    // Flying packet orb
    ctx.globalAlpha = alpha;
    r(ctx, bx - 3, by - 3, 6, 6, b.col);
    r(ctx, bx - 1.5, by - 1.5, 3, 3, "#ffffff");
    ctx.restore();
  }

  ctx.restore();

  renderMockupPreviews(t);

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
