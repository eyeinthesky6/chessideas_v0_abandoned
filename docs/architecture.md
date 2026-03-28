# Architecture: Chessideas MVP

## Core Design Principles
1. **Deterministic chess logic** handled by chess libraries, not AI
2. **AI only explains, summarizes, recommends** (not core validation)
3. **Game is the core unit**, not drill
4. **Replay session is the core interaction unit**
5. **Keep architecture simple and MVP-first**
6. **No duplicate flows** or speculative subsystems
7. **Docs must match actual code reality**

## Actual MVP Architecture (PHASES A-D Complete)

```
App.tsx (View Router: ONBOARDING → GAME_LIST → GAME_DETAIL → REPLAY/RETRY)
│
├─ Validation Layer (Zod Contracts)
│  ├─ schemas/gameSchemas.ts (ChessGame, GameMetadata, TimeControl validation)
│  ├─ schemas/sessionSchemas.ts (CriticalMoment, ReplaySession, RetrySession validation)
│  └─ schemas/commentarySchemas.ts (CoachCommentary, AIResponse validation)
│
├─ State Management Layer (React Hooks)
│  ├─ usePersistence (localStorage + Zod validation)
│  ├─ useGameLibrary (imports, filters, sorts games; manages import state)
│  ├─ useReplaySession (read-only game stepping)
│  └─ useRetrySession (interactive move validation, never crashes)
│
├─ Service Layer (Pure functions + API calls)
│  ├─ services/lichessService (Lichess API, game fetching)
│  ├─ services/gameAnalysis (critical moment detection)
│  ├─ services/geminiService (optional AI explanations)
│  └─ services/logger (for debugging)
│
└─ UI Layer (React Components)
   ├─ ReplayMode (uses useReplaySession)
   └─ RetryMode (uses useRetrySession)
```

### Data Flow
```
Lichess API → lichessService.fetchRecentGames()
    ↓
gameLibrary.importGames() [hook]
    ↓         
validateGameBatch() [Zod schema] ← validates before storage
    ↓
usePersistence.saveGames() [hook] → localStorage
    ↓
App.tsx: GAME_LIST view → gameLibrary.games
    ↓
User selects game:
    gameLibrary.getGameById() → GAME_DETAIL view
    ↓
gameAnalysis.identifyCriticalMoments() → list of moments
    ↓
User selects REPLAY or RETRY:
    REPLAY_MODE: useReplaySession → step through moves → Board display
    RETRY_MODE: useRetrySession → validate moves → compare to original → show hints
```

### Type Safety Strategy
- **Zod schemas** provide both TypeScript inference AND runtime validation
- All **hook return values** are properly typed
- **No `any` types** in validation or state management
- Components catch errors at hook initialization (all validation happens at boundary)

---

## Implemented Hook Layer (PHASES A-D)

### hooks/usePersistence
**Responsibility**: Centralized localStorage access with Zod validation

**API**:
```typescript
const {
  loadGames,      // () => ChessGame[]
  saveGames,      // (games: ChessGame[]) => void
  addGames,       // (newGames: ChessGame[]) => void
  loadSessions,   // () => ReviewedSession[]
  saveSessions,   // (sessions: ReviewedSession[]) => void
  addSession,     // (session: ReviewedSession) => void
  clearAll,       // () => void
  repairData,     // () => void
  isHealthy,      // boolean
} = usePersistence();
```

**Key Behavior**: Every load validates with Zod; every save re-validates before write. Graceful degradation on corruption.

---

### hooks/useGameLibrary
**Responsibility**: Game import orchestration, filtering, sorting

**API**:
```typescript
const {
  games,              // ChessGame[]
  gameCount,          // number
  isLoading,          // boolean
  error,              // string | null
  importGames,        // (username: string, provider: 'lichess') => Promise<void>
  getGameById,        // (id: string) => ChessGame | null
} = useGameLibrary();
```

