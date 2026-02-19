import { BladeState, MatchState, PlayerState, Vector2 } from './types';

const BLADE_SPAWN_MIN_TIME = 3000;
const BLADE_SPAWN_MAX_TIME = 5000;
const BLADE_RADIUS = 10;

export class BladeSystem {
    private nextSpawnTime: number = 0;

    constructor() {
        this.scheduleNextSpawn(0);
    }

    update(state: MatchState, now: number) {
        if (state.status !== 'playing') return;

        // Handle Spawning
        // Spawn if no blade exists in the world (regardless of if someone holds one)
        if (!state.blade) {
            if (this.nextSpawnTime === 0 || now >= this.nextSpawnTime) {
                if (this.nextSpawnTime === 0 && now > 0) {
                    // First spawn setup
                    this.scheduleNextSpawn(now);
                } else {
                    this.spawnBlade(state);
                    this.scheduleNextSpawn(now);
                }
            }
        }

        // Handle Pickup
        if (state.blade && !state.blade.ownerId) {
            this.checkPickup(state);
        }

        // Handle Rotation/Animation of blade if stationary (optional visual update logic could go here or in Render)
        if (state.blade && !state.blade.ownerId) {
            state.blade.rotation += 0.05;
        }
    }

    private scheduleNextSpawn(now: number) {
        const delay = Math.random() * (BLADE_SPAWN_MAX_TIME - BLADE_SPAWN_MIN_TIME) + BLADE_SPAWN_MIN_TIME;
        this.nextSpawnTime = now + delay;
    }

    private spawnBlade(state: MatchState) {
        const margin = 50;
        const x = Math.random() * (state.arenaSize.x - 2 * margin) + margin;
        const y = Math.random() * (state.arenaSize.y - 2 * margin) + margin;

        state.blade = {
            id: `blade-${Date.now()}`,
            position: { x, y },
            velocity: { x: 0, y: 0 },
            radius: BLADE_RADIUS,
            mass: 0,
            type: 'blade',
            ownerId: null,
            rotation: 0,
        };
    }

    private checkPickup(state: MatchState) {
        if (!state.blade) return;

        for (const player of state.players) {
            const dx = player.position.x - state.blade.position.x;
            const dy = player.position.y - state.blade.position.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < player.radius + state.blade.radius) {
                // Pickup!
                this.equipBlade(state, player.playerId);
                break;
            }
        }
    }

    private equipBlade(state: MatchState, playerId: string) {
        // Remove blade from world physics object
        state.blade = null;

        // Update player states
        state.players.forEach(p => {
            if (p.playerId === playerId) {
                p.hasBlade = true;
            } else {
                p.hasBlade = false; // Ensure only one holds it (though logic shouldn't allow double pickup)
            }
        });
    }
}
