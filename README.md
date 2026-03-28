# Chessideas: Turn Your Games Into Learning Sessions

**Chessideas** is a digital chess coach that helps improving players review their online games and understand what went wrong—from critical blunders to missed opportunities.

## For Whom?

- **Children** learning chess who play online
- **Improving players** (1000–2000 rating) seeking structured feedback
- **Parents/Coaches** who want their students to review games independently

## Why Chessideas?

Existing tools show you engine evaluations and computer lines. Chessideas does something different:

1. **Finds the critical moments** where your game likely turned
2. **Explains what happened** in plain English (not engine-speak)
3. **Lets you replay** the game with commentary
4. **Lets you practice** a better continuation from key positions

No overwhelming lines. No abstract scores. Just understanding.

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation
```bash
git clone https://github.com/eyeinthesky6/chessideas.git
cd chessideas
npm install
```

### Development
```bash
npm run dev
```

Opens at `http://localhost:3000` (or Vite's default port).

### Production Build
```bash
npm run build
npm run preview
```

---

## MVP Features

```
1. Onboarding
   ├─ Enter Lichess username
   └─ Try demo mode

2. Game Library
   ├─ View all imported games
   ├─ See opponent, date, result, time control
   └─ Sort by date (newest first)

3. Game Review
   ├─ Select a game
   ├─ See 3–5 critical moments identified
   └─ Two modes available:
      ├─ REPLAY: Step through moves with commentary
      └─ RETRY: Practice a better continuation
         └─ Get hints or see suggested move

4. Session History
   ├─ Track which games reviewed
   ├─ Remember which moments studied
   └─ Local storage (no backend needed)
```

### What's NOT Included Yet

- Chess.com import (Phase 1)
- Advanced analytics (Phase 2)
- Paper scoresheet import (Phase 3)
- Studying other players (Phase 4)
- Backend persistence (Phase 1)
- Parent dashboards (Phase 2)

---

## Architecture

### Core Modules

| Module | Purpose |
|--------|---------|
| **Game Library** | Fetch & store games from Lichess |
| **Game Analysis** | Identify critical moments (eval swings, missed tactics) |
| **Replay Session** | Step through game with commentary |
| **Retry Session** | Practice continuation from critical position |
| **Session History** | Track reviewed games + moments |
| **AI Commentary** | Optional: Generate natural language explanations |
| **Local Persistence** | Save everything to browser localStorage |

See [docs/architecture.md](./docs/architecture.md) for full system diagram and module specs.

---

## Tech Stack

- **Frontend**: React 19 + TypeScript, Tailwind CSS
- **Chess Logic**: chess.js (parsing PGNs, validating moves)
- **UI Board**: react-chessboard
- **Build**: Vite 7
- **API Integration**: Lichess public API
- **Optional AI**: Google Gemini API (for explanations)
- **Data**: Browser localStorage (MVP only)

---

## Project Structure

```
chessideas/
├── components/         # React UI components
│   ├── Board.tsx                      # Chess board display
│   ├── Dashboard.tsx → GameList       # Game library view
│   ├── DrillPlayer.tsx (archive)      # Drill UI [archive for Phase 1+]
│   ├── ReplayMode.tsx                 # NEW: Replay interaction
│   └── RetryMode.tsx                  # NEW: Retry interaction
├── services/           # Business logic
│   ├── gameLibrary.ts                 # NEW: Fetch/store games
│   ├── gameAnalysis.ts                # NEW: Identify moments
│   ├── replaySession.ts               # NEW: Replay logic
│   ├── retrySession.ts                # NEW: Retry logic
│   ├── sessionHistory.ts              # NEW: Track sessions
│   ├── persistence.ts                 # Safe localStorage
│   ├── lichessService.ts              # Lichess API
│   ├── geminiService.ts               # AI explanations (optional)
│   ├── analysisService.ts (archive)   # Drill generation [archive]
│   ├── scheduler.ts (archive)         # SM-2 scheduling [archive]
│   └── logger.ts                      # Event logging
├── docs/
│   ├── mvp-scope.md                   # MVP definition
│   ├── phases.md                      # Road map (Phase 1–4)
│   ├── architecture.md                # System design & module specs
│   ├── design-system.md               # UI/UX guidelines
│   └── inventory.md                   # Current code audit
├── App.tsx                            # Main router & state
├── types.ts                           # Type definitions
├── constants.ts                       # App constants & demo data
├── package.json
├── tsconfig.json
├── vite.config.ts
└── index.html
```

---

## Configuration

### Environment Variables (Optional)

Create `.env.local` in the project root:

```env
# Google Gemini API key (optional for AI explanations)
VITE_GEMINI_API_KEY=your_key_here

# Lichess API (public, no key needed)
# Requests use standard CORS fetch
```

### Demo Mode

- Username: `demo`
- Loads 4 classic historical games (Anderssen, Morphy, Fischer, Kasparov)
- Works offline

---

## Usage

### Import Games
1. Click "Connect Lichess"
2. Enter your Lichess username
3. App fetches your 50 most recent games

### Review a Game
1. Select a game from the list
2. System identifies 3–5 critical moments
3. Choose a moment
4. Pick REPLAY or RETRY mode

### Replay Mode
- Step through moves one-by-one
- Read commentary for key moves
- Understand what happened and why

### Retry Mode
- Start from a critical position
- Make moves freely
- See if you can improve the outcome
- Get hints or see the better move

### View History
- Your reviewed sessions are saved locally
- Can review past sessions (coming later)

---

## Roadmap

### MVP (Done ✅)
- Lichess import
- Game library view
- Critical moment identification
- Replay & retry modes
- Local storage

### Phase 1: Multi-Platform & Backend
- Chess.com import
- Session history with cross-game weakness summaries
- Lightweight backend sync
- PDF export

### Phase 2: Player Analytics & Parent View
- Pattern analysis across games
- Parent progress tracking
- Smart drill suggestions
- Coach notes

### Phase 3: OCR & Tournament Tools
- Paper scoresheet scanning
- Tournament metadata extraction
- Opponent analysis
- Prep mode

### Phase 4: Study & Sparring
- Study other players' games
- Sparring against learned player styles
- Opening repertoire builder
- Alter-ego concepts

See [docs/phases.md](./docs/phases.md) for full details.

---

## Contributing

### Rules for AI-Assisted Development

**Before editing code:**
1. Read [docs/mvp-scope.md](./docs/mvp-scope.md), [docs/architecture.md](./docs/architecture.md), [docs/inventory.md](./docs/inventory.md)
2. Check current state vs. target state in [docs/inventory.md](./docs/inventory.md)
3. Audit related code before making changes

**While coding:**
- No duplicate modules or speculative features outside active phase
- Type-safe (no `any`)
- No silent error handling
- Update [docs/inventory.md](./docs/inventory.md) if adding/removing files

**After changes:**
- Test on both mobile and desktop
- Update docs if architecture changes
- Add comments on non-obvious logic

See [AGENTS.md](./AGENTS.md) for detailed AI development rules.

---

## Debugging & Support

### Demo Mode
- Loads sample games instantly (no internet needed)
- Find offline testing

### Local Storage
- All data saved to browser storage
- Clear all data: Settings → Reset All Data
- Export logs: Diagnostics panel (bottom-right bug icon)

### Common Issues

| Issue | Solution |
|-------|----------|
| "User not found" | Check Lichess username spelling; public account required |
| No games imported | Try different username or demo mode |
| Board not loading | Ensure react-chessboard is installed; check console errors |
| Slow UI | Browser storage may be full; clear cache or reset |

---

## Performance Notes

- App is client-side only (no backend calls for game data after import)
- PGN parsing via chess.js is fast (<100ms per game)
- localStorage limited to ~5–10MB per domain (plenty for 100+ games)
- Critical moment identification runs on-demand (not precomputed)

---

## License

MIT (or Apache 2.0—TBD)

---

## Contact & Feedback

- Report bugs: [GitHub Issues](https://github.com/eyeinthesky6/chessideas/issues)
- Suggest features: [GitHub Discussions](https://github.com/eyeinthesky6/chessideas/discussions)
- Email: [project maintainer]

---

## Credits & Acknowledgments

- **chess.js** for PGN parsing and game logic
- **react-chessboard** for the board UI
- **Lichess** for the open API
- **Google Gemini** for optional AI explanations
- Classic games from chess history (Anderssen, Morphy, Fischer, Kasparov)

---

**Built with ♟️ for chess learners everywhere.**
