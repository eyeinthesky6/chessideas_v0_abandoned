# Code Inventory: Current State

This document lists every major file in the repo and what it currently does. Use as reference for auditing before refactoring.

## Root Files

| File | Current Purpose | Status for MVP |
|------|-----------------|----------------|
| `App.tsx` | Main router; handles view state (ONBOARDING → GAME_LIST → GAME_DETAIL → REPLAY/RETRY); uses hooks for state management; orchestrates game imports | **Complete**: Refactored to game review flow; uses useGameLibrary, usePersistence, useReplaySession, useRetrySession |
| `types.ts` | Schema-backed type imports + UI-only types (LinkedAccount, View, ToastMessage) | **Updated**: Now imports core types from schemas; keeps only UI-specific types |
| `constants.ts` | APP_NAME, THEME_COLORS, demo PGNs (Anderssen, Morphy, Fischer, Kasparov), schedule settings | **Keep**: Keep demo PGNs, colors; remove drill-specific settings |
| `index.tsx` | React root, renders App into DOM | **Keep**: No changes |
| `index.html` | HTML entry point | **Updated**: Removed Tailwind CDN; now uses proper Tailwind build setup |
| `tailwind.config.js` | Tailwind CSS configuration | **New**: Proper Tailwind setup replacing CDN |
| `postcss.config.js` | PostCSS configuration for Tailwind | **New**: Required for Tailwind processing |
| `src/index.css` | Main CSS file with Tailwind directives | **New**: Imports Tailwind base/components/utilities |
| `package.json` | Dependencies (React, chess.js, react-chessboard, Tailwind, TypeScript, Vite) | **Updated**: Removed @google/genai dependency during cleanup |
| `tsconfig.json` | TypeScript config | **Keep**: No changes |
| `vite.config.ts` | Vite build config | **Keep**: No changes |
| `eslint.config.js` | ESLint rules | **Keep**: No changes |

---

## Schemas (NEW - MVP Validation Layer)

| File | Current Purpose | Status for MVP |
|------|-----------------|----------------|
| `schemas/gameSchemas.ts` | Zod runtime validation for ChessGame, GameMetadata, TimeControl; validates Lichess API responses before storage | **New**: 180 lines; exports validationFunctions (validateLichessGame, validateGameBatch, tryParseChessGame); used by usePersistence hook |
| `schemas/sessionSchemas.ts` | Zod runtime validation for CriticalMoment, ReplaySessionState, RetrySessionState, ReviewedSession, MoveResult, Hint | **New**: 220 lines; exports batch validators and safe parsers; used by hook initialization |
| `schemas/commentarySchemas.ts` | Zod runtime validation for CoachCommentary, AIResponse; factory function for default commentary when AI unavailable | **New**: 80 lines; provides fallback generation for retry/replay sessions |

---

## Hooks (NEW - MVP State Management Layer)

| File | Current Purpose | Status for MVP |
|------|-----------------|----------------|
| `hooks/usePersistence.ts` | React hook for centralized localStorage access with Zod validation; owns loadGames, saveGames, loadSessions, saveSessions, repairData | **New**: 170 lines; validates data on load/save; replaces direct persistence.ts calls from components |
| `hooks/useGameLibrary.ts` | React hook for game import orchestration, filtering, sorting; integrates usePersistence; tracks loading/error state | **New**: 130 lines; exports importGames(), games[], getGameById(), gameCount; used by App.tsx for game management |
| `hooks/useReplaySession.ts` | React hook for read-only replay session state; manages move stepping, FEN calculation, commentary tracking | **New**: 200 lines; exports stepForward, stepBackward, jumpToMove, currentFen; used by ReplayMode component |
| `hooks/useRetrySession.ts` | React hook for interactive retry session; move validation with chess.js (never crashes); compares to original game; hint system | **New**: 230 lines; exports makeMove (always returns MoveResult), legalMoves, getHint; used by RetryMode component |

---

## Components

| File | Current Purpose | Status for MVP |
|------|-----------------|----------------|
| `components/Board.tsx` | React wrapper around react-chessboard; displays current FEN, handles piece drops, shows highlights | **Keep**: Already works well for both replay and retry modes |
| `components/Board.tsx.backup` | Backup of Board component | **Delete**: No longer needed; MVP uses Board.tsx directly |
| `components/ReplayMode.tsx` | Replay session UI; wraps useReplaySession hook; shows board, move list, forward/back/jump controls | **New**: MVP interaction for viewing game moves with commentary |
| `components/RetryMode.tsx` | Retry session UI; wraps useRetrySession hook; allows player moves, validates against chess rules, shows hints | **New**: MVP interaction for practicing continuation from critical moment |

---

## Services

