/**
 * Antigravity Corp — 2D Pixel Art Multi-Story AI Office Engine
 * Unified 3-story single-building architectural cutaway with animated elevator doors,
 * warm night lamps, floor jump presets, click-to-inspect characters, and shared UI controller.
 */
import { STATE_LABELS, STATE_COLORS, createOfficeController } from "./shared-ui.js";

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
    { x: 266, y: 236, dir: "right", floor: 1 },
    { x: 320, y: 236, dir: "left",  floor: 1 },
  ],
};

// -------------------- Canvas & Smooth Camera Setup --------------------
const canvas = document.getElementById("office-canvas");
const ctx = canvas.getContext("2d");
const labelsLayer = document.getElementById("labels-layer");
const appEl = document.getElementById("app");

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
  cam.goal = {
    cx: wx + drawerOffsetForZoom(zoom),
    cy: wy,
    zoom,
  };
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

let isNightTheme = false;
document.getElementById("theme-btn").addEventListener("click", (e) => {
  isNightTheme = !isNightTheme;
  appEl.classList.toggle("night", isNightTheme);
  e.target.textContent = isNightTheme ? "Malam" : "Siang";
});

// -------------------- Pixel Drawing Helpers --------------------
function r(x, y, w, h, col) {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function pPoly(pts, col) {
  ctx.fillStyle = col;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.fill();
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

function drawPixelTree(tx, ty, phase, t) {
  const sway = Math.round(Math.sin(t * 2 + phase) * 0.8);
  r(tx - 6, ty + 6, 14, 4, "rgba(0,0,0,0.22)");
  r(tx - 2, ty - 2, 4, 10, "#78350f");
  r(tx - 8 + sway, ty - 14, 16, 12, "#15803d");
  r(tx - 6 + sway, ty - 17, 12, 5, "#16a34a");
  r(tx - 5 + sway, ty - 13, 6, 5, "#22c55e");
}

function drawPixelDesk(dx, dy, accentCol, t, phase = 0) {
  if (isNightTheme) {
    // Warm golden desk lamp pool at night
    r(dx - 18, dy - 16, 36, 22, "rgba(253, 224, 71, 0.14)");
  }
  r(dx - 6, dy + 2, 12, 7, "#1e293b");
  r(dx - 5, dy + 6, 10, 3, accentCol);
  r(dx - 16, dy - 8, 32, 10, "#94a3b8");
  r(dx - 15, dy - 9, 30, 9, "#f8fafc");
  r(dx - 12, dy - 14, 10, 6, "#0f172a");
  r(dx - 11, dy - 13, 8, 4, accentCol);
  r(dx + 2,  dy - 14, 10, 6, "#0f172a");
  r(dx + 3,  dy - 13, 8, 4, "#38bdf8");
  if (Math.floor(t * 3 + phase) % 2 === 0) {
    r(dx - 9, dy - 11, 4, 1, "#ffffff");
    r(dx + 5, dy - 11, 3, 1, "#ffffff");
  }
  // Desk lamp (glows warmly in Malam mode)
  r(dx - 15, dy - 12, 3, 4, "#334155");
  r(dx - 16, dy - 14, 4, 2, isNightTheme ? "#fef08a" : "#e2e8f0");
  r(dx - 5, dy - 4, 10, 2, "#334155");
  r(dx + 9, dy - 5, 3, 3, accentCol);
}

function drawBookshelf(bx, by) {
  r(bx, by, 16, 10, "#78350f");
  r(bx + 1, by + 1, 14, 8, "#451a03");
  const cols = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#a855f7"];
  for (let i = 0; i < 4; i++) {
    r(bx + 2 + i * 3, by + 2, 2, 6, cols[i]);
  }
}

// -------------------- Draw Single 3-Story Cutaway Building --------------------
function drawPixelWorld(t) {
  // 1. Sky & City Horizon
  if (isNightTheme) {
    r(-180, -80, 840, 315, "#090f24");
    [[14, 10], [88, 18], [150, -2], [260, 6], [390, 14], [430, 38], [-12, 42]].forEach(([sx, sy], i) => {
      if (Math.floor(t * 2 + i) % 3 !== 0) r(sx, sy, 2, 2, "#fef08a");
    });
  } else {
    r(-180, -80, 840, 140, "#60a5fa");
    r(-180, 60,  840, 175, "#bae6fd");
    clouds.forEach((c) => {
      r(c.x, c.y, c.w, 6, "#ffffff");
      r(c.x + 5, c.y - 4, c.w - 10, 4, "#f8fafc");
    });
  }

  const skyBuildings = [
    [-20, 118, 28, 118], [10, 92, 26, 144], [38, 140, 20, 96],
    [378, 104, 30, 132], [412, 82, 32, 154], [448, 128, 28, 108],
  ];
  skyBuildings.forEach(([bx, by, bw, bh], idx) => {
    r(bx, by, bw, bh, isNightTheme ? "#1e293b" : "#7c90a8");
    const winCol = isNightTheme ? "#fde047" : "#bae6fd";
    for (let wy = by + 6; wy < by + bh - 8; wy += 7) {
      for (let wx = bx + 4; wx < bx + bw - 4; wx += 6) {
        if ((wx + wy + idx) % 3 !== 0) r(wx, wy, 3, 3, winCol);
      }
    }
  });

  // 2. Ground Level Campus Grass, Sidewalk & Street
  r(-180, 232, 840, 120, isNightTheme ? "#1f3a22" : "#5a8f44");
  for (let gx = -20; gx < 470; gx += 22) {
    for (let gy = 236; gy < 268; gy += 14) {
      if ((gx + gy) % 4 === 0) r(gx, gy, 3, 2, isNightTheme ? "#162a18" : "#4a7a36");
    }
  }
  r(44, 254, 344, 16, isNightTheme ? "#334155" : "#cbd5e1");
  r(48, 256, 336, 12, isNightTheme ? "#475569" : "#e2e8f0");

  r(-180, 270, 840, 26, "#334155");
  for (let lx = -80; lx < 520; lx += 20) {
    r(lx, 282, 10, 2, "#f8fafc");
  }
  cars.forEach((c) => {
    r(c.x, c.y, 14, 7, c.col);
    r(c.x + 3, c.y - 3, 8, 3, "#e2e8f0");
    r(c.x + 2, c.y + 6, 3, 2, "#0f172a");
    r(c.x + 9, c.y + 6, 3, 2, "#0f172a");
    if (isNightTheme) {
      r(c.dir > 0 ? c.x + 14 : c.x - 4, c.y + 2, 4, 2, "#fef08a");
    }
  });

  // 3. SINGLE-BUILDING 2.5D SHELL
  const { left, right, depthW } = BLDG;
  const bTop = 38;
  const bBottom = 258;
  const bW = right - left;

  pPoly([
    [right, bTop],
    [right + depthW, bTop - 8],
    [right + depthW, bBottom - 6],
    [right, bBottom],
  ], isNightTheme ? "#1e293b" : "#94a3b8");

  pPoly([
    [left, bTop],
    [left + depthW, bTop - 8],
    [right + depthW, bTop - 8],
    [right, bTop],
  ], isNightTheme ? "#334155" : "#64748b");

  [58, 130, 202].forEach((wy) => {
    for (let s = 0; s < 2; s++) {
      r(right + 3 + s * 4, wy, 3, 22, isNightTheme ? "#fde047" : "#bae6fd");
    }
  });

  r(left, bTop, bW, bBottom - bTop, "#334155");

  // Rooftop Parapet, Cornice & Sign
  r(left - 2, bTop - 2, bW + 4, 6, "#475569");
  r(left, bTop + 4, bW, 8, "#1e293b");
  r(76, bTop - 13, 22, 8, "#64748b");
  r(78, bTop - 11, 18, 4, "#475569");
  r(312, bTop - 19, 2, 14, "#94a3b8");
  r(311, bTop - 21, 4, 3, Math.floor(t * 2) % 2 === 0 ? "#ef4444" : "#f87171");
  r(148, bTop - 22, 124, 15, "#0f172a");
  r(150, bTop - 20, 120, 11, "#1e1b4b");
  ctx.font = "bold 7px monospace";
  ctx.fillStyle = isNightTheme ? "#38bdf8" : "#e0e7ff";
  ctx.fillText("ANTIGRAVITY CORP HQ", 160, bTop - 12);

  // 4. INTERIOR FLOORS
  [3, 2].forEach((flNum) => {
    const fl = BLDG.floors[flNum];
    const topY = fl.ceilingY;
    const h = fl.floorY - fl.ceilingY;
    r(left + 4, topY, bW - 8, 22, isNightTheme ? "#cbd5e1" : "#f1ede4");
    r(left + 12, topY + 1, bW - 48, 2, isNightTheme ? "#fde047" : "#fef9c3");
    [72, 166, 260].forEach((wx) => {
      r(wx, topY + 4, 68, 14, isNightTheme ? "#0f172a" : "#93c5fd");
      r(wx + 1, topY + 5, 66, 2, isNightTheme ? "#1e3a5f" : "#e0f2fe");
      r(wx + 22, topY + 4, 1, 14, "#475569");
      r(wx + 45, topY + 4, 1, 14, "#475569");
    });
    r(left + 4, topY + 22, bW - 8, h - 22, "#c99e70");
    for (let y = topY + 26; y < fl.floorY; y += 6) {
      r(left + 4, y, bW - 8, 1, "rgba(105, 68, 30, 0.22)");
    }
    if (isNightTheme) {
      r(left + 6, topY + 3, bW - 14, h - 6, "rgba(254, 240, 138, 0.08)");
    }
  });

  // Lantai 1
  const fl1 = BLDG.floors[1];
  r(left + 4, fl1.ceilingY, bW - 8, 22, isNightTheme ? "#cbd5e1" : "#e2e8f0");
  r(left + 12, fl1.ceilingY + 1, bW - 48, 2, isNightTheme ? "#fde047" : "#fef9c3");
  r(160, fl1.ceilingY + 4, 44, 18, isNightTheme ? "#1e3a5f" : "#bae6fd");
  r(181, fl1.ceilingY + 4, 2, 18, "#334155");
  r(left + 4, fl1.ceilingY + 22, bW - 8, fl1.floorY - (fl1.ceilingY + 22), "#e2e8f0");
  for (let ty = fl1.ceilingY + 22; ty < fl1.floorY; ty += 6) {
    for (let tx = left + 4; tx < right - 6; tx += 8) {
      if (((tx + ty) / 6) % 2 === 0) r(tx, ty, 8, 6, "#cbd5e1");
    }
  }
  if (isNightTheme) {
    r(left + 6, fl1.ceilingY + 3, bW - 14, fl1.floorY - fl1.ceilingY - 6, "rgba(254, 240, 138, 0.08)");
  }

  Object.entries(ROOMS).forEach(([name, rm]) => {
    if (name === "Pantry & Lounge") return;
    ctx.save();
    ctx.globalAlpha = 0.22;
    r(rm.x + 8, rm.y + 24, rm.w - 16, rm.h - 28, rm.color);
    ctx.restore();
  });

  [152, 246].forEach((px) => {
    r(px, BLDG.floors[3].ceilingY + 2, 2, 44, "#475569");
    r(px, BLDG.floors[2].ceilingY + 2, 2, 44, "#475569");
  });

  // 5. VERTICAL ELEVATOR SHAFT + ANIMATED SLIDING DOORS
  r(BLDG.elevLeft, 48, BLDG.elevW, 210, "#1e293b");
  r(BLDG.elevLeft + 2, 50, BLDG.elevW - 4, 206, "#0f172a");
  r(BLDG.elevLeft + 4, 50, 1, 206, "#475569");
  r(BLDG.elevLeft + BLDG.elevW - 5, 50, 1, 206, "#475569");

  // Animated Elevator Cab
  const cabTop = Math.round(elevatorCab.y - 20);
  r(BLDG.elevLeft + 3, cabTop, BLDG.elevW - 6, 18, "#38bdf8");
  r(BLDG.elevLeft + 4, cabTop + 2, BLDG.elevW - 8, 14, "#bae6fd");
  r(BLDG.elevLeft + 9, cabTop - 2, 4, 2, "#f59e0b");

  // Sliding floor elevator doors (part open smoothly when character enters/exits!)
  [3, 2, 1].forEach((f) => {
    const fy = BLDG.floors[f].floorY - 22;
    const doorOpen = elevDoorOpen[f] || 0;
    const innerW = BLDG.elevW - 6;
    const halfW = innerW * 0.5;
    const panelW = Math.max(1, Math.round(halfW * (1 - doorOpen * 0.85)));
    r(BLDG.elevLeft + 2, fy, BLDG.elevW - 4, 20, "#334155");
    r(BLDG.elevLeft + 3, fy + 2, panelW, 17, "#64748b");
    r(BLDG.elevLeft + BLDG.elevW - 3 - panelW, fy + 2, panelW, 17, "#64748b");
    // Floor indicator LED above door
    const cabAtThisFloor = Math.abs(elevatorCab.y - BLDG.floors[f].hallY) < 10;
    r(BLDG.elevLeft + 9, fy, 3, 2, cabAtThisFloor ? "#22c55e" : "#475569");
  });

  // Floor Slabs
  [BLDG.floors[3].floorY, BLDG.floors[2].floorY, BLDG.floors[1].floorY].forEach((sy) => {
    r(left, sy, bW, 10, "#475569");
    r(left, sy + 1, bW, 2, "#94a3b8");
    r(left, sy + 7, bW, 3, "#1e293b");
  });

  r(left, bTop, 6, bBottom - bTop, "#e2e8f0");
  r(right - 5, bTop, 5, bBottom - bTop, "#cbd5e1");
  [3, 2, 1].forEach((f) => {
    const fl = BLDG.floors[f];
    r(left - 21, fl.ceilingY + 24, 19, 10, "#0f172a");
    ctx.font = "bold 5px monospace";
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(fl.label, left - 18, fl.ceilingY + 31);
  });

  // 6. FURNITURE & PROPS
  r(178, 56, 44, 13, "#334155");
  r(180, 57, 40, 11, "#f8fafc");
  r(195, 58, 10, 3, "#6366f1");
  r(184, 63, 7, 2, "#2563eb");
  r(196, 63, 7, 2, "#ec4899");
  r(208, 63, 7, 2, "#0891b2");

  r(136, 62, 11, 16, "#1e293b");
  if (Math.floor(t * 4) % 2 === 0) r(139, 66, 2, 2, "#22c55e");
  if (Math.floor(t * 3) % 2 === 1) r(142, 70, 2, 2, "#38bdf8");
  drawBookshelf(68, 66);
  drawPixelDesk(104, 84, "#2563eb", t, 1);
  drawPixelDesk(200, 84, "#6366f1", t, 0);
  drawPixelDesk(292, 84, "#ec4899", t, 2);

  drawBookshelf(68, 138);
  drawBookshelf(316, 138);
  drawPixelDesk(92,  156, "#0891b2", t, 3);
  drawPixelDesk(132, 158, "#0284c7", t, 4);
  drawPixelDesk(200, 156, "#d97706", t, 5);
  drawPixelDesk(292, 156, "#059669", t, 6);
  r(224, 148, 2, 10, "#1e293b");
  r(221, 142, 8, 8, "#fef08a");
  r(223, 144, 4, 4, "#d97706");
  r(318, 164, 14, 10, "#f1f5f9");
  r(320, 166, 10, 4, "#475569");
  r(328, 171, 2, 2, "#22c55e");

  r(68, 214, 52, 13, "#f8fafc");
  r(68, 214, 52, 4, "#334155");
  r(70, 217, 7, 8, "#e2e8f0");
  r(71, 212, 5, 5, "#38bdf8");
  r(86, 215, 10, 10, "#1e293b");
  r(89, 220, 4, 2, "#f59e0b");
  const steamY = 211 - (Math.floor(t * 4) % 4);
  r(90, steamY, 2, 2, "rgba(255,255,255,0.7)");

  r(176, 218, 42, 12, "#1d4ed8");
  r(176, 216, 42, 4, "#1e40af");
  r(180, 219, 6, 5, "#fbbf24");
  r(208, 219, 6, 5, "#f472b6");
  r(186, 236, 22, 9, "#78350f");
  r(158, 238, 10, 8, "#0ea5e9");
  r(226, 238, 10, 8, "#8b5cf6");

  r(276, 224, 32, 20, "#15803d");
  r(276, 224, 32, 1, "#ffffff");
  r(276, 243, 32, 1, "#ffffff");
  r(291, 224, 2, 20, "#e2e8f0");
  const ballX = 292 + Math.round(Math.sin(t * 4.5) * 12);
  const ballY = 233 + Math.round(Math.cos(t * 2.2) * 5);
  r(ballX, ballY, 3, 3, "#ffffff");

  r(168, 258, 28, 8, "#94a3b8");
  r(170, 260, 24, 4, "#e2e8f0");

  [[24, 248, 0], [38, 250, 1.4], [392, 248, 2.5], [412, 250, 3.8]].forEach(([tx, ty, ph]) => {
    drawPixelTree(tx, ty, ph, t);
  });

  Object.entries(ROOMS).forEach(([name, rm]) => {
    const label = name.toUpperCase();
    ctx.font = "bold 4.8px monospace";
    const tw = ctx.measureText(label).width + 6;
    const lx = rm.x + rm.w * 0.5 - tw * 0.5;
    const ly = rm.y + rm.h - 9;
    ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
    ctx.fillRect(Math.round(lx), Math.round(ly), Math.round(tw), 7);
    ctx.fillStyle = rm.color;
    ctx.fillRect(Math.round(lx) + 1, Math.round(ly) + 1, 2, 5);
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(label, Math.round(lx) + 4, Math.round(ly) + 5.5);
  });
}

// -------------------- Draw Custom Gendered 16x24 Pixel Human Sprites --------------------
function drawPixelCharacter(ch, t) {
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
  const st = ch.isWalking ? "walking" : ag.state;

  if (ch.isSelected) {
    r(x - 7, y, 14, 5, "rgba(129, 140, 248, 0.72)");
  }
  r(x - 5, y + 1, 10, 3, "rgba(0,0,0,0.28)");

  const walkFrame = Math.floor(t * 8 + ch.phase) % 4;
  const bobY = st === "walking" ? (walkFrame % 2 === 1 ? -1 : 0) : (st === "chatting" ? Math.round(Math.sin(t * 4 + ch.phase) * 0.6) : 0);
  const seatOffset = (st === "working" || st === "rest") ? 2 : 0;
  const baseY = y + bobY + seatOffset;

  if (st === "working" || st === "rest") {
    r(x - 3, baseY - 4, 2, 4, pants);
    r(x + 1, baseY - 4, 2, 4, pants);
  } else if (st === "walking") {
    const lStep = walkFrame === 1 ? -2 : (walkFrame === 3 ? 1 : 0);
    const rStep = walkFrame === 3 ? -2 : (walkFrame === 1 ? 1 : 0);
    r(x - 3, baseY - 5 + lStep, 2, 5, pants);
    r(x + 1, baseY - 5 + rStep, 2, 5, pants);
    r(x - 3, baseY - 1 + lStep, 2, 1, "#0f172a");
    r(x + 1, baseY - 1 + rStep, 2, 1, "#0f172a");
  } else {
    r(x - 3, baseY - 5, 2, 5, pants);
    r(x + 1, baseY - 5, 2, 5, pants);
  }

  if (isFemale) {
    r(x - 3, baseY - 12, 6, 7, outfit);
    r(x - 4, baseY - 7, 8, 2, pants);
  } else {
    r(x - 4, baseY - 12, 8, 7, outfit);
  }
  r(x - 1, baseY - 12, 2, 1, "#ffffff");

  if (st === "working") {
    const typeAlt = Math.floor(t * 9 + ch.phase) % 2;
    r(x - 5, baseY - 11 - typeAlt, 2, 4, outfit);
    r(x + 3, baseY - 11 - (1 - typeAlt), 2, 4, outfit);
  } else if (st === "coffee") {
    const sip = Math.sin(t * 2 + ch.phase) > 0.5 ? -2 : 0;
    r(x - 5, baseY - 11, 2, 5, outfit);
    r(x + 3, baseY - 12 + sip, 2, 4, outfit);
    r(x + 4, baseY - 11 + sip, 2, 2, "#ffffff");
  } else if (st === "gaming") {
    const swing = Math.round(Math.sin(t * 5 + ch.phase) * 2);
    r(x - 5, baseY - 11, 2, 4, outfit);
    r(x + 3, baseY - 12 + swing, 2, 4, outfit);
    r(x + 5, baseY - 13 + swing, 2, 3, "#ef4444");
  } else if (st === "chatting") {
    const gest = Math.floor(t * 5 + ch.phase) % 2;
    r(x - 5, baseY - 12 + gest, 2, 4, outfit);
    r(x + 3, baseY - 13 + (1 - gest), 2, 4, outfit);
  } else if (st === "walking") {
    const swing = walkFrame === 1 ? -1 : (walkFrame === 3 ? 1 : 0);
    r(x - 5, baseY - 11 + swing, 2, 5, outfit);
    r(x + 3, baseY - 11 - swing, 2, 5, outfit);
  } else {
    r(x - 5, baseY - 11, 2, 5, outfit);
    r(x + 3, baseY - 11, 2, 5, outfit);
  }

  r(x - 3, baseY - 19, 6, 7, skin);
  if (ch.dir !== "up") {
    const ex = ch.dir === "left" ? -1 : (ch.dir === "right" ? 1 : 0);
    r(x - 2 + ex, baseY - 16, 1, 2, "#0f172a");
    r(x + 1 + ex, baseY - 16, 1, 2, "#0f172a");
  }

  if (hairStyle === "hijab") {
    r(x - 4, baseY - 20, 8, 3, hair);
    r(x - 4, baseY - 18, 1, 6, hair);
    r(x + 3, baseY - 18, 1, 6, hair);
    r(x - 3, baseY - 13, 6, 2, hair);
  } else if (hairStyle === "bob") {
    r(x - 4, baseY - 20, 8, 3, hair);
    r(x - 4, baseY - 18, 1, 5, hair);
    r(x + 3, baseY - 18, 1, 5, hair);
  } else if (hairStyle === "ponytail") {
    r(x - 3, baseY - 20, 6, 3, hair);
    r(x - 4, baseY - 18, 2, 4, hair);
  } else if (hairStyle === "pompadour") {
    r(x - 3, baseY - 21, 6, 4, hair);
    r(x - 2, baseY - 22, 4, 1, hair);
  } else {
    r(x - 3, baseY - 20, 6, 3, hair);
  }

  if (accessory === "glasses" || accessory === "round_glasses") {
    if (ch.dir !== "up") {
      r(x - 3, baseY - 16, 2, 2, "#1e293b");
      r(x + 1, baseY - 16, 2, 2, "#1e293b");
    }
  } else if (accessory === "headset" || accessory === "mic_headset") {
    r(x - 4, baseY - 20, 8, 1, "#38bdf8");
    r(x - 4, baseY - 17, 1, 3, "#38bdf8");
    r(x + 3, baseY - 17, 1, 3, "#38bdf8");
  }
}

// -------------------- Multi-Floor Elevator Pathfinding & Agent Sync --------------------
const characterMap = new Map();
const activeBeams = [];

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
        ch.destX = spot.x;
        ch.destY = spot.y;
        ch.waypoints = computeWaypoints(ch.px, ch.py, spot.x, spot.y, spot.floor);
      }
      ch.targetDir = spot.dir || "down";
      ch.data = ag;
    }

    ch.isSelected = ag.id === selectedId;
    ch.hudEl.classList.toggle("selected", ch.isSelected);
    ch.dotEl.style.background = STATE_COLORS[ag.state] || "#94a3b8";
    ch.bubbleEl.textContent = ag.thoughtBubble || STATE_LABELS[ag.state] || "Aktif";
    ch.bubbleEl.style.display = (ag.state === "working" || ag.state === "chatting" || ch.isSelected) ? "block" : "none";
  });
}

