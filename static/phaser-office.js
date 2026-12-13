/**
 * Antigravity Corp — Phaser 3 + LDtk + Aseprite 2D Pixel Art Office Engine
 * Loads editable level geometry & entities from static/assets/office.ldtk,
 * animated Aseprite sprite sheets (characters.json, props.json, emotes.json),
 * and connects live SSE / Replay / Demo telemetry from shared-ui.js.
 */
import { STATE_LABELS, STATE_COLORS, createOfficeController } from "./shared-ui.js";

const Phaser = window.Phaser;

const WORLD_W = 1280;
const WORLD_H = 736;

const FLOOR_HALL_Y = {
  3: 216,
  2: 376,
  1: 536,
};
const ELEV_X = 992;

const TEAM_PERSONA = {
  "koordinator": "budi",
  "tim-ngoding": "raka",
  "tim-desain": "nadia",
  "tim-riset": "sari",
  "tim-konten": "dimas",
  "tim-kantor": "ayu",
};
const SUB_PERSONAS = ["fajar", "intan", "reza", "putri", "hendra", "maya"];

function personaForAgent(ag) {
  if (TEAM_PERSONA[ag.id]) return TEAM_PERSONA[ag.id];
  const key = `${ag.id}:${ag.name || ""}`;
  let h = 0;
  for (let i = 0; i < key.length; i++) h += key.charCodeAt(i);
  return SUB_PERSONAS[h % SUB_PERSONAS.length];
}

function fieldDict(fieldInstances) {
  const out = {};
  for (const f of fieldInstances || []) {
    out[f.__identifier] = f.__value;
  }
  return out;
}

function floorFromY(y) {
  if (y < 288) return 3;
  if (y < 448) return 2;
  return 1;
}

// -------------------- Social Lines & State --------------------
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

// -------------------- Main Phaser 3 Office Scene --------------------
class OfficeScene extends Phaser.Scene {
  constructor() {
    super("OfficeScene");
    this.sceneReady = false;
    this.isNight = false;
    this.deskSpots = {};
    this.subagentSlots = [];
    this.loungeSpots = { coffee: [], rest: [], gaming: [] };
    this.characterMap = new Map();
    this.activeBeams = [];
    this.pairGreetCooldowns = new Map();
    this.globalNextMeetingAt = 0;
    this.nextLoungeBanterAt = 3.5;
    this.pendingAgents = null;
    this.pendingSelectedId = null;
    this.camGoal = null;
    this.elevCabY = FLOOR_HALL_Y[2];
    this.elevDoors = { 1: 0, 2: 0, 3: 0 };
    this.clouds = [];
    this.cars = [];
    this.stars = [];
  }

  preload() {
    this.load.json("ldtk", "/static/assets/office.ldtk");
    this.load.spritesheet("tileset", "/static/assets/tileset.png", { frameWidth: 32, frameHeight: 32 });
    this.load.aseprite("props", "/static/assets/props.png", "/static/assets/props.json");
    this.load.aseprite("characters", "/static/assets/characters.png", "/static/assets/characters.json");
    this.load.aseprite("emotes", "/static/assets/emotes.png", "/static/assets/emotes.json");
  }

  create() {
    this.anims.createFromAseprite("props");
    this.anims.createFromAseprite("characters");
    this.anims.createFromAseprite("emotes");

    const ldtk = this.cache.json.get("ldtk");
    const level = ldtk.levels[0];

    // 1. Stepped Sunset / Night Sky + City Skyline Backdrop
    this.bgGfx = this.add.graphics().setDepth(-20);
    this.skylineGfx = this.add.graphics().setDepth(-15);
    this.cloudsGfx = this.add.graphics().setDepth(-12);
    this.drawSkyAndHorizon();

    for (let i = 0; i < 5; i++) {
      this.clouds.push({ x: -60 + i * 300, y: 24 + (i % 2) * 32, w: 68 + (i % 3) * 20, speed: 8 + (i % 2) * 4 });
    }
    this.cars = [
      { x: -60, y: 652, speed: 64, col: 0xe05a47, dir: 1 },
      { x: 1320, y: 688, speed: 48, col: 0x3b82f6, dir: -1 },
    ];

    // 2. Render LDtk Tile Layers onto crisp pixel RenderTexture (1 draw call)
    const mapRt = this.add.renderTexture(0, 0, WORLD_W, WORLD_H).setOrigin(0, 0).setDepth(0);
    const tileLayers = [...level.layerInstances]
      .filter((l) => l.__type === "Tiles")
      .reverse();
    const stamp = this.make.image({ key: "tileset", add: false }).setOrigin(0, 0);
    for (const layer of tileLayers) {
      for (const tile of layer.gridTiles) {
        stamp.setFrame(tile.t);
        mapRt.draw(stamp, tile.px[0], tile.px[1]);
      }
    }
    stamp.destroy();

    // 2.5D Terraria Cutaway Roof Depth + Side Wall + HQ Sign + Floor Badges
    this.shellGfx = this.add.graphics().setDepth(2);
    this.drawBuildingShellAccents();

    this.hqSignText = this.add.text(640, 42, "ANTIGRAVITY CORP HQ", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "16px",
      color: "#fef3c7",
      resolution: 2,
    }).setOrigin(0.5, 0.5).setDepth(4);

