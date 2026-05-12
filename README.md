# NexusOS Lab

Desktop-based operating system simulation and experimentation platform.

## Tech Stack
- Electron (desktop shell)
- React + Vite + Tailwind CSS (renderer UI)
- Node.js + TypeScript (simulation engine)
- PostgreSQL (experiment storage)

## Workspace Layout
- frontend/     React renderer UI
- backend/      Simulation engine
- shared/       Shared types and event contracts
- desktop/      Electron main process + IPC
- database/     Postgres schema and local docker compose
- docs/         Architecture notes
- tests/        Cross-module tests (placeholder)
- assets/       Static assets

## Prerequisites
- Node.js 18+ (recommended 20+)
- Docker Desktop (for local Postgres)

## Setup
1. Install dependencies:
   npm install

2. Start Postgres (optional for now):
   cd database
   docker compose up -d

3. Start dev:
   npm run dev

## Build + Package
- Build everything:
  npm run build

- Package Electron app:
  npm run package

- Make installers:
  npm run make

## Environment
Copy .env.example to .env and adjust values as needed.

## Notes
- The Electron main process loads the Vite dev server at NEXUSOS_DEV_SERVER_URL.
- In production, it loads the built frontend from frontend/dist.
