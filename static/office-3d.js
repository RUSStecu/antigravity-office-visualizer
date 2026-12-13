import * as THREE from "./vendor/three.module.min.js";
import { STATE_LABELS, STATE_COLORS, createOfficeController } from "./shared-ui.js";

// -------------------- Single 3-Story Cutaway Building Constants --------------------
const FLOOR_H = 3.75;
const FLOOR_Y = { 1: 0.0, 2: FLOOR_H, 3: FLOOR_H * 2 };
const ELEV_LOBBY_X = 8.8;
const ELEV_CAB_X = 10.65;
const ELEV_Z = 0.1;
const CORRIDOR_Z = 2.15;

const ROOMS = {
  "Divisi Engineering": { x: -6.4, y: FLOOR_Y[3], z: -1.4, color: 0x2563eb, size: [6.0, 5.4], floor: 3 },
  "Ruang CEO":          { x: 0.0,  y: FLOOR_Y[3], z: -1.4, color: 0x6366f1, size: [5.8, 5.4], floor: 3 },
  "Studio Desain":      { x: 6.4,  y: FLOOR_Y[3], z: -1.4, color: 0xec4899, size: [6.0, 5.4], floor: 3 },
  "Lab Riset":          { x: -6.4, y: FLOOR_Y[2], z: -1.4, color: 0x0891b2, size: [6.0, 5.4], floor: 2 },
  "Studio Konten":      { x: 0.0,  y: FLOOR_Y[2], z: -1.4, color: 0xd97706, size: [5.8, 5.4], floor: 2 },
  "Divisi Operasional": { x: 6.4,  y: FLOOR_Y[2], z: -1.4, color: 0x059669, size: [6.0, 5.4], floor: 2 },
  "Pantry & Lounge":    { x: 0.0,  y: FLOOR_Y[1], z: 0.2,  color: 0x64748b, size: [18.6, 7.6], floor: 1 },
};

const DESK_SPOTS = {
  "tim-ngoding": { x: -6.4, y: FLOOR_Y[3], z: -2.0, rotY: Math.PI, floor: 3, room: "Divisi Engineering" },
  "koordinator": { x: 0.0,  y: FLOOR_Y[3], z: -2.0, rotY: Math.PI, floor: 3, room: "Ruang CEO" },
  "tim-desain":  { x: 6.4,  y: FLOOR_Y[3], z: -2.0, rotY: Math.PI, floor: 3, room: "Studio Desain" },
  "tim-riset":   { x: -7.1, y: FLOOR_Y[2], z: -2.0, rotY: Math.PI, floor: 2, room: "Lab Riset" },
  "tim-konten":  { x: 0.0,  y: FLOOR_Y[2], z: -2.0, rotY: Math.PI, floor: 2, room: "Studio Konten" },
  "tim-kantor":  { x: 6.4,  y: FLOOR_Y[2], z: -2.0, rotY: Math.PI, floor: 2, room: "Divisi Operasional" },
};

const SUBAGENT_DESK_SLOTS = [
  { x: -4.7, y: FLOOR_Y[2], z: -1.4, rotY: Math.PI, floor: 2, room: "Lab Riset" },
  { x: -4.6, y: FLOOR_Y[3], z: -1.4, rotY: Math.PI, floor: 3, room: "Divisi Engineering" },
  { x: -7.6, y: FLOOR_Y[2], z: -0.4, rotY: Math.PI, floor: 2, room: "Lab Riset" },
  { x: 4.8,  y: FLOOR_Y[3], z: -1.4, rotY: Math.PI, floor: 3, room: "Studio Desain" },
];

const LOUNGE_SPOTS = {
  coffee: [
    { x: -6.2, y: FLOOR_Y[1], z: 0.1, rotY: Math.PI, floor: 1 },
    { x: -4.9, y: FLOOR_Y[1], z: 0.2, rotY: Math.PI * 0.9, floor: 1 },
    { x: -3.9, y: FLOOR_Y[1], z: 0.8, rotY: Math.PI * 0.7, floor: 1 },
  ],
  rest: [
    { x: -0.7, y: FLOOR_Y[1], z: -0.35, rotY: 0, floor: 1 },
    { x: 0.7,  y: FLOOR_Y[1], z: -0.35, rotY: 0, floor: 1 },
    { x: -2.1, y: FLOOR_Y[1], z: 0.7,  rotY: Math.PI * 0.25, floor: 1 },
    { x: 2.1,  y: FLOOR_Y[1], z: 0.7,  rotY: -Math.PI * 0.25, floor: 1 },
    { x: 0.0,  y: FLOOR_Y[1], z: 1.5,  rotY: Math.PI, floor: 1 },
  ],
  gaming: [
    { x: 4.2, y: FLOOR_Y[1], z: 0.4, rotY: Math.PI / 2, floor: 1 },
    { x: 7.2, y: FLOOR_Y[1], z: 0.4, rotY: -Math.PI / 2, floor: 1 },
  ],
};

// -------------------- Procedural Realistic Textures --------------------
function makeWoodTexture() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#c89f72";
  ctx.fillRect(0, 0, 512, 512);
  const plankH = 32;
  for (let y = 0; y < 512; y += plankH) {
    const shade = (Math.sin(y * 0.37) * 10) | 0;
    ctx.fillStyle = `rgb(${202 + shade}, ${158 + shade}, ${112 + shade})`;
    ctx.fillRect(0, y, 512, plankH - 1);
    ctx.fillStyle = "rgba(90, 58, 28, 0.22)";
    ctx.fillRect(0, y + plankH - 1, 512, 1);
    const joinX = ((y * 7) % 380) + 60;
    ctx.fillRect(joinX, y, 1, plankH);
    ctx.fillStyle = "rgba(255, 240, 220, 0.07)";
    for (let g = 0; g < 4; g++) ctx.fillRect(0, y + 6 + g * 6, 512, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTileTexture() {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWhiteboardTexture() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(256, 62); ctx.lineTo(256, 110);
  ctx.moveTo(90, 110); ctx.lineTo(422, 110);
  [90, 200, 312, 422].forEach((x) => {
    ctx.moveTo(x, 110); ctx.lineTo(x, 145);
  });
  ctx.stroke();

  const drawNode = (x, y, w, h, col, label) => {
    ctx.fillStyle = col;
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, x, y + 5);
  };
  drawNode(256, 44, 130, 34, "#4f46e5", "CEO · BUDI");
  drawNode(90, 165, 95, 32, "#2563eb", "CTO");
  drawNode(200, 165, 95, 32, "#db2777", "DESAIN");
  drawNode(312, 165, 95, 32, "#0891b2", "RISET");
  drawNode(422, 165, 95, 32, "#d97706", "KONTEN");
  ctx.fillStyle = "#334155";
  ctx.font = "13px sans-serif";
  ctx.fillText("PAPERCLIP ORG CHART · 3-FLOOR HQ", 256, 224);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeScreenTexture(accent) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 160;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 256, 160);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 256, 18);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(10, 28, 52, 118);
  const cols = ["#38bdf8", "#34d399", "#f472b6", "#fbbf24", "#e2e8f0"];
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(74, 32 + i * 12, 40 + ((i * 37) % 120), 6);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRoofSignTexture() {
  const c = document.createElement("canvas");
  c.width = 640; c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 640, 128);
  ctx.strokeStyle = "#6366f1";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 624, 112);
  ctx.fillStyle = "#e0e7ff";
  ctx.font = "bold 46px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("ANTIGRAVITY CORP HQ", 320, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// -------------------- Three.js Scene & Single-Building Camera --------------------
const canvas = document.getElementById("office-canvas");
const labelsLayer = document.getElementById("labels-layer");
const appEl = document.getElementById("app");

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xcbdff6, 0.0095);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 180);

const camCtrl = {
  target: new THREE.Vector3(0.8, 5.4, 0.0),
  theta: 0.34,
  phi: 1.15,
  radius: 40.5,
  dragging: false,
  panning: false,
  downX: 0,
  downY: 0,
  lastX: 0,
  lastY: 0,
  goal: null,
};

