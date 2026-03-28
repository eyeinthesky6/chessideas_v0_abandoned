# MVP QA Checklist

**Version**: PHASES A-D Complete (Full Implementation)
**Build Status**: ✅ Passing (npm run build)
**Test Environment**: Development & Production

---

## Pre-Testing Verification

- [ ] Code compiles (`npm run build` passes)
- [ ] No TypeScript errors
- [ ] Dev server starts (`npm run dev`)
- [ ] Demo mode available (username: `demo`)
- [ ] Lichess API accessible (or graceful fallback)
- [ ] Browser console has no startup errors

---

## PHASE 1: ONBOARDING & IMPORT

### 1.1 Demo Mode
- [ ] Start with fresh localStorage (DevTools → Application → Clear Storage)
- [ ] Open app → ONBOARDING view displayed
- [ ] Enter username: `demo`
- [ ] Click "Import Games" button
- [ ] Loading state shows (spinner + "Connecting to lichess...")
- [ ] After 2-3 seconds, app navigates to GAME_LIST
- [ ] At least 5 demo games appear (Anderssen, Morphy, Fischer, Kasparov, etc.)
- [ ] Games sorted by date (most recent first)
- [ ] User profile shows "Demo User"

### 1.2 Real Lichess Import
- [ ] Return to ONBOARDING (click logout/reset if needed)
- [ ] Enter valid Lichess username (e.g., `DrNykterstein`, `lichess`)
- [ ] Click "Import Games"
- [ ] Loading state displays realistically
- [ ] After 5-15 seconds, games appear
- [ ] Game count matches Lichess profile (approximately)
- [ ] All games have valid metadata:
  - [ ] White/Black player names
  - [ ] Date in ISO format
  - [ ] Result (1-0, 0-1, 1/2-1/2)
  - [ ] Time control (bullet, blitz, rapid, classical)
  - [ ] Rated flag present

### 1.3 Error Handling
- [ ] Enter invalid username (e.g., `nonexistent_user_xyz_fake_123`)
- [ ] Click "Import Games"
- [ ] Error message appears in toast notification (top-right)
- [ ] Error is descriptive ("User not found" vs generic error)
- [ ] App doesn't crash or hang
- [ ] Can return to onboarding and retry

### 1.4 Network Resilience
- [ ] Disconnect internet (toggle airplane mode or disable network)
- [ ] Try to import games
- [ ] Graceful error message appears (not blank, not stack trace)
- [ ] Can reconnect and retry
- [ ] No localStorage corruption

### 1.5 Persistence After Import
- [ ] Import demo or real games
- [ ] Navigate to GAME_LIST
- [ ] Manually refresh page (F5 or Ctrl+R)
- [ ] All games still present, unsorted order maintained
- [ ] User profile preserved
- [ ] App correctly goes to GAME_LIST (not ONBOARDING)

---

## PHASE 2: GAME LIST VIEW

### 2.1 Display & Sorting
- [ ] All imported games displayed
- [ ] Games sorted by date, newest first
- [ ] Each game card shows:
  - [ ] Opponent name ("vs [Name]")
  - [ ] Date (formatted as MM/DD/YYYY or relative)
  - [ ] Time control (bullet, blitz, rapid, classical, daily)
  - [ ] Result (displayed as 1-0, 0-1, or 1/2-1/2)

### 2.2 Visual Hierarchy & Colors
- [ ] Game result is color-coded:
  - [ ] Win: Green (if user played White and 1-0, or Black and 0-1)
  - [ ] Loss: Red (if user played White and 0-1, or Black and 1-0)
  - [ ] Draw: Amber (1/2-1/2)
- [ ] Colors are consistent across all views
- [ ] Contrast meets accessibility standards (WCAG AA)

### 2.3 Navigation
- [ ] Click on any game
  - [ ] Navigate to GAME_DETAIL view
  - [ ] Correct game displayed
- [ ] Back button returns to GAME_LIST
- [ ] Previously selected game still selectable

### 2.4 Large Lists (Pagination)
- [ ] If >20 games, list is scrollable
- [ ] No performance degradation
- [ ] Can scroll through entire list smoothly
- [ ] All games accessible without freezing

### 2.5 Empty State
- [ ] Clear all data (if reset available)
- [ ] Open app with no games
- [ ] Shows helpful message: "No games yet. Import from Lichess!"
- [ ] Button to return to import flow is visible
- [ ] No broken layout or errors

