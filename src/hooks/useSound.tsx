'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { SoundEngine } from '../engine/SoundEngine';

// ─── Singleton so one AudioContext persists across page navigation ───────────
let _engine: SoundEngine | null = null;
function getEngine(): SoundEngine {
    if (!_engine) _engine = new SoundEngine();
    return _engine;
}

// ════════════════════════════════════════════════════════════════════════════
//  useSound hook
// ════════════════════════════════════════════════════════════════════════════
export function useSound() {
    const engineRef = useRef<SoundEngine>(getEngine());
    const [isMuted, setIsMuted] = useState(false);

    const toggleMute = useCallback(() => {
        const muted = engineRef.current.toggleMute();
        setIsMuted(muted);
    }, []);

    const setVolume = useCallback((v: number) => {
        engineRef.current.setVolume(v);
    }, []);

    // ── Individual sound triggers ────────────────────────────────────────────
    const sounds = {
        playerSelect: () => engineRef.current.playPlayerSelect(),
        playerConfirm: () => engineRef.current.playPlayerConfirm(),
        battleStart: () => engineRef.current.playBattleStart(),
        win: () => engineRef.current.playWin(),
        knockout: () => engineRef.current.playKnockout(),
        hover: () => engineRef.current.playHover(),
        roundTransition: () => engineRef.current.playRoundTransition(),
        startTournamentBGM: () => engineRef.current.startTournamentBGM(),
        stopTournamentBGM: (fadeMs?: number) => engineRef.current.stopTournamentBGM(fadeMs),
    };

    return { ...sounds, isMuted, toggleMute, setVolume };
}

// ════════════════════════════════════════════════════════════════════════════
//  useTournamentBGM — auto-starts BGM when mounted, stops on unmount
// ════════════════════════════════════════════════════════════════════════════
export function useTournamentBGM(active = true) {
    const { startTournamentBGM, stopTournamentBGM } = useSound();

    useEffect(() => {
        if (!active) return;
        // Small delay so first user gesture has already happened
        const tid = setTimeout(() => startTournamentBGM(), 300);
        return () => {
            clearTimeout(tid);
            stopTournamentBGM(600);
        };
    }, [active]);
}

// ════════════════════════════════════════════════════════════════════════════
//  <MuteButton /> — drop-in UI control, style as you like
// ════════════════════════════════════════════════════════════════════════════
export function MuteButton({ className = '' }: { className?: string }) {
    const { isMuted, toggleMute } = useSound();

    return (
        <button
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
            className={className}
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 4,
                padding: '6px 12px',
                cursor: 'pointer',
                color: isMuted ? 'rgba(255,255,255,0.3)' : '#fff',
                fontFamily: 'Barlow Condensed, sans-serif',
                fontWeight: 700,
                fontSize: '0.75rem',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                transition: 'all 0.2s',
            }}
        >
            <span style={{ fontSize: '1rem' }}>{isMuted ? '🔇' : '🔊'}</span>
            {isMuted ? 'MUTED' : 'SOUND'}
        </button>
    );
}