    [
      { label: "LT.3", y: 160 },
      { label: "LT.2", y: 320 },
      { label: "LT.1", y: 480 },
    ].forEach((fl) => {
      this.add.text(184, fl.y, fl.label, {
        fontFamily: "monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fef3c7",
        resolution: 2,
      }).setOrigin(0.5, 0.5).setDepth(4);
    });

    // 3. Parse LDtk Entities (Desks, Lounge Spots, Aseprite Props, Room Labels)
    const entLayer = level.layerInstances.find((l) => l.__identifier === "Entities");
    for (const ent of entLayer.entityInstances) {
      const f = fieldDict(ent.fieldInstances);
      const [ex, ey] = ent.px;
      if (ent.__identifier === "DeskSpot") {
        this.deskSpots[f.agentId] = { x: ex, y: ey, floor: f.floor, dir: f.dir || "up", room: f.room };
      } else if (ent.__identifier === "SubagentSlot") {
        this.subagentSlots.push({ x: ex, y: ey, floor: f.floor, dir: f.dir || "up" });
      } else if (ent.__identifier === "LoungeSpot") {
        if (!this.loungeSpots[f.activity]) this.loungeSpots[f.activity] = [];
        this.loungeSpots[f.activity].push({ x: ex, y: ey, floor: f.floor, dir: f.dir || "down" });
      } else if (ent.__identifier === "Prop") {
        const sp = this.add.sprite(ex, ey, "props").setOrigin(0.5, 1).setDepth(10);
        if (this.anims.exists(f.anim)) {
          sp.play({ key: f.anim, repeat: -1 });
        }
      } else if (ent.__identifier === "RoomLabel") {
        const lbl = this.add.text(ex, ey, String(f.name || "").toUpperCase(), {
          fontFamily: "monospace",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#fffdf8",
          backgroundColor: "#3b2112",
          padding: { x: 8, y: 2 },
          resolution: 2,
        }).setOrigin(0.5, 0.5).setDepth(12);
        lbl.setAlpha(0.92);
      }
    }

    // 4. Elevator, Cars, Night Wash & Command Beams Graphics
    this.elevGfx = this.add.graphics().setDepth(14);
    this.carsGfx = this.add.graphics().setDepth(18);
    this.nightOverlay = this.add.rectangle(WORLD_W * 0.5, WORLD_H * 0.5, 2400, 1800, 0x161233, 0.22)
      .setDepth(45)
      .setVisible(false);
    this.beamGfx = this.add.graphics().setDepth(60);
    this.beamLabels = [];

    // 5. Camera Pan, Wheel Zoom & Click-to-Clear Selection
    const cam = this.cameras.main;
    cam.setRoundPixels(true);
    this.fitDefaultCamera(false);

    let dragging = false;
    let downX = 0;
    let downY = 0;

    this.input.on("pointerdown", (ptr) => {
      dragging = true;
      this.camGoal = null;
      downX = ptr.x;
      downY = ptr.y;
    });
    this.input.on("pointerup", (ptr, currentlyOver) => {
      if (dragging && Math.hypot(ptr.x - downX, ptr.y - downY) < 6 && currentlyOver.length === 0) {
        if (this.controller) this.controller.clearSelection();
      }
      dragging = false;
    });
    this.input.on("pointermove", (ptr) => {
      if (!dragging || !ptr.isDown) return;
      cam.scrollX -= (ptr.x - ptr.prevPosition.x) / cam.zoom;
      cam.scrollY -= (ptr.y - ptr.prevPosition.y) / cam.zoom;
    });
    this.input.on("wheel", (_ptr, _over, _dx, dy) => {
      this.camGoal = null;
      const factor = dy < 0 ? 1.12 : 0.89;
      cam.setZoom(Phaser.Math.Clamp(cam.zoom * factor, 0.55, 3.5));
    });

    this.scale.on("resize", () => {
      this.fitDefaultCamera(false);
    });

