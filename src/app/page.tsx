import Link from 'next/link';
import React from 'react';

export default function Home() {
    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:ital,wght@0,400;0,500;1,400&display=swap');

                .home-root {
                    font-family: 'DM Sans', sans-serif;
                    background: #F2EDE6;
                    min-height: 100vh;
                    position: relative;
                    overflow: hidden;
                }

                .display-font {
                    font-family: 'Bebas Neue', sans-serif;
                }

                /* Diagonal split background */
                .bg-split {
                    position: absolute;
                    inset: 0;
                    z-index: 0;
                }

                .bg-split::before {
                    content: '';
                    position: absolute;
                    top: 0; right: 0;
                    width: 42%;
                    height: 100%;
                    background: #0D0D0D;
                    clip-path: polygon(12% 0, 100% 0, 100% 100%, 0% 100%);
                }

                /* Halftone dot pattern */
                .halftone {
                    position: absolute;
                    inset: 0;
                    pointer-events: none;
                    opacity: 0.04;
                    background-image: radial-gradient(circle, #000 1px, transparent 1px);
                    background-size: 18px 18px;
                }

                /* Red accent bar */
                .accent-bar {
                    width: 4px;
                    background: #D4281C;
                    border-radius: 0;
                    flex-shrink: 0;
                }

                /* Main layout */
                .content-grid {
                    position: relative;
                    z-index: 10;
                    display: grid;
                    grid-template-rows: auto 1fr auto;
                    min-height: 100vh;
                    padding: 0;
                }

                /* Header strip */
                .site-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 20px 40px;
                    border-bottom: 1px solid rgba(0,0,0,0.12);
                    background: rgba(242,237,230,0.9);
                    backdrop-filter: blur(4px);
                }

                .site-logo {
                    font-family: 'Bebas Neue', sans-serif;
                    font-size: 1.4rem;
                    letter-spacing: 0.15em;
                    color: #0D0D0D;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }

                .logo-dot {
                    width: 8px;
                    height: 8px;
                    background: #D4281C;
                    border-radius: 50%;
                }

                .header-meta {
                    font-size: 0.65rem;
                    letter-spacing: 0.2em;
                    text-transform: uppercase;
                    color: #888;
                    font-weight: 500;
                }

                /* Hero section */
                .hero-section {
                    display: flex;
                    align-items: center;
                    padding: 40px 40px 0;
                    gap: 0;
                    flex: 1;
                }

                .hero-left {
                    flex: 1;
                    padding-right: 60px;
                    padding-bottom: 40px;
                }

                .issue-tag {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 24px;
                }

                .issue-number {
                    font-family: 'Bebas Neue', sans-serif;
                    font-size: 0.75rem;
                    letter-spacing: 0.3em;
                    color: #D4281C;
                }

                .issue-line {
                    width: 32px;
                    height: 1px;
                    background: #D4281C;
                }

                .issue-label {
                    font-size: 0.65rem;
                    letter-spacing: 0.25em;
                    text-transform: uppercase;
                    color: #888;
                    font-weight: 500;
                }

                .hero-headline {
                    font-family: 'Bebas Neue', sans-serif;
                    font-size: clamp(4.5rem, 10vw, 8rem);
                    line-height: 0.92;
                    color: #0D0D0D;
                    letter-spacing: 0.01em;
                    margin-bottom: 28px;
                }

                .hero-headline .red {
                    color: #D4281C;
                    display: block;
                }

                .hero-sub {
                    font-size: 0.9rem;
                    color: #666;
                    line-height: 1.6;
                    max-width: 380px;
                    margin-bottom: 36px;
                    letter-spacing: 0.03em;
                }

                .stat-row {
                    display: flex;
                    gap: 32px;
                    margin-bottom: 40px;
                }

                .stat-item {
                    display: flex;
                    flex-direction: column;
                }

                .stat-number {
                    font-family: 'Bebas Neue', sans-serif;
                    font-size: 2rem;
                    color: #0D0D0D;
                    line-height: 1;
                }

                .stat-label {
                    font-size: 0.6rem;
                    letter-spacing: 0.2em;
                    text-transform: uppercase;
                    color: #aaa;
                    font-weight: 500;
                    margin-top: 2px;
                }

                .stat-divider {
                    width: 1px;
                    height: 40px;
                    background: #ddd;
                    align-self: center;
                }

                /* Cards */
                .cards-container {
                    display: flex;
                    flex-direction: column;
                    gap: 0;
                }

                .game-card {
                    position: relative;
                    display: block;
                    text-decoration: none;
                    overflow: hidden;
                    transition: all 0.3s ease;
                    border-bottom: 1px solid rgba(0,0,0,0.08);
                }

                .game-card:last-child {
                    border-bottom: none;
                }

                .game-card-inner {
                    display: flex;
                    align-items: stretch;
                    gap: 0;
                    padding: 28px 32px 28px 0;
                    transition: transform 0.3s ease;
                }

                .game-card:hover .game-card-inner {
                    transform: translateX(6px);
                }

                .card-number {
                    font-family: 'Bebas Neue', sans-serif;
                    font-size: 0.75rem;
                    letter-spacing: 0.2em;
                    color: #D4281C;
                    writing-mode: vertical-rl;
                    text-orientation: mixed;
                    padding: 0 20px;
                    opacity: 0.7;
                }

                .card-icon-box {
                    width: 80px;
                    height: 80px;
                    flex-shrink: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: #0D0D0D;
                    font-size: 2rem;
                    border-radius: 0;
                    margin-right: 20px;
                    transition: background 0.3s;
                }

                .game-card:hover .card-icon-box {
                    background: #D4281C;
                }

                .card-content {
                    flex: 1;
                }

                .card-eyebrow {
                    font-size: 0.6rem;
                    letter-spacing: 0.25em;
                    text-transform: uppercase;
                    color: #aaa;
                    font-weight: 500;
                    margin-bottom: 6px;
                }

                .card-title {
                    font-family: 'Bebas Neue', sans-serif;
                    font-size: 1.8rem;
                    letter-spacing: 0.04em;
                    color: #0D0D0D;
                    line-height: 1;
                    margin-bottom: 8px;
                    transition: color 0.2s;
                }

                .game-card:hover .card-title {
                    color: #D4281C;
                }

                .card-desc {
                    font-size: 0.8rem;
                    color: #777;
                    line-height: 1.5;
                    max-width: 300px;
                    margin-bottom: 12px;
                }

                .card-tags {
                    display: flex;
                    gap: 6px;
                    flex-wrap: wrap;
                }

                .tag {
                    font-size: 0.55rem;
                    font-weight: 600;
                    letter-spacing: 0.15em;
                    text-transform: uppercase;
                    color: #0D0D0D;
                    background: rgba(0,0,0,0.06);
                    padding: 3px 9px;
                    border: 1px solid rgba(0,0,0,0.1);
                }

                .card-arrow {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.2rem;
                    color: #ccc;
                    transition: all 0.3s;
                    padding-left: 16px;
                    align-self: center;
                }

                .game-card:hover .card-arrow {
                    color: #D4281C;
                    transform: translateX(4px);
                }

                .coming-soon-card .card-title {
                    color: #bbb;
                }

                .coming-soon-card .card-icon-box {
                    background: #e8e2da;
                }

                .coming-soon-card .card-icon-box span {
                    color: #bbb;
                    font-size: 1.5rem;
                    font-family: 'Bebas Neue', sans-serif;
                    letter-spacing: 0.1em;
                }

                .coming-soon-card:hover .card-title,
                .coming-soon-card:hover .card-arrow {
                    color: #bbb;
                }

                .coming-soon-card:hover .card-icon-box {
                    background: #ddd;
                }

                /* Right panel (dark) */
                .hero-right {
                    width: 38%;
                    flex-shrink: 0;
                    background: #0D0D0D;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 48px 40px;
                    gap: 32px;
                    clip-path: polygon(8% 0, 100% 0, 100% 100%, 0% 100%);
                    margin-left: -20px;
                }

                .right-big-text {
                    font-family: 'Bebas Neue', sans-serif;
                    font-size: clamp(3rem, 6vw, 5rem);
                    color: #F2EDE6;
                    letter-spacing: 0.05em;
                    text-align: center;
                    line-height: 1;
                    opacity: 0.9;
                }

                .right-big-text .highlight {
                    color: #D4281C;
                }

                .right-list {
                    list-style: none;
                    padding: 0;
                    margin: 0;
                    width: 100%;
                    max-width: 220px;
                }

                .right-list li {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 8px 0;
                    border-bottom: 1px solid rgba(255,255,255,0.06);
                    font-size: 0.75rem;
                    letter-spacing: 0.12em;
                    text-transform: uppercase;
                    color: #666;
                    font-weight: 500;
                    transition: color 0.2s;
                }

                .right-list li:last-child { border-bottom: none; }

                .right-list li::before {
                    content: '';
                    width: 6px;
                    height: 6px;
                    background: #D4281C;
                    border-radius: 50%;
                    flex-shrink: 0;
                    opacity: 0.5;
                }

                .right-version {
                    font-size: 0.6rem;
                    letter-spacing: 0.25em;
                    color: #333;
                    text-transform: uppercase;
                    font-weight: 500;
                    margin-top: auto;
                }

                /* Footer */
                .site-footer {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 14px 40px;
                    border-top: 1px solid rgba(0,0,0,0.08);
                    background: rgba(242,237,230,0.9);
                    position: relative;
                    z-index: 10;
                }

                .footer-left {
                    font-size: 0.6rem;
                    letter-spacing: 0.2em;
                    text-transform: uppercase;
                    color: #bbb;
                    font-weight: 500;
                }

                .footer-right {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 0.6rem;
                    letter-spacing: 0.1em;
                    color: #D4281C;
                    font-weight: 600;
                }

                .status-dot {
                    width: 5px;
                    height: 5px;
                    background: #D4281C;
                    border-radius: 50%;
                    animation: blink 2s ease-in-out infinite;
                }

                @keyframes blink {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.2; }
                }

                /* Responsive */
                @media (max-width: 900px) {
                    .hero-section {
                        flex-direction: column;
                        padding: 32px 24px 0;
                    }
                    .hero-left {
                        padding-right: 0;
                        padding-bottom: 32px;
                    }
                    .hero-right {
                        width: 100%;
                        clip-path: none;
                        margin-left: 0;
                        border-top: 3px solid #D4281C;
                        padding: 32px 24px;
                        flex-direction: row;
                        flex-wrap: wrap;
                        justify-content: flex-start;
                        gap: 24px;
                    }
                    .bg-split::before { display: none; }
                    .site-header, .site-footer { padding: 16px 24px; }
                    .game-card-inner { padding: 20px 16px 20px 0; }
                }
            `}</style>

            <div className="home-root">
                <div className="bg-split" />
                <div className="halftone" />

                <div className="content-grid">

                    {/* Header */}
                    <header className="site-header">
                        <div className="site-logo">
                            <div className="logo-dot" />
                            VIRAL GAMES
                        </div>
                        <div className="header-meta">Physics · Chaos · Glory</div>
                        <div className="header-meta" style={{ color: '#D4281C', fontWeight: 600 }}>System Online</div>
                    </header>

                    {/* Hero */}
                    <main className="hero-section">

                        {/* Left */}
                        <div className="hero-left">
                            <div className="issue-tag">
                                <span className="issue-number">No. 01</span>
                                <span className="issue-line" />
                                <span className="issue-label">Arena Edition</span>
                            </div>

                            <h1 className="hero-headline">
                                Choose
                                <span className="red">Your</span>
                                Battle
                            </h1>

                            <p className="hero-sub">
                                Cinematic physics-based combat, tournament brackets, and viral-ready chaos. Pick your game and enter the arena.
                            </p>

                            <div className="stat-row">
                                <div className="stat-item">
                                    <span className="stat-number">1v1</span>
                                    <span className="stat-label">Duel Mode</span>
                                </div>
                                <div className="stat-divider" />
                                <div className="stat-item">
                                    <span className="stat-number">16</span>
                                    <span className="stat-label">Max Players</span>
                                </div>
                                <div className="stat-divider" />
                                <div className="stat-item">
                                    <span className="stat-number">∞</span>
                                    <span className="stat-label">Chaos</span>
                                </div>
                            </div>

                            {/* Cards */}
                            <div className="cards-container">
                                <Link href="/games/battle-sim" className="game-card" style={{ textDecoration: 'none' }}>
                                    <div className="game-card-inner">
                                        <span className="card-number">01</span>
                                        <div className="card-icon-box">
                                            <span>⚔️</span>
                                        </div>
                                        <div className="card-content">
                                            <div className="card-eyebrow">Available Now</div>
                                            <div className="card-title">Battle Simulator</div>
                                            <div className="card-desc">
                                                Upload sprites, enter the arena, watch the chaos unfold in physics-based combat.
                                            </div>
                                            <div className="card-tags">
                                                {['Physics', 'Tournament', 'Viral'].map((t, i) => (
                                                    <span key={i} className="tag">{t}</span>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="card-arrow">→</div>
                                    </div>
                                </Link>

                                <div className="game-card coming-soon-card" style={{ cursor: 'default' }}>
                                    <div className="game-card-inner">
                                        <span className="card-number" style={{ color: '#ccc' }}>02</span>
                                        <div className="card-icon-box">
                                            <span>TBA</span>
                                        </div>
                                        <div className="card-content">
                                            <div className="card-eyebrow">Under Development</div>
                                            <div className="card-title">Coming Soon</div>
                                            <div className="card-desc">
                                                New viral content generators are under development.
                                            </div>
                                        </div>
                                        <div className="card-arrow" style={{ color: '#ddd' }}>–</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right dark panel */}
                        <div className="hero-right">
                            <div className="right-big-text">
                                ENTER<br />THE<br /><span className="highlight">ARENA</span>
                            </div>

                            <ul className="right-list">
                                <li>Custom Warriors</li>
                                <li>Photo Uploads</li>
                                <li>Live Brackets</li>
                                <li>Tournament Mode</li>
                                <li>Physics Engine</li>
                            </ul>

                            <span className="right-version">v1.0.4 · Battle Ready</span>
                        </div>
                    </main>

                    {/* Footer */}
                    <footer className="site-footer">
                        <span className="footer-left">© 2024 Viral Games · All Rights Reserved</span>
                        <div className="footer-right">
                            <div className="status-dot" />
                            System Online
                        </div>
                    </footer>
                </div>
            </div>
        </>
    );
}