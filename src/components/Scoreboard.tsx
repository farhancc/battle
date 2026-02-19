import React from 'react';
import { Player } from '../engine/types';

interface ScoreboardProps {
    player1: Player;
    player2: Player;
    timer?: number;
    p1Health?: number;
    p2Health?: number;
}

export default function Scoreboard({ player1, player2, timer, p1Health = 3, p2Health = 3 }: ScoreboardProps) {
    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800;900&display=swap');

                .hud-root {
                    position: absolute;
                    top: 0; left: 0;
                    width: 100%;
                    box-sizing: border-box;
                    pointer-events: none;
                    z-index: 50;
                    padding: 10px 16px 0;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 0;
                    font-family: 'Barlow Condensed', sans-serif;
                }

                /* ── Main bar ── */
                .hud-bar {
                    width: 100%;
                    max-width: 780px;
                    display: grid;
                    grid-template-columns: 1fr auto 1fr;
                    align-items: center;
                    gap: 0;
                    background: rgba(4,8,14,0.88);
                    border: 1px solid rgba(255,255,255,0.07);
                    border-radius: 3px;
                    overflow: hidden;
                    box-shadow: 0 4px 32px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.04);
                    backdrop-filter: blur(10px);
                }

                /* ── Player sides ── */
                .player-side {
                    display: flex;
                    align-items: center;
                    padding: 10px 14px;
                    gap: 10px;
                    position: relative;
                    overflow: hidden;
                }

                .player-side::after {
                    content: '';
                    position: absolute;
                    bottom: 0; left: 0; right: 0;
                    height: 1px;
                    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent);
                }

                .player-side.p1 { flex-direction: row; }
                .player-side.p2 { flex-direction: row-reverse; }

                /* color accent stripe */
                .p1-stripe {
                    position: absolute;
                    top: 0; left: 0; bottom: 0;
                    width: 2px;
                }
                .p2-stripe {
                    position: absolute;
                    top: 0; right: 0; bottom: 0;
                    width: 2px;
                }

                /* Avatar */
                .avatar-wrap {
                    position: relative;
                    flex-shrink: 0;
                }

                .avatar-ring {
                    width: 44px;
                    height: 44px;
                    border-radius: 50%;
                    overflow: hidden;
                    border: 2px solid rgba(255,255,255,0.15);
                    background: #0a0f18;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                @media (max-width: 600px) {
                    .avatar-ring {
                        width: 28px;
                        height: 28px;
                    }
                }

                .avatar-ring img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .avatar-initial {
                    font-size: 1.1rem;
                    font-weight: 900;
                    color: rgba(255,255,255,0.3);
                    letter-spacing: 0;
                }

                .status-pip {
                    position: absolute;
                    bottom: 1px;
                    right: 1px;
                    width: 9px;
                    height: 9px;
                    border-radius: 50%;
                    background: #22c55e;
                    border: 1.5px solid #04080e;
                    box-shadow: 0 0 6px rgba(34,197,94,0.8);
                }

                /* Name + health */
                .player-info {
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                    min-width: 0;
                    flex: 1;
                }

                .p2 .player-info {
                    align-items: flex-end;
                }

                .player-name {
                    font-size: 1rem;
                    font-weight: 900;
                    letter-spacing: 0.08em;
                    text-transform: uppercase;
                    color: #fff;
                    line-height: 1;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                /* Health bar */
                .health-track {
                    width: 100%;
                    height: 5px;
                    background: rgba(255,255,255,0.07);
                    border-radius: 1px;
                    overflow: hidden;
                    position: relative;
                }

                .health-fill {
                    height: 100%;
                    border-radius: 1px;
                    width: 100%;
                    transition: width 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
                }

                .health-shimmer {
                    position: absolute;
                    top: 0; left: -60%;
                    width: 60%;
                    height: 100%;
                    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent);
                    animation: shimmer 3s ease-in-out infinite;
                }

                @keyframes shimmer {
                    0% { left: -60%; }
                    100% { left: 120%; }
                }

                /* ── Center block ── */
                .center-block {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 10px 20px;
                    gap: 2px;
                    border-left: 1px solid rgba(255,255,255,0.06);
                    border-right: 1px solid rgba(255,255,255,0.06);
                    min-width: 80px;
                }

                .vs-text {
                    font-size: 1.4rem;
                    font-weight: 900;
                    letter-spacing: 0.1em;
                    color: rgba(255,255,255,0.12);
                    line-height: 1;
                }

                .timer-display {
                    font-size: 1.5rem;
                    font-weight: 900;
                    letter-spacing: 0.05em;
                    color: #fff;
                    line-height: 1;
                    text-shadow: 0 0 12px rgba(255,255,255,0.3);
                }

                .timer-label {
                    font-size: 0.5rem;
                    font-weight: 700;
                    letter-spacing: 0.3em;
                    text-transform: uppercase;
                    color: rgba(255,255,255,0.2);
                    margin-top: 1px;
                }

                /* ── Round label strip ── */
                .round-strip {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 3px 14px;
                    background: rgba(255,255,255,0.03);
                    border-top: 1px solid rgba(255,255,255,0.04);
                    width: 100%;
                    max-width: 780px;
                }

                .round-dot {
                    width: 5px;
                    height: 5px;
                    border-radius: 50%;
                    background: #ef4444;
                    animation: round-pulse 1.5s ease-in-out infinite;
                }

                @keyframes round-pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.3; }
                }

                .round-text {
                    font-size: 0.6rem;
                    font-weight: 700;
                    letter-spacing: 0.25em;
                    text-transform: uppercase;
                    color: rgba(255,255,255,0.2);
                }

                .round-text span {
                    color: rgba(255,255,255,0.5);
                }
            `}</style>

            <div className="hud-root">
                {/* Main HUD bar */}
                <div className="hud-bar">

                    {/* Player 1 */}
                    <div className="player-side p1">
                        <div className="p1-stripe" style={{ background: player1.color || '#3b82f6' }} />

                        <div className="avatar-wrap">
                            <div className="avatar-ring" style={{ borderColor: `${player1.color}55` || 'rgba(255,255,255,0.15)' }}>
                                {player1.image
                                    ? <img src={player1.image} alt={player1.name} />
                                    : <span className="avatar-initial">{player1.name?.[0] || 'P'}</span>
                                }
                            </div>
                            <div className="status-pip" />
                        </div>

                        <div className="player-info">
                            <span className="player-name">{player1.name}</span>
                            <div className="health-track">
                                <div className="health-fill" style={{
                                    background: player1.color || '#3b82f6',
                                    width: `${(Math.max(0, p1Health) / 3) * 100}%`
                                }}>
                                    <div className="health-shimmer" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Center */}
                    <div className="center-block">
                        {timer !== undefined ? (
                            <>
                                <div className="timer-display">
                                    {String(Math.floor(timer / 60)).padStart(2, '0')}:{String(timer % 60).padStart(2, '0')}
                                </div>
                                <div className="timer-label">Time</div>
                            </>
                        ) : (
                            <div className="vs-text">VS</div>
                        )}
                    </div>

                    {/* Player 2 */}
                    <div className="player-side p2">
                        <div className="p2-stripe" style={{ background: player2.color || '#ef4444' }} />

                        <div className="avatar-wrap">
                            <div className="avatar-ring" style={{ borderColor: `${player2.color}55` || 'rgba(255,255,255,0.15)' }}>
                                {player2.image
                                    ? <img src={player2.image} alt={player2.name} />
                                    : <span className="avatar-initial">{player2.name?.[0] || 'P'}</span>
                                }
                            </div>
                            <div className="status-pip" />
                        </div>

                        <div className="player-info">
                            <span className="player-name">{player2.name}</span>
                            <div className="health-track">
                                <div className="health-fill" style={{
                                    background: player2.color || '#ef4444',
                                    width: `${(Math.max(0, p2Health) / 3) * 100}%`
                                }}>
                                    <div className="health-shimmer" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Round strip */}
                <div className="round-strip">
                    <div className="round-dot" />
                    <span className="round-text">MATCH IN PROGRESS · <span>{player1.name} vs {player2.name}</span></span>
                </div>
            </div>
        </>
    );
}