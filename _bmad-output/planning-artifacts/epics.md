---
stepsCompleted:
  [
    "step-01-validate-prerequisites",
    "step-02-design-epics",
    "step-03-create-stories",
    "step-04-final-validation",
  ]
inputDocuments:
  - "_bmad-output/planning-artifacts/prd.md"
  - "_bmad-output/planning-artifacts/architecture.md"
  - "_bmad-output/planning-artifacts/project-context.md"
---

# nutri-lens - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for nutri-lens, decomposing the requirements from the PRD and Architecture into implementable stories.

## Requirements Inventory

### Functional Requirements

**Authentication & Account Management**

- FR1: User can create account with email and password
- FR2: User can authenticate via OAuth (Google)
- FR3: User can enable biometric authentication (Face ID / Touch ID) for app unlock
- FR4: User can recover account access on a new device using password to re-derive the encryption key
- FR5: User can delete their account and all associated data completely and irreversibly
- FR6: User can access the privacy policy from within the app at any time
- FR7: User provides explicit informed consent for health data collection during onboarding

**Profile & Goals Configuration**

- FR8: User can configure basic health profile (weight, height, biological sex, nutritional objective)
- FR9: User receives automatic nutritional goal suggestions based on configured profile
- FR10: User can manually define nutritional goals (calories, protein, carbs, fat; sodium and fiber optional)
- FR11: User can configure which macros to display as priority on the dashboard (simple mode: single macro visible)
- FR12: System automatically restricts suggestions/recommendations module for users under 18, without blocking tracking and logging

**Data Capture & Import**

- FR13: User can import an NFC-e (electronic invoice) via URL for batch product capture
- FR14: System processes NFC-e import asynchronously, returning immediate confirmation to the user
- FR15: User receives in-app notification when NFC-e processing is complete, indicating how many products were added
- FR16: User can photograph a product label for automatic nutritional table extraction via OCR
- FR17: User can search a product by EAN code for automatic lookup in OpenFoodFacts
- FR18: User can register a product manually as an isolated entry (not shared with the public library)
- FR19: User can estimate meal macros by photographing a plated meal (V1.5; result always shown as "estimate")

**Product Library & Recipes**

- FR20: User can search the public collaborative library by product name or EAN
- FR21: User sees the nutritional data source badge for each product (OpenFoodFacts / OCR / manual / estimate)
- FR22: System automatically calculates nutritional averages for generic products from verified library entries
- FR23: User can create a composite recipe specifying ingredients in grams or milliliters
- FR24: System calculates and displays the aggregated nutritional profile of a recipe based on its ingredients
- FR25: User can add metadata to recipe ingredients (seasonings and zero-kcal additions) without impacting caloric calculation
- FR26: User sees a confidence badge on a product when three or more concordant sources confirm nutritional data
- FR27: User can report incorrect nutritional data on any nutritional table
- FR28: User can view the list of products pending a photo after an NFC-e import
- FR29: System preserves lot-level traceability per product (optional lot number on nutritional table) to support reformulation variants

**Consumption Logging**

- FR30: User can log consumption of a library product with quantity in grams or milliliters
- FR31: User can log consumption of a generic food (using the calculated library average)
- FR32: User can log consumption of a composite recipe as a single meal entry
- FR33: User sees projected impact on daily total before confirming a consumption log entry
- FR34: User can log a meal in under 10 seconds (quick log) from the main screen
- FR35: User can edit or delete consumption logs for the current day
- FR36: User can log consumption for previous dates to correct history

**Dashboard & Progress**

- FR37: User sees a consolidated daily consumption summary versus goals (calories, protein, carbs, fat)
- FR38: User receives an empathetic alert when reaching 80% of any tracked macro limit
- FR39: User sees a daily deficit or excess indicator with a recovery message, never punitive
- FR40: User sees nutritional goal progress in the device home screen widget
- FR41: User can access consumption history for the last 30 days (free plan) or unlimited (paid plan)
- FR42: User can access basic consumption analytics with a daily view

**Notifications**

- FR43: User receives a push notification when NFC-e is successfully processed
- FR44: User receives a push notification when products from NFC-e are pending a photo
- FR45: User receives a push notification when approaching the limit of any tracked macro
- FR46: User receives a gentle re-engagement notification after 3 days without logging any consumption
- FR47: User receives a daily logging reminder notification at a configured time

**Plans & Payments**

- FR48: User can activate a 7-day free trial of the paid plan at the time of registration
- FR49: User receives an empathetic transition message when downgraded from paid to free plan after trial
- FR50: User can subscribe to the paid plan via credit card (Stripe) or PIX
- FR51: Paid plan user accesses advanced analytics, intelligent insights, curated recipe suggestions, and unlimited history
- FR52: Paid plan user can export full data history (V3+)

**Professional Features — V2**

- FR53: Nutritionist can create a professional account with automatic validation via CFN API by CRN number
- FR54: System periodically re-validates CRN status of active professional accounts via CFN
- FR55: Nutritionist can configure personalized nutritional goals for each patient
- FR56: Patient can grant explicit consent to share consumption data with a specific nutritionist
- FR57: Patient can revoke nutritionist access to their data at any time, with immediate effect
- FR58: Patient can view a log of when the nutritionist accessed their data
- FR59: Nutritionist views a web dashboard with patients ranked by attention needed (days off-goal)
- FR60: Nutritionist views an adherence indicator per patient (days logged / total days)
- FR61: Nutritionist can send a logging reminder to a specific patient directly through the app
- FR62: Nutritionist can access and decrypt patient consumption data exclusively with active biometric authentication

**System Operations & Monitoring**

- FR63: System runs daily health check on SEFAZ extractor with three rotating test receipts
- FR64: System provides automatic reprocessing queue for NFC-e and OCR jobs with up to 3 attempts
- FR65: System moves persistently failing jobs to dead letter queue and triggers an alert for manual investigation
- FR66: Operator receives an alert when SEFAZ extractor success rate drops below 90%
- FR67: Operator receives escalated storage usage alerts for Supabase (60%, 80%, 95% of plan limit)
- FR68: System applies circuit breaker on OCR API after consecutive failures, pausing the queue and alerting the operator
- FR69: Operator can reprocess dead letter queue jobs after fixing the root cause of failure
- FR70: System applies automatic fallback to OCR via prompt when the SEFAZ extractor fails on a specific job
- FR71: System records structured logs of all ingestion operations (NFC-e, OCR, OpenFoodFacts) for diagnosis via GCP Cloud Run

**Data Quality & Integrity**

- FR72: System applies minimum concordance threshold between sources before including OCR data in shared library averages
- FR73: System automatically contributes verified OCR results back to OpenFoodFacts (V1.5)
- FR74: System displays a data source badge on each user nutritional entry (OpenFoodFacts / OCR / manual / estimate)
- FR75: User can search for a product with autocomplete returning results within 300ms after typing pause

**Compliance & Privacy**

- FR76: System stores sensitive user health data with encryption at rest; data shared with professionals is transmitted and stored exclusively as ciphertext, with decryption occurring only on the client
- FR77: System collects and stores user age during onboarding to enforce minor restrictions server-side

### Non-Functional Requirements

**Performance**

- NFR-P1: `/dashboard/summary` endpoint responds in under 2 seconds for any user with up to 1 year of history
- NFR-P2: Product autocomplete returns results within 300ms after typing pause (debounced)
- NFR-P3: Label OCR (end-to-end) completes in under 5 seconds; above 8 seconds the system displays an empathetic progress message
- NFR-P4: NFC-e import returns `202 Accepted` immediately; in-app notification arrives within 60 seconds after job completion
- NFR-P5: App initializes and reaches the main screen in under 3 seconds on minimum-spec devices (iOS 16 / Android 8.0+)

