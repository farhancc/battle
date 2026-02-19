'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    UserPlus,
    X,
    Camera,
    Users,
    Swords,
    Trophy,
    Skull,
    Zap,
    Shield,
    Crosshair,
    ArrowRight,
    Menu,
    Grid3X3
} from 'lucide-react';

interface PlayerInputProps {
    onStart: (players: { name: string, image?: string }[], mode: 'single' | 'tournament') => void;
}

export default function PlayerInput({ onStart }: PlayerInputProps) {
    const [players, setPlayers] = useState<Array<{ name: string, image?: string }>>([
        { name: 'WARRIOR' }, { name: 'SLAYER' }
    ]);
    const [mode, setMode] = useState<'single' | 'tournament'>('single');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const getGridCols = () => {
        if (viewMode === 'list') return 'grid-cols-1';
        return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';
    };

    const addPlayer = () => {
        setPlayers([...players, { name: `GLADIATOR ${players.length + 1}` }]);
    };

    const removePlayer = (index: number) => {
        if (players.length <= 2) return;
        const newPlayers = [...players];
        newPlayers.splice(index, 1);
        setPlayers(newPlayers);
    };

    const updateName = (index: number, name: string) => {
        const newPlayers = [...players];
        newPlayers[index].name = name.toUpperCase();
        setPlayers(newPlayers);
    };

    const handleImageUpload = (index: number, file: File) => {
        if (!file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                const maxSize = 300;
                let width = img.width;
                let height = img.height;
                if (width > height) {
                    if (width > maxSize) { height *= maxSize / width; width = maxSize; }
                } else {
                    if (height > maxSize) { width *= maxSize / height; height = maxSize; }
                }
                canvas.width = width;
                canvas.height = height;
                ctx?.drawImage(img, 0, 0, width, height);
                const resizedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
                const newPlayers = [...players];
                newPlayers[index].image = resizedDataUrl;
                setPlayers(newPlayers);
            };
            img.src = e.target?.result as string;
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (mode === 'single') {
            if (players.length !== 2) { alert("! INVALID SQUAD SIZE - EXACTLY 2 WARRIORS REQUIRED !"); return; }
        } else {
            if (players.length < 3) { alert("! INVALID TOURNAMENT SIZE - MINIMUM 3 GLADIATORS REQUIRED !"); return; }
        }
        onStart(players, mode);
    };

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700;900&family=Cinzel:wght@400;600;700&family=IM+Fell+English:ital@0;1&display=swap');

                .tavern-root {
                    font-family: 'Cinzel', serif;
                    background-color: #0d0a06;
                    min-height: 100vh;
                    position: relative;
                    overflow-x: hidden;
                    overflow-y: auto;
                }

                html, body {
                    overflow-y: auto !important;
                    height: auto !important;
                }

                .parchment-bg {
                    background:
                        radial-gradient(ellipse at 20% 20%, rgba(180,120,40,0.08) 0%, transparent 50%),
                        radial-gradient(ellipse at 80% 80%, rgba(120,60,20,0.1) 0%, transparent 50%),
                        radial-gradient(ellipse at 50% 50%, rgba(60,30,10,0.4) 0%, transparent 70%),
                        #0d0a06;
                }

                .noise-overlay {
                    position: fixed;
                    inset: 0;
                    pointer-events: none;
                    z-index: 1;
                    opacity: 0.035;
                    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
                    background-size: 150px 150px;
                    touch-action: none;
                }

                .candle-glow {
                    position: fixed;
                    top: 0; left: 0; right: 0;
                    height: 1px;
                    background: linear-gradient(90deg, transparent 0%, rgba(200,130,30,0.6) 30%, rgba(230,160,50,0.8) 50%, rgba(200,130,30,0.6) 70%, transparent 100%);
                    box-shadow: 0 0 40px 8px rgba(200,130,30,0.25), 0 0 80px 20px rgba(180,100,20,0.12);
                    z-index: 10;
                    pointer-events: none;
                }

                .title-display {
                    font-family: 'Cinzel Decorative', serif;
                    letter-spacing: 0.08em;
                }

                .ornament-line {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    color: #8B6914;
                }

                .ornament-line::before,
                .ornament-line::after {
                    content: '';
                    flex: 1;
                    height: 1px;
                    background: linear-gradient(90deg, transparent, #8B6914, transparent);
                }

                .card-frame {
                    background: linear-gradient(145deg, #1a1208 0%, #120d05 50%, #1a1208 100%);
                    border: 1px solid #4a3510;
                    position: relative;
                }

                .card-frame::before {
                    content: '';
                    position: absolute;
                    inset: 3px;
                    border: 1px solid rgba(180,130,40,0.15);
                    pointer-events: none;
                    z-index: 0;
                }

                .corner-ornament {
                    position: absolute;
                    width: 20px;
                    height: 20px;
                    border-color: #8B6914;
                    border-style: solid;
                    opacity: 0.6;
                }
                .corner-ornament.tl { top: 8px; left: 8px; border-width: 2px 0 0 2px; }
                .corner-ornament.tr { top: 8px; right: 8px; border-width: 2px 2px 0 0; }
                .corner-ornament.bl { bottom: 8px; left: 8px; border-width: 0 0 2px 2px; }
                .corner-ornament.br { bottom: 8px; right: 8px; border-width: 0 2px 2px 0; }

                .warrior-card {
                    background: linear-gradient(160deg, #1e1508 0%, #140f06 60%, #1a1208 100%);
                    border: 1px solid #3d2c0e;
                    position: relative;
                    transition: all 0.4s ease;
                }

                .warrior-card:hover {
                    border-color: #8B6914;
                    box-shadow:
                        0 0 0 1px rgba(139,105,20,0.2),
                        inset 0 0 40px rgba(139,105,20,0.04),
                        0 8px 32px rgba(0,0,0,0.6);
                }

                .warrior-card::after {
                    content: '';
                    position: absolute;
                    bottom: 0; left: 20%; right: 20%;
                    height: 1px;
                    background: linear-gradient(90deg, transparent, rgba(139,105,20,0.4), transparent);
                }

                .avatar-ring {
                    border: 2px solid #3d2c0e;
                    background: #0d0a06;
                    position: relative;
                    transition: border-color 0.3s;
                    width: 50px;
                    height: 50px;
                }

                @media (min-width: 640px) {
                    .avatar-ring {
                        width: 90px;
                        height: 90px;
                    }
                }

                .warrior-card:hover .avatar-ring {
                    border-color: #8B6914;
                    box-shadow: 0 0 20px rgba(139,105,20,0.2), inset 0 0 20px rgba(0,0,0,0.5);
                }

                .name-input {
                    background: transparent;
                    border: none;
                    border-bottom: 1px solid #3d2c0e;
                    color: #e8d5a0;
                    font-family: 'Cinzel', serif;
                    font-size: 1.1rem;
                    font-weight: 600;
                    letter-spacing: 0.15em;
                    text-align: center;
                    outline: none;
                    width: 100%;
                    padding: 8px 4px;
                    transition: border-color 0.3s;
                }

                .name-input:focus {
                    border-bottom-color: #C8960A;
                }

                .name-input::placeholder {
                    color: #4a3510;
                    font-style: italic;
                }

                .mode-btn {
                    font-family: 'Cinzel', serif;
                    font-weight: 600;
                    letter-spacing: 0.1em;
                    font-size: 0.8rem;
                    text-transform: uppercase;
                    padding: 10px 24px;
                    transition: all 0.3s ease;
                    cursor: pointer;
                    border: 1px solid #3d2c0e;
                    background: transparent;
                    color: #6b5020;
                }

                .mode-btn.active {
                    background: linear-gradient(135deg, #2a1f08, #1e1508);
                    border-color: #8B6914;
                    color: #e8d5a0;
                    box-shadow: 0 0 20px rgba(139,105,20,0.15), inset 0 1px 0 rgba(200,150,50,0.1);
                }

                .mode-btn:not(.active):hover {
                    color: #a08030;
                    border-color: #5a4015;
                }

                .begin-btn {
                    font-family: 'Cinzel', serif;
                    font-weight: 700;
                    letter-spacing: 0.2em;
                    text-transform: uppercase;
                    cursor: pointer;
                    position: relative;
                    overflow: hidden;
                    background: linear-gradient(135deg, #2a1f08 0%, #1e1508 50%, #2a1f08 100%);
                    border: 1px solid #8B6914;
                    color: #e8d5a0;
                    padding: 16px 40px;
                    font-size: 0.9rem;
                    transition: all 0.3s;
                }

                .begin-btn::before {
                    content: '';
                    position: absolute;
                    inset: 1px;
                    border: 1px solid rgba(200,150,50,0.15);
                    pointer-events: none;
                }

                .begin-btn:hover {
                    background: linear-gradient(135deg, #3a2a0a 0%, #2a1e08 50%, #3a2a0a 100%);
                    box-shadow: 0 0 30px rgba(139,105,20,0.3), 0 4px 20px rgba(0,0,0,0.5);
                    color: #f5e8b0;
                }

                .begin-btn:active {
                    transform: scale(0.98);
                }

                .summon-btn {
                    font-family: 'Cinzel', serif;
                    font-size: 0.75rem;
                    letter-spacing: 0.1em;
                    background: transparent;
                    border: 1px solid #3d2c0e;
                    color: #8B6914;
                    padding: 8px 16px;
                    cursor: pointer;
                    transition: all 0.3s;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .summon-btn:hover {
                    border-color: #8B6914;
                    color: #e8d5a0;
                    background: rgba(139,105,20,0.06);
                }

                .scroll-divider {
                    width: 100%;
                    height: 1px;
                    background: linear-gradient(90deg, transparent, #3d2c0e 30%, #8B6914 50%, #3d2c0e 70%, transparent);
                    position: relative;
                }

                .scroll-divider::after {
                    content: '⚜';
                    position: absolute;
                    left: 50%;
                    top: 50%;
                    transform: translate(-50%, -50%);
                    color: #8B6914;
                    font-size: 10px;
                    background: #120d05;
                    padding: 0 8px;
                    line-height: 1;
                }

                .player-number {
                    font-family: 'Cinzel Decorative', serif;
                    font-size: 5rem;
                    color: rgba(139,105,20,0.06);
                    position: absolute;
                    bottom: -10px;
                    right: 10px;
                    line-height: 1;
                    pointer-events: none;
                    select: none;
                }

                .add-card {
                    background: linear-gradient(160deg, #160e04 0%, #100c04 100%);
                    border: 1px dashed #2a1f08;
                    cursor: pointer;
                    transition: all 0.3s;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 16px;
                    min-height: 320px;
                    padding: 32px;
                }

                .add-card:hover {
                    border-color: #5a4015;
                    background: linear-gradient(160deg, #1e1508 0%, #160e04 100%);
                }

                .add-card:hover .add-icon {
                    color: #8B6914;
                    border-color: #8B6914;
                }

                .add-icon {
                    width: 64px;
                    height: 64px;
                    border-radius: 50%;
                    border: 1px solid #3d2c0e;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #3d2c0e;
                    transition: all 0.3s;
                }

                .stat-badge {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 0.65rem;
                    color: #5a4015;
                    letter-spacing: 0.05em;
                    font-family: 'IM Fell English', serif;
                    font-style: italic;
                }

                .camera-btn {
                    position: absolute;
                    bottom: -4px;
                    right: -4px;
                    width: 32px;
                    height: 32px;
                    background: linear-gradient(135deg, #2a1f08, #1e1508);
                    border: 1px solid #8B6914;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.3s;
                    border-radius: 2px;
                }

                .camera-btn:hover {
                    background: linear-gradient(135deg, #3a2a0a, #2a1e08);
                    box-shadow: 0 0 12px rgba(139,105,20,0.3);
                }

                .remove-btn {
                    position: absolute;
                    top: 12px;
                    right: 12px;
                    width: 24px;
                    height: 24px;
                    background: rgba(80,20,10,0.4);
                    border: 1px solid rgba(160,40,20,0.3);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.3s;
                    z-index: 10;
                }

                .remove-btn:hover {
                    background: rgba(160,40,20,0.3);
                    border-color: rgba(200,60,40,0.5);
                }

                .view-toggle {
                    display: flex;
                    border: 1px solid #3d2c0e;
                    overflow: hidden;
                }

                .view-toggle button {
                    background: transparent;
                    border: none;
                    color: #4a3510;
                    padding: 8px 10px;
                    cursor: pointer;
                    transition: all 0.2s;
                    border-right: 1px solid #3d2c0e;
                }

                .view-toggle button:last-child { border-right: none; }

                .view-toggle button.active,
                .view-toggle button:hover {
                    background: rgba(139,105,20,0.08);
                    color: #8B6914;
                }

                .footer-text {
                    font-family: 'IM Fell English', serif;
                    font-style: italic;
                    color: #4a3510;
                    font-size: 0.85rem;
                    letter-spacing: 0.05em;
                }

                .callsign-label {
                    font-family: 'Cinzel', serif;
                    font-size: 0.6rem;
                    letter-spacing: 0.25em;
                    color: #4a3510;
                    text-transform: uppercase;
                    margin-bottom: 6px;
                    display: block;
                }
            `}</style>

            <div className="tavern-root parchment-bg">
                <div className="noise-overlay" />
                <div className="candle-glow" />

                <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">

                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: -24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className="text-center mb-10 sm:mb-14"
                    >
                        <div className="ornament-line mb-4 sm:mb-6" style={{ color: '#4a3510', fontSize: '0.6rem', letterSpacing: '0.5em' }}>
                            THE GRAND ARENA
                        </div>

                        <h1 className="title-display mb-3"
                            style={{
                                fontSize: 'clamp(2.2rem, 7vw, 5rem)',
                                color: '#C8960A',
                                textShadow: '0 0 40px rgba(200,150,10,0.3), 0 2px 4px rgba(0,0,0,0.8)',
                                letterSpacing: '0.06em',
                                lineHeight: 1.1
                            }}>
                            Battle of Champions
                        </h1>

                        <div style={{ fontFamily: "'IM Fell English', serif", fontStyle: 'italic', color: '#6b5020', fontSize: 'clamp(0.75rem, 2vw, 0.95rem)', letterSpacing: '0.05em' }}>
                            Choose thy warriors and let fate decide the victor
                        </div>

                        <div className="ornament-line mt-5 sm:mt-7" style={{ color: '#4a3510', fontSize: '0.6rem', letterSpacing: '0.5em' }}>
                            ✦ MMXXIV ✦
                        </div>
                    </motion.div>

                    {/* Mode Selection + View Toggle Row */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 sm:mb-10"
                    >
                        <div className="flex items-center" style={{ border: '1px solid #3d2c0e' }}>
                            <button
                                className={`mode-btn ${mode === 'single' ? 'active' : ''}`}
                                onClick={() => { setMode('single'); setPlayers([{ name: 'WARRIOR' }, { name: 'SLAYER' }]); }}
                            >
                                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Swords style={{ width: 14, height: 14 }} />
                                    Single Duel
                                </span>
                            </button>
                            <div style={{ width: 1, height: 36, background: '#3d2c0e' }} />
                            <button
                                className={`mode-btn ${mode === 'tournament' ? 'active' : ''}`}
                                onClick={() => setMode('tournament')}
                            >
                                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Trophy style={{ width: 14, height: 14 }} />
                                    Tournament
                                </span>
                            </button>
                        </div>

                        <div className="flex items-center gap-3">
                            {mode === 'tournament' && (
                                <div className="view-toggle hidden lg:flex">
                                    <button
                                        className={viewMode === 'grid' ? 'active' : ''}
                                        onClick={() => setViewMode('grid')}
                                    >
                                        <Grid3X3 style={{ width: 16, height: 16 }} />
                                    </button>
                                    <button
                                        className={viewMode === 'list' ? 'active' : ''}
                                        onClick={() => setViewMode('list')}
                                    >
                                        <Menu style={{ width: 16, height: 16 }} />
                                    </button>
                                </div>
                            )}

                            <button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                className="lg:hidden summon-btn"
                                style={{ padding: '8px 10px' }}
                            >
                                <Menu style={{ width: 16, height: 16 }} />
                            </button>
                        </div>
                    </motion.div>

                    {/* Main Frame */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.3 }}
                        className="card-frame rounded-sm"
                        style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.7), inset 0 1px 0 rgba(200,150,50,0.06)' }}
                    >
                        <div className="corner-ornament tl" />
                        <div className="corner-ornament tr" />
                        <div className="corner-ornament bl" />
                        <div className="corner-ornament br" />

                        {/* Frame Header */}
                        <div className="relative px-6 sm:px-8 py-5 sm:py-6" style={{ borderBottom: '1px solid #2a1f08', background: 'rgba(0,0,0,0.2)' }}>
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                <div className="flex items-center gap-6 sm:gap-8">
                                    <div className="flex items-center gap-3">
                                        <Users style={{ width: 16, height: 16, color: '#8B6914' }} />
                                        <span style={{ fontFamily: "'Cinzel', serif", fontSize: '1.4rem', fontWeight: 700, color: '#e8d5a0' }}>
                                            {players.length}
                                        </span>
                                        <span style={{ fontFamily: "'Cinzel', serif", fontSize: '0.7rem', color: '#4a3510', letterSpacing: '0.1em' }}>
                                            / {mode === 'tournament' ? '16' : '2'} WARRIORS
                                        </span>
                                    </div>
                                    <div style={{ width: 1, height: 28, background: '#2a1f08' }} className="hidden sm:block" />
                                    <div className="flex items-center gap-2" style={{ color: '#4a3510', fontFamily: "'Cinzel', serif", fontSize: '0.7rem', letterSpacing: '0.12em' }}>
                                        <Shield style={{ width: 14, height: 14, color: '#5a4015' }} />
                                        {mode === 'tournament' ? 'GRAND TOURNAMENT' : 'ONE-ON-ONE COMBAT'}
                                    </div>
                                </div>

                                {mode === 'tournament' && players.length < 16 && (
                                    <button className="summon-btn w-full sm:w-auto justify-center" onClick={addPlayer}>
                                        <UserPlus style={{ width: 14, height: 14 }} />
                                        Enlist Warrior
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Players Grid */}
                        <div className="p-5 sm:p-7 lg:p-9">
                            <div className={`grid ${getGridCols()} gap-4 sm:gap-6 lg:gap-7`}>
                                <AnimatePresence mode="popLayout">
                                    {players.map((player, index) => (
                                        <motion.div
                                            key={index}
                                            initial={{ opacity: 0, scale: 0.9, y: 16 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.85 }}
                                            transition={{ duration: 0.35, delay: index * 0.05 }}
                                            className="warrior-card rounded-sm"
                                        >
                                            <div className="player-number">{index + 1}</div>

                                            {/* Remove Button */}
                                            {mode === 'tournament' && players.length > 3 && (
                                                <button className="remove-btn rounded-sm" onClick={() => removePlayer(index)}>
                                                    <X style={{ width: 12, height: 12, color: '#a04030' }} />
                                                </button>
                                            )}

                                            <div className="flex flex-col items-center p-6 sm:p-8 gap-5 relative z-10">
                                                {/* Player Index Label */}
                                                <div style={{ fontFamily: "'Cinzel', serif", fontSize: '0.6rem', letterSpacing: '0.3em', color: '#4a3510', textTransform: 'uppercase' }}>
                                                    Warrior · {String(index + 1).padStart(2, '0')}
                                                </div>

                                                {/* Avatar */}
                                                <div style={{ position: 'relative' }}>
                                                    <div className="avatar-ring rounded-full overflow-hidden">
                                                        {player.image ? (
                                                            <img src={player.image} alt={player.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                        ) : (
                                                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                <Crosshair style={{ width: 28, height: 28, color: '#2a1f08' }} />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <label className="camera-btn" style={{ cursor: 'pointer' }}>
                                                        <Camera style={{ width: 14, height: 14, color: '#8B6914' }} />
                                                        <input type="file" accept="image/*" style={{ display: 'none' }}
                                                            onChange={(e) => e.target.files?.[0] && handleImageUpload(index, e.target.files[0])} />
                                                    </label>
                                                </div>

                                                {/* Name Input */}
                                                <div style={{ width: '100%' }}>
                                                    <label className="callsign-label">Callsign</label>
                                                    <input
                                                        type="text"
                                                        value={player.name}
                                                        onChange={(e) => updateName(index, e.target.value)}
                                                        className="name-input"
                                                        placeholder="Enter name"
                                                        maxLength={12}
                                                    />
                                                </div>

                                                {/* Stats Row */}
                                                <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
                                                    <span className="stat-badge">
                                                        <Zap style={{ width: 10, height: 10, color: '#8B6914' }} />
                                                        Rank I
                                                    </span>
                                                    <span className="stat-badge">
                                                        <Skull style={{ width: 10, height: 10, color: '#5a4015' }} />
                                                        K/D 0.0
                                                    </span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}

                                    {/* Add Player Card */}
                                    {mode === 'tournament' && players.length < 16 && (
                                        <motion.button
                                            key="add"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="add-card rounded-sm"
                                            onClick={addPlayer}
                                        >
                                            <div className="add-icon">
                                                <UserPlus style={{ width: 22, height: 22 }} />
                                            </div>
                                            <div style={{ textAlign: 'center' }}>
                                                <div style={{ fontFamily: "'Cinzel', serif", fontSize: '0.75rem', letterSpacing: '0.15em', color: '#4a3510', textTransform: 'uppercase', marginBottom: 4 }}>
                                                    Enlist Warrior
                                                </div>
                                                <div style={{ fontFamily: "'IM Fell English', serif", fontStyle: 'italic', fontSize: '0.75rem', color: '#2a1f08' }}>
                                                    + Add to the arena
                                                </div>
                                            </div>
                                        </motion.button>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="scroll-divider" />
                        <div className="px-6 sm:px-8 py-6 sm:py-7" style={{ background: 'rgba(0,0,0,0.15)' }}>
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                                <span className="footer-text">
                                    {mode === 'single'
                                        ? '⚔ Two shall enter, one shall reign ⚔'
                                        : `⚔ ${players.length} brave souls heed the call of battle ⚔`}
                                </span>

                                <motion.button
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.97 }}
                                    onClick={handleSubmit}
                                    className="begin-btn w-full sm:w-auto"
                                >
                                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                                        {mode === 'single' ? 'Commence Battle' : 'Begin Tournament'}
                                        <ArrowRight style={{ width: 16, height: 16 }} />
                                    </span>
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>

                </div>

                {/* Mobile Menu */}
                <AnimatePresence>
                    {isMobileMenuOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            style={{
                                position: 'fixed',
                                inset: '0 16px auto',
                                top: 64,
                                zIndex: 50,
                                background: '#1a1208',
                                border: '1px solid #3d2c0e',
                                borderRadius: 2,
                                padding: 16,
                                boxShadow: '0 8px 32px rgba(0,0,0,0.7)'
                            }}
                        >
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontFamily: "'Cinzel', serif", fontSize: '0.65rem', letterSpacing: '0.2em', color: '#4a3510', textTransform: 'uppercase' }}>
                                        View Mode
                                    </span>
                                    <button onClick={() => setIsMobileMenuOpen(false)} style={{ color: '#4a3510', background: 'none', border: 'none', cursor: 'pointer' }}>
                                        <X style={{ width: 16, height: 16 }} />
                                    </button>
                                </div>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <button
                                        onClick={() => { setViewMode('grid'); setIsMobileMenuOpen(false); }}
                                        className={`mode-btn flex-1 justify-center ${viewMode === 'grid' ? 'active' : ''}`}
                                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                                    >
                                        <Grid3X3 style={{ width: 14, height: 14 }} /> Grid
                                    </button>
                                    <button
                                        onClick={() => { setViewMode('list'); setIsMobileMenuOpen(false); }}
                                        className={`mode-btn flex-1 justify-center ${viewMode === 'list' ? 'active' : ''}`}
                                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                                    >
                                        <Menu style={{ width: 14, height: 14 }} /> List
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </>
    );
}