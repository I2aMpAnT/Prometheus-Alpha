import { create } from 'zustand';
import type { Player, PlayerFrame, PlaybackState, StreamState, StreamConfig, TeamColor } from '../types';

interface PlayerStore {
  // Current players state
  players: Player[];
  setPlayers: (players: Player[]) => void;
  updatePlayer: (playerId: string, updates: Partial<Player>) => void;

  // Playback state for CSV data
  playback: PlaybackState;
  loadFrames: (frames: PlayerFrame[]) => void;
  play: () => void;
  pause: () => void;
  stop: () => void;
  setSpeed: (speed: number) => void;
  seekTo: (time: number) => void;
  setCurrentFrame: (index: number) => void;

  // Stream state for live data
  stream: StreamState;
  setStreamConfig: (config: StreamConfig | null) => void;
  setStreamStatus: (status: StreamState['status']) => void;
  setStreamError: (error: string | null) => void;

  // Map info
  mapName: string;
  setMapName: (name: string) => void;

  // Stats
  stats: {
    totalFrames: number;
    uniquePlayers: number;
    duration: number;
  };
}

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  // Players
  players: [],
  setPlayers: (players) => set({ players }),
  updatePlayer: (playerId, updates) => set((state) => ({
    players: state.players.map((p) =>
      p.id === playerId ? { ...p, ...updates } : p
    ),
  })),

  // Playback
  playback: {
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    speed: 1,
    frames: [],
    currentFrameIndex: 0,
  },

  loadFrames: (frames) => {
    if (frames.length === 0) return;

    const duration = frames[frames.length - 1].timestamp - frames[0].timestamp;
    const uniquePlayerIds = new Set<string>();
    frames.forEach((frame) => {
      frame.players.forEach((p) => uniquePlayerIds.add(p.id));
    });

    set({
      playback: {
        isPlaying: false,
        currentTime: 0,
        duration,
        speed: 1,
        frames,
        currentFrameIndex: 0,
      },
      players: frames[0].players,
      stats: {
        totalFrames: frames.length,
        uniquePlayers: uniquePlayerIds.size,
        duration,
      },
    });
  },

  play: () => set((state) => ({
    playback: { ...state.playback, isPlaying: true },
  })),

  pause: () => set((state) => ({
    playback: { ...state.playback, isPlaying: false },
  })),

  stop: () => set((state) => ({
    playback: {
      ...state.playback,
      isPlaying: false,
      currentTime: 0,
      currentFrameIndex: 0,
    },
    players: state.playback.frames[0]?.players || [],
  })),

  setSpeed: (speed) => set((state) => ({
    playback: { ...state.playback, speed },
  })),

  seekTo: (time) => {
    const { playback } = get();
    const { frames } = playback;

    if (frames.length === 0) return;

    const startTime = frames[0].timestamp;
    const targetTime = startTime + time;

    // Find the frame closest to the target time
    let frameIndex = 0;
    for (let i = 0; i < frames.length; i++) {
      if (frames[i].timestamp <= targetTime) {
        frameIndex = i;
      } else {
        break;
      }
    }

    set({
      playback: { ...playback, currentTime: time, currentFrameIndex: frameIndex },
      players: frames[frameIndex].players,
    });
  },

  setCurrentFrame: (index) => {
    const { playback } = get();
    const { frames } = playback;

    if (index < 0 || index >= frames.length) return;

    const startTime = frames[0].timestamp;
    const currentTime = frames[index].timestamp - startTime;

    set({
      playback: { ...playback, currentFrameIndex: index, currentTime },
      players: frames[index].players,
    });
  },

  // Stream
  stream: {
    status: 'disconnected',
    config: null,
    lastUpdate: null,
    error: null,
  },

  setStreamConfig: (config) => set((state) => ({
    stream: { ...state.stream, config },
  })),

  setStreamStatus: (status) => set((state) => ({
    stream: { ...state.stream, status, lastUpdate: Date.now() },
  })),

  setStreamError: (error) => set((state) => ({
    stream: { ...state.stream, error, status: error ? 'error' : state.stream.status },
  })),

  // Map
  mapName: 'Unknown Map',
  setMapName: (name) => set({ mapName: name }),

  // Stats
  stats: {
    totalFrames: 0,
    uniquePlayers: 0,
    duration: 0,
  },
}));
