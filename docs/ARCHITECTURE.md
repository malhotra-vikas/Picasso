# Picasso — Architecture Documentation

## Table of Contents
1. [System Overview](#system-overview)
2. [Monorepo Structure](#monorepo-structure)
3. [Scoring Engine](#scoring-engine)
4. [Backend API](#backend-api)
5. [Chrome Extension](#chrome-extension)
6. [Database Schema](#database-schema)
7. [Stripe Integration](#stripe-integration)
8. [Authentication](#authentication)
9. [API Reference](#api-reference)
10. [Configuration](#configuration)
11. [Next Steps to Go Live](#next-steps-to-go-live)

---

## 1. System Overview

```
┌──────────────────────┐      ┌─────────────────────────────────┐
│  Chrome Extension     │      │  Backend API (Express)           │
│                       │      │                                  │
│  ┌─────────────────┐  │      │  ┌────────────┐  ┌────────────┐ │
│  │  Popup UI       │  │      │  │  Evaluate   │  │  Stripe    │ │
│  │  (score display,│  │ POST │  │  Route      │  │  Webhooks  │ │
│  │   auth, settings│──┼──────┼─▶│            │  │            │ │
│  └─────────────────┘  │      │  └─────┬──────┘  └────────────┘ │
│                       │      │        │                         │
│  ┌─────────────────┐  │      │  ┌─────▼──────────────────────┐ │
│  │  Content Script  │  │      │  │  Scoring Service            │ │
│  │  (DOM metrics    │  │      │  │  ┌──────────┐ ┌──────────┐ │ │
│  │   collection)    │  │      │  │  │Heuristic │ │ AI+DOM   │ │ │
│  └─────────────────┘  │      │  │  │Engine    │ │ Engine   │ │ │
│                       │      │  │  └──────────┘ └──────────┘ │ │
│  ┌─────────────────┐  │      │  └───────────────────┬────────┘ │
│  │  Service Worker  │  │      │                      │          │
│  │  (screenshot +   │  │      │  ┌───────────────────▼────────┐ │
│  │   coordination)  │  │      │  │  Supabase (DB + Auth)      │ │
│  └─────────────────┘  │      │  └────────────────────────────┘ │
└──────────────────────┘      └─────────────────────────────────┘
                                         │
                              ┌──────────▼──────────┐
                              │  AI Providers        │
                              │  Claude (primary)    │
                              │  OpenAI (fallback)   │
                              └─────────────────────┘
```

### Data Flow
1. User clicks "Evaluate" in the extension popup
2. Service worker captures a screenshot of the active tab
3. Content script collects DOM/CSS metrics (typography, colors, layout, CTAs, forms, etc.)
4. Service worker sends screenshot + metrics + auth token to `POST /api/evaluate`
5. Backend runs the selected scoring model (heuristic or AI+DOM)
6. Results stored in Supabase, usage counter incremented
7. Scores returned to extension and rendered in the popup

---

## 2. Monorepo Structure

### Packages

| Package | Path | Purpose |
|---------|------|---------|
| `@picasso/shared` | `packages/shared/` | Types, constants, scoring weights, normalization utilities |
| `@picasso/heuristics` | `packages/heuristics/` | Rule-based scoring engine — 15 sub-score functions |
| `@picasso/ai-scorer` | `packages/ai-scorer/` | AI providers (Anthropic, OpenAI), failover, anchored scoring |
| `@picasso/api` | `apps/api/` | Express backend — routes, middleware, Stripe, Supabase |
| `@picasso/extension` | `apps/extension/` | Chrome Extension — popup, content scripts, service worker |

### Build Order (handled by Turborepo)
```
@picasso/shared → @picasso/heuristics → @picasso/ai-scorer → @picasso/api
@picasso/shared → @picasso/extension
```

---

## 3. Scoring Engine

### Two Models

#### Model 1: Rule-Based Heuristics (fully deterministic)
- **Same input always produces the same output** — no AI variability
- Each sub-score uses lookup tables that map raw metric values → 1-10 scores
- Weighted averages combine sub-scores into dimension scores
- Available on all tiers (including Free)

#### Model 2: AI + DOM Analysis (anchored scoring)
- Heuristics run first to produce **anchor scores**
- AI receives: screenshot + DOM metrics + anchor scores
- AI can only adjust each sub-score within **±2 points** of the anchor
- This ensures scores are reproducible and explainable, not just "AI says 7"
- Claude is primary provider, OpenAI is fallback
- Requires Pro or Business tier

### Scoring Dimensions (5 sub-scores each)

#### Design (weights in `packages/shared/src/constants/scoring.constants.ts`)
| Sub-Score | Weight | What It Measures | Source File |
|-----------|--------|------------------|-------------|
| typography | 0.20 | Font family count, heading hierarchy, size variance | `packages/heuristics/src/design/typography.ts` |
| colorHarmony | 0.25 | Color count, palette constraint, contrast ratio | `packages/heuristics/src/design/color-harmony.ts` |
| spacing | 0.15 | Consistent scale (4px/8px multiples), margin/padding variety | `packages/heuristics/src/design/spacing.ts` |
| visualHierarchy | 0.25 | H1 presence, heading nesting depth, section structure | `packages/heuristics/src/design/visual-hierarchy.ts` |
| layoutConsistency | 0.15 | Grid/flexbox usage, alignment consistency, line length | `packages/heuristics/src/design/layout.ts` |

#### Conversion
| Sub-Score | Weight | What It Measures | Source File |
|-----------|--------|------------------|-------------|
| ctaPresence | 0.25 | CTA count, above-fold, visual prominence | `packages/heuristics/src/conversion/cta-detection.ts` |
| formDesign | 0.15 | Field count, labels, submit button | `packages/heuristics/src/conversion/form-analysis.ts` |
| trustSignals | 0.20 | Testimonials, badges, social proof, partner logos | `packages/heuristics/src/conversion/trust-signals.ts` |
| valuePropClarity | 0.25 | Hero section, H1 quality, subheading presence | `packages/heuristics/src/conversion/value-proposition.ts` |
| frictionMinimization | 0.15 | DOM complexity, third-party scripts, form friction | `packages/heuristics/src/conversion/friction.ts` |

#### Engagement
| Sub-Score | Weight | What It Measures | Source File |
|-----------|--------|------------------|-------------|
| contentDensity | 0.20 | Word count, reading time | `packages/heuristics/src/engagement/content-quality.ts` |
| interactivity | 0.20 | Interactive elements, animations, transitions, video | `packages/heuristics/src/engagement/interactivity.ts` |
| mediaRichness | 0.20 | Image count, alt text coverage, video presence | `packages/heuristics/src/engagement/media-richness.ts` |
| scrollDepthSignals | 0.15 | Section count, sticky nav, scroll progress | `packages/heuristics/src/engagement/scroll-depth.ts` |
| loadPerformance | 0.25 | Third-party scripts, lazy loading adoption | `packages/heuristics/src/engagement/performance.ts` |

### AI Prompt Architecture
- Each dimension has a dedicated prompt builder: `packages/ai-scorer/src/prompts/{design,conversion,engagement}.prompt.ts`
- Prompts include: the anchor scores, a summary of raw metrics, and strict JSON schema for the response
- Response parser (`packages/ai-scorer/src/parsers/response-parser.ts`) strips markdown fences, parses JSON, and clamps scores to anchor ±2

### AI Provider Failover
```
FailoverProvider
  ├── Primary: AnthropicProvider (Claude)
  └── Fallback: OpenAIProvider (GPT-4o)
```
- If primary throws any error, automatically retries with fallback
- Both providers implement the same `AIProvider` interface
- Configured via environment variables (see Configuration section)

---

## 4. Backend API

### Server Setup (`apps/api/src/index.ts`)
- Express with CORS (origins from env), rate limiting, JSON body parsing (5MB limit)
- Stripe webhook route gets raw body (skips JSON parsing for signature verification)
- All routes mounted under `/api` prefix

### Middleware Stack
| Middleware | File | Purpose |
|-----------|------|---------|
| `rateLimitMiddleware` | `middleware/rate-limit.middleware.ts` | 30 requests/minute per IP |
| `authMiddleware` | `middleware/auth.middleware.ts` | Validates Supabase JWT from Authorization header |
| `usageMiddleware` | `middleware/usage.middleware.ts` | Checks tier limits + scoring model access |
| `errorHandler` | `middleware/error-handler.ts` | Global error handler, logs + returns 500 |

### Services
| Service | File | Purpose |
|---------|------|---------|
| `scoring.service.ts` | `services/scoring.service.ts` | Routes to heuristic or AI engine based on model selection |
| `evaluation.service.ts` | `services/evaluation.service.ts` | Orchestrates: run scoring → persist to DB → increment usage |

---

## 5. Chrome Extension

### Manifest V3 Configuration (`apps/extension/manifest.json`)
- Permissions: `activeTab`, `tabs`, `storage`, `scripting`
- Host permissions: `<all_urls>` (needed to inject content scripts)
- Background: service worker
- Action: popup

### Content Script Metrics Collectors
Three specialized collectors injected into the active tab:

| Collector | File | What It Extracts |
|-----------|------|-----------------|
| Design | `src/content/design-metrics.ts` | Font families, heading sizes, colors, spacing values, layout properties |
| Conversion | `src/content/conversion-metrics.ts` | CTA buttons (with text pattern matching), forms, trust signals, hero section |
| Engagement | `src/content/engagement-metrics.ts` | Word count, interactive elements, images/video, sticky nav, animations |

### Service Worker (`src/background/service-worker.ts`)
1. Receives `EVALUATE` message from popup
2. Captures screenshot via `chrome.tabs.captureVisibleTab()`
3. Injects content script and sends `COLLECT_METRICS` message
4. POSTs screenshot + metrics to backend API
5. Returns result to popup

### Popup UI (`src/popup/`)
- Dark theme with gradient accent colors
- Three views: Auth (login/signup), Main (evaluate + scores), Settings (plan + usage)
- Score display: overall ring gauge + three expandable dimension cards with sub-score bars
- Scoring model toggle: Rule-Based / AI+DOM tabs
- Strengths + improvements lists with color-coded bullets

### Auth (`src/auth/`)
- Supabase client with `chrome.storage.local` adapter (required for extensions)
- PKCE flow for OAuth (Google)
- Token stored in chrome.storage.local for API requests

---

## 6. Database Schema

Full schema: `apps/api/src/db/schema.sql`

### Tables

#### `profiles`
Extends Supabase `auth.users`. Auto-created via trigger on signup.
| Column | Type | Notes |
|--------|------|-------|
| id | UUID (PK) | References auth.users |
| email | TEXT | |
| full_name | TEXT | nullable |
| stripe_customer_id | TEXT | unique, nullable |
| tier | TEXT | 'free' / 'pro' / 'business' |

#### `subscriptions`
Mirrors Stripe subscription state, updated via webhooks.
| Column | Type | Notes |
|--------|------|-------|
| stripe_subscription_id | TEXT | unique |
| status | TEXT | trialing/active/canceled/etc. |
| trial_start, trial_end | TIMESTAMPTZ | nullable |
| cancel_at_period_end | BOOLEAN | |

#### `evaluations`
Stores every evaluation result with full breakdown.
| Column | Type | Notes |
|--------|------|-------|
| design_score, conversion_score, engagement_score, overall_score | NUMERIC(3,1) | 1-10 |
| design_breakdown, conversion_breakdown, engagement_breakdown | JSONB | Sub-score arrays |
| page_metrics | JSONB | Full PageMetrics snapshot |
| strengths, improvements | JSONB | String arrays |

#### `usage`
Monthly evaluation counter.
| Column | Type | Notes |
|--------|------|-------|
| user_id + month_year | UNIQUE | One row per user per month |
| evaluation_count | INTEGER | Incremented per evaluation |

### Row Level Security
All tables have RLS enabled. Users can only SELECT/UPDATE/INSERT their own rows (matched by `auth.uid()`).

---

## 7. Stripe Integration

### File: `apps/api/src/routes/subscription.routes.ts`

### Pricing Tiers
| Tier | Monthly | Yearly | Evals/Month | Models | History |
|------|---------|--------|-------------|--------|---------|
| Free | $0 | $0 | 3 | Heuristic only | 7 days |
| Pro | $19 | $149 | 100 | Both | 90 days |
| Business | $49 | $399 | Unlimited | Both | 365 days |

### Trial Configuration
- 5-day free trial on all paid plans
- Credit card required upfront (`payment_method_collection: 'always'`)
- Charges begin automatically when trial ends

### Webhook Events Handled
| Event | Action |
|-------|--------|
| `customer.subscription.created` | Upsert subscription record, set user tier |
| `customer.subscription.updated` | Update subscription record and tier |
| `customer.subscription.deleted` | Revert user to 'free' tier |
| `invoice.payment_failed` | Log warning |

### Checkout Flow
1. Extension calls `POST /api/stripe/checkout` with `priceId`
2. Backend creates/fetches Stripe customer, creates Checkout Session
3. Returns checkout URL → extension opens in new tab
4. User completes payment → Stripe fires webhooks → tier updated

---

## 8. Authentication

### Backend Auth Flow
1. Extension includes `Authorization: Bearer <supabase_jwt>` header
2. `authMiddleware` calls `supabase.auth.getUser(token)` to validate
3. Sets `req.userId` and `req.userEmail` for downstream handlers

### Extension Auth Flow
1. Supabase client configured with `chrome.storage.local` adapter
2. Supports email/password and OAuth (Google via PKCE)
3. Access token cached in `chrome.storage.local` under `auth_token` key
4. Token auto-refreshed by Supabase client

---

## 9. API Reference

### `POST /api/evaluate`
**Auth**: Required | **Middleware**: auth + usage

Request:
```json
{
  "url": "https://example.com",
  "scoringModel": "heuristic" | "ai_dom",
  "screenshotBase64": "<base64 PNG>",
  "metrics": { /* PageMetrics object */ },
  "viewport": { "width": 1280, "height": 720 }
}
```

Response:
```json
{
  "id": "uuid",
  "url": "https://example.com",
  "scoringModel": "heuristic",
  "overall": 7.2,
  "design": { "score": 7.5, "subScores": { "typography": { "score": 8, "explanation": "..." }, ... }, "explanation": "..." },
  "conversion": { "score": 6.8, "subScores": { ... }, "explanation": "..." },
  "engagement": { "score": 7.3, "subScores": { ... }, "explanation": "..." },
  "strengths": ["Good heading hierarchy.", ...],
  "improvements": ["Consider reducing color variety.", ...],
  "metadata": { "processingTimeMs": 1234, "aiProvider": null, "aiModel": null, "timestamp": "..." }
}
```

### `GET /api/evaluations?page=1&pageSize=20`
**Auth**: Required
Returns paginated evaluation history.

### `GET /api/evaluations/:id`
**Auth**: Required
Returns full evaluation detail.

### `GET /api/usage`
**Auth**: Required
Returns: `{ tier, evaluationsUsed, evaluationsLimit, periodStart, periodEnd }`

### `POST /api/auth/verify`
Body: `{ "accessToken": "..." }`
Returns: `{ userId, email, valid: true }`

### `POST /api/stripe/checkout`
**Auth**: Required
Body: `{ "priceId": "price_...", "successUrl": "...", "cancelUrl": "..." }`
Returns: `{ "url": "https://checkout.stripe.com/..." }`

### `POST /api/stripe/portal`
**Auth**: Required
Body: `{ "returnUrl": "..." }`
Returns: `{ "url": "https://billing.stripe.com/..." }`

### `POST /api/stripe/webhook`
Stripe signature verified. Handles subscription lifecycle events.

### `GET /api/health`
Returns: `{ "status": "ok", "timestamp": "..." }`

---

## 10. Configuration

### Environment Variables (`.env`)

```bash
# Supabase
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_ANON_KEY=eyJ...              # Public anon key (safe for client)
SUPABASE_SERVICE_KEY=eyJ...            # Service role key (server-only, bypasses RLS)

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_PRO_MONTHLY=price_...     # Create in Stripe Dashboard
STRIPE_PRICE_PRO_YEARLY=price_...
STRIPE_PRICE_BIZ_MONTHLY=price_...
STRIPE_PRICE_BIZ_YEARLY=price_...

# AI Providers
AI_PRIMARY_PROVIDER=anthropic          # or "openai"
AI_PRIMARY_MODEL=claude-sonnet-4-20250514
AI_PRIMARY_API_KEY=sk-ant-...
AI_FALLBACK_PROVIDER=openai            # or "anthropic"
AI_FALLBACK_MODEL=gpt-4o
AI_FALLBACK_API_KEY=sk-...

# Server
PORT=8787
NODE_ENV=development
CORS_ORIGINS=chrome-extension://YOUR_EXTENSION_ID,http://localhost:5173
```

### Extension Constants (`apps/extension/src/utils/constants.ts`)
Update these with your real values:
- `API_BASE_URL` — backend URL (localhost for dev, production URL for release)
- `SUPABASE_URL` — your Supabase project URL
- `SUPABASE_ANON_KEY` — your Supabase anon key

---

## 11. Next Steps to Go Live

### Phase 1: Infrastructure Setup
- [ ] **Create Supabase project** at https://supabase.com
  - Run `apps/api/src/db/schema.sql` in the SQL editor
  - Enable email/password auth in Authentication settings
  - (Optional) Enable Google OAuth provider
  - Copy the project URL, anon key, and service role key
- [ ] **Create Stripe account** at https://stripe.com
  - Create 2 products: "Picasso Pro" and "Picasso Business"
  - Add 2 prices to each product (monthly + yearly)
  - Configure all prices with `trial_period_days: 5`
  - Create a webhook endpoint pointing to `https://YOUR_API_URL/api/stripe/webhook`
  - Subscribe to events: `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`
  - Copy the secret key, webhook secret, and all 4 price IDs
- [ ] **Get AI API keys**
  - Anthropic: https://console.anthropic.com
  - OpenAI: https://platform.openai.com
- [ ] **Fill in `.env`** with all real values (copy from `.env.example`)

### Phase 2: Extension Assets
- [ ] **Generate extension icons** — 16x16, 32x32, 48x48, 128x128 PNG files
  - Place in `apps/extension/public/icons/`
  - Should represent the Picasso brand (paintbrush/palette/score gauge aesthetic)
- [ ] **Update extension constants** in `apps/extension/src/utils/constants.ts`
  - Set `API_BASE_URL` to your production API URL
  - Set Supabase URL and anon key

### Phase 3: Deploy Backend
- [ ] **Deploy API** to Vercel, Railway, or Fly.io
  - Set all environment variables in the hosting platform
  - Ensure the `/api/stripe/webhook` endpoint receives raw body (not parsed JSON)
- [ ] **Update CORS_ORIGINS** to include your Chrome extension ID: `chrome-extension://YOUR_ID`
- [ ] **Update Stripe webhook URL** to point to the deployed API

### Phase 4: Build & Test Extension
- [ ] Run `npm run build -w apps/extension` to build the extension
- [ ] Open `chrome://extensions` → Enable Developer mode → "Load unpacked" → select `apps/extension/dist/`
- [ ] Note the extension ID from the chrome://extensions page
- [ ] Test the full flow:
  - [ ] Sign up with email/password
  - [ ] Run a heuristic evaluation on any website
  - [ ] Verify scores display correctly with sub-score breakdowns
  - [ ] Check evaluation appears in history
  - [ ] Test upgrade flow (Stripe checkout → trial → tier change)
  - [ ] Test AI+DOM evaluation (requires Pro/Business tier)
  - [ ] Verify usage counter increments correctly
  - [ ] Test hitting the free tier limit (3 evaluations)

### Phase 5: Polish & Launch
- [ ] **QA across 20+ websites** — test diverse sites (SaaS, e-commerce, blog, portfolio, etc.)
- [ ] **Tune scoring thresholds** — adjust lookup tables in heuristic sub-scores if scores feel off
- [ ] **Chrome Web Store submission**
  - Prepare screenshots (1280x800 or 640x400)
  - Write store description and privacy policy
  - Submit for review at https://chrome.google.com/webstore/devconsole
- [ ] **Landing page** (optional) — consider adding a marketing page for the product

### Future Enhancements (Post-Launch)
- [ ] Team/workspace features for Business tier
- [ ] PDF report export
- [ ] Historical score tracking (score over time for a domain)
- [ ] Comparison mode (compare two URLs side-by-side)
- [ ] Competitive benchmarking (score vs. industry averages)
- [ ] Webhook/API for CI/CD integration (score on every deploy)
