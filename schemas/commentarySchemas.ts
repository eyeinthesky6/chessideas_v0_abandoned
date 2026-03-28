import { z } from 'zod';

/**
 * Commentary Schemas - Zod validation for AI explanations
 * Used for:
 * - Validating Gemini API responses before rendering
 * - Type safety for coach commentary throughout the app
 * - Optional graceful fallback if AI is unavailable
 */

// ============================================
// COACH COMMENTARY
// ============================================

export const CoachCommentarySchema = z.object({
  observation: z.string().optional().describe('What happened on this move'),
  explanation: z.string().optional().describe('Why it mattered'),
  ruleOfThumb: z.string().optional().describe('Chess principle or tactic'),
  verdict: z.string().optional().describe('Overall assessment'),
  nextSteps: z.string().optional().describe('What to practice'),
});

export type CoachCommentary = z.infer<typeof CoachCommentarySchema>;

// ============================================
// AI RESPONSE
// ============================================

export const AIResponseSchema = z.object({
  commentary: CoachCommentarySchema,
  confidence: z.number().min(0).max(1).optional().describe('0-1 confidence score'),
  sources: z.array(z.string()).optional().describe('Data sources or reasoning'),
});

export type AIResponse = z.infer<typeof AIResponseSchema>;

// ============================================
// VALIDATION HELPERS
// ============================================

/**
 * Safe parse coach commentary
 */
export function tryParseCoachCommentary(data: unknown): CoachCommentary | null {
  const result = CoachCommentarySchema.safeParse(data);
  if (!result.success) {
    console.warn('[CommentarySchemas] Commentary validation failed:', result.error.flatten());
    return null;
  }
  return result.data;
}

/**
 * Safe parse AI response
 */
export function tryParseAIResponse(data: unknown): AIResponse | null {
  const result = AIResponseSchema.safeParse(data);
  if (!result.success) {
    console.warn('[CommentarySchemas] AI response validation failed:', result.error.flatten());
    return null;
  }
  return result.data;
}

/**
 * Create a fallback/default commentary when AI is unavailable
 */
export function createDefaultCommentary(moveContext: {
  san: string;
  isCapture?: boolean;
  isCheck?: boolean;
  moveNumber?: number;
}): CoachCommentary {
  let observation = 'A move was made.';
  if (moveContext.isCapture) {
    observation = `${moveContext.san} captures material.`;
  } else if (moveContext.isCheck) {
    observation = `${moveContext.san} gives check.`;
  }

  return {
    observation,
    explanation: 'Review this move carefully to understand the game flow.',
    ruleOfThumb: 'In chess, every move serves a purpose. Consider why this move was chosen.',
    verdict: 'A critical moment in the game.',
  };
}
