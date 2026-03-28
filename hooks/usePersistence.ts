import { useCallback, useEffect, useState } from 'react';
import { ChessGame, ReviewedSession } from '../types';
import {
  ChessGameSchema,
  validateGameBatch,
  tryParseChessGame,
} from '../schemas/gameSchemas';
import {
  ReviewedSessionSchema,
  validateReviewedSessionBatch,
  tryParseReviewedSession,
} from '../schemas/sessionSchemas';

/**
 * usePersistence Hook
 *
 * Manages localStorage with Zod validation.
 * - Save/load games with validation
 * - Save/load reviewed sessions with validation
 * - Repair corrupted data gracefully
 * - Provide clear error logging
 *
 * Why a hook?
 * - Centralizes all localStorage logic
 * - Validates data on load (prevents app crashes from bad data)
 * - Provides reactive, testable interface
 * - Separates persistence concerns from components
 */

const STORAGE_KEYS = {
  GAMES: 'chessideas_games',
  SESSIONS: 'chessideas_sessions',
  USER: 'chessideas_user',
} as const;

interface UsePersistenceReturn {
  // Games
  loadGames: () => ChessGame[];
  saveGames: (games: ChessGame[]) => void;
  addGames: (games: ChessGame[]) => void;

  // Sessions
  loadSessions: () => ReviewedSession[];
  saveSessions: (sessions: ReviewedSession[]) => void;
  addSession: (session: ReviewedSession) => void;

  // Lifecycle
  clearAll: () => void;
  isHealthy: boolean;
  repairData: () => void;
}

export function usePersistence(): UsePersistenceReturn {
  const [isHealthy, setIsHealthy] = useState(true);

  /**
   * Load and validate games from localStorage
   */
  const loadGames = useCallback((): ChessGame[] => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.GAMES);
      if (!raw) return [];

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        console.warn('[usePersistence] Games data is not an array. Resetting.');
        return [];
      }

      // Validate each game with Zod
      const validated = validateGameBatch(parsed);
      if (validated.length < parsed.length) {
        console.warn(
          `[usePersistence] Filtered ${parsed.length - validated.length} invalid games`
        );
      }

      return validated;
    } catch (error) {
      console.error('[usePersistence] Error loading games:', error);
      setIsHealthy(false);
      return [];
    }
  }, []);

  /**
   * Save games to localStorage
   * Validates before writing to prevent data corruption
   */
  const saveGames = useCallback((games: ChessGame[]): void => {
    try {
      // Re-validate before saving
      const validated = validateGameBatch(games);
      localStorage.setItem(STORAGE_KEYS.GAMES, JSON.stringify(validated));
      console.log(`[usePersistence] Saved ${validated.length} games`);
    } catch (error) {
      console.error('[usePersistence] Error saving games:', error);
      setIsHealthy(false);
    }
  }, []);

  /**
   * Add games to existing collection (no duplicates by ID)
   */
  const addGames = useCallback(
    (newGames: ChessGame[]): void => {
      try {
        const existing = loadGames();
        const existingIds = new Set(existing.map(g => g.id));
        const toAdd = newGames.filter(g => !existingIds.has(g.id));

        if (toAdd.length === 0) {
          console.log('[usePersistence] No new games to add (all duplicates)');
          return;
        }

        const merged = [...existing, ...toAdd];
        saveGames(merged);
        console.log(`[usePersistence] Added ${toAdd.length} new games`);
      } catch (error) {
        console.error('[usePersistence] Error adding games:', error);
      }
    },
    [loadGames, saveGames]
  );

  /**
   * Load and validate reviewed sessions from localStorage
   */
  const loadSessions = useCallback((): ReviewedSession[] => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SESSIONS);
      if (!raw) return [];

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        console.warn('[usePersistence] Sessions data is not an array. Resetting.');
        return [];
      }

      // Validate each session with Zod
      const validated = validateReviewedSessionBatch(parsed);
      if (validated.length < parsed.length) {
        console.warn(
          `[usePersistence] Filtered ${parsed.length - validated.length} invalid sessions`
        );
      }

      return validated;
    } catch (error) {
      console.error('[usePersistence] Error loading sessions:', error);
      setIsHealthy(false);
      return [];
    }
  }, []);

  /**
   * Save sessions to localStorage
   */
  const saveSessions = useCallback((sessions: ReviewedSession[]): void => {
    try {
      // Re-validate before saving
      const validated = validateReviewedSessionBatch(sessions);
      localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(validated));
      console.log(`[usePersistence] Saved ${validated.length} sessions`);
    } catch (error) {
      console.error('[usePersistence] Error saving sessions:', error);
      setIsHealthy(false);
    }
  }, []);

  /**
   * Add a single session to history
   */
  const addSession = useCallback(
    (session: ReviewedSession): void => {
      try {
        const existing = loadSessions();
        const updated = [...existing, session];
        saveSessions(updated);
        console.log('[usePersistence] Session recorded');
      } catch (error) {
        console.error('[usePersistence] Error adding session:', error);
      }
    },
    [loadSessions, saveSessions]
  );

  /**
   * Clear all data
   */
  const clearAll = useCallback((): void => {
    try {
      localStorage.removeItem(STORAGE_KEYS.GAMES);
      localStorage.removeItem(STORAGE_KEYS.SESSIONS);
      localStorage.removeItem(STORAGE_KEYS.USER);
      console.log('[usePersistence] All data cleared');
      setIsHealthy(true);
    } catch (error) {
      console.error('[usePersistence] Error clearing data:', error);
    }
  }, []);

  /**
   * Attempt to repair corrupted data
   */
  const repairData = useCallback((): void => {
    try {
      console.log('[usePersistence] Attempting data repair...');

      // Reload and re-save (will filter invalid entries)
      const games = loadGames();
      const sessions = loadSessions();

      saveGames(games);
      saveSessions(sessions);

      setIsHealthy(true);
      console.log('[usePersistence] Data repair complete');
    } catch (error) {
      console.error('[usePersistence] Error during repair:', error);
      setIsHealthy(false);
    }
  }, [loadGames, loadSessions, saveGames, saveSessions]);

  return {
    loadGames,
    saveGames,
    addGames,
    loadSessions,
    saveSessions,
    addSession,
    clearAll,
    isHealthy,
    repairData,
  };
}
