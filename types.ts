
// MVP Core Types

export type AccountProvider = 'lichess' | 'chesscom';
export type TimeControl = 'bullet' | 'blitz' | 'rapid' | 'classical' | 'daily' | 'unknown';

export interface LinkedAccount {
  provider: AccountProvider;
  username: string;
  lastSyncAt?: number;
  status: 'active' | 'error' | 'pending';
}

export interface ChessGame {
  id: string;
  white: string;
  black: string;
  pgn: string;
  date: string;
  result: string;
  source: AccountProvider;
  timeControl: TimeControl;
  rated: boolean;
}

export interface CriticalMoment {
  id: string;
  gameId: string;
  moveNumber: number;
  fen: string;
  reason: 'eval_swing' | 'missed_tactic' | 'positional_mistake' | 'time_trouble';
  description: string;
  consequence: string;
}

export interface ReviewedSession {
  id: string;
  gameId: string;
  criticalMomentId?: string;
  mode: 'replay' | 'retry';
  timestamp: number;
  durationMs: number;
  playerMoves?: string[];
  outcome?: 'success' | 'abandoned';
}

export interface ReplaySessionState {
  id: string;
  gameId: string;
  currentMoveIndex: number;
  moves: MoveWithCommentary[];
  criticalMomentId?: string;
}

export interface MoveWithCommentary {
  san: string;
  fen: string;
  commentary?: string;
}

export interface RetrySessionState {
  id: string;
  gameId: string;
  criticalMomentId: string;
  startingFen: string;
  playerMoves: string[];
  outcome: 'pending' | 'success' | 'abandoned';
  suggestedContinuation: string[];
}

export interface MoveResult {
  valid: boolean;
  feedback: string;
  isCorrect: boolean;
}

export interface Hint {
  text: string;
  nextMove: string;
}

