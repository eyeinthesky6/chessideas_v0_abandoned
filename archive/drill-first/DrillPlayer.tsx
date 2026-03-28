import React, { useState, useEffect, useRef } from 'react';
import { Chess } from 'chess.js';
import { Drill, CoachResponse, DrillOutcome, DrillSchedule, ChessGame } from '../types';
import Board from './Board';
import { generateCoachResponse } from '../services/geminiService';
import { learningLoop } from '../services/learningLoop';
import { PieceDropHandlerArgs } from 'react-chessboard';

interface DrillPlayerProps {
  drill: Drill;
  game?: ChessGame;
  schedule: DrillSchedule | null;
  userSkills: any;
  onComplete: (outcome: DrillOutcome, resultData: any) => void;
  onNext: () => void;
  userId: string;
}

export const DrillPlayer: React.FC<DrillPlayerProps> = ({ drill, game, onComplete, onNext }) => {
  // Use Lazy Initialization for state to ensure we start with Drill's FEN immediately
  const [chessInstance, setChessInstance] = useState<Chess | null>(() => {
    try {
        return new Chess(drill.fen);
    } catch (e) {
        console.error("Failed to init chess instance", e);
        return null; // Return null to indicate failure (handled in useEffect/Render)
    }
  });

  const [fen, setFen] = useState<string>(() => {
      try { return new Chess(drill.fen).fen(); } catch { return 'start'; }
  });

  const [visualState, setVisualState] = useState<'neutral' | 'correct' | 'incorrect'>('neutral');
  const [startTime, setStartTime] = useState(Date.now());
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCoaching, setIsCoaching] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [outcome, setOutcome] = useState<DrillOutcome | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [coachMsg, setCoachMsg] = useState<CoachResponse | null>(null);
  const [coachError, setCoachError] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [fatalError, setFatalError] = useState<string | null>(null);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Initialize board from drill FEN when drill prop changes
  useEffect(() => {
    try {
        if (!drill || !drill.fen) throw new Error("Drill data missing");

        const newGame = new Chess(drill.fen);
        setChessInstance(newGame);
        setFen(newGame.fen());
        setStartTime(Date.now());
        setFatalError(null);
        setVisualState('neutral');
        setOutcome(null);
        setFeedback(null);
        setCoachMsg(null);
        setCoachError(null);
        setRetryCount(0);
        setIsProcessing(false);
        setIsCoaching(false);
        setHintUsed(false);
    } catch (e) {
        console.error("Board Init Error", e);
        setFatalError(`Error loading position: ${drill.fen}`);
    }
  }, [drill.id]);

  const triggerCoach = async (finalFen: string, moveSan: string, isCorrect: boolean) => {
      setIsCoaching(true);
      try {
          const response = await generateCoachResponse(drill, moveSan, isCorrect, finalFen);
          setCoachMsg(response);
      } catch (e) {
          setCoachError("AI Coach unavailable (Check API Key)");
      } finally {
          setIsCoaching(false);
      }
  };

  const onPieceDrop = ({ sourceSquare, targetSquare }: PieceDropHandlerArgs) => {
    if (outcome || isProcessing || !chessInstance || !targetSquare) return false;

    // Speculate logic: create temp instance to check validity
    const tempGame = new Chess(chessInstance.fen());
    let move;

    try {
      move = tempGame.move({ from: sourceSquare, to: targetSquare, promotion: 'q' });
    } catch (e) {
        return false;
    }

    if (!move) return false;

    const userMadeMovesCount = chessInstance.history().length;

    const expectedSan = drill.solutionSan[userMadeMovesCount];

    if (!expectedSan) {
        setFeedback("End of drill.");
        return false;
    }

    // Clean SAN (remove checks/mates for comparison)
    const moveClean = move.san.replace(/[+#]/g, '');
    const expectedClean = expectedSan.replace(/[+#]/g, '');
    const isCorrect = moveClean === expectedClean;

    if (isCorrect) {
       // Apply move to real state
       const nextGame = new Chess(chessInstance.fen());
       nextGame.move({ from: sourceSquare, to: targetSquare, promotion: 'q' });
       setChessInstance(nextGame);
       setFen(nextGame.fen());

       // Check if this was last move in solution sequence
       if (userMadeMovesCount + 1 >= drill.solutionSan.length) {
           handleSuccess(nextGame.fen(), move.san);
       } else {
           setFeedback("Correct! Keep going...");
       }
       return true;
    } else {
       handleFailure(move.san);
       return false; // Snap back
    }
  };

  const handleSuccess = (finalFen: string, lastMoveSan: string) => {
    const durationMs = Date.now() - startTime;
    const finalOutcome = learningLoop.evaluateAttempt(true, durationMs, hintUsed ? 1 : retryCount);
    setOutcome(finalOutcome);
    setVisualState('correct');
    setFeedback(learningLoop.getOutcomeFeedback(finalOutcome));

    onComplete(finalOutcome, { drillId: drill.id, durationMs, attempts: retryCount + 1 });
    triggerCoach(finalFen, lastMoveSan, true);
  };

  const handleFailure = (wrongMoveSan: string) => {
    setVisualState('incorrect');
    setFeedback(`${wrongMoveSan} is incorrect.`);
    setRetryCount(prev => prev + 1);

    timeoutRef.current = setTimeout(() => {
        setVisualState('neutral');
        setFeedback(null);
    }, 1000);
  };

  const handleGiveUp = () => {
      const solution = drill.solutionSan.join(' ');
      setFeedback(`Solution: ${solution}`);
      setOutcome(DrillOutcome.FAILURE);
      onComplete(DrillOutcome.FAILURE, { drillId: drill.id });
      triggerCoach(fen, "Resigned", false);
  };

  const handleExit = () => {
    setSessionQueue([]);
    setView(View.DASHBOARD);
  };

  const handleExit = () => {
      // Reset state and navigate to dashboard
      setOutcome(null);
      setFeedback(null);
      onNext();
  };

  const turnColor = chessInstance?.turn() === 'w' ? 'White' : 'Black';

  return (
    <div className="flex flex-col min-h-screen bg-slate-950">
      {/* Header */}
      <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={handleExit}
            className="p-2 -m-0 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors flex items-center gap-1"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-12 1m-1" />
            </svg>
            <span className="text-sm font-semibold text-slate-300">Exit</span>
          </button>
          <div className="flex flex-col">
            <span className="text-xs text-cyan-400 font-bold uppercase tracking-wider">{drill.theme}</span>
            <div className="h-px w-px bg-slate-700"></div>
            <span className="text-[10px] text-slate-400 truncate max-w-[200px]">
              {game ? `${game.white} vs ${game.black}` : 'Drill'}
            </span>
          </div>
        </div>
        <div className="text-xs font-mono text-slate-500">{drill.goal}</div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center justify-center p-4 overflow-hidden">
          <div className="w-full max-w-[600px] flex flex-col gap-6">
            {/* Chess Board */}
            <div className="w-full aspect-square relative">
              <Board
                fen={fen}
                onPieceDrop={onPieceDrop}
                visualState={visualState}
                orientation={chessInstance?.turn() === 'b' ? 'black' : 'white'}
                isInteractive={!outcome && !isProcessing}
              />

              {/* Incorrect State Overlay */}
              {visualState === 'incorrect' && (
                <div className="absolute inset-0 bg-red-900/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-lg z-20 animate-fade-in">
                  <div className="bg-red-900/90 text-white px-4 py-2 rounded-full font-bold text-lg mb-2">✕</div>
                  <div className="text-white px-4 py-3">
                    <div className="text-2xl font-bold mb-1">Incorrect</div>
                    <div className="text-sm opacity-90">Try again...</div>
                  </div>
                </div>
              )}

              {/* Coach Loading Overlay */}
              {isCoaching && (
                <div className="absolute inset-0 bg-slate-900/95 backdrop-blur-sm flex flex-col items-center justify-center rounded-xl z-20">
                  <div className="w-10 h-10 mb-3 rounded-full border-4 border-slate-700 border-t-cyan-500 animate-spin"></div>
                  <div className="text-cyan-400 font-bold text-sm">AI Coach Analyzing...</div>
                </div>
              )}
            </div>

            {/* Turn Indicator */}
            <div className="flex justify-center py-3">
              <div className="text-xs uppercase tracking-widest text-slate-500 font-semibold">
                {turnColor} to Move
              </div>
            </div>

            {/* Feedback Message */}
            <div className="w-full px-4 py-2">
              <div className="px-4 py-2 rounded-lg text-center text-sm font-medium transition-all max-w-md mx-auto bg-slate-800 text-white">
                {feedback || '...'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-sm border-t border-slate-800 px-4 py-2 z-50">
        <div className="flex items-center justify-between max-w-lg mx-auto gap-3">
          <div className="flex gap-2">
            <button
              onClick={() => { setHintUsed(true); setFeedback(`Hint: Try moving ${drill.solutionSan[0]?.substring(0, 2) || 'a piece'}...`); }}
              disabled={!!outcome}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-400 font-medium transition-colors px-4 py-2 rounded-lg border border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              💡 Get Hint
            </button>
            <button
              onClick={handleGiveUp}
              disabled={!!outcome}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-400 font-medium transition-colors px-4 py-2 rounded-lg border border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              🏳 Give Up
            </button>
          </div>
          {coachMsg && (
            <button
              onClick={onNext}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-medium rounded-lg transition-all hover:scale-[1.02]"
            >
              Next Drill →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

  const turnColor = chessInstance?.turn() === 'w' ? 'White' : 'Black';

  return (
    <div className="flex flex-col min-h-screen bg-slate-950">
      {/* Header */}
      <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={handleExit} className="p-2 -m-0 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors flex items-center gap-1">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-12 1m-1" />
            </svg>
            <span className="text-sm font-semibold text-slate-300">Exit</span>
          </button>
          <div className="flex flex-col">
            <span className="text-xs text-cyan-400 font-bold uppercase tracking-wider">{drill.theme}</span>
            <div className="h-px w-px bg-slate-700"></div>
            <span className="text-[10px] text-slate-400 truncate max-w-[200px]">
              {game ? `${game.white} vs ${game.black}` : 'Drill'}
            </span>
          </div>
        </div>
        <div className="text-xs font-mono text-slate-500">{drill.goal}</div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center justify-center p-4 overflow-hidden">
          <div className="w-full max-w-[600px] flex flex-col gap-6">
            {/* Chess Board */}
            <div className="w-full aspect-square relative">
              <Board
                fen={fen}
                onPieceDrop={onPieceDrop}
                visualState={visualState}
                orientation={chessInstance?.turn() === 'b' ? 'black' : 'white'}
                isInteractive={!outcome && !isProcessing}
              />

              {/* Incorrect State Overlay */}
              {visualState === 'incorrect' && (
                <div className="absolute inset-0 bg-red-900/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-lg z-20 animate-fade-in">
                  <div className="bg-red-900/90 text-white px-4 py-2 rounded-full font-bold text-lg mb-2">✕</div>
                  <div className="text-white px-4 py-3">
                    <div className="text-2xl font-bold mb-1">Incorrect</div>
                    <div className="text-sm opacity-90">Try again...</div>
                  </div>
                </div>
              </div>
              )}

              {/* Coach Loading Overlay */}
              {isCoaching && (
                <div className="absolute inset-0 bg-slate-900/95 backdrop-blur-sm flex flex-col items-center justify-center rounded-xl z-20">
                  <div className="w-10 h-10 mb-3 rounded-full border-4 border-slate-700 border-t-cyan-500 animate-spin"></div>
                  <div className="text-cyan-400 font-bold text-sm">AI Coach Analyzing...</div>
                </div>
              )}
            </div>

            {/* Turn Indicator */}
            <div className="flex justify-center py-3">
              <div className="text-xs uppercase tracking-widest text-slate-500 font-semibold">
                {turnColor} to Move
              </div>
            </div>

            {/* Feedback Message */}
            <div className="w-full px-4 py-2">
              <div className={`px-4 py-2 rounded-lg text-center text-sm font-medium transition-all max-w-md mx-auto ${feedback ? 'bg-slate-800 text-white' : 'bg-transparent'}`}>
                {feedback || '...'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-sm border-t border-slate-800 px-4 py-2 z-50">
        <div className="flex items-center justify-between max-w-lg mx-auto gap-3">
          <div className="flex gap-2">
            <button
              onClick={() => { setHintUsed(true); setFeedback(`Hint: Try moving ${drill.solutionSan[0]?.substring(0, 2) || 'a piece'}...`); }}
              disabled={!!outcome}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-400 font-medium transition-colors px-4 py-2 rounded-lg border border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              💡 Get Hint
            </button>
            <button
              onClick={handleGiveUp}
              disabled={!!outcome}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-400 font-medium transition-colors px-4 py-2 rounded-lg border border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              🏳 Give Up
            </button>
          </div>
          {coachMsg && (
            <button
              onClick={onNext}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-medium rounded-lg transition-all hover:scale-[1.02]"
            >
              Next Drill →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