**Security**

- NFR-S1: All data in transit travels exclusively via TLS 1.2+
- NFR-S2: Sensitive health data (weight, height, biological sex, goals, consumption history) is encrypted at rest in Supabase
- NFR-S3: Data shared between patient and nutritionist is stored as ciphertext on the server; server has no decryption capability (E2EE client-side architecture — V2)
- NFR-S4: E2EE decryption keys are derived on the client via PBKDF2/Argon2 and stored in device secure enclave via `expo-secure-store`; never transmitted in plaintext to the server
- NFR-S5: Professional account requires biometric authentication as decryption trigger; without active biometric, patient data remains inaccessible even with an open session (V2)
- NFR-S6: All payment transactions processed via Stripe (PCI-DSS compliant); nutri-lens server never stores card data
- NFR-S7: Rate limiting applied on NFC-e import and OCR endpoints to prevent cost abuse per user or IP
- NFR-S8: Audit logs of nutritionist access to patient data are immutable and visible to the patient (V2)

**Reliability**

- NFR-R1: BullMQ processes NFC-e and OCR jobs with automatic retry of up to 3 attempts with exponential backoff
- NFR-R2: Persistently failing jobs are moved to dead letter queue; operator alerted within 5 minutes
- NFR-R3: OCR API circuit breaker pauses queue after 5 consecutive failures and emits alert; reactivation requires manual operator action
- NFR-R4: SEFAZ health check runs daily with 3 rotating receipts; alert fires if success rate drops below 90%
- NFR-R5: SEFAZ extractor failures on individual jobs trigger automatic fallback to OCR via prompt — no manual intervention needed
- NFR-R6: Supabase storage consumption monitored with escalated alerts at 60%, 80%, and 95% of plan limit

**Scalability**

- NFR-SC1: Backend (GCP Cloud Run) scales horizontally without code changes; target support for 10,000 monthly active users within 12 months post-launch
- NFR-SC2: BullMQ queue supports ingestion spikes without degrading API response time — jobs processed FIFO with configurable concurrency per job type
- NFR-SC3: Collaborative product library cached locally via React Query with persistence — accessible offline and tolerant to network latency
- NFR-SC4: `/dashboard/summary` endpoint uses server-side aggregation in a single request instead of multiple client queries, ensuring performance regardless of user history volume

**Integration**

- NFR-I1: OpenFoodFacts queried by EAN with 5-second timeout; automatic fallback to OCR if API unavailable
- NFR-I2: CFN API queried by CRN number with 30-day cache; circuit breaker activates after 3 consecutive failures; account accepted as "validation pending" during API unavailability (V2)
- NFR-I3: Verified OCR contributions sent back to OpenFoodFacts contribution API after reaching concordance threshold (V1.5)
- NFR-I4: SEFAZ-SC extractor uses Strategy Pattern (cheerio); adding new states requires no rewrite of core processing logic

### Additional Requirements (from Architecture)

- **Monorepo structure:** Turborepo root with `apps/mobile/` (Expo), `apps/api/` (NestJS), and `apps/web/` (Next.js V2); shared types in `packages/shared/`
- **No starter template:** Greenfield project — architecture defines the structure from scratch
- **Database migrations:** Supabase PostgreSQL schema must be set up (migrations) for all tables: `user_profiles`, `user_goals`, `products`, `product_batches`, `nutritional_tables`, `consumption_logs`, `recipes`, `recipe_items`, `receipt_imports`
- **RLS policies:** Row-Level Security policies required on all user-scoped tables
- **OpenFoodFacts seeding:** Library must be pre-seeded with OpenFoodFacts data as a V1 launch prerequisite
- **BullMQ setup:** Redis-backed job queues required for NFC-e and OCR processing pipelines
- **Observability stack:** Sentry (free tier) + GCP Cloud Run structured logs + email alerts must be configured from V1
- **Expo EAS configuration:** EAS build config for TestFlight (iOS) and Internal Track (Android) distribution
- **NativeWind/Dark Glassmorphism design system:** `BlurView` + NativeWind utilities (`bg-white/10`, `backdrop-blur-3xl`, `border-white/20`) define the visual language
- **React Query persistence:** Product library and recipe cache must persist locally for offline support
- **Strategy Pattern implementation:** `ReceiptExtractorStrategy` interface + `SefazHtmlExtractor` and `VisionOcrExtractor` must be implemented correctly before any receipt parsing
- **NestJS layering:** Controller → Service → Repository strictly enforced; no business logic in controllers or repositories

### UX Design Requirements

No dedicated UX design document found. UX requirements extracted from PRD and Architecture:

- UX-DR1: Dark Glassmorphism design system — `BlurView` (Expo) for translucent card backgrounds, NativeWind utilities (`bg-white/10`, `backdrop-blur-3xl`, `border-white/20`) for opacity and blur effects across all screens
- UX-DR2: Onboarding must complete in under 2 minutes and present two clear entry paths: "I have a receipt" (NFC-e) and "I want to log directly" (product/camera)
- UX-DR3: Pre-confirmation impact preview on every consumption log entry — "After this meal: X of Y remaining"
- UX-DR4: Data source badge visible on every nutritional entry — user always knows if data is OpenFoodFacts / OCR / manual / estimate
- UX-DR5: All alerts and messages must be empathetic and constructive — never punitive (examples defined in PRD)
- UX-DR6: Simple mode — user can configure dashboard to show a single macro (e.g., carbohydrates only for diabetic patients)
- UX-DR7: Product autocomplete with debounced search (<300ms) — product name + EAN + confidence badge inline
- UX-DR8: Quick log flow — complete meal registration from main screen in under 10 seconds
- UX-DR9: iOS WidgetKit + Android App Widget showing daily macro progress bars (calories, protein, carbs, fat)
- UX-DR10: Push notification permission requested contextually — only after first background process completes (not during onboarding)
- UX-DR11: Optimistic UI for consumption log interactions — slider/dial updates instant before server confirmation

### FR Coverage Map

