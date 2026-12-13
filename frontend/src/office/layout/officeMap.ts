import type { AgentData } from '../../core/types';
import type { FurnitureAssetKey } from '../sprites/assetLoader';

export interface RoomZone {
  id: string;
  label: string;
  floor: 1 | 2 | 3;
  x: number;
  y: number;
  w: number;
  h: number;
  floorY: number;
  color: string;
}

export interface FurniturePlacement {
  id: string;
  asset: FurnitureAssetKey;
  x: number;
  y: number;
  zY: number;
}

export const BUILDING = {
  left: 120,
  right: 1136,
  elevLeft: 1040,
  elevW: 90,
  elevX: 1065,
  floors: {
    3: { ceilingY: 148, floorY: 282, hallY: 272, label: 'LT.3' },
    2: { ceilingY: 290, floorY: 424, hallY: 414, label: 'LT.2' },
    1: { ceilingY: 432, floorY: 566, hallY: 556, label: 'LT.1' },
  } as Record<1 | 2 | 3, { ceilingY: number; floorY: number; hallY: number; label: string }>,
};

export const ROOMS: RoomZone[] = [
  // LT.3
  { id: 'Ruang CEO',           label: 'RUANG CEO',           x: 126, y: 148, w: 310, h: 134, floor: 3, floorY: 282, color: '#6366f1' },
  { id: 'Divisi Operasional',  label: 'DIVISI OPERASIONAL',  x: 444, y: 148, w: 304, h: 134, floor: 3, floorY: 282, color: '#059669' },
  { id: 'Studio Desain',       label: 'STUDIO DESAIN',       x: 756, y: 148, w: 374, h: 134, floor: 3, floorY: 282, color: '#ec4899' },

  // LT.2
  { id: 'Lab Riset',           label: 'LAB RISET',           x: 126, y: 290, w: 310, h: 134, floor: 2, floorY: 424, color: '#0891b2' },
  { id: 'Divisi Engineering',  label: 'DIVISI ENGINEERING',  x: 444, y: 290, w: 304, h: 134, floor: 2, floorY: 424, color: '#3b82f6' },
  { id: 'Studio Konten',       label: 'STUDIO KONTEN',       x: 756, y: 290, w: 374, h: 134, floor: 2, floorY: 424, color: '#d97706' },

  // LT.1
  { id: 'Lobby & Resepsionis', label: 'LOBBY & RESEPSIONIS', x: 126, y: 432, w: 310, h: 134, floor: 1, floorY: 566, color: '#0284c7' },
  { id: 'Pantry & Lounge',     label: 'PANTRY & LOUNGE',     x: 444, y: 432, w: 686, h: 134, floor: 1, floorY: 566, color: '#d97706' },
];

export interface SpotTarget {
  x: number;
  y: number;
  floor: 1 | 2 | 3;
  dir: 'up' | 'down' | 'left' | 'right';
}

