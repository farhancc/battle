import { PhysicsEngine } from './PhysicsEngine';
import { BladeSystem } from './BladeSystem';
import { RenderEngine } from './RenderEngine';
import { SoundEngine } from './SoundEngine';
import { MatchState, Player, GameConfig, EVENTS, PlayerState } from './types';

export class MatchController {
    private physics: PhysicsEngine;
    private bladeSystem: BladeSystem;
    private renderEngine: RenderEngine;
    private soundEngine: SoundEngine;

    private state: MatchState | null = null;
    private animationFrameId: number | null = null;
    private lastTime: number = 0;

    private eventListeners: Map<string, Function[]> = new Map();

    constructor(
        canvas: HTMLCanvasElement,
        soundEngine: SoundEngine
    ) {
        this.physics = new PhysicsEngine();
        this.bladeSystem = new BladeSystem();
        this.renderEngine = new RenderEngine();
        this.renderEngine.setCanvas(canvas);
        this.soundEngine = soundEngine;
    }

    startMatch(players: Player[], config: GameConfig) {
        this.stop();
        if (players.length !== 2) throw new Error("Match requires exactly 2 players");

        // Initialize State
        this.bladeSystem = new BladeSystem();
        this.state = {
            players: players.map((p, i) => ({
                id: `obj-${p.id}`,
                playerId: p.id,
                // Start on opposite sides
                position: {
                    x: i === 0 ? config.arenaWidth * 0.25 : config.arenaWidth * 0.75,
                    y: config.arenaHeight / 2
                },
                // Random initial velocity
                velocity: {
                    x: (Math.random() - 0.5) * 24,
                    y: (Math.random() - 0.5) * 24
                },
                radius: 20, // config.playerSize
                mass: 1,
                type: 'player',
                hasBlade: false,
                isEliminated: false,
                health: 3,
                maxHealth: 3,
                invulnerableUntil: 0,
                color: p.color,
                image: p.image,
                name: p.name
            } as unknown as PlayerState)), // Cast to fix type intersection if needed, or rely on Structural Typing
            blade: null,
            arenaSize: { x: config.arenaWidth, y: config.arenaHeight },
            status: 'playing',
            winnerId: config.predeterminedWinnerId,
            timestamp: Date.now()
        };

        this.lastTime = performance.now();
        this.loop();

        this.emit(EVENTS.MATCH_START, this.state);
        this.soundEngine.play('entry');
    }

    private loop = () => {
        if (!this.state || this.state.status === 'ended') return;

        const now = performance.now();
        let dt = (now - this.lastTime) / 1000; // Delta time in seconds
        this.lastTime = now;

        if (dt > 0.1) dt = 0.1;

        // 1. Update Physics
        this.physics.update(this.state, dt);

        // 2. Update Blade System
        this.bladeSystem.update(this.state, now);

        // 3. Check Win Condition / Kill
        this.checkHitCondition();

        // 4. Render
        this.renderEngine.draw(this.state);

        this.animationFrameId = requestAnimationFrame(this.loop);
    };

    private checkHitCondition() {
        if (!this.state || this.state.status !== 'playing') return;

        const p1 = this.state.players[0];
        const p2 = this.state.players[1];
        const now = Date.now();

        if (p1.hasBlade || p2.hasBlade) {
            // Simple distance check for hit
            const dx = p2.position.x - p1.position.x;
            const dy = p2.position.y - p1.position.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            // Hit radius
            if (dist < p1.radius + p2.radius + 10) {
                const attacker = p1.hasBlade ? p1 : p2;
                const victim = p1.hasBlade ? p2 : p1;

                if (victim.invulnerableUntil > now) return;

                this.handleHit(attacker, victim);
            }
        }
    }

    private handleHit(attacker: PlayerState, victim: PlayerState) {
        victim.health--;
        victim.invulnerableUntil = Date.now() + 1000; // 1s invulnerability

        // Knockback (Stronger than normal collision)
        const dx = victim.position.x - attacker.position.x;
        const dy = victim.position.y - attacker.position.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;

        const knockbackForce = 15;
        // Add to existing velocity for chaos
        victim.velocity.x += (dx / dist) * knockbackForce;
        victim.velocity.y += (dy / dist) * knockbackForce;



        // Juice
        this.renderEngine.triggerShake(10);
        this.renderEngine.triggerFlash(2); // Short flash
        this.renderEngine.spawnParticles(victim.position.x, victim.position.y, victim.color, 30);

        this.soundEngine.play('impact');
        this.emit(EVENTS.DAMAGE, { attacker, victim });

        if (victim.health <= 0) {
            this.handleElimination(attacker, victim);
        }
    }

    private handleElimination(killer: PlayerState, victim: PlayerState) {
        if (!this.state || this.state.status !== 'playing') return;

        victim.isEliminated = true;
        this.state.status = 'victory'; // Transition to victory phase
        this.state.winnerId = killer.playerId; // Update winner ID to actual killer

        // Big Juice for Final Kill
        this.soundEngine.play('impact');
        this.renderEngine.triggerShake(40);
        this.renderEngine.triggerFlash(15);
        this.renderEngine.spawnParticles(victim.position.x, victim.position.y, victim.color, 150);

        // Dispatch events
        this.emit(EVENTS.ELIMINATION, { killer, victim });
        this.emit(EVENTS.MATCH_END, { winnerId: killer.playerId });
    }

    resize(width: number, height: number) {
        if (!this.state) return;
        this.state.arenaSize = { x: width, y: height };
        // Optionally reposition players if they are out of bounds?
        // simple clamp for now
        this.state.players.forEach(p => {
            p.position.x = Math.min(p.position.x, width);
            p.position.y = Math.min(p.position.y, height);
        });
        if (this.state.blade) {
            this.state.blade.position.x = Math.min(this.state.blade.position.x, width);
            this.state.blade.position.y = Math.min(this.state.blade.position.y, height);
        }
    }

    stop() {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
        this.state = null;
    }

    on(event: string, callback: Function) {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, []);
        }
        this.eventListeners.get(event)?.push(callback);
    }

    private emit(event: string, data: any) {
        const listeners = this.eventListeners.get(event);
        if (listeners) {
            listeners.forEach(cb => cb(data));
        }
    }
}