```
FR1:  Epic 1 — Email/password account creation
FR2:  Epic 1 — Google OAuth authentication
FR3:  Epic 1 — Biometric auth (Face ID/Touch ID)
FR4:  Epic 1 — Account recovery on new device
FR5:  Epic 1 — Full account deletion (LGPD)
FR6:  Epic 1 — Privacy policy accessible in-app
FR7:  Epic 1 — Explicit health data consent
FR8:  Epic 1 — Health profile setup (weight, height, sex, objective)
FR9:  Epic 1 — Auto goal suggestion from profile
FR10: Epic 1 — Manual nutritional goal definition
FR11: Epic 1 — Macro display configuration (simple mode)
FR12: Epic 1 — Under-18 module restriction (server-side)
FR13: Epic 2 — NFC-e URL import
FR14: Epic 2 — Async NFC-e processing (202 + BullMQ)
FR15: Epic 2 — In-app notification: NFC-e complete
FR16: Epic 2 — Product label OCR via camera
FR17: Epic 2 — EAN barcode → OpenFoodFacts lookup
FR18: Epic 2 — Manual isolated product entry
FR19: V1.5 — Meal photo estimation (out of V1 scope)
FR20: Epic 2 — Product library search by name/EAN
FR21: Epic 2 — Data source badge on every product
FR22: Epic 2 — Generic product nutritional average
FR23: Epic 4 — Composite recipe creation
FR24: Epic 4 — Recipe macro aggregation
FR25: Epic 4 — Zero-kcal ingredient metadata
FR26: Epic 2 — Confidence badge (3+ concordant sources)
FR27: Epic 2 — Report incorrect nutritional data
FR28: Epic 2 — Pending photo products list after NFC-e
FR29: Epic 2 — Lot-level nutritional traceability
FR30: Epic 3 — Log product from library with quantity
FR31: Epic 3 — Log generic food (library average)
FR32: Epic 3 — Log composite recipe as meal entry
FR33: Epic 3 — Pre-confirmation impact preview
FR34: Epic 3 — Quick log (<10 seconds)
FR35: Epic 3 — Edit/delete today's logs
FR36: Epic 3 — Log for past dates
FR37: Epic 3 — Consolidated daily dashboard summary
FR38: Epic 3 — Empathetic 80% macro alert
FR39: Epic 3 — Deficit/excess indicator (never punitive)
FR40: Epic 4 — Home screen widget (macro progress)
FR41: Epic 3 — 30-day history (free) / unlimited (paid)
FR42: Epic 4 — Basic daily analytics
FR43: Epic 5 — Push: NFC-e processed
FR44: Epic 5 — Push: products pending photo
FR45: Epic 5 — Push: 80% macro limit approaching
FR46: Epic 5 — Push: 3-day re-engagement
FR47: Epic 5 — Push: daily logging reminder
FR48: Epic 5 — 7-day free trial on signup
FR49: Epic 5 — Empathetic trial downgrade message
FR50: Epic 5 — Stripe + PIX subscription
FR51: Epic 5 — Paid plan feature access
FR52: V3+ — Data export (out of V1 scope)
FR53: V2  — Nutritionist CFN validation
FR54: V2  — Periodic CRN re-validation
FR55: V2  — Professional-configured patient goals
FR56: V2  — Patient consent for data sharing
FR57: V2  — Patient access revocation
FR58: V2  — Nutritionist access log (patient visible)
FR59: V2  — Web dashboard (patients ranked by attention)
FR60: V2  — Patient adherence indicator
FR61: V2  — In-app patient logging reminder
FR62: V2  — Biometric-gated patient data decryption
FR63: Epic 6 — SEFAZ daily health check (3 rotating receipts)
FR64: Epic 2, Story 2.1 — BullMQ auto-retry (3 attempts, exponential backoff)
FR65: Epic 2, Story 2.1 — Dead letter queue + operator alert
FR66: Epic 6 — Alert: SEFAZ success rate <90%
FR67: Epic 6 — Escalated Supabase storage alerts (60/80/95%)
FR68: Epic 2 — OCR API circuit breaker
FR69: Epic 2 — DLQ reprocessing by operator
FR70: Epic 2 — Auto-fallback SEFAZ → OCR prompt
FR71: Epic 6 — Structured logs (GCP Cloud Run)
FR72: Epic 2 — OCR concordance threshold for shared library
FR73: V1.5 — OpenFoodFacts OCR contribution (out of V1 scope)
FR74: Epic 2 — Data source badge on nutritional entries
FR75: Epic 2 — Product autocomplete <300ms
FR76: Epic 1 — Health data encryption at rest + E2EE architecture
FR77: Epic 1 — Age collection + minor restriction (server-side)
```

## Epic List

### V1 — Core Product (Fully Functional App)

> Goal: User can register, capture products, log consumption, track goals, subscribe, and the system is fully monitored. Zero broken flows.

1. **Epic 1: Authentication & Onboarding** — Technical foundation (monorepo, Supabase schema, shared packages) + Supabase Auth (email + OAuth), biometric auth, onboarding flow, profile + goals setup, LGPD consent
2. **Epic 2: Product Discovery & Capture** — BullMQ job infrastructure (prerequisite for async NFC-e), NFC-e async import (SEFAZ-SC), product label OCR, OpenFoodFacts EAN lookup, manual entry, product library browse + search
3. **Epic 3: Daily Consumption Tracking** — Daily consumption logging (product/generic/recipe), quick log, pre-confirmation preview, dashboard summary, empathetic alerts, history
4. **Epic 4: Recipes & Basic Analytics** — Composite recipe builder, recipe macro aggregation, basic analytics (daily view). _(Home screen widget moved to V1.5)_
5. **Epic 5: Notifications & Subscription** — Push notifications, Stripe + PIX subscription, 7-day trial, freemium enforcement, empathetic downgrade
6. **Epic 6: Monitoring & Observability** — SEFAZ health check, Sentry error tracking, GCP Cloud Run structured logs, Supabase storage alerts, DLQ operator alerts

### V1.5 — Enhancements (after V1 is stable in production)

> Goal: Power-user features and data quality improvements. FR19, FR40, FR73.

7. **Epic 7: Meal Photo Estimation & OCR Contribution** — Meal photo macro estimation (always marked "estimate"), verified OCR auto-contributed back to OpenFoodFacts
8. **Epic 8: Home Screen Widget** — iOS WidgetKit + Android App Widget showing daily macro progress bars (requires stable logging + dashboard first)

### V2 — Professional Features (separate release cycle)

> Goal: Nutritionist accounts, patient data sharing, E2EE, web dashboard. FR53–FR62.

9. **Epic 9: Nutritionist Accounts & CFN Validation** — Professional account creation with CFN/CRN API validation, periodic re-validation, circuit breaker
10. **Epic 10: Patient Data Sharing & Consent** — Patient consent, nutritionist goal configuration per patient, access revocation, audit log, E2EE client-side encryption
11. **Epic 11: Nutritionist Web Dashboard** — Next.js web app, patient list ranked by attention needed, adherence indicators, in-app logging reminders, biometric-gated decryption

### V3+ — Long-term Roadmap

> Goal: Advanced data portability. FR52.

12. **Epic 12: Full Data Export** — Paid plan user exports full history (CSV + JSON)

<!-- Repeat for each epic in epics_list (N = 1, 2, 3...) -->

## Epic 1: Authentication & Onboarding

**Goal:** Enable users to create accounts, authenticate (email/OAuth/biometric), complete onboarding with profile + goals, and manage privacy/consent. Includes the technical foundation stories (monorepo, Supabase schema, shared packages) as internal prerequisites within this epic. After this epic, a user can register, log in, configure their profile and nutritional goals, and the system is ready for product data to be added.

**FR Coverage:** FR1–FR12, FR76, FR77
**NFR Coverage:** NFR-S1, NFR-S2, NFR-S4, NFR-P5

### Story 1.1: Turborepo Monorepo Initialization

As a developer,
I want a properly configured Turborepo monorepo with `apps/mobile/`, `apps/api/`, and `packages/shared/`,
So that all future development follows a consistent structure with shared types and zero code duplication between apps.

**Acceptance Criteria:**

**Given** the developer runs `pnpm install` from the repo root
**When** the command completes
**Then** all workspaces resolve correctly and `pnpm --filter mobile dev`, `pnpm --filter api dev` each start their respective apps without errors

**Given** the `packages/shared/` package exists
**When** `apps/mobile` imports a type from `@nutri-lens/shared`
**Then** TypeScript resolves it correctly with strict mode enabled (`"strict": true` in tsconfig)

**Given** Turborepo pipeline is configured
**When** `pnpm build` is run from root
**Then** `packages/shared` builds before `apps/mobile` and `apps/api` (correct dependency order)

