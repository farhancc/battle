export interface Vector2 {
    x: number;
    y: number;
}

export interface Player {
    id: string;
    name: string;
    image?: string; // Data URL or Image URL
    color: string;
}

export interface PhysicsObject {
    id: string;
    position: Vector2;
    velocity: Vector2;
    radius: number;
    mass: number;
    type: 'player' | 'blade';
}

export interface PlayerState extends PhysicsObject {
    type: 'player';
    playerId: string;
    hasBlade: boolean;
    isEliminated: boolean;
    confused?: number; // Timer for confusion effect
    color: string;
    image?: string;
    name: string; // Added for display
    health: number;
    maxHealth: number;
    invulnerableUntil: number;
}

export interface BladeState extends PhysicsObject {
    type: 'blade';
    ownerId: string | null; // null if on ground
    rotation: number;
}

export interface MatchState {
    players: PlayerState[];
    blade: BladeState | null;
    arenaSize: Vector2;
    status: 'warmup' | 'playing' | 'victory' | 'ended';
    winnerId: string | null;
    timestamp: number;
}

export interface GameConfig {
    predeterminedWinnerId: string;
    arenaWidth: number;
    arenaHeight: number;
}

export const EVENTS = {
    MATCH_START: 'MATCH_START',
    MATCH_END: 'MATCH_END',
    BLADE_SPAWN: 'BLADE_SPAWN',
    BLADE_PICKUP: 'BLADE_PICKUP',
    COLLISION: 'COLLISION',
    DAMAGE: 'DAMAGE',
    ELIMINATION: 'ELIMINATION',
} as const;
