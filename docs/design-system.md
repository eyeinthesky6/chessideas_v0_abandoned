# Design System: Chessideas

## Visual Identity

### Color Palette
All colors from Tailwind CSS.

```
Primary:        Cyan-500      (#06b6d4)   - Interactive elements, highlights
Secondary:      Slate-950     (#0f172a)   - Main background
Accent:         Amber-400     (#fbbf24)   - Alerts, important info
Text Primary:   Slate-200     (#e2e8f0)   - Main text
Text Secondary: Slate-400     (#78716c)   - Secondary text, hints
Success:        Emerald-500   (#10b981)   - Positive outcomes, checks
Danger:         Red-500       (#ef4444)   - Errors, losses
Border:         Slate-800     (#1e293b)   - Borders, dividers
```

### Chess Board Theme
```
Light Square:   Default (light gray from react-chessboard)
Dark Square:    Default (dark gray from react-chessboard)
Highlight:      Cyan-500 with 50% opacity
Last Move:      Slate-700 with 30% opacity
```

---

## Typography

### Font Stack
`font-sans` (Tailwind default, system fonts)

### Sizes & Usage

| Usage | Tailwind | Size | Weight | Line Height |
|-------|----------|------|--------|-------------|
| Page Title | `text-3xl` | 30px | 600 (semibold) | 1.2 |
| Section Title | `text-2xl` | 24px | 600 (semibold) | 1.2 |
| Card Title | `text-lg` | 18px | 600 (semibold) | 1.5 |
| Body Text | `text-base` | 16px | 400 (normal) | 1.6 |
| Small Text | `text-sm` | 14px | 400 (normal) | 1.5 |
| Tiny Text | `text-xs` | 12px | 400 (normal) | 1.4 |
| Button | `text-base` | 16px | 500 (medium) | 1.5 |

### Emphasis
- **Bold** for action items, critical info: `font-bold`
- *Italics* for explanations, hints: rarely used
- Monospace for IDs, notation: `font-mono`

---

## Spacing

All spacing uses Tailwind units (4px base unit).

| Use Case | Tailwind | Size |
|----------|----------|------|
| Extra Tight | `p-1`, `gap-1` | 4px |
| Tight | `p-2`, `gap-2` | 8px |
| Standard | `p-4`, `gap-4` | 16px |
| Loose | `p-6`, `gap-6` | 24px |
| Extra Loose | `p-8`, `gap-8` | 32px |
| Page Padding | `p-6` | 24px |
| Card Padding | `p-4` | 16px |

### Vertical Rhythm
```
Section to section:    gap-8 (32px)
Card to card:          gap-4 (16px)
Element to element:    gap-2 or gap-3 (8-12px)
Within card:           gap-3 (12px)
```

---

## Cards & Containers

### Standard Card
```
<div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
  {children}
</div>
```

**Variants**:
- **Elevated** (with shadow): `shadow-lg`
- **Flat** (no shadow): Remove shadow, add subtle border
- **Interactive** (hover): `hover:bg-slate-800 hover:border-slate-700 transition-all`

### Game List Item (Card)
```
<div className="bg-slate-900 border border-slate-800 rounded-lg p-4 cursor-pointer hover:border-cyan-500/50 transition-all flex justify-between items-center">
  <div>
    <div className="font-semibold text-slate-200">vs {opponent}</div>
    <div className="text-xs text-slate-400">{date} • {time_control}</div>
  </div>
  <div className="text-lg font-bold text-emerald-500">{result}</div>
</div>
```

---

## Buttons

### Primary Button (Action)
```
<button className="bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white px-6 py-3 rounded-lg font-semibold transition-all hover:scale-[1.02] active:scale-95">
  {label}
</button>
```

### Secondary Button (Less Important)
```
<button className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-lg transition-colors border border-slate-700">
  {label}
</button>
```

### Danger Button (Destructive)
```
<button className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg transition-colors">
  {label}
</button>
```

### Icon Button (Small)
```
<button className="p-3 bg-slate-900/50 hover:bg-slate-800 text-slate-600 rounded-full border border-slate-800/50 transition-all">
  {icon}
</button>
```

---

## Status Indicators

### Result Badge
```
Win (1-0):    <span className="text-emerald-400 font-bold">+1</span>
Loss (0-1):   <span className="text-red-400 font-bold">-1</span>
Draw (½-½):   <span className="text-amber-400 font-bold">+0.5</span>
```

