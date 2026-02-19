// export class SoundEngine {
//     private ctx: AudioContext | null = null;
//     private buffers: Map<string, AudioBuffer> = new Map();
//     private isMuted: boolean = false;

//     constructor() {
//         if (typeof window !== 'undefined') {
//             this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
//         }
//     }

//     async loadSound(name: string, url: string) {
//         if (!this.ctx) return;
//         try {
//             const response = await fetch(url);
//             const arrayBuffer = await response.arrayBuffer();
//             const audioBuffer = await this.ctx.decodeAudioData(arrayBuffer);
//             this.buffers.set(name, audioBuffer);
//         } catch (error) {
//             console.warn(`Failed to load sound ${name}:`, error);
//         }
//     }

//     play(name: string) {
//         if (this.isMuted || !this.ctx) return;

//         const buffer = this.buffers.get(name);
//         if (!buffer) return;

//         const source = this.ctx.createBufferSource();
//         source.buffer = buffer;
//         source.connect(this.ctx.destination);
//         source.start(0);
//     }

//     // Fallback synth for testing if assets are missing
//     playTone(freq: number, type: OscillatorType, duration: number) {
//         if (this.isMuted || !this.ctx) return;
//         const osc = this.ctx.createOscillator();
//         const gain = this.ctx.createGain();

//         osc.type = type;
//         osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

//         gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
//         gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

//         osc.connect(gain);
//         gain.connect(this.ctx.destination);

//         osc.start();
//         osc.stop(this.ctx.currentTime + duration);
//     }
// }
export class SoundEngine {
    private ctx: AudioContext | null = null;
    private buffers: Map<string, AudioBuffer> = new Map();
    private isMuted: boolean = false;
    private masterGain: GainNode | null = null;

    // BGM state
    private bgmNodes: AudioNode[] = [];
    private bgmRunning: boolean = false;
    private bgmTimeouts: ReturnType<typeof setTimeout>[] = [];

    constructor() {
        if (typeof window !== 'undefined') {
            this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
            this.masterGain.connect(this.ctx.destination);
        }
    }

    // ─── Resume context (required after user gesture) ───────────────────────
    private async resume() {
        if (this.ctx?.state === 'suspended') {
            await this.ctx.resume();
        }
    }

    // ─── Existing: load & play file-based sounds ────────────────────────────
    async loadSound(name: string, url: string) {
        if (!this.ctx) return;
        try {
            const response = await fetch(url);
            const arrayBuffer = await response.arrayBuffer();
            const audioBuffer = await this.ctx.decodeAudioData(arrayBuffer);
            this.buffers.set(name, audioBuffer);
        } catch (error) {
            console.warn(`Failed to load sound ${name}:`, error);
        }
    }

    play(name: string) {
        if (this.isMuted || !this.ctx || !this.masterGain) return;
        const buffer = this.buffers.get(name);
        if (!buffer) return;
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(this.masterGain);
        source.start(0);
    }

