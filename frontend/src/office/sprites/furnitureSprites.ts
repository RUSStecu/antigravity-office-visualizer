import type { SpriteData } from '../../core/types';

function parseAsciiSprite(rows: string[], palette: Record<string, string>): SpriteData {
  return rows.map((row) =>
    row.split('').map((ch) => (ch === '.' ? '' : palette[ch] ?? '')),
  );
}

const WOOD_PAL = {
  o: '#3b2314', // dark outline
  w: '#b4743f', // warm wood
  l: '#d4955a', // light wood highlight
  d: '#8a5228', // wood shadow
  s: '#334155', // dark slate/metal
  m: '#64748b', // metal
  c: '#38bdf8', // cyan screen
  b: '#1e3a8a', // deep blue screen
  g: '#22c55e', // green LED / leaf
  e: '#15803d', // dark leaf
  h: '#4ade80', // bright leaf
  p: '#d97706', // terracotta pot
  k: '#1e293b', // dark charcoal
  r: '#ef4444', // red accent
  y: '#facc15', // gold/yellow
  f: '#f8fafc', // white
  a: '#94a3b8', // silver
};

export const SPRITE_DESK_DUAL: SpriteData = parseAsciiSprite(
  [
    '.ooooooo..ooooooo.',
    '.obbbcco..occbcco.',
    '.obbbcco..occbcco.',
    '.ooooooo..ooooooo.',
    '....o........o....',
    '.oooooooooooooooo.',
    '.ollllllllllllllo.',
    '.owwwwwwwwwwwwwwo.',
    '.oddddddddddddddo.',
    '.oddooooooooooodo.',
    '.oddo........oddo.',
    '.oooo........oooo.',
  ],
  WOOD_PAL,
);

export const SPRITE_DESK_CEO: SpriteData = parseAsciiSprite(
  [
    '...oooooooooooo...',
    '...oaaaaaaaaaao...',
    '...oacccyycccao...',
    '...oooooooooooo...',
    '........oo........',
    'oooooooooooooooooo',
    'ollllllllllllllllo',
    'oddddddddddddddddo',
    'oddddyyyyyyddddddo',
    'odddoooooooooodddo',
    'odddo........odddo',
    'ooooo........ooooo',
  ],
  WOOD_PAL,
);

export const SPRITE_PLANT: SpriteData = parseAsciiSprite(
  [
    '....oooo....',
    '..oohhhhoo..',
    '.ohhgggggho.',
    '.ohggeegggh.',
    '..ooggggoo..',
    '...oooooo...',
    '...oppppo...',
    '...opddpo...',
    '....oooo....',
  ],
  WOOD_PAL,
);

export const SPRITE_BOOKSHELF: SpriteData = parseAsciiSprite(
  [
    'oooooooooooooo',
    'ollllllllllllo',
    'orrcbbgyyccrro',
    'orrcbbgyyccrro',
    'oddddddddddddo',
    'oggyyrrccbbggo',
    'oggyyrrccbbggo',
    'oddddddddddddo',
    'obbrrccggyybbo',
    'oddddddddddddo',
    'oooooooooooooo',
  ],
  WOOD_PAL,
);

export const SPRITE_SERVER_RACK: SpriteData = parseAsciiSprite(
  [
    'oooooooooo',
    'okkkkkkkko',
    'okgkkcckko',
    'okkkkkkkko',
    'okgkkggkko',
    'okkkkkkkko',
    'okrkkcckko',
    'okkkkkkkko',
    'okgkkcckko',
    'okkkkkkkko',
    'oooooooooo',
  ],
  WOOD_PAL,
);

export const SPRITE_SOFA: SpriteData = parseAsciiSprite(
  [
    '..oooooooooooooooo..',
    '.orrrrrrrrrrrrrrrro.',
    '.oryyyyyyyyyyyyyyro.',
    'oorrrrrrrrrrrrrrrroo',
    'oorrrrrrrrrrrrrrrroo',
    'ooddddddddddddddddoo',
    '.oo..............oo.',
  ],
  {
    o: '#3b2314',
    r: '#e07a5f',
    y: '#f2a68d',
    d: '#a84a33',
  },
);

