export type FurnitureAssetKey =
  | 'desk_dual'
  | 'desk_ceo'
  | 'drafting_table'
  | 'server_rack'
  | 'bookshelf'
  | 'water_cooler'
  | 'dna_tank'
  | 'lab_bench'
  | 'greenscreen'
  | 'camera_tripod'
  | 'softbox'
  | 'color_chart'
  | 'coffee_bar'
  | 'pastry_case'
  | 'vending_green'
  | 'vending_red'
  | 'arcade'
  | 'sofa'
  | 'turnstile'
  | 'plant';

export type BuildingAssetKey =
  | 'tile_wall_wood'
  | 'tile_floor_wood'
  | 'tile_checker'
  | 'tile_wall_lab'
  | 'tile_floor_lab'
  | 'tile_brick'
  | 'tile_roof'
  | 'window_curtain'
  | 'room_door'
  | 'lobby_door'
  | 'elevator_shaft'
  | 'elevator_cab'
  | 'elevator_cab_open'
  | 'roof_ac_dish'
  | 'tree'
  | 'car_blue'
  | 'wall_monitor'
  | 'wall_vent'
  | 'elevator_panel';

const FURNITURE_KEYS: FurnitureAssetKey[] = [
  'desk_dual',
  'desk_ceo',
  'drafting_table',
  'server_rack',
  'bookshelf',
  'water_cooler',
  'dna_tank',
  'lab_bench',
  'greenscreen',
  'camera_tripod',
  'softbox',
  'color_chart',
  'coffee_bar',
  'pastry_case',
  'vending_green',
  'vending_red',
  'arcade',
  'sofa',
  'turnstile',
  'plant',
];

const BUILDING_KEYS: BuildingAssetKey[] = [
  'tile_wall_wood',
  'tile_floor_wood',
  'tile_checker',
  'tile_wall_lab',
  'tile_floor_lab',
  'tile_brick',
  'tile_roof',
  'window_curtain',
  'room_door',
  'lobby_door',
  'elevator_shaft',
  'elevator_cab',
  'elevator_cab_open',
  'roof_ac_dish',
  'tree',
  'car_blue',
  'wall_monitor',
  'wall_vent',
  'elevator_panel',
];

const furnitureImages = new Map<FurnitureAssetKey, HTMLImageElement>();
const buildingImages = new Map<BuildingAssetKey, HTMLImageElement>();
let started = false;

function loadImg(src: string, onLoad: (img: HTMLImageElement) => void): void {
  const img = new Image();
  img.onload = () => onLoad(img);
  img.src = src;
}

export function ensureOfficeAssetsLoaded(): void {
  if (started) return;
  started = true;

  for (const key of FURNITURE_KEYS) {
    loadImg(`/static/assets/furniture/${key}.png`, (img) => {
      furnitureImages.set(key, img);
    });
  }

  for (const key of BUILDING_KEYS) {
    loadImg(`/static/assets/building/${key}.png`, (img) => {
      buildingImages.set(key, img);
    });
  }
}

export function getFurnitureImage(key: FurnitureAssetKey): HTMLImageElement | null {
  return furnitureImages.get(key) ?? null;
}

export function getBuildingImage(key: BuildingAssetKey): HTMLImageElement | null {
  return buildingImages.get(key) ?? null;
}
