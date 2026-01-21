# COMPONENTS KNOWLEDGE BASE

**Generated:** 2025-01-21

## OVERVIEW
React UI components for chess training interface. Functional components with TypeScript interfaces.

## STRUCTURE
```
components/
├── Board.tsx        # Chess board with piece dragging
├── DrillPlayer.tsx  # Interactive drill interface
└── Dashboard.tsx    # User progress & training selection
```

## WHERE TO LOOK
| Component | Purpose | Props |
|-----------|---------|-------|
| Board | Chess board display | fen, onPieceDrop, visualState |
| DrillPlayer | Drill interaction | drill, game, userSkills |
| Dashboard | Main UI | user, onTrain, selectedTimeControls |

## UNIQUE STYLES
- **Interface-first**: TypeScript interfaces for all props
- **Functional hooks**: useState, useEffect patterns
- **Tailwind styling**: Utility classes, dark theme (slate/cyan)
- **Visual feedback**: Color-coded states (correct/incorrect/neutral)

## CONVENTIONS
- PascalCase filenames: `DrillPlayer.tsx`
- Default exports for components
- Optional props with defaults
- Event handlers prefixed with `handle`

## ANTI-PATTERNS
- No class components
- No inline styles - use Tailwind utilities
- No direct DOM manipulation