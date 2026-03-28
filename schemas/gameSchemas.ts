import { z } from 'zod';

/**
 * Game Schemas - Zod runtime validation for chess game contracts
 * Used for:
 * - Validating imported Lichess game data before storage
 * - Validating persisted game data before loading into app
 * - Type inference for TypeScript (infer<typeof schema>)
 */

// ============================================
// ENUMS & BASIC TYPES
// ============================================

export const TimeControlSchema = z.enum(['bullet', 'blitz', 'rapid', 'classical', 'daily', 'unknown']);
export type TimeControl = z.infer<typeof TimeControlSchema>;

export const GameResultSchema = z.enum(['1-0', '0-1', '1/2-1/2']);
export type GameResult = z.infer<typeof GameResultSchema>;

export const AccountProviderSchema = z.enum(['lichess', 'chesscom']);
export type AccountProvider = z.infer<typeof AccountProviderSchema>;

// ============================================
// GAME METADATA
// ============================================

export const GameMetadataSchema = z.object({
  id: z.string().nonempty('Game ID cannot be empty'),
  white: z.string().nonempty('White player name cannot be empty'),
  black: z.string().nonempty('Black player name cannot be empty'),
  date: z.string().datetime('Invalid date format').or(z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'Date must be YYYY-MM-DD or ISO 8601')),
  result: GameResultSchema,
  source: AccountProviderSchema,
  timeControl: TimeControlSchema,
  rated: z.boolean(),
});

export type GameMetadata = z.infer<typeof GameMetadataSchema>;

// ============================================
// CHESS GAME (Full Model)
// ============================================

export const ChessGameSchema = GameMetadataSchema.extend({
  pgn: z.string().nonempty('PGN cannot be empty'),
});

export type ChessGame = z.infer<typeof ChessGameSchema>;

/**
 * Parse and validate a Lichess API response game before storing
 */
export function validateLichessGame(data: unknown): ChessGame | null {
  try {
    const gameData = data as Record<string, unknown>;
    const players = gameData.players as { white?: { user?: { name?: string } }, black?: { user?: { name?: string } } } | undefined;
    const normalized = {
      id: (gameData.id as string) || '',
      white: players?.white?.user?.name || 'Anonymous',
      black: players?.black?.user?.name || 'Anonymous',
      pgn: (gameData.pgn as string) || '',
      date: gameData.createdAt ? new Date(gameData.createdAt as string).toISOString() : new Date().toISOString(),
      result: gameData.winner ? (gameData.winner === 'white' ? '1-0' : '0-1') : '1/2-1/2',
      source: 'lichess' as const,
      timeControl: (gameData.speed as string) || 'unknown',
      rated: (gameData.rated as boolean) || false,
    };

    const validated = ChessGameSchema.parse(normalized);
    return validated;
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('[GameSchemas] Lichess game validation failed:', error.issues);
    } else {
      console.error('[GameSchemas] Lichess game parsing failed:', error);
    }
    return null;
  }
}

/**
 * Safe parse: returns null on validation failure instead of throwing
 */
export function tryParseChessGame(data: unknown): ChessGame | null {
  const result = ChessGameSchema.safeParse(data);
  if (!result.success) {
    console.warn('[GameSchemas] Game validation failed:', result.error.flatten());
    return null;
  }
  return result.data;
}

/**
 * Validate a batch of normalized ChessGame records, filtering out invalid entries
 */
export function validateGameBatch(games: unknown[]): ChessGame[] {
  return games
    .map(tryParseChessGame)
    .filter((g): g is ChessGame => g !== null);
}

/**
 * Validate a batch of raw Lichess API payloads, filtering out invalid entries
 */
export function validateLichessGameBatch(games: unknown[]): ChessGame[] {
  return games
    .map(validateLichessGame)
    .filter((g): g is ChessGame => g !== null);
}
