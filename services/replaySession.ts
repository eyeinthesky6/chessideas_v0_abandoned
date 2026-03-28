import { ChessGame, ReplaySessionState, CriticalMoment, MoveWithCommentary } from '../types';
import { Chess } from 'chess.js';

/**
 * ReplaySession Service
 * Manages stepping through a game move-by-move
 * Provides: current position, move list, critical moment highlighting, commentary
 */

export const replaySession = {
  /**
   * Create a new replay session for a game
   */
  createSession: (game: ChessGame, criticalMomentId?: string): ReplaySessionState | null => {
    try {
      const chess = new Chess();
      
      if (!game.pgn) {
        console.error('[ReplaySession] No PGN provided for game:', game.id);
        return null;
      }

      chess.loadPgn(game.pgn);
      const moves = chess.moves({ verbose: true });

      if (moves.length === 0) {
        console.error('[ReplaySession] No moves in game:', game.id);
        return null;
      }

      // Convert to MoveWithCommentary
      chess.reset();
      const movesWithCommentary: MoveWithCommentary[] = moves.map((move, index) => {
        chess.move(move, { sloppy: false });
        return {
          san: move.san,
          fen: chess.fen(),
          commentary: getDefaultCommentary(move, index, moves.length)
        };
      });

      const session: ReplaySessionState = {
        id: `replay-${game.id}-${Date.now()}`,
        gameId: game.id,
        currentMoveIndex: 0,
        moves: movesWithCommentary,
        criticalMomentId: criticalMomentId
      };

      console.log(`[ReplaySession] Created session ${session.id} with ${moves.length} moves`);
      return session;
    } catch (error) {
      console.error('[ReplaySession] Error creating session:', error);
      return null;
    }
  },

  /**
   * Step forward in replay
   */
  stepForward: (session: ReplaySessionState): void => {
    if (session.currentMoveIndex < session.moves.length - 1) {
      session.currentMoveIndex++;
      console.log(`[ReplaySession] Stepped to move ${session.currentMoveIndex + 1}`);
    }
  },

  /**
   * Step backward in replay
   */
  stepBackward: (session: ReplaySessionState): void => {
    if (session.currentMoveIndex > 0) {
      session.currentMoveIndex--;
      console.log(`[ReplaySession] Stepped back to move ${session.currentMoveIndex + 1}`);
    }
  },

  /**
   * Jump to specific move
   */
  jumpToMove: (session: ReplaySessionState, moveIndex: number): void => {
    if (moveIndex >= 0 && moveIndex < session.moves.length) {
      session.currentMoveIndex = moveIndex;
      console.log(`[ReplaySession] Jumped to move ${moveIndex + 1}`);
    }
  },

  /**
   * Get current position FEN
   */
  getCurrentFen: (session: ReplaySessionState): string => {
    if (session.currentMoveIndex === 0) {
      return new Chess().fen();
    }
    return session.moves[session.currentMoveIndex - 1].fen;
  },

  /**
   * Get next position FEN
   */
  getNextFen: (session: ReplaySessionState): string | null => {
    if (session.currentMoveIndex < session.moves.length) {
      return session.moves[session.currentMoveIndex].fen;
    }
    return null;
  },

  /**
   * Get current move
   */
  getCurrentMove: (session: ReplaySessionState): MoveWithCommentary | null => {
    if (session.currentMoveIndex < session.moves.length) {
      return session.moves[session.currentMoveIndex];
    }
    return null;
  },

  /**
   * Is at end of game?
   */
  isAtEnd: (session: ReplaySessionState): boolean => {
    return session.currentMoveIndex >= session.moves.length - 1;
  },

  /**
   * Is at start of game?
   */
  isAtStart: (session: ReplaySessionState): boolean => {
    return session.currentMoveIndex === 0;
  },

  /**
   * Get move progress (current / total)
   */
  getProgress: (session: ReplaySessionState): { current: number; total: number } => {
    return {
      current: session.currentMoveIndex + 1,
      total: session.moves.length
    };
  }
};

/**
 * Helper: Generate default commentary for a move
 */
function getDefaultCommentary(move: any, index: number, totalMoves: number): string {
  if (move.flags.includes('#')) {
    return 'Checkmate! Game over.';
  }
  if (move.flags.includes('+')) {
    return 'Check!';
  }
  if (move.flags.includes('c')) {
    return `Captures on ${move.to}`;
  }
  if (index < 5) {
    return 'Opening move';
  }
  if (index > totalMoves * 0.8) {
    return 'Endgame battle';
  }
  return 'The game continues...';
}
