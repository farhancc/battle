import React, { useRef, useEffect } from 'react';
import { TournamentController } from '../engine/TournamentController';

interface TournamentBracketProps {
    controller: TournamentController;
}

export default function TournamentBracket({ controller }: TournamentBracketProps) {
    const matches = controller.matches;
    const currentMatch = controller.getCurrentMatch();

    // Group matches by round
    const rounds: { [key: number]: typeof matches } = {};
    matches.forEach(m => {
        if (!rounds[m.round]) rounds[m.round] = [];
        rounds[m.round].push(m);
    });
    const roundNumbers = Object.keys(rounds).map(Number).sort((a, b) => a - b);
    const totalRounds = roundNumbers.length;

    const getRoundLabel = (round: number, total: number) => {
        const fromEnd = total - round;
        if (fromEnd === 0) return 'Final';
        if (fromEnd === 1) return 'Semi-Finals';
        if (fromEnd === 2) return 'Quarter-Finals';
        if (fromEnd === 3) return 'Round of 16';
        return `Round ${round}`;
    };

    const getRoundAccent = (round: number, total: number) => {
        const fromEnd = total - round;
        if (fromEnd === 0) return '#F5C842';
        if (fromEnd === 1) return '#C0C0C0';
        if (fromEnd === 2) return '#7EC8A0';
        return '#5B8FD4';
    };

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800;900&family=Barlow:wght@400;500;600&display=swap');

                .bracket-root {
                    font-family: 'Barlow Condensed', sans-serif;
                    background: #080E14;
                    min-height: 100vh;
                    width: 100%;
                    overflow-x: hidden; /* Prevent page scroll, force internal scroll */
                    position: relative;
                }

                /* Background layers use absolute, NOT fixed, so they don't clip scroll */
                .pitch-texture {
                    position: absolute;
                    inset: 0;
                    min-height: 100%;
                    pointer-events: none;
                    z-index: 0;
                    background:
                        repeating-linear-gradient(
                            0deg,
                            transparent,
                            transparent 60px,
                            rgba(255,255,255,0.012) 60px,
                            rgba(255,255,255,0.012) 61px
                        ),
                        repeating-linear-gradient(
                            90deg,
                            transparent,
                            transparent 60px,
                            rgba(255,255,255,0.008) 60px,
                            rgba(255,255,255,0.008) 61px
                        );
                }

                .spotlight {
                    position: absolute;
                    top: 0;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 120%;
                    height: 500px;
                    background: radial-gradient(ellipse at 50% 0%, rgba(20,80,40,0.18) 0%, transparent 70%);
                    pointer-events: none;
                    z-index: 0;
                }

                .bracket-header {
                    position: relative;
                    z-index: 10;
                    padding: 32px 24px 24px;
                    text-align: center;
                }

                /* ... (badges/titles same) ... */
                .competition-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    background: rgba(255,255,255,0.04);
                    border: 1px solid rgba(255,255,255,0.08);
                    border-radius: 2px;
                    padding: 6px 16px;
                    margin-bottom: 16px;
                }

                .competition-badge span {
                    font-size: 0.65rem;
                    letter-spacing: 0.25em;
                    text-transform: uppercase;
                    color: #7a9bbf;
                    font-family: 'Barlow', sans-serif;
                    font-weight: 600;
                }

                .ball-icon {
                    width: 16px;
                    height: 16px;
                    border-radius: 50%;
                    background: white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 10px;
                }

                .main-title {
                    font-size: clamp(2rem, 5vw, 3.5rem);
                    font-weight: 900;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    color: #fff;
                    line-height: 1;
                    margin: 0;
                }

                .title-accent {
                    color: #F5C842;
                }

                .title-underline {
                    width: 60px;
                    height: 3px;
                    background: linear-gradient(90deg, #F5C842, transparent);
                    margin: 12px auto 0;
                }

                /* Bracket scroll: overflow-x only on this inner wrapper */
                .bracket-scroll-container {
                    position: relative;
                    z-index: 10;
                    width: 100%;
                    padding: 16px 0 48px; /* Reduced side padding, let children handle it */
                    overflow-x: auto;
                    overflow-y: hidden;
                    -webkit-overflow-scrolling: touch;
                    /* Hide scrollbar */
                    scrollbar-width: none; 
                    -ms-overflow-style: none;
                }
                .bracket-scroll-container::-webkit-scrollbar { 
                    display: none; 
                }

                .bracket-columns {
                    display: flex;
                    gap: 0;
                    align-items: flex-start;
                    /* Ensure it takes enough width */
                    width: max-content;
                    padding: 0 16px; /* Add padding inside the scroll content */
                }

                .round-column {
                    display: flex;
                    flex-direction: column;
                    min-width: 220px;
                    width: 220px;
                }

                .round-header {
                    padding: 6px 12px;
                    margin-bottom: 16px;
                    position: relative;
                }

                .round-label {
                    font-size: 0.7rem;
                    font-weight: 800;
                    letter-spacing: 0.18em;
                    text-transform: uppercase;
                    color: #fff;
                }

                .round-underline {
                    height: 2px;
                    width: 40px;
                    margin-top: 4px;
                    border-radius: 1px;
                }

                .round-matches {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    position: relative;
                }

                /* Match Card */
                .match-card {
                    position: relative;
                    background: #0E1822;
                    border: 1px solid #1A2A3A;
                    border-radius: 4px;
                    overflow: hidden;
                    transition: all 0.25s ease;
                    cursor: default;
                    margin: 0 8px;
                }

                .match-card.is-current {
                    border-color: #F5C842;
                    box-shadow: 0 0 0 1px rgba(245,200,66,0.2), 0 4px 24px rgba(0,0,0,0.5);
                }

                .match-card.is-completed {
                    border-color: #1A3025;
                    opacity: 0.8;
                }

                .match-card.is-upcoming {
                    opacity: 0.4;
                    border-color: #111820;
                }

                .match-card:hover:not(.is-upcoming) {
                    border-color: #2a4060;
                    transform: translateY(-1px);
                }

                .match-card.is-current:hover {
                    border-color: #F5C842;
                }

                .match-top-bar {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 5px 10px;
                    background: rgba(0,0,0,0.3);
                    border-bottom: 1px solid #1A2A3A;
                }

                .match-id {
                    font-size: 0.6rem;
                    letter-spacing: 0.15em;
                    color: #3d5a7a;
                    font-weight: 700;
                }

                .live-badge {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    background: rgba(245,200,66,0.12);
                    border: 1px solid rgba(245,200,66,0.3);
                    border-radius: 2px;
                    padding: 2px 7px;
                }

                .live-dot {
                    width: 5px;
                    height: 5px;
                    border-radius: 50%;
                    background: #F5C842;
                    animation: pulse-dot 1.2s ease-in-out infinite;
                }

                @keyframes pulse-dot {
                    0%, 100% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.4; transform: scale(0.7); }
                }

                .live-text {
                    font-size: 0.55rem;
                    font-weight: 800;
                    letter-spacing: 0.2em;
                    color: #F5C842;
                }

                .completed-badge {
                    font-size: 0.55rem;
                    font-weight: 700;
                    letter-spacing: 0.1em;
                    color: #2d6b45;
                }

                /* Player rows */
                .player-row {
                    display: flex;
                    align-items: center;
                    padding: 8px 10px;
                    gap: 8px;
                    position: relative;
                    transition: background 0.2s;
                }

                .player-row.is-winner {
                    background: rgba(30,120,70,0.1);
                }

                .player-row.is-loser {
                    opacity: 0.5;
                }

                .player-row-divider {
                    height: 1px;
                    background: linear-gradient(90deg, transparent, #1A2A3A 30%, #1A2A3A 70%, transparent);
                    position: relative;
                }

                .vs-label {
                    position: absolute;
                    left: 50%;
                    top: 50%;
                    transform: translate(-50%, -50%);
                    background: #0E1822;
                    padding: 0 6px;
                    font-size: 0.55rem;
                    font-weight: 800;
                    color: #2a3d50;
                    letter-spacing: 0.1em;
                }

                .player-avatar {
                    width: 26px;
                    height: 26px;
                    border-radius: 50%;
                    overflow: hidden;
                    border: 1.5px solid #1A2A3A;
                    flex-shrink: 0;
                    background: #0a121c;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .player-avatar img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .player-avatar-placeholder {
                    font-size: 0.7rem;
                    font-weight: 800;
                    color: #2a3d50;
                }

                .player-name {
                    font-size: 0.8rem;
                    font-weight: 700;
                    letter-spacing: 0.04em;
                    color: #d4e4f4;
                    text-transform: uppercase;
                    flex: 1;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .player-name.tbd {
                    color: #2a3d50;
                    font-style: italic;
                    font-weight: 500;
                    text-transform: none;
                }

                .player-name.winner-name {
                    color: #fff;
                }

                .win-tag {
                    font-size: 0.55rem;
                    font-weight: 800;
                    letter-spacing: 0.12em;
                    color: #3dd68c;
                    background: rgba(61,214,140,0.1);
                    border: 1px solid rgba(61,214,140,0.2);
                    padding: 2px 6px;
                    border-radius: 2px;
                    flex-shrink: 0;
                }

                .winner-stripe {
                    position: absolute;
                    left: 0;
                    top: 0;
                    bottom: 0;
                    width: 2px;
                    background: #3dd68c;
                }

                .match-card.is-final {
                    background: linear-gradient(160deg, #12200E 0%, #0E1822 60%);
                    border-color: rgba(245,200,66,0.3);
                }

                .match-card.is-final .match-top-bar {
                    background: rgba(245,200,66,0.05);
                    border-bottom-color: rgba(245,200,66,0.1);
                }

                .trophy-glow {
                    animation: trophy-pulse 2s ease-in-out infinite;
                }

                @keyframes trophy-pulse {
                    0%, 100% { filter: drop-shadow(0 0 6px rgba(245,200,66,0.6)); }
                    50% { filter: drop-shadow(0 0 16px rgba(245,200,66,0.9)); }
                }

                .scroll-hint {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    color: #2a3d50;
                    font-size: 0.65rem;
                    letter-spacing: 0.15em;
                    font-weight: 600;
                    padding: 8px 32px;
                    font-family: 'Barlow', sans-serif;
                }

                .legend {
                    display: flex;
                    gap: 16px;
                    flex-wrap: wrap;
                    padding: 16px 32px;
                    border-top: 1px solid #0E1822;
                    position: relative;
                    z-index: 10;
                }

                .legend-item {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-family: 'Barlow', sans-serif;
                    font-size: 0.7rem;
                    font-weight: 500;
                    color: #3d5a7a;
                    letter-spacing: 0.05em;
                }

                .legend-dot {
                    width: 8px;
                    height: 8px;
                    border-radius: 1px;
                }

                @media (max-width: 640px) {
                    .bracket-header {
                        padding: 20px 16px;
                    }

                    .main-title {
                        font-size: 2rem;
                    }

                    .bracket-scroll-container {
                        padding-bottom: 40px;
                    }

                    /* Just zoom out a little to show more context, but rely on scroll */
                    .bracket-columns {
                        /* Slight shrink to fit more columns */
                        transform-origin: top left;
                        transform: scale(0.85); 
                        margin-bottom: -15%; /* Compensate vertical space ?? optional */
                    }
                    
                    /* Adjust legend for mobile */
                    .legend {
                        padding: 16px 20px;
                        gap: 12px;
                        justify-content: center;
                    }
                }

                @media (max-width: 400px) {
                     .bracket-columns {
                        transform: scale(0.75); 
                    }
                }
            `}</style>

            <div className="bracket-root">
                <div className="pitch-texture" />
                <div className="spotlight" />

                {/* Header */}
                <div className="bracket-header">
                    <div className="competition-badge">
                        <div className="ball-icon">⚽</div>
                        <span>Battle Arena Championship</span>
                        <div className="ball-icon">⚽</div>
                    </div>
                    <h1 className="main-title">
                        Tournament <span className="title-accent">Bracket</span>
                    </h1>
                    <div className="title-underline" />
                </div>

                {/* Scroll hint on small screens */}
                <div className="scroll-hint lg:hidden">
                    ← SCROLL TO VIEW FULL BRACKET →
                </div>

                {/* Bracket — horizontal scroll lives HERE only */}
                <div className="bracket-scroll-container">
                    <div className="bracket-columns">
                        {roundNumbers.map((roundNum, rIdx) => {
                            const roundMatches = rounds[roundNum];
                            const accent = getRoundAccent(roundNum, totalRounds);
                            const label = getRoundLabel(roundNum, totalRounds);
                            const isFinalRound = rIdx === roundNumbers.length - 1;

                            return (
                                <React.Fragment key={roundNum}>
                                    <div className="round-column" style={{ flex: isFinalRound ? '0 0 240px' : undefined }}>
                                        <div className="round-header">
                                            <div className="round-label" style={{ color: accent }}>{label}</div>
                                            <div className="round-underline" style={{ background: accent }} />
                                        </div>

                                        <div className="round-matches">
                                            {roundMatches.map((match) => {
                                                const isCurrent = currentMatch?.id === match.id;
                                                const isCompleted = !!match.winner;
                                                const isUpcoming = !isCurrent && !isCompleted;
                                                const isFinal = isFinalRound;

                                                const p1 = match.players[0];
                                                const p2 = match.players[1];
                                                const winner = match.winner;

                                                return (
                                                    <div
                                                        key={match.id}
                                                        className={`match-card
                                                            ${isCurrent ? 'is-current' : ''}
                                                            ${isCompleted ? 'is-completed' : ''}
                                                            ${isUpcoming ? 'is-upcoming' : ''}
                                                            ${isFinal ? 'is-final' : ''}
                                                        `}
                                                    >
                                                        <div className="match-top-bar">
                                                            <span className="match-id">MATCH {match.matchIndex + 1} · R{match.round}</span>
                                                            {isCurrent && (
                                                                <div className="live-badge">
                                                                    <div className="live-dot" />
                                                                    <span className="live-text">LIVE</span>
                                                                </div>
                                                            )}
                                                            {isCompleted && !isCurrent && (
                                                                <span className="completed-badge">✓ FT</span>
                                                            )}
                                                            {isFinal && isCompleted && (
                                                                <span style={{ fontSize: '1rem' }} className="trophy-glow">🏆</span>
                                                            )}
                                                        </div>

                                                        <div className={`player-row ${winner && winner.id === p1?.id ? 'is-winner' : ''} ${winner && winner.id !== p1?.id ? 'is-loser' : ''}`}>
                                                            {winner?.id === p1?.id && <div className="winner-stripe" />}
                                                            <div className="player-avatar">
                                                                {p1?.image
                                                                    ? <img src={p1.image} alt={p1.name} />
                                                                    : <span className="player-avatar-placeholder">{p1 ? p1.name[0] : '?'}</span>
                                                                }
                                                            </div>
                                                            <span className={`player-name ${!p1 ? 'tbd' : winner?.id === p1?.id ? 'winner-name' : ''}`}>
                                                                {p1?.name || 'TBD'}
                                                            </span>
                                                            {winner?.id === p1?.id && <span className="win-tag">WIN</span>}
                                                        </div>

                                                        <div className="player-row-divider">
                                                            <span className="vs-label">VS</span>
                                                        </div>

                                                        <div className={`player-row ${winner && winner.id === p2?.id ? 'is-winner' : ''} ${winner && winner.id !== p2?.id ? 'is-loser' : ''}`}>
                                                            {winner?.id === p2?.id && <div className="winner-stripe" />}
                                                            <div className="player-avatar">
                                                                {p2?.image
                                                                    ? <img src={p2.image} alt={p2.name} />
                                                                    : <span className="player-avatar-placeholder">{p2 ? p2.name[0] : '?'}</span>
                                                                }
                                                            </div>
                                                            <span className={`player-name ${!p2 ? 'tbd' : winner?.id === p2?.id ? 'winner-name' : ''}`}>
                                                                {p2?.name || 'TBD'}
                                                            </span>
                                                            {winner?.id === p2?.id && <span className="win-tag">WIN</span>}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {rIdx < roundNumbers.length - 1 && (
                                        <ConnectorColumn
                                            matchCount={roundMatches.length}
                                            nextMatchCount={rounds[roundNumbers[rIdx + 1]]?.length || 1}
                                            accent={accent}
                                        />
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </div>
                </div>

                {/* Legend */}
                <div className="legend">
                    <div className="legend-item">
                        <div className="legend-dot" style={{ background: '#F5C842', boxShadow: '0 0 4px #F5C842' }} />
                        Live Match
                    </div>
                    <div className="legend-item">
                        <div className="legend-dot" style={{ background: '#3dd68c' }} />
                        Winner
                    </div>
                    <div className="legend-item">
                        <div className="legend-dot" style={{ background: '#1A2A3A' }} />
                        Completed
                    </div>
                    <div className="legend-item">
                        <div className="legend-dot" style={{ background: '#111820' }} />
                        Upcoming
                    </div>
                </div>
            </div>
        </>
    );
}

function ConnectorColumn({ matchCount, nextMatchCount, accent }: {
    matchCount: number;
    nextMatchCount: number;
    accent: string;
}) {
    const CARD_HEIGHT = 102;
    const CARD_GAP = 12;
    const HEADER_HEIGHT = 48;

    const totalHeight = HEADER_HEIGHT + matchCount * (CARD_HEIGHT + CARD_GAP);
    const nextTotalHeight = HEADER_HEIGHT + nextMatchCount * (CARD_HEIGHT + CARD_GAP);

    const lines: React.ReactNode[] = [];
    const groupSize = matchCount / nextMatchCount;

    for (let i = 0; i < nextMatchCount; i++) {
        const firstInGroup = i * groupSize;
        const lastInGroup = firstInGroup + groupSize - 1;

        const topY = HEADER_HEIGHT + firstInGroup * (CARD_HEIGHT + CARD_GAP) + CARD_HEIGHT / 2 + 8;
        const botY = HEADER_HEIGHT + lastInGroup * (CARD_HEIGHT + CARD_GAP) + CARD_HEIGHT / 2 + 8;
        const midY = (topY + botY) / 2;
        const nextCardY = HEADER_HEIGHT + i * (CARD_HEIGHT + CARD_GAP) + CARD_HEIGHT / 2 + 8;

        lines.push(
            <g key={i}>
                <line x1="0" y1={topY} x2="16" y2={topY} stroke={accent} strokeWidth="1" strokeOpacity="0.3" />
                <line x1="0" y1={botY} x2="16" y2={botY} stroke={accent} strokeWidth="1" strokeOpacity="0.3" />
                <line x1="16" y1={topY} x2="16" y2={botY} stroke={accent} strokeWidth="1" strokeOpacity="0.3" />
                <line x1="16" y1={midY} x2="32" y2={nextCardY} stroke={accent} strokeWidth="1" strokeOpacity="0.4" />
            </g>
        );
    }

    return (
        <div style={{ width: 32, flexShrink: 0 }}>
            <svg width="32" height={Math.max(totalHeight, nextTotalHeight)} style={{ display: 'block' }}>
                {lines}
            </svg>
        </div>
    );
}