---

## PHASE 3: GAME DETAIL VIEW

### 3.1 Header & Metadata
- [ ] Game title format corrected: "vs [Opponent Name]" (not "vs vs")
- [ ] Date and time control clearly displayed
- [ ] Back button visible and functional (returns to GAME_LIST)

### 3.2 Mode Selection Buttons
- [ ] Primary button: "Replay Mode" (cyan, prominent)
- [ ] Secondary button: "Retry Mode" (slate, less prominent)
- [ ] Both buttons are clickable and responsive
- [ ] Hover states are visible (visual feedback)

### 3.3 Game Info Section
- [ ] Shows Result (1-0, 0-1, 1/2-1/2 with description)
- [ ] Shows Rated/Unrated
- [ ] Shows Source (Lichess)
- [ ] All info accurately reflects imported game data

### 3.4 Interaction Flow
- [ ] Click "Replay Mode" → REPLAY_MODE view loads
- [ ] Click "Retry Mode" → Directed to moment selection
- [ ] Back button works from any mode
- [ ] Selected game remains in context

---

## PHASE 4: REPLAY MODE

### 4.1 Board Initialization
- [ ] Chess board displays with standard starting position
- [ ] All 32 pieces in correct positions
- [ ] Board is responsive and scales to viewport
- [ ] Board is fully visible (no hidden pieces or controls)
- [ ] Piece images load correctly (no missing assets)

### 4.2 Move List Display
- [ ] All moves from game displayed (or condensed format maintained)
- [ ] Moves shown in PGN notation (e.g., "1. e4 c5 2. Nf3...")
- [ ] Current move is visually highlighted
- [ ] Move numbers are accurate

### 4.3 Forward Navigation
- [ ] Click "Next" button or right arrow
  - [ ] Board advances one move
  - [ ] From/To squares highlighted
  - [ ] Piece appears in new location
  - [ ] Previous position correctly cleared
- [ ] Move indicator updates: "Move 1 of X"
- [ ] Move list auto-scrolls to show current move

### 4.4 Backward Navigation
- [ ] Click "Previous" button or left arrow
  - [ ] Board goes back one move
  - [ ] Pieces return to previous positions
  - [ ] Highlighting updates correctly
- [ ] Can go back to starting position (move 0)
- [ ] "Previous" button disabled at move 0 (or no-op)

### 4.5 Boundary Conditions
- [ ] At starting position: "Previous" button disabled/inactive
- [ ] After stepping forward, "Previous" becomes active
- [ ] At last move: "Next" button disabled/inactive
- [ ] After stepping backward, "Next" becomes active
- [ ] No crashes when reaching boundaries

### 4.6 Jump to Move
- [ ] Click on move number in move list
  - [ ] Board jumps to that position instantly
  - [ ] FEN is recalculated correctly
  - [ ] Highlighting updates
  - [ ] Move indicator shows correct position
- [ ] Jump works for all moves (start and end included)

### 4.7 Commentary (Optional AI)
- [ ] If Gemini API configured:
  - [ ] Commentary appears below board
  - [ ] Text is relevant to position
  - [ ] Updates when jumping to different moves
- [ ] If API not configured:
  - [ ] Default commentary shown (gracefully)
  - [ ] No error messages
  - [ ] App functions normally

### 4.8 Controls & Navigation
- [ ] "Back to Game" button visible and functional
- [ ] Returns to GAME_DETAIL view
- [ ] No accidental navigation away
- [ ] Board state is not persisted (ok if lost on return)

### 4.9 Accessibility & Responsiveness
- [ ] Mobile (<500px): Board full width, controls below
- [ ] Tablet (500-1000px): Board and controls visible simultaneously
- [ ] Desktop (>1000px): Optimal layout with whitespace
- [ ] Touch controls are ≥44px (easily tappable on phone)
- [ ] Keyboard navigation works (Tab through buttons, Enter to activate)

---

## PHASE 5: CRITICAL MOMENT SELECTION

### 5.1 Moment Identification
- [ ] App identifies 3-5 critical moments from game PGN
- [ ] Moments are ranked by importance/relevance
- [ ] Each moment displays:
  - [ ] Move number ("Move 15")
  - [ ] Reason ("Evaluation Swing", "Missed Tactic", etc.)
  - [ ] Description of tactical/strategic significance

