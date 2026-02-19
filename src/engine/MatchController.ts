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
        if (players.length !== 2) throw new Error("Match requires exactly 2 players");

        // Initialize State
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
                    x: (Math.random() - 0.5) * 25,
                    y: (Math.random() - 0.5) * 25
                },
                radius: 30, // config.playerSize
                mass: 1,
                type: 'player',
                hasBlade: false,
                isEliminated: false,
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
        const dt = (now - this.lastTime) / 1000; // Delta time in seconds
        this.lastTime = now;

        // 1. Update Physics
        this.physics.update(this.state, dt);

        // 2. Update Blade System
        this.bladeSystem.update(this.state, now);

        // 3. Check Win Condition / Kill
        this.checkKillCondition();

        // 4. Render
        this.renderEngine.draw(this.state);

        this.animationFrameId = requestAnimationFrame(this.loop);
    };

    private checkKillCondition() {
        if (!this.state || this.state.status !== 'playing') return;

        const p1 = this.state.players[0];
        const p2 = this.state.players[1];

        if (p1.hasBlade || p2.hasBlade) {
            // Simple distance check for kill (circle to circle collision was already resolved physically, 
            // but here we check for the "kill event" logic which might be slightly more lenient or strictly overlap)
            const dx = p2.position.x - p1.position.x;
            const dy = p2.position.y - p1.position.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < p1.radius + p2.radius + 5) { // +5 buffer
                const killer = p1.hasBlade ? p1 : p2;
                const victim = p1.hasBlade ? p2 : p1;

                this.handleElimination(killer, victim);
            }
        }
    }

    private handleElimination(killer: PlayerState, victim: PlayerState) {
        if (!this.state || this.state.status !== 'playing') return;

        victim.isEliminated = true;
        this.state.status = 'victory'; // Transition to victory phase
        this.state.winnerId = killer.playerId; // Update winner ID to actual killer

        this.soundEngine.play('impact');

        // JUICE!
        this.renderEngine.triggerShake(30); // More shake
        this.renderEngine.triggerFlash(10);
        this.renderEngine.spawnParticles(victim.position.x, victim.position.y, victim.color, 100);

        // Dispatch events
        this.emit(EVENTS.ELIMINATION, { killer, victim });
        this.emit(EVENTS.MATCH_END, { winnerId: killer.playerId });

        // Do NOT stop loop. Let it run for victory animation.
        // The Arena component will handle the delayed unmount.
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
