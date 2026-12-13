export type AgentState =
  | 'working'
  | 'chatting'
  | 'coffee'
  | 'rest'
  | 'gaming'
  | 'walking'
  | 'idle';

export type Direction = 'down' | 'left' | 'right' | 'up';

export type HairStyle =
  | 'executive'
  | 'short_fade'
  | 'bob'
  | 'hijab'
  | 'pompadour'
  | 'ponytail';

export type AccessoryType =
  | 'glasses'
  | 'round_glasses'
  | 'headset'
  | 'mic_headset'
  | 'badge'
  | 'none';

export interface AvatarConfig {
  skin: string;
  hair: string;
  hairStyle: HairStyle | string;
  outfit: string;
  pants: string;
  accessory: AccessoryType | string;
}

export interface TokenMetrics {
  input: number;
  cacheRead: number;
  output: number;
}

export interface AgentData {
  id: string;
  name: string;
  fullTitle: string;
  division: string;
  room: string;
  color: string;
  gender: 'male' | 'female' | string;
  avatar: AvatarConfig;
  reportsTo?: string | null;
  state: AgentState;
  model: string;
  thoughtBubble: string;
  tokens: TokenMetrics;
  isSubagent?: boolean;
  isSpecialist?: boolean;
}

export interface InteractionData {
  ts?: string;
  from: string;
  to: string;
  kind?: string;
  label?: string;
  summary?: string;
}

export interface ConversationMeta {
  id: string;
  title: string;
  isLive?: boolean;
  model?: string;
  mtime?: number;
}

export interface SelectedConversation {
  id: string;
  title: string;
  isLive: boolean;
  model: string;
  tokens: TokenMetrics;
  mtime: number;
}

export interface OfficeStats {
  working: number;
  chatting: number;
  coffee: number;
  rest: number;
  gaming: number;
  walking: number;
  [key: string]: number;
}

export interface OfficeSnapshot {
  now: number;
  conversations: ConversationMeta[];
  selected: SelectedConversation | null;
  agents: AgentData[];
  interactions: InteractionData[];
  stats: OfficeStats;
}

export interface ReplayFrame {
  ts?: string;
  step?: number;
  label?: string;
  activeTeam?: string;
  agents?: AgentData[];
  interactions?: InteractionData[];
}

export interface ReplayResponse {
  id?: string;
  title?: string;
  frames: ReplayFrame[];
}

export type ViewMode = 'live' | 'replay' | 'demo';
export type OfficeTheme = 'day' | 'night';
export type LabelMode = 'hover' | 'auto' | 'all';
export type CameraPreset = 'iso' | 'lounge' | 'floor1' | 'floor2' | 'floor3' | 'roof';

/** 2D array of hex color strings: '' = transparent, '#RRGGBB' or '#RRGGBBAA'. [row][col] */
export type SpriteData = string[][];