**Key Behavior**: Validates Lichess response with Zod. Deduplicates by ID. Returns pre-sorted games.

---

### hooks/useReplaySession
**Responsibility**: Read-only game replay with immutable state

**API**:
```typescript
const {
  currentFen,         // string
  currentMove,        // Move | null
  isAtStart,          // boolean
  isAtEnd,            // boolean
  stepForward,        // () => void
  stepBackward,       // () => void
  jumpToMove,         // (index: number) => void
} = useReplaySession();
```

**Key Behavior**: FEN recalculated on every step (never stored). Boundary checks prevent stepping past start/end.

---

### hooks/useRetrySession
**Responsibility**: Interactive practice mode with graceful error handling

**API**:
```typescript
const {
  currentFen,         // string
  legalMoves,         // string[]
  isComplete,         // boolean
  makeMove,           // (moveInput: string) => MoveResult { valid, feedback, isCorrect }
  undoMove,           // () => boolean
  getHint,            // () => Hint
} = useRetrySession();
```

**Key Behavior**: **NEVER crashes on illegal move**. Always returns MoveResult with valid: false. Compares to original game continuation. Provides hints.

---

## Target MVP Architecture (Design Spec)

#### 1. Game Library (`services/gameLibrary.ts`)
**Purpose**: Fetch, parse, store, and query games

- `fetchGamesByUsername(provider, username)` → `ChessGame[]`
- `getGameById(gameId)` → `ChessGame`
- `getGameList(filters)` → `ChessGame[]` (sorted by date desc)
- `saveGames(games)` → void
- `loadGames()` → `ChessGame[]`

**Data Model**:
```typescript
interface ChessGame {
  id: string;
  white: string;
  black: string;
  pgn: string;
  date: string;
  result: '1-0' | '0-1' | '1/2-1/2';
  source: 'lichess' | 'chesscom';
  timeControl: TimeControl;
  rated: boolean;
}
```

**Dependencies**: chess.js (for PGN validation), localStorage

---

#### 2. Game Analysis (`services/gameAnalysis.ts`)
**Purpose**: Identify critical moments in a game

- `identifyCriticalMoments(gameId, pgn)` → `CriticalMoment[]` (3-5 per game)
- `analyzePosition(fen)` → `PositionEval` (eval swing, tactics, etc.)

**Data Model**:
```typescript
interface CriticalMoment {
  id: string;
  gameId: string;
  moveNumber: number;
  fen: string;
  reason: 'eval_swing' | 'missed_tactic' | 'positional_mistake' | 'time_trouble';
  description: string; // Generated summary
  consequence: string; // What happened next?
}
```

**Logic**:
- Parse PGN → get move history
- Calculate evaluation before/after each move (use Lichess API or simple heuristics)
- Flag moves with eval drops > threshold
- Flag tactical motifs (forks, pins, skewers) using chess.js
- Rank by importance, return top 3-5

**Dependencies**: chess.js, optional Lichess API

---

#### 3. Replay Session (`services/replaySession.ts` + `components/ReplayMode.tsx`)
**Purpose**: Step through game moves with commentary

- `startReplaySession(gameId)` → `ReplaySession`
- `getMove(sessionId, moveNumber)` → `Move + Commentary`
- `nextMove(sessionId)` → void
- `prevMove(sessionId)` → void
- `jumpToMove(sessionId, moveNumber)` → void

**Data Model**:
```typescript
interface ReplaySession {
  id: string;
  gameId: string;
  currentMoveIndex: number;
  moves: MoveWithCommentary[];
  criticalMomentId?: string;
}

interface MoveWithCommentary {
  san: string;
  fen: string;
  commentary?: string; // "White attacks the rook. Black must retreat."
}
```

**UI**:
- Chess board showing current position
- Move list (clickable to jump)
- Commentary text below board
- Next/Prev buttons
- Critical moment badge

**Dependencies**: Board component, Game Library, Game Analysis

