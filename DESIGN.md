# Helm.Productivity design system

**Status:** Helmology design-standard adoption  
**Reference:** [Helmology Unified Design Standard](https://github.com/alfredpanakkal/helmology/blob/main/docs/HELM-DESIGN-STANDARD.md)  
**Related reference:** [Helmology DESIGN.md](https://github.com/alfredpanakkal/helmology/blob/main/DESIGN.md)  
**Implementation reference:** [Helm.Ports Moss tokens](https://github.com/alfredpanakkal/Helm.Ports/blob/main/src/index.css)

This document records how Helm.Productivity applies the shared Helm design foundation without changing its productivity workflows or application architecture.

## Design principles

- Function before decoration; keep the next useful action clear.
- Use shared Helm foundations while preserving the timer, task and focus-workspace identity.
- Prefer neutral surfaces, restrained borders and clear hierarchy over decorative cards and gradients.
- Keep productivity data visualisations and semantic status colours meaningful.
- Preserve existing persistence and offline/local state behaviour.

## Semantic tokens

| Role | Light | Dark |
|---|---|---|
| Canvas | `#FAFAF7` | `#0E1210` |
| Main surface | `#FFFFFF` | `#151A17` |
| Secondary surface | `#F0F2EE` | `#1B211E` |
| Primary text | `#1D211E` | `#E9EDE9` |
| Secondary text | `#5D665F` | `#9FA69F` |
| Brand accent | `#2F6B4F` | `#8FCBA8` |
| Accent foreground | `#FFFFFF` | `#0E1210` |
| Accent surface | `#DDEFE0` | `#1C2A22` |
| Hairline | `rgb(0 0 0 / 10%)` | `rgb(255 255 255 / 8%)` |

Tokens are implemented in `src/index.css`. Components should consume semantic variables such as `--app-bg`, `--card-bg`, `--text-primary`, `--text-secondary`, `--accent-primary`, `--accent-foreground`, `--card-border` and `--input-bg` rather than adding new brand colour literals.

Use the accent for primary actions, selected navigation, focus and active states. Keep success, warning, error and information colours semantic.

## Typography and rhythm

- Inter is the interface font, with system sans-serif fallbacks.
- System monospace is reserved for technical values and compact metadata.
- Timer output and numerical summaries use tabular numerals.
- Use the shared 4px spacing scale and 44px minimum interactive targets.
- Avoid display-font variations, ornamental gradients and unnecessary shadows.

## Themes

The supported preferences are System, Light and Dark. System follows `prefers-color-scheme`; the selected theme is applied in the HTML head before the application renders and synchronised again by React.

Legacy stored values are migrated without discarding the user's light/dark intent:

| Previous value | New preference |
|---|---|
| `system` | System |
| `dark`, `amoled` | Dark |
| `slate`, `emerald`, `indigo`, `sand` | Light |
| Missing or unrecognised | System |

The existing `pomodoro_pro_state_v1` local-storage record is retained. Timer-specific local-storage keys and existing Firestore state structures are not changed. Imported and cloud-loaded preferences use the same migration.

## Component guidance

- **Navigation:** keep the existing sidebar / mobile dock information architecture; use shared surfaces and Moss for the active item.
- **Focus timer:** keep the timer as the primary workspace; use theme tokens for controls and surfaces, with tabular time display.
- **Tasks and projects:** preserve the existing lightweight task list and project grouping. Project colours remain user-facing category identifiers, not brand accents.
- **Analytics:** preserve the blue intensity scale in the focus heatmap because it encodes activity levels, not brand identity.
- **Dialogs:** use semantic dialog roles, labelled descriptions, Escape handling, focus trapping and focus restoration.
- **Feedback:** success, warning, error and information remain distinguishable by icon/label as well as colour.
- **Error page:** keep the independent, static 404 recovery page so it remains available if the app bundle fails; use the shared Moss palette.

## Accessibility and responsive behaviour

- Interactive icon controls have at least 44px height and width.
- Visible keyboard focus uses the theme-aware accent ring.
- Dialogs expose `role="dialog"`, `aria-modal`, accessible names and descriptions.
- Dialog focus is contained while open and restored when closed.
- Reduced-motion preferences continue to disable non-essential motion.
- Layout remains mobile-first; preserve the existing responsive timer workspace and avoid introducing horizontal overflow.

## Intentional product-specific decisions

- Timer, task, project, focus-history and achievement workflows remain product-specific.
- Task/project colours and the analytics heatmap retain their meaning.
- Semantic success, warning, error and information colours are not replaced with Moss.
- Existing Firebase sign-in and Firestore sync are retained as-is; no new cloud services, authentication, telemetry or sync features are introduced.

## Audit notes and known limitations

The audited implementation does not expose a dedicated calendar or recurring-task workflow. The task model contains subtask data, but the inspected task screen does not provide a full hierarchy editor. This standardisation does not add those product features.

The app's current architecture uses React/Vite, local storage and Firebase. No framework, business-data model, persistence key or hosting configuration change is part of this design adoption.

The semantic token contrast regression test checks the main text, muted text, brand action and accent-surface pairs for both themes. This is a focused token check, not a substitute for a complete browser-based WCAG 2.2 AA audit of every rendered state.