    // ─── Existing: basic tone ───────────────────────────────────────────────
    playTone(freq: number, type: OscillatorType, duration: number) {
        if (this.isMuted || !this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    // ════════════════════════════════════════════════════════════════════════
    //  INTERNAL HELPERS
    // ════════════════════════════════════════════════════════════════════════

    private osc(
        freq: number,
        type: OscillatorType,
        startTime: number,
        endTime: number,
        gainStart: number,
        gainEnd: number,
        destination: AudioNode,
        freqEnd?: number
    ) {
        if (!this.ctx) return;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq, startTime);
        if (freqEnd !== undefined) {
            o.frequency.exponentialRampToValueAtTime(freqEnd, endTime);
        }
        g.gain.setValueAtTime(gainStart, startTime);
        g.gain.exponentialRampToValueAtTime(Math.max(gainEnd, 0.0001), endTime);
        o.connect(g);
        g.connect(destination);
        o.start(startTime);
        o.stop(endTime + 0.01);
    }

    private noise(
        startTime: number,
        duration: number,
        gainVal: number,
        destination: AudioNode,
        filterFreq = 2000
    ) {
        if (!this.ctx) return;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

        const source = this.ctx.createBufferSource();
        source.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(filterFreq, startTime);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(gainVal, startTime);
        g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        source.connect(filter);
        filter.connect(g);
        g.connect(destination);
        source.start(startTime);
        source.stop(startTime + duration);
    }

    // ════════════════════════════════════════════════════════════════════════
    //  SOUND EFFECTS
    // ════════════════════════════════════════════════════════════════════════

    /**
     * PLAYER SELECT — a satisfying upward "blip" with a subtle shimmer.
     * Call this when a player card is clicked / highlighted.
     */
    async playPlayerSelect() {
        await this.resume();
        if (this.isMuted || !this.ctx || !this.masterGain) return;
        const t = this.ctx.currentTime;
        const d = this.masterGain;

        // Main blip: quick rising tone
        this.osc(300, 'sine', t, t + 0.08, 0.18, 0.0001, d, 600);
        // Harmonic shimmer
        this.osc(600, 'sine', t + 0.04, t + 0.12, 0.06, 0.0001, d, 900);
        // Click transient
        this.noise(t, 0.025, 0.08, d, 800);
    }

    /**
     * PLAYER CONFIRM — heavier double-blip, like "locked in".
     * Call this when final player selection is confirmed.
     */
    async playPlayerConfirm() {
        await this.resume();
        if (this.isMuted || !this.ctx || !this.masterGain) return;
        const t = this.ctx.currentTime;
        const d = this.masterGain;

        this.osc(400, 'square', t, t + 0.07, 0.12, 0.0001, d, 500);
        this.osc(600, 'square', t + 0.09, t + 0.16, 0.15, 0.0001, d, 800);
        this.osc(800, 'sine', t + 0.09, t + 0.25, 0.10, 0.0001, d);
    }

    /**
     * BATTLE START — dramatic downward power sweep + impact hit.
     * Call this the moment the fight begins.
     */
    async playBattleStart() {
        await this.resume();
        if (this.isMuted || !this.ctx || !this.masterGain) return;
        const t = this.ctx.currentTime;
        const d = this.masterGain;

        // Deep sub bass hit
        this.osc(80, 'sine', t, t + 0.5, 0.5, 0.0001, d, 40);
        // Mid punch
        this.osc(200, 'sawtooth', t, t + 0.3, 0.3, 0.0001, d, 60);
        // High sweep down
        this.osc(1200, 'sawtooth', t, t + 0.4, 0.15, 0.0001, d, 80);
        // Noise burst (impact)
        this.noise(t, 0.12, 0.35, d, 3000);
        this.noise(t + 0.01, 0.25, 0.15, d, 800);

        // "FIGHT!" ascending sting after 0.3s
        const sting = t + 0.35;
        this.osc(440, 'square', sting, sting + 0.1, 0.2, 0.0001, d, 550);
        this.osc(550, 'square', sting + 0.1, sting + 0.2, 0.2, 0.0001, d, 660);
        this.osc(880, 'sine', sting + 0.2, sting + 0.45, 0.25, 0.0001, d);
    }

    /**
     * WIN / VICTORY — triumphant fanfare arpeggio.
     * Call this when a winner is declared.
     */
    async playWin() {
        await this.resume();
        if (this.isMuted || !this.ctx || !this.masterGain) return;
        const t = this.ctx.currentTime;
        const d = this.masterGain;

        // Fanfare notes: C4 E4 G4 C5
        const notes = [261.63, 329.63, 392.00, 523.25];
        notes.forEach((freq, i) => {
            const start = t + i * 0.13;
            this.osc(freq, 'square', start, start + 0.18, 0.18, 0.0001, d);
            this.osc(freq * 2, 'sine', start, start + 0.2, 0.06, 0.0001, d);
        });

        // Final chord sustain
        const chord = t + notes.length * 0.13;
        [523.25, 659.25, 783.99].forEach(freq => {
            this.osc(freq, 'sine', chord, chord + 0.8, 0.12, 0.0001, d);
        });

        // Sparkle noise at the end
        this.noise(chord, 0.15, 0.08, d, 5000);
    }

    /**
     * KNOCKOUT / LOSE — descending sad trombone-style wah.
     */
    async playKnockout() {
        await this.resume();
        if (this.isMuted || !this.ctx || !this.masterGain) return;
        const t = this.ctx.currentTime;
        const d = this.masterGain;

        // Descending wah: Bb3 G3 Eb3 C3
        const notes = [466.16, 392.00, 311.13, 261.63];
        notes.forEach((freq, i) => {
            const start = t + i * 0.18;
            this.osc(freq, 'sawtooth', start, start + 0.22, 0.15, 0.0001, d);
        });

        // Low thud
        this.osc(60, 'sine', t + notes.length * 0.18, t + notes.length * 0.18 + 0.4, 0.3, 0.0001, d);
    }

    /**
     * UI HOVER — very subtle, soft tick.
     */
    async playHover() {
        await this.resume();
        if (this.isMuted || !this.ctx || !this.masterGain) return;
        const t = this.ctx.currentTime;
        this.osc(1200, 'sine', t, t + 0.04, 0.04, 0.0001, this.masterGain);
    }

    /**
     * ROUND TRANSITION — whoosh sweep for moving between tournament rounds.
     */
    async playRoundTransition() {
        await this.resume();
        if (this.isMuted || !this.ctx || !this.masterGain) return;
        const t = this.ctx.currentTime;
        const d = this.masterGain;

        this.osc(100, 'sawtooth', t, t + 0.5, 0.2, 0.0001, d, 800);
        this.noise(t + 0.1, 0.3, 0.1, d, 4000);
        this.osc(400, 'sine', t + 0.3, t + 0.6, 0.12, 0.0001, d, 600);
    }

    // ════════════════════════════════════════════════════════════════════════
    //  TOURNAMENT BGM  (procedural chiptune loop)
    // ════════════════════════════════════════════════════════════════════════

    /**
     * Starts a looping procedural tournament BGM.
     * Inspired by 16-bit sports game soundtracks — driving, rhythmic, epic.
     */
    async startTournamentBGM() {
        await this.resume();
        if (this.isMuted || !this.ctx || !this.masterGain || this.bgmRunning) return;
        this.bgmRunning = true;
        this._scheduleBGMLoop();
    }

    stopTournamentBGM(fadeMs = 800) {
        this.bgmRunning = false;
        this.bgmTimeouts.forEach(t => clearTimeout(t));
        this.bgmTimeouts = [];

        if (!this.ctx || !this.masterGain) return;
        const g = this.masterGain;
        const now = this.ctx.currentTime;
        g.gain.setValueAtTime(g.gain.value, now);
        g.gain.linearRampToValueAtTime(0, now + fadeMs / 1000);
        setTimeout(() => {
            if (!this.bgmRunning && this.masterGain) {
                this.masterGain.gain.setValueAtTime(0.7, this.ctx!.currentTime);
            }
        }, fadeMs + 100);
    }

    private _scheduleBGMLoop() {
        if (!this.bgmRunning || !this.ctx || !this.masterGain) return;

        const ctx = this.ctx;
        const master = this.masterGain;

        // BGM mixer gain (quieter than SFX)
        const bgmGain = ctx.createGain();
        bgmGain.gain.setValueAtTime(0.22, ctx.currentTime);
        bgmGain.connect(master);

        const BPM = 138;
        const BEAT = 60 / BPM;          // seconds per beat
        const BAR = BEAT * 4;          // 4/4 time
        const BARS = 8;                 // loop length
        const LOOP = BAR * BARS;        // total loop duration
        const t0 = ctx.currentTime + 0.05;

        // ── MELODY (square wave lead) ───────────────────────────────────────
        // C minor pentatonic: C D Eb G Ab  → 261.63 293.66 311.13 392 415.30
        const PENT = [261.63, 293.66, 311.13, 392.00, 415.30, 523.25];

        // Hard-coded melody motif (note index, beat offset, beat duration)
        const melody: [number, number, number][] = [
            [2, 0, 0.75], [4, 0.75, 0.25],
            [5, 1, 0.5], [4, 1.5, 0.5],
            [2, 2, 1],
            [0, 3, 0.5], [2, 3.5, 0.5],

            [4, 4, 0.75], [5, 4.75, 0.25],
            [5, 5, 0.5], [4, 5.5, 0.25], [2, 5.75, 0.25],
            [1, 6, 1.5],
            [0, 7.5, 0.5],

            [2, 8, 0.5], [4, 8.5, 0.5],
            [5, 9, 1],
            [4, 10, 0.5], [2, 10.5, 0.25], [1, 10.75, 0.25],
            [0, 11, 1],

            [2, 12, 0.5], [1, 12.5, 0.5],
            [0, 13, 0.5], [2, 13.5, 0.25], [4, 13.75, 0.25],
            [5, 14, 1.5],
            [4, 15.5, 0.5],

            // bars 5-8 mirror with variation
            [2, 16, 0.75], [4, 16.75, 0.25],
            [5, 17, 0.5], [2, 17.5, 0.5],
            [4, 18, 1],
            [5, 19, 0.5], [4, 19.5, 0.5],

            [2, 20, 0.5], [4, 20.5, 0.5],
            [5, 21, 0.75], [4, 21.75, 0.25],
            [2, 22, 0.5], [1, 22.5, 0.5],
            [0, 23, 1],

            [4, 24, 0.5], [5, 24.5, 0.5],
            [5, 25, 1],
            [4, 26, 0.5], [2, 26.5, 0.5],
            [1, 27, 1],

            [0, 28, 0.5], [2, 28.5, 0.5],
            [4, 29, 0.5], [5, 29.5, 0.5],
            [5, 30, 1.5],
            [2, 31.5, 0.5],
        ];

        melody.forEach(([ni, beatOff, beatDur]) => {
            const freq = PENT[ni];
            const st = t0 + beatOff * BEAT;
            const en = st + beatDur * BEAT * 0.85;
            this._bgmOsc(freq, 'square', st, en, 0.15, 0.001, bgmGain);
            // octave harmony (quiet)
            this._bgmOsc(freq * 2, 'sine', st, en, 0.04, 0.001, bgmGain);
        });

        // ── BASS LINE ───────────────────────────────────────────────────────
        // Root notes per bar (Cm - Fm - Gm - Cm pattern)
        const bassRoots = [65.41, 65.41, 87.31, 98.00, 65.41, 87.31, 98.00, 65.41]; // C2 C2 F2 G2...
        bassRoots.forEach((root, bar) => {
            // Beat 1 and beat 3
            [0, 2].forEach(beatOffset => {
                const st = t0 + (bar * 4 + beatOffset) * BEAT;
                const en = st + BEAT * 0.9;
                this._bgmOsc(root, 'sawtooth', st, en, 0.3, 0.001, bgmGain);
            });
            // Beat 2.5 (syncopated)
            const st2 = t0 + (bar * 4 + 1.5) * BEAT;
            this._bgmOsc(root * 1.5, 'sawtooth', st2, st2 + BEAT * 0.4, 0.15, 0.001, bgmGain);
        });

        // ── DRUMS ───────────────────────────────────────────────────────────
        for (let bar = 0; bar < BARS; bar++) {
            for (let beat = 0; beat < 4; beat++) {
                const st = t0 + (bar * 4 + beat) * BEAT;

                // KICK on beats 1 and 3
                if (beat === 0 || beat === 2) {
                    this._kick(st, bgmGain);
                }

                // SNARE on beats 2 and 4
                if (beat === 1 || beat === 3) {
                    this._snare(st, bgmGain);
                }

                // HI-HAT every 8th note
                this._hihat(st, bgmGain, 0.06);
                this._hihat(st + BEAT / 2, bgmGain, 0.04);
            }
        }

        // ── CHORD PAD (every 2 bars) ────────────────────────────────────────
        const chordSets = [
            [261.63, 311.13, 392.00],  // Cm
            [174.61, 220.00, 261.63],  // Fm
            [196.00, 246.94, 294.33],  // Gm
            [261.63, 311.13, 392.00],  // Cm
        ];
        chordSets.forEach((chord, i) => {
            const st = t0 + i * 2 * BAR;
            const en = st + 2 * BAR * 0.95;
            chord.forEach(freq => {
                this._bgmOsc(freq, 'sine', st, en, 0.06, 0.001, bgmGain);
            });
        });

        // ── SCHEDULE NEXT LOOP ──────────────────────────────────────────────
        const loopDelay = (LOOP - 0.1) * 1000;
        const tid = setTimeout(() => {
            if (this.bgmRunning) this._scheduleBGMLoop();
        }, loopDelay);
        this.bgmTimeouts.push(tid);
    }

    private _bgmOsc(
        freq: number,
        type: OscillatorType,
        start: number,
        end: number,
        gainStart: number,
        gainEnd: number,
        destination: AudioNode
    ) {
        if (!this.ctx) return;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq, start);
        g.gain.setValueAtTime(gainStart, start);
        g.gain.exponentialRampToValueAtTime(Math.max(gainEnd, 0.0001), end);
        o.connect(g);
        g.connect(destination);
        o.start(start);
        o.stop(end + 0.02);
        this.bgmNodes.push(o, g);
    }