---

### Story 1.2: Expo Mobile App Scaffold

As a developer,
I want a working Expo SDK (latest stable) React Native app with Expo Router, NativeWind, and the Dark Glassmorphism design tokens configured,
So that all future screens are built on a consistent visual foundation.

**Acceptance Criteria:**

**Given** the developer runs `pnpm --filter mobile dev`
**When** the app loads in Expo Go / simulator
**Then** the app displays a placeholder home screen using Dark Glassmorphism styles (`BlurView` background, `bg-white/10` card, `border-white/20` border)

**Given** Expo Router is configured
**When** a new file is added to `apps/mobile/app/`
**Then** it is automatically registered as a route without manual configuration

**Given** NativeWind is configured
**When** a component uses Tailwind utility classes (`bg-white/10`, `backdrop-blur-3xl`)
**Then** the styles apply correctly on both iOS and Android

**Given** TypeScript strict mode is enabled
**When** any `any` type is used explicitly
**Then** TypeScript compiler reports an error

---

### Story 1.3: NestJS API Scaffold

As a developer,
I want a working NestJS API with proper module structure (auth, receipts, ocr, products, consumption, recipes, common), TypeScript strict mode, and global exception filter,
So that all future API features are built on a consistent, well-layered architecture.

**Acceptance Criteria:**

**Given** the developer runs `pnpm --filter api dev`
**When** the API starts
**Then** `GET /health` returns `{ status: 'ok' }` with HTTP 200

**Given** the module structure exists (`auth/`, `receipts/`, `ocr/`, `products/`, `consumption/`, `recipes/`, `common/`)
**When** a new feature is added
**Then** it follows the Controller → Service → Repository pattern with DTOs in `common/dto/`

**Given** the global exception filter is configured
**When** an unhandled exception occurs
**Then** the API returns a structured JSON error response (not a raw stack trace)

**Given** TypeScript strict mode is enabled (`"strict": true`)
**When** any `any` type is used explicitly
**Then** TypeScript compiler reports an error

---

### Story 1.4: Supabase Schema & RLS Policies

As a developer,
I want all database tables created with correct schema and Row-Level Security policies,
So that user data is isolated and the API can perform all required operations safely.

**Acceptance Criteria:**

**Given** the migration is applied to Supabase
**When** all tables are inspected
**Then** the following tables exist with correct columns: `user_profiles`, `user_goals`, `products`, `product_batches`, `nutritional_tables`, `consumption_logs`, `recipes`, `recipe_items`, `receipt_imports`

**Given** RLS is enabled on `user_profiles`, `user_goals`, `consumption_logs`, `recipes`, `recipe_items`, `receipt_imports`
**When** an authenticated user queries any of these tables
**Then** they can only read/write rows where `user_id = auth.uid()`

**Given** RLS is configured on `products`, `product_batches`, `nutritional_tables`
**When** any authenticated user queries these tables
**Then** they can read all rows (public read), but write operations are restricted to service role (API)

**Given** the Supabase client is configured in `apps/mobile/lib/supabase/` and `apps/api/`
**When** each app makes a request
**Then** it uses the correct Supabase URL and anon/service key from environment variables

---

### Story 1.5: Shared Types Package

As a developer,
I want all domain types (Product, ConsumptionLog, UserGoals, etc.) defined once in `packages/shared/types/` and Zod validators in `packages/shared/validators/`,
So that mobile, web, and API share a single source of truth for data contracts.

**Acceptance Criteria:**

**Given** `packages/shared` is built
**When** `apps/mobile` and `apps/api` import from `@nutri-lens/shared`
**Then** all domain types and Zod validators resolve correctly

**Given** a domain type changes in `packages/shared`
**When** `pnpm build` is run from root
**Then** TypeScript errors surface in any app that violates the updated contract

**Given** Zod schemas are defined for all API payloads
**When** an invalid payload is submitted to any NestJS endpoint
**Then** `class-validator` or the Zod pipe rejects it with a structured 400 response

---

---

### Story 1.6: Email & OAuth Authentication

As a new user,
I want to create an account with email/password or sign in with Google,
So that I can access the app and my data is securely associated with my account.

**Acceptance Criteria:**

**Given** the user is on the sign-up screen
**When** they submit a valid email + password
**Then** a Supabase Auth account is created and the user is redirected to onboarding

**Given** the user taps "Sign in with Google"
**When** they complete the OAuth flow
**Then** a Supabase Auth session is created and the user is redirected to onboarding (new) or dashboard (returning)

**Given** the user enters an invalid email format or password under 8 characters
**When** they attempt to submit
**Then** an inline validation error appears before any API call is made

**Given** a returning user opens the app
**When** their Supabase session is still valid
**Then** they are taken directly to the dashboard without re-authenticating

---

### Story 1.7: Onboarding — Profile & Goals Setup

As a new user,
I want to complete onboarding in under 2 minutes by setting my health profile and nutritional goals,
So that I can start using the app with personalized targets immediately.

**Acceptance Criteria:**

**Given** the user completes sign-up
**When** they reach the onboarding flow
**Then** it presents: (1) health data consent, (2) profile (weight, height, sex, objective), (3) goals (auto-suggested), (4) entry path selection — in that exact order

**Given** the user enters their weight, height, sex, and selects an objective (e.g., "gain muscle mass")
**When** they proceed to goals step
**Then** the app auto-suggests daily targets (calories, protein, carbs, fat) based on the profile

**Given** the auto-suggested goals are displayed
**When** the user wants to adjust them
**Then** they can edit each macro value manually before confirming

**Given** the user completes onboarding
**When** the total time from sign-up to first dashboard view is measured
**Then** it must be achievable in under 2 minutes

**Given** the user is under 18 years old (age collected during onboarding)
**When** they complete onboarding
**Then** the suggestions/recommendations module is disabled server-side, but logging and tracking remain fully available

---

### Story 1.8: LGPD Consent & Privacy

As a user,
I want to explicitly consent to health data collection and be able to delete my account at any time,
So that I have full control over my sensitive data as required by LGPD.

**Acceptance Criteria:**

**Given** the user is in the onboarding consent step
**When** they view the consent screen
**Then** it clearly explains what health data is collected and why (purpose limitation), with a link to the privacy policy

**Given** the user does not grant consent
**When** they attempt to proceed
**Then** the app does not collect any health data and offers to exit or use limited mode

**Given** the privacy policy link is tapped anywhere in the app
**When** it opens
**Then** it displays inline (not external browser) without requiring an active session

**Given** the user navigates to account settings
**When** they tap "Delete account and all data"
**Then** after a confirmation step, all their data is deleted from Supabase irreversibly and they are signed out

---

### Story 1.9: Biometric Authentication

As a user,
I want to enable Face ID / Touch ID to unlock the app,
So that I don't need to enter my password on every session while keeping my data secure.

**Acceptance Criteria:**

**Given** the user is setting up their account
**When** they are prompted for biometric setup
**Then** it is optional for consumer users (can skip with PIN/password fallback)

**Given** the user has enabled biometric authentication
**When** they open the app after it was backgrounded or closed
**Then** `expo-local-authentication` prompts biometric verification before showing the dashboard

**Given** biometric authentication fails 3 times
**When** the user is locked out
**Then** they are offered a password fallback to regain access

**Given** the user is on a new device
**When** they log in with email/password
**Then** the key envelope is retrieved from Supabase and the key is re-derived, then stored in the new device's secure enclave via `expo-secure-store`