### 5.2 Moment Selection
- [ ] Click on any moment card
  - [ ] Navigate to RETRY_MODE
  - [ ] Board shows position BEFORE critical moment
  - [ ] Starting FEN is correct
- [ ] Multiple moments can be practiced in sequence
- [ ] Selecting new moment resets board state

### 5.3 Edge Cases
- [ ] Game with only 1-2 moves: Show helpful message (no moments)
- [ ] Game that's trivial (no significance): Handle gracefully
- [ ] Can still access Replay Mode if no meaningful moments found
- [ ] No crashes on edge case games

### 5.4 Navigation
- [ ] Back button returns to GAME_DETAIL
- [ ] Moment selection is cleared
- [ ] Ready to select Replay or try different moments

---

## PHASE 6: RETRY MODE

### 6.1 Setup & Position
- [ ] Board shows correct starting position (FEN from moment)
- [ ] Suggested continuation moves displayed (original game moves)
- [ ] Move input field or piece-dragging enabled
- [ ] Hint and Undo buttons visible

### 6.2 Legal Move Validation (CRITICAL)
- [ ] Try to make a legal move:
  - [ ] Move is accepted
  - [ ] Board updates correctly
  - [ ] Move added to player move list
- [ ] Try to make an illegal move (e.g., knight to adjacent diagonal square):
  - [ ] Move is REJECTED
  - [ ] Feedback message: "[Move] is not legal"
  - [ ] **CRITICAL**: Board does NOT crash or freeze
  - [ ] **CRITICAL**: Player can try another move immediately
  - [ ] No FEN corruption
  - [ ] No state inconsistency

### 6.3 Move Comparison & Feedback
- [ ] Player move matches suggested continuation:
  - [ ] Feedback: "Good! [Move] matches."
  - [ ] Visual indicator (green highlight or checkmark)
  - [ ] Allowed to continue
- [ ] Player move is different but legal:
  - [ ] Feedback: "Interesting! Original: [OriginalMove]"
  - [ ] Shows what the original player did
  - [ ] No penalty, allowed to continue
  - [ ] Comparison is accurate (not false positives)

### 6.4 Hint System
- [ ] Click "Hint" button
  - [ ] Displays next suggested move (e.g., "Try Nf3")
  - [ ] Hint is relevant and helpful
- [ ] Hint can be requested unlimited times
- [ ] Hint doesn't auto-advance (player still makes move)
- [ ] Hint doesn't break game state

### 6.5 Undo
- [ ] Click "Undo" button
  - [ ] Last player move removed from board
  - [ ] Board state rolls back correctly
  - [ ] Player can try different move
  - [ ] FEN is correct after undo
- [ ] Undo works multiple times in sequence
- [ ] Undo doesn't break game state or cause crashes

### 6.6 Session Completion
- [ ] Play full suggested continuation (or reach checkmate)
- [ ] App shows "Complete" or congratulations message
- [ ] Player can:
  - [ ] Return to GAME_DETAIL
  - [ ] Try another moment
  - [ ] Go back to GAME_LIST
- [ ] Session is optionally saved to history (if implemented)

### 6.7 Aborting Retry
- [ ] Click "Back" mid-attempt
  - [ ] Return to GAME_DETAIL
  - [ ] Retry session is abandoned (or saved as incomplete)
  - [ ] No data loss
  - [ ] Can select another moment without losing progress

---

## PHASE 7: PERSISTENCE & STATE

### 7.1 Data Survival
- [ ] Import games
- [ ] Navigate through views (list, detail, replay, retry)
- [ ] Manually refresh page (F5)
- [ ] All games still loaded, same order
- [ ] Can continue interacting without re-importing

### 7.2 localStorage Validation (Zod)
- [ ] Games are validated on load (Zod schema)
- [ ] If storage corrupted (modify JSON manually):
  - [ ] App detects corruption
  - [ ] Shows recovery option or gracefully degrades
  - [ ] Doesn't crash
- [ ] "Repair Data" function (if implemented) successfully restores

### 7.3 Session History (if implemented)
- [ ] Complete replay session
- [ ] Complete retry session
- [ ] History records:
  - [ ] Game ID
  - [ ] Mode (replay/retry)
  - [ ] Timestamp
  - [ ] Duration
  - [ ] Outcome (if retry)
