import { ChessGame, RetrySessionState, CriticalMoment, MoveResult, Hint } from '../types';
import { Chess } from 'chess.js';

/**
 * RetrySession Service
 * Manages retry/practice mode where user replays from a critical moment
 * and makes their own moves (with validation, hints, and suggested continuation)
 */

export const retrySession = {
  /**
   * Create a new retry session starting from a critical moment
   */
  createSession: (game: ChessGame, moment: CriticalMoment): RetrySessionState | null => {
    try {
      const chess = new Chess();

      if (!game.pgn) {
        console.error('[RetrySession] No PGN provided for game:', game.id);
        return null;
      }

      chess.loadPgn(game.pgn);
      const allMoves = chess.moves({ verbose: true });

      // Find the move right after the critical moment
      const startingMoveIndex = moment.moveNumber;
      if (startingMoveIndex < 0 || startingMoveIndex > allMoves.length) {
        console.error('[RetrySession] Invalid starting move index:', startingMoveIndex);
        return null;
      }

      // Get the continuation from the original game (to compare against player moves)
      const suggested = allMoves.slice(startingMoveIndex);

      const session: RetrySessionState = {
        id: `retry-${game.id}-${moment.id}-${Date.now()}`,
        gameId: game.id,
        criticalMomentId: moment.id,
        startingFen: moment.fen,
        playerMoves: [],
        outcome: 'pending',
        suggestedContinuation: suggested.map(m => m.san)
      };

      console.warn(`[RetrySession] Created session ${session.id} starting from move ${startingMoveIndex + 1}`);
      return session;
    } catch (error) {
      console.error('[RetrySession] Error creating session:', error);
      return null;
    }
  },

  /**
   * Validate and apply a move in retry mode
   */
  makeMove: (session: RetrySessionState, moveInput: string): MoveResult => {
    try {
      const chess = new Chess(session.startingFen);

      // Try to parse move
      let move;
      try {
        move = chess.move(moveInput);
      } catch {
        // Try again with different approach
        move = chess.move(moveInput);
      }

      if (!move) {
        return {
          valid: false,
          feedback: `Invalid move: ${moveInput}`,
          move: null,
          isCorrect: false,
          nextFen: null
        };
      }

      // Check if this move matches the suggested continuation
      const suggestedMove = session.suggestedContinuation[session.playerMoves.length];
      const isCorrect = move.san === suggestedMove;

      // Add to player moves
      session.playerMoves.push(move.san);

      const result: MoveResult = {
        valid: true,
        feedback: isCorrect ? 'Great move! Matches the game.' : `Alternative move. Original was ${suggestedMove}`,
        move: move.san,
        isCorrect: isCorrect,
        nextFen: chess.fen()
      };

      console.warn(
        `[RetrySession] Move ${move.san} - Valid: ${result.valid}, Correct: ${result.isCorrect}`
      );
      return result;
    } catch (error) {
      console.error('[RetrySession] Error making move:', error);
      return {
        valid: false,
        feedback: 'Error processing move',
        move: null,
        isCorrect: false,
        nextFen: null
      };
    }
  },

  /**
   * Get hint for next move
   */
  getHint: (session: RetrySessionState): Hint => {
    const suggestedMove = session.suggestedContinuation[session.playerMoves.length];

    if (!suggestedMove) {
      return {
        text: 'You have completed the continuation. Game over!',
        nextMove: ''
      };
    }

    return {
      text: `The next move in the game was: ${suggestedMove}`,
      nextMove: suggestedMove
    };
  },

  /**
   * Get legal moves from current position
   */
  getLegalMoves: (session: RetrySessionState): string[] => {
    try {
      const chess = new Chess(session.startingFen);

      // Apply all player moves so far
      for (const move of session.playerMoves) {
        chess.move(move);
      }

      const moves = chess.moves({ verbose: true });
      return moves.map(m => m.san);
    } catch (error) {
      console.error('[RetrySession] Error getting legal moves:', error);
      return [];
    }
  },

  /**
   * Get current FEN after player's moves
   */
  getCurrentFen: (session: RetrySessionState): string => {
    try {
      const chess = new Chess(session.startingFen);

      for (const move of session.playerMoves) {
        chess.move(move);
      }

      return chess.fen();
    } catch (error) {
      console.error('[RetrySession] Error getting current FEN:', error);
      return session.startingFen;
    }
  },

  /**
   * Get progress (moves made / suggested continuation length)
   */
  getProgress: (session: RetrySessionState): { current: number; total: number } => {
    return {
      current: session.playerMoves.length,
      total: session.suggestedContinuation.length
    };
  },

  /**
   * Check if retry is complete (all moves replayed or stalemate)
   */
  isComplete: (session: RetrySessionState): boolean => {
    try {
      const chess = new Chess(session.startingFen);

      for (const move of session.playerMoves) {
        chess.move(move);
      }

      // Game over if: checkmate, stalemate, or all suggested moves replayed
      return (
        chess.isCheckmate() ||
        chess.isStalemate() ||
        session.playerMoves.length >= session.suggestedContinuation.length
      );
    } catch {
      return false;
    }
  },

  /**
   * Record the outcome of the retry session
   */
  recordOutcome: (session: RetrySessionState, outcome: 'win' | 'loss' | 'draw' | 'incomplete'): void => {
    // Map the outcome to the allowed types
    const mappedOutcome = outcome === 'win' || outcome === 'draw' ? 'success' : 
                         outcome === 'loss' ? 'abandoned' : 'abandoned';
    session.outcome = mappedOutcome;
    console.warn(`[RetrySession] Session ${session.id} outcome: ${outcome} -> ${mappedOutcome}`);
  },

  /**
   * Undo last move
   */
  undoMove: (session: RetrySessionState): boolean => {
    if (session.playerMoves.length > 0) {
      session.playerMoves.pop();
      console.warn(`[RetrySession] Undid move. Now at: ${session.playerMoves.length}`);
      return true;
    }
    return false;
  }
};
