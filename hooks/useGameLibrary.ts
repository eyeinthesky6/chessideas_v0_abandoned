import { useState, useCallback, useEffect } from 'react';
import { ChessGame, TimeControl } from '../types';
import { fetchRecentGames, getDemoGames } from '../services/lichessService';
import { validateGameBatch } from '../schemas/gameSchemas';
import { usePersistence } from './usePersistence';

/**
 * useGameLibrary Hook
 *
 * Manages game import, caching, filtering, and sorting.
 * - Fetch games from Lichess with full validation
 * - Denormalize + validate before storing
 * - Provide filtered/sorted game views
 * - Track loading/error state
 *
 * Why a hook?
 * - Centralizes game library logic
 * - Handles all validation before render
 * - Manages async import flow
 * - Separates concerns from components
 */

interface UseGameLibraryReturn {
  // Game data
  games: ChessGame[];
  
  // Filtering
  getGamesByTimeControl: (tc: TimeControl) => ChessGame[];
  getGamesSorted: () => ChessGame[];
  getGameById: (id: string) => ChessGame | null;
  
  // Import
  importGames: (username: string, provider: 'lichess' | 'chesscom') => Promise<void>;
  importDemoGames: () => Promise<void>;
  
  // State
  isLoading: boolean;
  error: string | null;
  gameCount: number;
}

export function useGameLibrary(): UseGameLibraryReturn {
  const persistence = usePersistence();
  
  const [games, setGames] = useState<ChessGame[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Load games from persistent storage on mount
   */
  useEffect(() => {
    try {
      const loaded = persistence.loadGames();
      setGames(loaded);
    } catch (err) {
      console.error('[useGameLibrary] Error loading games on mount:', err);
      setError('Failed to load games from storage');
    }
  }, [persistence]);

  /**
   * Get games sorted by date (newest first)
   */
  const getGamesSorted = useCallback((): ChessGame[] => {
    return [...games].sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return dateB - dateA;
    });
  }, [games]);

  /**
   * Filter games by time control
   */
  const getGamesByTimeControl = useCallback(
    (tc: TimeControl): ChessGame[] => {
      return games.filter((g: ChessGame) => g.timeControl === tc);
    },
    [games]
  );

  /**
   * Get single game by ID
   */
  const getGameById = useCallback(
    (id: string): ChessGame | null => {
      return games.find((g: ChessGame) => g.id === id) || null;
    },
    [games]
  );

  /**
   * Import games from Lichess
   */
  const importGames = useCallback(
    async (username: string, provider: 'lichess' | 'chesscom'): Promise<void> => {
      setIsLoading(true);
      setError(null);

      try {
        if (provider === 'chesscom') {
          throw new Error('Chess.com import is not available in MVP. Use Lichess.');
        }

        let rawGames: unknown[] = [];

        if (username === 'demo') {
          rawGames = getDemoGames();
        } else {
          rawGames = await fetchRecentGames(username, 60);
        }

        // Validate each game
        const validated = validateGameBatch(rawGames);

        if (validated.length === 0) {
          setError(`No valid games found for "${username}"`);
          setIsLoading(false);
          return;
        }

        // Add to existing collection (deduped)
        persistence.addGames(validated);

        // Update state
        const updated = persistence.loadGames();
        setGames(updated);

        console.warn(`[useGameLibrary] Imported ${validated.length} games from Lichess`);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to import games';
        console.error('[useGameLibrary] Import error:', err);
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [persistence]
  );

  /**
   * Import demo games (for onboarding)
   */
  const importDemoGames = useCallback(async (): Promise<void> => {
    return importGames('demo', 'lichess');
  }, [importGames]);

  return {
    games: getGamesSorted(),
    getGamesByTimeControl,
    getGamesSorted,
    getGameById,
    importGames,
    importDemoGames,
    isLoading,
    error,
    gameCount: games.length,
  };
}
