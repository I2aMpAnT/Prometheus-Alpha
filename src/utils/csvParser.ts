import Papa from 'papaparse';
import type { Player, PlayerFrame, TeamColor, CSVPlayerRow } from '../types';

/**
 * Parse team color from various string formats
 */
function parseTeamColor(team: string): TeamColor {
  const normalized = team.toLowerCase().trim();

  if (normalized === 'red' || normalized === '0' || normalized === 'r') {
    return 'red';
  }
  if (normalized === 'blue' || normalized === '1' || normalized === 'b') {
    return 'blue';
  }
  if (normalized === 'green' || normalized === '2' || normalized === 'g') {
    return 'green';
  }
  if (normalized === 'yellow' || normalized === '3' || normalized === 'y') {
    return 'yellow';
  }

  return 'neutral';
}

/**
 * Parse boolean from various formats
 */
function parseBoolean(value: boolean | string | number | undefined): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  if (typeof value === 'string') {
    const normalized = value.toLowerCase().trim();
    return normalized === 'true' || normalized === '1' || normalized === 'yes' || normalized === 'alive';
  }
  return true; // Default to alive
}

/**
 * Normalize column name to handle various CSV formats
 */
function normalizeColumnName(name: string): string {
  return name.toLowerCase().replace(/[_\s-]/g, '');
}

/**
 * Map CSV row to internal format based on column names
 */
function mapCSVRow(row: Record<string, unknown>): CSVPlayerRow | null {
  const normalized: Record<string, unknown> = {};

  // Create normalized key mapping
  for (const [key, value] of Object.entries(row)) {
    normalized[normalizeColumnName(key)] = value;
  }

  // Try to extract required fields
  const timestamp = Number(
    normalized['timestamp'] ??
    normalized['time'] ??
    normalized['t'] ??
    normalized['frame'] ??
    0
  );

  const playerId = String(
    normalized['playerid'] ??
    normalized['id'] ??
    normalized['player'] ??
    ''
  );

  const playerName = String(
    normalized['playername'] ??
    normalized['name'] ??
    normalized['player'] ??
    playerId
  );

  const team = String(
    normalized['team'] ??
    normalized['teamcolor'] ??
    normalized['side'] ??
    'neutral'
  );

  const posX = Number(normalized['posx'] ?? normalized['x'] ?? normalized['positionx'] ?? 0);
  const posY = Number(normalized['posy'] ?? normalized['y'] ?? normalized['positiony'] ?? 0);
  const posZ = Number(normalized['posz'] ?? normalized['z'] ?? normalized['positionz'] ?? 0);

  const rotationYaw = Number(
    normalized['rotationyaw'] ??
    normalized['yaw'] ??
    normalized['rotation'] ??
    normalized['heading'] ??
    normalized['angle'] ??
    0
  );

  const rotationPitch = Number(
    normalized['rotationpitch'] ??
    normalized['pitch'] ??
    0
  );

  const isAlive = normalized['isalive'] ?? normalized['alive'] ?? normalized['status'] ?? true;
  const health = Number(normalized['health'] ?? normalized['hp'] ?? 100);
  const weapon = String(normalized['weapon'] ?? normalized['currentweapon'] ?? '');

  if (!playerId) {
    return null;
  }

  return {
    timestamp,
    playerId,
    playerName,
    team,
    posX,
    posY,
    posZ,
    rotationYaw,
    rotationPitch,
    isAlive,
    health,
    weapon: weapon || undefined,
  };
}

/**
 * Convert CSV row data to Player object
 */
function csvRowToPlayer(row: CSVPlayerRow): Player {
  return {
    id: row.playerId,
    name: row.playerName,
    team: parseTeamColor(row.team),
    position: {
      x: row.posX,
      y: row.posY,
      z: row.posZ,
    },
    rotation: {
      yaw: row.rotationYaw,
      pitch: row.rotationPitch,
    },
    isAlive: parseBoolean(row.isAlive),
    health: row.health,
    weapon: row.weapon,
  };
}

/**
 * Group rows by timestamp to create frames
 */