- [ ] Can view history from profile/sidebar

---

## PHASE 8: UI/UX QUALITY

### 8.1 Responsive Design
- [ ] Mobile (375px):
  - [ ] Touch targets ≥44px (easily tappable)
  - [ ] Text readable (not cramped or tiny)
  - [ ] Board scales to fit screen
  - [ ] No horizontal scrolling
  - [ ] Buttons stack vertically (not side-by-side if cramped)

- [ ] Tablet (768px):
  - [ ] Layout adjusts (optional 2-column)
  - [ ] All content accessible
  - [ ] Touch-friendly

- [ ] Desktop (1920px):
  - [ ] Centered, well-proportioned
  - [ ] Adequate whitespace
  - [ ] Professional appearance

### 8.2 Accessibility
- [ ] All buttons have text labels (not just icons)
- [ ] Focus states visible when tabbing through
- [ ] Keyboard navigation works:
  - [ ] Tab moves focus between controls
  - [ ] Enter/Space activates buttons
  - [ ] Arrow keys control move navigation (if implemented)
- [ ] Color is not sole information indicator:
  - [ ] Result shown with text + color
  - [ ] Status shown with icon + text
- [ ] Text contrast meets WCAG AA (light text on dark >= 4.5:1)
- [ ] Screen reader friendly (semantic HTML, aria labels if needed)

### 8.3 Visual Feedback
- [ ] Buttons change appearance on hover (color, scale, or highlight)
- [ ] Active/selected buttons clearly highlighted
- [ ] Loading states show spinner + progress message
- [ ] Errors display in red, warnings in yellow, success in green
- [ ] Toast notifications appear and fade smoothly
- [ ] Move highlights are clear and visible
- [ ] Focus states visible (blue outline or highlight)

### 8.4 Performance
- [ ] Game list loads in <2 seconds (with 10+ games)
- [ ] Switching between views is instantaneous
- [ ] Replay mode doesn't lag when stepping through moves
- [ ] Retry mode doesn't freeze on move submission
- [ ] No memory leaks (check DevTools Memory over time)
- [ ] No console warnings/errors during normal usage

---

## PHASE 9: EDGE CASES & ERROR RECOVERY

### 9.1 Malformed Games
- [ ] Lichess returns game with invalid PGN
  - [ ] Validation catches it (Zod schema)
  - [ ] Game is filtered out or error shown
  - [ ] App doesn't crash, other games load
- [ ] Game with ambiguous notation
  - [ ] Chess.js parses correctly (or shows error)
  - [ ] Board displays accurately

### 9.2 Network Issues
- [ ] API timeout (>30 seconds)
  - [ ] Request times out
  - [ ] User sees "Request timed out" message
  - [ ] Can retry
- [ ] API returns unexpected format
  - [ ] Validation fails gracefully
  - [ ] User sees error message
  - [ ] App remains stable

### 9.3 Duplicate Imports
- [ ] Import "demo" games
- [ ] Import "demo" games again
  - [ ] Either deduplicates, or
  - [ ] Warns user and offers to replace/merge
  - [ ] No duplicate games in final list

### 9.4 Extremely Large Games (100+ moves)
- [ ] Replay through entire long game
  - [ ] Performance is smooth
  - [ ] No lag or stuttering
  - [ ] Move list is usable (scrolling works)
- [ ] Retry from late-game position
  - [ ] FEN calculated correctly
  - [ ] Legal moves correct
  - [ ] No performance degradation

### 9.5 Variant Games (if Lichess returns 960, etc.)
- [ ] If variant game appears:
  - [ ] Either handled gracefully, OR
  - [ ] Filtered out with message
  - [ ] No crash or undefined behavior

---

## PHASE 10: DEMO MODE QUALITY

### 10.1 Demo Games Load Without Network
- [ ] Disconnect internet
- [ ] Enter "demo" and import
- [ ] Demo games load (no network required)
- [ ] PGNs are real, not placeholder data
- [ ] Games are famous/instructive:
  - [ ] Anderssen vs. Dufresne (1851) "Immortal Game"
  - [ ] Bobby Fischer games or similar classics
  - [ ] Known strong tactical/strategic positions

### 10.2 Demo Game Quality
- [ ] Critical moments correctly identified
- [ ] Replay works for entire game
- [ ] Retry mode offers meaningful practice
- [ ] Games are instructive and interesting

