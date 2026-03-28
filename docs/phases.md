# Product Roadmap: Phases 1–4

All phases depend on earlier phases. Do not skip phases or mix features across phases.

## Phase 1: Multi-Platform Import & Session History
**Goal**: Support Chess.com; add structured session tracking and lightweight backend integration to unlock future analytics.

### Features
- Chess.com import alongside Lichess
- Better cross-game weakness summaries
  - "You blundered tactics in 3 games this week"
  - "Most common blunders: undefended pieces, hanging pieces"
- More structured session history
  - Which games reviewed
  - Which moments studied
  - Performance on retry attempts
  - Timestamp, duration, outcome summary
- Lightweight backend persistence
  - Save game list + session history to backend
  - Sync between devices
  - No login required initially (opt-in, anonymous ID)
- Export reviewed sessions as PDF report

### Depends On
- MVP must be working (Lichess import, replay, retry modes)
- No breaking changes to data model

### Out of Phase 1
- Parent dashboards or coach oversight features
- Advanced cross-game analytics
- Recommendation engine
- Real-time collab review

---

## Phase 2: Player Progress Analytics & Parent View
**Goal**: Show progress over time; enable parent/coach to track child/student progress.

### Features
- Long-term player pattern analytics
  - "Your opening errors: Ruy Lopez, Sicilian"
  - "Most critical themes you struggle with"
  - Trend view: improvement vs. stagnation
- Recommendations across games
  - "Focus on middlegame tactics this week"
  - "Your endgame conversion is improving"
  - Smart drill suggestions based on patterns
- Parent progress view
  - Child's recent games summary
  - Weak themes
  - Session participation (games reviewed, moments studied)
  - Suggested focus areas
- Coach notes (text saved with session)
  - "Watch out for premature attacks"
  - "Great job defending this endgame"

### Depends On
- Phase 1 backend persistence working
- Session history data flowing
- At least 10+ games reviewed for meaningful patterns

### Out of Phase 2
- Automated parent-child matching
- Payment/subscription features
- Public profiles or leaderboards
- AI-generated training plans

---

## Phase 3: OCR & Scoresheet Import
**Goal**: Enable importing games from paper or photos of scoresheets; support tournament prep.

### Features
- OCR / scoresheet scan import
  - Upload photo or PDF of scoresheet
  - Extract moves (algebraic notation, page numbers)
  - Auto-verify against known opening repertoire
- Tournament metadata extraction
  - Round, opponent rating, result, time control
  - Pairing info if available
- Game reconstruction from scanned notation
  - Handle partial/ambiguous notation
  - Suggest corrections for invalid moves
  - Store with metadata (tournament, date, location)
- Tournament prep mode
  - Import opponent's recent games
  - Flag common opening traps
  - Comment on opponent style

### Depends On
- Phase 1 backend working reliably
- Session history + player patterns available
- Lichess/Chess.com import stable

### Out of Phase 3
- Real-time tournament broadcast import
- Automatic opponent analysis during event
- Pairing system or tournament organizer features

---

## Phase 4: Study & Sparring: Other Players & Alter-Ego Concepts
**Goal**: Expand beyond personal game review to studying other players' styles; introduce sparring against learned patterns.

### Features
- Study other players
  - Import public Lichess/Chess.com profiles
  - Analyze their games by opening, theme, time control
  - Identify their typical middlegame strategies
  - See their common mistakes
- Player-style summaries
  - "This player favors Open Sicilian with 6.Be2"
  - "Weak in time pressure (blunders in last 5 moves)"
  - "Strong rook endgames, struggles in complex middlegames"
- Style-based sparring / alter-ego concepts
  - Generate puzzle positions based on opponent style
  - "Practice against positions this opponent loves"
  - Challenge: can you defend or exploit their typical strategy
  - Simulate their move patterns in given positions
- Opening repertoire builder
  - Import own games, show typical move choices
  - Suggest deviations or improvements
  - Track prepared vs. improvised moves

### Depends On
- Phase 2 player analytics robust
- Pattern recognition + trend analysis working
- Session history at 100+ reviewed games
- Optional ML/heuristic move prediction working

### Out of Phase 4
- Paid coaching marketplace
- Integration with chess engines beyond Lichess/Chess.com
- Real-time online sparring or rating predictions
- Tournament rating predictions

---

## Cross-Phase Principles
- **No duplicate code**: Each phase extends, doesn't replace
- **Data migration**: Scripts handle schema changes (e.g., Phase 1 backend ID added)
- **Feature flags**: Features disabled by default if not Phase-active
- **Backward compat**: Older devices/browsers don't crash if they load future data
- **MVP-first**: Never speculate beyond current phase
- **Docs updated**: Each phase ships updated architecture, inventory, and AGENTS rules