function applyCameraViewOffset() {
  const drawerOpen = window.innerWidth > 820 && !document.getElementById("side-drawer")?.classList.contains("collapsed");
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (drawerOpen) {
    camera.setViewOffset(w, h, 165, 0, w, h);
  } else {
    camera.clearViewOffset();
  }
}

function updateCamera() {
  applyCameraViewOffset();
  const sinPhi = Math.sin(camCtrl.phi);
  camera.position.set(
    camCtrl.target.x + camCtrl.radius * sinPhi * Math.sin(camCtrl.theta),
    camCtrl.target.y + camCtrl.radius * Math.cos(camCtrl.phi),
    camCtrl.target.z + camCtrl.radius * sinPhi * Math.cos(camCtrl.theta)
  );
  camera.lookAt(camCtrl.target);
}
updateCamera();

function setCameraGoal(tx, ty, tz, theta, phi, radius) {
  camCtrl.goal = { target: new THREE.Vector3(tx, ty, tz), theta, phi, radius };
}

const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let controller = null;
const characterMap = new Map();

canvas.addEventListener("pointerdown", (e) => {
  camCtrl.dragging = true;
  camCtrl.goal = null;
  camCtrl.panning = e.button === 2 || e.shiftKey;
  camCtrl.downX = e.clientX;
  camCtrl.downY = e.clientY;
  camCtrl.lastX = e.clientX;
  camCtrl.lastY = e.clientY;
});
window.addEventListener("pointerup", (e) => {
  if (camCtrl.dragging && Math.hypot(e.clientX - camCtrl.downX, e.clientY - camCtrl.downY) < 5 && e.target === canvas) {
    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const roots = [...characterMap.values()].map((c) => c.rig.root);
    const hits = raycaster.intersectObjects(roots, true);
    let hitId = null;
    if (hits.length > 0) {
      let obj = hits[0].object;
      while (obj && !obj.userData?.agentId) obj = obj.parent;
      hitId = obj?.userData?.agentId || null;
    }
    if (controller) {
      if (hitId) controller.selectAgent(hitId, true);
      else controller.clearSelection();
    }
  }
  camCtrl.dragging = false;
});
canvas.addEventListener("contextmenu", (e) => e.preventDefault());
window.addEventListener("pointermove", (e) => {
  if (!camCtrl.dragging) return;
  const dx = e.clientX - camCtrl.lastX;
  const dy = e.clientY - camCtrl.lastY;
  camCtrl.lastX = e.clientX;
  camCtrl.lastY = e.clientY;
  if (camCtrl.panning) {
    camCtrl.target.x -= dx * 0.025;
    camCtrl.target.y = Math.max(0.5, Math.min(11.0, camCtrl.target.y + dy * 0.025));
  } else {
    camCtrl.theta -= dx * 0.006;
    camCtrl.phi = Math.max(0.28, Math.min(1.42, camCtrl.phi - dy * 0.006));
  }
  updateCamera();
});
canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  camCtrl.goal = null;
  camCtrl.radius = Math.max(11, Math.min(54, camCtrl.radius + e.deltaY * 0.02));
  updateCamera();
}, { passive: false });

document.querySelectorAll("[data-cam]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const p = btn.dataset.cam;
    if (p === "iso") setCameraGoal(0.8, 5.4, 0.0, 0.34, 1.15, 40.5);
    if (p === "top") setCameraGoal(0.8, 5.6, 0.0, 0.0, 1.24, 39.0);
    if (p === "lounge") setCameraGoal(0.0, 1.4, 0.4, 0.24, 1.14, 17.5);
  });
});

document.querySelectorAll("[data-floor]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const f = btn.dataset.floor;
    if (f === "1") setCameraGoal(0.4, FLOOR_Y[1] + 1.5, 0.0, 0.20, 1.18, 22.0);
    if (f === "2") setCameraGoal(0.4, FLOOR_Y[2] + 1.6, 0.0, 0.20, 1.18, 22.0);
    if (f === "3") setCameraGoal(0.4, FLOOR_Y[3] + 1.6, 0.0, 0.20, 1.18, 22.0);
    if (f === "roof") setCameraGoal(0.4, FLOOR_H * 3 + 1.2, -0.8, 0.36, 1.02, 21.0);
  });
});

// -------------------- Lighting (Daylight + Multi-Floor Warm Indoor Lamps) --------------------
const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0xc8a986, 0.96);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.35);
sunLight.position.set(16, 28, 22);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.bias = -0.0005;
sunLight.shadow.camera.left = -16;
sunLight.shadow.camera.right = 16;
sunLight.shadow.camera.top = 18;
sunLight.shadow.camera.bottom = -14;
scene.add(sunLight);

const floorLamps = [1, 2, 3].map((f) => {
  const pt = new THREE.PointLight(0xffedd5, 0.72, 18);
  pt.position.set(0, FLOOR_Y[f] + 2.9, 0.4);
  scene.add(pt);
  return pt;
});

let isNightTheme = false;
const skylineWinMats = [];
const buildingWinMats = [];
const lampShadeMats = [];
const carHeadlightMats = [];

document.getElementById("theme-btn").addEventListener("click", (e) => {
  isNightTheme = !isNightTheme;
  appEl.classList.toggle("night", isNightTheme);
  e.target.textContent = isNightTheme ? "Malam" : "Siang";
  scene.fog.color.setHex(isNightTheme ? 0x0b1224 : 0xcbdff6);
  hemiLight.intensity = isNightTheme ? 0.44 : 0.96;
  sunLight.intensity = isNightTheme ? 0.48 : 1.35;
  floorLamps.forEach((l) => { l.intensity = isNightTheme ? 1.65 : 0.72; });
  lampShadeMats.forEach((m) => { m.emissiveIntensity = isNightTheme ? 1.35 : 0.4; });
  skylineWinMats.forEach((m) => {
    m.emissiveIntensity = isNightTheme ? 0.95 : 0.15;
    m.opacity = isNightTheme ? 0.9 : 0.35;
  });
  buildingWinMats.forEach((m) => {
    m.color.setHex(isNightTheme ? 0x1e3a5f : 0xbae6fd);
    m.emissive.setHex(isNightTheme ? 0x0f172a : 0xe0f2fe);
  });
  carHeadlightMats.forEach((m) => { m.emissiveIntensity = isNightTheme ? 1.5 : 0.25; });
});

// -------------------- Shared Mesh Helpers --------------------
function makeBox(w, h, d, color, x, y, z, opts = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    map: opts.map ?? null,
    roughness: opts.roughness ?? 0.62,
    metalness: opts.metalness ?? 0.08,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
  });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = opts.castShadow ?? true;
  mesh.receiveShadow = opts.receiveShadow ?? true;
  scene.add(mesh);
  return mesh;
}

// -------------------- Outdoor Grounds, Moving Street Cars & Skyline --------------------
const streetCars = [];

function buildStreetCar(color, z, dir, speed, startX) {
  const g = new THREE.Group();
  g.position.set(startX, -0.46, z);
  if (dir < 0) g.rotation.y = Math.PI;

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.5, 0.92),
    new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.2 })
  );
  body.position.y = 0.36;
  body.castShadow = true;
  g.add(body);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.38, 0.8),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 })
  );
  cabin.position.set(-0.08, 0.78, 0);
  cabin.castShadow = true;
  g.add(cabin);

  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });
  [[-0.52, -0.44], [0.52, -0.44], [-0.52, 0.44], [0.52, 0.44]].forEach(([wx, wz]) => {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 10), wheelMat);
    wh.rotation.x = Math.PI / 2;
    wh.position.set(wx, 0.18, wz);
    g.add(wh);
  });

  const hlMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfde047,
    emissiveIntensity: 0.25,
  });
  carHeadlightMats.push(hlMat);
  [-0.28, 0.28].forEach((hz) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.16), hlMat);
    hl.position.set(0.88, 0.36, hz);
    g.add(hl);
  });

  scene.add(g);
  streetCars.push({ group: g, x: startX, dir, speed });
}

