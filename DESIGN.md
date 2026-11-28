# DESIGN.md

Machigai Salad — Design System (Kids Pop, 2026-11 redesign)

## 1. Visual Theme

Flat, bright and chunky — designed so a child can read the screen at a glance.
Salad colours on warm cream: tomato red, lettuce green, lemon yellow, sky blue.
No skeuomorphism, no layered gradients, no bevels, no paper texture.

The previous theme (vintage restaurant menu: cream/brown/gold, multi-layer
gradients and inset bevels, a Renaissance-parody banner, small text) was
retired because it read as generic AI-generated styling and as grown-up,
not kid-facing.

## 2. Hard Rules

- **Design only.** Layout, element order, sizes of tap targets, handlers and
  interaction flow are not changed by a redesign. If a visual change would
  move, resize or reorder an operable element, it is out of scope.
- **No emoji anywhere in the UI.** Mascots and icons are inline SVG
  (see `SaladBowlMascot` in `components/HomePage.tsx`, `components/icons.tsx`).
  Typographic symbols that are part of copy (e.g. `›`, `·`) are text, not emoji.
- **Flat colours only.** No `linear-gradient` / `radial-gradient` in
  components. The one decorative pattern is the polka-dot background in
  `globals.css` (flat dots, very low opacity).
- **Chunky press feedback instead of bevels:** buttons are solid colour with
  a solid offset shadow underneath (`0 5px 0 <darker shade>`); on `:active`
  the shadow shrinks and the button translates down by the same amount.
- Light theme only. Container stays `max-w-lg`, mobile-first.

## 3. Colour Palette (CSS variables in `app/globals.css`)

Variable names are the legacy ones; their values were redefined so every
component follows without code changes.

| Variable           | Value     | Usage                               |
| ------------------ | --------- | ----------------------------------- |
| `--background`     | `#fff6d9` | Page background (warm cream)        |
| `--foreground`     | `#33302b` | Primary text (soft near-black)      |
| `--surface`        | `#ffffff` | Cards, modals, panels               |
| `--surface-hover`  | `#fff3bf` | Pale lemon tint (chips, tips)       |
| `--border`         | `#ffd43b` | Card/modal borders (3px)            |
| `--border-light`   | `#ffe9a8` | Lighter borders, dividers           |
| `--muted`          | `#6f6355` | Secondary text (5.4:1 on cream)     |
| `--accent`         | `#ff5d47` | Tomato, decoration/icons only       |
| `--accent-hover`   | `#f04e39` | CTA hover                           |
| `--accent-light`   | `#ffe8e2` | Light tomato tint                   |
| `--golden`         | `#ffc91f` | Lemon yellow, camera button         |
| `--golden-dark`    | `#b35c00` | Dark yellow for text (4.7:1)        |
| `--olive`          | `#278539` | Lettuce green: text/success (4.7:1) |
| `--espresso`       | `#33302b` | Same as foreground (legacy alias)   |
| `--espresso-light` | `#33302b` | Same as foreground (legacy alias)   |
| `--cream`          | `#fff6d9` | Same as background (legacy alias)   |
| `--parchment`      | `#ffffff` | Same as surface (legacy alias)      |
| `--success`        | `#278539` | Success                             |
| `--error`          | `#e03131` | Error text                          |
| `--error-bg`       | `#fff5f5` | Error background                    |
| `--error-border`   | `#ffa8a8` | Error border                        |
| `--sky`            | `#4dabf7` | 4th stripe colour (decoration)      |
| `--grape`          | `#9775fa` | Reserved accent                     |

Semantic comparison colours: left = `#278539`, right = `#d93a2b`.
Focus ring: `#1971c2` (5.0:1). Primary CTA fill: `#d93a2b` — see contrast rules below.
Canvas corner/warp handles: fill `#ffc91f`, active `#f08c00`, dark `#33302b` ring —
handle sizes and hit areas are interaction, not design; do not change them.

## 4. Typography

Rounded Japanese-first stack:
`'Hiragino Maru Gothic ProN', 'Hiragino Maru Gothic Pro', 'M PLUS Rounded 1c',`
then the legacy Hiragino/system fallbacks. No webfont imports.

Page title is `text-3xl font-black`; primary button labels `text-base`+;
secondary text never below `text-xs` and only for footnotes/counters.

## 5. Components

- **Cards (`.menu-card`)**: white, `3px solid var(--border)`, radius 28px,
  shadow `0 6px 0 rgba(240,140,0,0.18)`. (Class name kept from the old theme.)
