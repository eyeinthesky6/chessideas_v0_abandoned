import { z } from 'zod';
import { Chess } from 'chess.js';

/**
 * Session Schemas - Zod runtime validation for replay/retry session contracts
 * Used for:
 * - Validating critical moments identified by gameAnalysis
 * - Validating replay session state before rendering board
 * - Validating retry session state before accepting moves
 * - Validating reviewed session history before persisting
 */

// ============================================
// CRITICAL MOMENTS
// ============================================

export const CriticalMomentReasonSchema = z.enum([
  'eval_swing',
  'missed_tactic',
  'positional_mistake',
  'time_trouble',
  'opening',
  'endgame',
  'tactical',
  'capture',
  'check',
  'checkmate',
]);

export type CriticalMomentReason = z.infer<typeof CriticalMomentReasonSchema>;

const FenSchema = z.string().nonempty('FEN cannot be empty').refine((fen) => {
  try {
    new Chess(fen);
    return true;
  } catch {
    return false;
  }
}, 'Invalid FEN format');

export const CriticalMomentSchema = z.object({
  id: z.string().nonempty('Moment ID cannot be empty'),
  gameId: z.string().nonempty('Game ID cannot be empty'),
  moveNumber: z.number().int().nonnegative('Move number must be non-negative'),
  fen: FenSchema,
  reason: CriticalMomentReasonSchema,
  description: z.string().nonempty('Description cannot be empty'),
  consequence: z.string().nonempty('Consequence cannot be empty'),
});

export type CriticalMoment = z.infer<typeof CriticalMomentSchema>;

// ============================================
// REPLAY SESSION
// ============================================

const SanMoveSchema = z.string().nonempty('SAN cannot be empty');

export const MoveWithCommentarySchema = z.object({
  san: SanMoveSchema,
  fen: FenSchema,
  commentary: z.string().optional(),
});

export type MoveWithCommentary = z.infer<typeof MoveWithCommentarySchema>;

export const ReplaySessionStateSchema = z.object({
  id: z.string().nonempty('Session ID cannot be empty'),
  gameId: z.string().nonempty('Game ID cannot be empty'),
  currentMoveIndex: z.number().int().nonnegative('Move index must be non-negative'),
  moves: z.array(MoveWithCommentarySchema).nonempty('Must have at least one move'),
  criticalMomentId: z.string().optional(),
});

export type ReplaySessionState = z.infer<typeof ReplaySessionStateSchema>;

// ============================================
// RETRY SESSION
// ============================================

export const RetrySessionOutcomeSchema = z.enum(['pending', 'success', 'abandoned']);
export type RetrySessionOutcome = z.infer<typeof RetrySessionOutcomeSchema>;

export const RetrySessionStateSchema = z.object({
  id: z.string().nonempty('Session ID cannot be empty'),
  gameId: z.string().nonempty('Game ID cannot be empty'),
  criticalMomentId: z.string().nonempty('Moment ID cannot be empty'),
  startingFen: FenSchema,
  playerMoves: z.array(SanMoveSchema),
  outcome: RetrySessionOutcomeSchema,
  suggestedContinuation: z.array(SanMoveSchema),
});

export type RetrySessionState = z.infer<typeof RetrySessionStateSchema>;

// ============================================
// MOVE RESULTS & HINTS
// ============================================

export const MoveResultSchema = z.object({
  valid: z.boolean(),
  feedback: z.string(),
  isCorrect: z.boolean(),
  move: z.string().nullable(),
  nextFen: z.string().nullable(),
});

export type MoveResult = z.infer<typeof MoveResultSchema>;

export const HintSchema = z.object({
  text: z.string().nonempty('Hint text cannot be empty'),
  nextMove: z.string(),
});

export type Hint = z.infer<typeof HintSchema>;

// ============================================
// REVIEWED SESSION (History)
// ============================================

export const ReviewedSessionModeSchema = z.enum(['replay', 'retry']);
export type ReviewedSessionMode = z.infer<typeof ReviewedSessionModeSchema>;

export const ReviewedSessionOutcomeSchema = z.enum(['success', 'abandoned']);
export type ReviewedSessionOutcome = z.infer<typeof ReviewedSessionOutcomeSchema>;

export const ReviewedSessionSchema = z.object({
  id: z.string().nonempty('Session ID cannot be empty'),
  gameId: z.string().nonempty('Game ID cannot be empty'),
  criticalMomentId: z.string().optional(),
  mode: ReviewedSessionModeSchema,
  timestamp: z.number().int().positive('Timestamp must be positive Unix time'),
  durationMs: z.number().int().nonnegative('Duration must be non-negative'),
  playerMoves: z.array(z.string()).optional(),
  outcome: ReviewedSessionOutcomeSchema.optional(),
});

export type ReviewedSession = z.infer<typeof ReviewedSessionSchema>;

// ============================================
// VALIDATION HELPERS
// ============================================

/**
 * Safe parse critical moment
 */
export function tryParseCriticalMoment(data: unknown): CriticalMoment | null {
  const result = CriticalMomentSchema.safeParse(data);
  if (!result.success) {
    console.warn('[SessionSchemas] Critical moment validation failed:', result.error.flatten());
    return null;
  }
  return result.data;
}

/**
 * Validate and batch filter critical moments
 */
export function validateMomentBatch(moments: unknown[]): CriticalMoment[] {
  return moments
    .map(m => tryParseCriticalMoment(m))
    .filter((m): m is CriticalMoment => m !== null);
}

/**
 * Safe parse replay session
 */
export function tryParseReplaySession(data: unknown): ReplaySessionState | null {
  const result = ReplaySessionStateSchema.safeParse(data);
  if (!result.success) {
    console.warn('[SessionSchemas] Replay session validation failed:', result.error.flatten());
    return null;
  }
  return result.data;
}

/**
 * Safe parse retry session
 */
export function tryParseRetrySession(data: unknown): RetrySessionState | null {
  const result = RetrySessionStateSchema.safeParse(data);
  if (!result.success) {
    console.warn('[SessionSchemas] Retry session validation failed:', result.error.flatten());
    return null;
  }
  return result.data;
}

/**
 * Safe parse reviewed session
 */
export function tryParseReviewedSession(data: unknown): ReviewedSession | null {
  const result = ReviewedSessionSchema.safeParse(data);
  if (!result.success) {
    console.warn('[SessionSchemas] Reviewed session validation failed:', result.error.flatten());
    return null;
  }
  return result.data;
}

/**
 * Validate batch of reviewed sessions
 */
export function validateReviewedSessionBatch(sessions: unknown[]): ReviewedSession[] {
  return sessions
    .map(s => tryParseReviewedSession(s))
    .filter((s): s is ReviewedSession => s !== null);
}
