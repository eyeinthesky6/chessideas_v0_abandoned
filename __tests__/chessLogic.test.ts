/**
 * Chess Logic Tests
 * Validates PGN parsing, FEN generation, move handling
 */

import { describe, it, expect } from 'vitest'
import { Chess } from 'chess.js'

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
Qxf3 20. Rxe7+ Nxe7 21. Qxd7+ Kxd7 22. Bf5+ Ke8 23. Bd7+ Kf8 24. Bxe7# 1-0`

describe('PGN Parsing', () => {
  it('should load PGN without error', () => {
    const chess = new Chess()
    chess.loadPgn(ANDERSSEN_PGN)
    const moves = chess.moves({ verbose: true })

    expect(moves.length).toBeGreaterThan(0)
    expect(moves.length).toBe(25)
  })
})

describe('FEN Generation at Specific Ply', () => {
  it('should generate correct FEN after e4', () => {
    const chess = new Chess()
    chess.loadPgn(ANDERSSEN_PGN)
    
    chess.reset()
    const allMoves = chess.moves({ verbose: true })
    chess.move(allMoves[0], { sloppy: false })
    const fenAfterE4 = chess.fen()

    const expectedFenAfterE4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1'
    expect(fenAfterE4).toBe(expectedFenAfterE4)
  })

  it('should generate correct FEN after 1...e5', () => {
    const chess = new Chess()
    
    // Start fresh and play e4
    chess.move('e4', { sloppy: false })
    const fenAfterE4 = chess.fen()
    
    // Now play e5
    chess.move('e5', { sloppy: false })
    const fenAfterE5 = chess.fen()
    
    const expectedFenAfterE5 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'
    expect(fenAfterE5).toBe(expectedFenAfterE5)
  })
})

describe('Move Sequence', () => {
  it('should execute first 5 moves correctly', () => {
    const chess = new Chess()
    const moveSequence = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4']

    for (const move of moveSequence) {
      const result = chess.move(move, { sloppy: false })
      expect(result).toBeDefined()
      if (result) {
        expect(result.san).toBe(move)
      }
    }
  })
})

describe('Illegal Move Rejection', () => {
  it('should reject illegal moves', () => {
    const chess = new Chess()
    const illegalMove = chess.move('e5', { sloppy: false }) // Invalid from starting position (wrong color)
    expect(illegalMove).toBeUndefined()
  })

  it('should not include illegal moves in legal moves list', () => {
    const chess = new Chess()
    const legalMoves = chess.moves({ verbose: true })
    const legalSans = legalMoves.map(m => m.san)
    expect(legalSans).not.toContain('e5')
  })
})

describe('Game Termination', () => {
  it('should end in checkmate', () => {
    const chess = new Chess()
    // Simple fool's mate
    chess.move('f3')
    chess.move('e5')
    chess.move('g4')
    chess.move('Qh4#')
    
    expect(chess.isCheckmate()).toBe(true)
    expect(chess.gameOver()).toBe(true)
  })
})

describe('Empty Position', () => {
  it('should have correct starting FEN', () => {
    const emptyChess = new Chess()
    const startFen = emptyChess.fen()
    const expectedStartFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

    expect(startFen).toBe(expectedStartFen)
  })
})