### Mode Badge
```
<span className="bg-cyan-500/20 border border-cyan-500/50 text-cyan-300 px-2 py-1 rounded text-xs font-semibold">
  {mode}
</span>
```

### Critical Moment Badge
```
<div className="bg-amber-500/20 border border-amber-500/50 text-amber-300 px-3 py-2 rounded-lg text-sm font-semibold">
  🔥 Critical Moment
</div>
```

---

## Forms & Inputs

### Text Input
```
<input
  type="text"
  placeholder="Username..."
  className="w-full bg-slate-800 border border-slate-700 text-slate-200 px-4 py-2 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
/>
```

### Select / Dropdown
```
<select className="w-full bg-slate-800 border border-slate-700 text-slate-200 px-4 py-2 rounded-lg focus:outline-none focus:border-cyan-500">
  {options}
</select>
```

### Checkbox
```
<input
  type="checkbox"
  className="w-4 h-4 rounded border-slate-600 accent-cyan-500"
/>
```

---

## Layout Patterns

### Page Container
```
<div className="min-h-screen bg-slate-950 text-slate-200">
  <div className="max-w-full lg:max-w-4xl mx-auto px-6 py-8">
    {content}
  </div>
</div>
```

### Header (with back button)
```
<header className="flex items-center justify-between mb-6">
  <button className="text-slate-500 hover:text-slate-400">← Back</button>
  <h1 className="text-3xl font-bold text-white">Title</h1>
  <div></div>
</header>
```

### Two-Column Layout
```
<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  <div>{left_column}</div>
  <div>{right_column}</div>
</div>
```

### Centered Modal-like Box
```
<div className="flex items-center justify-center min-h-screen p-6">
  <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8">
    {content}
  </div>
</div>
```

---

## Toast Notifications

```
<div className={`px-4 py-3 rounded-lg shadow-xl backdrop-blur-md border text-sm font-medium
  ${type === 'error' 
    ? 'bg-red-900/90 border-red-500/50 text-red-200' 
    : 'bg-slate-800/90 border-slate-700 text-slate-200'}`}>
  {message}
</div>
```

---

## Responsive Design

### Breakpoints (Tailwind)
- **Mobile** (default): < 640px
- **sm**: ≥ 640px
- **md**: ≥ 768px
- **lg**: ≥ 1024px
- **xl**: ≥ 1280px

### Rules
- **Chess board**: Full width on mobile, ~600px max on desktop
- **Text**: Always readable (no tiny text on mobile)
- **Buttons**: Touch-friendly on mobile (min 44px height)
- **Cards**: Stack vertically on mobile, side-by-side on desktop
- **Game list**: Single column on mobile, 2 col on tablet/desktop if space

---

## Animations & Transitions

### Standard Transition
```
transition-all  (duration defaults to 150ms)
duration-200    (if longer needed)
```

### Hover Effects
- Buttons: `hover:scale-[1.02]` + color change
- Cards: `hover:border-cyan-500/50` + subtle shadow
- Text links: `hover:text-cyan-400`

### Active State
- Buttons: `active:scale-95` (press-down effect)

### Loading Spinner
```
<div className="animate-spin rounded-full border-4 border-slate-800 border-t-cyan-500 w-12 h-12"></div>
```

---

## Accessibility

### Contrast
- All text meets WCAG AA standard (4.5:1 ratio on dark bg)
- Hover states clearly visible
- Focus states visible (border-cyan-500)

### Focus Indicators
```
focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-950
```

### Semantic HTML
- Use `<button>` for actions (not `<div onclick>`)
- Use `<a>` for navigation
- Use `<label>` with inputs
- Use `role="status"` for toast notifications

### Keyboard Navigation
- Tab through all interactive elements
- Enter/Space to activate buttons
- Arrow keys for board navigation (if applicable)

---

## Existing Visual Principles to Keep

✅ **Dark theme** (Slate-950 background) - use as-is
✅ **Cyan-500 primary** - use as-is
✅ **Rounded corners** (rounded-lg, rounded-xl) - keep consistent
✅ **Border-based separation** (border-slate-800) - keep consistent
✅ **Gradient buttons** (from-cyan-600 to-cyan-500) - keep for primary actions
✅ **Backdrop blur** for modals/toasts - keep for depth
✅ **Font sizing hierarchy** - simplify but keep visual distinctions

