import { ChessGame, CriticalMoment } from '../types';
import { Chess } from 'chess.js';

/**
 * GameAnalysis Service
 * Identifies critical moments (tactical blunders, winning moves, key decisions)
 * in games using evaluation swings and position complexity
 */

/**
 * Simplified evaluation swing detection
 * Identifies moves where evaluation changed significantly
 * For MVP: Uses move number + basic heuristics (captures, checks, checkmate patterns)
 */
export const gameAnalysis = {
  /**
   * Find 3-5 critical moments in a game
   * Critical moments include: 
   * - Blunders (major evaluation swings)
   * - Winning moves (strong tactical blow)
   * - Key decisions (endgame transitions)
   * - Dramatic reversals (from losing to winning position)
   */
  identifyCriticalMoments: (game: ChessGame): CriticalMoment[] => {
    try {
      const chess = new Chess();
      const moments: CriticalMoment[] = [];

      // Parse PGN
      if (!game.pgn) {
        console.warn('[GameAnalysis] No PGN provided for game:', game.id);
        return [];
      }

      chess.loadPgn(game.pgn);
      const moves = chess.moves({ verbose: true });

      if (moves.length === 0) {
        console.warn('[GameAnalysis] No moves found in game:', game.id);
        return [];
      }

      // Reset and iterate through game
      chess.reset();
      let moveIndex = 0;

      // Heuristic: Find interesting moves
      // - Moves that give check
      // - Captures
      // - Moves in early/mid/late game transitions
      // - Moves near the end (outcome determiners)
      const importantIndices = new Set<number>();

      // Re-play game and identify important moves
      for (const move of moves) {
        chess.move(move);

        // Check if move gives check (attacking)
        if (move.flags.includes('c')) {
          // Capture
          importantIndices.add(moveIndex);
        }
        if (move.flags.includes('+')) {
          // Check
          importantIndices.add(moveIndex);
        }

        moveIndex++;
      }

      // Add strategically important positions
      // - Opening transition (~move 10-15)
      // - Endgame transition (~move 30-35)
      // - Final deciding moves (last 20% of game)
      const quarterMarks = [
        Math.floor(moves.length * 0.25),
        Math.floor(moves.length * 0.5),
        Math.floor(moves.length * 0.75),
        Math.max(0, moves.length - 5)
      ];
      quarterMarks.forEach(idx => {
        if (idx >= 0 && idx < moves.length) {
          importantIndices.add(idx);
        }
      });

      // Convert important indices to CriticalMoment objects
      chess.reset();
      moveIndex = 0;

      for (const move of moves) {
        chess.move(move);

        if (importantIndices.has(moveIndex) && moments.length < 5) {
          const moment: CriticalMoment = {
            id: `moment-${game.id}-${moveIndex}`,
            gameId: game.id,
            moveNumber: moveIndex + 1,
            fen: chess.fen(),
            reason: getReasonForMove(move, moveIndex, moves.length),
            description: `Move ${moveIndex + 1}: ${move.san}`,
            consequence: getConsequenceDescription(move, moveIndex, moves.length)
          };
          moments.push(moment);
        }

        moveIndex++;
      }

      console.warn(`[GameAnalysis] Found ${moments.length} critical moments in game ${game.id}`);
      return moments;
    } catch (error) {
      console.error('[GameAnalysis] Error analyzing game:', error);
      return [];
    }
  },

  /**
   * Get the position analysis at a specific move
   */
  analyzePosition: (game: ChessGame, moveNumber: number): { fen: string; moveNum: number } | null => {
    try {
      const chess = new Chess();
      if (!game.pgn) return null;

      chess.loadPgn(game.pgn);
      const moves = chess.moves({ verbose: true });

      if (moveNumber > moves.length || moveNumber < 0) {
        return null;
      }

      chess.reset();
      for (let i = 0; i < moveNumber; i++) {
        chess.move(moves[i]);
      }

      return {
        fen: chess.fen(),
        moveNum: moveNumber
      };
    } catch (error) {
      console.error('[GameAnalysis] Error in analyzePosition:', error);
      return null;
    }
  }
};

/**
 * Helper: Reason for a move being critical
 */
function getReasonForMove(move: { flags: string; san: string }, index: number, totalMoves: number): 'eval_swing' | 'missed_tactic' | 'positional_mistake' | 'time_trouble' | 'opening' | 'endgame' | 'tactical' | 'capture' | 'check' | 'checkmate' {
  if (move.flags.includes('c')) return 'capture';
  if (move.flags.includes('+')) return 'check';
  if (move.flags.includes('#')) return 'checkmate';
  if (index < 15) return 'opening';
  if (index > totalMoves * 0.7) return 'endgame';
  return 'tactical';
}

/**
 * Helper: Consequence of a move
 */
function getConsequenceDescription(move: { flags: string; to: string }, index: number, totalMoves: number): string {
  if (move.flags.includes('#')) {
    return 'Game-ending checkmate';
  }
  if (index > totalMoves * 0.8) {
    return 'Likely determined the game outcome';
  }
  if (move.flags.includes('c')) {
    return 'Captured material';
  }
  if (move.flags.includes('+')) {
    return 'Forced opponent to respond';
  }
  return 'Key decision point';
}
