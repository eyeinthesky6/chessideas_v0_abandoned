import { useState, useCallback } from 'react';
import { ChessGame, CriticalMoment } from '../types';
import { RetrySessionState, Hint, MoveResult } from '../schemas/sessionSchemas';
import { Chess } from 'chess.js';

/**
 * useRetrySession Hook
 *
 * Manages interactive practice/retry session.
 * - Initialize from critical moment FEN
 * - Accept and validate player moves
 * - Compare to original game continuation
 * - Provide hints (gracefully)
 * - Never freeze board on illegal move
 *
 * Why a hook?
 * - Encapsulates complex retry session logic
 * - Manages legality checking
 * - Provides reactive move handling
 * - Testing-friendly with deterministic behavior
 */

interface UseRetrySessionReturn {
  session: RetrySessionState | null;
  
  // Move handling
  makeMove: (moveInput: string) => MoveResult;
  undoMove: () => boolean;
  
  // State queries
  currentFen: string;
  legalMoves: string[];
  isComplete: boolean;
  moveProgress: { current: number; total: number };
  
  // Hints
  getHint: () => Hint;
  
  // Lifecycle
  startSession: (game: ChessGame, moment: CriticalMoment) => void;
  endSession: () => void;
  recordOutcome: (outcome: 'success' | 'abandoned') => void;
}

export function useRetrySession(): UseRetrySessionReturn {
  const [session, setSession] = useState<RetrySessionState | null>(null);

  const buildChessFromSession = useCallback((activeSession: RetrySessionState): Chess => {
    const chess = new Chess(activeSession.startingFen);

    for (const move of activeSession.playerMoves) {
      chess.move(move);
    }

    return chess;
  }, []);

  /**
   * Initialize retry session from critical moment
   */
  const startSession = useCallback((game: ChessGame, moment: CriticalMoment): void => {
    try {
      const chess = new Chess();

      if (!game.pgn) {
        console.error('[useRetrySession] No PGN provided');
        return;
      }

      chess.loadPgn(game.pgn);
      const allMoves = chess.moves({ verbose: true });

      const startingMoveIndex = moment.moveNumber;
      if (startingMoveIndex < 0 || startingMoveIndex > allMoves.length) {
        console.error('[useRetrySession] Invalid starting move index:', startingMoveIndex);
        return;
      }

      const suggested = allMoves.slice(startingMoveIndex);

      const newSession: RetrySessionState = {
        id: `retry-${game.id}-${moment.id}-${Date.now()}`,
        gameId: game.id,
        criticalMomentId: moment.id,
        startingFen: moment.fen,
        playerMoves: [],
        outcome: 'pending',
        suggestedContinuation: suggested.map(m => m.san),
      };

      setSession(newSession);
      console.warn(
        `[useRetrySession] Started session with ${suggested.length} suggested moves`
      );
    } catch (error) {
      console.error('[useRetrySession] Error starting session:', error);
    }
  }, []);

  /**
   * End (cleanup) session
   */
  const endSession = useCallback((): void => {
    setSession(null);
  }, []);

  /**
   * Make a move in retry mode
   * Never throws; always returns a MoveResult
   */
  const makeMove = useCallback((moveInput: string): MoveResult => {
    if (!session) {
      return {
        valid: false,
        feedback: 'No session active',
        isCorrect: false,
        move: null,
        nextFen: null,
      };
    }

    try {
      const chess = buildChessFromSession(session);
      const isCoordinateMove = /^[a-h][1-8][a-h][1-8][qrbn]?$/i.test(moveInput);
      const move = isCoordinateMove
        ? chess.move({
            from: moveInput.slice(0, 2),
            to: moveInput.slice(2, 4),
            promotion: moveInput.slice(4, 5).toLowerCase() || undefined,
          })
        : chess.move(moveInput);

      if (!move) {
        return {
          valid: false,
          feedback: `"${moveInput}" is not a legal move here`,
          isCorrect: false,
          move: null,
          nextFen: null,
        };
      }

      // Check if move matches suggested continuation
      const suggestedMove = session.suggestedContinuation[session.playerMoves.length];
      const isCorrect = move.san === suggestedMove;

      // Update session with new move
      setSession((prev: RetrySessionState | null) => {
        if (!prev) return prev;
        return {
          ...prev,
          playerMoves: [...prev.playerMoves, move.san],
        };
      });

      const feedback = isCorrect
        ? `Great! ${move.san} matches the game.`
        : `Good move! The original game played ${suggestedMove}.`;

      return {
        valid: true,
        feedback,
        isCorrect,
        move: move.san,
        nextFen: chess.fen(),
      };
    } catch (error) {
      console.error('[useRetrySession] Error making move:', error);
      return {
        valid: false,
        feedback: 'Error processing move',
        isCorrect: false,
        move: null,
        nextFen: null,
      };
    }
  }, [buildChessFromSession, session]);

  /**
   * Undo last move
   */
  const undoMove = useCallback((): boolean => {
    setSession((prev: RetrySessionState | null) => {
      if (!prev || prev.playerMoves.length === 0) return prev;
      return {
        ...prev,
        playerMoves: prev.playerMoves.slice(0, -1),
      };
    });

    return true;
  }, []);

  /**
   * Get legal moves from current position
   */
  const legalMoves: string[] = (() => {
    if (!session) return [];

    try {
      const chess = buildChessFromSession(session);

      return chess.moves({ verbose: true }).map((move) => (
        `${move.from}${move.to}${move.promotion ?? ''}`
      ));
    } catch (error) {
      console.error('[useRetrySession] Error getting legal moves:', error);
      return [];
    }
  })();

  /**
   * Get current position FEN
   */
  const currentFen: string = (() => {
    if (!session) return new Chess().fen();

    try {
      const chess = buildChessFromSession(session);
      return chess.fen();
    } catch (error) {
      console.error('[useRetrySession] Error getting FEN:', error);
      return session.startingFen;
    }
  })();

  /**
   * Check if session complete (all suggested moves or checkmate/stalemate)
   */
  const isComplete: boolean = (() => {
    if (!session) return false;

    try {
      const chess = buildChessFromSession(session);
      return (
        chess.isCheckmate() ||
        chess.isStalemate() ||
        session.playerMoves.length >= session.suggestedContinuation.length
      );
    } catch {
      return false;
    }
  })();

  /**
   * Get hint for next move
   */
  const getHint = useCallback((): Hint => {
    if (!session) {
      return { text: 'No session active', nextMove: '' };
    }

    const suggestedMove = session.suggestedContinuation[session.playerMoves.length];

    if (!suggestedMove) {
      return {
        text: 'You have completed the continuation. Excellent!',
        nextMove: '',
      };
    }

    return {
      text: `Next move: ${suggestedMove}`,
      nextMove: suggestedMove,
    };
  }, [session]);

  /**
   * Record outcome
   */
  const recordOutcome = useCallback(
    (outcome: 'success' | 'abandoned'): void => {
      setSession((prev: RetrySessionState | null) => {
        if (!prev) return prev;
        return {
          ...prev,
          outcome,
        };
      });
    },
    []
  );

  /**
   * Get progress
   */
  const moveProgress = session
    ? {
        current: session.playerMoves.length,
        total: session.suggestedContinuation.length,
      }
    : { current: 0, total: 0 };

  return {
    session,
    makeMove,
    undoMove,
    currentFen,
    legalMoves,
    isComplete,
    moveProgress,
    getHint,
    startSession,
    endSession,
    recordOutcome,
  };
}