| File | Current Purpose | Status for MVP |
|------|-----------------|----------------|
| `services/gameAnalysis.ts` | Identifies 3-5 critical moments per game (eval swings, tactical motifs); delegates to hooks layer | **New**: MVP service for critical moment detection; used by App.tsx RETRY_MODE view |
| `services/analysisService.ts` | Generates drills from game pool using 5 modes (CRITICAL_POSITION, RANDOM_MOMENT, etc.); includes cleanPgn() utility | **Archive**: Saved for Phase 1; not used in MVP flows |
| `services/scheduler.ts` | SM-2 spaced repetition scheduler; maps outcomes to grades; calculates next review date and ease factor | **Archive**: Saved for Phase 1+ (not MVP); might reuse in Phase 2 for analytics |
| `services/skillService.ts` | Creates initial skill profile; updates mastery/confidence/streak based on drill outcome | **Archive**: Not needed for MVP; consider for Phase 2 analytics |
| `services/learningLoop.ts` | Evaluates drill attempts; maps outcomes to skill deltas; decides if theme should be locked (tilt prevention) | **Archive**: Not needed for MVP |
| `services/geminiService.ts` | Calls Gemini API to generate CoachResponse (observation, explanation, ruleOfThumb, verdict); optional graceful fallback for commentary | **Archived**: Moved to archive/experimental/ - not used in MVP game review flow |
| `services/persistence.ts` | Safe localStorage wrapper; loads/saves user profile, games, drills, schedules; clears all; now wrapped by usePersistence hook | **Keep**: Unchanged; usePersistence hook adds Zod validation layer |
| `services/lichessService.ts` | Fetches user's recent games from Lichess API; normalizes speed to TimeControl; handles errors, rate limits, 404s | **Keep**: Reused by useGameLibrary hook; no changes needed |
| `services/chesscomService.ts` | Fetches user's games from Chess.com API; normalizes format to ChessGame. | **Archive**: Not MVP; save for Phase 1; blocked by scope rules |
| `services/logger.ts` | Simple event logger; stores logs in array; `logEvent(name, data, userId)` records with timestamp | **Keep**: Useful for debugging and analytics later |

---

## Supporting Files

| File | Current Purpose | Status for MVP |
|------|-----------------|----------------|
| `__tests__/schemas.test.ts` | Zod schema validation tests; 15+ test cases for game/session/commentary parsing | **New**: Regression protection for data contracts |
| `__tests__/chessLogic.test.ts` | Chess.js logic tests; 10+ test cases for PGN parsing, FEN generation, move validation (Anderssen game) | **New**: Regression protection for board state logic |
| `metadata.json` | (Unknown—check if used) | **Investigate**: Likely unused; keep for now |
| `README.md` | Project overview (outdated) | **Update**: Reflect new MVP vision (game review, Lichess import) |
| `AGENTS.md` (root) | Development rules for AI agents; MVP scope, architecture alignment, type safety rules | **Updated**: Reflects PHASES A-D completion; cleanup rules for Phase E |

---

## Data Model Evolution

### Current Model (Drill-First)
```
UserProfile
  ├─ id, username, accounts
  ├─ rating
  └─ skills: { Theme → SkillState }
       └─ mastery, confidence, streak, lastPracticed

ChessGame
  ├─ id, white, black, pgn, date, result
  ├─ source (lichess | chesscom)
  ├─ timeControl, rated

Drill (Generated from a game)
  ├─ id, sourceGameId
  ├─ fen, theme, goal, solutionSan
  ├─ difficulty, explanation

DrillSchedule (SM-2 tracking)
  ├─ drillId, nextDueAt, interval
  ├─ repetition, easeFactor
```

### Target Model (Game Review MVP)
```
UserProfile (Minimal)
  ├─ id, username
  └─ linkedAccounts: LinkedAccount[]

LinkedAccount
  ├─ provider (lichess | chesscom)
  ├─ username
  └─ lastSyncAt

ChessGame (Same as before)
  ├─ id, white, black, pgn, date, result
  ├─ source, timeControl, rated

CriticalMoment (NEW)
  ├─ id, gameId, moveNumber, fen
  ├─ reason (eval_swing | missed_tactic | ...)
  ├─ description, consequence

ReviewedSession (NEW)
  ├─ id, gameId, criticalMomentId
  ├─ mode (replay | retry)
  ├─ timestamp, durationMs
  ├─ playerMoves, outcome
```

---

## Import/Export Flow

### Current (Drill-First)
```
Onboarding (username input)
  ↓
fetchRecentGames() or getDemoGames()
  ↓
Store to state + localStorage
  ↓
MODE_SELECTION (pick drill type)
  ↓
generateDrillFromMode() (random game, extract FEN)
  ↓
DrillPlayer (validate moves, track schedule, update skill)
  ↓
Dashboard (show drills to revisit)
```

