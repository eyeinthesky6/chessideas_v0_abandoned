import { useState, useCallback } from 'react';
import { ChessGame } from '../types';
import { ReplaySessionState, MoveWithCommentary } from '../schemas/sessionSchemas';
import { Chess } from 'chess.js';

/**
 * useReplaySession Hook
 *
 * Manages replay session state: step forward/backward through game moves.
 * - Initialize session from game
 * - Step forward/backward with FEN updates
 * - Track current move index
 * - Provide lightweight session state
 *
 * Why a hook?
 * - Encapsulates replay logic
 * - Manages FEN calculations
 * - Provides reactive stepping interface
 * - Testing-friendly
 */

interface UseReplaySessionReturn {
  session: ReplaySessionState | null;
  
  // Navigation
  stepForward: () => void;
  stepBackward: () => void;
  jumpToMove: (index: number) => void;
  
  // State queries
  currentFen: string;
  currentMove: MoveWithCommentary | null;
  isAtStart: boolean;
  isAtEnd: boolean;
  moveProgress: { current: number; total: number };
  
  // Lifecycle
  startSession: (game: ChessGame, criticalMomentId?: string) => void;
  endSession: () => void;
}

export function useReplaySession(): UseReplaySessionReturn {
  const [session, setSession] = useState<ReplaySessionState | null>(null);

  /**
   * Initialize replay session from game
   */
  const startSession = useCallback((game: ChessGame, criticalMomentId?: string): void => {
    try {
      const chess = new Chess();

      if (!game.pgn) {
        console.error('[useReplaySession] No PGN provided');
        return;
      }

      chess.loadPgn(game.pgn);
      const moves = chess.moves({ verbose: true });

      if (moves.length === 0) {
        console.error('[useReplaySession] No moves in game');
        return;
      }

      // Build move list with commentary
      chess.reset();
      const movesWithCommentary: MoveWithCommentary[] = moves.map((move, index) => {
        chess.move(move);
        return {
          san: move.san,
          fen: chess.fen(),
          commentary: getDefaultCommentary(move, index, moves.length),
        };
      });

      const newSession: ReplaySessionState = {
        id: `replay-${game.id}-${Date.now()}`,
        gameId: game.id,
        currentMoveIndex: 0,
        moves: movesWithCommentary,
        criticalMomentId,
      };

      setSession(newSession);
      console.warn(`[useReplaySession] Started session with ${moves.length} moves`);
    } catch (error) {
      console.error('[useReplaySession] Error starting session:', error);
    }
  }, []);

  /**
   * End (cleanup) session
   */
  const endSession = useCallback((): void => {
    setSession(null);
  }, []);

  /**
   * Step forward one move
   */
  const stepForward = useCallback((): void => {
    setSession((prev: ReplaySessionState | null) => {
      if (!prev || prev.currentMoveIndex >= prev.moves.length - 1) return prev;
      return {
        ...prev,
        currentMoveIndex: prev.currentMoveIndex + 1,
      };
    });
  }, []);

  /**
   * Step backward one move
   */
  const stepBackward = useCallback((): void => {
    setSession((prev: ReplaySessionState | null) => {
      if (!prev || prev.currentMoveIndex === 0) return prev;
      return {
        ...prev,
        currentMoveIndex: prev.currentMoveIndex - 1,
      };
    });
  }, []);

  /**
   * Jump to specific move
   */
  const jumpToMove = useCallback((index: number): void => {
    setSession((prev: ReplaySessionState | null) => {
      if (!prev || index < 0 || index >= prev.moves.length) return prev;
      return {
        ...prev,
        currentMoveIndex: index,
      };
    });
  }, []);

  /**
   * Get current board FEN
   * At move 0, return starting position
   */
  const currentFen = session
    ? session.currentMoveIndex === 0
      ? new Chess().fen()
      : session.moves[session.currentMoveIndex - 1].fen
    : new Chess().fen();

  /**
   * Get current move details
   */
  const currentMove =
    session && session.currentMoveIndex < session.moves.length
      ? session.moves[session.currentMoveIndex]
      : null;

  /**
   * Check if at start
   */
  const isAtStart = !session || session.currentMoveIndex === 0;

  /**
   * Check if at end
   */
  const isAtEnd =
    !session || session.currentMoveIndex >= session.moves.length - 1;

  /**
   * Get progress (current / total)
   */
  const moveProgress = session
    ? {
        current: session.currentMoveIndex + 1,
        total: session.moves.length,
      }
    : { current: 0, total: 0 };

  return {
    session,
    stepForward,
    stepBackward,
    jumpToMove,
    currentFen,
    currentMove,
    isAtStart,
    isAtEnd,
    moveProgress,
    startSession,
    endSession,
  };
}

/**
 * Helper: Generate default commentary for a move
 */
function getDefaultCommentary(
  move: { flags: string; to: string },
  index: number,
  totalMoves: number
): string {
  if (move.flags.includes('#')) return 'Checkmate! Game over.';
  if (move.flags.includes('+')) return 'Check!';
  if (move.flags.includes('c')) return `Captures on ${move.to}`;
  if (index < 5) return 'Opening move';
  if (index > totalMoves * 0.8) return 'Endgame battle';
  return 'The game continues...';
}