---

#### 4. Retry Session (`services/retrySession.ts` + `components/RetryMode.tsx`)
**Purpose**: Let player practice from critical position with feedback

- `startRetrySession(gameId, criticalMomentId)` → `RetrySession`
- `submitMove(sessionId, move)` → `MoveResult`
- `askForHint(sessionId)` → `Hint`
- `getSuggestedContinuation(sessionId)` → `Move[]`

**Data Model**:
```typescript
interface RetrySession {
  id: string;
  gameId: string;
  criticalMomentId: string;
  startingFen: string;
  playerMoves: string[];
  outcome: 'pending' | 'success' | 'abandoned';
  suggestedContinuation: string[]; // Original game continuation
}

interface MoveResult {
  valid: boolean;
  feedback: string;
  isCorrect: boolean; // Matches suggested continuation?
}

interface Hint {
  text: string;
  nextMove: string;
}
```

**Flow**:
1. Load starting FEN from critical moment
2. Player makes moves
3. Validate each move (legal?)
4. Compare to original game continuation:
   - If matches → "Good! This is what the player did."
   - If different but good → "Interesting! This also works."
   - If blunder → "Rethink this."

**Dependencies**: Board component, Game Library, optional AI for explanation

---

#### 5. Session History (`services/sessionHistory.ts`)
**Purpose**: Track which games reviewed, which moments studied, when

- `saveSession(session)` → void
- `getSessionHistory()` → `ReviewedSession[]`
- `getSessionsByGame(gameId)` → `ReviewedSession[]`

**Data Model**:
```typescript
interface ReviewedSession {
  id: string;
  gameId: string;
  criticalMomentId: string;
  mode: 'replay' | 'retry';
  timestamp: number;
  durationMs: number;
  playerMoves?: string[]; // For retry mode only
  outcome?: 'success' | 'abandoned'; // For retry mode only
}
```

**Dependencies**: localStorage for MVP

---

#### 6. Local Persistence (`services/persistence.ts`)
**Purpose**: Safe localStorage wrapper with fallbacks

- `saveGames(games)` → void
- `loadGames()` → `ChessGame[]`
- `saveSessions(sessions)` → void
- `loadSessions()` → `ReviewedSession[]`
- `clearAll()` → void

**Pattern**:
```typescript
const safeParse = <T>(key, fallback): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    return fallback;
  }
};
```

**Dependencies**: none (vanilla localStorage)

---

#### 7. AI Commentary (Optional) (`services/aiCommentary.ts`)
**Purpose**: Generate natural language explanations (not validation)

- `explainMove(fen, moveInSan, context)` → `string`
- `summarizeMoment(criticalMoment)` → `string`

**Usage**:
- Explain why a critical moment mattered
- Suggest what the player should have done
- Optional fallback if Gemini API unavailable

**Dependencies**: Gemini API (with graceful fallback)

---

### System Diagram (Text)

