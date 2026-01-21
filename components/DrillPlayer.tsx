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

  if (fatalError) return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 p-8">
          <div className="text-red-500 font-bold text-2xl mb-4">Drill Load Error</div>
          <p className="text-slate-400 bg-slate-900 p-4 rounded text-sm font-mono max-w-lg">{fatalError}</p>
          <button onClick={onNext} className="bg-slate-800 hover:bg-slate-700 text-white px-8 py-3 rounded-lg font-medium transition-colors">Skip Drill</button>
      </div>
  );

  const turnColor = chessInstance?.turn() === 'w' ? 'White' : 'Black';

  return (
    <div className="flex flex-col min-h-screen bg-slate-950">
      {/* Header */}
      <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex justify-between items-center shadow-sm shrink-0">
         <div className="flex flex-col gap-2">
             <div className="flex items-center gap-2">
                 <span className="text-xs text-cyan-400 font-bold uppercase tracking-wider">{drill.theme}</span>
                 <span className="h-px w-px bg-slate-700"></span>
                 <span className="text-[10px] text-slate-400 truncate max-w-[200px]">
                   {game ? `${game.white} vs ${game.black}` : 'Drill'}
                 </span>
             </div>
             <span className="text-xs font-mono text-slate-500">{drill.goal}</span>
         </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
         <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
            <div className="w-full max-w-[500px] flex flex-col gap-4">
               
               {/* Chess Board */}
               <div className="w-full aspect-square relative z-0">
                  <Board
                      fen={fen}
                      onPieceDrop={onPieceDrop}
                      visualState={visualState}
                      orientation={chessInstance?.turn() === 'b' ? 'black' : 'white'}
                      isInteractive={!outcome && !isProcessing}
                  />

                  {/* Coach Loading Overlay */}
                  {isCoaching && (
                       <div className="absolute inset-0 bg-slate-900/95 backdrop-blur-sm flex flex-col items-center justify-center rounded-xl z-20">
                            <div className="w-12 h-12 mb-4 rounded-full border-4 border-slate-700 border-t-cyan-500 animate-spin"></div>
                            <div className="text-cyan-400 font-bold text-sm">AI Coach Analyzing...</div>
                       </div>
                  )}

                  {/* Incorrect State Overlay */}
                  {visualState === 'incorrect' && (
                       <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/80 backdrop-blur-sm rounded-xl z-20 animate-fade-in">
                            <div className="bg-red-900/90 text-white px-6 py-2 rounded-full font-bold text-lg mb-2">✕</div>
                            <div className="text-white px-4 py-3">
                                 <div className="text-2xl font-bold mb-2">Incorrect</div>
                                 <div className="text-sm opacity-90">Try again...</div>
                            </div>
                       </div>
                  )}
               </div>

               {/* Turn Indicator */}
               <div className="w-full flex justify-center py-3">
                   <div className="text-xs uppercase tracking-widest text-slate-500 font-semibold">
                        {turnColor} to Move
                   </div>
               </div>
            </div>
         </div>
      </div>

      {/* Bottom Action Panel */}
      <div className="bg-slate-900 border-t border-slate-800 px-4 py-4 shrink-0">
          {coachMsg ? (
              <div className="max-w-lg mx-auto space-y-4 animate-slide-up">
                   <div className="flex items-start gap-4">
                       <div className="mt-1 w-10 h-10 shrink-0 rounded-full bg-slate-800 flex items-center justify-center text-xl border border-slate-700 shadow-inner">
                            🤖
                       </div>
                       <div className="flex-1 min-w-0 bg-slate-800 p-5 rounded-tr-xl rounded-br-xl rounded-bl-xl border border-slate-700/50">
                           <div className="text-sm text-slate-300 leading-relaxed mb-3">
                               <strong className={coachMsg.verdict === 'PRAISE' ? 'text-emerald-400' : 'text-amber-400'}>{coachMsg.verdict}</strong>: {coachMsg.explanation}
                           </div>
                           <div className="text-xs font-mono text-cyan-400/80 border-t border-slate-700 pt-3 mt-2">
                               Tip: {coachMsg.ruleOfThumb}
                           </div>
                       </div>
                   </div>
                   <button onClick={onNext} className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white py-4 rounded-xl font-bold shadow-lg transition-all active:scale-98">Next Drill →</button>
              </div>
          ) : outcome ? (
              <div className="max-w-lg mx-auto text-center space-y-4">
                  {coachError && <div className="text-red-400 text-sm mb-3 bg-red-900/10 px-4 py-2 rounded">{coachError}</div>}
                   {!isCoaching && <button onClick={onNext} className="w-full bg-slate-700 hover:bg-slate-600 text-white py-4 rounded-xl font-bold transition-colors">Continue</button>}
              </div>
          ) : (
              <div className="flex gap-3 max-w-lg mx-auto">
                  <button
                      onClick={handleGiveUp}
                      className="flex-1 bg-slate-800 hover:bg-slate-700 py-4 rounded-xl text-slate-400 font-medium transition-colors border border-slate-700"
                  >
                      Give Up
                  </button>
                  <button
                      onClick={() => { setHintUsed(true); setFeedback(`Hint: Try moving ${drill.solutionSan[0]?.substring(0, 2) || 'Nf3'}...`); }}
                      className="flex-1 bg-slate-800 hover:bg-slate-700 py-4 rounded-xl text-cyan-400 font-medium transition-colors border border-slate-700"
                  >
                      Get Hint
                  </button>
              </div>
          )}
      </div>

      {/* Back Button */}
      <button
          onClick={() => window.history.back()}
          className="absolute top-4 left-4 z-20 p-3 bg-slate-900/80 hover:bg-slate-800 backdrop-blur-sm rounded-full text-slate-400 transition-all hover:scale-110 border border-slate-800/50"
      >
          ←
      </button>
    </div>
  );
};
