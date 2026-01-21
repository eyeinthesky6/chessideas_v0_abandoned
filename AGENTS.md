# CHESSIDEAS KNOWLEDGE BASE

**Generated:** 2025-01-21
**Commit:** 673f75c
**Branch:** main

## OVERVIEW
React/TypeScript chess training app using Vite, Tailwind, and local storage. AI-powered tactical drills with spaced repetition.

## STRUCTURE
```
chessideas/
├── components/     # React UI components
├── services/       # Business logic & external APIs
├── types.ts        # TypeScript definitions
├── constants.ts    # App constants & demo data
├── App.tsx         # Main application
├── index.html      # Entry point
├── vite.config.ts  # Build configuration
└── tsconfig.json   # TypeScript configuration
```

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| Add component | `components/` | PascalCase, functional with hooks |
| Add service | `services/` | Export instances, not classes |
| Add type | `types.ts` | Detailed JSDoc comments |
| Add constant | `constants.ts` | UPPER_CASE naming |
| Chess logic | `services/analysisService.ts` | PGN parsing, position generation |
| User data | `services/persistence.ts` | Safe localStorage with fallbacks |
| Scheduling | `services/scheduler.ts` | SM-2 spaced repetition |

## CODE MAP

| Symbol | Type | Location | Role |
|--------|------|----------|------|
| Theme | enum | types.ts | Chess skill categories |
| TrainingMode | enum | enum | Drill generation modes |
| SkillState | interface | types.ts | User proficiency model |
| UserProfile | interface | types.ts | User account & skills |
| ChessGame | interface | types.ts | Game data structure |
| Drill | interface | types.ts | Training exercise |
| generateDrillFromMode | function | analysisService.ts | Core drill creation |
| scheduler | instance | scheduler.ts | Spaced repetition engine |
| persistence | object | persistence.ts | Data storage utilities |

## CONVENTIONS
- **Import order**: React → types → services → components → constants
- **Error handling**: try-catch with safe fallbacks, never silent failures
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