    this.sceneReady = true;
    if (this.pendingAgents) {
      this.syncAgents(this.pendingAgents, this.pendingSelectedId);
      this.pendingAgents = null;
    }
  }

  drawSkyAndHorizon() {
    const g = this.bgGfx;
    g.clear();
    const bands = this.isNight
      ? [0x121026, 0x1a1738, 0x241f4a, 0x30275c, 0x3d306e]
      : [0x8f759c, 0xb87e91, 0xda9384, 0xf0b184, 0xfad29c, 0xfce8b6];
    const bandH = Math.ceil(600 / bands.length);
    bands.forEach((col, i) => {
      g.fillStyle(col, 1);
      g.fillRect(-900, -600 + (i === 0 ? 0 : 600 + (i - 1) * bandH), 3200, i === 0 ? 600 + bandH : bandH + 8);
    });
    g.fillStyle(this.isNight ? 0x1d3826 : 0x699c4c, 1);
    g.fillRect(-900, 576, 3200, 800);
    g.fillStyle(this.isNight ? 0x2f2a30 : 0x4d4c5c, 1);
    g.fillRect(-900, 640, 3200, 96);
    g.fillStyle(0xf5ebe0, 1);
    for (let lx = -240; lx < 1640; lx += 56) {
      g.fillRect(lx, 676, 28, 4);
    }

    const sg = this.skylineGfx;
    sg.clear();
    const blds = [
      [-24, 260, 72, 316], [56, 192, 72, 384], [136, 308, 56, 268],
      [1080, 240, 72, 336], [1164, 176, 76, 400], [1252, 280, 68, 296],
    ];
    blds.forEach(([bx, by, bw, bh], idx) => {
      sg.fillStyle(this.isNight ? 0x151129 : 0x7d6482, 1);
      sg.fillRect(bx, by, bw, bh);
      sg.fillStyle(this.isNight ? 0xfbbf24 : 0xfde49e, 1);
      for (let wy = by + 16; wy < by + bh - 20; wy += 16) {
        for (let wx = bx + 10; wx < bx + bw - 12; wx += 14) {
          if ((wx + wy + idx) % 3 !== 0) sg.fillRect(wx, wy, 6, 8);
        }
      }
    });
  }

  drawBuildingShellAccents() {
    const g = this.shellGfx;
    g.clear();
    // 2.5D Right Side Wall (Terraria cutaway depth)
    g.fillStyle(0xa67553, 1);
    g.beginPath();
    g.moveTo(1056, 72);
    g.lineTo(1084, 52);
    g.lineTo(1084, 556);
    g.lineTo(1056, 576);
    g.closePath();
    g.fillPath();

    // 2.5D Angled Shingle Roof Overhang
    g.fillStyle(0x8c3c29, 1);
    g.beginPath();
    g.moveTo(224, 72);
    g.lineTo(252, 52);
    g.lineTo(1084, 52);
    g.lineTo(1056, 72);
    g.closePath();
    g.fillPath();

    // Side windows
    [132, 292, 452].forEach((wy) => {
      g.fillStyle(0xa8dcf5, 1);
      g.fillRect(1062, wy, 8, 48);
      g.fillRect(1072, wy, 8, 48);
    });

    // HQ Rooftop Signboard
    g.fillStyle(0x361f18, 1);
    g.fillRect(448, 22, 384, 40);
    g.fillStyle(0x4a2e1d, 1);
    g.fillRect(452, 26, 376, 32);

    // Floor badges (LT.3, LT.2, LT.1)
    [146, 306, 466].forEach((by) => {
      g.fillStyle(0x361f18, 1);
      g.fillRect(156, by, 56, 28);
      g.fillStyle(0x4a2e1d, 1);
      g.fillRect(158, by + 2, 52, 24);
    });
  }

  setNightMode(night) {
    this.isNight = night;
    if (!this.sceneReady) return;
    this.drawSkyAndHorizon();
    this.nightOverlay.setVisible(night);
  }

  drawerOffsetForZoom(z) {
    const drawerOpen = window.innerWidth > 820 && !document.getElementById("side-drawer")?.classList.contains("collapsed");
    return drawerOpen ? (325 / 2) / z : 0;
  }

  getDefaultCamera() {
    const drawerOpen = window.innerWidth > 820 && !document.getElementById("side-drawer")?.classList.contains("collapsed");
    const usableW = drawerOpen ? window.innerWidth - 330 : window.innerWidth;
    const usableH = window.innerHeight - 130;
    const zoom = Math.max(0.55, Math.min(2.5, Math.min(usableW / 1200, usableH / 736)));
    return { wx: 640 + this.drawerOffsetForZoom(zoom), wy: 368, zoom };
  }

  fitDefaultCamera(animate = false) {
    const cam = this.cameras.main;
    if (!cam) return;
    const def = this.getDefaultCamera();
    if (animate) {
      this.camGoal = def;
    } else {
      cam.setZoom(def.zoom);
      cam.centerOn(def.wx, def.wy);
      this.camGoal = null;
    }
  }

  focusCameraAt(wx, wy, zoom = 3.1) {
    this.camGoal = { wx: wx + this.drawerOffsetForZoom(zoom), wy, zoom };
  }

  computeWaypoints(fx, fy, tx, ty, targetFloor) {
    const fromFloor = floorFromY(fy);
    const toFloor = targetFloor || floorFromY(ty);
    const pts = [];

    if (fromFloor === toFloor) {
      if (Math.hypot(tx - fx, ty - fy) < 28) {
        pts.push({ x: tx, y: ty });
        return pts;
      }
      const hallY = FLOOR_HALL_Y[fromFloor];
      pts.push({ x: fx, y: hallY });
      pts.push({ x: tx, y: hallY });
      pts.push({ x: tx, y: ty });
      return pts;
    }

    const srcHallY = FLOOR_HALL_Y[fromFloor];
    const dstHallY = FLOOR_HALL_Y[toFloor];
    pts.push({ x: fx, y: srcHallY });
    pts.push({ x: ELEV_X, y: srcHallY, elev: true });
    pts.push({ x: ELEV_X, y: dstHallY, elev: true });
    pts.push({ x: tx, y: dstHallY });
    pts.push({ x: tx, y: ty });
    return pts;
  }

  getTargetSpot(agent, index) {
    if (agent.state === "working" || agent.state === "chatting") {
      if (this.deskSpots[agent.id]) return this.deskSpots[agent.id];
      if (this.subagentSlots.length > 0) return this.subagentSlots[index % this.subagentSlots.length];
    }
    const pool = this.loungeSpots[agent.state] || this.loungeSpots.rest;
    if (pool && pool.length > 0) return pool[index % pool.length];
    return { x: 400, y: 444, floor: 1, dir: "down" };
  }

  syncAgents(agents, selectedId = null) {
    if (!this.sceneReady) {
      this.pendingAgents = agents;
      this.pendingSelectedId = selectedId;
      return;
    }
    const labelsLayer = document.getElementById("labels-layer");
    const activeIds = new Set(agents.map((a) => a.id));
    for (const [id, ch] of this.characterMap.entries()) {
      if (!activeIds.has(id)) {
        ch.sprite.destroy();
        ch.emoteSprite.destroy();
        ch.selectRing.destroy();
        ch.hudEl.remove();
        this.characterMap.delete(id);
      }
    }

    agents.forEach((ag, idx) => {
      const spot = this.getTargetSpot(ag, idx);
      const persona = personaForAgent(ag);
      let ch = this.characterMap.get(ag.id);

      if (!ch) {
        const selectRing = this.add.ellipse(spot.x, spot.y - 2, 28, 10, 0x818cf8, 0.72)
          .setDepth(19)
          .setVisible(false);

        const sprite = this.add.sprite(spot.x, spot.y, "characters")
          .setOrigin(0.5, 1)
          .setDepth(20)
          .setInteractive({ useHandCursor: true });

        sprite.on("pointerup", (ptr) => {
          if (Math.hypot(ptr.x - ptr.downX, ptr.y - ptr.downY) < 6 && this.controller) {
            this.controller.selectAgent(ag.id, true);
          }
        });
        sprite.on("pointerover", () => { ch.isHovered = true; });
        sprite.on("pointerout", () => { ch.isHovered = false; });

        const emoteSprite = this.add.sprite(spot.x + 10, spot.y - 24, "emotes")
          .setOrigin(0.5, 0.5)
          .setDepth(35)
          .setVisible(false);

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
          destFloor: spot.floor,
          waypoints: [],
          isWalking: false,
          isSelected: false,
          isHovered: false,
          meeting: null,
          socialBubble: "",
          socialUntil: 0,
          socialPose: null,
          emote: null,
          emoteUntil: 0,
          persona,
          currentAnim: "",
          sprite,
          emoteSprite,
          selectRing,
          hudEl,
          bubbleEl,
          dotEl,
          nameSpan,
          roleSpan,
          data: ag,
        };
        this.characterMap.set(ag.id, ch);
      } else {
        const titleParts = (ag.fullTitle || ag.name).split("·");
        ch.nameSpan.textContent = ag.name;
        ch.roleSpan.textContent = titleParts[1] ? `·${titleParts[1]}` : "";
        if (Math.abs(ch.destX - spot.x) > 2 || Math.abs(ch.destY - spot.y) > 2) {
          this.clearMeeting(ch);
          ch.destX = spot.x;
          ch.destY = spot.y;
          ch.destFloor = spot.floor;
          ch.waypoints = this.computeWaypoints(ch.px, ch.py, spot.x, spot.y, spot.floor);
        }
        ch.targetDir = spot.dir || "down";
        ch.data = ag;
      }

      ch.isSelected = ag.id === selectedId;
      ch.selectRing.setVisible(ch.isSelected);
      ch.hudEl.classList.toggle("selected", ch.isSelected);
      ch.dotEl.style.background = STATE_COLORS[ag.state] || "#94a3b8";
    });
  }

  setSocialReaction(ch, text, emote, durationSec, tNow, pose = null) {
    if (!ch) return;
    if (text) ch.socialBubble = text;
    ch.socialUntil = tNow + durationSec;
    if (emote) {
      ch.emote = emote;
      ch.emoteUntil = tNow + durationSec;
    }
    if (pose) ch.socialPose = pose;
  }

  clearMeeting(ch) {
    if (!ch || !ch.meeting) return;
    const partner = this.characterMap.get(ch.meeting.partnerId);
    ch.meeting = null;
    ch.socialPose = null;
    if (partner && partner.meeting && partner.meeting.partnerId === ch.data.id) {
      partner.meeting = null;
      partner.socialPose = null;
    }
  }

  spawnBeam(fromId, toId, type, label = "") {
    if (!this.sceneReady) return;
    const dst = this.characterMap.get(toId);
    if (!dst) return;
    const src = fromId === "user" ? null : this.characterMap.get(fromId);
    if (fromId !== "user" && (!src || src === dst)) return;

    const col = type === "reply" ? 0x22c55e : (type === "delegate" ? 0x38bdf8 : 0xf59e0b);
    const colHex = type === "reply" ? "#22c55e" : (type === "delegate" ? "#38bdf8" : "#f59e0b");
    const tag = type === "reply" ? "TERIMA" : (type === "delegate" ? "KIRIM" : "PROMPT");

    const labelObj = this.add.text(0, 0, tag, {
      fontFamily: "monospace",
      fontSize: "10px",
      fontStyle: "bold",
      color: colHex,
      backgroundColor: "#0f172a",
      padding: { x: 6, y: 2 },
      resolution: 2,
    }).setOrigin(0.5, 0.5).setDepth(62);

    this.activeBeams.push({
      fromId,
      toId,
      x1: src ? src.px : 376,
      y1: src ? src.py - 24 : 456,
      x2: dst.px,
      y2: dst.py - 24,
      col,
      labelObj,
      progress: 0,
    });

    const tNow = this.time.now / 1000;
    if (!src) {
      this.setSocialReaction(dst, (label || "Prompt baru masuk!").slice(0, 44), "alert", 2.4, tNow);
      return;
    }

    const anyBusy = [...this.characterMap.values()].some((c) => Boolean(c.meeting));
    if (!anyBusy && tNow >= this.globalNextMeetingAt && (type === "delegate" || type === "reply")) {
      this.globalNextMeetingAt = tNow + 6.5;
      const meetOffset = dst.destX > 620 ? -40 : 40;
      const meetX = Math.max(272, Math.min(936, dst.destX + meetOffset));
      const meetY = dst.destY;
      const meetFloor = floorFromY(meetY);
      const msgA = (label || (type === "delegate" ? "Tolong cek ini ya" : "Task sudah beres!")).slice(0, 48);
      const msgB = type === "delegate"
        ? REPLY_LINES_DELEGATE[Math.floor(Math.random() * REPLY_LINES_DELEGATE.length)]
        : REPLY_LINES_DONE[Math.floor(Math.random() * REPLY_LINES_DONE.length)];

      src.meeting = { partnerId: toId, role: "visitor", phase: "approaching", timer: 0, msgA, msgB };
      dst.meeting = { partnerId: fromId, role: "host", phase: "waiting", timer: 0, msgA, msgB };
      src.waypoints = this.computeWaypoints(src.px, src.py, meetX, meetY, meetFloor);
      this.setSocialReaction(src, msgA, type === "delegate" ? "alert" : "star", 2.4, tNow);
    } else {
      this.setSocialReaction(dst, null, type === "delegate" ? "think" : "star", 2.0, tNow);
    }
  }

  update(time, delta) {
    if (!this.sceneReady) return;
    const dt = Math.min(delta / 1000, 0.05);
    const t = time / 1000;
    const cam = this.cameras.main;

    if (this.camGoal) {
      const k = Math.min(1, dt * 7);
      const curCx = cam.scrollX + cam.width * 0.5;
      const curCy = cam.scrollY + cam.height * 0.5;
      const nx = curCx + (this.camGoal.wx - curCx) * k;
      const ny = curCy + (this.camGoal.wy - curCy) * k;
      const nz = cam.zoom + (this.camGoal.zoom - cam.zoom) * k;
      cam.setZoom(nz);
      cam.centerOn(nx, ny);
      if (Math.hypot(this.camGoal.wx - nx, this.camGoal.wy - ny) < 0.4 && Math.abs(this.camGoal.zoom - nz) < 0.02) {
        this.camGoal = null;
      }
    }

    // Update clouds & cars
    this.cloudsGfx.clear();
    if (!this.isNight) {
      this.clouds.forEach((c) => {
        c.x += c.speed * dt;
        if (c.x > 1340) c.x = -100;
        this.cloudsGfx.fillStyle(0xffffff, 1);
        this.cloudsGfx.fillRect(Math.round(c.x), c.y, c.w, 12);
        this.cloudsGfx.fillRect(Math.round(c.x + 10), c.y - 8, c.w - 20, 8);
      });
    }

    this.carsGfx.clear();
    this.cars.forEach((c) => {
      c.x += c.speed * c.dir * dt;
      if (c.dir > 0 && c.x > 1360) c.x = -80;
      if (c.dir < 0 && c.x < -100) c.x = 1360;
      const cx = Math.round(c.x);
      this.carsGfx.fillStyle(c.col, 1);
      this.carsGfx.fillRect(cx, c.y, 28, 14);
      this.carsGfx.fillStyle(0xe2e8f0, 1);
      this.carsGfx.fillRect(cx + 6, c.y - 6, 16, 6);
      this.carsGfx.fillStyle(0x1e293b, 1);
      this.carsGfx.fillRect(cx + 4, c.y + 12, 6, 4);
      this.carsGfx.fillRect(cx + 18, c.y + 12, 6, 4);
      if (this.isNight) {
        this.carsGfx.fillStyle(0xfef08a, 1);
        this.carsGfx.fillRect(c.dir > 0 ? cx + 28 : cx - 8, c.y + 4, 8, 4);
      }
    });

    // Update Characters, Waypoints & Social Engine
    let walkingCount = 0;
    let elevRiderY = null;
    const doorActivity = { 1: false, 2: false, 3: false };

    for (const ch of this.characterMap.values()) {
      ch.isWalking = false;
      if (ch.waypoints.length > 0) {
        const wp = ch.waypoints[0];
        const dx = wp.x - ch.px;
        const dy = wp.y - ch.py;
        const dist = Math.hypot(dx, dy);
        const speed = wp.elev ? 140 : 88;
        if (dist > 2.4) {
          ch.isWalking = true;
          walkingCount += 1;
          const step = Math.min(dist, speed * dt);
          ch.px += (dx / dist) * step;
          ch.py += (dy / dist) * step;
          if (wp.elev && Math.abs(ch.px - ELEV_X) < 8) elevRiderY = ch.py;
          ch.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
        } else {
          ch.px = wp.x;
          ch.py = wp.y;
          ch.waypoints.shift();
          if (ch.waypoints.length > 0) ch.isWalking = true;
        }
        [1, 2, 3].forEach((f) => {
          if (Math.abs(ch.px - ELEV_X) < 40 && Math.abs(ch.py - FLOOR_HALL_Y[f]) < 20) {
            doorActivity[f] = true;
          }
        });
      } else if (ch.meeting) {
        const partner = this.characterMap.get(ch.meeting.partnerId);
        if (!partner) {
          ch.meeting = null;
          ch.socialPose = null;
        } else if (ch.meeting.role === "visitor" && ch.meeting.phase === "approaching") {
          ch.meeting.phase = "talking";
          ch.meeting.timer = 0;
          if (partner.meeting) partner.meeting.phase = "talking";
          this.setSocialReaction(ch, ch.meeting.msgA, "heart", 1.5, t, "chat");
          partner.socialPose = "chat";
        } else if (ch.meeting.phase === "talking") {
          ch.meeting.timer += dt;
          ch.dir = ch.px < partner.px ? "right" : "left";
          ch.socialPose = "chat";
          if (ch.meeting.role === "visitor") {
            if (ch.meeting.timer > 1.3 && ch.meeting.timer < 1.3 + dt * 1.5) {
              this.setSocialReaction(partner, ch.meeting.msgB, "star", 1.5, t, "chat");
            }
            if (ch.meeting.timer >= 2.8) {
              const host = partner;
              ch.meeting = null;
              ch.socialPose = null;
              host.meeting = null;
              host.socialPose = null;
              host.dir = host.targetDir;
              ch.waypoints = this.computeWaypoints(ch.px, ch.py, ch.destX, ch.destY, ch.destFloor);
            }
          }
        } else {
          ch.dir = ch.targetDir;
        }
      } else {
        ch.socialPose = null;
        ch.dir = ch.targetDir;
      }

      // Sync Phaser sprite position, depth & Aseprite animation tag
      ch.sprite.setPosition(Math.round(ch.px), Math.round(ch.py));
      ch.sprite.setDepth(20 + Math.round(ch.py * 0.05));
      ch.sprite.setFlipX(ch.dir === "left");
      ch.selectRing.setPosition(Math.round(ch.px), Math.round(ch.py - 1));

      const animAction = ch.isWalking
        ? "walk"
        : (ch.socialPose === "chat"
          ? "chat"
          : (ch.data.state === "working"
            ? "work"
            : (ch.data.state === "coffee"
              ? "coffee"
              : (ch.data.state === "gaming"
                ? "gaming"
                : (ch.data.state === "chatting" ? "chat" : "idle")))));

      const animKey = `${ch.persona}:${animAction}`;
      if (ch.currentAnim !== animKey && this.anims.exists(animKey)) {
        ch.currentAnim = animKey;
        ch.sprite.play({ key: animKey, repeat: -1 });
      }

      if (ch.emote && ch.emoteUntil > t) {
        ch.emoteSprite.setPosition(Math.round(ch.px + 20), Math.round(ch.py - 52 + Math.sin(t * 6) * 3));
        if (this.anims.exists(ch.emote)) ch.emoteSprite.play(ch.emote, true);
        ch.emoteSprite.setVisible(true);
      } else {
        ch.emoteSprite.setVisible(false);
      }
    }

    // Corridor greetings & lounge banter
    const allChars = [...this.characterMap.values()];
    for (let i = 0; i < allChars.length; i++) {
      for (let j = i + 1; j < allChars.length; j++) {
        const a = allChars[i];
        const b = allChars[j];
        if (a.meeting || b.meeting) continue;
        if (!a.isWalking && !b.isWalking) continue;
        if (floorFromY(a.py) !== floorFromY(b.py)) continue;
        if (Math.hypot(a.px - b.px, a.py - b.py) < 40) {
          const pairKey = a.data.id < b.data.id ? `${a.data.id}|${b.data.id}` : `${b.data.id}|${a.data.id}`;
          if ((this.pairGreetCooldowns.get(pairKey) || 0) < t) {
            this.pairGreetCooldowns.set(pairKey, t + 14);
            const pair = CORRIDOR_GREETINGS[Math.floor(Math.random() * CORRIDOR_GREETINGS.length)];
            this.setSocialReaction(a, pair[0], "heart", 1.9, t);
            this.setSocialReaction(b, pair[1], "music", 1.9, t);
          }
        }
      }
    }

    if (t >= this.nextLoungeBanterAt) {
      this.nextLoungeBanterAt = t + 4.8;
      const gamers = allChars.filter((c) => !c.isWalking && !c.meeting && c.data.state === "gaming");
      if (gamers.length >= 1) {
        const g = gamers[Math.floor(Math.random() * gamers.length)];
        this.setSocialReaction(g, PS5_BANTER[Math.floor(Math.random() * PS5_BANTER.length)], Math.random() > 0.5 ? "star" : "alert", 2.0, t);
      }
      const chillers = allChars.filter((c) => !c.isWalking && !c.meeting && (c.data.state === "coffee" || c.data.state === "rest"));
      if (chillers.length >= 2) {
        const c1 = chillers[Math.floor(Math.random() * chillers.length)];
        this.setSocialReaction(c1, LOUNGE_BANTER[Math.floor(Math.random() * LOUNGE_BANTER.length)], "music", 2.2, t);
      }
    }

    // Update Elevator Cab & Sliding Doors
    if (elevRiderY !== null) {
      this.elevCabY = elevRiderY;
    } else {
      this.elevCabY += (FLOOR_HALL_Y[2] - this.elevCabY) * Math.min(1, dt * 2.5);
    }
    this.elevGfx.clear();
    const cabTop = Math.round(this.elevCabY - 48);
    this.elevGfx.fillStyle(0xe89858, 1);
    this.elevGfx.fillRect(966, cabTop, 52, 46);
    this.elevGfx.fillStyle(0xfef3c7, 1);
    this.elevGfx.fillRect(970, cabTop + 4, 44, 36);

    [3, 2, 1].forEach((f) => {
      const target = doorActivity[f] && Math.abs(this.elevCabY - FLOOR_HALL_Y[f]) < 16 ? 1 : 0;
      this.elevDoors[f] += (target - this.elevDoors[f]) * Math.min(1, dt * 8);
      const fy = FLOOR_HALL_Y[f] - 48;
      const panelW = Math.max(2, Math.round(24 * (1 - this.elevDoors[f] * 0.85)));
      this.elevGfx.fillStyle(0x8c6d59, 0.9);
      this.elevGfx.fillRect(964, fy, panelW, 48);
      this.elevGfx.fillRect(1020 - panelW, fy, panelW, 48);
      const atFloor = Math.abs(this.elevCabY - FLOOR_HALL_Y[f]) < 20;
      this.elevGfx.fillStyle(atFloor ? 0x22c55e : 0x5c4132, 1);
      this.elevGfx.fillRect(988, fy - 4, 8, 4);
    });

    const walkEl = document.getElementById("cnt-walking");
    if (walkEl && walkingCount > 0) walkEl.textContent = String(walkingCount);

    // Draw Curved Command Beams
    this.beamGfx.clear();
    for (let i = this.activeBeams.length - 1; i >= 0; i--) {
      const b = this.activeBeams[i];
      b.progress += dt * 0.38;
      if (b.progress >= 1) {
        b.labelObj.destroy();
        this.activeBeams.splice(i, 1);
        continue;
      }
      const liveSrc = b.fromId === "user" ? null : this.characterMap.get(b.fromId);
      const liveDst = this.characterMap.get(b.toId);
      if (liveSrc) { b.x1 = liveSrc.px; b.y1 = liveSrc.py - 24; }
      if (liveDst) { b.x2 = liveDst.px; b.y2 = liveDst.py - 24; }

      const p = b.progress;
      const alpha = p > 0.78 ? Math.max(0, (1 - p) / 0.22) : 1;
      const mx = (b.x1 + b.x2) * 0.5 + (b.y1 === b.y2 ? 0 : (b.x1 < b.x2 ? -28 : 28));
      const my = Math.min(b.y1, b.y2) - 48;
      const bx = (1 - p) * (1 - p) * b.x1 + 2 * (1 - p) * p * mx + p * p * b.x2;
      const by = (1 - p) * (1 - p) * b.y1 + 2 * (1 - p) * p * my + p * p * b.y2;

      const curve = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(b.x1, b.y1),
        new Phaser.Math.Vector2(mx, my),
        new Phaser.Math.Vector2(b.x2, b.y2)
      );
      this.beamGfx.lineStyle(6, b.col, 0.26 * alpha);
      curve.draw(this.beamGfx, 22);
      this.beamGfx.lineStyle(3, b.col, 0.95 * alpha);
      curve.draw(this.beamGfx, 22);

      this.beamGfx.fillStyle(b.col, alpha);
      this.beamGfx.fillRect(Math.round(bx - 5), Math.round(by - 5), 10, 10);
      this.beamGfx.fillStyle(0xffffff, alpha);
      this.beamGfx.fillRect(Math.round(bx - 2), Math.round(by - 2), 4, 4);

      const lx = (b.x1 + 2 * mx + b.x2) * 0.25;
      const ly = (b.y1 + 2 * my + b.y2) * 0.25;
      b.labelObj.setPosition(Math.round(lx), Math.round(ly)).setAlpha(alpha);
    }

    // Update DOM Nameplate Pills & Speech Bubbles (shown ONLY on hover or click/selection)
    const sortedChars = [...allChars].sort((a, b) => a.py - b.py);
    const placedPills = [];
    const centerX = cam.scrollX + cam.width * 0.5;
    const centerY = cam.scrollY + cam.height * 0.5;

    for (const ch of sortedChars) {
      const showHud = ch.isSelected || ch.isHovered;
      if (!showHud) {
        ch.hudEl.style.display = "none";
        continue;
      }

      const hasSocial = Boolean(ch.socialBubble && ch.socialUntil > t);
      const ag = ch.data;
      ch.bubbleEl.textContent = hasSocial
        ? ch.socialBubble
        : (ag.thoughtBubble || STATE_LABELS[ag.state] || "Aktif");
      ch.bubbleEl.style.display = "block";

      const pw = Math.max(88, ch.hudEl.offsetWidth || 110);
      let sx = (ch.px - centerX) * cam.zoom + cam.width * 0.5;
      let sy = (ch.py - 64 - centerY) * cam.zoom + cam.height * 0.5;
      for (const prev of placedPills) {
        const minGapX = (pw + prev.w) * 0.5 + 4;
        if (Math.abs(sx - prev.x) < minGapX && Math.abs(sy - prev.y) < 24) {
          sy = prev.y - 24;
        }
      }
      placedPills.push({ x: sx, y: sy, w: pw });
      ch.hudEl.style.display = "flex";
      ch.hudEl.style.left = `${Math.round(sx)}px`;
      ch.hudEl.style.top = `${Math.round(sy)}px`;
    }
  }
}

