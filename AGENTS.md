# Repository Guide

## Common commands

Run commands from this repository root.

```powershell
npm install                    # Install all root workspace dependencies
npm run dev                    # Run Express + Vite behind Portless
npm run build                  # Build frontend and compile backend TypeScript
npm test                       # Run Vitest backend/API tests once (POSIX shells)
npm run start                  # Serve the compiled production build
npm run doctor                 # Check /health and /api/locations on the local app
npm run db:generate            # Generate a Drizzle migration after schema changes
npm run db:migrate             # Apply migrations to the SQLite database
npm run reset                  # Delete the local SQLite database and WAL files
```

On Windows PowerShell, the existing `test` scripts use POSIX inline environment-variable syntax and therefore do not run through `npm.cmd`. Use `npx vitest run` for a one-off test run, or `$env:NODE_OPTIONS='--disable-warning=ExperimentalWarning'; npx vitest` for watch mode.

The development URL is normally `http://weather-starter.localhost:1355`. Configure optional API and local-runtime values in `.env` based on `.env.example`; do not commit secrets. `WEATHER_API_KEY` is optional, while `DATABASE_PATH`, `PORTLESS_PORT`, and `PORTLESS_HTTPS` support local overrides.

### Linting and formatting

ESLint and Prettier are installed, but this repository currently has no ESLint configuration and no `lint` or formatting script. Do not assume `npm run lint` is available. Preserve the existing TypeScript/React style, and add a configuration plus package script before making linting a required check.

## Architecture

This is a TypeScript npm-workspace weather dashboard for Singapore.

- `backend/` is an Express application. `src/server.ts` creates the app, exposes `/health`, mounts `/api`, and serves the Vite SPA in development or the built frontend in production.
- `backend/src/routes/locations.ts` owns the locations REST API: list/create/get/delete locations and refresh saved weather. Validate API input at this boundary and translate expected provider errors to appropriate HTTP responses.
- `backend/src/weather.ts` is the data.gov.sg client. Keep provider-specific fetching and response normalization there, behind the `WeatherClient` interface so route tests can inject a fake client.
- `backend/src/schema.ts` defines Drizzle tables and shared persisted weather shapes; `backend/src/db.ts` owns SQLite access, automatic migration execution, and location CRUD. The default local database is `backend/weather.db` and is disposable development state.
- `backend/drizzle/` contains generated migration SQL. When changing schema definitions, generate and review a migration; do not hand-edit migration metadata.
- `frontend/` is a React 18 + Vite + Tailwind SPA. `src/main.tsx` bootstraps `App`; `App.tsx` installs the store provider; `state/store.tsx` coordinates location data, selection, mutations, and UI request state.
- `frontend/src/api.ts` is the sole browser API client. Keep frontend calls relative to `/api` so the same code works with Vite middleware and the production Express server.
- `frontend/src/components/` contains presentation and feature components. Shared domain/API shapes belong in `frontend/src/types.ts`; global styling is in `frontend/src/index.css`.
- `scripts/` provides the local lifecycle: Portless/Vite development (`dev.mjs`), production startup, health checks, and database reset.

Data flow: React components call store actions, which use `frontend/src/api.ts`; Express routes read/write SQLite through Drizzle and call data.gov.sg through `weather.ts` when a location is created or refreshed. Weather is stored as a latest snapshot, so normal reads do not contact the external API.

## Development conventions

- The project uses ESM and strict TypeScript. For backend relative imports, retain the `.js` extension in TypeScript source imports because emitted NodeNext JavaScript requires it.
- Keep API behavior covered with Vitest tests in `backend/src/**/*.test.ts`. Tests run serially in a Node environment and should inject `weatherClient` rather than call data.gov.sg.
- Build both workspaces with `npm run build` after changes that affect TypeScript contracts, APIs, or frontend components.
- Maintain the route/store/API-client separation: avoid fetch calls directly from components and avoid provider or database logic in route handlers.
- `npm run reset` is destructive to local weather data. Use it only when a clean database is intended.