function buildOutdoorEnvironment() {
  makeBox(96, 0.4, 96, 0x4d7c3f, 0, -0.72, 0, { roughness: 0.95, castShadow: false });
  makeBox(27.0, 0.16, 16.5, 0x94a3b8, 0.4, -0.48, 0.4, { roughness: 0.85, castShadow: false });
  makeBox(25.2, 0.18, 14.6, 0xcbd5e1, 0.4, -0.44, 0.4, { roughness: 0.8, castShadow: false });

  makeBox(96, 0.05, 5.2, 0x334155, 0, -0.49, 11.2, { roughness: 0.9, castShadow: false });
  for (let lx = -38; lx <= 38; lx += 4.5) {
    makeBox(2.2, 0.02, 0.18, 0xf8fafc, lx, -0.46, 11.2, { castShadow: false });
  }
  buildStreetCar(0xef4444, 10.0, 1, 5.2, -16);
  buildStreetCar(0x38bdf8, 12.4, -1, 4.4, 18);

  const treeSpots = [
    [-13.5, -5.5, 1.35], [-13.5, 1.5, 1.2], [-12.8, 7.2, 1.25],
    [13.8, -5.5, 1.3], [13.8, 2.0, 1.2], [13.0, 7.2, 1.25],
    [-7.5, 7.4, 1.05], [7.5, 7.4, 1.05],
  ];
  treeSpots.forEach(([tx, tz, sc]) => {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14 * sc, 0.2 * sc, 1.5 * sc, 8),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
    );
    trunk.position.set(tx, 0.3 * sc, tz);
    trunk.castShadow = true;
    scene.add(trunk);

    const crown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.95 * sc, 1),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 })
    );
    crown.position.set(tx, 1.45 * sc, tz);
    crown.castShadow = true;
    scene.add(crown);
  });

  [-4.5, 4.5].forEach((lx) => {
    makeBox(0.12, 1.9, 0.12, 0x1e293b, lx, 0.52, 6.2);
    const bulb = makeBox(0.28, 0.22, 0.28, 0xfef08a, lx, 1.52, 6.2, { emissive: 0xfde047, emissiveIntensity: 0.55 });
    lampShadeMats.push(bulb.material);
  });

  const skyline = [
    [-28, -22, 5.5, 18, 5.5, 0x64748b],
    [-20, -25, 6.2, 24, 6.0, 0x475569],
    [-11, -23, 5.0, 16, 5.0, 0x64748b],
    [-2,  -27, 7.0, 28, 6.5, 0x475569],
    [7,   -24, 5.8, 21, 5.5, 0x64748b],
    [17,  -26, 6.5, 25, 6.0, 0x475569],
    [26,  -22, 5.5, 17, 5.5, 0x64748b],
    [-26, -11, 5.2, 16, 5.2, 0x475569],
    [26,  -11, 5.4, 19, 5.4, 0x475569],
  ];
  skyline.forEach(([bx, bz, bw, bh, bd, col], idx) => {
    makeBox(bw, bh, bd, col, bx, bh * 0.5 - 0.5, bz, { roughness: 0.85, castShadow: false });
    const winMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfde047,
      emissiveIntensity: 0.15,
      transparent: true,
      opacity: 0.35,
    });
    skylineWinMats.push(winMat);
    for (let wy = 2; wy < bh - 2; wy += 2.6) {
      if ((wy + idx) % 2 === 0) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.68, 0.55, bd + 0.08), winMat);
        strip.position.set(bx, wy, bz);
        scene.add(strip);
      }
    }
  });
}
buildOutdoorEnvironment();

// -------------------- Multi-Floor Furniture Builders --------------------
const roomLabels = [];
const coffeeSteam = [];
const elevDoors = {};
let pingPongBall = null;
let clockMinuteHand = null;
let elevatorCabMesh = null;

function addPlant(x, baseY, z, scale = 1) {
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24 * scale, 0.18 * scale, 0.4 * scale, 12),
    new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.7 })
  );
  pot.position.set(x, baseY + 0.2 * scale, z);
  pot.castShadow = true;
  scene.add(pot);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05 * scale, 0.07 * scale, 0.58 * scale, 8),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
  );
  trunk.position.set(x, baseY + 0.58 * scale, z);
  scene.add(trunk);

  const foliage = new THREE.Mesh(
    new THREE.SphereGeometry(0.38 * scale, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 })
  );
  foliage.scale.set(1.05, 1.25, 1.05);
  foliage.position.set(x, baseY + 0.98 * scale, z);
  foliage.castShadow = true;
  scene.add(foliage);
}

function addOfficeChair(x, baseY, z, accent) {
  makeBox(0.46, 0.05, 0.08, 0x334155, x, baseY + 0.06, z, { metalness: 0.5 });
  makeBox(0.08, 0.05, 0.46, 0x334155, x, baseY + 0.06, z, { metalness: 0.5 });
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.38, 10),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6 })
  );
  stem.position.set(x, baseY + 0.25, z);
  scene.add(stem);
  makeBox(0.54, 0.1, 0.52, 0x1e293b, x, baseY + 0.46, z, { roughness: 0.7 });
  makeBox(0.52, 0.62, 0.09, 0x1e293b, x, baseY + 0.78, z + 0.24, { roughness: 0.7 });
  makeBox(0.42, 0.08, 0.04, accent, x, baseY + 1.04, z + 0.24, { castShadow: false });
}

function addWorkstation(x, baseY, z, accentHex, screenTex, hasLamp = true) {
  makeBox(2.2, 0.08, 1.0, 0xf8fafc, x, baseY + 0.75, z - 0.55, { roughness: 0.45 });
  makeBox(0.08, 0.72, 0.86, 0x475569, x - 0.98, baseY + 0.36, z - 0.55, { metalness: 0.4 });
  makeBox(0.08, 0.72, 0.86, 0x475569, x + 0.98, baseY + 0.36, z - 0.55, { metalness: 0.4 });
  makeBox(0.18, 0.18, 0.08, 0x334155, x - 0.44, baseY + 0.88, z - 0.82);
  makeBox(0.18, 0.18, 0.08, 0x334155, x + 0.44, baseY + 0.88, z - 0.82);
  makeBox(0.82, 0.5, 0.05, 0x0f172a, x - 0.44, baseY + 1.15, z - 0.78);
  makeBox(0.74, 0.42, 0.01, 0xffffff, x - 0.44, baseY + 1.15, z - 0.75, { map: screenTex, emissive: 0x334155, emissiveIntensity: 0.35, castShadow: false });
  makeBox(0.82, 0.5, 0.05, 0x0f172a, x + 0.44, baseY + 1.15, z - 0.78);
  makeBox(0.74, 0.42, 0.01, 0xffffff, x + 0.44, baseY + 1.15, z - 0.75, { map: screenTex, emissive: 0x334155, emissiveIntensity: 0.3, castShadow: false });
  makeBox(0.5, 0.03, 0.18, 0x334155, x - 0.06, baseY + 0.8, z - 0.38, { castShadow: false });
  makeBox(0.22, 0.01, 0.22, 0x1e293b, x + 0.38, baseY + 0.79, z - 0.38, { castShadow: false });

  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.055, 0.12, 10),
    new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.4 })
  );
  mug.position.set(x + 0.82, baseY + 0.85, z - 0.32);
  scene.add(mug);

  if (hasLamp) {
    makeBox(0.16, 0.04, 0.16, 0x334155, x - 0.92, baseY + 0.81, z - 0.7);
    makeBox(0.04, 0.42, 0.04, 0x475569, x - 0.92, baseY + 1.02, z - 0.7);
    const shade = makeBox(0.22, 0.09, 0.16, 0xfef08a, x - 0.86, baseY + 1.24, z - 0.66, { emissive: 0xfde047, emissiveIntensity: 0.4 });
    lampShadeMats.push(shade.material);
  }
  addOfficeChair(x, baseY, z + 0.14, accentHex);
}

