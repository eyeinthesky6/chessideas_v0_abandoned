# CHESSIDEAS MVP - MANUAL QA CHECKLIST

**Date**: $(date)
**Build**: Production build (dist/)
**Test Server**: http://localhost:3000

---

## SECTION 1: ONBOARDING & IMPORT

### 1.1 Demo Mode
- [ ] Click "Try Demo Mode" link
- [ ] Verify 4 demo games load (Anderssen, Morphy, Fischer, Kasparov)
- [ ] Confirm user shows as "Demo User"
- [ ] Verify view switches to GAME_LIST

### 1.2 Lichess Username Import
- [ ] Enter valid Lichess username (e.g., "chess")
- [ ] Verify games load from Lichess API
- [ ] Check games display in GAME_LIST sorted by date (newest first)
- [ ] Verify error message for invalid username

### 1.3 Import Merge
- [ ] Import demo games
- [ ] Import Lichess games
- [ ] Verify both sets merge (no duplicates)
- [ ] Verify total count is correct

### 1.4 Persistence
- [ ] Refresh page after import
- [ ] Verify games and user persist
- [ ] Confirm app goes directly to GAME_LIST (not ONBOARDING)

---

## SECTION 2: GAME LIST VIEW

### 2.1 Display
- [ ] Games sorted by date (newest first)
- [ ] Each game shows: Opponent, Date, Time Control, Result
- [ ] Color-coded result: Green (win), Red (loss), Amber (draw)
- [ ] Result shows 1-0, 0-1, or 1/2-1/2

### 2.2 Navigation
- [ ] Click game to enter GAME_DETAIL view
- [ ] Verify correct game selected
- [ ] Back button works (returns to GAME_LIST)

### 2.3 Empty State
- [ ] Clear all data (diagnostics panel)
- [ ] Verify "No games yet" message
- [ ] Verify "Import Games" button present
- [ ] Click button → returns to ONBOARDING

---

## SECTION 3: GAME DETAIL VIEW

### 3.1 Display
- [ ] Shows: White player, Black player, Date, Time Control
- [ ] Shows: Game result
- [ ] Shows: Rated/Casual indicator
- [ ] Back button returns to list

### 3.2 Mode Selection
- [ ] "Replay Mode" button visible and clickable
- [ ] "Retry Mode" button visible and clickable
- [ ] Both buttons are distinct colors (Replay = Cyan, Retry = Gray)

### 3.3 Back Navigation
- [ ] Click back → returns to GAME_LIST
- [ ] Selected game state clears
- [ ] No lingering selections

---

## SECTION 4: REPLAY MODE

### 4.1 Initialization
- [ ] Board displays initial position (start of game)
- [ ] Current move shows "Start of game"
- [ ] Move counter shows "1 / N" where N = total moves

### 4.2 Board Display
- [ ] Board is 8x8 chess board
- [ ] Pieces display correctly
- [ ] Piece positions match PGN

### 4.3 Move Navigation
- [ ] Click "Next →" advances to move 2
- [ ] Current FEN updates correctly
- [ ] Current move updates to show move SAN
- [ ] Move commentary displays below move
- [ ] Progress counter increments

### 4.4 Backward Navigation
- [ ] Click "← Prev" goes back one move
- [ ] FEN reverts to previous position
- [ ] Move counter decrements

### 4.5 Boundary Conditions
- [ ] At start: "← Prev" button disabled
- [ ] At end: "Next →" button disabled
- [ ] Can step through entire game without errors

### 4.6 Critical Moments Highlighting
- [ ] Moments marked with amber highlight
- [ ] Moment reason displays (e.g., "Capture", "Check", "Tactical")
- [ ] Moment consequence displays

### 4.7 Game Info Panel
- [ ] Shows: Date, Result, Time Control, Total Moves
- [ ] Info remains visible throughout replay

### 4.8 Back Button
- [ ] Returns to GAME_DETAIL view
- [ ] Selected moment state clears
- [ ] Replay state reset

---

## SECTION 5: RETRY MODE - MOMENT SELECTION

### 5.1 Moment List
- [ ] Shows all identified critical moments
- [ ] Each moment displays: Reason, Consequence, Move Number
- [ ] List is scrollable if many moments

### 5.2 Moment Selection
- [ ] Click moment → enters practice mode with that moment
- [ ] Selected moment is passed to RetryMode component

### 5.3 Back Navigation
- [ ] Back button returns to GAME_DETAIL
- [ ] Moment selection cleared

---

## SECTION 6: RETRY MODE - PRACTICE

### 6.1 Initialization
- [ ] Board displays position at critical moment
- [ ] Player controls are enabled
- [ ] Message shows "Make your move..."
- [ ] Progress shows "0 / N" (N = remaining suggested moves)

### 6.2 Move Validation
- [ ] Click piece (square highlights)
- [ ] Click target square → attempts move
- [ ] Valid moves: Message shows "Correct move!" or "Alternative move"
- [ ] Invalid moves: Message shows error

### 6.3 Move Accuracy
- [ ] If move matches game: Mark as correct
- [ ] If move differs but legal: Mark as alternative
- [ ] If move illegal: Reject and clear selection

### 6.4 Board Update
- [ ] Board updates after each valid move
- [ ] Piece positions reflect move

### 6.5 Hint System
- [ ] "💡 Show Hint" button visible
- [ ] Click hint → shows suggested next move
- [ ] Hint persists on board

### 6.6 Undo Feature
- [ ] "↶ Undo" button visible
- [ ] Click undo → reverts last move
- [ ] Board state revertsCorrectly
- [ ] Disabled when no moves made