function groupIntoFrames(rows: CSVPlayerRow[]): PlayerFrame[] {
  const frameMap = new Map<number, Player[]>();

  for (const row of rows) {
    const player = csvRowToPlayer(row);
    const existing = frameMap.get(row.timestamp) || [];

    // Check if player already exists in this frame (update instead of add)
    const existingIndex = existing.findIndex((p) => p.id === player.id);
    if (existingIndex >= 0) {
      existing[existingIndex] = player;
    } else {
      existing.push(player);
    }

    frameMap.set(row.timestamp, existing);
  }

  // Convert map to array and sort by timestamp
  const frames: PlayerFrame[] = [];
  for (const [timestamp, players] of frameMap) {
    frames.push({ timestamp, players });
  }

  frames.sort((a, b) => a.timestamp - b.timestamp);

  return frames;
}

export interface ParseResult {
  success: boolean;
  frames: PlayerFrame[];
  error?: string;
  stats: {
    totalRows: number;
    validRows: number;
    uniquePlayers: number;
    frameCount: number;
    duration: number;
  };
}

/**
 * Parse CSV file content into player frames
 */
export function parseCSV(content: string): Promise<ParseResult> {
  return new Promise((resolve) => {
    Papa.parse<Record<string, unknown>>(content, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => {
        try {
          const totalRows = results.data.length;
          const validRows: CSVPlayerRow[] = [];

          for (const row of results.data) {
            const mapped = mapCSVRow(row);
            if (mapped) {
              validRows.push(mapped);
            }
          }

          const frames = groupIntoFrames(validRows);

          // Calculate stats
          const uniquePlayers = new Set(validRows.map((r) => r.playerId)).size;
          const duration = frames.length > 0
            ? frames[frames.length - 1].timestamp - frames[0].timestamp
            : 0;

          resolve({
            success: true,
            frames,
            stats: {
              totalRows,
              validRows: validRows.length,
              uniquePlayers,
              frameCount: frames.length,
              duration,
            },
          });
        } catch (error) {
          resolve({
            success: false,
            frames: [],
            error: error instanceof Error ? error.message : 'Unknown error parsing CSV',
            stats: {
              totalRows: 0,
              validRows: 0,
              uniquePlayers: 0,
              frameCount: 0,
              duration: 0,
            },
          });
        }
      },
      error: (error) => {
        resolve({
          success: false,
          frames: [],
          error: error.message,
          stats: {
            totalRows: 0,
            validRows: 0,
            uniquePlayers: 0,
            frameCount: 0,
            duration: 0,
          },
        });
      },
    });
  });
}

/**
 * Parse CSV file
 */
export async function parseCSVFile(file: File): Promise<ParseResult> {
  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      const content = e.target?.result as string;
      const result = await parseCSV(content);
      resolve(result);
    };

    reader.onerror = () => {
      resolve({
        success: false,
        frames: [],
        error: 'Failed to read file',
        stats: {
          totalRows: 0,
          validRows: 0,
          uniquePlayers: 0,
          frameCount: 0,
          duration: 0,
        },
      });
    };

    reader.readAsText(file);
  });
}

/**
 * Generate sample CSV content for testing
 */
export function generateSampleCSV(): string {
  const headers = 'timestamp,playerId,playerName,team,posX,posY,posZ,rotationYaw,isAlive,health,weapon';
  const rows: string[] = [headers];

  const players = [
    { id: 'player1', name: 'Master Chief', team: 'blue' },
    { id: 'player2', name: 'Arbiter', team: 'blue' },
    { id: 'player3', name: 'Red Spartan', team: 'red' },
    { id: 'player4', name: 'Red Elite', team: 'red' },
  ];

  // Generate 100 frames of movement
  for (let frame = 0; frame < 100; frame++) {
    const timestamp = frame * 100; // 100ms per frame

    for (const player of players) {
      const angle = (frame * 0.05) + (players.indexOf(player) * Math.PI / 2);
      const radius = 10 + Math.sin(frame * 0.02) * 3;

      const posX = Math.cos(angle) * radius;
      const posY = Math.sin(angle) * radius;
      const posZ = 0;
      const yaw = (angle * 180) / Math.PI;

      rows.push(
        `${timestamp},${player.id},${player.name},${player.team},${posX.toFixed(2)},${posY.toFixed(2)},${posZ.toFixed(2)},${yaw.toFixed(2)},true,100,assault_rifle`
      );
    }
  }

  return rows.join('\n');
}
