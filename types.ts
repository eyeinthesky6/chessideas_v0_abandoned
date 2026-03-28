
// Import schema-backed types for core domain entities  
export type { TimeControl, ChessGame } from './schemas/gameSchemas';
export type { CriticalMoment } from './schemas/sessionSchemas';
export type { ReplaySessionState, RetrySessionState, ReviewedSession, MoveWithCommentary, MoveResult, Hint } from './schemas/sessionSchemas';

// Re-export AccountProvider locally to avoid circular imports
export type AccountProvider = 'lichess' | 'chesscom';

// UI-only types (not backed by schemas)
export interface LinkedAccount {
  provider: AccountProvider;
  username: string;
  lastSyncAt?: number;
  status: 'active' | 'error' | 'pending';
}

// View state enums (UI-only)
export enum View {
  ONBOARDING = 'ONBOARDING',
  GAME_LIST = 'GAME_LIST', 
  GAME_DETAIL = 'GAME_DETAIL',
  REPLAY_MODE = 'REPLAY_MODE',
  RETRY_MODE = 'RETRY_MODE',
  PROFILE = 'PROFILE'
}

// Toast notifications (UI-only)
export interface ToastMessage {
  id: number;
  text: string;
  type: 'error' | 'success' | 'info';
}