---

## PHASE 11: CONSOLE & LOGGING

### 11.1 No Errors on Happy Path
- [ ] Open DevTools (F12 → Console tab)
- [ ] Perform complete flow:
  1. Import games (demo or real)
  2. View game list
  3. Select game (game detail)
  4. Replay mode (step through several moves)
  5. Return to game detail
  6. Retry mode (select moment, make moves, use hints)
  7. Return to game list
  8. Refresh page
  9. Verify persistence
- [ ] No red error logs
- [ ] No uncaught exceptions
- [ ] No warnings about missing dependencies

### 11.2 Debug Logging
- [ ] Logs prefixed with `[ModuleName]` format (e.g., `[App]`, `[useGameLibrary]`, `[useRetrySession]`)
- [ ] Logs show key transitions:
  - [ ] Import start/completion
  - [ ] Validation results
  - [ ] State changes
  - [ ] Error recovery
- [ ] No sensitive data in logs (no API keys, tokens, etc.)

---

## PHASE 12: BUILD & DEPLOYMENT

### 12.1 Production Build
- [ ] `npm run build` completes without errors
- [ ] Build contains no warnings about unused code
- [ ] Bundle size is reasonable (<500KB gzipped)
- [ ] `npm run preview` serves built app
- [ ] Preview version works identically to dev version
- [ ] All assets load correctly

### 12.2 TypeScript Compilation
- [ ] `npm run build` compiles successfully
- [ ] No TypeScript strict mode errors
- [ ] No `any` types in schemas, hooks, or core services
- [ ] All types properly inferred from Zod schemas
- [ ] No unused imports or variables

---

## COMPLETE USER JOURNEY (Full Test Flow)

### Setup
1. [ ] Clear localStorage (DevTools → Application → Clear Storage)
2. [ ] Start fresh instance of app

### Flow
1. [ ] ONBOARDING: Enter "demo"
2. [ ] GAME_LIST: Verify 5+ demo games
3. [ ] GAME_DETAIL: Click first game
4. [ ] REPLAY_MODE: Step through moves 1-10
5. [ ] Back to GAME_DETAIL
6. [ ] Select moment for RETRY_MODE
7. [ ] RETRY_MODE: Make 3+ moves (mix correct, alternative, blunder)
8. [ ] Use hint for one move
9. [ ] Undo one move
10. [ ] Complete the moment practice
11. [ ] Back to GAME_LIST (via GAME_DETAIL)
12. [ ] Select different game
13. [ ] Enter REPLAY_MODE
14. [ ] Jump to move 20 (or later)
15. [ ] Back to GAME_LIST
16. [ ] Refresh page (F5)
17. [ ] Verify all games still present
18. [ ] Verify can re-enter any game without re-importing
19. [ ] ✅ Full journey complete without errors

---

## QA Sign-Off

**Tester Name**: ________________________

**Date**: ________________________

**Overall Result**: ☐ PASS ☐ FAIL ☐ PASS WITH NOTES

**Critical Issues** (blockers):
- [ ] None
- [ ] (List any found)

**Minor Issues** (nice-to-have fixes):
- [ ] (List any found)

**Recommendations for Production Release**:
```
[Space for summary and recommendations]
```

**Build Verified**:
- [ ] npm run build: ✅ PASSING
- [ ] npm run dev: ✅ RUNNING
- [ ] No TypeScript errors: ✅ VERIFIED
- [ ] Browser console: ✅ CLEAN

---

## Known Limitations & Release Notes

- ❌ Chess.com import: **Not supported in MVP** (Phase 1 feature)
- ❌ Spaced repetition: **Not implemented** (Phase 2 feature)
- ⚠️ AI explanations: **Optional** (requires Gemini API key; defaults to generic commentary)
- ❌ Coach notes: **Not supported** (Phase 2 feature)
- ❌ Cloud sync: **Not supported** (Future feature)
- ⚠️ Large game lists: **Tested to 50+ games** (OK); above that may need pagination

---

## Testing Environment Notes
- **Browser**: Chrome 120+ / Firefox 121+ / Safari 17+ (recent stable versions)
- **Device**: Desktop, Tablet, Mobile (iOS/Android)
- **Network**: Both online and offline scenarios tested
- **Gemini API**: Optional (app functions without it)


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
