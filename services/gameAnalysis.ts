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

      if (!game.pgn) {
        console.warn('[GameAnalysis] No PGN provided for game:', game.id);
        return [];
      }

      try {
        chess.loadPgn(game.pgn);
      } catch (pgnError) {
        console.warn('[GameAnalysis] Failed to load PGN for game:', game.id, pgnError);
        return [];
      }

      let moves;
      try {
        moves = chess.moves({ verbose: true });
      } catch (historyError) {
        console.warn('[GameAnalysis] Failed to get move history for game:', game.id, historyError);
        return [];
      }

      if (moves.length === 0) {
        console.warn('[GameAnalysis] No moves found in game:', game.id);
        return [];
      }

      chess.reset();
      const candidates = moves.map((move, index) => {
        const beforeFen = chess.fen();
        const beforeMaterial = getMaterialBalance(chess);
        const beforeOpponentMobility = chess.moves().length;
        const beforePressure = getAttackPressure(chess);

        chess.move(move);

        const afterFen = chess.fen();
        const afterMaterial = getMaterialBalance(chess);
        const afterOpponentMobility = chess.moves().length;
        const afterPressure = getAttackPressure(chess);
        const tacticalScore = getTacticalScore(move);
        const materialSwing = Math.abs(afterMaterial - beforeMaterial);
        const mobilitySwing = Math.max(0, beforeOpponentMobility - afterOpponentMobility);
        const pressureSwing = Math.max(0, afterPressure - beforePressure);
        const phaseScore = getPhaseScore(index, moves.length, chess);
        const score =
          materialSwing * 6 +
          tacticalScore +
          mobilitySwing * 1.5 +
          pressureSwing * 1.25 +
          phaseScore;

        return {
          index,
          move,
          score,
          fen: afterFen,
          beforeFen,
          materialSwing,
          mobilitySwing,
          pressureSwing,
          phaseScore,
        };
      });

      const rankedMoments = candidates
        .filter((candidate) => candidate.score >= 3)
        .sort((left, right) => right.score - left.score)
        .filter((candidate, candidateIndex, allCandidates) => (
          allCandidates.findIndex((other) => Math.abs(other.index - candidate.index) <= 1) === candidateIndex
        ))
        .slice(0, 5)
        .sort((left, right) => left.index - right.index)
        .map((candidate) => ({
          id: `moment-${game.id}-${candidate.index}`,
          gameId: game.id,
          moveNumber: candidate.index + 1,
          fen: candidate.fen,
          reason: getReasonForMove(candidate.move, candidate.index, moves.length, candidate),
          description: getMomentDescription(candidate.move.san, candidate.index, candidate),
          consequence: getConsequenceDescription(candidate.move.san, candidate.index, moves.length, candidate),
        }));

      console.warn(`[GameAnalysis] Found ${rankedMoments.length} critical moments in game ${game.id}`);
      return rankedMoments;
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
      const moves = chess.history({ verbose: true });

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
function getReasonForMove(
  move: { flags: string; san: string },
  index: number,
  totalMoves: number,
  candidate: {
    materialSwing: number;
    mobilitySwing: number;
    pressureSwing: number;
  }
): 'eval_swing' | 'missed_tactic' | 'positional_mistake' | 'time_trouble' | 'opening' | 'endgame' | 'tactical' | 'capture' | 'check' | 'checkmate' {
  if (move.flags.includes('#')) return 'checkmate';
  if (move.flags.includes('+') && candidate.pressureSwing >= 2) return 'check';
  if (candidate.materialSwing >= 3) return 'eval_swing';
  if (move.flags.includes('c') && candidate.materialSwing >= 1) return 'capture';
  if (candidate.pressureSwing >= 2 || move.san.includes('!')) return 'missed_tactic';
  if (index < 12) return 'opening';
  if (index > totalMoves * 0.75) return 'endgame';
  if (candidate.mobilitySwing >= 4) return 'positional_mistake';
  return 'tactical';
}

/**
 * Helper: Consequence of a move
 */
function getConsequenceDescription(
  moveSan: string,
  index: number,
  totalMoves: number,
  candidate: {
    materialSwing: number;
    mobilitySwing: number;
    pressureSwing: number;
    phaseScore: number;
  }
): string {
  if (moveSan.includes('#')) {
    return 'This finished the game immediately.';
  }
  if (candidate.materialSwing >= 5) {
    return 'A major material swing changed the balance of the game.';
  }
  if (candidate.materialSwing >= 2) {
    return 'Material changed hands and the position became easier to play.';
  }
  if (candidate.pressureSwing >= 2) {
    return 'The move created direct threats and forced a narrow response.';
  }
  if (candidate.mobilitySwing >= 4) {
    return 'The move sharply restricted the opponent and changed the plan.';
  }
  if (index > totalMoves * 0.8 || candidate.phaseScore > 1) {
    return 'This transition likely shaped the final result.';
  }
  return `After ${moveSan}, the game shifted into a more critical phase.`;
}

function getMomentDescription(
  moveSan: string,
  index: number,
  candidate: {
    materialSwing: number;
    mobilitySwing: number;
    pressureSwing: number;
  }
): string {
  const cues: string[] = [];

  if (candidate.materialSwing >= 2) {
    cues.push('material changed');
  }
  if (candidate.pressureSwing >= 2) {
    cues.push('king pressure increased');
  }
  if (candidate.mobilitySwing >= 4) {
    cues.push('options were reduced');
  }

  const summary = cues.length > 0 ? cues.join(', ') : 'the position became harder to handle';
  return `Move ${index + 1}: ${moveSan} — ${summary}`;
}

function getMaterialBalance(chess: Chess): number {
  const board = chess.board();
  let score = 0;

  for (const row of board) {
    for (const piece of row) {
      if (!piece) continue;
      const value = getPieceValue(piece.type);
      score += piece.color === 'w' ? value : -value;
    }
  }

  return score;
}

function getPieceValue(pieceType: string): number {
  switch (pieceType) {
    case 'p':
      return 1;
    case 'n':
    case 'b':
      return 3;
    case 'r':
      return 5;
    case 'q':
      return 9;
    default:
      return 0;
  }
}

function getTacticalScore(move: { flags: string; san: string }): number {
  let score = 0;

  if (move.flags.includes('c')) score += 3;
  if (move.flags.includes('+')) score += 3;
  if (move.flags.includes('#')) score += 8;
  if (move.flags.includes('p')) score += 6;
  if (move.flags.includes('k') || move.flags.includes('q')) score += 2;
  if (/[NBRQ].*[a-h][1-8]/.test(move.san)) score += 1;

  return score;
}

function getAttackPressure(chess: Chess): number {
  const board = chess.board();
  let pressure = 0;

  for (const row of board) {
    for (const piece of row) {
      if (!piece || piece.color !== chess.turn()) continue;
      pressure += chess.moves({ square: piece.square, verbose: true }).filter((move) => move.flags.includes('c')).length;
    }
  }

  return pressure;
}

function getPhaseScore(index: number, totalMoves: number, chess: Chess): number {
  const board = chess.board().flat().filter(Boolean);
  const nonPawnMaterial = board.reduce((score, piece) => {
    if (!piece || piece.type === 'p' || piece.type === 'k') {
      return score;
    }
    return score + getPieceValue(piece.type);
  }, 0);

  if (index < 10) {
    return 1;
  }

  if (index > totalMoves * 0.75 || nonPawnMaterial <= 14) {
    return 2;
  }

  return 0;
}