### 6.7 Completion
- [ ] After all suggested moves replayed: "🎉 Practice complete!"
- [ ] Progress bar reaches 100%
- [ ] "Continue" button appears
- [ ] Click button → returns to GAME_DETAIL

### 6.8 Critical Moment Display
- [ ] Moment reason shown (e.g., "Capture", "Check")
- [ ] Moment consequence displayed
- [ ] Highlighted in amber box

---

## SECTION 7: PROFILE VIEW

### 7.1 Display
- [ ] User avatar circle visible
- [ ] Username displayed
- [ ] Provider shown (e.g., "lichess")
- [ ] Status shows "active"

### 7.2 Logout
- [ ] "Log Out" button visible
- [ ] Click logout → clears all data
- [ ] Returns to ONBOARDING
- [ ] Demo games also cleared

---

## SECTION 8: NAVIGATION & STATE MANAGEMENT

### 8.1 Nav Bar
- [ ] Bottom nav shows "Games" and "Profile"
- [ ] Active indicator distinguishes current section
- [ ] Click nav buttons switch views

### 8.2 State Persistence
- [ ] Import games → Refresh (F5) → Games still present
- [ ] Switch views → Switch back → State preserved
- [ ] Clear all data → Refresh → System reset

### 8.3 Error Recovery
- [ ] Invalid username import → Error message shown
- [ ] Invalid game PGN → Handled gracefully
- [ ] Network error → Informative message

---

## SECTION 9: DIAGNOSTICS PANEL

### 9.1 Access
- [ ] Bug icon visible in bottom-right
- [ ] Click to toggle diagnostics panel
- [ ] Close button hides panel

### 9.2 Content
- [ ] Shows recent logs
- [ ] Shows event names and data
- [ ] Color-codes errors in red
- [ ] Useful for debugging

### 9.3 Reset Button
- [ ] "RESET ALL DATA" button visible
- [ ] Confirmation dialog appears
- [ ] Successful reset clears all local storage

---

## SECTION 10: RESPONSIVE DESIGN

### 10.1 Desktop (1920x1080)
- [ ] All views layout correctly
- [ ] Replay board is large and playable
- [ ] Sidebar clearly visible
- [ ] Text readable, no overflow

### 10.2 Tablet (768x1024)
- [ ] Views adapt to smaller screen
- [ ] Board is still playable
- [ ] Nav bar accessible
- [ ] No horizontal scroll needed

### 10.3 Mobile (375x667)
- [ ] Views stack vertically
- [ ] Board is smallest acceptable size
- [ ] Buttons large enough to tap
- [ ] No text cutoff

---

## SECTION 11: ACCESSIBILITY

### 11.1 Keyboard Navigation
- [ ] Can tab through buttons
- [ ] Can activate buttons with Enter/Space
- [ ] Can navigate between views

### 11.2 Screen Reader
- [ ] SVG icons have accessible labels (or hidden from screen readers where decorative)
- [ ] Buttons have descriptive labels
- [ ] Form inputs have labels

### 11.3 Color Contrast
- [ ] Text readable on all backgrounds (WCAG AA standard)
- [ ] Color-coded results not sole indicator

---

## SECTION 12: PERFORMANCE

### 12.1 Load Time
- [ ] Initial page load: < 3 seconds
- [ ] Demo mode load: < 2 seconds
- [ ] Lichess import: Reasonable (depends on network)

### 12.2 Interaction Responsiveness
- [ ] Board moves update immediately (< 100ms)
- [ ] Button clicks register instantly
- [ ] No lag when navigating views

### 12.3 Memory
- [ ] No console warnings about memory leaks
- [ ] Page remains responsive after long use

---

## SECTION 13: VISUAL DESIGN

### 13.1 Color Palette
- [ ] Dark theme (slate-950 background)
- [ ] Cyan-500 primary color (buttons, highlights)
- [ ] Text readable against background
- [ ] Consistent across all views

### 13.2 Layout
- [ ] Symmetrical, clean design
- [ ] Good use of white space
- [ ] No overcrowding

### 13.3 Icons
- [ ] Brain icon in onboarding
- [ ] User icon in profile
- [ ] Bug icon for diagnostics
- [ ] All icons clear and recognizable

---

## FINAL CHECKS

### Code Quality
- [ ] No React warnings in console
- [ ] No TypeScript errors in dev tools
- [ ] No "any" types (strict TypeScript)
- [ ] Service exports are functions, not classes

### Documentation
- [ ] Services have JSDoc comments
- [ ] Types are documented
- [ ] File purposes are clear

### Data Integrity
- [ ] Games load correctly from PGN
- [ ] Moves parse correctly
- [ ] FEN positions accurate
- [ ] Critical moments identified realistically

### Checklist Completion
- [ ] All sections passed
- [ ] No critical bugs found
- [ ] MVP ready for release

---

## SIGN-OFF

**Tester Name**: _________________  
**Date**: _________________  
**Result**: ☐ PASS / ☐ FAIL

**Notes**:
```
[Use this space for bugs, observations, recommendations]
```

---

## Known Limitations (MVP Scope)

- No Chess.com import (Phase 1 feature)
- No spaced repetition scheduling (Phase 2)
- No coach notes or parent dashboards (Phase 2)
- No OCR/scoresheet scanning (Phase 3)
- Demo games are fixed (not dynamic)
- Critical moment identification is heuristic-based
- No AI explanations yet (optional enhancement)
