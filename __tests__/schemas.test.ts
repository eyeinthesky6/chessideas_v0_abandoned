/**
 * Schema Validation Tests
 * Validates that Zod schemas correctly parse and reject data
 */

import { describe, it, expect } from 'vitest'
import {
  ChessGameSchema,
  validateLichessGame,
  GameMetadataSchema,
} from '../schemas/gameSchemas'
import {
  CriticalMomentSchema,
  ReplaySessionStateSchema,
  RetrySessionStateSchema,
} from '../schemas/sessionSchemas'

describe('Game Schemas', () => {
  it('should parse a valid game', () => {
    const validGame = {
      id: 'game-1',
      white: 'Alice',
      black: 'Bob',
      pgn: '1. e4 e5',
      date: '2024-03-28T10:00:00Z',
      result: '1-0',
      source: 'lichess',
      timeControl: 'blitz',
      rated: true,
    }

    const result = ChessGameSchema.safeParse(validGame)
    expect(result.success).toBe(true)
  })

  it('should reject invalid game (missing white)', () => {
    const invalidGame = {
      id: 'game-1',
      black: 'Bob',
      pgn: '1. e4 e5',
      date: '2024-03-28T10:00:00Z',
      result: '1-0',
      source: 'lichess',
      timeControl: 'blitz',
      rated: true,
    }

    const result = ChessGameSchema.safeParse(invalidGame)
    expect(result.success).toBe(false)
  })

  it('should reject game with invalid date', () => {
    const badDateGame = {
      id: 'game-1',
      white: 'Alice',
      black: 'Bob',
      pgn: '1. e4 e5',
      date: 'invalid date',
      result: '1-0',
      source: 'lichess',
      timeControl: 'blitz',
      rated: true,
    }

    const result = ChessGameSchema.safeParse(badDateGame)
    expect(result.success).toBe(false)
  })
})

describe('Lichess Game Validation', () => {
  it('should parse valid Lichess response', () => {
    const lichessResponse = {
      id: 'abc123',
      players: {
        white: { user: { name: 'Alice' } },
        black: { user: { name: 'Bob' } },
      },
      pgn: '1. e4 e5 2. Nf3',
      createdAt: new Date().toISOString(),
      winner: 'white',
      speed: 'blitz',
      rated: true,
    }

    const validated = validateLichessGame(lichessResponse)
    expect(validated).not.toBeNull()
    expect(validated?.white).toBe('Alice')
  })
})

describe('Critical Moment Schema', () => {
  it('should parse valid critical moment', () => {
    const validMoment = {
      id: 'moment-1',
      gameId: 'game-1',
      moveNumber: 15,
      fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1',
      reason: 'missed_tactic' as const,
      description: 'Missed a fork',
      consequence: 'Lost material',
    }

    const momentResult = CriticalMomentSchema.safeParse(validMoment)
    expect(momentResult.success).toBe(true)
  })

  it('should reject moment with invalid FEN', () => {
    const badFenMoment = {
      id: 'moment-1',
      gameId: 'game-1',
      moveNumber: 15,
      fen: 'not a valid fen',
      reason: 'missed_tactic',
      description: 'Missed a fork',
      consequence: 'Lost material',
    }

    const badMomentResult = CriticalMomentSchema.safeParse(badFenMoment)
    expect(badMomentResult.success).toBe(false)
  })
})

describe('Replay Session Schema', () => {
  it('should parse valid replay session', () => {
    const validReplaySession = {
      id: 'replay-1',
      gameId: 'game-1',
      currentMoveIndex: 0,
      moves: [
        {
          san: 'e4',
          fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1',
          commentary: 'Opening move',
        },
        {
          san: 'e5',
          fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2',
          commentary: 'Black responds',
        },
      ],
    }

    const replayResult = ReplaySessionStateSchema.safeParse(validReplaySession)
    expect(replayResult.success).toBe(true)
  })
})

describe('Retry Session Schema', () => {
  it('should parse valid retry session', () => {
    const validRetrySession = {
      id: 'retry-1',
      gameId: 'game-1',
      criticalMomentId: 'moment-1',
      startingFen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1',
      playerMoves: ['e5', 'Nf6'],
      outcome: 'pending' as const,
      suggestedContinuation: ['e5', 'Nf6', 'd4'],
    }

    const retryResult = RetrySessionStateSchema.safeParse(validRetrySession)
    expect(retryResult.success).toBe(true)
  })

  it('should reject retry session with invalid outcome', () => {
    const badRetrySession = {
      id: 'retry-1',
      gameId: 'game-1',
      criticalMomentId: 'moment-1',
      startingFen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1',
      playerMoves: [],
      outcome: 'invalid_outcome',
      suggestedContinuation: ['e5'],
    }

    const badRetryResult = RetrySessionStateSchema.safeParse(badRetrySession)
    expect(badRetryResult.success).toBe(false)
  })
})
