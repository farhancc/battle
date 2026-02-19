import { MatchState, PlayerState, Vector2 } from './types';

const FRICTION = 1.0; // No friction - keep moving forever
const WALL_BOUNCE = 1.0; // Gain energy from walls
const PLAYER_RADIUS = 15;
const MAX_SPEED = 27; // VERY FAST
const GRAVITY = 0.05; // Low gravity for floaty chaos
const BIAS_STRENGTH = 0.3; // Stronger bias

export class PhysicsEngine {
    constructor() {
    }

    update(state: MatchState, dt: number) {
        if (state.status !== 'playing' && state.status !== 'victory') return;

        // In victory mode, maybe slow time or just stop physics for non-winners?
        // For now, let's keep physics running but maybe apply high drag
        if (state.status === 'victory') {
            state.players.forEach(p => {
                p.velocity.x *= 0.9;
                p.velocity.y *= 0.9;


            });
            return;
        }

        state.players.forEach(player => {
            if (player.isEliminated) return;

            // Apply Gravity
            player.velocity.y += GRAVITY;

            // Apply Friction (None)
            player.velocity.x *= FRICTION;
            player.velocity.y *= FRICTION;
            player.radius = PLAYER_RADIUS
            // Cap Speed?
            const speed = Math.sqrt(player.velocity.x ** 2 + player.velocity.y ** 2);
            if (speed > MAX_SPEED) {
                const scale = MAX_SPEED / speed;
                player.velocity.x *= scale;
                player.velocity.y *= scale;
            }

            // Update Position
            player.position.x += player.velocity.x;
            player.position.y += player.velocity.y;

            // Wall Collisions
            this.handleWallCollisions(player, state.arenaSize);

            // Apply Bias towards Predetermined Winner
            if (state.winnerId) {
                this.applyBias(player, state);
            }
        });

        // Player-Player Collisions
        this.resolvePlayerCollisions(state);
    }

    private handleWallCollisions(player: PlayerState, arenaSize: Vector2) {
        if (player.position.x - player.radius < 0) {
            player.position.x = player.radius;
            player.velocity.x *= -WALL_BOUNCE;
        } else if (player.position.x + player.radius > arenaSize.x) {
            player.position.x = arenaSize.x - player.radius;
            player.velocity.x *= -WALL_BOUNCE;
        }

        if (player.position.y - player.radius < 0) {
            player.position.y = player.radius;
            player.velocity.y *= -WALL_BOUNCE;
        } else if (player.position.y + player.radius > arenaSize.y) {
            player.position.y = arenaSize.y - player.radius;
            player.velocity.y *= -WALL_BOUNCE;
        }
    }

    // ... handleWallCollisions ...

    private resolvePlayerCollisions(state: MatchState) {
        const p1 = state.players[0];
        const p2 = state.players[1];

        if (!p1 || !p2 || p1.isEliminated || p2.isEliminated) return;

        const dx = p2.position.x - p1.position.x;
        const dy = p2.position.y - p1.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const minDistance = p1.radius + p2.radius;

        if (distance < minDistance) {
            // Collision handling
            const angle = Math.atan2(dy, dx);
            const sin = Math.sin(angle);
            const cos = Math.cos(angle);

            // Rotate velocities
            const v1 = {
                x: p1.velocity.x * cos + p1.velocity.y * sin,
                y: p1.velocity.y * cos - p1.velocity.x * sin,
            };
            const v2 = {
                x: p2.velocity.x * cos + p2.velocity.y * sin,
                y: p2.velocity.y * cos - p2.velocity.x * sin,
            };

            // Swap x velocities (perfect elastic collision implication for equal mass)
            // HYPER ACTIVE BOUNCE
            const BOUNCE_FACTOR = 1.5;
            const temp = v1.x;
            v1.x = v2.x * BOUNCE_FACTOR;
            v2.x = temp * BOUNCE_FACTOR;

            // Rotate back
            p1.velocity.x = v1.x * cos - v1.y * sin;
            p1.velocity.y = v1.y * cos + v1.x * sin;
            p2.velocity.x = v2.x * cos - v2.y * sin;
            p2.velocity.y = v2.y * cos + v2.x * sin;

            // Separate overlapping circles
            const overlap = minDistance - distance;
            const separationX = (overlap / 2) * Math.cos(angle);
            const separationY = (overlap / 2) * Math.sin(angle);

            p1.position.x -= separationX;
            p1.position.y -= separationY;
            p2.position.x += separationX;
            p2.position.y += separationY;
        }
    }

    private applyBias(player: PlayerState, state: MatchState) {
        if (state.winnerId === player.playerId) {
            if (!player.hasBlade && state.blade && !state.blade.ownerId) {
                // Nudge towards blade
                const dx = state.blade.position.x - player.position.x;
                const dy = state.blade.position.y - player.position.y;
                this.applyForce(player, dx, dy, BIAS_STRENGTH);
            } else if (player.hasBlade) {
                // Nudge towards opponent
                const opponent = state.players.find(p => p.playerId !== player.playerId);
                if (opponent) {
                    const dx = opponent.position.x - player.position.x;
                    const dy = opponent.position.y - player.position.y;
                    this.applyForce(player, dx, dy, BIAS_STRENGTH);
                }
            }
        } else {
            // Random movement for the loser to keep them active
            player.velocity.x += (Math.random() - 0.5) * 0.1;
            player.velocity.y += (Math.random() - 0.5) * 0.1;
        }
    }

    private applyForce(player: PlayerState, dx: number, dy: number, magnitude: number) {
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist === 0) return;
        player.velocity.x += (dx / dist) * magnitude;
        player.velocity.y += (dy / dist) * magnitude;
    }
}