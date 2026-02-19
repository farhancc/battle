'use client';

import React, { useEffect, useRef, useState } from 'react';
import { MatchController } from '../engine/MatchController';
import { SoundEngine } from '../engine/SoundEngine';
import { Player, EVENTS, MatchState, PlayerState } from '../engine/types';
import Scoreboard from './Scoreboard';

interface ArenaProps {
    players: Player[];
    onMatchEnd: (winnerId: string) => void;
}

export default function Arena({ players, onMatchEnd }: ArenaProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [controller, setController] = useState<MatchController | null>(null);
    const [tick, setTick] = useState(0);
    const [winnerId, setWinnerId] = useState<string | null>(null);
    const [playerHealths, setPlayerHealths] = useState<{ [key: string]: number }>({});

    // Flicker effect for the "LIVE" indicator
    useEffect(() => {
        const interval = setInterval(() => setTick(t => t + 1), 1800 + Math.random() * 600);
        return () => clearInterval(interval);
    }, []);

    const startMatch = (mc: MatchController) => {
        if (!canvasRef.current || !containerRef.current) return;

        // Reset state
        setWinnerId(null);

        canvasRef.current.width = containerRef.current.clientWidth;
        canvasRef.current.height = containerRef.current.clientHeight;

        const config = {
            predeterminedWinnerId: Math.random() < 0.5 ? players[0].id : players[1].id,
            arenaWidth: canvasRef.current.width,
            arenaHeight: canvasRef.current.height,
        };

        mc.startMatch(players, config);
    };

    useEffect(() => {
        if (!canvasRef.current || !containerRef.current) return;

        const soundEngine = new SoundEngine();
        soundEngine.loadSound('entry', '/assets/sounds/entry.mp3');
        soundEngine.loadSound('impact', '/assets/sounds/impact.mp3');

        const matchController = new MatchController(canvasRef.current, soundEngine);
        setController(matchController);

        startMatch(matchController);

        matchController.on(EVENTS.MATCH_START, (state: MatchState) => {
            const initialHealths: { [key: string]: number } = {};
            state.players.forEach(p => initialHealths[p.playerId] = p.health);
            setPlayerHealths(initialHealths);
        });

        matchController.on(EVENTS.DAMAGE, (data: { attacker: PlayerState, victim: PlayerState }) => {
            setPlayerHealths(prev => ({
                ...prev,
                [data.victim.playerId]: data.victim.health
            }));
        });

        matchController.on(EVENTS.MATCH_END, (data: { winnerId: string }) => {
            // Delay showing the buttons slightly to let the victory animation play a bit
            setTimeout(() => {
                setWinnerId(data.winnerId);
            }, 2000);
        });

        return () => { matchController.stop(); };
    }, [players]);

    useEffect(() => {
        const handleResize = () => {
            if (containerRef.current && canvasRef.current && controller) {
                const { clientWidth, clientHeight } = containerRef.current;
                canvasRef.current.width = clientWidth;
                canvasRef.current.height = clientHeight;
                controller.resize(clientWidth, clientHeight);
            }
        };
        window.addEventListener('resize', handleResize);
        handleResize();
        return () => window.removeEventListener('resize', handleResize);
    }, [controller]);

    const handleRematch = () => {
        if (controller) {
            startMatch(controller);
        }
    };

    const handleContinue = () => {
        if (winnerId) {
            onMatchEnd(winnerId);
        }
    };

    const p1 = players[0];
    const p2 = players[1];

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Share+Tech+Mono&display=swap');

                .arena-root {
                    width: 100%;
                    height: 100%;
                    position: relative;
                    overflow: hidden;
                    background: #1a1612;
                    isolation: isolate;
                }

                /* Concrete texture via SVG noise */
                .concrete-bg {
                    position: absolute;
                    inset: 0;
                    z-index: 0;
                    background:
                        radial-gradient(ellipse at 50% 0%, rgba(255,200,80,0.04) 0%, transparent 55%),
                        radial-gradient(ellipse at 20% 100%, rgba(0,0,0,0.6) 0%, transparent 50%),
                        radial-gradient(ellipse at 80% 100%, rgba(0,0,0,0.6) 0%, transparent 50%),
                        #1a1612;
                }

                /* Grain overlay */
                .grain {
                    position: absolute;
                    inset: 0;
                    z-index: 1;
                    pointer-events: none;
                    opacity: 0.055;
                    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
                    background-size: 180px 180px;
                }

                /* Overhead spotlight effect */
                .spotlight {
                    position: absolute;
                    top: -10%;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 70%;
                    height: 80%;
                    background: radial-gradient(ellipse at 50% 0%, rgba(255,210,100,0.07) 0%, transparent 65%);
                    pointer-events: none;
                    z-index: 2;
                }

                /* Floor line */
                .floor-line {
                    position: absolute;
                    bottom: 72px;
                    left: 0; right: 0;
                    height: 1px;
                    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.06) 20%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.06) 80%, transparent);
                    z-index: 3;
                    pointer-events: none;
                }

                /* Stencil spray marks */
                .stencil-left {
                    position: absolute;
                    left: 20px;
                    top: 50%;
                    transform: translateY(-50%) rotate(-90deg);
                    font-family: 'Bebas Neue', sans-serif;
                    font-size: 4.5rem;
                    color: rgba(255,255,255,0.025);
                    letter-spacing: 0.2em;
                    pointer-events: none;
                    z-index: 2;
                    user-select: none;
                }

                .stencil-right {
                    position: absolute;
                    right: 20px;
                    top: 50%;
                    transform: translateY(-50%) rotate(90deg);
                    font-family: 'Bebas Neue', sans-serif;
                    font-size: 4.5rem;
                    color: rgba(255,255,255,0.025);
                    letter-spacing: 0.2em;
                    pointer-events: none;
                    z-index: 2;
                    user-select: none;
                }

                /* Top HUD bar */
                .hud-bar {
                    position: absolute;
                    top: 0; left: 0; right: 0;
                    z-index: 20;
                    display: flex;
                    align-items: stretch;
                    height: 52px;
                    border-bottom: 2px solid rgba(255,255,255,0.06);
                    background: rgba(15,12,9,0.75);
                    backdrop-filter: blur(8px);
                }

                .hud-fighter {
                    flex: 1;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 0 16px;
                    overflow: hidden;
                }

                .hud-fighter.right {
                    flex-direction: row-reverse;
                    text-align: right;
                }

                .hud-avatar {
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    overflow: hidden;
                    border: 1.5px solid rgba(255,255,255,0.15);
                    flex-shrink: 0;
                    background: #2a2420;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                @media (max-width: 600px) {
                    .hud-avatar {
                        width: 20px;
                        height: 20px;
                    }
                    .status-bar {
                        padding: 0 10px;
                        gap: 8px;
                    }
                    .status-label {
                        display: none;
                    }
                    .status-value {
                        font-size: 0.75rem;
                    }
                    .big-fight-text {
                        font-size: 1.2rem;
                    }
                    .fight-name {
                        font-size: 0.5rem;
                        max-width: 140px;
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                        display: block;
                    }
                    .hud-fighter {
                        padding: 0 8px;
                    }
                    .hud-name {
                        max-width: 80px;
                    }
                }

                .hud-avatar img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .hud-avatar-init {
                    font-family: 'Bebas Neue', sans-serif;
                    font-size: 1rem;
                    color: rgba(255,255,255,0.3);
                }

                .hud-name {
                    font-family: 'Bebas Neue', sans-serif;
                    font-size: 1.1rem;
                    letter-spacing: 0.12em;
                    color: rgba(255,255,255,0.85);
                    text-transform: uppercase;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .hud-center {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 0 20px;
                    border-left: 1px solid rgba(255,255,255,0.05);
                    border-right: 1px solid rgba(255,255,255,0.05);
                    gap: 2px;
                    flex-shrink: 0;
                }

                .hud-vs {
                    font-family: 'Bebas Neue', sans-serif;
                    font-size: 1rem;
                    color: rgba(255,255,255,0.2);
                    letter-spacing: 0.15em;
                }

                .hud-live {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                }

                .live-dot {
                    width: 5px;
                    height: 5px;
                    border-radius: 50%;
                    background: #E53E1A;
                    animation: livepulse 1.4s ease-in-out infinite;
                }

                @keyframes livepulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.2; }
                }

                .live-label {
                    font-family: 'Share Tech Mono', monospace;
                    font-size: 0.55rem;
                    letter-spacing: 0.2em;
                    color: #E53E1A;
                    text-transform: uppercase;
                }

                /* Canvas wrapper */
                .canvas-wrapper {
                    position: absolute;
                    top: 52px;
                    left: 0; right: 0;
                    bottom: 72px;
                    z-index: 10;
                    overflow: hidden;
                }

                .canvas-wrapper canvas {
                    display: block;
                    width: 100%;
                    height: 100%;
                    touch-action: none;
                }

                /* Tape marks on sides of canvas */
                .tape-mark {
                    position: absolute;
                    top: 50%;
                    transform: translateY(-50%);
                    width: 3px;
                    height: 60px;
                    z-index: 15;
                    pointer-events: none;
                }

                .tape-mark.left { left: 0; background: #E53E1A; }
                .tape-mark.right { right: 0; background: #E53E1A; }

                /* Bottom status bar */
                .status-bar {
                    position: absolute;
                    bottom: 0; left: 0; right: 0;
                    height: 72px;
                    z-index: 20;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 0 20px;
                    border-top: 2px solid rgba(255,255,255,0.04);
                    background: rgba(15,12,9,0.8);
                    backdrop-filter: blur(8px);
                    gap: 16px;
                }

                .status-block {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                }

                .status-label {
                    font-family: 'Share Tech Mono', monospace;
                    font-size: 0.5rem;
                    letter-spacing: 0.2em;
                    color: rgba(255,255,255,0.2);
                    text-transform: uppercase;
                }

                .status-value {
                    font-family: 'Bebas Neue', sans-serif;
                    font-size: 0.9rem;
                    letter-spacing: 0.1em;
                    color: rgba(255,255,255,0.55);
                }

                .status-center {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 4px;
                }

                .big-fight-text {
                    font-family: 'Bebas Neue', sans-serif;
                    font-size: 1.8rem;
                    letter-spacing: 0.25em;
                    color: rgba(255,255,255,0.12);
                    text-transform: uppercase;
                    line-height: 1;
                }

                .fight-name {
                    font-family: 'Share Tech Mono', monospace;
                    font-size: 0.55rem;
                    letter-spacing: 0.15em;
                    color: rgba(255,255,255,0.18);
                    text-transform: uppercase;
                }

                /* Vignette overlay */
                .vignette {
                    position: absolute;
                    inset: 0;
                    z-index: 5;
                    pointer-events: none;
                    background: radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(10,8,5,0.7) 100%);
                }

                /* Side marker lines */
                .side-marker {
                    position: absolute;
                    top: 52px;
                    bottom: 72px;
                    width: 1px;
                    z-index: 8;
                    pointer-events: none;
                }

                .side-marker.left {
                    left: 0;
                    background: linear-gradient(180deg, transparent, rgba(229,62,26,0.15) 30%, rgba(229,62,26,0.15) 70%, transparent);
                }

                .side-marker.right {
                    right: 0;
                    background: linear-gradient(180deg, transparent, rgba(229,62,26,0.15) 30%, rgba(229,62,26,0.15) 70%, transparent);
                }

                /* Flicker animation for entire screen */
                @keyframes flicker {
                    0%, 100% { opacity: 1; }
                    92% { opacity: 1; }
                    93% { opacity: 0.96; }
                    94% { opacity: 1; }
                    96% { opacity: 0.98; }
                    97% { opacity: 1; }
                }

                .arena-root {
                    animation: flicker 8s ease-in-out infinite;
                }

                /* Post Match Overlay */
                .post-match-overlay {
                    position: absolute;
                    inset: 0;
                    z-index: 50;
                    background: rgba(0,0,0,0.6);
                    backdrop-filter: blur(4px);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 20px;
                    animation: fadeIn 0.5s ease-out;
                }

                .match-btn {
                    padding: 15px 40px;
                    font-family: 'Bebas Neue', sans-serif;
                    font-size: 1.5rem;
                    letter-spacing: 0.1em;
                    color: white;
                    background: transparent;
                    border: 2px solid rgba(255, 255, 255, 0.2);
                    cursor: pointer;
                    transition: all 0.2s;
                    text-transform: uppercase;
                    min-width: 200px;
                    position: relative;
                    overflow: hidden;
                }

                .match-btn:hover {
                    background: rgba(255, 255, 255, 0.1);
                    border-color: rgba(255, 255, 255, 0.8);
                    transform: scale(1.05);
                    box-shadow: 0 0 20px rgba(255, 255, 255, 0.2);
                }

                .match-btn.primary {
                    background: #E53E1A;
                    border-color: #E53E1A;
                }

                .match-btn.primary:hover {
                    background: #ff4d29;
                    box-shadow: 0 0 30px rgba(229, 62, 26, 0.4);
                }

                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
            `}</style>

            <div className="arena-root" ref={containerRef}>
                <div className="concrete-bg" />
                <div className="grain" />
                <div className="spotlight" />
                <div className="vignette" />

                {/* Stencil text */}
                <div className="stencil-left">ARENA</div>
                <div className="stencil-right">FIGHT</div>

                {/* Side markers */}
                <div className="side-marker left" />
                <div className="side-marker right" />

                {/* Floor line */}
                <div className="floor-line" />

                {/* Top HUD */}
                <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', zIndex: 100 }}>
                    <Scoreboard
                        player1={p1}
                        player2={p2}
                        p1Health={playerHealths[p1.id] ?? 3}
                        p2Health={playerHealths[p2.id] ?? 3}
                    />
                </div>

                {/* Canvas */}
                <div className="canvas-wrapper">
                    <div className="tape-mark left" />
                    <div className="tape-mark right" />
                    <canvas ref={canvasRef} />
                </div>

                {/* Post Match Controls */}
                {winnerId && (
                    <div className="post-match-overlay">
                        <button className="match-btn" onClick={handleRematch}>
                            Rematch
                        </button>
                        <button className="match-btn primary" onClick={handleContinue}>
                            Continue
                        </button>
                    </div>
                )}

                {/* Bottom status bar */}
                <div className="status-bar">
                    <div className="status-block">
                        <span className="status-label">Mode</span>
                        <span className="status-value">
                            {players.length > 2 ? 'Tournament' : '1v1 Duel'}
                        </span>
                    </div>

                    <div className="status-center">
                        <span className="big-fight-text">BATTLE</span>
                        <span className="fight-name">
                            {p1?.name ?? '—'} vs {p2?.name ?? '—'}
                        </span>
                    </div>

                    <div className="status-block" style={{ alignItems: 'flex-end' }}>
                        <span className="status-label">Fighters</span>
                        <span className="status-value">{players.length} TOTAL</span>
                    </div>
                </div>
            </div>
        </>
    );
}