// -------------------- Boot Phaser 3 + Connect shared-ui.js --------------------
const scene = new OfficeScene();

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "phaser-container",
  width: window.innerWidth,
  height: window.innerHeight,
  transparent: true,
  pixelArt: true,
  roundPixels: true,
  antialias: false,
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [scene],
});

const controller = createOfficeController({
  themeLabel: "Phaser 3 · LDtk · Aseprite",
  syncAgents: (agents, selectedId) => scene.syncAgents(agents, selectedId),
  spawnBeam: (fromId, toId, type, label) => scene.spawnBeam(fromId, toId, type, label),
  focusAgent: (id) => {
    const ch = scene.characterMap.get(id);
    if (ch) scene.focusCameraAt(ch.px, ch.py - 24, 1.8);
  },
  onDrawerToggle: () => scene.fitDefaultCamera(true),
});
scene.controller = controller;

// Wire UI Camera, Floor & Day/Night Controls
document.querySelectorAll("[data-cam]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const p = btn.dataset.cam;
    if (p === "iso" || p === "top" || p === "all") scene.fitDefaultCamera(true);
    if (p === "lounge") scene.focusCameraAt(640, 500, 1.5);
  });
});

document.querySelectorAll("[data-floor]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const f = btn.dataset.floor;
    if (f === "1") scene.focusCameraAt(620, 500, 1.45);
    if (f === "2") scene.focusCameraAt(620, 340, 1.45);
    if (f === "3") scene.focusCameraAt(620, 180, 1.45);
    if (f === "roof") scene.focusCameraAt(620, 64, 1.5);
  });
});

const appEl = document.getElementById("app");
document.getElementById("theme-btn").addEventListener("click", (e) => {
  const nextNight = !scene.isNight;
  scene.setNightMode(nextNight);
  appEl.classList.toggle("night", nextNight);
  e.target.textContent = nextNight ? "Malam" : "Siang";
});

controller.startLiveMode();