---

### Story 1.10: Dashboard Goals Display Configuration

As a user,
I want to choose which macros appear on my dashboard,
So that I can focus on what matters most to me (e.g., carbohydrates only, for diabetics).

**Acceptance Criteria:**

**Given** the user is in profile settings
**When** they configure visible macros
**Then** they can select one or more of: calories, protein, carbs, fat, sodium (optional), fiber (optional)

**Given** the user selects "simple mode" (single macro visible)
**When** they view the dashboard
**Then** only the selected macro is shown as the primary progress indicator

**Given** the user has configured visible macros
**When** the widget is updated
**Then** the widget also reflects the user's configured macro visibility preferences

---

## Epic 2: Product Discovery & Capture

**Goal:** Enable all product data capture paths — NFC-e async import, OCR label scan, OpenFoodFacts EAN lookup, manual entry — plus the BullMQ job infrastructure (prerequisite for async processing) and the collaborative product library with search, confidence badges, and data source transparency. After this epic, a user has a populated product library and can find any product they've captured.

**FR Coverage:** FR13–FR18, FR20–FR22, FR26–FR29, FR64–FR65, FR68–FR70, FR72, FR74–FR75
**NFR Coverage:** NFR-P2, NFR-P3, NFR-P4, NFR-I1, NFR-I4, NFR-R1–NFR-R5, NFR-S7

### Story 2.1: BullMQ Job Infrastructure & Reliability

As a system operator,
I want NFC-e and OCR jobs processed reliably with automatic retry, dead letter queue, and circuit breaker,
So that transient failures are handled automatically and persistent failures are surfaced for manual investigation.

**Acceptance Criteria:**

**Given** a BullMQ job fails on the first attempt
**When** the retry policy is applied
**Then** it retries up to 3 times with exponential backoff before moving to the DLQ

**Given** a job is moved to the dead letter queue
**When** 5 minutes pass
**Then** an email alert is sent to the operator (FR65, NFR-R2)

**Given** the OCR API returns 5 consecutive failures
**When** the circuit breaker threshold is reached
**Then** the OCR queue is paused and an operator alert fires; reactivation requires manual operator action (NFR-R3)

**Given** the operator has fixed the root cause of DLQ failures
**When** they trigger reprocessing (FR69)
**Then** DLQ jobs are re-enqueued and processed normally

---

### Story 2.2: NFC-e Async Import (SEFAZ-SC)

As a user,
I want to paste an NFC-e URL and have my grocery receipt processed in the background,
So that all purchased products are added to my library without waiting and without manual entry.

**Acceptance Criteria:**

**Given** the user submits a valid SEFAZ-SC NFC-e URL
**When** the request hits `POST /receipts`
**Then** the API returns `202 Accepted` immediately (non-blocking) and a BullMQ job is enqueued

**Given** the BullMQ job processes the NFC-e
**When** processing completes successfully
**Then** an in-app notification fires within 60 seconds: "Receipt processed — X products added. Y products need a photo."

**Given** the NFC-e URL belongs to a state other than SC
**When** the extractor processes it
**Then** the system attempts extraction via the same Strategy Pattern; on failure, it gracefully degrades to the OCR prompt fallback

**Given** the SEFAZ extractor fails on a specific job
**When** the fallback triggers
**Then** the affected products are added to the pending-photo queue automatically (FR70)

**Given** the user navigates to the pending products screen
**When** products are awaiting a photo
**Then** they see a list of product names with a "Take photo" action for each (FR28)

---

### Story 2.3: Product Label OCR

As a user,
I want to photograph a product label and have the nutritional table extracted automatically,
So that I can add precise nutritional data for products not found in the shared library.

**Acceptance Criteria:**

**Given** the user taps "Scan label" and captures a photo
**When** the image is sent to `POST /ocr/analyze`
**Then** the OCR service calls the multimodal LLM API and returns structured nutritional data within 5 seconds

**Given** OCR extraction takes longer than 8 seconds
**When** the user is waiting
**Then** an empathetic progress message is displayed (e.g., "Analyzing your label... almost there!")

**Given** the OCR result is returned
**When** the user confirms the extracted data
**Then** the product is saved to the library with source badge "OCR" and the concordance threshold check is applied (FR72)

**Given** the OCR result contains Portuguese ANVISA label field names (e.g., "Valor energético", "Carboidratos")
**When** `OcrService.normalize()` processes the response
**Then** all fields are correctly mapped to internal domain model fields (calories, carbs_g, protein_g, fat_g, sodium_mg, fiber_g, serving_size_g)

---

### Story 2.4: OpenFoodFacts EAN Lookup

As a user,
I want to search a product by barcode (EAN) and have its nutritional data retrieved from OpenFoodFacts automatically,
So that I can add verified products without manual OCR when a barcode is available.

**Acceptance Criteria:**

**Given** the user enters or scans an EAN barcode
**When** the lookup is triggered
**Then** `GET /products/ean/:ean` queries OpenFoodFacts with a 5-second timeout

**Given** OpenFoodFacts returns a match
**When** the result is displayed
**Then** the product appears with source badge "OpenFoodFacts" and all available nutritional fields populated

**Given** OpenFoodFacts is unavailable or times out
**When** the fallback triggers
**Then** the user is prompted to take a label photo (OCR fallback — NFR-I1)

**Given** the product is found on OpenFoodFacts
**When** it's added to the library
**Then** it's visible in the public collaborative library for all users immediately

---

### Story 2.5: Manual Product Entry

As a user,
I want to manually enter a product's nutritional table as a last resort,
So that I can still log consumption even when no automated capture method works.

**Acceptance Criteria:**

**Given** the user taps "Enter manually"
**When** they complete the nutritional table form
**Then** the product is saved with source badge "manual" and is NOT included in public library averages

**Given** a manual product is saved
**When** it appears in search results
**Then** it is only visible to the user who created it (not shared to the collaborative library)

---

### Story 2.6: Product Library Search & Confidence Badge

As a user,
I want to search the collaborative product library by name or EAN with fast autocomplete,
So that I can quickly find products when logging meals.

**Acceptance Criteria:**

**Given** the user types in the product search field
**When** they pause typing
**Then** autocomplete results appear within 300ms (debounced — FR75, NFR-P2)

**Given** a product has 3 or more concordant verified sources
**When** it appears in search results or product detail
**Then** a confidence badge is displayed (FR26)

**Given** the user views a product
**When** they see the nutritional data
**Then** the data source badge is always visible (OpenFoodFacts / OCR / manual / estimate — FR21, FR74)

**Given** the user finds incorrect nutritional data
**When** they tap "Report incorrect data"
**Then** a report is submitted and a confirmation message is shown (FR27)

---

### Story 2.7: SEFAZ Health Check & Monitoring

As a system operator,
I want the SEFAZ extractor health checked daily with automated alerts,
So that parsing failures are detected before users are affected.

**Acceptance Criteria:**

**Given** the daily health check job runs at 6am
**When** it tests 3 rotating known-good NFC-e receipts
**Then** it records the success/failure rate for each (FR63)

**Given** the success rate drops below 90%
**When** the threshold check runs
**Then** an operator alert fires within 5 minutes (FR66, NFR-R4)

**Given** all 3 test receipts fail
**When** the job completes
**Then** the alert includes: "SEFAZ extractor: 0% — 3/3 test receipts failed" with enough context for diagnosis

---

## Epic 3: Daily Consumption Tracking

