
export enum Rarity {
  COMMON = 'Common',
  RARE = 'Rare',
  EPIC = 'Epic',
  LEGENDARY = 'Legendary'
}

export interface Plushie {
  id: number;
  name: string;
  rarity: Rarity;
  xpValue: number;
  color: string;
  icon: string;
  bond: number;
  level: number;
}

export interface Move {
  id: number;
  name: string;
  dmg: number;
  price: number;
  desc: string;
  icon: string;
}

export interface Memory {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  date: number;
}

export interface GameState {
  stars: number;
  lvl: number;
  xp: number;
  milk: number;
  inv: Plushie[];
  ownedMoves: number[];
  ehp: number;
  discoveredIds: number[];
  logs: string[];
  lastSaved: number;
  activePetId?: number;
  dailyStreak: number;
  memories: Memory[];
  achievements: string[];
  resonanceScore: number;
}

export enum AppView {
  HOME = 'HOME',
  GACHA = 'GACHA',
  SHOP = 'SHOP',
  INVENTORY = 'INVENTORY',
  BATTLE = 'BATTLE',
  CATALOG = 'CATALOG',
  DIARY = 'DIARY',
  SOUL_LINK = 'SOUL_LINK',
  MEMORY_MAP = 'MEMORY_MAP',
  PET_ROOM = 'PET_ROOM',
  DREAM_TAP = 'DREAM_TAP',
  SHRINE = 'SHRINE'
}