- **`.btn-action`**: solid tomato, pill radius, `0 5px 0 #d93a2b` shadow,
  white `font-weight: 800` text. Active: shadow `0 1px`, `translateY(4px)`.
- **`.btn-ghost`**: white, 3px lemon border, `0 4px 0 rgba(240,140,0,0.35)`.
  Active: `translateY(3px)`.
- **`.btn-shutter`** (camera): solid lemon, radius 32px,
  `0 7px 0 #e8a90c`, gentle `bounce-soft` idle animation. Active:
  `translateY(5px)`.
- **Step badges**: solid circles — active tomato, done lettuce, idle sand.
- **Modals**: white panel, 3px lemon border, radius 28px, chunky shadow;
  overlay `rgba(51,48,43,0.45)`. Positioning/sizing classes are interaction
  (see the #39 notes in git history) — do not alter them.
- **Toasts**: flat white / pale-red, 3px border, radius 20px.
  tomato → lemon → lettuce → sky, 8px tall, pill radius.
- **Header**: SVG salad-bowl mascot (wiggle animation), big title,
  3 step chips (tomato / dark-yellow / lettuce). No banner image.

## 6. Motion

- Buttons: 0.08s transform/shadow (press feel).
- `pop-in` 0.3s for panels/toasts; `bounce-soft` 1.6s for the camera button;
  `wiggle` 2.4s for the mascot.
- `prefers-reduced-motion`: animations off, spinner slowed (see globals.css).

## 7. Focus

Focus ring is sky blue: `4px solid var(--sky)`, offset 3px, on
`.btn-action` / `.btn-ghost` / `.btn-shutter`.

## Professional checks applied (2026-11-27 research pass)

Rules grounded in WCAG 2.2, Google's "Designing apps for children & families",
Apple HIG accessibility, and NN/g research on children — applied as an audit:

- **Contrast (WCAG AA): text must reach 4.5:1** (3:1 only for large/bold text).
  White on the bright salad colours failed: tomato `#ff5d47` = 3.04:1,
  lettuce `#37b24d` = 2.75:1, orange `#f08c00` = 2.48:1. Any surface that
  carries white text therefore uses the deep shades: CTA `#d93a2b` (4.57:1),
  green `#278539` (4.67:1); yellow surfaces always take dark text
  (`#33302b` on `#ffc91f` = 8.5:1). Bright shades remain decoration-only.
  Never put white text on yellow.
- **No near-black screens:** modal scrims stay translucent; the corners
  canvas washes the unselected area in light cream `rgba(255,246,217,0.55)`
  instead of black, and the update overlay is a light screen.
- **Labels never wrap inside buttons/chips:** button classes use
  `white-space: nowrap`; the step indicator was compacted (32px badges,
  13px nowrap labels) so さつえい／かどあわせ／くらべる stay on one line.
- **Targets (tiered):** primary/secondary action buttons are ≥48px tall
  (`.btn-action`/`.btn-ghost` carry `min-height: 48px`); modal close/delete
  circles are 44px; compact adult-facing toggles (language, sensitivity)
  are smaller by design. The big shutter button is the largest element on
  the home screen (children need larger targets than adults — NN/g
  suggests up to ~2cm for young children).
- **Meaning is never colour-only:** steps pair colour with numbers/checks,
  left/right panels pair colour with text labels.

## Grounded header/footer + generated title (2026-11-27, owner feedback)

- Header and footer are **grounded bands**, not floating islands: the header
  touches the top and both edges (wide picture-book salad art,
  `public/static/header-art.webp`, spanning the full width), and the footer
  touches the bottom and both edges. Only the working column floats.
- Footer product circles have no offset shadow. The QR image has no frame;
  its pale background is brightened to match the white footer.
- The title is **real text** set in the rounded font stack, pulled up into
  the header art's pale empty centre. A generated logo image was tried and
  rejected by the owner: generated lettering deforms kanji and reads as
  AI-made. No bowl mascot (the header art carries the salad world), no
  hand-drawn SVG mascot, no SVG icon inventions; small marks use the
  original text glyphs (✕ etc.).
- **Same purpose = same style, literally one class:** primary = `.btn-action`,
  secondary = `.btn-ghost`, camera = `.btn-shutter`, small panel utilities
  (back / undo) = `.btn-pill`, modal close/delete = the shared 40px circle.
  Do not hand-roll a new button style for an existing purpose.