function spawnBeam(fromId, toId, type) {
  const src = characterMap.get(fromId);
  const dst = characterMap.get(toId);
  if (!src || !dst || src === dst) return;
  activeBeams.push({
    x1: src.px, y1: src.py - 12,
    x2: dst.px, y2: dst.py - 12,
    col: type === "reply" ? "#22c55e" : (type === "delegate" ? "#38bdf8" : "#f59e0b"),
    progress: 0,
  });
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
      ch.dir = ch.targetDir;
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

  drawPixelWorld(t);

  const sortedChars = [...characterMap.values()].sort((a, b) => a.py - b.py);
  sortedChars.forEach((ch) => drawPixelCharacter(ch, t));

  for (let i = activeBeams.length - 1; i >= 0; i--) {
    const b = activeBeams[i];
    b.progress += dt * 1.15;
    if (b.progress >= 1) {
      activeBeams.splice(i, 1);
      continue;
    }
    const p = b.progress;
    const mx = (b.x1 + b.x2) * 0.5;
    const my = Math.min(b.y1, b.y2) - 18;
    const bx = (1 - p) * (1 - p) * b.x1 + 2 * (1 - p) * p * mx + p * p * b.x2;
    const by = (1 - p) * (1 - p) * b.y1 + 2 * (1 - p) * p * my + p * p * b.y2;

    for (let s = 0; s <= 12; s++) {
      const sp = s / 12;
      const sx = (1 - sp) * (1 - sp) * b.x1 + 2 * (1 - sp) * sp * mx + sp * sp * b.x2;
      const sy = (1 - sp) * (1 - sp) * b.y1 + 2 * (1 - sp) * sp * my + sp * sp * b.y2;
      r(sx - 1, sy - 1, 2, 2, b.col);
    }
    r(bx - 2, by - 2, 5, 5, "#ffffff");
    r(bx - 1, by - 1, 3, 3, b.col);
  }

  ctx.restore();

  const placedPills = [];
  for (const ch of sortedChars) {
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