function addBookshelf(x, baseY, z, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, baseY, z);
  g.rotation.y = rotY;
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 1.9, 0.4),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 })
  );
  frame.position.y = 0.95;
  frame.castShadow = true;
  g.add(frame);
  const bookColors = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0x8b5cf6, 0x06b6d4];
  [0.42, 0.95, 1.48].forEach((shelfY, row) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.04, 0.42), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
    shelf.position.set(0, shelfY, 0.02);
    g.add(shelf);
    for (let b = 0; b < 5; b++) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.32, 0.3),
        new THREE.MeshStandardMaterial({ color: bookColors[(row * 5 + b) % bookColors.length], roughness: 0.6 })
      );
      book.position.set(-0.48 + b * 0.23, shelfY + 0.18, 0.04);
      g.add(book);
    }
  });
  scene.add(g);
}

// -------------------- Build Single 3-Story Cutaway Building --------------------
function buildMultiStoryBuilding() {
  const woodTex = makeWoodTexture();
  const tileTex = makeTileTexture();
  const bWidth = 19.6;
  const bDepth = 8.8;
  const totalH = FLOOR_H * 3;

  makeBox(bWidth + 0.8, 0.44, bDepth + 0.8, 0x334155, 0, -0.22, 0, { castShadow: false });
  makeBox(bWidth, 0.06, bDepth, 0xffffff, 0, FLOOR_Y[1] + 0.02, 0, { map: tileTex, roughness: 0.45, castShadow: false });

  [2, 3].forEach((f) => {
    const fy = FLOOR_Y[f];
    makeBox(bWidth + 0.2, 0.28, bDepth + 0.2, 0x475569, 0, fy - 0.14, 0, { roughness: 0.7 });
    makeBox(bWidth, 0.05, bDepth, 0xffffff, 0, fy + 0.02, 0, { map: woodTex, roughness: 0.55, castShadow: false });
    makeBox(bWidth - 0.6, 0.38, 0.06, 0x93c5fd, 0, fy + 0.22, 4.32, { transparent: true, opacity: 0.28, castShadow: false });
    makeBox(bWidth - 0.6, 0.05, 0.09, 0x1e293b, 0, fy + 0.42, 4.32, { castShadow: false });
  });

  makeBox(bWidth, totalH, 0.28, 0xf1ede4, 0, totalH * 0.5, -4.4);
  makeBox(0.28, totalH, bDepth, 0xe7e5e4, -9.8, totalH * 0.5, 0);

  [-9.8, -3.2, 3.2, 9.8].forEach((px) => {
    makeBox(0.26, totalH + 0.3, 0.26, 0x334155, px, totalH * 0.5, 4.32);
    makeBox(0.26, totalH + 0.3, 0.26, 0x334155, px, totalH * 0.5, -4.32);
  });

  [1, 2, 3].forEach((f) => {
    const fy = FLOOR_Y[f];
    [-6.4, 0, 6.4].forEach((wx) => {
      const winMat = new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        emissive: 0xe0f2fe,
        emissiveIntensity: 0.45,
        roughness: 0.1,
      });
      buildingWinMats.push(winMat);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.55, 0.12), winMat);
      pane.position.set(wx, fy + 1.65, -4.28);
      scene.add(pane);
      makeBox(3.9, 0.08, 0.2, 0x334155, wx, fy + 2.45, -4.26);
      makeBox(3.9, 0.08, 0.2, 0x334155, wx, fy + 0.85, -4.26);
    });
  });

  [2, 3].forEach((f) => {
    const fy = FLOOR_Y[f];
    [-3.2, 3.2].forEach((px) => {
      makeBox(0.1, 2.3, 5.4, 0x94a3b8, px, fy + 1.15, -1.6, { transparent: true, opacity: 0.25, castShadow: false });
      makeBox(0.1, 0.08, 5.4, 0x1e293b, px, fy + 2.32, -1.6);
    });
  });

  const roofY = totalH;
  makeBox(bWidth + 0.4, 0.34, bDepth + 0.4, 0x334155, 0, roofY + 0.17, 0);
  makeBox(bWidth + 0.4, 0.42, 0.24, 0x475569, 0, roofY + 0.52, -4.45);
  makeBox(0.24, 0.42, bDepth + 0.4, 0x475569, -9.88, roofY + 0.52, 0);
  makeBox(0.24, 0.42, bDepth + 0.4, 0x475569, 9.88, roofY + 0.52, 0);
  makeBox(bWidth + 0.4, 0.24, 0.26, 0x1e293b, 0, roofY + 0.25, 4.45);

  makeBox(8.6, 1.55, 0.28, 0x0f172a, 0, roofY + 1.25, -2.8);
  makeBox(8.3, 1.32, 0.04, 0xffffff, 0, roofY + 1.25, -2.64, { map: makeRoofSignTexture(), emissive: 0x38bdf8, emissiveIntensity: 0.25, castShadow: false });
  makeBox(2.0, 0.85, 1.4, 0x64748b, -6.5, roofY + 0.72, -1.5);
  makeBox(1.6, 0.65, 1.1, 0x475569, -6.5, roofY + 0.82, 1.2);
  makeBox(0.1, 1.9, 0.1, 0x94a3b8, 7.6, roofY + 1.2, -2.6);
  makeBox(0.22, 0.22, 0.22, 0xef4444, 7.6, roofY + 2.2, -2.6, { emissive: 0xef4444, emissiveIntensity: 0.9 });
  addPlant(6.0, roofY + 0.34, 2.2, 0.95);
  addPlant(7.8, roofY + 0.34, 2.2, 0.95);

  // External Panoramic Glass Elevator Shaft + Sliding Glass Doors per floor
  makeBox(1.85, 0.25, 2.2, 0x334155, ELEV_CAB_X, -0.1, ELEV_Z);
  makeBox(1.85, 0.28, 2.2, 0x334155, ELEV_CAB_X, roofY + 0.2, ELEV_Z);
  [-0.86, 0.86].forEach((ox) => {
    [-1.0, 1.0].forEach((oz) => {
      makeBox(0.1, totalH + 0.3, 0.1, 0x1e293b, ELEV_CAB_X + ox, totalH * 0.5, ELEV_Z + oz);
    });
  });
  makeBox(1.68, totalH, 1.96, 0xbae6fd, ELEV_CAB_X, totalH * 0.5, ELEV_Z, { transparent: true, opacity: 0.14, castShadow: false });

  [1, 2, 3].forEach((f) => {
    const fy = FLOOR_Y[f];
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, roughness: 0.15 });
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.2, 0.68), doorMat);
    doorL.position.set(9.76, fy + 1.15, ELEV_Z - 0.35);
    const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.2, 0.68), doorMat);
    doorR.position.set(9.76, fy + 1.15, ELEV_Z + 0.35);
    scene.add(doorL, doorR);
    elevDoors[f] = { left: doorL, right: doorR, open: 0 };
  });

  elevatorCabMesh = new THREE.Group();
  elevatorCabMesh.position.set(ELEV_CAB_X, FLOOR_Y[2], ELEV_Z);
  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 1.65), new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.3 }));
  cabFloor.position.y = 0.06;
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.1, 1.65), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
  cabRoof.position.y = 2.2;
  const cabLight = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.9), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 0.8 }));
  cabLight.position.y = 2.13;
  elevatorCabMesh.add(cabFloor, cabRoof, cabLight);
  scene.add(elevatorCabMesh);

  for (const [roomName, cfg] of Object.entries(ROOMS)) {
    const [w, d] = cfg.size;
    if (roomName !== "Pantry & Lounge") {
      makeBox(w - 0.8, 0.03, d - 0.8, cfg.color, cfg.x, cfg.y + 0.05, cfg.z, {
        roughness: 0.92, opacity: 0.22, transparent: true, castShadow: false,
      });
    }
    const el = document.createElement("div");
    el.className = "room-tag";
    el.innerHTML = `<i class="dot" style="background:#${cfg.color.toString(16).padStart(6, "0")}"></i>LT.${cfg.floor} · ${roomName}`;
    labelsLayer.appendChild(el);
    roomLabels.push({ el, pos: new THREE.Vector3(cfg.x, cfg.y + 0.22, cfg.z + d * 0.42) });
  }

  Object.entries(DESK_SPOTS).forEach(([, spot]) => {
    const accent = ROOMS[spot.room]?.color ?? 0x3b82f6;
    const tex = makeScreenTexture(`#${accent.toString(16).padStart(6, "0")}`);
    addWorkstation(spot.x, spot.y, spot.z, accent, tex, true);
  });
  addWorkstation(-4.7, FLOOR_Y[2], -1.4, 0x06b6d4, makeScreenTexture("#06b6d4"), false);
  addWorkstation(-4.6, FLOOR_Y[3], -1.4, 0x2563eb, makeScreenTexture("#3b82f6"), false);

  makeBox(2.8, 1.3, 0.06, 0x475569, 0, FLOOR_Y[3] + 1.55, -4.16);
  makeBox(2.68, 1.18, 0.02, 0xffffff, 0, FLOOR_Y[3] + 1.55, -4.12, { map: makeWhiteboardTexture(), castShadow: false });
  addBookshelf(-8.8, FLOOR_Y[3], -3.0, Math.PI / 2);

  const clockRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.4, 0.06, 20),
    new THREE.MeshStandardMaterial({ color: 0x1e293b })
  );
  clockRim.rotation.z = Math.PI / 2;
  clockRim.position.set(-9.62, FLOOR_Y[3] + 2.0, -0.5);
  scene.add(clockRim);
  const clockFace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 0.07, 20),
    new THREE.MeshStandardMaterial({ color: 0xffffff })
  );
  clockFace.rotation.z = Math.PI / 2;
  clockFace.position.set(-9.61, FLOOR_Y[3] + 2.0, -0.5);
  scene.add(clockFace);
  clockMinuteHand = makeBox(0.02, 0.22, 0.02, 0x0f172a, -9.56, FLOOR_Y[3] + 2.08, -0.5, { castShadow: false });

  addBookshelf(-8.8, FLOOR_Y[2], -3.0, Math.PI / 2);
  addBookshelf(8.8, FLOOR_Y[2], -2.8, -Math.PI / 2);

  makeBox(0.06, 0.9, 0.06, 0x1e293b, 1.4, FLOOR_Y[2] + 1.15, -2.5);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.03, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 0.7 })
  );
  ring.position.set(1.4, FLOOR_Y[2] + 1.7, -2.5);
  scene.add(ring);

  makeBox(0.95, 0.82, 0.65, 0xe2e8f0, 8.6, FLOOR_Y[2] + 0.41, -0.4);
  makeBox(0.75, 0.16, 0.52, 0x334155, 8.6, FLOOR_Y[2] + 0.88, -0.4);

  // Lantai 1: Pantry, Espresso Machine + Rising 3D Steam Puffs, Lounge Sofa, Ping-Pong
  makeBox(3.2, 0.92, 0.9, 0xf8fafc, -6.0, FLOOR_Y[1] + 0.46, -1.1, { roughness: 0.3 });
  makeBox(3.3, 0.08, 0.98, 0x334155, -6.0, FLOOR_Y[1] + 0.95, -1.1);
  makeBox(0.55, 0.48, 0.42, 0x1e293b, -6.6, FLOOR_Y[1] + 1.22, -1.1, { metalness: 0.5 });
  makeBox(0.4, 0.08, 0.04, 0xf59e0b, -6.6, FLOOR_Y[1] + 1.32, -0.88, { emissive: 0xf59e0b, emissiveIntensity: 0.7 });
  for (let i = 0; i < 4; i++) {
    const puffMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 });
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), puffMat);
    puff.position.set(-6.6, FLOOR_Y[1] + 1.56 + i * 0.22, -1.1);
    scene.add(puff);
    coffeeSteam.push({ mesh: puff, phase: i * 0.25 });
  }

  makeBox(0.55, 0.95, 0.55, 0xe2e8f0, -8.3, FLOOR_Y[1] + 0.48, -1.1);
  const jug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.45, 14),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 })
  );
  jug.position.set(-8.3, FLOOR_Y[1] + 1.18, -1.1);
  scene.add(jug);

  makeBox(3.1, 0.38, 1.0, 0x1d4ed8, 0.0, FLOOR_Y[1] + 0.21, -0.95, { roughness: 0.85 });
  makeBox(3.1, 0.52, 0.22, 0x1e40af, 0.0, FLOOR_Y[1] + 0.56, -1.35, { roughness: 0.85 });
  makeBox(0.42, 0.3, 0.18, 0xfbbf24, -0.9, FLOOR_Y[1] + 0.52, -1.12);
  makeBox(0.42, 0.3, 0.18, 0xf472b6, 0.9, FLOOR_Y[1] + 0.52, -1.12);
  makeBox(1.5, 0.06, 0.78, 0x92400e, 0.0, FLOOR_Y[1] + 0.42, 0.5);
  makeBox(1.3, 0.36, 0.6, 0x78350f, 0.0, FLOOR_Y[1] + 0.2, 0.5);

  const pouf1 = new THREE.Mesh(new THREE.SphereGeometry(0.44, 16, 12), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.85 }));
  pouf1.scale.set(1.15, 0.62, 1.15);
  pouf1.position.set(-2.1, FLOOR_Y[1] + 0.27, 0.7);
  scene.add(pouf1);
  const pouf2 = new THREE.Mesh(new THREE.SphereGeometry(0.44, 16, 12), new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.85 }));
  pouf2.scale.set(1.15, 0.62, 1.15);
  pouf2.position.set(2.1, FLOOR_Y[1] + 0.27, 0.7);
  scene.add(pouf2);

  makeBox(2.4, 0.1, 1.4, 0x15803d, 5.7, FLOOR_Y[1] + 0.78, 0.4);
  makeBox(2.3, 0.02, 0.02, 0xffffff, 5.7, FLOOR_Y[1] + 0.84, 0.4, { castShadow: false });
  makeBox(0.05, 0.2, 1.42, 0xf1f5f9, 5.7, FLOOR_Y[1] + 0.88, 0.4);
  makeBox(0.1, 0.76, 0.1, 0x1e293b, 4.7, FLOOR_Y[1] + 0.38, -0.15);
  makeBox(0.1, 0.76, 0.1, 0x1e293b, 6.7, FLOOR_Y[1] + 0.38, 0.95);
  pingPongBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.3 })
  );
  pingPongBall.position.set(5.7, FLOOR_Y[1] + 1.0, 0.4);
  scene.add(pingPongBall);

  addPlant(-2.6, FLOOR_Y[3], -3.6, 1.0);
  addPlant(2.6, FLOOR_Y[3], -3.6, 1.0);
  addPlant(-9.1, FLOOR_Y[2], 3.5, 0.9);
  addPlant(8.8, FLOOR_Y[2], 3.5, 0.9);
  addPlant(-9.1, FLOOR_Y[1], 3.5, 1.0);
  addPlant(8.8, FLOOR_Y[1], 3.5, 1.0);
}
buildMultiStoryBuilding();

