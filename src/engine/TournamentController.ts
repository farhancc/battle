import { Player } from './types';

export interface BracketMatch {
    id: string;
    round: number;
    matchIndex: number;
    players: [Player | null, Player | null];
    winner: Player | null;
    nextMatchId: string | null;
}

export class TournamentController {
    players: Player[];
    matches: BracketMatch[] = [];
    currentMatchIndex: number = 0;
    rounds: number = 0;

    constructor(players: Player[]) {
        this.players = players; // Assume shuffled
        this.generateBracket();
    }

    private generateBracket() {
        const numPlayers = this.players.length;
        // Calculate rounds: log2(numPlayers)
        this.rounds = Math.ceil(Math.log2(numPlayers));

        // We need strict powers of 2 for simplicity right now (4, 8, 16)
        // If not, we'd need byes, but let's assume power of 2 for MVP or pad with dummies

        // Round 1
        let matchId = 0;
        const round1Matches = numPlayers / 2;
        for (let i = 0; i < round1Matches; i++) {
            const p1 = this.players[i * 2];
            const p2 = this.players[i * 2 + 1];

            this.matches.push({
                id: `R1-M${i}`,
                round: 1,
                matchIndex: i,
                players: [p1, p2],
                winner: null,
                nextMatchId: null // To be linked
            });
        }

        // Subsequent Rounds
        let currentRoundMatches = round1Matches;
        let round = 2;
        let prevRoundStartIndex = 0;

        while (currentRoundMatches > 1) {
            const nextRoundMatches = currentRoundMatches / 2;
            const currentRoundStartIndex = this.matches.length;

            for (let i = 0; i < nextRoundMatches; i++) {
                const newMatch: BracketMatch = {
                    id: `R${round}-M${i}`,
                    round: round,
                    matchIndex: i,
                    players: [null, null], // Waiting for winners
                    winner: null,
                    nextMatchId: null
                };
                this.matches.push(newMatch);

                // Link previous round matches to this one
                const m1 = this.matches[prevRoundStartIndex + i * 2];
                const m2 = this.matches[prevRoundStartIndex + i * 2 + 1];

                m1.nextMatchId = newMatch.id;
                m2.nextMatchId = newMatch.id;
            }

            prevRoundStartIndex = currentRoundStartIndex;
            currentRoundMatches = nextRoundMatches;
            round++;
        }
    }

    getCurrentMatch(): BracketMatch | null {
        // Find first match without a winner that has 2 players ready
        return this.matches.find(m => m.winner === null && m.players[0] !== null && m.players[1] !== null) || null;
    }

    recordWinner(matchId: string, winnerId: string) {
        const match = this.matches.find(m => m.id === matchId);
        if (!match) return;

        const winner = match.players.find(p => p?.id === winnerId);
        if (!winner) return;

        match.winner = winner;

        // Advance to next match
        if (match.nextMatchId) {
            const nextMatch = this.matches.find(m => m.id === match.nextMatchId);
            if (nextMatch) {
                // Place winner in next match
                // If it's the first slot (even index match from prev round) or specific logic?
                // The matching logic: m1 -> slot 0, m2 -> slot 1
                // We can infer by checking which slot is empty or by ID

                if (nextMatch.players[0] === null) {
                    nextMatch.players[0] = winner;
                } else {
                    nextMatch.players[1] = winner;
                }
            }
        }
    }

    getChampion(): Player | null {
        const finalMatch = this.matches[this.matches.length - 1];
        return finalMatch.winner;
    }
}
