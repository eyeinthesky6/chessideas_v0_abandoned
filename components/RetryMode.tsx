import React, { useState, useEffect } from 'react';
import { ChessGame, CriticalMoment } from '../types';
import { retrySession } from '../services/retrySession';
import { gameAnalysis } from '../services/gameAnalysis';
import { Board } from './Board';

interface RetryModeProps {
  game: ChessGame;
  moment: CriticalMoment;
  onBack: () => void;
}

/**
 * RetryMode Component (Practice/Puzzle Mode)
 * User replays from a critical moment and makes their own moves
 * Board is interactive, shows legalmoves, validates moves against gameAnalysis
 */
export const RetryMode: React.FC<RetryModeProps> = ({ game, moment, onBack }) => {
  const [session, setSession] = useState<any>(null);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [legalMoves, setLegalMoves] = useState<string[]>([]);
  const [message, setMessage] = useState('Make your move...');
  const [loading, setLoading] = useState(true);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    // Initialize session
    const s = retrySession.createSession(game, moment);
    if (s) {
      setSession(s);
      updateLegalMoves(s);
    }
    setLoading(false);
  }, [game, moment]);

  const updateLegalMoves = (s: any) => {
    const moves = retrySession.getLegalMoves(s);
    setLegalMoves(moves);
  };

  const handleSquareClick = (square: string) => {
    if (!session) return;

    // Try to move from selected square to clicked square
    if (selectedSquare) {
      const moveInput = selectedSquare + square;
      const result = retrySession.makeMove(session, moveInput);

      if (result.valid) {
        setMessage(
          result.isCorrect
            ? '✓ Correct move! Matches the game.'
            : `Alternative move. Original was ${result.move}.`
        );
        updateLegalMoves(session);
        setSelectedSquare(null);

        // Check if complete
        if (retrySession.isComplete(session)) {
          setComplete(true);
          retrySession.recordOutcome(session, 'win');
          setMessage('🎉 Practice complete!');
        }
      } else {
        setMessage(result.message);
        setSelectedSquare(null);
      }
    } else {
      // Check if clicking a piece
      setSelectedSquare(square);
      setMessage(`Selected ${square}. Click target square.`);
    }
  };

  if (loading || !session) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-950 to-slate-900">
        <div className="text-cyan-400 text-xl">Loading practice session...</div>
      </div>
    );
  }

  const currentFen = retrySession.getCurrentFen(session);
  const progress = retrySession.getProgress(session);
  const hint = retrySession.getHint(session);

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
            <div className={`rounded-lg p-4 ${complete ? 'bg-emerald-900/30 border border-emerald-600' : 'bg-slate-800'}`}>
              <p className={`${complete ? 'text-emerald-400' : 'text-cyan-400'} font-semibold`}>
                {message}
              </p>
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
                <span className="text-white font-bold">{progress.current}</span>
                <span className="text-gray-400">/</span>
                <span className="text-white">{progress.total}</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-cyan-500 h-2 rounded-full transition-all"
                  style={{ width: `${(progress.current / progress.total) * 100}%` }}
                />
              </div>
            </div>

            {/* Hint */}
            <div className="bg-slate-800 rounded-lg p-4">
              <h3 className="text-cyan-400 font-semibold mb-2">Hint</h3>
              <button
                onClick={() => {
                  const h = retrySession.getHint(session);
                  setMessage(h.text);
                }}
                className="w-full px-3 py-2 bg-amber-600 hover:bg-amber-500 rounded text-white text-sm transition"
              >
                💡 Show Hint
              </button>
              <p className="text-gray-400 text-xs mt-2">{hint.text}</p>
            </div>

            {/* Controls */}
            <div className="bg-slate-800 rounded-lg p-4 space-y-2">
              <button
                onClick={() => {
                  if (retrySession.undoMove(session)) {
                    updateLegalMoves(session);
                    setMessage('Move undone.');
                  }
                }}
                disabled={progress.current === 0 || complete}
                className="w-full px-4 py-2 bg-slate-600 hover:bg-slate-500 disabled:bg-slate-700 disabled:text-gray-500 rounded text-white transition"
              >
                ↶ Undo
              </button>
              {complete && (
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
            {session.suggestedContinuation.slice(0, 10).join(' ')}...
          </p>
        </div>
      </div>
    </div>
  );
};