// -------------------- Articulated Human-Like 3D Avatars --------------------
const activeBeams = [];

function createHumanAvatar(agent) {
  const av = agent.avatar || {};
  const isFemale = agent.gender === "female";
  const skinColor = av.skin || "#e5b288";
  const hairColor = av.hair || "#1e293b";
  const outfitColor = av.outfit || agent.color || "#3b82f6";
  const pantsColor = av.pants || "#1e293b";
  const hairStyle = av.hairStyle || (isFemale ? "ponytail" : "short_fade");
  const accessory = av.accessory || "none";

  const root = new THREE.Group();
  root.userData.agentId = agent.id;

  const selectionRing = new THREE.Mesh(
    new THREE.RingGeometry(0.36, 0.5, 24),
    new THREE.MeshBasicMaterial({ color: 0x818cf8, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  );
  selectionRing.rotation.x = -Math.PI / 2;
  selectionRing.position.y = 0.08;
  selectionRing.visible = false;
  root.add(selectionRing);

  const pelvis = new THREE.Group();
  pelvis.position.y = 0.86;
  root.add(pelvis);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.65 });
  const outfitMat = new THREE.MeshStandardMaterial({ color: outfitColor, roughness: 0.55 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.6 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75 });

  const hipGeo = isFemale
    ? new THREE.CylinderGeometry(0.17, 0.21, 0.18, 12)
    : new THREE.BoxGeometry(0.36, 0.16, 0.22);
  const hips = new THREE.Mesh(hipGeo, pantsMat);
  hips.castShadow = true;
  pelvis.add(hips);

  const torso = new THREE.Group();
  torso.position.y = 0.08;
  pelvis.add(torso);

  const shoulderW = isFemale ? 0.36 : 0.44;
  const waistW = isFemale ? 0.28 : 0.36;
  const chestGeo = new THREE.CylinderGeometry(shoulderW * 0.5, waistW * 0.5, 0.46, 12);
  const chest = new THREE.Mesh(chestGeo, outfitMat);
  chest.scale.set(1.05, 1, 0.68);
  chest.position.y = 0.23;
  chest.castShadow = true;
  torso.add(chest);

  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.10, 0.12, 0.06, 10),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
  );
  collar.position.set(0, 0.45, 0);
  torso.add(collar);

  if (accessory === "badge") {
    const badge = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.11, 0.02),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc })
    );
    badge.position.set(0.09, 0.28, 0.14);
    torso.add(badge);
  }

  const headPivot = new THREE.Group();
  headPivot.position.y = 0.48;
  torso.add(headPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.1, 10), skinMat);
  neck.position.y = 0.04;
  headPivot.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 16), skinMat);
  head.scale.set(0.95, 1.06, 0.98);
  head.position.y = 0.22;
  head.castShadow = true;
  headPivot.add(head);

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 });
  [-0.065, 0.065].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeMat);
    eye.position.set(ex, 0.23, 0.175);
    headPivot.add(eye);
  });

  if (hairStyle === "hijab") {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.215, 18, 16), hairMat);
    hood.position.set(0, 0.23, -0.02);
    headPivot.add(hood);
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.26, 14), hairMat);
    drape.position.set(0, 0.05, -0.02);
    headPivot.add(drape);
  } else if (hairStyle === "bob") {
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.205, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.65), hairMat);
    top.position.set(0, 0.24, -0.015);
    headPivot.add(top);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.22), hairMat);
    back.position.set(0, 0.17, -0.09);
    headPivot.add(back);
  } else if (hairStyle === "ponytail") {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.202, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    cap.position.set(0, 0.24, -0.01);
    headPivot.add(cap);
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.18, 6, 10), hairMat);
    tail.rotation.x = 0.45;
    tail.position.set(0, 0.17, -0.23);
    headPivot.add(tail);
  } else if (hairStyle === "pompadour") {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
    base.position.set(0, 0.24, -0.02);
    headPivot.add(base);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.22), hairMat);
    crest.position.set(0, 0.39, 0.05);
    headPivot.add(crest);
  } else {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
    cap.position.set(0, 0.24, -0.015);
    headPivot.add(cap);
  }

  if (accessory === "glasses" || accessory === "round_glasses") {
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7 });
    [-0.068, 0.068].forEach((gx) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 14), glassMat);
      rim.position.set(gx, 0.23, 0.19);
      headPivot.add(rim);
    });
  } else if (accessory === "headset" || accessory === "mic_headset") {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 8, 18, Math.PI), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
    band.position.y = 0.24;
    headPivot.add(band);
    [-0.21, 0.21].forEach((ex) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 10), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
      cup.rotation.z = Math.PI / 2;
      cup.position.set(ex, 0.22, 0);
      headPivot.add(cup);
    });
  }

  function buildArm(side) {
    const sx = side * (shoulderW * 0.5 + 0.065);
    const shoulder = new THREE.Group();
    shoulder.position.set(sx, 0.42, 0);
    torso.add(shoulder);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.18, 6, 10), outfitMat);
    upper.position.y = -0.12;
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -0.24;
    shoulder.add(elbow);

    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.17, 6, 10), skinMat);
    fore.position.y = -0.11;
    fore.castShadow = true;
    elbow.add(fore);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), skinMat);
    hand.position.y = -0.23;
    elbow.add(hand);

    return { shoulder, elbow, hand };
  }
  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  const coffeeCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.04, 0.10, 10),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
  );
  coffeeCup.position.set(0, -0.25, 0.04);
  coffeeCup.visible = false;
  rightArm.elbow.add(coffeeCup);

  const paddle = new THREE.Group();
  const pBlade = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 12), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
  pBlade.rotation.x = Math.PI / 2;
  pBlade.position.set(0, -0.32, 0.06);
  paddle.add(pBlade);
  paddle.visible = false;
  rightArm.elbow.add(paddle);

  function buildLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.10, -0.04, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.24, 6, 10), pantsMat);
    thigh.position.y = -0.18;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.36;
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.24, 6, 10), pantsMat);
    shin.position.y = -0.18;
    shin.castShadow = true;
    knee.add(shin);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.22), shoeMat);
    shoe.position.set(0, -0.36, 0.04);
    knee.add(shoe);

    return { hip, knee };
  }
  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  return { root, selectionRing, pelvis, torso, headPivot, leftArm, rightArm, leftLeg, rightLeg, coffeeCup, paddle };
}