const DESK_SPOTS: Record<string, SpotTarget> = {
  // LT.3 Left: Ruang CEO
  'koordinator':               { x: 278, y: 248, dir: 'down', floor: 3 },

  // LT.3 Middle: Divisi Operasional
  'tim-kantor':                { x: 596, y: 242, dir: 'up', floor: 3 },
  'skill:ecc':                 { x: 526, y: 250, dir: 'up', floor: 3 },
  'skill:claude-mem':          { x: 596, y: 250, dir: 'up', floor: 3 },
  'skill:karpathy-skills':     { x: 666, y: 250, dir: 'up', floor: 3 },
  'skill:caveman':             { x: 526, y: 277, dir: 'up', floor: 3 },
  'skill:i-have-adhd':         { x: 596, y: 277, dir: 'up', floor: 3 },
  'skill:agentskills-spec':    { x: 666, y: 277, dir: 'up', floor: 3 },

  // LT.3 Right: Studio Desain
  'tim-desain':                { x: 908, y: 242, dir: 'up', floor: 3 },
  'skill:ui-ux-pro-max':       { x: 834, y: 250, dir: 'up', floor: 3 },
  'skill:taste-skill':         { x: 908, y: 250, dir: 'up', floor: 3 },
  'skill:impeccable':          { x: 982, y: 250, dir: 'up', floor: 3 },
  'skill:archify':             { x: 834, y: 277, dir: 'up', floor: 3 },
  'skill:diagram-design':      { x: 908, y: 277, dir: 'up', floor: 3 },
  'skill:understand-anything': { x: 982, y: 277, dir: 'up', floor: 3 },

  // LT.2 Left: Lab Riset
  'tim-riset':                 { x: 256, y: 384, dir: 'up', floor: 2 },
  'skill:graphify':            { x: 196, y: 392, dir: 'up', floor: 2 },
  'skill:agent-reach':         { x: 256, y: 392, dir: 'up', floor: 2 },
  'skill:last30days':          { x: 316, y: 392, dir: 'up', floor: 2 },
  'skill:headroom':            { x: 196, y: 419, dir: 'up', floor: 2 },
  'skill:career-ops':          { x: 256, y: 419, dir: 'up', floor: 2 },
  'skill:rea-agents':          { x: 316, y: 419, dir: 'up', floor: 2 },

  // LT.2 Middle: Divisi Engineering
  'tim-ngoding':               { x: 596, y: 384, dir: 'up', floor: 2 },
  'skill:superpowers':         { x: 530, y: 392, dir: 'up', floor: 2 },
  'skill:gsd-core':            { x: 596, y: 392, dir: 'up', floor: 2 },
  'skill:gstack':              { x: 662, y: 392, dir: 'up', floor: 2 },
  'skill:bmad-method':         { x: 530, y: 419, dir: 'up', floor: 2 },
  'skill:mattpocock-skills':   { x: 596, y: 419, dir: 'up', floor: 2 },
  'skill:ponytail':            { x: 662, y: 419, dir: 'up', floor: 2 },

  // LT.2 Right: Studio Konten
  'tim-konten':                { x: 938, y: 384, dir: 'up', floor: 2 },
  'skill:anthropic-skills':    { x: 840, y: 406, dir: 'right', floor: 2 },
  'skill:ppt-master':          { x: 916, y: 392, dir: 'up', floor: 2 },
  'skill:openmontage':         { x: 980, y: 392, dir: 'up', floor: 2 },
  'skill:hyperframes':         { x: 896, y: 419, dir: 'up', floor: 2 },
  'skill:marketing-skills':    { x: 936, y: 419, dir: 'up', floor: 2 },
  'skill:humanizer':           { x: 976, y: 419, dir: 'up', floor: 2 },
};

const SUBAGENT_DESK_SLOTS: SpotTarget[] = [
  { x: 196, y: 274, dir: 'right', floor: 3 },
  { x: 356, y: 274, dir: 'left', floor: 3 },
  { x: 560, y: 384, dir: 'up', floor: 2 },
  { x: 630, y: 384, dir: 'up', floor: 2 },
  { x: 868, y: 406, dir: 'left', floor: 2 },
];

