# Picasso — Website Evaluation Platform

## Overview
Chrome Extension + Backend API that evaluates websites on three dimensions (1-10 each):
- **Design/Visual Appeal** — typography, color harmony, spacing, visual hierarchy, layout consistency
- **Conversion** — CTA presence, form design, trust signals, value prop clarity, friction minimization
- **Engagement** — content density, interactivity, media richness, scroll depth signals, load performance

## Tech Stack
- **Monorepo**: npm workspaces + Turborepo
- **Backend**: Node.js + Express + TypeScript
- **Database/Auth**: Supabase (PostgreSQL + Auth + RLS)
- **Payments**: Stripe (subscriptions, 5-day trial with card upfront)
- **AI**: Anthropic Claude (primary) + OpenAI GPT-4o (fallback)
- **Extension**: Chrome Manifest V3 + Vite + TypeScript

## Commands
- `npm install` — install all workspace dependencies
- `npx turbo run build` — build all packages
- `npx turbo run build --filter=@picasso/shared` — build specific package
- `npm run dev -w apps/api` — run API server in dev mode (requires .env)
- `npm run dev -w apps/extension` — build extension with watch mode
- `npx tsc -p <path>/tsconfig.json --noEmit` — type-check a specific package

## Project Structure
```
Picasso/
├── package.json                  # Root workspace config
├── turbo.json                    # Turborepo build orchestration
├── tsconfig.base.json            # Shared TypeScript config
├── .env.example                  # Environment variables template
│
├── packages/
│   ├── shared/                   # @picasso/shared — types, constants, scoring utilities
│   ├── heuristics/               # @picasso/heuristics — rule-based scoring engine
│   └── ai-scorer/                # @picasso/ai-scorer — AI providers + anchored scoring
│
└── apps/
    ├── api/                      # @picasso/api — Express backend
    └── extension/                # @picasso/extension — Chrome Extension
```

## Coding Conventions
- TypeScript strict mode everywhere
- ESM imports with `.js` extensions (TypeScript module resolution: bundler)
- `composite: true` in all package tsconfig.json files (for project references)
- Express routes in separate files under `apps/api/src/routes/`
- Database queries in `apps/api/src/db/queries/` (one file per table)
- No ORMs — direct Supabase client queries with RLS