// -------------------- Multi-Floor Elevator Pathfinding --------------------
function computeWaypoints(fromPos, toSpot) {
  const pts = [];
  const sameFloor = Math.abs(fromPos.y - toSpot.y) < 0.5;
  if (sameFloor) {
    if (Math.hypot(toSpot.x - fromPos.x, toSpot.z - fromPos.z) < 2.5) {
      pts.push({ pos: new THREE.Vector3(toSpot.x, toSpot.y, toSpot.z), elev: false });
      return pts;
    }
    pts.push({ pos: new THREE.Vector3(fromPos.x, fromPos.y, CORRIDOR_Z), elev: false });
    pts.push({ pos: new THREE.Vector3(toSpot.x, toSpot.y, CORRIDOR_Z), elev: false });
    pts.push({ pos: new THREE.Vector3(toSpot.x, toSpot.y, toSpot.z), elev: false });
    return pts;
  }

  const srcY = Math.round(fromPos.y / FLOOR_H) * FLOOR_H;
  pts.push({ pos: new THREE.Vector3(fromPos.x, srcY, CORRIDOR_Z), elev: false });
  pts.push({ pos: new THREE.Vector3(ELEV_LOBBY_X, srcY, ELEV_Z), elev: false });
  pts.push({ pos: new THREE.Vector3(ELEV_CAB_X, srcY, ELEV_Z), elev: true });
  pts.push({ pos: new THREE.Vector3(ELEV_CAB_X, toSpot.y, ELEV_Z), elev: true });
  pts.push({ pos: new THREE.Vector3(ELEV_LOBBY_X, toSpot.y, ELEV_Z), elev: false });
  pts.push({ pos: new THREE.Vector3(toSpot.x, toSpot.y, CORRIDOR_Z), elev: false });
  pts.push({ pos: new THREE.Vector3(toSpot.x, toSpot.y, toSpot.z), elev: false });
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
      scene.remove(ch.rig.root);
      ch.hudEl.remove();
      characterMap.delete(id);
    }
  }

  agents.forEach((ag, idx) => {
    const spot = getTargetSpot(ag, idx);
    let ch = characterMap.get(ag.id);
    if (!ch) {
      const rig = createHumanAvatar(ag);
      rig.root.position.set(spot.x, spot.y, spot.z);
      rig.root.rotation.y = spot.rotY ?? 0;
      scene.add(rig.root);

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
        rig,
        hudEl,
        bubbleEl,
        dotEl,
        nameSpan,
        roleSpan,
        waypoints: [],
        finalDest: new THREE.Vector3(spot.x, spot.y, spot.z),
        targetRot: spot.rotY ?? 0,
        phase: idx * 1.4,
        data: ag,
      };
      characterMap.set(ag.id, ch);
    } else {
      const titleParts = (ag.fullTitle || ag.name).split("·");
      ch.nameSpan.textContent = ag.name;
      ch.roleSpan.textContent = titleParts[1] ? `·${titleParts[1]}` : "";
      const destChanged =
        Math.abs(ch.finalDest.x - spot.x) > 0.15 ||
        Math.abs(ch.finalDest.y - spot.y) > 0.15 ||
        Math.abs(ch.finalDest.z - spot.z) > 0.15;
      if (destChanged) {
        ch.finalDest.set(spot.x, spot.y, spot.z);
        ch.waypoints = computeWaypoints(ch.rig.root.position, spot);
      }
      ch.targetRot = spot.rotY ?? 0;
      ch.data = ag;
    }

    const isSelected = ag.id === selectedId;
    ch.rig.selectionRing.visible = isSelected;
    ch.hudEl.classList.toggle("selected", isSelected);
    ch.dotEl.style.background = STATE_COLORS[ag.state] || "#94a3b8";
    ch.bubbleEl.textContent = ag.thoughtBubble || STATE_LABELS[ag.state] || "Aktif";
    ch.bubbleEl.style.display = (ag.state === "working" || ag.state === "chatting" || isSelected) ? "block" : "none";
  });
}

