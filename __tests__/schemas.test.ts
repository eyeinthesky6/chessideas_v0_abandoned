/**
 * Schema Validation Tests
 * Validates that Zod schemas correctly parse and reject data
 * Run manually: `ts-node __tests__/schemas.test.ts`
 */

import {
  ChessGameSchema,
  validateLichessGame,
  GameMetadataSchema,
} from '../schemas/gameSchemas';
import {
  CriticalMomentSchema,
  ReplaySessionStateSchema,
  RetrySessionStateSchema,
} from '../schemas/sessionSchemas';

// ============================================
// ASSERTION HELPERS
// ============================================

let testCount = 0;
let passCount = 0;

function assert(condition: boolean, message: string) {
  testCount++;
  if (condition) {
    passCount++;
    console.log(`✓ ${message}`);
  } else {
    console.log(`✗ FAIL: ${message}`);
  }
}

function assertEquals(actual: any, expected: any, message: string) {
  assert(JSON.stringify(actual) === JSON.stringify(expected), message);
}

function assertThrows(fn: () => void, message: string) {
  try {
    fn();
    assert(false, message);
  } catch {
    assert(true, message);
  }
}

// ============================================
// TESTS: GAME SCHEMAS
// ============================================

console.log('\n=== Game Schemas ===\n');

// Valid game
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
};

const result1 = ChessGameSchema.safeParse(validGame);
assert(result1.success, 'Valid game parses successfully');

// Invalid game (missing white)
const invalidGame = {
  id: 'game-1',
  black: 'Bob',
  pgn: '1. e4 e5',
  date: '2024-03-28T10:00:00Z',
  result: '1-0',
  source: 'lichess',
  timeControl: 'blitz',
  rated: true,
};

const result2 = ChessGameSchema.safeParse(invalidGame);
assert(!result2.success, 'Invalid game (missing white) is rejected');

// Bad date format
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
};

const result3 = ChessGameSchema.safeParse(badDateGame);
assert(!result3.success, 'Game with invalid date is rejected');

// ============================================
// TESTS: LICHESS VALIDATION
// ============================================

console.log('\n=== Lichess Game Validation ===\n');

// Valid Lichess response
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
};

const validated = validateLichessGame(lichessResponse);
assert(validated !== null, 'Valid Lichess game is parsed');
assertEquals(validated?.white, 'Alice', 'White player name extracted correctly');

// ============================================
// TESTS: CRITICAL MOMENT SCHEMA
// ============================================

console.log('\n=== Critical Moment Schema ===\n');

const validMoment = {
  id: 'moment-1',
  gameId: 'game-1',
  moveNumber: 15,
  fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1',
  reason: 'missed_tactic' as const,
  description: 'Missed a fork',
  consequence: 'Lost material',
};

const momentResult = CriticalMomentSchema.safeParse(validMoment);
assert(momentResult.success, 'Valid critical moment parses successfully');

// Invalid moment (bad FEN)
const badFenMoment = {
  id: 'moment-1',
  gameId: 'game-1',
  moveNumber: 15,
  fen: 'not a valid fen',
  reason: 'missed_tactic',
  description: 'Missed a fork',
  consequence: 'Lost material',
};

const badMomentResult = CriticalMomentSchema.safeParse(badFenMoment);
assert(!badMomentResult.success, 'Moment with invalid FEN is rejected');

// ============================================
// TESTS: REPLAY SESSION SCHEMA
// ============================================

console.log('\n=== Replay Session Schema ===\n');

const validReplaySession = {
  id: 'replay-1',
  gameId: 'game-1',
  currentMoveIndex: 3,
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
};

const replayResult = ReplaySessionStateSchema.safeParse(validReplaySession);
assert(replayResult.success, 'Valid replay session parses successfully');

// ============================================
// TESTS: RETRY SESSION SCHEMA
// ============================================

console.log('\n=== Retry Session Schema ===\n');

const validRetrySession = {
  id: 'retry-1',
  gameId: 'game-1',
  criticalMomentId: 'moment-1',
  startingFen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1',
  playerMoves: ['e5', 'Nf6'],
  outcome: 'pending' as const,
  suggestedContinuation: ['e5', 'Nf6', 'd4'],
};

const retryResult = RetrySessionStateSchema.safeParse(validRetrySession);
assert(retryResult.success, 'Valid retry session parses successfully');

// Invalid outcome
const badRetrySession = {
  id: 'retry-1',
  gameId: 'game-1',
  criticalMomentId: 'moment-1',
  startingFen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1',
  playerMoves: [],
  outcome: 'invalid_outcome',
  suggestedContinuation: ['e5'],
};

const badRetryResult = RetrySessionStateSchema.safeParse(badRetrySession);
assert(!badRetryResult.success, 'Retry session with invalid outcome is rejected');

// ============================================
// SUMMARY
// ============================================

console.log(`\n=== Test Summary ===`);
console.log(`Passed: ${passCount}/${testCount}`);
console.log(`${passCount === testCount ? '✓ All tests passed!' : '✗ Some tests failed'}\n`);

process.exit(passCount === testCount ? 0 : 1);