export const SPRITE_PS5_TV: SpriteData = parseAsciiSprite(
  [
    '.oooooooooooooooo.',
    '.okbbbbbbbbbbbbko.',
    '.okbccyyggggcccko.',
    '.okbbbbbbbbbbbbko.',
    '.oooooooooooooooo.',
    '.......oooo.......',
    '..oooooooooooooo..',
    '..owwwwwwwwwwwwo..',
    '..odffoddddoffdo..',
    '..oooooooooooooooo',
  ],
  WOOD_PAL,
);

export const SPRITE_COFFEE_BAR: SpriteData = parseAsciiSprite(
  [
    '...oooooo...oooo..',
    '...okssko...offo..',
    '...okccko...oaao..',
    '...okkkko...offo..',
    'oooooooooooooooooo',
    'ollllllllllllllllo',
    'owwwwwwwwwwwwwwwwo',
    'oddddddddddddddddo',
    'oooooooooooooooooo',
  ],
  WOOD_PAL,
);

export const SPRITE_TREE: SpriteData = parseAsciiSprite(
  [
    '....oooooo....',
    '..oohhhhhhoo..',
    '.ohhgggggggho.',
    'ohgggeeeeggggo',
    'oggeeeeeeeeggo',
    '.ooggeeeeggoo.',
    '...oooooooo...',
    '.....oddo.....',
    '.....oddo.....',
    '.....oddo.....',
    '....oooooo....',
  ],
  WOOD_PAL,
);

export const SPRITE_CAR_BLUE: SpriteData = parseAsciiSprite(
  [
    '...ooooooo....',
    '..obccccccbo..',
    '.obbbbbbbbbbo.',
    'oobbbbbbbbbboo',
    'oybbbbbbbbbbyo',
    '.ookko..ookko.',
  ],
  {
    o: '#1e293b',
    b: '#3b82f6',
    c: '#bae6fd',
    y: '#fef08a',
    k: '#0f172a',
  },
);

export const SPRITE_CAR_RED: SpriteData = parseAsciiSprite(
  [
    '....ooooooo...',
    '..orccccccro..',
    '.orrrrrrrrrro.',
    'oorrrrrrrrrroo',
    'oyrrrrrrrrrryo',
    '.ookko..ookko.',
  ],
  {
    o: '#1e293b',
    r: '#ef4444',
    c: '#bae6fd',
    y: '#fef08a',
    k: '#0f172a',
  },
);

export const SPRITE_DNA_TANK: SpriteData = parseAsciiSprite(
  [
    '..oooooooo..',
    '.ommmmmmmmo.',
    '.okccccccko.',
    '.okcfffccko.',
    '.okccffccko.',
    '.okcfcccfko.',
    '.okccffccko.',
    '.okcfffccko.',
    '.okccccccko.',
    '.ommmmmmmmo.',
    '.okssssssko.',
    '..oooooooo..',
  ],
  WOOD_PAL,
);

export const SPRITE_LAB_BENCH: SpriteData = parseAsciiSprite(
  [
    '..oo...o..oo....',
    '..occo.o.orro...',
    '.oooooooooooooo.',
    '.offfffffffffko.',
    '.oaaaaaaaaaaaao.',
    '.oa..oooooo..ao.',
    '.oo..o....o..oo.',
  ],
  WOOD_PAL,
);

export const SPRITE_DRAFTING_TABLE: SpriteData = parseAsciiSprite(
  [
    '.oooooooooooooo.',
    '.offfffffffffko.',
    '.offccyyyccffko.',
    '.offfffffffffko.',
    '.oooooooooooooo.',
    '..oddo....oddo..',
    '..oddo....oddo..',
    '..oooo....oooo..',
  ],
  WOOD_PAL,
);

export const SPRITE_GREENSCREEN: SpriteData = parseAsciiSprite(
  [
    'oooooooooooooooooo',
    'ohhhhhhhhhhhhhhhho',
    'oggggggggggggggggo',
    'oggggggggggggggggo',
    'oggggggggggggggggo',
    'oggggggggggggggggo',
    'oggggggggggggggggo',
    'oeeeeeeeeeeeeeeeeo',
    'okoooooooooooooook',
    '.oo............oo.',
  ],
  WOOD_PAL,
);

export const SPRITE_CAMERA_TRIPOD: SpriteData = parseAsciiSprite(
  [
    '.oooooo..',
    'okkkkkkko',
    'okkkcckko',
    '.oooooo..',
    '...oo....',
    '..o..o...',
    '.o....o..',
  ],
  WOOD_PAL,
);

