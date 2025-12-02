import type { Player, StreamConfig, TeamColor } from '../types';
import { usePlayerStore } from '../store/usePlayerStore';

/**
 * Handles real-time data streaming for player updates
 */
export class StreamHandler {
  private ws: WebSocket | null = null;
  private pollInterval: number | null = null;
  private config: StreamConfig | null = null;

  /**
   * Connect to a data stream
   */
  connect(config: StreamConfig): void {
    this.config = config;
    const store = usePlayerStore.getState();

    store.setStreamConfig(config);
    store.setStreamStatus('connecting');
    store.setStreamError(null);

    if (config.type === 'websocket') {
      this.connectWebSocket(config.url);
    } else {
      this.startPolling(config.url, config.pollInterval || 1000);
    }
  }

  /**
   * Disconnect from the current stream
   */
  disconnect(): void {
    const store = usePlayerStore.getState();

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    if (this.pollInterval !== null) {
      window.clearInterval(this.pollInterval);
      this.pollInterval = null;
    }

    this.config = null;
    store.setStreamStatus('disconnected');
    store.setStreamConfig(null);
  }

  /**
   * Connect via WebSocket
   */
  private connectWebSocket(url: string): void {
    const store = usePlayerStore.getState();

    try {
      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        store.setStreamStatus('connected');
        console.log('[StreamHandler] WebSocket connected');
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleIncomingData(data);
        } catch (error) {
          console.error('[StreamHandler] Failed to parse message:', error);
        }
      };

      this.ws.onerror = (event) => {
        console.error('[StreamHandler] WebSocket error:', event);
        store.setStreamError('WebSocket connection error');
      };

      this.ws.onclose = () => {
        store.setStreamStatus('disconnected');
        console.log('[StreamHandler] WebSocket disconnected');

        // Attempt reconnection if config still exists
        if (this.config) {
          setTimeout(() => {
            if (this.config?.type === 'websocket') {
              console.log('[StreamHandler] Attempting reconnection...');
              this.connectWebSocket(this.config.url);
            }
          }, 3000);
        }
      };
    } catch (error) {
      store.setStreamError(error instanceof Error ? error.message : 'Failed to connect');
      store.setStreamStatus('error');
    }
  }

  /**
   * Start HTTP polling
   */
  private startPolling(url: string, interval: number): void {
    const store = usePlayerStore.getState();

    const poll = async () => {
      try {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        this.handleIncomingData(data);
        store.setStreamStatus('connected');
      } catch (error) {
        console.error('[StreamHandler] Polling error:', error);
        store.setStreamError(error instanceof Error ? error.message : 'Polling failed');
      }
    };

    // Initial poll
    poll();

    // Set up interval
    this.pollInterval = window.setInterval(poll, interval);
    store.setStreamStatus('connected');
  }

  /**
   * Handle incoming player data
   */
  private handleIncomingData(data: unknown): void {
    const store = usePlayerStore.getState();

    // Handle various data formats
    let players: Player[] = [];

    if (Array.isArray(data)) {
      // Array of players
      players = data.map((p) => this.normalizePlayerData(p));
    } else if (typeof data === 'object' && data !== null) {
      const obj = data as Record<string, unknown>;

      if ('players' in obj && Array.isArray(obj.players)) {
        // { players: [...] } format
        players = (obj.players as unknown[]).map((p) => this.normalizePlayerData(p));
      } else if ('data' in obj && Array.isArray(obj.data)) {
        // { data: [...] } format
        players = (obj.data as unknown[]).map((p) => this.normalizePlayerData(p));
      } else if ('id' in obj || 'playerId' in obj) {
        // Single player update
        const player = this.normalizePlayerData(obj);
        const existingPlayers = store.players;
        const existingIndex = existingPlayers.findIndex((p) => p.id === player.id);

        if (existingIndex >= 0) {
          players = [...existingPlayers];
          players[existingIndex] = player;
        } else {
          players = [...existingPlayers, player];
        }

        store.setPlayers(players);
        return;
      }
    }

    if (players.length > 0) {
      store.setPlayers(players);
    }
  }

  /**
   * Normalize player data from various formats
   */
  private normalizePlayerData(data: unknown): Player {
    const obj = data as Record<string, unknown>;

    const parseTeam = (team: unknown): TeamColor => {
      if (typeof team === 'string') {
        const t = team.toLowerCase();
        if (t === 'red' || t === '0') return 'red';
        if (t === 'blue' || t === '1') return 'blue';
        if (t === 'green' || t === '2') return 'green';
        if (t === 'yellow' || t === '3') return 'yellow';
      }
      if (typeof team === 'number') {
        const teams: TeamColor[] = ['red', 'blue', 'green', 'yellow'];
        return teams[team] || 'neutral';
      }
      return 'neutral';
    };

    return {
      id: String(obj.id ?? obj.playerId ?? obj.player_id ?? ''),
      name: String(obj.name ?? obj.playerName ?? obj.player_name ?? 'Unknown'),
      team: parseTeam(obj.team ?? obj.teamColor ?? obj.team_color),
      position: {
        x: Number(obj.x ?? (obj.position as Record<string, unknown>)?.x ?? (obj.pos as Record<string, unknown>)?.x ?? 0),
        y: Number(obj.y ?? (obj.position as Record<string, unknown>)?.y ?? (obj.pos as Record<string, unknown>)?.y ?? 0),
        z: Number(obj.z ?? (obj.position as Record<string, unknown>)?.z ?? (obj.pos as Record<string, unknown>)?.z ?? 0),
      },
      rotation: {
        yaw: Number(obj.yaw ?? obj.rotation ?? (obj.rotation as Record<string, unknown>)?.yaw ?? 0),
        pitch: Number(obj.pitch ?? (obj.rotation as Record<string, unknown>)?.pitch ?? 0),
      },
      isAlive: obj.isAlive !== false && obj.alive !== false && obj.is_alive !== false,
      health: Number(obj.health ?? obj.hp ?? 100),
      weapon: obj.weapon ? String(obj.weapon) : undefined,
    };
  }

  /**
   * Send data to the stream (for bidirectional communication)
   */
  send(data: unknown): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }
}

// Singleton instance
export const streamHandler = new StreamHandler();