**Goal:** Enable users to log daily consumption (library product, generic food, composite recipe), see real-time goal progress via the dashboard, receive empathetic alerts, use quick log, and access history. This is the daily-use core of the app. After this epic, a user can track everything they eat and see their progress against goals.

**FR Coverage:** FR30–FR39, FR41
**NFR Coverage:** NFR-P1, NFR-SC4

### Story 3.1: Log Consumption from Library

As a user,
I want to log a product from my library with quantity,
So that my daily macro totals update accurately in real time.

**Acceptance Criteria:**

**Given** the user searches for and selects a product
**When** they enter quantity (in grams or ml)
**Then** a pre-confirmation preview shows: "After this meal: X kcal of Y total, Z protein of W total" (FR33)

**Given** the user confirms the log entry
**When** it's saved
**Then** the dashboard macro totals update immediately (optimistic UI)

**Given** the reference serving size is 100g but the user logs 200g
**When** the quantity is displayed
**Then** it shows clearly: "Reference serving: 100g. You are logging: 200g (2 servings)"

---

### Story 3.2: Log Generic Food & Recipe

As a user,
I want to log a generic food (e.g., "rice") using library averages, or log a composite recipe,
So that I can track consumption even without an exact product match.

**Acceptance Criteria:**

**Given** the user searches for "rice" and no exact brand match is found
**When** a generic average exists in the library
**Then** "Rice (average)" appears with a note: "Using average estimate. Add a product photo for precision." (FR31)

**Given** the user selects a composite recipe
**When** they log it
**Then** the aggregated macro totals from all recipe ingredients are added to the daily log (FR32)

---

### Story 3.3: Quick Log

As a user,
I want to log a meal in under 10 seconds from the main screen,
So that the habit of logging doesn't interrupt my daily flow.

**Acceptance Criteria:**

**Given** the user is on the main screen
**When** they tap the quick log button
**Then** the product search is immediately focused and ready for input — no intermediate screens

**Given** the user selects a recently used product
**When** they confirm without changing quantity
**Then** the log entry is saved with the last-used quantity and the flow completes in under 10 seconds total

---

### Story 3.4: Dashboard Summary

As a user,
I want to see a consolidated daily macro progress view,
So that I know at a glance how I'm tracking against my goals.

**Acceptance Criteria:**

**Given** the user opens the dashboard
**When** `GET /dashboard/summary` is called
**Then** it returns all daily consumption totals vs. goals in a single response within 2 seconds (FR37, NFR-P1)

**Given** the user has configured visible macros (Story 2.5)
**When** the dashboard renders
**Then** only the user's configured macros are shown as primary progress bars

**Given** the user reaches 80% of any tracked macro
**When** the threshold is crossed
**Then** an empathetic in-app alert fires: "You're close to your [macro] limit today" (FR38)

**Given** the day ends with a macro deficit or excess
**When** the user views the daily summary
**Then** a recovery message is shown — empathetic and constructive, never punitive (FR39)

---

### Story 3.5: Edit, Delete & Historical Logging

As a user,
I want to edit or delete today's logs and add entries for past dates,
So that I can correct mistakes and maintain accurate history.

**Acceptance Criteria:**

**Given** the user views today's log
**When** they long-press a log entry
**Then** edit and delete options appear

**Given** the user selects a past date from the calendar
**When** they add a log entry
**Then** it is saved with the correct date and reflected in analytics for that day (FR36)

**Given** the user on the free plan views history
**When** they navigate beyond 30 days
**Then** they see a paywall prompt to upgrade to the paid plan (FR41)

---

## Epic 4: Recipes & Basic Analytics

**Goal:** Enable composite recipe creation with macro aggregation and basic analytics (daily view). After this epic, a user can build reusable multi-ingredient meals and review their history visually. Home screen widget moved to Epic 8 (V1.5) — requires stable app first.

**FR Coverage:** FR23–FR25, FR42
**NFR Coverage:** NFR-SC3

### Story 4.1: Composite Recipe Builder

As a user,
I want to create a composite recipe with ingredients and quantities,
So that I can log multi-ingredient meals as a single entry repeatedly.

**Acceptance Criteria:**

**Given** the user creates a new recipe
**When** they add ingredients (products from library) with quantities in grams or ml
**Then** the recipe's aggregated nutritional profile is calculated and displayed (FR24)

**Given** the user adds a seasoning or zero-calorie addition (e.g., salt)
**When** it is marked as a zero-kcal addition
**Then** it is saved as metadata on the recipe item and does NOT affect caloric calculation (FR25)

**Given** the recipe is saved
**When** the user views their recipes list
**Then** the recipe appears with its name, number of servings, and total macro summary

---

### Story 4.2: Basic Analytics — Daily View

As a user,
I want to see basic analytics of my consumption over time,
So that I can understand my nutritional patterns.

**Acceptance Criteria:**

**Given** the user opens the analytics screen
**When** the daily view is selected
**Then** they see their macro totals per day with comparison to their goals for each day in the selected period

**Given** the free plan user views analytics
**When** they try to access data beyond 30 days
**Then** a paywall prompt appears (FR41)

---

---

## Epic 5: Notifications & Subscription

**Goal:** Implement push notifications for all trigger types, Stripe + PIX subscription billing, 7-day free trial with empathetic downgrade, and freemium plan enforcement. After this epic, the monetization loop is complete and users are engaged through contextual notifications.

**FR Coverage:** FR43–FR51
**NFR Coverage:** NFR-S6

### Story 5.1: Push Notifications

As a user,
I want to receive relevant push notifications for receipt processing, pending photos, goal alerts, and re-engagement,
So that I stay informed and maintain my tracking habit.

**Acceptance Criteria:**

**Given** the first background process (NFC-e or OCR) completes
**When** the user hasn't yet been asked for push permission
**Then** the system prompts for push notification permission contextually (not during onboarding — FR10 trigger logic)

**Given** an NFC-e job completes successfully
**When** the user has push notifications enabled
**Then** a notification fires: "Your receipt is ready — X products added" (FR43)

**Given** an NFC-e job completes with unresolved products
**When** the user has push notifications enabled
**Then** a notification fires: "Y products need a photo to complete their data" (FR44)

**Given** the user hasn't logged any consumption in 3 days
**When** the re-engagement job runs
**Then** a gentle notification fires: "Your goals are here whenever you're ready" (FR46)

**Given** the user configured a daily reminder time
**When** that time passes without a log entry
**Then** the reminder notification fires: "Haven't heard from you today — everything ok?" (FR47)

---

### Story 5.2: Stripe + PIX Subscription

As a user,
I want to subscribe to the paid plan via credit card or PIX,
So that I can access unlimited history, advanced analytics, and other premium features.

**Acceptance Criteria:**

**Given** a new user completes signup
**When** they are shown the plans screen
**Then** a 7-day free trial of the paid plan is offered automatically (FR48)

**Given** the 7-day trial expires
**When** the user hasn't subscribed
**Then** they receive an empathetic downgrade message: "Your trial has ended. Your data is safe — upgrade anytime to continue." (FR49)

**Given** the user selects the paid plan
**When** they choose PIX as payment method
**Then** a PIX QR code is generated via Stripe and displayed for payment (FR50)

**Given** the user's subscription is active
**When** they access history beyond 30 days or advanced analytics
**Then** the content is accessible without a paywall prompt (FR51)

**Given** the user cancels their subscription
**When** their billing period ends
**Then** they are downgraded to free plan with the empathetic message and their data is preserved

