import { GameMap } from "../types";
import { MAP_WIDTH, MAP_HEIGHT, TILE_SIZE, DEFAULT_MAP } from "../constants";

// Completely local generation for instant results (1000x faster)
export const generateGameMap = async (theme: string): Promise<GameMap> => {
  // Initialize grid with zeros
  const tiles: number[][] = Array(MAP_HEIGHT).fill(0).map(() => Array(MAP_WIDTH).fill(0));

  // 1. Solid Borders
  for (let y = 0; y < MAP_HEIGHT; y++) {
    for (let x = 0; x < MAP_WIDTH; x++) {
      if (x === 0 || x === MAP_WIDTH - 1 || y === 0 || y === MAP_HEIGHT - 1) {
        tiles[y][x] = 1;
      }
    }
  }

  // 2. Procedural Platforms (Rows Strategy)
  // Define horizontal layers where platforms tend to appear
  const layers = [
      Math.floor(MAP_HEIGHT * 0.3), // Top
      Math.floor(MAP_HEIGHT * 0.55), // Middle
      Math.floor(MAP_HEIGHT * 0.8)  // Bottom
  ];

  layers.forEach((y, i) => {
      let x = 2;
      // Stagger start positions for variety
      if (i % 2 !== 0) x = 4;

      while (x < MAP_WIDTH - 2) {
          // Platform segment length (3 to 7 blocks)
          const segmentLen = Math.floor(Math.random() * 5) + 3; 
          // 40% chance solid wall, 60% jump-through platform
          const isSolid = Math.random() > 0.6; 
          
          if (x + segmentLen < MAP_WIDTH - 1) {
              for (let k = 0; k < segmentLen; k++) {
                  // Don't overwrite borders
                  if (tiles[y][x+k] === 0) {
                      tiles[y][x + k] = isSolid ? 1 : 2;
                  }
              }

              // Add vertical cover pillars on solid blocks occasionally
              if (isSolid && Math.random() < 0.25 && y > 4) {
                  // Build a pillar going up 2 blocks
                  tiles[y-1][Math.floor(x + segmentLen/2)] = 1;
                  tiles[y-2][Math.floor(x + segmentLen/2)] = 1;
              }

              // Add spikes sparingly on top of solid blocks
              if (isSolid && Math.random() < 0.15) {
                   tiles[y-1][Math.floor(x + segmentLen/2)] = 3;
              }
          }
          
          // Gap between platforms (2 to 4 blocks)
          x += segmentLen + Math.floor(Math.random() * 3) + 2;
      }
  });

  // 3. Random Scatter blocks for extra cover/verticality
  for(let i=0; i<6; i++) {
      const rx = Math.floor(Math.random() * (MAP_WIDTH - 4)) + 2;
      const ry = Math.floor(Math.random() * (MAP_HEIGHT - 6)) + 3;
      // Only place in empty space
      if (tiles[ry][rx] === 0) {
          tiles[ry][rx] = 1;
      }
  }

  // 4. Ensure Spawns are safe and on ground
  // We use fixed X positions but find the correct Y ground level
  const spawnXs = [3, MAP_WIDTH - 4];
  const activeSpawns = spawnXs.map(x => {
      let y = MAP_HEIGHT - 2;
      // Find ground from bottom up
      while (y > 0 && tiles[y][x] !== 0) {
          y--; // Move up if inside floor
      }
      // Ensure head clearance
      tiles[y][x] = 0;
      tiles[y-1][x] = 0;
      tiles[y-2][x] = 0;
      
      // Ensure something to stand on
      if (tiles[y+1][x] === 0) tiles[y+1][x] = 1;

      return { x, y };
  });

  return {
    tiles,
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    tileSize: TILE_SIZE,
    spawns: activeSpawns,
    theme
  };
};

export const getBotCommentary = async (event: string, winner: string, loser: string): Promise<string> => {
    const taunts = [
        "E Z.",
        "Skill issue detected.",
        "Target deleted.",
        "Try again?",
        "Calculated.",
        "Too slow.",
        "Lag?",
        "Human error.",
        "Bot supremacy.",
        "Just give up.",
        "Simulation complete."
    ];
    return taunts[Math.floor(Math.random() * taunts.length)];
};