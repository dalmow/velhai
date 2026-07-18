# Repository Guidelines

## Project Structure & Module Organization

This is a Vite-powered React 19 single-page application written in TypeScript. Application entry points live in `src/main.tsx` and `src/App.tsx`. Keep component-specific styling in `src/App.css` and global resets, fonts, and theme variables in `src/index.css`. Static assets imported by source code belong in `src/assets/`; files served unchanged belong in `public/`. Build and TypeScript configuration is in `vite.config.ts`, `tsconfig.app.json`, and `tsconfig.node.json`.

The current application is a local two-player tic-tac-toe game. Keep game state, translations, theme behavior, and accessibility labels coherent when extending its UI.

## Build, Test, and Development Commands

Use pnpm (the repository includes `pnpm-lock.yaml`) with Node.js 22 or later.

- `pnpm install` installs dependencies.
- `pnpm dev` starts the Vite development server with hot reload.
- `pnpm build` type-checks with TypeScript and creates a production build in `dist/`.
- `pnpm lint` runs Oxlint across the project.
- `pnpm exec tsc -b` runs the standalone TypeScript type-check.
- `pnpm preview` serves the generated production build locally.

Run `pnpm lint`, `pnpm exec tsc -b`, the configured test command, and `pnpm build` before
submitting code changes.

## Coding Style & Naming Conventions

Follow the existing TypeScript and React style: two-space indentation, single quotes, no semicolons, and trailing commas in multiline objects and calls. Use PascalCase for React components and type aliases (`App`, `Player`), camelCase for functions and variables (`startNewRound`), and descriptive lowercase CSS class names with hyphens (`app-shell`). Prefer explicit TypeScript types for domain concepts and keep UI text in the existing `translations` object rather than embedding new strings in JSX.

## Testing Guidelines

No automated test framework is currently configured. Before the next code-changing implementation,
the governing spec and plan must select and justify the smallest suitable test setup, add a test
command to `package.json`, and include characterization coverage for altered behavior. Place tests
beside the code they cover using `*.test.tsx` or `*.test.ts`. All altered code must pass the
configured tests. Also manually verify relevant moves, wins, draws, score resets, multiplayer flows,
theme persistence, language switching, responsive behavior, and keyboard access.

## Refactoring Guidelines

Use `docs/codebase-research.md` as the current architecture and regression baseline. Refactor in
small, reviewable checkpoints that preserve visual, functional, accessibility, API, route,
persistence, realtime, and timing behavior unless a specification explicitly changes it. Keep
component responsibilities limited, extract hooks or services only for concrete reusable logic or
stable side-effect boundaries, avoid excessively configurable generic components, and do not add
dependencies or replace existing conventions without documented technical justification.

## Commit & Pull Request Guidelines

Use Conventional Commits for every Git commit: `type(optional-scope): concise imperative description`. Use an appropriate type such as `feat`, `fix`, `docs`, `refactor`, `test`, `build`, `ci`, or `chore`; add `!` or a `BREAKING CHANGE:` footer for breaking changes. For example: `feat(game): add round history` or `fix(score): reset score state`. Keep commits focused. Pull requests should explain the user-visible change, list verification commands, link relevant issues, and include screenshots for visual or responsive UI changes.

## Configuration & Assets

Do not commit generated `dist/` output or local environment files. Preserve the app's localStorage keys (`tic-tac-toe-theme` and `tic-tac-toe-language`) unless a migration is included. Optimize new image assets and use meaningful filenames.