    private _kick(t: number, destination: AudioNode) {
        if (!this.ctx) return;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(150, t);
        o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
        g.gain.setValueAtTime(0.5, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
        o.connect(g); g.connect(destination);
        o.start(t); o.stop(t + 0.22);
    }

    private _snare(t: number, destination: AudioNode) {
        if (!this.ctx) return;
        // Noise burst
        const bufLen = Math.floor(this.ctx.sampleRate * 0.18);
        const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(2500, t);
        filter.Q.setValueAtTime(0.8, t);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.22, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        src.connect(filter); filter.connect(g); g.connect(destination);
        src.start(t); src.stop(t + 0.2);
        // Body tone
        const o = this.ctx.createOscillator();
        const og = this.ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(200, t);
        og.gain.setValueAtTime(0.12, t);
        og.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
        o.connect(og); og.connect(destination);
        o.start(t); o.stop(t + 0.12);
    }

    private _hihat(t: number, destination: AudioNode, vol = 0.05) {
        if (!this.ctx) return;
        const bufLen = Math.floor(this.ctx.sampleRate * 0.04);
        const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(7000, t);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
        src.connect(filter); filter.connect(g); g.connect(destination);
        src.start(t); src.stop(t + 0.05);
    }

    // ════════════════════════════════════════════════════════════════════════
    //  MUTE CONTROL
    // ════════════════════════════════════════════════════════════════════════

    toggleMute(): boolean {
        this.isMuted = !this.isMuted;
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setValueAtTime(
                this.isMuted ? 0 : 0.7,
                this.ctx.currentTime
            );
        }
        return this.isMuted;
    }

    get muted(): boolean {
        return this.isMuted;
    }

    setVolume(value: number) {
        // value: 0.0 – 1.0
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setValueAtTime(
                Math.max(0, Math.min(1, value)) * 0.7,
                this.ctx.currentTime
            );
        }
    }
}