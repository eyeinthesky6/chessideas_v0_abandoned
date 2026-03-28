import { ChessGame } from '../types';
import { persistence } from './persistence';

/**
 * GameLibrary Service
 * Manages the user's imported games: fetch, store, retrieve, query
 * MVPScope: Lichess games only, local storage only
 */

export const gameLibrary = {
  /**
   * Fetch all stored games for the user
   */
  getAllGames: (): ChessGame[] => {
    return persistence.loadGames();
  },

  /**
   * Get a specific game by ID
   */
  getGameById: (gameId: string): ChessGame | null => {
    const games = persistence.loadGames();
    return games.find(g => g.id === gameId) || null;
  },

  /**
   * Save a new batch of imported games (merge with existing)
   */
  saveGames: (newGames: ChessGame[]): void => {
    const existing = persistence.loadGames();
    
    // Merge: keep existing, add new games that don't have duplicate IDs
    const existingIds = new Set(existing.map(g => g.id));
    const toAdd = newGames.filter(g => !existingIds.has(g.id));
    
    const merged = [...existing, ...toAdd];
    persistence.saveGames(merged);
    
    console.warn(`[GameLibrary] Saved ${toAdd.length} new games. Total: ${merged.length}`);
  },

  /**
   * Clear all games (used during onboarding reset/re-import)
   */
  clearGames: (): void => {
    persistence.saveGames([]);
    console.warn('[GameLibrary] Cleared all games');
  },

  /**
   * Sort games by date (newest first)
   */
  getGamesSortedByDate: (): ChessGame[] => {
    const games = persistence.loadGames();
    return [...games].sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return dateB - dateA;
    });
  },

  /**
   * Filter games by time control
   */
  getGamesByTimeControl: (timeControl: string): ChessGame[] => {
    const games = persistence.loadGames();
    return games.filter(g => g.timeControl === timeControl);
  },

  /**
   * Get game count
   */
  getGameCount: (): number => {
    return persistence.loadGames().length;
  }
};
