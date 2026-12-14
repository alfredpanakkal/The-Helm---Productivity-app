# Helm.Productivity design standardisation plan

## Goal

Adopt the central Helmology Moss design foundation in the existing React/Vite application while preserving all productivity workflows, local data and existing integrations.

## Execution

1. Audit the current source, theme model, responsive layouts, components, tests, deployment and documentation.
2. Add regression tests for theme preference migration and semantic token contrast before implementation.
3. Consolidate semantic CSS tokens; adopt Inter and system monospace fallbacks.
4. Migrate legacy theme preferences to System, Light or Dark and apply the resolved theme before first paint.
5. Standardise shared controls, task/project surfaces, dialogs, feedback and the independent 404 experience.
6. Verify mobile and desktop rules, keyboard focus, 44px controls, reduced motion and theme contrast.
7. Run the full test suite, TypeScript check and production build in CI; review the final diff and deployment.
8. Merge one focused PR only after all required checks pass.

## Preservation boundaries

- Keep `pomodoro_pro_state_v1` and timer local-storage keys.
- Keep task, project, habit, focus-session, achievement and settings data shapes compatible.
- Keep existing Firebase authentication and Firestore sync unchanged.
- Keep routes, timer behaviour, audio, import/export and existing feature navigation.
- Do not add dependencies or change hosting configuration.

## Acceptance criteria

- Moss light/dark semantic tokens and Inter typography are used consistently.
- System is the default for new users and saved theme intent survives migration.
- Theme is applied before first paint and follows OS changes when System is selected.
- Legacy theme values migrate safely.
- Shared dialogs and controls use theme-aware colours and accessible keyboard behaviour.
- Existing tests, type check and production build pass.
- The PR is merged and the merge commit is present on main.