function spawnBeam(fromId, toId, type) {
  const src = characterMap.get(fromId);
  const dst = characterMap.get(toId);
  if (!src || !dst || src === dst) return;

  const p1 = src.rig.root.position.clone().add(new THREE.Vector3(0, 1.45, 0));
  const p2 = dst.rig.root.position.clone().add(new THREE.Vector3(0, 1.45, 0));
  const mid = p1.clone().lerp(p2, 0.5);
  mid.y += 1.6;
  mid.z += 1.2;

  const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
  const pts = curve.getPoints(30);
  const color = type === "reply" ? 0x22c55e : (type === "delegate" ? 0x38bdf8 : 0xf59e0b);

  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85 })
  );
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 12),
    new THREE.MeshBasicMaterial({ color })
  );
  scene.add(line, orb);
  activeBeams.push({ line, orb, curve, progress: 0 });
}

controller = createOfficeController({
  themeLabel: "3D Studio",
  syncAgents,
  spawnBeam,
  focusAgent: (id) => {
    const ch = characterMap.get(id);
    if (ch) {
      const p = ch.rig.root.position;
      setCameraGoal(p.x, p.y + 1.2, p.z, 0.25, 1.12, 16.0);
    }
  },
  onDrawerToggle: () => updateCamera(),
});

// -------------------- Smooth Multi-Floor Animation Loop --------------------
const clock = new THREE.Clock();
const tmpVec = new THREE.Vector3();

function damp(curr, target, lambda, dt) {
  return THREE.MathUtils.lerp(curr, target, 1 - Math.exp(-lambda * dt));
}

