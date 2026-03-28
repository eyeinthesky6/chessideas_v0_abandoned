import '@testing-library/jest-dom'

// Mock react-chessboard for tests
vi.mock('react-chessboard', () => ({
  Chessboard: vi.fn(() => null),
}))
