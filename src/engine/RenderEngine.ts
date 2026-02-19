import { MatchState, PlayerState, BladeState } from './types';

export class RenderEngine {
    private ctx: CanvasRenderingContext2D | null = null;
    private particles: Array<{
        x: number;
        y: number;
        vx: number;
        vy: number;
        life: number;
        color: string;
        size: number;
    }> = [];

    private shakeTimer: number = 0;
    private flashTimer: number = 0;
    private imageCache: Map<string, HTMLImageElement> = new Map();

    setCanvas(canvas: HTMLCanvasElement) {
        this.ctx = canvas.getContext('2d');
    }

    triggerShake(duration: number) {
        this.shakeTimer = duration;
    }

    triggerFlash(duration: number) {
        this.flashTimer = duration;
    }

    spawnParticles(x: number, y: number, color: string, count: number) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5 + 2;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1.0,
                color,
                size: Math.random() * 3 + 1
            });
        }
    }

    draw(state: MatchState) {
        if (!this.ctx) return;
        const { width, height } = this.ctx.canvas;

        // Handle Shake
        let offsetX = 0;
        let offsetY = 0;
        if (this.shakeTimer > 0) {
            offsetX = (Math.random() - 0.5) * 10;
            offsetY = (Math.random() - 0.5) * 10;
            this.shakeTimer--;
        }

        this.ctx.save();
        this.ctx.translate(offsetX, offsetY);

        // Clear with trail effect?
        // this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        // this.ctx.fillRect(0, 0, width, height);
        this.ctx.clearRect(0, 0, width, height); // Standard clear for now

        // Draw Arena Background/Border
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 4;
        this.ctx.strokeRect(0, 0, state.arenaSize.x, state.arenaSize.y);

        // Draw Grid (optional style)
        this.drawGrid(state.arenaSize.x, state.arenaSize.y);

        // Draw Ground Blade
        if (state.blade) {
            this.drawBlade(state.blade);
        }

        // Draw Players
        state.players.forEach(player => {
            this.drawPlayer(player);
        });

        // Draw Particles
        this.updateAndDrawParticles();

        this.ctx.restore();

        // Flash Overlay
        if (this.flashTimer > 0) {
            this.ctx.fillStyle = `rgba(255, 255, 255, ${this.flashTimer / 10})`; // Fade out
            this.ctx.fillRect(0, 0, width, height);
            this.flashTimer--;
        }

        // Victory Overlay
        if (state.status === 'victory' && state.winnerId) {
            const winner = state.players.find(p => p.playerId === state.winnerId);
            if (winner) {
                this.drawVictoryPulse(winner, width, height);
            }
        }
    }

    private drawVictoryPulse(winner: PlayerState, width: number, height: number) {
        if (!this.ctx) return;

        const time = Date.now() / 200;
        const scale = 1 + Math.sin(time) * 0.1;

        this.ctx.save();
        this.ctx.translate(winner.position.x, winner.position.y);
        this.ctx.scale(scale, scale);

        // Draw a crown or marker?
        this.ctx.fillStyle = 'gold';
        this.ctx.font = 'bold 24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('👑', 0, -winner.radius - 20);

        this.ctx.restore();

        // Big Text Overlay
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        this.ctx.fillRect(0, height / 2 - 50, width, 100);

        this.ctx.fillStyle = '#fff';
        this.ctx.shadowColor = winner.color;
        this.ctx.shadowBlur = 20;

        // Responsive font size
        const fontSize = Math.max(30, Math.min(60, width / 10));
        this.ctx.font = `bold ${fontSize}px "Arial Black", sans-serif`;

        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(`${winner.name.toUpperCase()} WINS!`, width / 2, height / 2);
        this.ctx.restore();
    }

    private drawGrid(w: number, h: number) {
        if (!this.ctx) return;
        this.ctx.strokeStyle = '#111';
        this.ctx.lineWidth = 1;
        const step = 50;
        this.ctx.beginPath();
        for (let x = 0; x <= w; x += step) {
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, h);
        }
        for (let y = 0; y <= h; y += step) {
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(w, y);
        }
        this.ctx.stroke();
    }

    private updateAndDrawParticles() {
        if (!this.ctx) return;
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life -= 0.02;
            p.size *= 0.95;

            if (p.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }

            this.ctx.globalAlpha = p.life;
            this.ctx.fillStyle = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.globalAlpha = 1.0;
        }
    }
    private drawPlayer(player: PlayerState) {
        if (!this.ctx) return;

        this.ctx.save();
        this.ctx.translate(player.position.x, player.position.y);

        // Eliminated Effect
        if (player.isEliminated) {
            this.ctx.globalAlpha = 0.5;
            this.ctx.filter = 'grayscale(100%)';
            // Scale down slightly?
            this.ctx.scale(0.9, 0.9);
        } else if (player.invulnerableUntil > Date.now()) {
            // Invulnerability Flash (50ms interval)
            if (Math.floor(Date.now() / 50) % 2 === 0) {
                this.ctx.globalAlpha = 0.3;
            }
        }

        // Held Blade (Draw FIRST so it appears behind the player)
        if (player.hasBlade && !player.isEliminated) {
            this.ctx.save();
            // Spin the blade
            const rotation = Date.now() / 100;
            // Make it larger than the player so it sticks out significantly
            const bladeRadius = player.radius * 1.45;

            // 27 teeth, deep cut (0.50 ratio)
            this.drawSawBlade(bladeRadius, rotation, '#ff0055', 27, 0.50);
            this.ctx.restore();
        }

        // Glow if holding blade
        if (player.hasBlade && !player.isEliminated) {
            this.ctx.shadowBlur = 20;
            this.ctx.shadowColor = '#fff';
        }

        // Body
        this.ctx.beginPath();
        this.ctx.arc(0, 0, player.radius, 0, Math.PI * 2);

        // Image Rendering
        let imageDrawn = false;
        // @ts-ignore
        const imageUrl = player.image;

        if (imageUrl) {
            if (!this.imageCache.has(imageUrl)) {
                const img = new Image();
                img.src = imageUrl;
                this.imageCache.set(imageUrl, img);
            }

            const img = this.imageCache.get(imageUrl);
            if (img && img.complete) {
                this.ctx.save();
                this.ctx.clip(); // Clip to the arc
                this.ctx.drawImage(img, -player.radius, -player.radius, player.radius * 2, player.radius * 2);
                this.ctx.restore();
                imageDrawn = true;
            }
        }

        if (!imageDrawn) {
            this.ctx.fillStyle = player.isEliminated ? 'transparent' : player.color;
            this.ctx.fill();
        }

        this.ctx.lineWidth = 4;
        this.ctx.strokeStyle = player.isEliminated ? 'transparent' : player.color; // Colored border
        this.ctx.stroke();

        // Draw "Dead" Eyes (X) if eliminated
        // if (player.isEliminated) {
        //     this.ctx.strokeStyle = '#fff';
        //     this.ctx.lineWidth = 4;
        //     this.ctx.beginPath();
        //     // Left X
        //     this.ctx.moveTo(-15, -15);
        //     this.ctx.lineTo(-5, -5);
        //     this.ctx.moveTo(-5, -15);
        //     this.ctx.lineTo(-15, -5);

        //     // Right X
        //     this.ctx.moveTo(5, -15);
        //     this.ctx.lineTo(15, -5);
        //     this.ctx.moveTo(15, -15);
        //     this.ctx.lineTo(5, -5);
        //     this.ctx.stroke();

        //     // Frown?
        //     this.ctx.beginPath();
        //     this.ctx.arc(0, 10, 10, Math.PI, 0); // Upside down arc
        //     this.ctx.stroke();
        // }

        this.ctx.restore();
    }

    private drawBlade(blade: BladeState) {
        if (!this.ctx) return;
        this.ctx.save();
        this.ctx.translate(blade.position.x, blade.position.y);
        // Default dropped blade: 12 teeth, deep cut
        this.drawSawBlade(blade.radius, blade.rotation, '#00ffff', 12, 0.6);
        this.ctx.restore();
    }

    private drawSawBlade(radius: number, rotation: number, color: string, teeth: number = 8, innerRadiusRatio: number = 0.6) {
        if (!this.ctx) return;

        this.ctx.save();
        this.ctx.rotate(rotation);

        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = color;
        this.ctx.fillStyle = color;

        // Draw Teeth
        const outerRadius = radius;
        const innerRadius = radius * innerRadiusRatio;

        this.ctx.beginPath();
        for (let i = 0; i < teeth; i++) {
            const angle = (i / teeth) * Math.PI * 2;
            const nextAngle = ((i + 1) / teeth) * Math.PI * 2;
            const midAngle = (angle + nextAngle) / 2;

            // Base inside
            this.ctx.lineTo(Math.cos(angle) * innerRadius, Math.sin(angle) * innerRadius);
            // Tip outside
            this.ctx.lineTo(Math.cos(midAngle) * outerRadius, Math.sin(midAngle) * outerRadius);
            // Base inside next
            this.ctx.lineTo(Math.cos(nextAngle) * innerRadius, Math.sin(nextAngle) * innerRadius);
        }
        this.ctx.closePath();
        this.ctx.fill();

        // Center Ring
        this.ctx.beginPath();
        this.ctx.arc(0, 0, innerRadius * 0.5, 0, Math.PI * 2);
        this.ctx.fillStyle = '#000';
        this.ctx.fill();
        this.ctx.lineWidth = 2;
        this.ctx.strokeStyle = color;
        this.ctx.stroke();

        this.ctx.restore();
    }
}
