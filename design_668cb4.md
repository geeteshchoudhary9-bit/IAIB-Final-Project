---
name: "Paced"
description: "Editorial study-planner design system pairing a cool pale-grey ground and deep midnight navy ink with bold flat geometric color blocks and crisp neo-grotesque typography."
---
## Overview
Paced is a calm, momentum-driven study planner built for university and college students juggling multiple courses, lab deadlines, and exam blocks. The interface pairs a bright, airy cool pale-grey paper ground with deep midnight navy ink, crisp hairline-to-2px borders, and flat primary geometric color blocks. Neutral greyscale editorial cut-out illustrations sit over bold cobalt, sun-yellow, coral, and Kelly-green shapes with hand-drawn ink accents, keeping the mood focused, encouraging, and clutter-free.
## Colors
The palette anchors on a cool pale-grey ground (`#FAF8FF` / `#F3F4F6`) and deep midnight navy ink (`#131B2E`) so flat primary geometric accents pop cleanly without visual noise. Cobalt blue (`#0037B0`) leads primary actions, supported by warm sun-yellow (`#FDC425`), coral red (`#EF4444`), and Kelly green (`#16A34A`) for subject tags, progress milestones, and collage shapes.
- **Primary:** Deep cobalt blue for primary CTAs, active progress steps, and selected states.
- **Secondary & Accents:** Sun yellow, coral red, and Kelly green for flat geometric backing shapes, course badges, and milestone highlights.
- **Surfaces:** Cool pale-grey ground with pure white (`#FFFFFF`) elevated cards and crisp navy outlines.
```yaml
colors:
  cobalt-shape: "#1D4ED8"
  sun-yellow: "#FDC425"
  on-sun-yellow: "#131B2E"
  coral-shape: "#EF4444"
  on-coral-shape: "#1C1C1C"
  kelly-green: "#16A34A"
  on-kelly-green: "#272727"
  ink-navy: "#131B2E"
  light:
    primary: "#0037B0"
    on-primary: "#FFFFFF"
    primary-container: "#1D4ED8"
    on-primary-container: "#CAD3FF"
    secondary: "#785A00"
    on-secondary: "#FFFFFF"
    secondary-container: "#FDC425"
    on-secondary-container: "#131B2E"
    tertiary: "#8F000B"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#BB0112"
    on-tertiary-container: "#FFC7C1"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F3F4F6"
    on-background: "#131B2E"
    surface: "#F3F4F6"
    surface-dim: "#D2D9F4"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F8F9FC"
    surface-container: "#EAEDFF"
    surface-container-high: "#E2E7FF"
    surface-container-highest: "#DAE2FD"
    on-surface: "#131B2E"
    surface-variant: "#E0E1F4"
    on-surface-variant: "#434655"
    outline: "#747686"
    outline-variant: "#C4C5D7"
    inverse-surface: "#131B2E"
    inverse-on-surface: "#EEF0FF"
    inverse-primary: "#B7C4FF"
  dark:
    primary: "#B7C4FF"
    on-primary: "#002682"
    primary-container: "#1D4ED8"
    on-primary-container: "#CAD3FF"
    secondary: "#FFCA45"
    on-secondary: "#3F2E00"
    secondary-container: "#E4AE00"
    on-secondary-container: "#5B4400"
    tertiary: "#FFB4AB"
    on-tertiary: "#690005"
    tertiary-container: "#BB0112"
    on-tertiary-container: "#FFC7C1"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0B1326"
    on-background: "#DAE2FD"
    surface: "#0B1326"
    surface-dim: "#0B1326"
    surface-bright: "#31394D"
    surface-container-lowest: "#060E20"
    surface-container-low: "#131B2E"
    surface-container: "#171F33"
    surface-container-high: "#222A3D"
    surface-container-highest: "#2D3449"
    on-surface: "#DAE2FD"
    surface-variant: "#434655"
    on-surface-variant: "#C4C5D7"
    outline: "#8E90A0"
    outline-variant: "#434655"
    inverse-surface: "#DAE2FD"
    inverse-on-surface: "#283044"
    inverse-primary: "#2151DA"
```
## Typography
**Inter Tight** drives display and section headlines in tightly tracked sentence case, paired with **Inter** for body copy, form controls, and navigation, and **Spline Sans Mono** for tabular time estimates, step counters, and study-hour metrics.
```yaml
typography:
  display-lg:
    fontFamily: "Inter Tight"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 54px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Inter Tight"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Inter Tight"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Inter Tight"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Inter Tight"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Inter Tight"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```
## Layout & Spacing
Desktop screens (`1280px`) use a centered max-width container (`1120px`) with generous side margins and a 3-column bento matrix for workspace previews or a balanced focal stage for onboarding steps. Mobile screens (`390px`) collapse to a single-column flow with `16px`–`20px` outer padding, or a 2-column bento grid on the workspace preview. All spacing follows a strict `4px` / `8px` grid.
```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```
## Elevation & Depth
Surfaces rely on crisp `1px` and `2px` midnight navy borders (`#131B2E`) and flat tonal contrast (`#F3F4F6` ground vs. `#FFFFFF` cards and flat primary color blocks) rather than drop shadows or gradients. Interactive cards and buttons use border weight and solid fill inversions to signal state. Do not use drop shadows, blur, or gradient fills.
## Shapes
Sharp-to-subtle rectangular geometry (`4px`–`8px`) keeps cards, inputs, and buttons crisp and editorial, while pill shapes (`9999px`) are reserved for quick-tap subject chips, progress bars, and status tags.
```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px
```
## Motion & Micro-interaction
Motion is crisp and immediate. Buttons and selectable chips invert or shift border/fill within `120ms`, while step transitions decelerate cleanly in `220ms`. Collage layers remain grounded and static on load; nothing loops decoratively, and all transitions respect `prefers-reduced-motion`.
```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```
## Voice & Content Strategy
- **Tone of voice:** Playful, momentum-driven, and encouraging without fluff—celebrating small wins ("Nice, 4 courses locked in") and giving clear time estimates ("Takes ~90 sec").
- **Capitalisation:** Sentence case for all headlines, step prompts, and button labels.
- **Terminology:** Use "study blocks", "courses", and "rhythm" consistently; avoid "modules", "synergy", or robotic "Step X of Y" jargon where a natural milestone label works better.
- **Button and action labels:** Action-oriented verbs ("Build my schedule", "Continue to goals", "Skip for now", "Open my workspace")—never generic "OK" or "Submit".
- **Numbers & units:** Tabular numerals (`tabular-nums`) in monospace for study hours (`3.5 hrs/day`), progress (`5 of 11`), and session lengths (`45m`).
## Components
Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`