# Nutri-Lens — Architecture Document

**Status:** Draft v2.1
**Date:** 2026-04-29
**Author:** Winston (System Architect) — updated via brainstorming session + web dashboard architecture decisions

---

## 1. Overview

Nutri-Lens is a mobile-first nutritional intelligence application built on the concept **"Capture Once, Use Forever"**. Users capture food data once (via NFC-e receipt scanning or OCR photo), and that data feeds a shared public product library used by all users. The core value is making nutritional tracking accessible and precise — without requiring nutritionist supervision.

The system prioritizes:
- **Non-blocking data capture**: NFC-e processed asynchronously, user never waits
- **Collaborative accuracy**: shared product library with per-batch nutritional tables
- **Adaptive precision**: exact data when available, automatic averages as fallback
- **Empathetic communication**: insights framed as guidance, never as failure

---

## 2. Technology Stack

| Layer           | Technology                                         | Rationale                                                                                                  |
| --------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Mobile Frontend | React Native (Expo SDK) + NativeWind               | Cross-platform (iOS/Android), fast iteration, Tailwind-based styling, large ecosystem                      |
| Web Frontend (V2) | Next.js (App Router) + Tailwind CSS             | Professional nutritionist dashboard; Server Components for data-heavy views; Vercel deploy (existing infra); same monorepo as mobile |
| Backend API     | NestJS (Node.js / TypeScript)                      | Structured layering, DI container, first-class TypeScript, good fit for orchestrating external AI services |
| Database        | PostgreSQL via Supabase                            | Managed Postgres, built-in Auth, Storage, Row-Level Security, real-time subscriptions                      |
| AI / OCR        | Multimodal LLM API (V1) → Hybrid ML Kit + text API (V2) | V1: proven accuracy; V2: ~90% cost reduction by sending text instead of image |
| Receipt Parsing | SEFAZ NFC-e HTML scraping (cheerio) + multi-state strategy | Strategy pattern allows adding new states without modifying core logic |
| External Data   | OpenFoodFacts API (https://br.openfoodfacts.org/)  | Free, open product database; contributions flow back upstream                                              |
| Auth            | Supabase Auth (email/social OAuth)                 | Tight integration with RLS policies, no extra auth server                                                  |
| Image Storage   | Supabase Storage                                   | Colocated with DB, RLS-governed, simple signed-URL pattern                                                 |
| Deployment      | Expo EAS (mobile builds) + GCP Cloud Run (NestJS)  | EAS for OTA + native builds; stateless pods for horizontal scale                                           |

---

## 3. High-Level Architecture

```
┌─────────────────────────────────────────────┐  ┌──────────────────────────────────────────┐
│             React Native App (Expo)          │  │     Next.js Web Dashboard (V2)           │
│  NativeWind UI · Expo Camera · React Query  │  │  Nutritionist interface · WebAuthn PRF   │
└──────────────┬──────────────────────────────┘  └──────────────────┬───────────────────────┘
               │  HTTPS / REST + Supabase Realtime                   │  HTTPS / REST
               └──────────────────────┬──────────────────────────────┘
                                      │
┌─────────────────────────────────────▼───────────────────────────────┐
│                        NestJS API Gateway                            │
│  Auth Guard · OCR Service · Receipt Service                         │
│  Products Service · Consumption Service · Professional Service (V2) │
└──────┬──────────────┬──────────────┬──────────────────────────────┘
       │              │              │
┌──────▼──────┐  ┌────▼────┐  ┌─────▼───────────────┐
│  Vision OCR │  │  SEFAZ  │  │  Supabase (Postgres) │
│  (Multimodal│  │  NFC-e  │  │  Auth · Storage · DB │
│   LLM API)  │  │ Scraper │  └─────────────────────┘
└─────────────┘  └─────────┘
       │
┌──────▼──────┐
│OpenFoodFacts│
│     API     │
└─────────────┘
```

---

## 4. Data Ingestion Strategy (Strategy Pattern)

The `ReceiptExtractorStrategy` contract supports multiple extraction sources without modifying core logic:

```typescript
interface ReceiptExtractorStrategy {
  extract(input: string): Promise<ExtractedProduct[]>;
}
```

| Strategy               | Implementation                             | Status  |
| ---------------------- | ------------------------------------------ | ------- |
| `SefazHtmlExtractor`   | Parses NFC-e public URL DOM via `cheerio`  | V1 (SC) |
| `SefazMultiStateExtractor` | Same pattern, parameterized by state   | V1 (best-effort for other states) |
| `VisionOcrExtractor`   | Sends product photo to multimodal LLM API  | V1      |
| `OpenFoodFactsExtractor` | Queries by EAN barcode                   | V1 (fallback) |
| `ManualInputExtractor` | User types nutritional table manually      | V1 (last resort, not shared) |

**NFC-e flow (non-blocking):**
1. User submits NFC-e URL → API responds immediately with `202 Accepted`
2. Background job extracts product names + EAN codes from receipt
3. For each product: tries OpenFoodFacts by EAN → falls back to OCR prompt to user
4. In-app notification: "3 products from your receipt need a photo to complete their nutritional data"
5. User captures photos at their convenience — app fully usable in the meantime

**Geographic scope:** Initial focus on SEFAZ-SC (tested). Other states attempted via the same strategy; failures degrade gracefully to manual/OCR fallback.

---

## 5. Product Library Model (Collaborative + Batch-Aware)

The product library is **public and shared** across all users. Key design decisions:

### 5.1 Batch-Level Nutritional Data

Products can vary between manufacturing batches (reformulations, seasonal changes). Nutritional tables are linked to a specific batch, not just the product:

```
product (EAN, name, brand, category)
  └── product_batch (lot_number, production_date)
        └── nutritional_table (calories, protein, carbs, fat, sodium, fiber, serving_size)
```

When a user registers a product, they may optionally specify the batch/lot. If omitted, data is linked to a "default" batch.

### 5.2 Precision Tiers

| Tier | Source | Shared with others? | Used in averages? |
|------|--------|--------------------|--------------------|
| Verified (automatic) | OpenFoodFacts or OCR auto-extracted | Yes | Yes |
| Manual (user-entered) | User typed table manually | No | No |
| Generic average | Auto-computed mean of all verified entries for that product | N/A | N/A |

**Generic average logic:** When a user logs "150g of rice" without specifying a brand, the system uses the mean nutritional values across all verified "rice" products in the library. This provides a good-enough estimate without requiring exact product selection.

### 5.3 Data Contribution

Verified tables extracted via OCR or OpenFoodFacts are contributed back to OpenFoodFacts when possible. The nutri-lens database does not monetize this data.

---

## 6. Consumption Tracking & Goals

### 6.1 User Goals

Users define personal nutritional targets (not requiring a nutritionist):

```typescript
interface UserGoals {
  dailyCalories: number;
  dailyProtein: number;   // grams
  dailyCarbs: number;     // grams
  dailyFat: number;       // grams
  // optional advanced targets (paid plan)
  dailySodium?: number;
  dailyFiber?: number;
}
```

User profile includes: weight, height, biological sex — used for automatic deficit/excess alerts.

### 6.2 Consumption Entry Modes

| Mode | Description | Precision |
|------|-------------|-----------|
| Product from library | Select verified product + quantity | Highest |
| Generic food | "150g of rice" mapped to generic average | Medium |
| Composite recipe | Multi-ingredient meal registered once, reused | High |
| Raw input (no product) | Quick log for tracked users | Low |

### 6.3 Alert Communication

Alerts must be empathetic and constructive — **never punitive**:

- ❌ "Você comeu mal essa semana"
- ✅ "Percebi que essa semana não foi possível seguir a dieta — veja como retomar o equilíbrio"

Deficit/excess detection uses user profile (weight, sex) + defined goals.

---

## 7. Freemium Model

| Feature | Free Plan | Paid Plan |
|---------|-----------|-----------|
| Product library access | Full read | Full read |
| NFC-e receipt scanning | Up to 25 products/month | Unlimited |
| Manual consumption logging | Unlimited | Unlimited |
| Basic analytics (daily/weekly) | Yes | Yes |
| Advanced insights & trends | No | Yes |
| Deficit/surplus intelligent alerts | Basic | Advanced |
| Widget + notifications | Yes | Yes |
| Data export | No | Yes |

**Pricing strategy:** Freemium with volume limit on the highest-value ingestion path (NFC-e). Users validate the product before paying. Advanced insights are the premium differentiator — not core tracking.

---

## 8. Frontend Architecture (React Native / Expo)

### 8.1 Design System

- **Dark Glassmorphism**: `BlurView` (Expo) for translucent backgrounds, NativeWind utilities (`bg-white/10`, `backdrop-blur-3xl`, `border-white/20`)
- **Optimistic UI**: slider/dial interactions for daily consumption update instantly before server confirmation

### 8.2 Project Structure

```
apps/mobile/
├── app/                    # Expo Router file-based routing
│   ├── (auth)/             # Unauthenticated stack
│   └── (app)/              # Authenticated stack
│       ├── dashboard/      # Daily consumption overview + goals
│       ├── scan/           # NFC-e URL input + camera OCR flow
│       ├── products/       # Product library browse + detail
│       ├── consumption/    # Log meal / quick entry
│       ├── recipes/        # Composite recipes
│       └── analytics/      # Weekly/monthly charts
├── components/
│   ├── ui/                 # Primitive atoms (Button, Card, Badge, BlurCard)
│   └── features/           # Feature-scoped composites
├── hooks/                  # Custom React hooks
├── lib/
│   ├── api/                # Typed Axios wrappers
│   └── supabase/           # Supabase client + auth helpers
└── types/                  # Shared TS types / Zod schemas
```

### 8.3 State Management

- **Server state**: React Query (`@tanstack/react-query`) — cache, refetch, optimistic updates
- **Local UI state**: `useState` / `useReducer` — no global store for UI-only concerns
- **Auth state**: Supabase `onAuthStateChange` via React Context

### 8.4 Offline Support

Products library and recipes are cached locally via React Query persistence. On-device cache allows reading without connectivity. Consumption logging queued offline and synced on reconnect.

---

## 9. Web Dashboard Architecture — V2 (Nutritionist Professional Interface)

### 9.1 Stack Decision

**Next.js (App Router)** — standalone app within the monorepo at `apps/web/`.

| Decision | Choice | Rationale |
|---|---|---|
| Framework | Next.js (App Router) | Server Components for data-heavy dashboard views; same TypeScript stack as mobile/API |
| Styling | Tailwind CSS | Consistent with NativeWind on mobile; same utility classes where applicable |
| Monorepo placement | `apps/web/` | Side-by-side with `apps/mobile/`; shared types via `packages/shared/` |
| Deploy | Vercel | Existing infrastructure; zero new ops burden |
| Auth pattern | Supabase Auth → JWT → NestJS | Same pattern as mobile; no separate web auth server |

### 9.2 Monorepo Structure

```
nutri-lens/                         # Turborepo root
├── apps/
│   ├── mobile/                     # Expo (React Native) app
│   └── web/                        # Next.js nutritionist dashboard (V2)
│       ├── app/                    # App Router
│       │   ├── (auth)/             # Login, WebAuthn registration
│       │   └── (dashboard)/        # Protected nutritionist area
│       │       ├── patients/       # Patient list + rankings
│       │       ├── patients/[id]/  # Individual patient detail
│       │       └── settings/       # Professional account settings
│       ├── components/
│       │   ├── ui/                 # Web-specific primitives (reuse from packages/ui where possible)
│       │   └── features/           # Dashboard-specific composites
│       ├── lib/
│       │   ├── api/                # Typed Axios wrappers → NestJS
│       │   ├── supabase/           # Supabase client (browser + server)
│       │   └── crypto/             # WebAuthn PRF + Web Crypto API helpers
│       └── types/                  # Web-specific TS types
├── packages/
│   └── shared/                     # Shared across apps
│       ├── types/                  # Domain types (Product, ConsumptionLog, UserGoals, etc.)
│       ├── validators/             # Zod schemas shared between mobile, web, and API
│       └── constants/              # Shared enums, limits, config keys
└── apps/api/                       # NestJS backend (existing)
```

### 9.3 E2EE on Web — WebAuthn PRF + Web Crypto API

The professional dashboard must decrypt patient data client-side, matching the E2EE guarantee of the mobile app. The web implementation uses the **WebAuthn PRF extension** as the key derivation mechanism, replacing `expo-secure-store` + biometric from mobile.

#### How it works

```
REGISTRATION (one-time, on professional account setup):
  1. Browser generates WebAuthn credential with PRF extension enabled
  2. Authenticator (Windows Hello / Touch ID / YubiKey) binds credential to device + origin
  3. PRF salt stored server-side (non-secret — just a deterministic input)
  4. PRF output = HKDF → E2EE decryption key (same key derivation as mobile PBKDF2/Argon2)
  5. Key used to decrypt patient key envelopes stored in Supabase

DECRYPTION (each session):
  1. Nutritionist opens dashboard → WebAuthn authentication triggered
  2. Authenticator produces PRF output (requires user presence: biometric or PIN)
  3. Browser derives decryption key from PRF output via Web Crypto API
  4. Patient data decrypted locally — server never receives key
  5. Key lives in memory only for session duration; cleared on tab close
```

#### Key derivation flow

```typescript
// Simplified — full implementation in apps/web/lib/crypto/
async function deriveKeyFromPRF(prfOutput: ArrayBuffer): Promise<CryptoKey> {
  const hkdfKey = await crypto.subtle.importKey('raw', prfOutput, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: PRF_SALT, info: new TextEncoder().encode('nutri-lens-v2') },
    hkdfKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );
}
```

#### Browser compatibility requirements

| Browser | PRF Support | Action |
|---|---|---|
| Chrome 116+ | ✅ Full | Supported |
| Safari 17+ | ✅ Full | Supported |
| Edge 116+ | ✅ Full (Windows Hello) | Supported |
| Firefox | ⚠️ Partial / no PRF | User prompted to switch to Chrome/Edge/Safari |

**Policy:** If browser does not support WebAuthn PRF, dashboard displays a browser upgrade/switch prompt. No server-side encryption fallback for professional accounts — E2EE is non-negotiable for patient data access.

#### Authenticator support

| Authenticator | Expected prevalence | Notes |
|---|---|---|
| Windows Hello (biometric/PIN) | High — primary target | Platform authenticator, zero extra hardware |
| Touch ID / macOS | Medium | Mac is expensive in Brazil; not primary target |
| YubiKey 5 series | Low — advanced users | Cross-platform, PRF-capable hardware key |
| Android fingerprint | Low | Mobile-first users unlikely to use web dashboard |

#### Cross-Device Recovery (new device setup)

The web E2EE key architecture separates two concerns:

- **The real decryption key** ("master key") — derived from the user's password via PBKDF2/Argon2. This key is the same on every device, forever. It is never stored anywhere in plaintext.
- **The device key** — the PRF output from WebAuthn on a specific device. Used only to protect the master key locally in the browser (via AES-GCM wrap), so the password is not needed on every session.

```
KEY ARCHITECTURE:

  password ──→ PBKDF2/Argon2 ──→ master_key (same on every device)
                                       │
                                       ▼
                              Supabase key envelope
                          (master_key encrypted per-patient)
                                       │
  On device A:                         │  On device B (new):
  PRF_A ──→ wraps master_key           │  PRF_B ──→ wraps master_key
  stored in localStorage (encrypted)   │  stored in localStorage (encrypted)
```

**New device flow (one-time, on first access):**

```
1. Nutricionista abre dashboard em dispositivo novo
2. Browser detecta: sem device key armazenada
3. Prompt: "Novo dispositivo detectado. Digite sua senha master para configurar este dispositivo."
4. password → PBKDF2/Argon2 → master_key (decifra envelopes dos pacientes)
5. WebAuthn registra novo credential com PRF no dispositivo novo
6. PRF_novo → cifra master_key → armazena em localStorage (encrypted)
7. Próximas sessões: WebAuthn PRF apenas — senha nunca mais pedida neste dispositivo
```

**Daily session flow (existing device):**

```
1. Nutricionista abre dashboard
2. WebAuthn prompt (Windows Hello / Touch ID)
3. PRF output → decifra master_key do localStorage
4. master_key disponível na memória → decifra dados dos pacientes
5. Sessão expira em 15 min de inatividade → master_key descartada da memória
```

**Password change flow:**

```
1. Nutricionista altera senha nas configurações
2. Nova senha → PBKDF2/Argon2 → new_master_key
3. Todos os envelopes de pacientes re-cifrados com new_master_key (server-side migration job)
4. Device key local re-cifrada: PRF → cifra new_master_key → atualiza localStorage
5. Outros dispositivos do nutricionista detectam envelope atualizado → pedem senha uma vez para re-bootstrap
```

**Rationale:** This is identical to how 1Password, Bitwarden, and iCloud Keychain handle cross-device sync. The password is the universal recovery mechanism; WebAuthn PRF is a convenience layer that eliminates the daily password prompt. Switching devices is a one-time password entry — not a repeated friction.

#### Key differences from mobile E2EE

| Aspect | Mobile (expo-secure-store) | Web (WebAuthn PRF) |
|---|---|---|
| Master key source | PBKDF2/Argon2 from password | PBKDF2/Argon2 from password (identical) |
| Daily auth gesture | Face ID / Touch ID | WebAuthn (Windows Hello / Touch ID) |
| Key storage on device | Secure enclave via expo-secure-store | master_key wrapped by PRF, stored in localStorage (AES-GCM encrypted) |
| New device setup | Password once → re-derive master_key | Password once → re-derive master_key → register new WebAuthn credential |
| Daily session | Biometric only (no password) | WebAuthn only (no password) |
| Key envelope in Supabase | master_key encrypted per-patient | Same envelope — identical master_key on both platforms |

### 9.4 Patient Data Access Flow (Web)

```
Nutritionist opens patient view
  → WebAuthn authentication (Windows Hello / Touch ID)
  → PRF output → HKDF → AES-GCM key in memory
  → Fetch encrypted patient data from NestJS (ciphertext only)
  → Decrypt client-side → render in dashboard
  → Key discarded on tab close / session timeout (15 min inactivity)
```

Session timeout: 15 minutes of inactivity triggers key discard and WebAuthn re-authentication prompt.

---

## 11. Backend Architecture (NestJS)

### 9.1 Module Structure

```
src/
├── app.module.ts
├── auth/                       # JWT validation, Supabase token verification
├── receipts/
│   ├── receipts.module.ts
│   ├── receipts.controller.ts  # POST /receipts (accepts NFC-e URL)
│   ├── receipts.service.ts     # Orchestrates strategy selection + async job
│   └── strategies/
│       ├── sefaz-html.extractor.ts
│       └── sefaz-multi-state.extractor.ts
├── ocr/
│   ├── ocr.module.ts
│   ├── ocr.controller.ts       # POST /ocr/analyze
│   └── ocr.service.ts          # Multimodal LLM call + normalization
├── products/
│   ├── products.module.ts
│   ├── products.controller.ts
│   ├── products.service.ts     # Library logic, average computation
│   └── products.repository.ts
├── consumption/
│   ├── consumption.module.ts
│   ├── consumption.controller.ts
│   ├── consumption.service.ts  # Daily log, goal comparison, alerts
│   └── consumption.repository.ts
├── recipes/
│   ├── recipes.module.ts
│   ├── recipes.controller.ts
│   ├── recipes.service.ts      # Composite macro aggregation
│   └── recipes.repository.ts
└── common/
    ├── guards/                 # AuthGuard (Supabase JWT)
    ├── interceptors/           # Logging, response serialization
    ├── filters/                # Global exception filter
    └── dto/                    # Shared DTOs (class-validator)
```

### 9.2 Layering Rules

| Layer      | Responsibility                                          | Must NOT               |
| ---------- | ------------------------------------------------------- | ---------------------- |
| Controller | Parse HTTP, validate DTO, call Service, return response | Contain business logic |
| Service    | Orchestrate domain operations, enforce business rules   | Query DB directly      |
| Repository | Issue DB queries via Supabase client                    | Contain business logic |

### 9.3 OCR Service — V1 vs V2

**V1:** Send image URL to multimodal LLM API (e.g. Gemini Vision). Simple, accurate, cost per image.

**V2 (Hybrid — ~90% cost reduction):**
1. ML Kit Text Recognition runs on-device (free, <1s, no connectivity needed)
2. Extracted raw text sent to LLM text API for structured parsing
3. Cost drops from ~$0.01/image to ~$0.001/text request

V2 requires Expo CNG (custom dev client). Not required for V1.

---

## 12. Data Model (PostgreSQL)

```sql
-- Auth managed by Supabase Auth (auth.users)

user_profiles (
  id              uuid PK FK → auth.users,
  weight_kg       numeric,
  height_cm       numeric,
  biological_sex  text,          -- 'M' | 'F'
  plan            text           -- 'free' | 'paid'
)

user_goals (
  id              uuid PK,
  user_id         uuid FK → user_profiles,
  daily_calories  numeric,
  daily_protein_g numeric,
  daily_carbs_g   numeric,
  daily_fat_g     numeric,
  daily_sodium_mg numeric,       -- optional
  daily_fiber_g   numeric,       -- optional
  active_from     date
)

products (
  id              uuid PK,
  ean             text UNIQUE,
  name            text,
  brand           text,
  category        text
)

product_batches (
  id              uuid PK,
  product_id      uuid FK → products,
  lot_number      text,
  production_date date
)

nutritional_tables (
  id              uuid PK,
  batch_id        uuid FK → product_batches,
  source          text,          -- 'openfoodfacts' | 'ocr_auto' | 'manual'
  serving_size_g  numeric,
  calories        numeric,
  protein_g       numeric,
  carbs_g         numeric,
  fat_g           numeric,
  sodium_mg       numeric,
  fiber_g         numeric,
  contributed_by  uuid FK → auth.users  -- null if auto-extracted
)

consumption_logs (
  id              uuid PK,
  user_id         uuid FK → auth.users,
  logged_at       timestamptz,
  product_id      uuid FK → products,   -- null if generic
  generic_food    text,                 -- e.g. "rice", "chicken breast"
  quantity_g      numeric,
  nutritional_snapshot jsonb            -- denormalized at log time
)

recipes (
  id              uuid PK,
  user_id         uuid FK → auth.users,
  name            text,
  servings        integer
)

recipe_items (
  id              uuid PK,
  recipe_id       uuid FK → recipes,
  product_id      uuid FK → products,
  quantity_g      numeric
)

receipt_imports (
  id              uuid PK,
  user_id         uuid FK → auth.users,
  nfce_url        text,
  state           text,          -- 'SC' | 'SP' | ...
  status          text,          -- 'pending' | 'processing' | 'done' | 'failed'
  products_found  integer,
  products_missing integer,
  created_at      timestamptz
)
```

### Row-Level Security (RLS)

- `user_profiles`, `user_goals`, `consumption_logs`, `recipes`, `recipe_items`, `receipt_imports`: `user_id = auth.uid()`
- `products`, `product_batches`, `nutritional_tables`: **public read**, write restricted to service role (API) for verified sources; manual entries by user isolated via `contributed_by` + RLS

---

## 13. Authentication Flow

```
Mobile App
  → Supabase Auth (email/password or OAuth)
  → Receives JWT (access_token)
  → Attaches as Bearer token to NestJS API requests
  → NestJS AuthGuard verifies JWT against Supabase JWKS
  → Extracts user_id, injects into request context
```

---

## 14. Non-Functional Requirements

| Concern        | Approach                                                                                             |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| Latency (scan) | NFC-e returns 202 immediately; OCR target < 5s; show skeleton UI after capture                       |
| Offline        | Product library + recipes cached via React Query; consumption logging queued offline                 |
| Security       | HTTPS everywhere; secrets in env vars; RLS on all tables; no PII in logs                             |
| Scalability    | Stateless NestJS pods on GCP Cloud Run; Supabase pgBouncer for connection pooling                    |
| Cost control   | Free plan capped at 25 products/month via receipt import; OCR V2 hybrid reduces per-request cost ~90% |
| Observability  | Structured JSON logs (NestJS Logger); Sentry for error tracking; Supabase Dashboard for DB metrics   |

---

## 15. Pricing Model

### Consumer Plans

| Plan     | Monthly    | Annual          | Benefit              |
| -------- | ---------- | --------------- | -------------------- |
| Free     | R$ 0       | R$ 0            | 25 products/month via NFC-e, basic analytics |
| Paid     | R$ 29,90   | R$ 299,00 (2 months free) | Unlimited NFC-e + advanced insights |

### Professional Plans (V2)

| Plan            | Monthly    | Annual      | Benefit                     |
| --------------- | ---------- | ----------- | --------------------------- |
| Per patient     | R$ 10,00/patient | —     | Pay per active patient      |
| Unlimited       | R$ 99,90   | R$ 999,00   | Unlimited patients          |

**Notes:**
- Professional plan is independent of the consumer paid plan
- A nutritionist can use the per-patient model for small practices and upgrade to unlimited when it becomes cost-effective (~10+ patients)
- Billing and subscription management: to be defined (Stripe or similar)

---

## 16. Key Architectural Decisions & Trade-offs

| Decision                  | Chosen                                          | Alternative                        | Reason                                                              |
| ------------------------- | ----------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------- |
| NFC-e processing          | Async (202 + background job + in-app notification) | Sync (user waits)              | Non-blocking UX; receipt can have 50+ products                      |
| OCR provider (V1)         | Multimodal LLM API                              | Google Cloud Vision (text only)    | Understands table structure semantically, not just raw text         |
| OCR strategy (V2)         | ML Kit on-device + LLM text API                 | Full on-device VLM (llama.rn)      | 90% cost reduction; works on all devices; VLM requires 6GB+ RAM     |
| Product data ownership    | Public shared library                           | Per-user private products          | Collaborative accuracy; users benefit from each other's scans       |
| Nutritional precision      | Batch-level tables + generic averages           | Single table per product           | Handles reformulations; graceful fallback for unspecified products  |
| Manual entry isolation    | Not shared, not used in averages                | Allow sharing manual entries       | Prevents user error from propagating to other users                 |
| Freemium gate             | 25 products/month via NFC-e import              | Feature-gated (lock advanced UI)   | Volume limit is intuitive; users understand they're hitting a cap   |
| Geographic scope          | SC first-class, other states best-effort        | SC only                            | Strategy pattern makes expansion low-risk; tests available for SC   |
| Open data contribution    | Contribute OCR results to OpenFoodFacts         | Build proprietary database         | Aligns with open-source values; strengthens community library       |
| State management          | React Query + Context                           | Redux / Zustand                    | Server state dominates; no global UI state needed                   |
| Web dashboard stack (V2)  | Next.js (App Router) in monorepo                | Expo Web / separate repo           | Server Components for data-heavy views; Vercel deploy; shared TS types via packages/shared |
| E2EE on web (V2)          | WebAuthn PRF + Web Crypto API (HKDF → AES-GCM) | Password-only (Opção A) / mobile-approval (Opção B) | True E2EE without password prompt; Windows Hello + Touch ID as authenticators; no server-side fallback for professionals |
| Browser policy for web E2EE | Chrome 116+ / Safari 17+ / Edge 116+ required | Graceful fallback to server-side encryption | E2EE is non-negotiable for patient data; unsupported browsers prompted to upgrade/switch |

---

## 17. Roadmap Scope

### V1 — Core (current focus)
- NFC-e import (SEFAZ-SC primary, other states best-effort)
- OCR via multimodal LLM API
- OpenFoodFacts integration by EAN
- Public product library with batch-level nutritional tables
- Generic product averages
- Daily consumption logging
- User goals + empathetic deficit/excess alerts
- Basic analytics (daily/weekly/monthly)
- Widget + in-app notifications
- Freemium: 25 products/month free

### V2 — Professional Mode
- Nutritionist account type (validated via CFN registration)
- Patient management dashboard
- Professional-configured goals for patients
- OCR hybrid (ML Kit on-device + LLM text API) for cost reduction

### V3 — Scale & Engagement
- Light gamification (streaks — single element, not full system)
- On-device VLM inference via llama.rn (for supported devices)
- SEFAZ expansion to additional states with dedicated test coverage
- Data export (paid plan)

---

## 18. Technical Notes

### OCR Parser — Brazilian Label Format

Brazilian nutritional labels follow ANVISA RDC 429/2020. The OCR normalization layer must map Portuguese field names to internal domain model:

| Label field (PT) | Internal field |
|---|---|
| Valor energético | calories |
| Carboidratos | carbs_g |
| Proteínas | protein_g |
| Gorduras totais | fat_g |
| Sódio | sodium_mg |
| Fibra alimentar | fiber_g |
| Porção | serving_size |

This is an implementation detail of `OcrService.normalize()`, not a regulatory requirement.

### CFN Professional Validation

Nutritionist accounts are validated against the CFN (Conselho Federal de Nutricionistas) public API:

```
POST https://cnn.cfn.org.br/application/front-resource/get
Content-Type: application/json

{ "comando": "get-nutricionista", "options": { "nome": "<name>", "geral": true } }
```

Response fields used for validation:

| Field | Usage |
|---|---|
| `registro` | CRN registration number shown to user |
| `crn` | Regional council number (1–10) |
| `situacao` | Must be `"ATIVO"` to approve account |
| `tipo_registro` | Accept `"NUTRICIONISTA DEFINITIVO"` and `"NUTRICIONISTA PROVISORIO"` |

API is fully public (CORS `*`, no auth token required). Validation flow:
1. User submits full name + CRN number during professional signup
2. NestJS queries CFN API by name
3. Match found by `registro` field against submitted CRN
4. `situacao === 'ATIVO'` required — rejected otherwise
5. Professional account activated on match; manual review queue for edge cases

### Billing

Stripe for subscription management (consumer paid plan + professional plans). Brazilian CPF/CNPJ collection required for fiscal compliance.

## 19. Open Questions

1. **Stripe Brazil**: confirm Stripe support for Brazilian Real (BRL) subscriptions and PIX payment method
2. **CFN edge cases**: what happens if a nutritionist's `situacao` changes to non-ATIVO after account creation? Periodic re-validation job needed?
3. ~~**WebAuthn PRF cross-device recovery**~~ — **RESOLVED (2026-04-29):** Cross-device recovery uses a password-derived key path (PBKDF2/Argon2) as a one-time bootstrap on new devices. Daily use remains WebAuthn PRF only. See Section 9.3 — Key Recovery below.