### Target (Game Review MVP)
```
Onboarding (username input)
  ↓
fetchRecentGames() or getDemoGames()
  ↓
Store to state + localStorage
  ↓
GAME_LIST (show all imported games, sorted by date)
  ↓
Select game → GAME_DETAIL
  ↓
identifyCriticalMoments() (analyze PGN, find 3-5 moments)
  ↓
Select moment → REPLAY_MODE or RETRY_MODE
  ↓
Save ReviewedSession to history
  ↓
Can review history or select another game
```

---

## Recommendations for Refactoring

### Keep As-Is
- ✅ `Board.tsx` (already generic enough)
- ✅ `persistence.ts` (just extend with new keys)
- ✅ `lichessService.ts` (API logic is solid)
- ✅ `logger.ts` (useful for MVP debugging)
- ✅ `types.ts` + `constants.ts` (update, don't rewrite)
- ✅ `index.html`, `index.tsx`, build config

### Refactor
- 🔄 `App.tsx` → New routing for game review flow
- 🔄 `Dashboard.tsx` → GameListView (show imported games)
- 🔄 `types.ts` → Remove drill types, add ReviewedSession + CriticalMoment

### Archive (Keep in Separate Branch)
- 📦 `analysisService.ts` (drill generation)
- 📦 `scheduler.ts` (SM-2 scheduling)
- 📦 `skillService.ts` (skill tracking)
- 📦 `learningLoop.ts` (drill evaluation)
- 📦 `DrillPlayer.tsx` (drill UI)
- 📦 `chesscomService.ts` (Chess.com import)

### Create (New MVP Features)
- ✨ `services/gameAnalysis.ts` → Identify critical moments
- ✨ `services/replaySession.ts` → Step through game
- ✨ `services/retrySession.ts` → Practice from position
- ✨ `services/sessionHistory.ts` → Track reviewed sessions
- ✨ `components/GameListView.tsx` → List imported games
- ✨ `components/GameDetailView.tsx` → Show game + critical moments + mode choice
- ✨ `components/ReplayMode.tsx` → Step through moves with commentary
- ✨ `components/RetryMode.tsx` → Practice continuation

### Delete
- ❌ `Board.tsx.backup` (after stabilizing)
- ❌ `DrillPlayer.tsx.backup3` (after archiving)
- ❌ `metadata.json` (if truly unused)

---

## Implementation Summary (PHASES A-D Complete)

### New MVP Architecture
```
App.tsx (game review router)
  ├─ useGameLibrary (import, filter, sort games)
  ├─ usePersistence (localStorage + Zod validation)
  ├─ useReplaySession (read-only stepping)
  └─ useRetrySession (interactive validation)
       ↓
  ReplayMode / RetryMode (UI components)
       ↓
  services/gameAnalysis (critical moment detection)
  services/geminiService (optional AI explanations)
  services/lichessService (game import)
  services/persistence (localStorage access)
```

### Files Created (PHASES A-D)
- ✅ `schemas/gameSchemas.ts` (180 lines, Zod validation for games)
- ✅ `schemas/sessionSchemas.ts` (220 lines, Zod validation for sessions)  
- ✅ `schemas/commentarySchemas.ts` (80 lines, Zod validation for commentary)
- ✅ `hooks/usePersistence.ts` (170 lines, localStorage + Zod)
- ✅ `hooks/useGameLibrary.ts` (130 lines, game orchestration)
- ✅ `hooks/useReplaySession.ts` (200 lines, replay state)
- ✅ `hooks/useRetrySession.ts` (230 lines, interactive practice)
- ✅ `__tests__/schemas.test.ts` (200 lines, 15+ validation tests)
- ✅ `__tests__/chessLogic.test.ts` (150 lines, 10+ chess logic tests)
- ✅ `App.tsx` (refactored to use hooks)

### Build Status
- ✅ TypeScript compilation: PASSING (124 modules)
- ✅ No breaking changes to existing APIs
- ✅ All hook dependencies properly tracked
- ✅ No circular imports

### Files to Archive (PHASE E)
- 📦 `services/analysisService.ts` (drill generation; keep for Phase 1)
- 📦 `services/scheduler.ts` (SM-2 scheduling; keep for Phase 1+)
- 📦 `services/skillService.ts` (skill tracking; keep for Phase 2)
- 📦 `services/learningLoop.ts` (drill evaluation; keep for Phase 1+)
- 📦 `services/chesscomService.ts` (Chess.com import; blocked by scope)
- 📦 `components/DrillPlayer.tsx` (drill UI; keep for Phase 1)
- 📦 `components/Dashboard.tsx` (drill dashboard; replaced by game list)

**Archive Strategy**: Create branch `archive/drill-first` before Phase 1 if needed.

