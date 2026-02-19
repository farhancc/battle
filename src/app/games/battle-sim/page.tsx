'use client';

import React, { useState, useEffect } from 'react';
import Arena from '../../../components/Arena';
import PlayerInput from '../../../components/PlayerInput';
import TournamentBracket from '../../../components/TournamentBracket';
import { TournamentController, BracketMatch } from '../../../engine/TournamentController';
import { Player } from '../../../engine/types';

// Utility to generate random colors
const COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f43f5e'];

export default function Home() {
    const [isMounted, setIsMounted] = useState(false);
    const [mode, setMode] = useState<'input' | 'bracket' | 'match' | 'champion'>('input');
    const [controller, setController] = useState<TournamentController | null>(null);
    const [currentMatch, setCurrentMatch] = useState<BracketMatch | null>(null);
    const [champion, setChampion] = useState<Player | null>(null);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) return null;

    const handleStart = (playersInput: { name: string, image?: string }[], gameMode: 'single' | 'tournament') => {
        // Create Players
        let pList: Player[] = [];

        if (gameMode === 'single') {
            pList = playersInput.slice(0, 2).map((p, i) => ({
                id: `p${i}`,
                name: p.name,
                image: p.image,
                color: COLORS[i % COLORS.length]
            }));

            // Directly start match
            setCurrentMatch({
                id: 'single-match',
                round: 1,
                matchIndex: 0,
                players: [pList[0], pList[1]],
                winner: null,
                nextMatchId: null
            });
            setMode('match');
            return;
        }

        // Tournament Logic
        // Determine size (4, 8, 16)
        let size = 4;
        if (playersInput.length > 4) size = 8;
        if (playersInput.length > 8) size = 16;

        pList = playersInput.slice(0, size).map((p, i) => ({
            id: `p${i}`,
            name: p.name,
            image: p.image,
            color: COLORS[i % COLORS.length]
        }));

        // Fill with bots if needed
        while (pList.length < size) {
            pList.push({
                id: `p${pList.length}`,
                name: `Bot ${pList.length + 1}`,
                color: '#666'
            });
        }

        const tc = new TournamentController(pList);
        setController(tc);
        setMode('bracket');
    };

    const startNextMatch = () => {
        if (!controller) return;
        const match = controller.getCurrentMatch();
        if (match) {
            setCurrentMatch(match);
            setMode('match');
        } else {
            const champ = controller.getChampion();
            if (champ) {
                setChampion(champ);
                setMode('champion');
            }
        }
    };

    const handleMatchEnd = (winnerId: string) => {
        // Tournament Mode
        if (controller && currentMatch) {
            console.log("Match winner:", winnerId);
            controller.recordWinner(currentMatch.id, winnerId);
            setMode('bracket');
        } else {
            // Single Match Mode -> Go back to Input
            setMode('input');
            setCurrentMatch(null);
        }
    };

    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-black overflow-hidden relative font-sans">
            {/* Dynamic Background (Same as Landing) */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gray-900 via-black to-black opacity-80 z-0 pointer-events-none"></div>
            <div className="absolute inset-0 bg-[url('/assets/noise.png')] opacity-10 pointer-events-none z-0 mix-blend-overlay"></div>

            {/* Ambient Glows */}
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-pink-600/10 rounded-full blur-[120px] animate-pulse pointer-events-none"></div>
            <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 rounded-full blur-[120px] animate-pulse pointer-events-none" style={{ animationDelay: '1s' }}></div>


            {mode === 'input' && (
                <div className="z-10 w-full flex justify-center">
                    <PlayerInput onStart={handleStart} />
                </div>
            )}

            {mode === 'bracket' && controller && (
                <div className="flex flex-col items-center w-full min-h-screen bg-black/50 backdrop-blur-sm p-4 md:p-8 z-10">
                    <TournamentBracket controller={controller} />
                    <button
                        onClick={startNextMatch}
                        className="mt-12 bg-pink-600 hover:bg-pink-500 text-white font-black py-4 px-12 rounded-full text-xl shadow-[0_0_30px_rgba(236,72,153,0.6)] animate-pulse transition-all hover:scale-105 hover:shadow-[0_0_50px_rgba(236,72,153,0.8)] uppercase tracking-widest border border-pink-400/50"
                    >
                        Start Next Match
                    </button>
                    <div className="mt-4 text-xs text-gray-500 uppercase tracking-widest animate-pulse">
                        Awaiting Command...
                    </div>
                </div>
            )}

            {mode === 'match' && currentMatch && currentMatch.players[0] && currentMatch.players[1] && (
                <div className="w-full h-full absolute inset-0 bg-black z-10">
                    <div className="w-full h-full flex items-center justify-center relative">
                        {/* Background for Arena */}
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gray-900 to-black z-0"></div>
                        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none z-0"></div>

                        <div className="relative z-10 w-full h-full">
                            <Arena
                                players={[currentMatch.players[0]!, currentMatch.players[1]!]}
                                onMatchEnd={handleMatchEnd}
                            />
                        </div>
                    </div>
                </div>
            )
            }

            {
                mode === 'champion' && champion && (
                    <div className="flex flex-col items-center animate-fade-in text-center z-50 relative">
                        {/* Victory Burst Background */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-pink-500/20 to-purple-500/20 rounded-full blur-[100px] animate-pulse pointer-events-none"></div>

                        <h1 className="text-5xl sm:text-7xl md:text-9xl font-black text-white mb-8 uppercase tracking-tighter drop-shadow-[0_0_30px_rgba(255,255,255,0.5)] animate-bounce text-center px-4">
                            VICTOR
                        </h1>

                        <div className="relative group">
                            <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full blur-xl opacity-75 group-hover:opacity-100 transition-opacity duration-500 animate-pulse"></div>
                            <div className="relative w-32 h-32 sm:w-48 sm:h-48 rounded-full border-4 border-white overflow-hidden shadow-2xl z-10" style={{ borderColor: champion.color }}>
                                {champion.image ? (
                                    <img src={champion.image} alt={champion.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full" style={{ backgroundColor: champion.color }}></div>
                                )}
                            </div>
                            {/* Crown Icon Overlay */}
                            <div className="absolute -top-8 sm:-top-12 left-1/2 -translate-x-1/2 text-4xl sm:text-6xl drop-shadow-lg z-20 animate-bounce delay-100">
                                👑
                            </div>
                        </div>

                        <h2 className="mt-8 text-3xl sm:text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-pink-200 to-white drop-shadow-[0_0_10px_rgba(236,72,153,0.5)] text-center px-4 break-words max-w-full">
                            {champion.name}
                        </h2>

                        <button
                            onClick={() => window.location.reload()}
                            className="mt-16 text-gray-400 hover:text-white border-b border-gray-600 hover:border-white pb-2 transition-all uppercase tracking-widest text-sm hover:scale-105"
                        >
                            Initialize New Tournament
                        </button>
                    </div>
                )
            }
        </main >
    );
}