const LOUNGE_SPOTS: Record<'coffee' | 'rest' | 'gaming', SpotTarget[]> = {
  coffee: [
    { x: 486, y: 534, dir: 'up', floor: 1 },
    { x: 522, y: 534, dir: 'up', floor: 1 },
    { x: 558, y: 534, dir: 'up', floor: 1 },
    { x: 594, y: 534, dir: 'up', floor: 1 },
    { x: 630, y: 534, dir: 'up', floor: 1 },
    { x: 504, y: 558, dir: 'up', floor: 1 },
    { x: 540, y: 558, dir: 'up', floor: 1 },
    { x: 576, y: 558, dir: 'up', floor: 1 },
    { x: 612, y: 558, dir: 'up', floor: 1 },
    { x: 648, y: 558, dir: 'up', floor: 1 },
  ],
  rest: [
    { x: 204, y: 540, dir: 'down', floor: 1 },
    { x: 244, y: 554, dir: 'down', floor: 1 },
    { x: 344, y: 554, dir: 'down', floor: 1 },
    { x: 384, y: 554, dir: 'down', floor: 1 },
    { x: 690, y: 556, dir: 'up', floor: 1 },
    { x: 730, y: 556, dir: 'up', floor: 1 },
    { x: 770, y: 556, dir: 'up', floor: 1 },
    { x: 810, y: 556, dir: 'up', floor: 1 },
    { x: 850, y: 556, dir: 'up', floor: 1 },
    { x: 890, y: 556, dir: 'up', floor: 1 },
    { x: 930, y: 556, dir: 'up', floor: 1 },
    { x: 970, y: 556, dir: 'up', floor: 1 },
    { x: 64,  y: 586, dir: 'up', floor: 1 },
    { x: 96,  y: 586, dir: 'up', floor: 1 },
    { x: 1184, y: 586, dir: 'up', floor: 1 },
    { x: 1216, y: 586, dir: 'up', floor: 1 },
  ],
  gaming: [
    { x: 956, y: 516, dir: 'right', floor: 1 },
    { x: 990, y: 522, dir: 'left', floor: 1 },
  ],
};