export const SPRITE_TURNSTILE: SpriteData = parseAsciiSprite(
  [
    'oooo',
    'oaao',
    'occo',
    'oaao',
    'oaao',
    'oooo',
  ],
  WOOD_PAL,
);

export const SPRITE_VENDING_GREEN: SpriteData = parseAsciiSprite(
  [
    'oooooooo',
    'oggggggo',
    'ogfccfgo',
    'ogryybgo',
    'ogfccfgo',
    'oggggggo',
    'ogkkkkgo',
    'ogkkkkgo',
    'oooooooo',
  ],
  WOOD_PAL,
);

export const SPRITE_VENDING_RED: SpriteData = parseAsciiSprite(
  [
    'oooooooo',
    'orrrrrro',
    'orcyybro',
    'orgffrro',
    'orcyybro',
    'orrrrrro',
    'orkkkkro',
    'orkkkkro',
    'oooooooo',
  ],
  WOOD_PAL,
);

export const SPRITE_ARCADE: SpriteData = parseAsciiSprite(
  [
    '.oooooo.',
    'okkkkkko',
    'okbccbko',
    'okcyycko',
    'okkkkkko',
    'okrygbko',
    'okkkkkko',
    'okkkkkko',
    'oooooooo',
  ],
  WOOD_PAL,
);

export const SPRITE_PASTRY_CASE: SpriteData = parseAsciiSprite(
  [
    '.oooooooooooo.',
    '.ocffffffffco.',
    '.ocyyppyyppco.',
    '.ocffffffffco.',
    'oooooooooooooo',
    'ollllllllllllo',
    'oddddddddddddo',
    'oooooooooooooo',
  ],
  WOOD_PAL,
);

export const SPRITE_DINING_TABLE: SpriteData = parseAsciiSprite(
  [
    '..oooooooooo..',
    '.ollllllllllo.',
    '.owwwwwwwwwwo.',
    '..ooo....ooo..',
    '....o....o....',
  ],
  WOOD_PAL,
);

export const SPRITE_WATER_COOLER: SpriteData = parseAsciiSprite(
  [
    '.oooo.',
    '.occo.',
    '.occo.',
    'oooooo',
    'offffo',
    'offffo',
    'oaaaao',
    'oooooo',
  ],
  WOOD_PAL,
);

export const SPRITE_ROOF_AC: SpriteData = parseAsciiSprite(
  [
    'oooooooooooo',
    'oaaaaaaaaaao',
    'oakkkkakkkko',
    'oaaaaaaaaaao',
    'oooooooooooo',
  ],
  WOOD_PAL,
);

export const SPRITE_ROOF_DISH: SpriteData = parseAsciiSprite(
  [
    '..ooo...',
    '.offfo..',
    'offccfo.',
    '.offfo..',
    '...oo...',
    '..oooo..',
  ],
  WOOD_PAL,
);

export const EMOTE_SPRITES: Record<string, SpriteData> = {
  working: parseAsciiSprite(
    [
      'oooooooooo',
      'offfffffko',
      'ofccffggfo',
      'offfffffko',
      'oooooooooo',
      '...ooo....',
    ],
    { o: '#1e293b', f: '#ffffff', k: '#cbd5e1', c: '#38bdf8', g: '#22c55e' },
  ),
  coffee: parseAsciiSprite(
    [
      'oooooooooo',
      'offfyyfffo',
      'offkkkkffo',
      'offfffffko',
      'oooooooooo',
      '...ooo....',
    ],
    { o: '#1e293b', f: '#ffffff', k: '#92400e', y: '#f59e0b' },
  ),
  chatting: parseAsciiSprite(
    [
      'oooooooooo',
      'offfffffko',
      'ofcfcfcfko',
      'offfffffko',
      'oooooooooo',
      '...ooo....',
    ],
    { o: '#1e293b', f: '#ffffff', k: '#cbd5e1', c: '#38bdf8' },
  ),
  gaming: parseAsciiSprite(
    [
      'oooooooooo',
      'offfffffko',
      'ofppffppfo',
      'offfffffko',
      'oooooooooo',
      '...ooo....',
    ],
    { o: '#1e293b', f: '#ffffff', k: '#cbd5e1', p: '#ec4899' },
  ),
};