---

## Epic 6: Monitoring & Observability

**Goal:** Configure the full observability stack — Sentry error tracking, GCP Cloud Run structured logs, SEFAZ daily health check with automated alerts, and escalated Supabase storage monitoring. After this epic, the operator can maintain system health without manual checks and failures surface before users are affected.

**FR Coverage:** FR63, FR66, FR67, FR71
**NFR Coverage:** NFR-R4, NFR-R6, NFR-SC1

### Story 6.1: Sentry & Structured Logging

As a system operator,
I want all errors captured in Sentry and all ingestion operations logged as structured JSON in GCP Cloud Run,
So that I can diagnose issues quickly without manual log parsing.

**Acceptance Criteria:**

**Given** any unhandled exception occurs in the NestJS API
**When** Sentry is configured
**Then** the error appears in the Sentry dashboard with full context (user ID, job ID, stack trace)

**Given** an NFC-e, OCR, or OpenFoodFacts operation runs
**When** it logs output
**Then** all logs are structured JSON including: operation type, job ID, user ID (anonymized), duration, success/failure, error code if applicable (FR71)

**Given** the developer opens GCP Cloud Run logs
**When** they filter by operation type
**Then** they can trace a specific job end-to-end from enqueue to completion

---

### Story 6.2: Storage Monitoring & Escalated Alerts

As a system operator,
I want escalated alerts when Supabase storage approaches its plan limit,
So that I can act before the system becomes unavailable.

**Acceptance Criteria:**

**Given** a scheduled monitoring job runs
**When** Supabase storage usage reaches 60%, 80%, or 95% of the plan limit
**Then** an email alert fires at each threshold with the current usage percentage and estimated time to limit (FR67, NFR-R6)

**Given** the alert fires at 95%
**When** the operator receives it
**Then** it includes a direct link to Supabase billing/upgrade page and recommended immediate actions

---

---

# V1.5 — Enhancements

---

## Epic 7: Meal Photo Estimation & OCR Contribution

**Goal:** Enable meal macro estimation from a photo (always flagged as "estimate") and automatic contribution of verified OCR data back to OpenFoodFacts. After this epic, users can get quick estimates for plated meals and the collaborative library improves automatically over time.

**FR Coverage:** FR19, FR73
**NFR Coverage:** NFR-I3
**Dependency:** Epic 2 (OCR pipeline and concordance threshold logic must be complete)

### Story 7.1: Meal Photo Macro Estimation

As a user,
I want to photograph a plated meal and receive a macro estimate,
So that I can log consumption even when I can't identify individual ingredients.

**Acceptance Criteria:**

**Given** the user taps "Estimate meal from photo" and captures a photo
**When** the image is sent for analysis
**Then** the multimodal LLM returns estimated calories, protein, carbs, and fat within 8 seconds

**Given** the estimation result is displayed
**When** the user views it
**Then** it is always labeled "Estimate" with a disclaimer: "This is an AI estimate — actual values may vary"

**Given** the user confirms the estimate
**When** it is saved to the log
**Then** the source badge shows "estimate" (not OCR or OpenFoodFacts) and it is never used in library averages

**Given** the estimation takes longer than 5 seconds
**When** the user is waiting
**Then** an empathetic progress message is displayed (e.g., "Analyzing your meal...")

---

### Story 7.2: OCR to OpenFoodFacts Contribution

As the system,
I want to automatically contribute verified OCR nutritional data back to OpenFoodFacts,
So that the global collaborative library improves over time from nutri-lens usage.

**Acceptance Criteria:**

**Given** an OCR-captured product reaches the concordance threshold (3+ concordant verified sources)
**When** the contribution job runs
**Then** the structured nutritional data is submitted to the OpenFoodFacts contribution API (NFR-I3)

**Given** the OpenFoodFacts contribution API is unavailable
**When** the contribution job fails
**Then** it retries with exponential backoff and does NOT block the user flow

**Given** a contribution is successfully submitted
**When** the operator checks logs
**Then** a structured log entry records: product EAN, contribution timestamp, fields submitted, API response

---

## Epic 8: Home Screen Widget

**Goal:** Enable users to monitor daily macro progress directly from their home screen without opening the app. After this epic, users have ambient awareness of their nutritional goals throughout the day.

**FR Coverage:** FR40
**Dependency:** Epic 3 (consumption logging and dashboard summary must be stable), Epic 1 Story 1.10 (macro display configuration)

### Story 8.1: iOS WidgetKit Home Screen Widget

As an iOS user,
I want a home screen widget showing my daily macro progress,
So that I can check my progress at a glance without opening the app.

**Acceptance Criteria:**

**Given** the user installs the nutri-lens widget on their iOS home screen
**When** they log a new meal in the app
**Then** the widget updates within the same background sync cycle

**Given** the widget is active
**When** it refreshes in the background
**Then** it refreshes at least every 30 minutes with the latest consumption data (FR40)

**Given** the user has configured visible macros (Story 1.10)
**When** the widget renders
**Then** it shows only the user's configured macros as progress bars

**Given** the user is not logged in
**When** the widget renders
**Then** it shows a prompt to open the app, not an error or blank state

---

### Story 8.2: Android App Widget

As an Android user,
I want a home screen widget showing my daily macro progress,
So that I can check my progress at a glance without opening the app.

**Acceptance Criteria:**

**Given** the user adds the nutri-lens widget to their Android home screen
**When** they log a new meal in the app
**Then** the widget updates within the next background sync cycle

**Given** the widget is active
**When** it refreshes
**Then** it refreshes at least every 30 minutes with the latest consumption data

**Given** the user has configured visible macros (Story 1.10)
**When** the widget renders
**Then** it reflects the user's configured macro visibility preferences

---

---

# V2 — Professional Features

---

## Epic 9: Nutritionist Accounts & CFN Validation

**Goal:** Enable professional nutritionist accounts with CRN number validation via the CFN API, periodic re-validation, and circuit breaker for API unavailability. After this epic, nutritionists can create and maintain a verified professional account.

**FR Coverage:** FR53, FR54
**NFR Coverage:** NFR-I2
**Dependency:** Epic 1 (auth infrastructure must be complete)

### Story 9.1: Nutritionist Account Creation & CFN Validation

As a nutritionist,
I want to create a professional account validated by my CRN number via the CFN API,
So that my professional status is verified and patients can trust my credentials.

**Acceptance Criteria:**

**Given** a user selects "Create nutritionist account" during signup
**When** they enter their CRN number
**Then** the system queries the CFN API with a 30-day cache and circuit breaker (NFR-I2)

**Given** the CFN API confirms the CRN as active
**When** the validation completes
**Then** the account is created with professional role and the user can access the nutritionist dashboard

**Given** the CFN API is unavailable
**When** the validation is attempted
**Then** the account is created with status "validation pending" and the system retries automatically

**Given** the CRN number is invalid or inactive
**When** the validation fails definitively
**Then** the user is shown a clear error message with instructions to verify their CRN

---

### Story 9.2: Periodic CRN Re-validation

As the system,
I want to periodically re-validate active professional CRN numbers via the CFN API,
So that accounts of nutritionists who have lost their professional license are automatically restricted.

**Acceptance Criteria:**

**Given** a professional account exists with a validated CRN
**When** the periodic re-validation job runs (30-day interval)
**Then** the CRN status is queried again via CFN API

**Given** the CRN is no longer active on re-validation
**When** the job processes the result
**Then** the professional account is suspended and the nutritionist receives an email notification

