# Code Inventory: Current State

This document lists every major file in the repo and what it currently does. Use as reference for auditing before refactoring.

## Root Files

| File | Current Purpose | Status for MVP |
|------|-----------------|----------------|
| `App.tsx` | Main router; handles view state (ONBOARDING → MODE_SELECTION → TRAINING); manages user profile, games, drills, schedules; orchestrates imports and training sessions | **Refactor**: Rewrite router for game review flow (ONBOARDING → GAME_LIST → GAME_DETAIL → REPLAY/RETRY) |
| `types.ts` | Type definitions: Theme, TrainingMode, SkillState, UserProfile, ChessGame, Drill, DrillSchedule, CoachResponse, etc. | **Keep + Update**: Remove drill-specific types, add ReviewedSession, CriticalMoment types |
| `constants.ts` | APP_NAME, THEME_COLORS, demo PGNs (Anderssen, Morphy, Fischer, Kasparov), schedule settings | **Keep**: Keep demo PGNs, colors; remove drill-specific settings |
| `index.tsx` | React root, renders App into DOM | **Keep**: No changes |
| `index.html` | HTML entry point | **Keep**: No changes |
| `package.json` | Dependencies (React, chess.js, react-chessboard, Tailwind, TypeScript, Vite, Gemini) | **Keep**: No changes for MVP |
| `tsconfig.json` | TypeScript config | **Keep**: No changes |
| `vite.config.ts` | Vite build config | **Keep**: No changes |
| `eslint.config.js` | ESLint rules | **Keep**: No changes |

---

## Components

| File | Current Purpose | Status for MVP |
|------|-----------------|----------------|
| `components/Board.tsx` | React wrapper around react-chessboard; displays current FEN, handles piece drops, shows highlights | **Keep**: Already works well for both replay and retry modes |
| `components/Board.tsx.backup` | Backup of Board component | **Delete**: Remove after MVP stabilizes |
| `components/Dashboard.tsx` | Shows user profile, skill summary, game filters (by time control), trains button; lists recent drills | **Refactor**: Replace with GameList (shows recent imported games, not drills); add game metadata display |
| `components/DrillPlayer.tsx` | Full drill interaction: loads FEN, accepts moves, validates against solution, calls AI coach, tracks outcome, updates schedule | **Archive**: Save in separate branch; not needed for MVP replay/retry |
| `components/DrillPlayer.tsx.backup3` | Backup of DrillPlayer | **Delete**: Remove after archiving |

---

## Services

| File | Current Purpose | Status for MVP |
|------|-----------------|----------------|
| `services/analysisService.ts` | Generates drills from game pool using 5 modes (CRITICAL_POSITION, RANDOM_MOMENT, START_FROM_MOVE, ENDGAME_FINISH); picks random game, extracts FEN, generates goal/solution; includes cleanPgn() utility | **Archive**: Save logic for Phase 1; for MVP, create new `gameAnalysis.ts` to identify 3-5 critical moments per game |
| `services/scheduler.ts` | SM-2 spaced repetition scheduler; maps outcomes to grades; calculates next review date and ease factor | **Archive**: Save for Phase 1+ (not MVP); might reuse in Phase 2 for analytics |
| `services/skillService.ts` | Creates initial skill profile; updates mastery/confidence/streak based on drill outcome | **Archive**: Not needed for MVP; consider for Phase 2 analytics |
| `services/learningLoop.ts` | Evaluates drill attempts; maps outcomes to skill deltas; decides if theme should be locked (tilt prevention) | **Archive**: Not needed for MVP |
| `services/geminiService.ts` | Calls Gemini API to generate CoachResponse (observation, explanation, ruleOfThumb, verdict) given drill context | **Keep + Adapt**: Use for AI explanations in replay/retry modes (optional, graceful fallback) |
| `services/persistence.ts` | Safe localStorage wrapper; loads/saves user profile, games, drills, schedules, time control prefs; clears all | **Keep + Extend**: Add ReviewedSession save/load; rename keys to reflect game review model |
| `services/lichessService.ts` | Fetches user's recent games from Lichess API; normalizes speed to TimeControl; handles errors, rate limits, 404s | **Keep**: Reuse for MVP import (no changes needed) |
| `services/chesscomService.ts` | Fetches user's games from Chess.com API; normalizes format to ChessGame. | **Archive**: Not MVP; save for Phase 1 |
| `services/logger.ts` | Simple event logger; stores logs in array; `logEvent(name, data, userId)` records with timestamp | **Keep**: Useful for debugging and analytics later |

---

## Supporting Files

| File | Current Purpose | Status for MVP |
|------|-----------------|----------------|
| `metadata.json` | (Unknown—check if used) | **Investigate**: Likely unused; remove if not critical |
| `README.md` | Project overview (outdated) | **Rewrite**: Reflect new MVP vision |
| `AGENTS.md` (root) | (Legacy or unknown) | **Review + Rewrite**: Should become rules for future AI work |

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

