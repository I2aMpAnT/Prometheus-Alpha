// Player data types
export interface PlayerPosition {
  x: number;
  y: number;
  z: number;
}

export interface PlayerRotation {
  yaw: number;    // Horizontal rotation (looking left/right)
  pitch?: number; // Vertical rotation (looking up/down)
}

export interface Player {
  id: string;
  name: string;
  team: TeamColor;
  position: PlayerPosition;
  rotation: PlayerRotation;
  isAlive: boolean;
  health?: number;
  weapon?: string;
}

export type TeamColor = 'red' | 'blue' | 'green' | 'yellow' | 'neutral';

export interface PlayerFrame {
  timestamp: number;
  players: Player[];
}

export interface CSVPlayerRow {
  timestamp: number;
  playerId: string;
  playerName: string;
  team: string;
  posX: number;
  posY: number;
  posZ: number;
  rotationYaw: number;
  rotationPitch?: number;
  isAlive: boolean | string | number;
  health?: number;
  weapon?: string;
}

// Stream data types
export interface StreamConfig {
  url: string;
  type: 'websocket' | 'http-polling';
  pollInterval?: number;
}

export type StreamStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface StreamState {
  status: StreamStatus;
  config: StreamConfig | null;
  lastUpdate: number | null;
  error: string | null;
}

// BSP Map types
export interface BSPMap {
  name: string;
  bounds: {
    min: PlayerPosition;
    max: PlayerPosition;
  };
  surfaces?: BSPSurface[];
}

export interface BSPSurface {
  vertices: number[];
  indices: number[];
  material?: string;
}

// Playback state
export interface PlaybackState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  speed: number;
  frames: PlayerFrame[];
  currentFrameIndex: number;
}

// Team color mappings
export const TEAM_COLORS: Record<TeamColor, string> = {
  red: '#ef4444',
  blue: '#3b82f6',
  green: '#22c55e',
  yellow: '#eab308',
  neutral: '#9ca3af'
};

export const TEAM_COLORS_HEX: Record<TeamColor, number> = {
  red: 0xef4444,
  blue: 0x3b82f6,
  green: 0x22c55e,
  yellow: 0xeab308,
  neutral: 0x9ca3af
};