**Given** the CFN API circuit breaker is active (3 consecutive failures)
**When** re-validation is attempted
**Then** the account remains in its current status and the operator is alerted

---

## Epic 10: Patient Data Sharing & Consent

**Goal:** Enable patients to share consumption data with a nutritionist under explicit consent, with full control over access revocation, an audit log visible to the patient, and end-to-end encryption ensuring the server never has access to decrypted patient data.

**FR Coverage:** FR55–FR58
**NFR Coverage:** NFR-S3, NFR-S5, NFR-S8
**Dependency:** Epic 9 (nutritionist accounts), Epic 1 (biometric auth + secure enclave storage)

### Story 10.1: Patient Consent & Data Sharing

As a patient,
I want to explicitly consent to share my consumption data with a specific nutritionist,
So that I stay in full control of who can access my health information.

**Acceptance Criteria:**

**Given** a nutritionist shares an invite link with a patient
**When** the patient opens it in the app
**Then** they see a clear consent screen explaining exactly what data will be shared and for how long

**Given** the patient grants consent
**When** the nutritionist next logs in
**Then** they can see the patient's consumption data on their dashboard

**Given** the patient has not granted consent
**When** the nutritionist attempts to access their data
**Then** they receive no data and a "waiting for consent" status

---

### Story 10.2: Nutritionist Goal Configuration Per Patient

As a nutritionist,
I want to configure personalized nutritional goals for each patient,
So that each patient receives targets tailored to their clinical needs.

**Acceptance Criteria:**

**Given** the nutritionist opens a patient profile in their dashboard
**When** they configure custom macros (calories, protein, carbs, fat; sodium and fiber optional)
**Then** the patient's app reflects the nutritionist-defined goals (overriding self-configured goals)

**Given** the patient opens their dashboard
**When** nutritionist-configured goals are active
**Then** they see a label indicating "Goals set by your nutritionist"

---

### Story 10.3: Patient Access Revocation & Audit Log

As a patient,
I want to revoke a nutritionist's access to my data at any time and see a log of when they accessed it,
So that I maintain full sovereignty over my health information.

**Acceptance Criteria:**

**Given** the patient navigates to "Manage Access" in settings
**When** they revoke a nutritionist's access
**Then** the revocation takes immediate effect — nutritionist's next request returns no data (FR57)

**Given** the patient views the access log
**When** they open the audit screen
**Then** they see a timestamped list of all accesses by the nutritionist: date, duration, data accessed (FR58)

**Given** an access log entry exists
**When** the patient or any admin queries the log
**Then** log entries are immutable — cannot be modified or deleted (NFR-S8)

---

### Story 10.4: E2EE Client-Side Encryption

As the system,
I want all patient data shared with nutritionists to be stored and transmitted as ciphertext,
So that the server never has decryption capability and patient privacy is guaranteed even in case of server breach.

**Acceptance Criteria:**

**Given** a patient grants consent to share data
**When** their consumption data is prepared for sharing
**Then** it is encrypted client-side using keys derived from the patient's credentials before transmission (NFR-S3)

**Given** the nutritionist requests patient data
**When** the server responds
**Then** it returns ciphertext only — decryption happens exclusively on the nutritionist's client device (NFR-S3)

**Given** the nutritionist's biometric authentication is not active
**When** they attempt to view patient data
**Then** the ciphertext cannot be decrypted and the data is inaccessible (NFR-S5)

---

## Epic 11: Nutritionist Web Dashboard

**Goal:** Provide nutritionists with a web interface to monitor all patients, identify who needs attention, track adherence, send logging reminders, and access patient data with biometric-gated decryption.

**FR Coverage:** FR59–FR62
**Dependency:** Epic 10 (patient data sharing and E2EE must be complete)

### Story 11.1: Next.js Web App Scaffold

As a developer,
I want a working Next.js web app in the monorepo (`apps/web/`) with auth and the design system configured,
So that the nutritionist dashboard has a stable, consistent foundation.

**Acceptance Criteria:**

**Given** the developer runs `pnpm --filter web dev`
**When** the app loads
**Then** it displays a working login screen using the same Supabase Auth as the mobile app

**Given** the web app is authenticated
**When** a non-nutritionist user accesses it
**Then** they are redirected to a "Professional accounts only" page

---

### Story 11.2: Patient List & Attention Ranking

As a nutritionist,
I want to see all my patients ranked by who needs the most attention,
So that I can prioritize my check-ins efficiently.

**Acceptance Criteria:**

**Given** the nutritionist opens the web dashboard
**When** the patient list loads
**Then** patients are ranked by days off-goal (most days off-goal = top of list — FR59)

**Given** a patient has not logged any consumption in the last 3 days
**When** they appear in the list
**Then** they are flagged with a visual indicator and appear near the top of the attention ranking

---

### Story 11.3: Patient Adherence Indicators

As a nutritionist,
I want to see an adherence indicator for each patient,
So that I can understand their consistency with logging.

**Acceptance Criteria:**

**Given** the nutritionist views a patient profile
**When** the adherence indicator is rendered
**Then** it shows: days logged / total days since consent, as a percentage and a sparkline (FR60)

---

### Story 11.4: In-App Patient Logging Reminder

As a nutritionist,
I want to send a logging reminder to a specific patient directly through the dashboard,
So that I can re-engage patients who have stopped tracking.

**Acceptance Criteria:**

**Given** the nutritionist selects a patient and taps "Send reminder"
**When** the reminder is sent
**Then** the patient receives a push notification: "Your nutritionist [Name] sent you a logging reminder" (FR61)

**Given** the nutritionist has already sent a reminder to the same patient in the last 24 hours
**When** they attempt to send another
**Then** the action is blocked with a message: "You can send one reminder per patient per day"

---

### Story 11.5: Biometric-Gated Data Decryption

As a nutritionist,
I want to access patient data exclusively after biometric authentication,
So that patient data remains inaccessible even if my session is left open.

**Acceptance Criteria:**

**Given** the nutritionist's session is active but biometric has not been re-authenticated
**When** they attempt to open a patient's consumption detail
**Then** the data is not decrypted and a biometric prompt appears (NFR-S5)

**Given** the biometric authentication succeeds
**When** the nutritionist views patient data
**Then** decryption occurs client-side only and the decrypted data is never transmitted to the server

---

---

# V3+ — Long-term Roadmap

---

## Epic 12: Full Data Export

**Goal:** Allow paid plan users to export their complete data history in machine-readable formats, enabling data portability and compliance with LGPD's right to data portability.

**FR Coverage:** FR52
**Dependency:** Epic 3 (consumption logging history), Epic 4 (recipes), Epic 2 (product library)

### Story 12.1: Full Data Export (CSV & JSON)

As a paid plan user,
I want to export my full consumption history, recipes, and product library,
So that I can take my data with me or analyze it in external tools.

**Acceptance Criteria:**

**Given** the user navigates to Settings → Data → Export
**When** they request an export
**Then** the system prepares a ZIP file containing: `consumption_logs.csv`, `recipes.json`, `products.json`

**Given** the export is requested
**When** the ZIP is ready
**Then** a push notification fires with a download link valid for 48 hours

**Given** a free plan user accesses the export screen
**When** they view the option
**Then** they see the export feature with a paywall prompt to upgrade

**Given** the export file is downloaded
**When** the user opens `consumption_logs.csv`
**Then** it includes all logged entries with: date, product name, quantity, calories, protein, carbs, fat, source badge
