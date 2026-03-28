import { LinkedAccount, ChessGame, ReviewedSession } from '../types';

const STORAGE_KEYS = {
  USER: 'chessideas_user',
  GAMES: 'chessideas_games',
  SESSIONS: 'chessideas_sessions'
};

const safeParse = <T>(key: string, fallback: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    console.warn(`[Persistence] Failed to parse ${key}`, e);
    try { localStorage.removeItem(key); } catch (err) {}
    return fallback;
  }
};

export const persistence = {
  saveUser: (user: LinkedAccount) => {
    try { localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user)); } catch (e) { console.warn('[Persistence] Failed to save user', e); }
  },
  loadUser: (): LinkedAccount | null => {
    return safeParse<LinkedAccount | null>(STORAGE_KEYS.USER, null);
  },

  saveGames: (games: ChessGame[]) => {
    try { localStorage.setItem(STORAGE_KEYS.GAMES, JSON.stringify(games)); } catch (e) { console.warn('[Persistence] Failed to save games', e); }
  },
  loadGames: (): ChessGame[] => {
    return safeParse<ChessGame[]>(STORAGE_KEYS.GAMES, []);
  },

  saveSessions: (sessions: ReviewedSession[]) => {
    try { localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions)); } catch (e) { console.warn('[Persistence] Failed to save sessions', e); }
  },
  loadSessions: (): ReviewedSession[] => {
    return safeParse<ReviewedSession[]>(STORAGE_KEYS.SESSIONS, []);
  },

  clearAll: () => {
    try { localStorage.clear(); } catch (e) { console.warn('[Persistence] Failed to clear', e); }
  }
};