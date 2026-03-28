# Development Rules for Chessideas (AI Agents)

## Core Principles

1. **Read docs first** before starting any task
2. **Audit current code** before editing (check [docs/inventory.md](./docs/inventory.md))
3. **No duplicate modules** - check if service/component already exists
4. **No speculative features** - only build what's in the active phase
5. **Docs are source of truth** - code must match [docs/architecture.md](./docs/architecture.md)
6. **Simple first** - prefer fewer lines, clear logic, obvious flow

---

## Before You Start

### Read These Files (In Order)
1. [docs/mvp-scope.md](./docs/mvp-scope.md) — MVP user flow, features, out-of-scope
2. [docs/architecture.md](./docs/architecture.md) — Module specs, system diagram
3. [docs/inventory.md](./docs/inventory.md) — Current code audit; what to keep/refactor/archive
4. This file (AGENTS.md) — Your working rules

### Know the Current State
- Is the feature in progress, completed, or not started?
- What modules already exist? What are they doing?
- Are there backups or deprecated files to clean up?
- Query [docs/inventory.md](./docs/inventory.md) for this info.

---

## MVP Phase Rules

### What You Can Build
- ✅ Lichess game import (already working)
- ✅ Game list UI (replaces drill list)
- ✅ Critical moment identification (new service)
- ✅ Replay mode (new component + service)
- ✅ Retry mode (new component + service)
- ✅ Session history tracking (new service)
- ✅ AI explanations via Gemini (optional, graceful fallback)

### What You CANNOT Build
- ❌ Chess.com import (Phase 1)
- ❌ Spaced repetition scheduling improvements (archive existing; Phase 2+ only)
- ❌ Skill/mastery tracking (archive existing; Phase 2+ only)
- ❌ Parent dashboards (Phase 2)
- ❌ Coach notes UI (Phase 2)
- ❌ OCR / scoresheet scanning (Phase 3)
- ❌ New drill modes or training paradigms (use archived code if needed)

