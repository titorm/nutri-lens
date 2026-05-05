# nutri-lens

Mobile-first nutritional intelligence app — "Capture Once, Use Forever".

## Prerequisites

- Node.js 20+
- pnpm 9+ (`npm install -g pnpm`)

## Setup

```bash
pnpm install
```

## Workspace Commands

| Command | Description |
|---|---|
| `pnpm build` | Build all packages (shared first, then apps) |
| `pnpm dev` | Start all apps in development mode |
| `pnpm --filter mobile dev` | Start mobile app only |
| `pnpm --filter api dev` | Start API only |
| `pnpm type-check` | Type-check all packages |
| `pnpm lint` | Lint all packages |

## Project Structure

```
nutri-lens/
├── apps/
│   ├── mobile/        # @nutri-lens/mobile — Expo (React Native)
│   └── api/           # @nutri-lens/api — NestJS backend
├── packages/
│   └── shared/        # @nutri-lens/shared — Shared TypeScript types
├── turbo.json         # Turborepo pipeline config
└── pnpm-workspace.yaml
```

## Environment Variables

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_KEY` | Supabase service role key (server-side only) |
