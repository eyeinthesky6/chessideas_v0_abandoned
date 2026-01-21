# SERVICES KNOWLEDGE BASE

**Generated:** 2025-01-21

## OVERVIEW
Business logic layer with service instances. Handles chess analysis, scheduling, persistence, and external APIs.

## STRUCTURE
```
services/
├── analysisService.ts    # Chess position analysis & drill generation
├── scheduler.ts          # SM-2 spaced repetition algorithm
├── persistence.ts        # Local storage with safe parsing
├── skillService.ts       # User skill progression logic
├── logger.ts             # Event logging & debugging
├── lichessService.ts     # Lichess.org API integration
├── chesscomService.ts    # Chess.com API integration
├── geminiService.ts      # AI-powered analysis
└── learningLoop.ts       # Drill evaluation & skill updates
```

## WHERE TO LOOK
| Task | File | Notes |
|------|------|-------|
| Chess analysis | `analysisService.ts` | PGN parsing, FEN generation |
| Scheduling | `scheduler.ts` | SM-2 algorithm implementation |
| Data persistence | `persistence.ts` | Safe localStorage operations |
| Skill progression | `skillService.ts` | Mastery/confidence calculations |
| External APIs | `lichessService.ts`, `chesscomService.ts` | Game import logic |
| AI features | `geminiService.ts` | Gemini API integration |

## UNIQUE STYLES
- **Instance exports**: `export const serviceName = new ServiceClass()`
- **Safe fallbacks**: All external operations wrapped in try-catch
- **Prefixed logging**: `[ModuleName]` format for console output
- **Service interfaces**: Clean contracts for testability

## ANTI-PATTERNS
- No class exports - always instance exports
- No silent failures - always log and fallback
- No direct localStorage - use persistence service