### What You Must NOT Do
- ❌ Delete drill-related code without archiving to branch first
- ❌ Refactor persistence.ts without coordinating state saves
- ❌ Add new required dependencies without reviewing package.json first
- ❌ Change types.ts without updating both App.tsx and all related services
- ❌ Create similarly-named functions (e.g., don't create second `generateDrill` function)

---

## Code Audit Checklist

**Before editing ANY file:**

1. **Identify the file** in [docs/inventory.md](./docs/inventory.md)
2. **Check its status**:
   - Keep as-is?
   - Refactor?
   - Archive?
   - New?
3. **Understand its dependencies**:
   - What services does it call?
   - What data flows in/out?
   - Are there backups or related files?
4. **Check for conflicts**:
   - Does similar functionality exist elsewhere?
   - Are there name collisions?
5. **Read the code**:
   - What's the current implementation?
   - Any TODOs or known issues?
6. **Plan your changes**:
   - Minimal edits for existing code
   - New files for new features
   - Archive old code, never delete

---

## Architecture Alignment

### Modules MUST NOT Duplicate

Each module should own one responsibility:

| Module | Responsibility | Location |
|--------|-----------------|----------|
| Game Library | Fetch, store, query games | `services/gameLibrary.ts` |
| Game Analysis | Identify critical moments | `services/gameAnalysis.ts` |
| Replay Session | Step through game | `services/replaySession.ts` |
| Retry Session | Practice continuation | `services/retrySession.ts` |
| Session History | Track reviewed sessions | `services/sessionHistory.ts` |
| Persistence | Save/load to localStorage | `services/persistence.ts` |
| Lichess API | Fetch games from Lichess | `services/lichessService.ts` |
| AI Commentary | Generate explanations | `services/aiCommentary.ts` |
| UI: Board | Display chess board | `components/Board.tsx` |
| UI: Game List | Show all games | `components/GameListView.tsx` |
| UI: Game Detail | Show game + moments | `components/GameDetailView.tsx` |
| UI: Replay Mode | Replay interaction | `components/ReplayMode.tsx` |
| UI: Retry Mode | Retry interaction | `components/RetryMode.tsx` |

**If you're tempted to add logic to two places, create a shared service instead.**

### Data Flow Hierarchy

```
App.tsx (main state, routing)
  ↓
GameListView, GameDetailView, ReplayMode, RetryMode (UI components)
  ↓
gameLibrary, gameAnalysis, replaySession, retrySession, sessionHistory (services)
  ↓
persistence (reads/writes localStorage)
  ↓
chess.js, Lichess API, Gemini API (external)
```

**Data flows downward. Services don't call components. UI components don't duplicate service logic.**

---

## Type Safety Rules

### NO `any` Types
```typescript
// ❌ BAD
const result: any = JSON.parse(data);

// ✅ GOOD
interface ParsedResult { /* ... */ }
const result: ParsedResult = JSON.parse(data);
```

### Clear Interfaces
```typescript
// ❌ BAD
interface Move {
  data: any;
  info?: string;
}

// ✅ GOOD
interface Move {
  san: string;     // e.g., "Nf3"
  fen: string;     // Updated board state
  commentary?: string; // Explanation for the move
}
```

### Service Exports

```typescript
// ✅ GOOD: Export instances, not classes
export const gameLibrary = {
  fetchGamesByUsername: async (...) => { ... },
  getGameById: (...) => { ... }
};

export const persistence = {
  saveGames: (...) => { ... },
  loadGames: (...) => { ... }
};
```

---

## Error Handling Rules

### Never Silent Failures
```typescript
// ❌ BAD
try {
  const data = JSON.parse(input);
} catch (e) {
  // Silent failure—bad!
}

// ✅ GOOD
try {
  const data = JSON.parse(input);
} catch (e) {
  console.error('[Service] Failed to parse:', e);
  return fallbackValue;
}
```

### Graceful Degradation
```typescript
// ✅ GOOD: AI is optional
const explanation = await generateCoachResponse(drill, move).catch(e => {
  console.warn('[AI] Unavailable:', e);
  return defaultExplanation;
});
```

### User-Facing Errors
```typescript
// ✅ GOOD: User sees clear message
try {
  const games = await fetchRecentGames(username);
} catch (e) {
  if (e.message.includes('404')) {
    showToast(`User "${username}" not found on Lichess`, 'error');
  } else {
    showToast('Network error. Please try again.', 'error');
  }
}
```

---

## Naming Conventions

### Functions
- Prefix with verb: `fetch*`, `parse*`, `identify*`, `generate*`
- Example: `fetchGamesByUsername`, `identifyCriticalMoments`, `parseGameList`

### Services
- Suffix with `Service` or describe noun: `gameLibrary`, `persistence`, `aiCommentary`
- Example: `gameLibrary.ts`, `replaySession.ts`, `sessionHistory.ts`

### Components
- PascalCase, descriptive: `GameListView`, `ReplayMode`, `GameDetailView`
- Example: `ReplayMode.tsx`, `GameListView.tsx`

### Constants
- UPPER_CASE: `APP_NAME`, `DEFAULT_TIMEOUT_MS`

### Interfaces
- PascalCase, descriptive: `ChessGame`, `CriticalMoment`, `ReviewedSession`

### Variables & Functions
- camelCase: `userProfile`, `handleImport`, `isGameValid`

---

## Git & Version Control

### Commit Messages
- Use imperative mood: "Add game import", not "Added game import"
- Reference docs if major: "Add game analysis service per docs/architecture.md"
- Example: `Add GameListView component for MVP game selection`

### Branches
- Feature branches: `feature/game-analysis`
- Documentation: `docs/update-inventory`
- Experimental (archive): `archive/drill-scheduling`

### Archive Strategy (Before Deleting Code)
```bash
git checkout -b archive/drill-scheduling
# Commit draft state with message explaining rationale
git push origin archive/drill-scheduling
# Now safe to delete from main
```

---

## Testing & Validation

### Before Submitting
- [ ] App runs without console errors
- [ ] Demo mode works (username: demo)
- [ ] Real Lichess import works (try public account)
- [ ] Game list displays metadata correctly
- [ ] Board renders correctly
- [ ] No TypeScript errors
- [ ] Types imported/exported correctly

### Manual Testing Checklist
```
[ ] Onboarding: demo mode
[ ] Onboarding: Lichess import
[ ] Game list: shows 5+ games
[ ] Game detail: identifies critical moments
[ ] Replay mode: step forward/backward
[ ] Retry mode: make moves, get hints
[ ] Mobile: board responsive
[ ] Focus: all controls keyboard-accessible
[ ] Persistence: data survives refresh
```

---

## Documentation Updates

### When to Update Docs
1. **New service created** → Add to [docs/inventory.md](./docs/inventory.md)
2. **MVP architecture changes** → Update [docs/architecture.md](./docs/architecture.md) with new module
3. **Data model changes** → Update types.ts comments & [docs/inventory.md](./docs/inventory.md) "Data Model Evolution"
4. **Code audit needed** → Check [docs/inventory.md](./docs/inventory.md) for current status

### How to Update
- Be factual (describe what code ACTUALLY does)
- Keep entries short
- One sentence per file
- Link to files when possible
- Include status: Keep, Refactor, Archive, New

---

## Common Patterns

### Adding a New MVP Service

```typescript
// 1. Create file
// services/gameAnalysis.ts

// 2. Export instance
export const gameAnalysis = {
  // 3. Add typed methods
  identifyCriticalMoments: (pgn: string): CriticalMoment[] => {
    // 4. Use chess.js for logic
    const chess = new Chess();
    chess.loadPgn(pgn);
    // 5. Return typed result
    return moments;
  }
};

// 4. Update App.tsx imports
import { gameAnalysis } from './services/gameAnalysis';

// 5. Use in component
const moments = gameAnalysis.identifyCriticalMoments(selectedGame.pgn);

// 6. Update docs/inventory.md
// | services/gameAnalysis.ts | Identifies 3-5 critical moments per game (eval swings, tactics) | **New**: MVP critical moment detection |
```

### Handling Optional AI

```typescript
// ✅ GOOD: Graceful fallback
async function getExplanation(data: Data): Promise<string> {
  try {
    const ai = await generateCoachResponse(data);
    return ai.explanation;
  } catch (error) {
    console.warn('[AI] Unavailable, using default', error);
    return defaultExplanation(data);
  }
}
```

### Extending Persistence

```typescript
// ✅ GOOD: Add new persistence key
const STORAGE_KEYS = {
  // ... existing
  REVIEWED_SESSIONS: 'chessideas_reviewed_sessions'
};

export const persistence = {
  // ... existing
  saveSessions: (sessions: ReviewedSession[]) => {
    try {
      localStorage.setItem(STORAGE_KEYS.REVIEWED_SESSIONS, JSON.stringify(sessions));
    } catch (e) {
      console.warn('[Persistence] Failed to save sessions', e);
    }
  },
  loadSessions: (): ReviewedSession[] => {
    return safeParse(STORAGE_KEYS.REVIEWED_SESSIONS, []);
  }
};
```

---

## Phase Advancement Rules

### When MVP → Phase 1
- [ ] All MVP features work and are documented
- [ ] Code audit complete; no deprecated files in main
- [ ] All tests pass
- [ ] Commit message: "Freeze MVP at commit [hash]"
- [ ] Create branch `archive/pre-phase-1` to preserve state
- [ ] Update docs/phases.md with Phase 1 start date

### When Transitioning Between Phases
- [ ] Read new phase section in [docs/phases.md](./docs/phases.md)
- [ ] Update [docs/architecture.md](./docs/architecture.md) with new modules
- [ ] Add feature flags for non-active features
- [ ] Archive old code (don't delete)
- [ ] Update AGENTS.md with new phase rules

---

## Breaking the Rules

If you find yourself wanting to break a rule, **ask first**:

1. **Is this feature** actually in the active phase?
2. **Is there** a duplicate module I'm duplicating from?
3. **Should this** be documented differently?
4. **Does the docs** say NOT to do this, but I think we should?

If answers suggest the rule is wrong, file an issue or update AGENTS.md (with reasoning).

---

## Quick Reference

| Task | File to Check |
|------|----------------|
| What can I build? | [docs/mvp-scope.md](./docs/mvp-scope.md) |
| Where do I put it? | [docs/architecture.md](./docs/architecture.md) |
| What's the current state? | [docs/inventory.md](./docs/inventory.md) |
| What rules apply? | This file (AGENTS.md) |
| Naming conventions? | This file (AGENTS.md) section "Naming Conventions" |
| Error handling? | This file (AGENTS.md) section "Error Handling Rules" |

---

**Remember: Simple, typed, documented code. Read docs first. Archive, never delete.**
- **Service pattern**: Export instances, not classes
- **Component naming**: PascalCase for files, camelCase for instances
- **Type safety**: No `any`, detailed JSDoc on interfaces
- **Styling**: Tailwind utilities, slate-950/cyan-500 color scheme

## ANTI-PATTERNS (THIS PROJECT)
- NEVER use `any` types - always proper TypeScript
- NEVER silent error handling - always log and fallback
- NEVER direct DOM manipulation - use React state
- NEVER global state without persistence layer
- NEVER console.log in production code
- NEVER empty catch blocks

## UNIQUE STYLES
- **Safe parsing**: All localStorage wrapped in try-catch with fallbacks
- **Prefixed logging**: `[Module]` format for all console output
- **Demo data**: Built-in chess games for testing without API calls
- **SM-2 scheduling**: Custom spaced repetition implementation
- **PGN cleaning**: Regex-based PGN normalization before parsing

## COMMANDS
```bash
npm run dev      # Development server (port 3000)
npm run build    # Production build to dist/
npm run preview  # Serve production build
```

## NOTES
- Set GEMINI_API_KEY in .env.local for AI features
- No testing/linting frameworks configured yet
- Demo mode available with username 'demo'
- Chess.js library for game logic, react-chessboard for UI