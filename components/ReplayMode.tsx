import React, { useState, useEffect } from 'react';
import { ChessGame, CriticalMoment } from '../types';
import { replaySession } from '../services/replaySession';
import { gameAnalysis } from '../services/gameAnalysis';
import { Board } from './Board';

interface ReplayModeProps {
  game: ChessGame;
  onBack: () => void;
}

/**
 * ReplayMode Component
 * User steps through a game move-by-move with annotations
 * Shows critical moments and move analysis
 */
export const ReplayMode: React.FC<ReplayModeProps> = ({ game, onBack }) => {
  const [session, setSession] = useState<any>(null);
  const [moments, setMoments] = useState<CriticalMoment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize session
    const s = replaySession.createSession(game);
    if (s) {
      setSession(s);
    }

    // Identify critical moments
    const m = gameAnalysis.identifyCriticalMoments(game);
    setMoments(m);

    setLoading(false);
  }, [game]);

  if (loading || !session) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-950 to-slate-900">
        <div className="text-cyan-400 text-xl">Loading replay...</div>
      </div>
    );
  }

  const currentFen = replaySession.getCurrentFen(session);
  const currentMove = replaySession.getCurrentMove(session);
  const progress = replaySession.getProgress(session);
  const isAtEnd = replaySession.isAtEnd(session);
  const isAtStart = replaySession.isAtStart(session);

  const currentMomentId = session.criticalMomentId;
  const highlightedMoments = moments.filter(m => m.moveNumber === progress.current);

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
            {game.white} vs {game.black}
          </h1>
          <p className="text-gray-300">Replay Mode - Step through the game</p>
        </div>

        {/* Main layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Board */}
          <div className="lg:col-span-2">
            <div className="bg-slate-800 rounded-lg p-6 shadow-lg">
              <Board fen={currentFen} readOnly={true} />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Current move */}
            <div className="bg-slate-800 rounded-lg p-4">
              <h3 className="text-cyan-400 font-semibold mb-2">Current Move</h3>
              {currentMove ? (
                <>
                  <p className="text-2xl font-bold text-white">{currentMove.san}</p>
                  <p className="text-gray-300 text-sm mt-2">{currentMove.commentary}</p>
                </>
              ) : (
                <p className="text-gray-400">Start of game</p>
              )}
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

            {/* Critical moments */}
            {highlightedMoments.length > 0 && (
              <div className="bg-amber-900/30 border border-amber-600 rounded-lg p-4">
                <h3 className="text-amber-400 font-semibold mb-2">Critical Moment</h3>
                {highlightedMoments.map(m => (
                  <div key={m.id} className="text-sm">
                    <p className="text-amber-300 font-semibold">{m.reason}</p>
                    <p className="text-gray-300">{m.consequence}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Controls */}
            <div className="bg-slate-800 rounded-lg p-4 space-y-3">
              <div className="flex gap-2">
                <button
                  onClick={() => replaySession.stepBackward(session)}
                  disabled={isAtStart}
                  className="flex-1 px-4 py-2 bg-slate-600 hover:bg-slate-500 disabled:bg-slate-700 disabled:text-gray-500 rounded text-white transition"
                >
                  ← Prev
                </button>
                <button
                  onClick={() => replaySession.stepForward(session)}
                  disabled={isAtEnd}
                  className="flex-1 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:text-gray-500 rounded text-white transition"
                >
                  Next →
                </button>
              </div>
              <p className="text-xs text-gray-400 text-center">
                {isAtEnd ? 'End of game' : isAtStart ? 'Start of game' : `Move ${progress.current}/${progress.total}`}
              </p>
            </div>
          </div>
        </div>

        {/* Game info */}
        <div className="mt-8 bg-slate-800 rounded-lg p-6">
          <h3 className="text-cyan-400 font-semibold mb-3">Game Info</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-gray-400">Date</p>
              <p className="text-white">{game.date.split('T')[0]}</p>
            </div>
            <div>
              <p className="text-gray-400">Result</p>
              <p className="text-white font-semibold">{game.result}</p>
            </div>
            <div>
              <p className="text-gray-400">Time Control</p>
              <p className="text-white">{game.timeControl}</p>
            </div>
            <div>
              <p className="text-gray-400">Total Moves</p>
              <p className="text-white">{progress.total}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
