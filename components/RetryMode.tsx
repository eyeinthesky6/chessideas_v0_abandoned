import React, { useEffect, useState } from 'react';
import { ChessGame, CriticalMoment } from '../types';
import { useRetrySession } from '../hooks/useRetrySession';
import { Board } from './Board';

interface RetryModeProps {
  game: ChessGame;
  moment: CriticalMoment;
  onBack: () => void;
}

/**
 * RetryMode Component (Practice/Puzzle Mode)
 * User replays from a critical moment and makes their own moves.
 * Uses useRetrySession hook as single source of truth for retry state.
 */
export const RetryMode: React.FC<RetryModeProps> = ({ game, moment, onBack }) => {
  const {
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
  } = useRetrySession();

  // Local UI state only for board interaction (all session state from hook)
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<string>('Make your move...');
  const message = isComplete && session?.outcome === 'pending'
    ? 'Practice complete.'
    : feedback;
  const hint = getHint();

  // Initialize session on mount, cleanup on unmount
  useEffect(() => {
    startSession(game, moment);
    setSelectedSquare(null);
    setShowHint(false);
    setFeedback('Make your move...');
    return () => {
      endSession();
    };
  }, [game, moment, startSession, endSession]);

  const handleSquareClick = (square: string) => {
    if (!session || isComplete) return;

    if (selectedSquare) {
      if (selectedSquare === square) {
        setSelectedSquare(null);
        setFeedback('Selection cleared. Choose a piece to move.');
        return;
      }

      const moveInput = selectedSquare + square;
      const result = makeMove(moveInput);
      setFeedback(result.feedback);
      setSelectedSquare(null);
    } else {
      const hasLegalContinuation = legalMoves.some((move) => move.startsWith(square));
      if (!hasLegalContinuation) {
        setFeedback(`No movable piece on ${square}. Choose a highlighted side-to-move piece.`);
        return;
      }

      setSelectedSquare(square);
      setFeedback(`Selected ${square}. Choose a destination square.`);
    }
  };

  const handleHint = () => {
    setShowHint(true);
  };

  const handleUndo = () => {
    undoMove();
    setSelectedSquare(null);
    setFeedback('Last move undone.');
  };

  const progressPercent = moveProgress.total > 0
    ? (moveProgress.current / moveProgress.total) * 100
    : 0;

  if (!session) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-950 to-slate-900">
        <div className="text-cyan-400 text-xl">Loading practice session...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={onBack}
            className="mb-4 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded text-white transition"
          >
            ← Back
          </button>
          <h1 className="text-3xl font-bold text-cyan-400 mb-2">
            Practice: {game.white} vs {game.black}
          </h1>
          <p className="text-gray-300">Replay from the critical moment at move {moment.moveNumber}</p>
        </div>

        {/* Main layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Interactive Board */}
          <div className="lg:col-span-2">
            <div className="bg-slate-800 rounded-lg p-6 shadow-lg">
              <Board
                fen={currentFen}
                readOnly={false}
                onSquareClick={handleSquareClick}
                selectedSquare={selectedSquare}
                legalMoves={legalMoves}
              />
              <p className="text-center text-gray-400 mt-4">Click pieces to select, then click target square</p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Message */}
            <div className={`rounded-lg p-4 ${isComplete ? 'bg-emerald-900/30 border border-emerald-600' : 'bg-slate-800'}`}>
              <p className={`${isComplete ? 'text-emerald-400' : 'text-cyan-400'} font-semibold`}>
                {message}
              </p>
              {!isComplete && selectedSquare && (
                <p className="text-gray-400 text-sm mt-1">Selected {selectedSquare}. Click target square.</p>
              )}
            </div>

            {/* Critical Moment Info */}
            <div className="bg-amber-900/30 border border-amber-600 rounded-lg p-4">
              <h3 className="text-amber-400 font-semibold mb-2">Critical Moment</h3>
              <p className="text-amber-300 font-semibold">{moment.reason}</p>
              <p className="text-gray-300 text-sm mt-2">{moment.consequence}</p>
            </div>

            {/* Progress */}
            <div className="bg-slate-800 rounded-lg p-4">
              <h3 className="text-cyan-400 font-semibold mb-2">Progress</h3>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-white font-bold">{moveProgress.current}</span>
                <span className="text-gray-400">/</span>
                <span className="text-white">{moveProgress.total}</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-cyan-500 h-2 rounded-full transition-all"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Hint */}
            <div className="bg-slate-800 rounded-lg p-4">
              <h3 className="text-cyan-400 font-semibold mb-2">Hint</h3>
              <button
                onClick={handleHint}
                type="button"
                className="w-full px-3 py-2 bg-amber-600 hover:bg-amber-500 rounded text-white text-sm transition"
              >
                💡 Show Hint
              </button>
              {showHint && <p className="text-gray-400 text-xs mt-2">{hint.text}</p>}
            </div>

            {/* Controls */}
            <div className="bg-slate-800 rounded-lg p-4 space-y-2">
              <button
                onClick={handleUndo}
                disabled={moveProgress.current === 0 || isComplete}
                className="w-full px-4 py-2 bg-slate-600 hover:bg-slate-500 disabled:bg-slate-700 disabled:text-gray-500 rounded text-white transition"
              >
                ↶ Undo
              </button>
              {isComplete && (
                <button
                  onClick={onBack}
                  className="w-full px-4 py-2 bg-cyan-600 hover:bg-cyan-500 rounded text-white transition"
                >
                  Continue
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Suggested Continuation */}
        <div className="mt-8 bg-slate-800 rounded-lg p-6">
          <h3 className="text-cyan-400 font-semibold mb-3">The Game Continued:</h3>
          <p className="text-gray-300 font-mono text-sm">
            {session.suggestedContinuation.length > 0
              ? session.suggestedContinuation.slice(0, 10).join(' ')
              : 'No continuation available from this moment.'}
          </p>
        </div>
      </div>
    </div>
  );
};

