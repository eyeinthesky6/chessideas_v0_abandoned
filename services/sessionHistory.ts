import { ReviewedSession } from '../types';
import { persistence } from './persistence';

/**
 * SessionHistory Service
 * Tracks user's completed replay/retry sessions for:
 * - Continuation (resuming a session later)
 * - Analytics (progress, time spent, topics covered)
 * - Spaced repetition (future Phase 2)
 */

export const sessionHistory = {
  /**
   * Record a new reviewed session
   */
  recordSession: (session: ReviewedSession): void => {
    try {
      const sessions = persistence.loadSessions();

      // Add timestamp if not present
      if (!session.timestamp) {
        session.timestamp = new Date().toISOString();
      }

      sessions.push(session);
      persistence.saveSessions(sessions);

      console.log(`[SessionHistory] Recorded session ${session.id} for game ${session.gameId}`);
    } catch (error) {
      console.error('[SessionHistory] Error recording session:', error);
    }
  },

  /**
   * Get all sessions for a specific game
   */
  getSessionsForGame: (gameId: string): ReviewedSession[] => {
    const sessions = persistence.loadSessions();
    return sessions.filter(s => s.gameId === gameId);
  },

  /**
   * Get all sessions (for analytics/dashboard)
   */
  getAllSessions: (): ReviewedSession[] => {
    return persistence.loadSessions();
  },

  /**
   * Get session by ID
   */
  getSessionById: (sessionId: string): ReviewedSession | null => {
    const sessions = persistence.loadSessions();
    return sessions.find(s => s.id === sessionId) || null;
  },

  /**
   * Get sessions by mode (replay or retry)
   */
  getSessionsByMode: (mode: 'replay' | 'retry'): ReviewedSession[] => {
    const sessions = persistence.loadSessions();
    return sessions.filter(s => s.mode === mode);
  },

  /**
   * Delete a session
   */
  deleteSession: (sessionId: string): void => {
    const sessions = persistence.loadSessions();
    const filtered = sessions.filter(s => s.id !== sessionId);
    persistence.saveSessions(filtered);
    console.log(`[SessionHistory] Deleted session ${sessionId}`);
  },

  /**
   * Get summary stats (for future dashboard)
   */
  getSummaryStats: (): {
    totalSessions: number;
    totalTimeMs: number;
    sessionsByMode: Record<string, number>;
    recentSessions: ReviewedSession[];
  } => {
    const sessions = persistence.loadSessions();

    const total = sessions.reduce((sum, s) => sum + (s.durationMs || 0), 0);
    const byMode = sessions.reduce(
      (acc, s) => {
        acc[s.mode] = (acc[s.mode] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    // Sort by timestamp descending
    const recent = [...sessions]
      .sort((a, b) => {
        const timeA = new Date(a.timestamp).getTime();
        const timeB = new Date(b.timestamp).getTime();
        return timeB - timeA;
      })
      .slice(0, 10);

    return {
      totalSessions: sessions.length,
      totalTimeMs: total,
      sessionsByMode: byMode,
      recentSessions: recent
    };
  },

  /**
   * Clear all history (destructive - used for profile reset)
   */
  clearHistory: (): void => {
    persistence.saveSessions([]);
    console.log('[SessionHistory] Cleared all session history');
  }
};
