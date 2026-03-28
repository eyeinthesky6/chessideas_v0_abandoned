# MVP Scope: Chessideas

## Product Vision
Chessideas transforms a player's past games into understandable review sessions with coaching—focusing on explanation, replay, and retry from important moments.

## Core User
- A child or improving player (1000-2000 rating) who plays online and needs a digital coach outside live coaching hours
- Primary initial use case: **Parent reviews child's Lichess games and the child learns what went wrong and how to improve**

## Primary Product Goals for MVP
1. **Turn a player's past games into understandable review sessions**
2. **Focus on explanation, replay, and retry** from important moments
3. **Do not overwhelm** the player with engine lines or abstract scores
4. **Identify critical moments automatically** where the game likely turned

## MVP User Flow

```
1. Onboarding
   ↓
2. Import Recent Games (Lichess username)
   ↓
3. View Game List
   - Show opponent, date, result, color, time control
   - Sort/filter by date, result, color
   ↓
4. Select One Game
   ↓
5. System Identifies 3-5 Critical Moments
   - Position where big eval swing happened
   - Missed tactic
   - Bad positional move
   ↓
6. User Selects One Critical Moment
   ↓
7. Two Interaction Modes Available:
   A) REPLAY MODE:
      - Step through original moves
      - Commentary shown for each key move
   B) RETRY MODE:
      - Restart from selected critical position
      - Allow user to try a better continuation
      - Provide cues and explanation
   ↓
8. Save Reviewed Session Locally
   (Summary: which games reviewed, which moments studied, dates)
```

## MVP Features

### Minimal Core Components
- **Game Library**: Fetch last N games by username, display game metadata
- **Game Review View**: Show game record, select critical moments
- **Replay Mode**: Step through game with commentary on key moves
- **Retry Mode**: Let player continue from critical position, show one better continuation
- **Local Storage**: Save reviewed sessions (which game, which moment, when reviewed)
- **AI Commentary**: Explain what happened and why it mattered (deterministic + optional AI summary)

### What MVP DOES
- Lichess-only import
- Single-player use (child reviews own games)
- Import last 50-100 recent games
- Display game metadata (opponent username, date, result, color, time control, rated/casual)
- Identify 3-5 critical moments per game automatically
- Replay game with commentary
- Allow practice continuation from critical position
- Show one better move / continuation (not full engine lines)
- Save reviewed sessions locally
- Basic UI: dark theme, responsive chess board, simple controls

### What MVP DOES NOT Include
- ❌ Chess.com import (Phase 1)
- ❌ OCR / paper notation scanning (Phase 3)
- ❌ Studying other players' games (Phase 4)
- ❌ Alter-ego opponent simulation (Phase 4)
- ❌ Synthetic generated boards from pattern learning
- ❌ Backend persistence (Phase 1)
- ❌ Parent dashboards (Phase 2)
- ❌ Coach dashboards (Phase 2)
- ❌ Advanced spaced repetition or adaptive scheduling
- ❌ Complex drill generation
- ❌ Rating prediction or skill analytics
- ❌ Paid features

## MVP Success Criteria
1. Can import 50+ games by Lichess username
2. Game list displays all metadata correctly
3. Can select game and see 3-5 identified critical moments
4. Replay mode shows original moves with simple explanations
5. Retry mode allows practicing from critical position
6. Data persists locally between sessions
7. Basic responsive UI works on mobile and desktop
8. No crashes on malformed PGNs

## Technical Scope for MVP
- **Frontend**: React + TypeScript, Tailwind CSS
- **Chess Logic**: chess.js for PGN parsing and move generation
- **Board UI**: react-chessboard for display
- **Data**: localStorage only (no backend)
- **External APIs**: Lichess API for game import
- **Optional AI**: Gemini API for explanations (graceful fallback if unavailable)
- **Build**: Vite for dev/prod

## Known Constraints
- localStorage limited to ~5MB (but game PGNs are small, ~2-5KB each)
- No real-time sync between devices
- No collaborative review (Phase 2)
- Lichess API has rate limits (handle gracefully)