function shortAngleLerp(curr, target, lambda, dt) {
  let diff = ((target - curr + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return curr + diff * (1 - Math.exp(-lambda * dt));
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  if (camCtrl.goal) {
    const g = camCtrl.goal;
    camCtrl.target.lerp(g.target, 1 - Math.exp(-6 * dt));
    camCtrl.theta = shortAngleLerp(camCtrl.theta, g.theta, 6, dt);
    camCtrl.phi = damp(camCtrl.phi, g.phi, 6, dt);
    camCtrl.radius = damp(camCtrl.radius, g.radius, 6, dt);
    updateCamera();
    if (
      camCtrl.target.distanceTo(g.target) < 0.04 &&
      Math.abs(camCtrl.radius - g.radius) < 0.08
    ) {
      camCtrl.goal = null;
    }
  }

  // Move street cars along front avenue
  streetCars.forEach((sc) => {
    sc.x += sc.speed * sc.dir * dt;
    if (sc.dir > 0 && sc.x > 34) sc.x = -34;
    if (sc.dir < 0 && sc.x < -34) sc.x = 34;
    sc.group.position.x = sc.x;
  });

  // Animate rising coffee steam puffs
  coffeeSteam.forEach((st) => {
    const prog = (t * 0.65 + st.phase) % 1;
    st.mesh.position.y = FLOOR_Y[1] + 1.54 + prog * 0.78;
    st.mesh.position.x = -6.6 + Math.sin(t * 2.5 + st.phase * 6) * 0.06;
    const sc = 0.7 + prog * 0.9;
    st.mesh.scale.set(sc, sc, sc);
    st.mesh.material.opacity = (1 - prog) * 0.52;
  });

  if (pingPongBall) {
    pingPongBall.position.x = 5.7 + Math.sin(t * 4.2) * 0.92;
    pingPongBall.position.y = FLOOR_Y[1] + 0.92 + Math.abs(Math.sin(t * 8.4)) * 0.28;
    pingPongBall.position.z = 0.4 + Math.cos(t * 2.1) * 0.25;
  }
  if (clockMinuteHand) {
    clockMinuteHand.rotation.x = t * 0.2;
  }

  let walkingCount = 0;
  let elevRiderY = null;
  const doorActivity = { 1: false, 2: false, 3: false };

  for (const ch of characterMap.values()) {
    const r = ch.rig;
    const st = ch.data.state;

    let isWalking = false;
    let inElevator = false;
    if (ch.waypoints.length > 0) {
      const wpObj = ch.waypoints[0];
      const wp = wpObj.pos;
      const dx = wp.x - r.root.position.x;
      const dy = wp.y - r.root.position.y;
      const dz = wp.z - r.root.position.z;
      const dist = Math.hypot(dx, dy, dz);
      const speed = wpObj.elev ? 3.8 : 2.8;
      if (dist > 0.08) {
        isWalking = !wpObj.elev || Math.abs(dy) < 0.2;
        inElevator = wpObj.elev && Math.abs(dy) >= 0.2;
        walkingCount += 1;
        const step = Math.min(dist, speed * dt);
        r.root.position.x += (dx / dist) * step;
        r.root.position.y += (dy / dist) * step;
        r.root.position.z += (dz / dist) * step;
        if (inElevator) {
          elevRiderY = r.root.position.y;
          r.root.rotation.y = shortAngleLerp(r.root.rotation.y, 0, 10, dt);
        } else if (Math.hypot(dx, dz) > 0.05) {
          const moveYaw = Math.atan2(dx, dz);
          r.root.rotation.y = shortAngleLerp(r.root.rotation.y, moveYaw, 10, dt);
        }
      } else {
        r.root.position.copy(wp);
        ch.waypoints.shift();
        if (ch.waypoints.length > 0) isWalking = true;
      }

      [1, 2, 3].forEach((f) => {
        if (r.root.position.x > 7.4 && Math.abs(r.root.position.y - FLOOR_Y[f]) < 0.5) {
          doorActivity[f] = true;
        }
      });
    }

    let pelvisY = 0.86;
    let torsoPitch = 0;
    let torsoYaw = 0;
    let headYaw = 0;
    let headPitch = 0;
    let lHipX = 0, rHipX = 0, lKneeX = 0, rKneeX = 0;
    let lShX = 0, rShX = 0, lElbX = -0.15, rElbX = -0.15;
    let lShZ = 0.08, rShZ = -0.08;

    r.coffeeCup.visible = !isWalking && !inElevator && st === "coffee";
    r.paddle.visible = !isWalking && !inElevator && st === "gaming";

    if (inElevator) {
      pelvisY = 0.86;
      lShX = -0.05; rShX = -0.05;
      headYaw = Math.sin(t * 1.2 + ch.phase) * 0.12;
    } else if (isWalking) {
      const stride = t * 7.5 + ch.phase;
      const sw = Math.sin(stride);
      pelvisY = 0.86 + Math.abs(Math.cos(stride)) * 0.04;
      torsoPitch = 0.07;
      torsoYaw = -sw * 0.08;
      lHipX = -sw * 0.48;
      rHipX = sw * 0.48;
      lKneeX = Math.max(0, sw * 0.65);
      rKneeX = Math.max(0, -sw * 0.65);
      lShX = sw * 0.42;
      rShX = -sw * 0.42;
      lElbX = -0.45 - Math.max(0, -sw) * 0.25;
      rElbX = -0.45 - Math.max(0, sw) * 0.25;
    } else {
      r.root.rotation.y = shortAngleLerp(r.root.rotation.y, ch.targetRot, 8, dt);

      if (st === "working") {
        pelvisY = 0.56;
        torsoPitch = 0.14 + Math.sin(t * 2.2 + ch.phase) * 0.02;
        lHipX = -1.42; rHipX = -1.42;
        lKneeX = 1.44; rKneeX = 1.44;
        lShX = -0.58 + Math.sin(t * 11 + ch.phase) * 0.06;
        rShX = -0.58 + Math.cos(t * 11 + ch.phase) * 0.06;
        lElbX = -0.82 + Math.sin(t * 14 + ch.phase) * 0.14;
        rElbX = -0.82 + Math.cos(t * 14 + ch.phase) * 0.14;
        headYaw = Math.sin(t * 0.9 + ch.phase) * 0.18;
        headPitch = 0.08;
      } else if (st === "rest") {
        pelvisY = 0.52;
        torsoPitch = -0.10 + Math.sin(t * 1.4 + ch.phase) * 0.02;
        lHipX = -1.35; rHipX = -1.35;
        lKneeX = 1.25; rKneeX = 1.25;
        lShX = -0.25; rShX = -0.25;
        lElbX = -0.55; rElbX = -0.55;
        headYaw = Math.sin(t * 0.6 + ch.phase) * 0.22;
      } else if (st === "chatting") {
        pelvisY = 0.86 + Math.sin(t * 2.4 + ch.phase) * 0.012;
        torsoYaw = Math.sin(t * 1.1 + ch.phase) * 0.12;
        headPitch = Math.sin(t * 3.5 + ch.phase) * 0.08;
        headYaw = Math.sin(t * 1.5 + ch.phase) * 0.15;
        lShX = -0.35 + Math.sin(t * 3.8 + ch.phase) * 0.22;
        rShX = -0.45 + Math.cos(t * 4.1 + ch.phase) * 0.26;
        lElbX = -0.75 + Math.sin(t * 4.5 + ch.phase) * 0.2;
        rElbX = -0.85 + Math.cos(t * 4.8 + ch.phase) * 0.25;
      } else if (st === "coffee") {
        const sipCycle = Math.max(0, Math.sin(t * 1.3 + ch.phase));
        pelvisY = 0.86 + Math.sin(t * 1.8 + ch.phase) * 0.01;
        lShX = -0.1; lElbX = -0.3;
        rShX = -0.42 - sipCycle * 0.45;
        rElbX = -0.85 - sipCycle * 0.45;
        headPitch = sipCycle * 0.12;
      } else if (st === "gaming") {
        const swing = Math.sin(t * 4.2 + ch.phase);
        pelvisY = 0.82 + Math.abs(swing) * 0.03;
        torsoPitch = 0.16;
        torsoYaw = swing * 0.28;
        lHipX = -0.18; rHipX = 0.18;
        lKneeX = 0.25; rKneeX = 0.25;
        rShX = -0.55 + swing * 0.65;
        rElbX = -0.75 - Math.abs(swing) * 0.35;
        rShZ = -0.25;
        lShX = -0.3; lElbX = -0.5;
      }
    }

    const k = 10;
    r.pelvis.position.y = damp(r.pelvis.position.y, pelvisY, k, dt);
    r.torso.rotation.x = damp(r.torso.rotation.x, torsoPitch, k, dt);
    r.torso.rotation.y = damp(r.torso.rotation.y, torsoYaw, k, dt);
    r.headPivot.rotation.y = damp(r.headPivot.rotation.y, headYaw, k, dt);
    r.headPivot.rotation.x = damp(r.headPivot.rotation.x, headPitch, k, dt);

    r.leftLeg.hip.rotation.x = damp(r.leftLeg.hip.rotation.x, lHipX, k, dt);
    r.rightLeg.hip.rotation.x = damp(r.rightLeg.hip.rotation.x, rHipX, k, dt);
    r.leftLeg.knee.rotation.x = damp(r.leftLeg.knee.rotation.x, lKneeX, k, dt);
    r.rightLeg.knee.rotation.x = damp(r.rightLeg.knee.rotation.x, rKneeX, k, dt);

    r.leftArm.shoulder.rotation.x = damp(r.leftArm.shoulder.rotation.x, lShX, k, dt);
    r.rightArm.shoulder.rotation.x = damp(r.rightArm.shoulder.rotation.x, rShX, k, dt);
    r.leftArm.shoulder.rotation.z = damp(r.leftArm.shoulder.rotation.z, lShZ, k, dt);
    r.rightArm.shoulder.rotation.z = damp(r.rightArm.shoulder.rotation.z, rShZ, k, dt);
    r.leftArm.elbow.rotation.x = damp(r.leftArm.elbow.rotation.x, lElbX, k, dt);
    r.rightArm.elbow.rotation.x = damp(r.rightArm.elbow.rotation.x, rElbX, k, dt);
  }

  if (elevatorCabMesh) {
    const targetElevY = elevRiderY !== null ? elevRiderY : FLOOR_Y[2];
    elevatorCabMesh.position.y = damp(elevatorCabMesh.position.y, targetElevY, 6, dt);
    [1, 2, 3].forEach((f) => {
      const ed = elevDoors[f];
      if (!ed) return;
      const cabHere = Math.abs(elevatorCabMesh.position.y - FLOOR_Y[f]) < 0.45;
      const targetOpen = doorActivity[f] && cabHere ? 1 : 0;
      ed.open = damp(ed.open, targetOpen, 8, dt);
      ed.left.position.z = ELEV_Z - 0.35 - ed.open * 0.55;
      ed.right.position.z = ELEV_Z + 0.35 + ed.open * 0.55;
    });
  }

  const walkEl = document.getElementById("cnt-walking");
  if (walkEl && walkingCount > 0) walkEl.textContent = String(walkingCount);

  const placedPills = [];
  for (const ch of characterMap.values()) {
    const r = ch.rig;
    tmpVec.set(r.root.position.x, r.root.position.y + r.pelvis.position.y + 0.86, r.root.position.z).project(camera);
    if (tmpVec.z >= 1) {
      ch.hudEl.style.display = "none";
      continue;
    }
    let sx = (tmpVec.x * 0.5 + 0.5) * window.innerWidth;
    let sy = (-tmpVec.y * 0.5 + 0.5) * window.innerHeight;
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

  for (const rl of roomLabels) {
    tmpVec.copy(rl.pos).project(camera);
    rl.el.style.display = tmpVec.z < 1 ? "flex" : "none";
    rl.el.style.left = `${(tmpVec.x * 0.5 + 0.5) * window.innerWidth}px`;
    rl.el.style.top = `${(-tmpVec.y * 0.5 + 0.5) * window.innerHeight}px`;
  }

  for (let i = activeBeams.length - 1; i >= 0; i--) {
    const b = activeBeams[i];
    b.progress += dt * 1.1;
    if (b.progress >= 1) {
      scene.remove(b.line, b.orb);
      b.line.geometry.dispose();
      b.line.material.dispose();
      b.orb.geometry.dispose();
      b.orb.material.dispose();
      activeBeams.splice(i, 1);
    } else {
      b.curve.getPoint(b.progress, b.orb.position);
      b.line.material.opacity = Math.max(0, (1 - b.progress) * 0.88);
    }
  }

  renderer.render(scene, camera);
}
animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  applyCameraViewOffset();
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

controller.startLiveMode();