// Spacious 1:1 native PixelLab furniture placement with generous breathing room
export const FURNITURE: FurniturePlacement[] = [
  // LT.3 Left: Ruang CEO (x=126..436)
  { id: 'ceo-plant', asset: 'plant',     x: 148, y: 222, zY: 258 },
  { id: 'ceo-desk',  asset: 'desk_ceo',  x: 256, y: 214, zY: 243 },
  { id: 'ceo-book',  asset: 'bookshelf', x: 374, y: 204, zY: 244 },

  // LT.3 Middle: Divisi Operasional (x=444..748)
  { id: 'ops-water', asset: 'water_cooler', x: 458, y: 206, zY: 249 },
  { id: 'ops-d1',    asset: 'desk_dual',    x: 504, y: 210, zY: 250 },
  { id: 'ops-d2',    asset: 'desk_dual',    x: 574, y: 210, zY: 250 },
  { id: 'ops-d3',    asset: 'desk_dual',    x: 644, y: 210, zY: 250 },
  { id: 'ops-d4',    asset: 'desk_dual',    x: 504, y: 238, zY: 277 },
  { id: 'ops-d5',    asset: 'desk_dual',    x: 574, y: 238, zY: 277 },
  { id: 'ops-d6',    asset: 'desk_dual',    x: 644, y: 238, zY: 277 },

  // LT.3 Right: Studio Desain (x=756..1060)
  { id: 'des-chart', asset: 'color_chart',    x: 892, y: 162, zY: 175 },
  { id: 'des-t1',    asset: 'drafting_table', x: 814, y: 212, zY: 250 },
  { id: 'des-t2',    asset: 'drafting_table', x: 888, y: 212, zY: 250 },
  { id: 'des-t3',    asset: 'drafting_table', x: 962, y: 212, zY: 250 },
  { id: 'des-t4',    asset: 'drafting_table', x: 814, y: 239, zY: 277 },
  { id: 'des-t5',    asset: 'drafting_table', x: 888, y: 239, zY: 277 },
  { id: 'des-t6',    asset: 'drafting_table', x: 962, y: 239, zY: 277 },

  // LT.2 Left: Lab Riset (x=126..436)
  { id: 'lab-b1',  asset: 'lab_bench', x: 174, y: 356, zY: 391 },
  { id: 'lab-b2',  asset: 'lab_bench', x: 264, y: 356, zY: 391 },
  { id: 'lab-b3',  asset: 'lab_bench', x: 174, y: 384, zY: 419 },
  { id: 'lab-b4',  asset: 'lab_bench', x: 264, y: 384, zY: 419 },
  { id: 'lab-dna', asset: 'dna_tank',  x: 384, y: 352, zY: 395 },

  // LT.2 Middle: Divisi Engineering (x=444..748)
  { id: 'eng-srv',   asset: 'server_rack',  x: 458, y: 350, zY: 393 },
  { id: 'eng-water', asset: 'water_cooler', x: 716, y: 348, zY: 391 },
  { id: 'eng-d1',    asset: 'desk_dual',    x: 508, y: 352, zY: 392 },
  { id: 'eng-d2',    asset: 'desk_dual',    x: 574, y: 352, zY: 392 },
  { id: 'eng-d3',    asset: 'desk_dual',    x: 640, y: 352, zY: 392 },
  { id: 'eng-d4',    asset: 'desk_dual',    x: 508, y: 380, zY: 419 },
  { id: 'eng-d5',    asset: 'desk_dual',    x: 574, y: 380, zY: 419 },
  { id: 'eng-d6',    asset: 'desk_dual',    x: 640, y: 380, zY: 419 },

  // LT.2 Right: Studio Konten (x=756..1060)
  { id: 'kon-gs',   asset: 'greenscreen',   x: 774, y: 352, zY: 392 },
  { id: 'kon-sb',   asset: 'softbox',       x: 856, y: 354, zY: 399 },
  { id: 'kon-cam',  asset: 'camera_tripod', x: 824, y: 374, zY: 417 },
  { id: 'kon-d1',   asset: 'desk_dual',     x: 896, y: 352, zY: 392 },
  { id: 'kon-d2',   asset: 'desk_dual',     x: 960, y: 352, zY: 392 },
  { id: 'kon-book', asset: 'bookshelf',     x: 1002, y: 374, zY: 414 },

  // LT.1 Left: Lobby & Resepsionis (x=126..436, front glass door at x=136..176)
  { id: 'lob-plant', asset: 'plant',     x: 184, y: 484, zY: 520 },
  { id: 'lob-rec',   asset: 'desk_ceo',  x: 222, y: 488, zY: 517 },
  { id: 'lob-turn',  asset: 'turnstile', x: 298, y: 486, zY: 523 },
  { id: 'lob-sofa',  asset: 'sofa',      x: 366, y: 492, zY: 515 },

  // LT.1 Right: Pantry & Lounge (x=444..1130) — tucked cleanly against back wall
  { id: 'pan-bar',   asset: 'coffee_bar',    x: 478, y: 476, zY: 513 },
  { id: 'pan-case',  asset: 'pastry_case',   x: 582, y: 480, zY: 513 },
  { id: 'pan-vg',    asset: 'vending_green', x: 694, y: 472, zY: 513 },
  { id: 'pan-vr',    asset: 'vending_red',   x: 744, y: 475, zY: 513 },
  { id: 'pan-sofa',  asset: 'sofa',          x: 834, y: 492, zY: 515 },
  { id: 'pan-arc',   asset: 'arcade',        x: 966, y: 478, zY: 513 },
];

export function getTargetSpotForAgent(agent: AgentData, indexInRoom: number): SpotTarget {
  if (agent.state === 'coffee') {
    const arr = LOUNGE_SPOTS.coffee;
    return arr[indexInRoom % arr.length];
  }
  if (agent.state === 'gaming') {
    const arr = LOUNGE_SPOTS.gaming;
    return arr[indexInRoom % arr.length];
  }
  if (agent.state === 'rest') {
    const arr = LOUNGE_SPOTS.rest;
    return arr[indexInRoom % arr.length];
  }

  if (DESK_SPOTS[agent.id]) {
    return DESK_SPOTS[agent.id];
  }

  if (agent.isSubagent) {
    return SUBAGENT_DESK_SLOTS[indexInRoom % SUBAGENT_DESK_SLOTS.length];
  }

  const room = ROOMS.find((r) => r.id === agent.room) ?? ROOMS[0];
  return {
    x: room.x + 48 + (indexInRoom % 5) * 44,
    y: room.floorY - 10,
    floor: room.floor,
    dir: 'up',
  };
}
