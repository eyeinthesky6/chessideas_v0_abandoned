import '@testing-library/jest-dom'

// Mock chess.js for tests
vi.mock('chess.js', () => ({
  Chess: vi.fn().mockImplementation(() => ({
    loadPgn: vi.fn(),
    reset: vi.fn(),
    moves: vi.fn(() => []),
    move: vi.fn(),
    fen: vi.fn(() => 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'),
    isCheckmate: vi.fn(() => false),
    isStalemate: vi.fn(() => false),
  })),
}))

// Mock react-chessboard for tests
vi.mock('react-chessboard', () => ({
  Chessboard: vi.fn(() => null),
}))
