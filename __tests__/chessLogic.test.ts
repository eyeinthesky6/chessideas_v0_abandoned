/**
 * Chess Logic Tests
 * Validates PGN parsing, FEN generation, move handling
 * Run manually: `ts-node __tests__/chessLogic.test.ts`
 */

import { Chess } from 'chess.js';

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

function assertEquals(actual: string, expected: string, message: string) {
  assert(actual === expected, message + ` (got: ${actual}, expected: ${expected})`);
}

// ============================================
// KNOWN GAMES
// ============================================

// Anderssen vs. Dufresne, 1851
const ANDERSSEN_PGN = `[Event "Casual Game"]
[Site "Berlin GER"]
[Date "1851.06.21"]
[White "Adolf Anderssen"]
[Black "Jean Dufresne"]
[Result "1-0"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3 Ba5 6. d4 exd4 7. O-O d3 
8. Qb3 Qf6 9. e5 Qg6 10. Re1 Nge7 11. Ba3 b5 12. Qxb5 Rb8 13. Qa4 Bb6 
14. Nbd2 Bb7 15. Ne4 Qf5 16. Bxd3 Qh5 17. Nf6+ gxf6 18. exf6 Rg8 19. Rad1 
Qxf3 20. Rxe7+ Nxe7 21. Qxd7+ Kxd7 22. Bf5+ Ke8 23. Bd7+ Kf8 24. Bxe7# 1-0`;

console.log('\n=== Chess Logic Tests ===\n');

// ============================================
// TESTS: PGN PARSING
// ============================================

console.log('\n=== PGN Parsing ===\n');

const chess = new Chess();

// Load the actual game
chess.loadPgn(ANDERSSEN_PGN);
const moves = chess.moves({ verbose: true });

assert(moves.length > 0, 'PGN loads without error');
assert(moves.length === 25, `Anderssen game has 25 moves (got: ${moves.length})`);

// ============================================
// TESTS: FEN GENERATION AT SPECIFIC PLY
// ============================================

console.log('\n=== FEN Generation at Specific Ply ===\n');

chess.reset();
chess.loadPgn(ANDERSSEN_PGN);

// After white's first move (e4)
chess.reset();
const allMoves = chess.moves({ verbose: true });
chess.move(allMoves[0], { sloppy: false });
const fenAfterE4 = chess.fen();

// Expected FEN after 1. e4
const expectedFenAfterE4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
assertEquals(fenAfterE4, expectedFenAfterE4, 'FEN after e4 is correct');

// After 1...e5
chess.move(allMoves[1], { sloppy: false });
const fenAfterE5 = chess.fen();
const expectedFenAfterE5 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2';
assertEquals(fenAfterE5, expectedFenAfterE5, 'FEN after 1...e5 is correct');

// ============================================
// TESTS: MOVE SEQUENCE
// ============================================

console.log('\n=== Move Sequence ===\n');

chess.reset();
chess.loadPgn(ANDERSSEN_PGN);

const allMovesForWalk = chess.moves({ verbose: true });

// Walk through first 5 moves
const moveSequence = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'];

chess.reset();
for (let i = 0; i < moveSequence.length; i++) {
  const move = chess.move(allMovesForWalk[i], { sloppy: false });
  assertEquals(move.san, moveSequence[i], `Move ${i + 1} is ${moveSequence[i]}`);
}

// ============================================
// TESTS: ILLEGAL MOVE REJECTION
// ============================================

console.log('\n=== Illegal Move Rejection ===\n');

chess.reset();
const illegalMove = chess.move('e5', { sloppy: false }); // Invalid from starting position (wrong color)
assert(illegalMove === null, 'Illegal move is rejected (returns null)');

// Ply 1: white to move, can't play e5 (black pawn)
const legalMoves = chess.moves({ verbose: true });
const legalSans = legalMoves.map(m => m.san);
assert(!legalSans.includes('e5'), 'e5 not in legal moves on move 1');

// ============================================
// TESTS: GAME TERMINATION
// ============================================

console.log('\n=== Game Termination ===\n');

chess.reset();
chess.loadPgn(ANDERSSEN_PGN);

// Walk to end of game
const endMoves = chess.moves({ verbose: true });
for (const move of endMoves) {
  chess.move(move, { sloppy: false });
}

assert(chess.isCheckmate(), 'Game ends in checkmate');
assert(chess.gameOver(), 'Game is marked as over');

// ============================================
// TESTS: EMPTY STATE
// ============================================

console.log('\n=== Empty Position ===\n');

const emptyChess = new Chess();
const startFen = emptyChess.fen();
const expectedStartFen =
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

assertEquals(startFen, expectedStartFen, 'Starting FEN is correct');

// ============================================
// SUMMARY
// ============================================

console.log(`\n=== Test Summary ===`);
console.log(`Passed: ${passCount}/${testCount}`);
console.log(`${passCount === testCount ? '✓ All tests passed!' : '✗ Some tests failed'}\n`);

process.exit(passCount === testCount ? 0 : 1);