```
┌─────────────────────────────────────────────────────────────────┐
│                        CHESSIDEAS MVP                            │
└─────────────────────────────────────────────────────────────────┘

                    ┌──────────────────────┐
                    │   App.tsx (Router)   │
                    └──────────────────────┘
                             │
         ────────────────────┼────────────────────
         │                   │                   │
    ┌─────────┐     ┌──────────────┐     ┌──────────┐
    │Onboarding│    │GameList View │    │Profile   │
    │          │    │              │    │View      │
    └─────────┘    └──────────────┘     └──────────┘
         │               │
         │           ┌─────────────────────────┐
         │           │  Game Detail View       │
         │           │  + CriticalMoment List  │
         └──────┐────┴─────────────────────────┘
                │
    ┌───────────┴────────────────┐
    │                            │
 ┌──────────────┐         ┌──────────────┐
 │Replay Mode   │         │ Retry Mode   │
 │              │         │              │
 │ StepThrough  │         │ Practice &   │
 │ Commentary   │         │ Hint/Check   │
 └──────┬───────┘         └──────┬───────┘
        │                        │
        └────────────┬───────────┘
                     │
            ┌────────────────░───────────┐
            │                            │
    ┌───────────────┐         ┌─────────────────┐
    │Board Component│         │Chess Logic      │
    │(react-        │         │  - chess.js     │
    │chessboard)    │         │  - PGN parse    │
    └───────┬───────┘         │  - Move valid   │
            │                 └─────────────────┘
    ┌───────┴─────────────────────────────────────┐
    │                                             │
┌──────────────┐   ┌──────────────┐   ┌────────────┐
│Game Library  │   │Game Analysis │   │Session     │
│              │   │              │   │History     │
│load/save     │   │critical      │   │            │
│games         │   │moments       │   │save/load   │
└──────┬───────┘   └──────┬───────┘   │sessions    │
       │                  │           └────┬───────┘
       └──────────────────┼────────────────┘
                          │
          ┌───────────────┴────────────────┐
          │                                │
    ┌─────────────┐            ┌───────────────────┐
    │localStorage │            │Lichess API        │
    │             │            │  - fetch games    │
    │Game Data    │            │  - validate PGN   │
    │Sessions     │            │  - eval swings    │
    └─────────────┘            └───────────────────┘
                                      (Optional)

                         ┌──────────────────┐
                         │Gemini API        │
                         │  - explanations  │
                         │  - summaries     │
                         └──────────────────┘
                              (Optional)
```

---

## Current State vs. Target State

### CURRENT CODE (Pre-Refactor)
❌ **Drill-first model**: Generates random drills from a game pool
❌ **Complex scheduling**: SM-2 spaced repetition (not in MVP scope)
❌ **Multi-mode drill generation**: 5 different drill types (CRITICAL_POSITION, RANDOM_MOMENT, etc.)
❌ **Skill tracking**: User profile with mastery/confidence for each theme
❌ **Chess.com support**: Exists in code (should be Phase 1 only)
❌ **Coach response schema**: Focuses on drill feedback (not game review)
❌ **Learning loop**: Existing DrillPlayer expects dense coaching interaction

### TARGET STATE (MVP)
✅ **Game review first**: User imports games, selects one, sees critical moments
✅ **Two simple modes**: Replay (step through) and Retry (practice)
✅ **Session history only**: Track which games reviewed, when
✅ **Lichess-only import**: Clean, single-source
✅ **Simple explanations**: Why moment mattered, what went wrong, one better move
✅ **Local storage only**: No backend, no user accounts
✅ **Lean component tree**: GameDetail → Replay/Retry, not Game → Mode Selection → Drill

### Migration Strategy
1. **Keep** existing services where possible (persistence, scheduler, logger)
2. **Archive** drill-related code (analysisService, skillService, learningLoop) in separate branch
3. **New** gameLibrary, gameAnalysis, replaySession, retrySession services
4. **New** game list UI, game detail UI, replay/retry mode components
5. **Update** App.tsx routing to game review flow
6. **Deprecate** MODE_SELECTION, TRAINING views; add GAME_LIST, GAME_DETAIL views

---

## Scalability Notes for Future Phases

### Phase 1 (Backend Persistence)
- Add `syncService.ts` to upload/download games + sessions to backend
- Add backend schema migration (game.id → backend ID mapping)
- Add conflict resolution if offline edits happen

### Phase 2 (Analytics)
- Add `playerAnalytics.ts` to summarize patterns across games
- Add parent/coach view with aggregated insights
- Query session history to find weak themes

### Phase 3 (OCR)
- Add `ocrService.ts` to parse scoresheets
- Extend ChessGame with tournamentMetadata

### Phase 4 (Sparring)
- Add `playerStudy.ts` to learn from other players' games
- Add `sparringEngine.ts` for alter-ego position generation
- Add `repertoireBuilder.ts` for opening tracking

