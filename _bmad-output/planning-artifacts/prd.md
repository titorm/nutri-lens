---
stepsCompleted: ['step-01-init', 'step-02-discovery', 'step-02b-vision', 'step-02c-executive-summary', 'step-03-success', 'step-04-journeys', 'step-05-domain', 'step-06-innovation', 'step-07-project-type', 'step-08-scoping', 'step-09-functional', 'step-10-nonfunctional', 'step-11-polish']
releaseMode: phased
inputDocuments:
  - '_bmad-output/planning-artifacts/project-context.md'
  - '_bmad-output/planning-artifacts/architecture.md'
  - '_bmad-output/brainstorming/brainstorming-session-2026-04-27-1000.md'
workflowType: 'prd'
classification:
  projectType: 'mobile_app'
  domain: 'health & wellness'
  complexity: 'high'
  projectContext: 'greenfield'
  additionalContext: 'V2 includes web dashboard for nutritionist professionals'
---

# Product Requirements Document - nutri-lens

**Author:** Tito
**Date:** 2026-04-27

## Executive Summary

Nutri-lens is a mobile-first nutritional intelligence application built on the principle that **nutritional tracking should adapt to the user's commitment level**, not the other way around. The app targets three primary user profiles: autonomous users who manage their own diet goals without professional supervision, patients following nutritionist-prescribed plans, and health-conscious individuals who want a general macro overview without daily friction.

The core problem is **accumulated registration friction** — the daily cycle of weighing food, searching for products, failing to find them, manually entering data, and repeating. This friction is the primary reason nutritional tracking apps are abandoned within weeks. Nutri-lens attacks this friction at every point in the capture flow through automated ingestion (NFC-e receipt scanning, product label OCR, meal photo estimation) and a shared collaborative product library that grows more complete over time.

The app's value proposition is captured in its founding principle: **"Capture Once, Use Forever"** — a user scans a receipt once and all purchased products are available in their personal library and the shared community library, permanently reducing future registration effort.

### What Makes This Special

**1. Multi-modal automated capture** — no other Brazilian app combines three complementary capture methods: NFC-e fiscal receipt parsing (batch-captures an entire grocery purchase), product label OCR (precise per-product nutritional data), and meal photo macro estimation (V1.5 — approximate macros from a single photo for users who prioritize speed over precision). Each method serves a different user moment; together they eliminate every reason to enter data manually.

**2. Brazilian-first collaborative product library** — seeded with OpenFoodFacts data and enriched by user contributions, the library solves the "product not found" problem that plagues generic apps. Nutritional data is linked per product lot to handle reformulations. Manual entries are isolated from the shared library to prevent error propagation. Over time, the library becomes the most comprehensive database of Brazilian packaged food nutritional data.

**3. Precision-adaptive experience** — users self-select their accuracy tier: precise mode (ingredient-level tracking with verified library data), macro mode (meal photo estimation, labeled as "estimate"), or hybrid. The app does not force a single workflow — it works for the athlete tracking grams and the diabetic who just needs to stay within their carb limit.

**4. Built-in professional integration path** — V2 introduces nutritionist accounts validated against the CFN public registry, with a patient management dashboard and professional-configured goal templates. This creates a network effect: nutritionists who adopt nutri-lens bring their entire patient base.

**Core insight:** The barrier to nutritional tracking is not lack of data — it is the cost of acquiring that data daily. Every architectural decision in nutri-lens (async NFC-e processing, BullMQ job queues, collaborative library, multi-modal capture) exists to reduce that daily cost to near zero.

**Design philosophy:** Simple, direct, accurate — the deliberate antithesis of complex nutrition apps. A nutritionist influencer who recommends nutri-lens to patients will stop doing so the moment the app becomes complicated or serves incorrect data. Simplicity and data accuracy are not UX polish items — they are the product's primary distribution channel.

## Project Classification

- **Project Type:** Mobile application (React Native / Expo) with web dashboard in V2 (nutritionist professional interface)
- **Domain:** Health & Wellness — fitness and nutritional self-management; no clinical regulatory requirements (ANVISA does not apply to the application itself)
- **Complexity:** High — multi-modal data ingestion with external API dependencies (SEFAZ, CFN, OpenFoodFacts, Stripe), collaborative data model, dual user tiers (consumer + professional), asynchronous job processing, and adaptive UX across precision levels
- **Project Context:** Greenfield — no existing codebase; architecture defined from scratch

## Success Criteria

### User Success

- User completes onboarding and logs their first meal within 2 minutes of account creation
- User can define personal nutritional goals (calories, protein, carbs, fat) without requiring professional guidance
- User sees progress toward daily goals immediately after logging any meal or product
- **Wow moment:** After first NFC-e import, user realizes their entire grocery purchase is already in the library — they understand they will never need to search for those products again. This moment is felt, not explained.
- After 30 days of use, user has a personal product library that meaningfully reduces future registration effort — "Capture Once, Use Forever" is felt, not just promised
- Users with dietary restrictions (diabetes, hypertension) can monitor their specific macro limits (e.g. daily carb cap) using only the free tier
- Nutritional data source is always visible in the UI — users know whether they are seeing verified data, OCR-extracted data, or an estimate

### Business Success

- **3-month target:** 500 monthly active users, library seeded with top 1,000 most common Brazilian packaged food products via OpenFoodFacts
- **6-month target:** 2,000 monthly active users, 5% conversion to paid plan, extractor SEFAZ processing >200 receipts/month successfully
- **12-month target:** 10,000 monthly active users, MRR sufficient to cover infrastructure costs (Supabase, OCR API, Stripe fees)
- Professional plan (V2) launched with at least 10 nutritionists actively managing patients
- Churn rate below 40% in the first 30 days (industry average for health apps is ~60%)
- **Distribution signal:** At least 1 nutritionist influencer uses the app with their patient base within 6 months — organic adoption by nutrition professionals is a primary growth indicator; if this does not happen, the product is either too complex or the data quality is insufficient

### Technical Success

- NFC-e receipt processing is non-blocking — user receives `202 Accepted` and continues using the app; in-app notification arrives within 60 seconds of submission
- OCR (product label) completes in under 5 seconds end-to-end; if >8 seconds, user sees an empathetic progress message
- `/dashboard/summary` endpoint responds in under 2 seconds for daily summary aggregation
- SEFAZ extractor health check runs daily; automated alert fires if success rate drops below 90%
- BullMQ job queues handle NFC-e and OCR with automatic retry (3 attempts) and dead letter queue for persistent failures
- Supabase storage usage monitored; alert fires at 80% of plan limit
- Product autocomplete responds with debounced results within 300ms

### Measurable Outcomes

| Metric | Target | Timeline |
|---|---|---|
| Time-to-first-value (onboarding → first meal logged) | < 2 minutes | Launch |
| NFC-e processing success rate | > 90% | Launch |
| OCR end-to-end latency | < 5 seconds | Launch |
| Dashboard load time | < 2 seconds | Launch |
| 30-day retention | > 60% | 3 months post-launch |
| Free-to-paid conversion | > 5% | 6 months post-launch |
| Monthly active users | 10,000 | 12 months post-launch |

## Product Scope

### MVP — V1 (Minimum Viable Product)

- User authentication (Supabase Auth — email + OAuth)
- User profile setup: weight, height, biological sex, nutritional goals (calories, protein, carbs, fat; sodium and fiber optional)
- NFC-e receipt import: async processing, SEFAZ-SC primary + other states best-effort
- Product label OCR: multimodal LLM API, photo capture via Expo Camera
- OpenFoodFacts integration: lookup by EAN barcode as primary fallback
- Manual product entry: isolated from shared library, not used in community averages
- Public collaborative product library: seeded with OpenFoodFacts data; `lot_number` as optional field on `nutritional_table`
- Daily consumption logging: product from library, generic food (average), composite recipe
- Composite recipe builder: ingredients in grams or ml, macro aggregation
- Goals progress dashboard: single aggregated API call, daily view
- Empathetic deficit/excess alerts based on user profile and goals
- Basic analytics: daily view
- Widget with daily macro progress
- In-app notifications: NFC-e processing complete, products pending photo, daily logging reminders
- Quick log: register a meal in under 10 seconds
- Freemium model: free tier (full tracking + 30-day history), paid tier (R$29,90/month or R$299/year — advanced analytics, intelligent insights, curated recipe suggestions, unlimited history, data export)
- Stripe billing integration
- Data source badge: visible in UI for every nutritional entry (OpenFoodFacts / OCR / manual / estimate)
- SEFAZ extractor health check: daily automated job + alert on failure

### Growth Features — V1.5

- Meal photo macro estimation: multimodal LLM analyzes photo of a plated meal and returns estimated macros; labeled as "estimate" in UI; targets best possible accuracy
- OCR hybrid: ML Kit on-device text extraction + LLM text API for structured parsing (~90% cost reduction vs full multimodal image)
- Collaborative product contributions: verified OCR results contributed back to OpenFoodFacts

### Growth Features — V2

- Nutritionist professional accounts: validated against CFN public API (`situacao === 'ATIVO'`)
- Patient management dashboard: web interface (not mobile-only)
- Professional-configured goals: nutritionist sets patient targets; patient logs against them
- Professional plan billing: R$10/patient/month or R$99,90/month unlimited (R$999/year)
- Product batch model: `product_batches` as separate entity for precise lot-level tracking
- Re-validation job: periodic CFN status check for professional accounts

### Vision — V3+

- On-device VLM inference: llama.rn + LLaVA for OCR without server round-trip (hardware-gated: 6GB+ RAM)
- AI-generated recipe suggestions: based on user's existing product library and current macro deficit
- Light gamification: single streak element for daily logging consistency
- SEFAZ expansion: additional Brazilian states with dedicated test coverage
- Advanced analytics: trend detection, pattern insights, comparative periods

## User Journeys

### Journey 1 — Lucas, the Autonomous User (Happy Path)

*28 years old, IT analyst, wants to track macros for muscle gain. Has never maintained consistency in any nutrition app.*

**Opening Scene:** Lucas just finished grocery shopping. In the bag: rice, chicken, eggs, oats, whey protein. He knows he should log this somewhere, but the thought of searching for each product, not finding it, and entering it manually is already exhausting.

**Rising Action:** He opens nutri-lens for the first time. In 90 seconds he sets up: weight (82kg), goal (gain muscle mass), daily targets (2,800kcal, 180g protein — suggested automatically by the app based on his profile). The onboarding presents two clear paths: "I have a receipt" and "I want to log directly by product/camera." He chooses the receipt path and pastes the NFC-e URL. The app responds instantly: "Got your receipt! We'll process it in the background." He keeps browsing. Two minutes later a notification arrives: "Receipt processed — 23 products added to your library. 3 need a photo to complete their nutritional data."

**Climax:** At lunch, Lucas opens the app to log his meal. Searches "chicken" — the breast fillet he bought appears, with its nutritional table. He enters 200g. In 8 seconds his meal is logged. The dashboard shows: 480kcal of 2,800 and 52g of protein of 180g. The bar is nearly empty — but it's there, in real time. *This is the "wow moment."*

**Resolution:** After 2 weeks, Lucas opens the app and notices he no longer needs to search for anything — every product he buys regularly is already in the library. Logging lunch takes 20 seconds. He's hitting his protein goal 5 days a week. He's never gotten this far in any nutrition app.

**Failure modes addressed:**
- Lucas doesn't know his ideal macros → app suggests goals automatically from profile + objective
- Product not found by searched name → suggests generic average + "Add new product" + "Take label photo"
- Unit confusion (200g vs 100g serving) → shows clearly: "Reference serving: 100g. You are logging: 200g (2 servings)"

*Capabilities: fast onboarding (<2min), dual entry path, async NFC-e, collaborative library, real-time progress dashboard, quick log*

---

### Journey 2 — Maria, the Medical Restriction User (Edge Case)

*52 years old, controlled diabetic. Doctor prescribed: maximum 150g of carbohydrate per day. Low digital literacy.*

**Opening Scene:** Maria has a handwritten list of foods she can eat. Every time she goes to the supermarket, she photographs labels with her phone to read them later. She's never managed a daily log — too much effort.

**Rising Action:** Her daughter installs nutri-lens for her. The onboarding uses plain language throughout: "Daily carbohydrate limit (in grams) — did your doctor give you this number?" Maria types 150. She doesn't need to know what protein or fat are right now. The app asks which goal she wants to see on her main screen — she selects carbohydrate only.

**Climax:** Maria has lunch: rice, beans, and chicken. She logs — searches "rice" and doesn't find her exact brand. The app suggests "Rice (average)" — an estimate calculated from all verified rice products in the library, with a note: "Using average estimate. For more precision, add a photo of your rice label." She confirms 4 tablespoons (80g). Before confirming, the app shows: "After this meal: 68g of 150g carbohydrate used today." She confirms. A simple green bar appears. She understands immediately.

**Edge case — approaching limit:** That evening, Maria wants a biscuit. As she logs it, the bar turns yellow: projected total 142g of 150g. The app doesn't say "you're about to fail." It says: "You're close to your carbohydrate limit today — 8g remaining. A swap option: one slice of cheese instead." Empathetic suggestion, not punitive alert.

**Re-engagement:** After 3 days without logging, Maria receives: "Haven't heard from you in a few days — everything ok? Your carb limit is here whenever you need it." Gentle, not aggressive.

**Failure modes addressed:**
- Jargon in onboarding → plain language: "limit your doctor gave you"
- Generic average imprecision → visible warning with option to add label photo
- Alert after the fact → real-time impact preview before confirming registration
- Data loss on new device → automatic Supabase sync, recoverable on login

*Capabilities: simple mode (single goal), generic product with average, pre-confirmation impact preview, 80% limit push alert, empathetic reengagement after 3 days inactivity*

---

### Journey 3 — Dr. Camila, the Nutritionist (V2 — Professional)

*34 years old, sees 25 patients per week. Loses 40% of consultation time asking patients to recall what they ate.*

**Opening Scene:** Camila receives a WhatsApp photo at 10pm of a pasta dish. The patient asks: "Can I eat this?" Camila is having dinner with family. She replies the next morning — too late to help.

**Rising Action:** Camila discovers nutri-lens. She creates a professional account — the app validates her CRN automatically via CFN API in seconds (searched by registration number, not name, to handle social name vs. registered name differences). She configures 5 patients: each receives personalized goals. Patients install the app and find their goals already set.

**Climax:** Before the next week's consultation, Camila opens the web dashboard. In one click she sees patients ranked by "off-goal in the last 3 days" at the top. The diabetic patient exceeded her carb limit on 4 of the last 7 days — specifically at dinner. Camila doesn't need to ask. She already knows where to focus the consultation. 15 minutes resolves what previously took 45 minutes of patient interviews.

**Edge case — low patient adherence:** One patient logged only 2 of 7 days. Camila sees the adherence indicator: "João: 2/7 days logged this week." She sends a logging reminder directly through the app — no WhatsApp needed.

**Failure modes addressed:**
- CFN API unavailable → circuit breaker: account accepted as "validation pending," re-validated asynchronously when API recovers; cache of previous validations for 30 days
- Name mismatch (social vs. registered) → search by CRN number as primary identifier
- Patient doesn't install app → email + SMS onboarding link with pre-configured account
- Dashboard UX complexity → maximum 2 clicks to critical information; patients ranked by attention needed

*Capabilities (V2): CFN validation by CRN, professional web dashboard, professional-configured goals, patient adherence indicator, in-app patient reminder, professional billing plans*

---

### Journey 4 — Ops / System Monitoring (Admin)

*Tito, the developer/operator. Needs to know if the system is healthy without manual checks.*

**Opening Scene:** Monday morning. SEFAZ-SC updated their NFC-e page HTML layout over the weekend without notice.

**Rising Action:** The automated SEFAZ extractor health check ran at 6am. It tested with a known NFC-e. The parser returned products without names — the layout changed. The system already tried 3 rotating test NFC-e documents; all 3 failed. Alert threshold confirmed: not a false positive.

**Climax:** At 6:05am, Tito receives an alert: "SEFAZ extractor success rate: 0% — below 90% threshold. 12 jobs in dead letter queue." He opens structured logs in GCP Cloud Run (free tier). Identifies the changed CSS selector in 10 minutes. Deploys the fix. The 12 DLQ jobs are automatically reprocessed within the hour.

**Resolution:** No user noticed the failure. Jobs processed with maximum 2-hour delay. System recovered without user-facing errors. The graceful degradation fallback (OCR prompt) was queued for the 12 affected receipts.

**Auto-healing boundaries:**
- SEFAZ parser failure → automatic fallback to OCR prompt for affected jobs (no manual intervention needed)
- OCR API consecutive failures → circuit breaker pauses queue, sends alert (requires manual investigation)
- DLQ jobs <3 attempts → automatic retry every hour (no manual intervention)
- DLQ jobs ≥3 attempts → alert sent, manual investigation required

*Capabilities: daily health check with 3 rotating test receipts, BullMQ DLQ with auto-retry, circuit breaker for OCR API, GCP structured logs, email alerts, escalated storage alerts (60/80/95%)*

---

### Journey Requirements Summary

| Journey | Core Capabilities Required |
|---|---|
| Lucas (autonomous) | Fast onboarding, dual entry path, async NFC-e, collaborative library, real-time dashboard, quick log, auto goal suggestion |
| Maria (medical restriction) | Simple mode, generic averages, pre-confirmation impact preview, 80% limit alert, empathetic reengagement |
| Dr. Camila (professional) | CFN validation by CRN, professional web dashboard, patient goals, adherence indicator, in-app patient reminder |
| Ops (monitoring) | SEFAZ health check, BullMQ DLQ, circuit breaker, GCP logs, email alerts, storage monitoring |

## Domain-Specific Requirements

### Compliance & Regulatory

- **LGPD (Lei 13.709/2018 — Art. 11):** Nutritional data combined with health goals, weight, height, and biological sex constitutes sensitive health data under Brazilian law. Requirements:
  - Explicit informed consent during onboarding before any health data is collected
  - Purpose limitation: data used only for nutritional tracking and, with separate consent, professional sharing
  - "Delete my account and all data" functionality — complete and irreversible
  - Privacy policy accessible from within the app at all times
  - No sale, transfer, or use of individual data for commercial profiling
- **Minors (under 18):** Users identified as under 18 years old have restricted access:
  - Full tracking functionality available (logging, goals, dashboard)
  - Recipe suggestions and intelligent recommendations disabled — these may require parental consent and carry liability risk
  - Age collected during onboarding; restriction enforced server-side

### Data Privacy Architecture

- **Patient–Nutritionist data sharing (V2):** Opt-in only. Patient must explicitly consent to share their consumption data with a specific nutritionist. Architecture:
  - Data encrypted at rest using a key pair derived from the patient–nutritionist relationship
  - Server stores only ciphertext — decryption happens exclusively on the client
  - No server-side access to individual patient consumption records shared with professionals
  - Patient can revoke access at any time; revocation immediately invalidates the shared key
  - Log of when nutritionist accessed patient data visible to patient

### Data Retention

- **V1:** Indefinite retention — no automatic data expiration
- **Post-launch review (6 months):** Evaluate compression strategy: individual meal logs older than 6 months may be aggregated into daily summaries, preserving analytics utility while reducing storage footprint
- **User-controlled export:** Paid plan users can export full history before any compression applies

### Technical Constraints

- **No clinical regulatory requirements:** nutri-lens is not a medical device and is not subject to ANVISA regulation. Nutritional data is informational, not diagnostic.
- **No HIPAA/FDA requirements:** Brazilian jurisdiction only; no international health data regulations apply at V1
- **CFN validation scope:** Only nutritionists (CFN registry) are validated. Medical doctors, personal trainers, and other health professionals are out of scope for professional accounts in V2
- **Payment — Brazilian market:** PIX is mandatory from V1 as primary payment method. Credit card via Stripe as secondary. Boleto bancário out of scope for V1.

## Innovation & Novel Patterns

### Detected Innovation Areas

**1. NFC-e as a Nutritional Capture Vector**

Brazil's Nota Fiscal Eletrônica (NFC-e) has existed since 2014 as a public fiscal data standard. No Brazilian app has exploited it as a nutritional data entry point. nutri-lens uses the NFC-e public URL to extract product names and EAN codes in bulk — a single grocery receipt captures an entire purchase in one action. This is a novel application of existing public infrastructure to a previously unsolved UX problem in nutritional tracking.

- **Assumption challenged:** "Users must search for products one by one"
- **What changes:** An entire week's grocery purchase becomes a pre-populated product library in under 60 seconds
- **Validation approach:** SEFAZ-SC NFC-e parsing tested with real receipts before launch; multi-state support validated progressively
- **Fallback:** OCR label photo and OpenFoodFacts lookup provide equivalent coverage if NFC-e is unavailable

**2. Meal Photo Macro Estimation (V1.5)**

Multimodal LLMs can analyze a photo of a plated meal and estimate ingredient weights and macros. This capability exists in global apps (MyFitnessPal Snap feature) but has never been offered in a Brazilian app with local product context. The nutri-lens implementation differentiates by:
- Integration with the local collaborative product library (estimates mapped to Brazilian product averages)
- Zero advertising — clean experience
- Macros available on the free tier (MyFitnessPal gates macros behind premium)
- Estimation clearly labeled in UI ("estimate") with best-effort accuracy goal

- **Assumption challenged:** "Nutritional tracking requires weighing every ingredient"
- **What changes:** A photo replaces the scale for users who prioritize speed over precision
- **Validation approach:** Manual accuracy testing on 50+ common Brazilian meals before V1.5 release; user feedback loop for estimation quality
- **Fallback:** Precise mode (product selection + weight) always available; photo mode is additive, not a replacement

**3. End-to-End Encrypted Patient Data Sharing**

Professional nutrition apps today store patient consumption data in plaintext on the provider's servers. nutri-lens introduces E2EE for sensitive patient data shared between patient and nutritionist:
- **Encrypted at rest:** personal profile data (weight, height, biological sex, health goals) and daily consumption history
- **Not encrypted:** product library, recipe information (public collaborative data)
- **Architecture:** Client-side key derivation (libsodium secretbox or Web Crypto API); server stores only ciphertext; decryption happens exclusively on the client
- **Key recovery:** Encrypted key envelope stored in Supabase, derivable from user's password; server never sees the key in plaintext
- **Revocation:** Patient can revoke nutritionist access at any time; revocation invalidates the shared key immediately

- **Assumption challenged:** "Health app providers must have access to patient data to operate the service"
- **What changes:** nutri-lens cannot be compelled to expose individual patient consumption records — the server has no decryption capability
- **Validation approach:** Security review of key derivation and envelope scheme before V2 launch; penetration test on shared data access paths
- **Fallback:** If E2EE implementation introduces unacceptable UX friction, fallback to server-side encryption with strict access controls (not E2EE but significantly more protective than plaintext)

### Market Context & Competitive Landscape

| Competitor | Gap nutri-lens fills |
|---|---|
| MyFitnessPal | Global focus, heavy advertising, macros paywalled, no NFC-e, no Brazilian product library |
| Tecnonutri | Professional tool, not consumer-facing, no automated capture |
| FatSecret | Global database, no NFC-e, no E2EE, macro tracking limited on free |
| Generic calorie counters | No Brazilian product focus, no NFC-e, no professional integration |

**nutri-lens unique position:** The only Brazilian app combining automated fiscal receipt capture (NFC-e), collaborative Brazilian product library, meal photo estimation, and E2EE patient-professional data sharing — with macros free for all users.

### Validation Approach

| Innovation | How to validate | Timeline |
|---|---|---|
| NFC-e parsing accuracy | Test with 100+ real SC receipts across product categories | Pre-launch |
| OpenFoodFacts coverage of Brazilian products | Audit top 500 products by purchase frequency | Pre-launch |
| Meal photo estimation accuracy | Manual test on 50+ common Brazilian meals | V1.5 pre-release |
| E2EE key scheme security | Internal security review + penetration test on access paths | V2 pre-release |
| Free macros conversion impact | A/B test: does free macros drive higher paid conversion than competitors? | 3 months post-launch |

### Risk Mitigation

| Risk | Mitigation |
|---|---|
| NFC-e parsing breaks (SEFAZ layout change) | Daily health check + graceful fallback to OCR + circuit breaker |
| LLM meal photo accuracy below threshold | All estimates labeled clearly; user correction flow; feedback loop |
| E2EE key loss on device change | Encrypted key envelope in Supabase; recoverable via password on new device |
| OpenFoodFacts gaps in Brazilian products | OCR fills gaps; manual entry as last resort; verified OCR contributed back |
| Empty library at cold start | OpenFoodFacts seed is a V1 launch prerequisite, not a post-launch task |

## Mobile App Specific Requirements

### Platform Requirements

| Requirement | Decision |
|---|---|
| Framework | React Native with Expo SDK (managed → CNG when required) |
| Platforms | iOS and Android |
| Distribution — V1 | Internal testing track (TestFlight for iOS, Internal Track for Android); public store release after founder validation |
| Distribution — Post-V1 | App Store + Google Play public release |
| Minimum iOS version | 16.0 (required for Expo SDK and Metal GPU support for future on-device OCR) |
| Minimum Android SDK | 26 (Android 8.0+) |

### Device Permissions

| Permission | When requested | Purpose |
|---|---|---|
| Camera | First time user taps "scan label" or "take photo" | Product label OCR, meal photo estimation |
| Push notifications | First time a background process completes that would generate a notification (e.g. after first NFC-e import) | NFC-e processing complete, pending product photos, daily reminders, goal alerts |
| Biometric (Face ID / Touch ID) | During account setup for all users; mandatory for professional accounts | App unlock and E2EE key decryption |
| Photo library | Not required — camera capture only, no gallery access needed in V1 | — |

### Biometric Authentication & E2EE Key Architecture

Biometric authentication serves dual purpose: UX convenience and security architecture.

- **Consumer users:** Biometric optional — used for app unlock. If declined, PIN or password unlock.
- **Professional accounts:** Biometric mandatory — used as the decryption trigger for E2EE patient data keys. Without biometric authentication, professional cannot decrypt patient records even if the app is open.
- **Key derivation flow:**
  1. User sets password at registration → key derived via PBKDF2/Argon2
  2. Derived key stored in device secure enclave, protected by biometric
  3. Key envelope (encrypted with password-derived key) stored in Supabase for account recovery
  4. On each session: biometric → secure enclave releases key → client decrypts sensitive data
- **Account recovery:** User authenticates with password on new device → key envelope retrieved from Supabase → key re-derived → stored in new device's secure enclave
- **Implementation:** `expo-local-authentication` for biometric prompt; `expo-secure-store` for secure enclave key storage

### Offline Support

| Feature | Offline behavior |
|---|---|
| Product library browse | Available (React Query cache) |
| Daily dashboard | Available (cached last sync) |
| Consumption logging | Available — queued locally, synced on reconnect |
| NFC-e import | Unavailable — requires network for SEFAZ request |
| OCR label scan | Unavailable — requires network for LLM API call |
| Recipe view | Available (cached) |
| Analytics | Available for cached period |

### Push Notification Strategy

- **Permission request trigger:** First background process that would generate a notification (not on onboarding)
- **Notification types:**

| Type | Trigger | Tone |
|---|---|---|
| NFC-e processed | Receipt background job completes | Informational: "Your receipt is ready — X products added" |
| Products pending photo | After NFC-e processing with unresolved products | Action prompt: "3 products need a photo to complete their data" |
| Daily goal alert (80%) | User reaches 80% of any tracked macro | Empathetic warning: "You're close to your [macro] limit today" |
| Daily logging reminder | User hasn't logged by configured time | Gentle: "Haven't heard from you today — everything ok?" |
| Reengagement | 3 days without any log | Gentle: "Your goals are here whenever you're ready" |
| Professional: patient reminder | Nutritionist triggers manually | Sent as push to specific patient |

### App Store Compliance

- **Health data disclosure:** App Store and Google Play require explicit declaration of health data collection — handled via privacy policy and app store privacy labels
- **No medical claims:** App description and in-app copy must not make diagnostic or therapeutic claims (ANVISA compliance and store policy)
- **Age rating:** 4+ / Everyone — no violent or adult content; age restriction for under-18 users enforced in-app, not at store level
- **In-app purchases:** Subscription via Stripe (not Apple/Google IAP) — permitted for apps where subscription is managed outside the store; must comply with platform guidelines for external payment disclosure

### Widget

- iOS: WidgetKit via Expo (home screen widget showing daily macro progress bars)
- Android: App Widget via Expo
- Content: calories consumed/goal, protein consumed/goal, carbs consumed/goal, fat consumed/goal — simplified to user's configured visible goals
- Update frequency: on each consumption log sync; background refresh every 30 minutes

## Project Scoping & Phased Development

### MVP Strategy & Philosophy

**MVP Approach:** Experience MVP — deliver the complete autonomous user journey (Lucas) end-to-end. The product only launches when a user can: create account → define goals → import receipt → log meal → see progress. All within 5 minutes, without friction.

**Cutting principle:** if a feature is not required to complete that journey, it goes to V1.5 or V2. No exceptions.

**Resource Requirements:** 1 full-stack developer (Tito) — unified TypeScript stack (React Native + NestJS) minimizes context switching.

---

### Phase 1 — V1 (MVP): The Autonomous User

**Launch gate:** user completes the full journey (onboarding → goal → NFC-e → log → dashboard) in under 5 minutes.

**Core journeys supported:** Lucas (autonomous) + Maria (medical restriction)

**Must-Have Capabilities:**
- Authentication (Supabase Auth — email + OAuth)
- Onboarding: profile + goals + two entry paths (NFC-e and camera/product)
- Automatic goal suggestion based on profile (weight, height, sex, objective)
- Async NFC-e import (SEFAZ-SC primary, other states best-effort)
- Product label OCR via multimodal LLM API
- OpenFoodFacts by EAN (automatic fallback)
- Isolated manual product entry (last resort — not shared)
- Public collaborative product library (seeded with OpenFoodFacts data)
- Consumption logging: library product, generic food (average), composite recipe
- Pre-confirmation impact preview ("after this meal: X of Y remaining")
- Quick log (under 10 seconds)
- Aggregated dashboard endpoint `/dashboard/summary` (1 request, <2s)
- Configurable goals display (simple mode for Maria — single macro visible)
- Empathetic alerts: 80% limit warning + daily deficit/excess
- iOS/Android widget with daily macro progress
- Push notifications: NFC-e complete, pending product photos, goal alerts, 3-day reengagement
- Basic analytics: daily view
- History: 30 days (free) / unlimited (paid)
- Freemium: free tier + paid plan R$29.90/month · R$299/year
- 7-day free trial of paid plan for all new users (auto-downgrade with empathetic message)
- Stripe + PIX payment methods
- Optional biometric authentication (consumer) via `expo-local-authentication` + `expo-secure-store`
- LGPD compliance: explicit health data consent, privacy policy, full account deletion
- Under-18 restriction: suggestions/recommendations module disabled
- Data source badge on every nutritional entry (OpenFoodFacts / OCR / manual / estimate)
- "Report incorrect data" button on every nutritional table
- Product confidence badge (3+ concordant sources → "high confidence")
- BullMQ queues for NFC-e and OCR with retry (3 attempts) + DLQ + auto-reprocessing
- OCR API circuit breaker
- Daily SEFAZ health check (3 rotating test receipts) + escalated storage alerts (60/80/95%)
- Observability: Sentry free tier + GCP Cloud Run logs + email alerts
- Auto-healing documented: which failures resolve automatically vs. require manual intervention
- Distribution: TestFlight (iOS) + Internal Track (Android) → public stores after founder validation

**Dependencies:** none — self-contained phase.

---

### Phase 2 — V1.5: Precision-Adaptive Experience

**Launch gate:** meal photo macro estimation achieves acceptable accuracy in manual tests across 50+ common Brazilian meals.

**Core journeys supported:** Lucas and Maria + meal photo flow

**Must-Have Capabilities:**
- Meal photo → macro estimation (multimodal LLM); labeled "estimate" in UI at all times
- Hybrid OCR: ML Kit on-device text extraction + LLM text API for structured parsing (~90% cost reduction vs. full multimodal image)
- Verified OCR data contributed back to OpenFoodFacts

**Dependencies:** V1 complete and validated in real-world use.

---

### Phase 3 — V2: Professional Mode

**Launch gate:** at least 5 nutritionists in closed beta actively using the dashboard to monitor real patients.

**Core journeys supported:** Dr. Camila (nutritionist) + linked patients

**Must-Have Capabilities:**
- Professional account: CFN validation by CRN number + 24h manual fallback
- CFN validation cache (30 days) + circuit breaker + async re-validation
- Professional-configured patient goals
- E2EE data sharing: patient opt-in, key pair per patient–nutritionist relationship
- Mandatory biometric authentication for professionals (decryption trigger)
- Patient access revocation (immediate key invalidation)
- Nutritionist access log visible to patient
- Patient adherence indicator (days logged / total days)
- In-app logging reminder (professional → specific patient)
- Web dashboard for nutritionists (max 2 clicks to critical information; patients ranked by attention needed)
- Professional billing: R$10/patient/month or R$99.90/month unlimited (R$999/year)
- `product_batches` as separate entity for precise lot-level tracking
- Data retention policy: review and compression strategy (individual meals → daily summaries after 6 months)
- Periodic CFN status re-validation for active professional accounts

**Dependencies:** V1 + V1.5 validated. E2EE requires security review before public launch.

---

### Phase 4 — V3+: Scale & Intelligence

**Launch gate:** user base and revenue sufficient to justify development investment.

**Must-Have Capabilities:**
- AI-generated recipe suggestions (based on user's product library + current macro deficit)
- On-device VLM: llama.rn + LLaVA for OCR without server round-trip (hardware-gated: 6GB+ RAM devices only)
- Single streak element (lightweight gamification for logging consistency)
- SEFAZ expansion to additional Brazilian states with dedicated test coverage
- Advanced analytics: trend detection, pattern insights, period comparison
- Data export (paid plan)

**Dependencies:** V2 complete. On-device VLM requires mandatory migration to Expo CNG.

---

### Risk Mitigation Strategy

**Technical Risks:**
- OCR multimodal cost at scale → mitigated in V1.5 with ML Kit hybrid; monitored from V1 launch
- E2EE implementation complexity → mandatory security review before V2 public launch; documented fallback (server-side encryption) if E2EE introduces unacceptable UX friction
- SEFAZ HTML fragility → health check + graceful degradation + circuit breaker operational from V1

**Market Risks:**
- Empty library at launch (cold start) → OpenFoodFacts seed is a V1 launch prerequisite, not a post-launch task
- Low retention → 7-day paid trial + widget + contextual notifications from V1
- Nutritionists don't adopt V2 → closed beta with 5+ nutritionists required before V2 public launch

**Resource Risks:**
- Solo development → phased delivery enforces focus; V1 does not advance to V1.5 until validated in real use
- Supabase free tier limits → storage and database usage monitored from V1; alerts at 60/80/95%

**Business Model:**
- 7-day free trial of paid plan for all new users; auto-downgrade with empathetic message after trial
- PIX as mandatory payment method from V1
- Monitor Stripe approval rate; if <85%, evaluate migration to Brazilian gateway (Pagar.me/Iugu) in V2

## Functional Requirements

### Autenticação e Gestão de Conta

- FR1: Usuário pode criar conta com email e senha
- FR2: Usuário pode autenticar via OAuth (Google)
- FR3: Usuário pode habilitar autenticação biométrica (Face ID / Touch ID) para desbloqueio do app
- FR4: Usuário pode recuperar acesso à conta em novo dispositivo usando senha para re-derivar a chave de criptografia
- FR5: Usuário pode excluir sua conta e todos os dados associados de forma completa e irreversível
- FR6: Usuário pode acessar a política de privacidade a partir do app a qualquer momento
- FR7: Usuário pode fornecer consentimento explícito para coleta de dados de saúde durante o onboarding

### Configuração de Perfil e Objetivos

- FR8: Usuário pode configurar perfil de saúde básico (peso, altura, sexo biológico, objetivo nutricional)
- FR9: Usuário recebe sugestão automática de metas nutricionais diárias com base no perfil configurado
- FR10: Usuário pode definir metas nutricionais manualmente (calorias, proteína, carboidratos, gordura; sódio e fibra opcionais)
- FR11: Usuário pode configurar quais macros deseja visualizar como prioridade no dashboard (modo simples: uma macro visível)
- FR12: Sistema restringe automaticamente módulo de sugestões e recomendações para usuários menores de 18 anos, sem bloquear tracking e logging

### Importação e Captura de Dados

- FR13: Usuário pode importar nota fiscal eletrônica (NFC-e) via URL para captura em lote de produtos
- FR14: Sistema processa importação de NFC-e de forma assíncrona, retornando confirmação imediata ao usuário
- FR15: Usuário recebe notificação in-app quando processamento de NFC-e é concluído, indicando quantos produtos foram adicionados
- FR16: Usuário pode fotografar o rótulo de um produto para extração automática da tabela nutricional via OCR
- FR17: Usuário pode buscar produto por código EAN para consulta automática na base OpenFoodFacts
- FR18: Usuário pode registrar produto manualmente como entrada isolada (não compartilhada com a biblioteca pública)
- FR19: Usuário pode estimar macros de uma refeição fotografando o prato (V1.5; resultado exibido sempre como "estimativa")

### Biblioteca de Produtos e Receitas

- FR20: Usuário pode buscar produto na biblioteca colaborativa pública por nome ou EAN
- FR21: Usuário visualiza a fonte dos dados nutricionais de cada produto (OpenFoodFacts / OCR / manual / estimativa)
- FR22: Sistema calcula automaticamente média nutricional para produtos genéricos a partir das entradas verificadas da biblioteca
- FR23: Usuário pode criar receita composta indicando ingredientes em gramas ou mililitros
- FR24: Sistema calcula e exibe o perfil nutricional agregado de uma receita com base nos ingredientes
- FR25: Usuário pode adicionar metadados a ingredientes de receita (temperos e adições de zero kcal) sem impacto no cálculo calórico
- FR26: Usuário vê badge de confiança no produto quando três ou mais fontes concordantes confirmam os dados nutricionais
- FR27: Usuário pode reportar dado nutricional incorreto em qualquer tabela nutricional
- FR28: Usuário pode consultar lista de produtos pendentes de foto após importação de NFC-e
- FR29: Sistema preserva rastreabilidade por lote do produto (número de lote opcional na tabela nutricional) para suportar variações de reformulação

### Registro de Consumo

- FR30: Usuário pode registrar consumo de produto da biblioteca com quantidade em gramas ou mililitros
- FR31: Usuário pode registrar consumo de alimento genérico (usando a média calculada da biblioteca)
- FR32: Usuário pode registrar consumo de receita composta como uma entrada de refeição
- FR33: Usuário visualiza impacto projetado no total diário antes de confirmar o registro de consumo
- FR34: Usuário pode registrar uma refeição em até 10 segundos (quick log) a partir da tela principal
- FR35: Usuário pode editar ou excluir registros de consumo do dia atual
- FR36: Usuário pode registrar consumo em datas anteriores para correção do histórico

### Dashboard e Progresso

- FR37: Usuário visualiza resumo diário consolidado de consumo versus metas (calorias, proteína, carboidratos, gordura)
- FR38: Usuário recebe alerta empático quando atinge 80% do limite de qualquer macro rastreada
- FR39: Usuário visualiza indicador de déficit ou excesso diário com mensagem de recuperação, nunca punitiva
- FR40: Usuário visualiza progresso das metas nutricionais no widget da tela inicial do dispositivo
- FR41: Usuário pode acessar histórico de consumo dos últimos 30 dias (plano gratuito) ou ilimitado (plano pago)
- FR42: Usuário pode acessar analytics básicos de consumo com visão diária

### Notificações

- FR43: Usuário recebe notificação push quando NFC-e é processada com sucesso
- FR44: Usuário recebe notificação push quando há produtos da NFC-e pendentes de foto
- FR45: Usuário recebe notificação push quando se aproxima do limite de qualquer macro rastreada
- FR46: Usuário recebe notificação gentil de reengajamento após 3 dias sem registrar qualquer consumo
- FR47: Usuário recebe notificação de lembrete diário de registro no horário configurado

### Planos e Pagamentos

- FR48: Usuário pode ativar período de teste gratuito de 7 dias do plano pago no momento do cadastro
- FR49: Usuário recebe mensagem empática de transição ao ser rebaixado do plano pago para o gratuito após o trial
- FR50: Usuário pode assinar plano pago via cartão de crédito (Stripe) ou PIX
- FR51: Usuário do plano pago acessa analytics avançados, insights inteligentes, sugestões de receitas curadas e histórico ilimitado
- FR52: Usuário do plano pago pode exportar histórico completo de dados (V3+)

### Funcionalidades Profissionais — V2

- FR53: Nutricionista pode criar conta profissional com validação automática via API do CFN por número de CRN
- FR54: Sistema re-valida periodicamente o status do CRN de contas profissionais ativas no CFN
- FR55: Nutricionista pode configurar metas nutricionais personalizadas para cada paciente
- FR56: Paciente pode conceder consentimento explícito para compartilhar dados de consumo com nutricionista específico
- FR57: Paciente pode revogar acesso do nutricionista a seus dados a qualquer momento, com efeito imediato
- FR58: Paciente pode visualizar log de quando o nutricionista acessou seus dados
- FR59: Nutricionista visualiza dashboard web com pacientes ordenados por necessidade de atenção (dias fora das metas)
- FR60: Nutricionista visualiza indicador de aderência de cada paciente (dias com registro / total de dias)
- FR61: Nutricionista pode enviar lembrete de registro para paciente específico diretamente pelo app
- FR62: Nutricionista pode acessar e decifrar dados de consumo do paciente exclusivamente com autenticação biométrica ativa

### Operações e Monitoramento do Sistema

- FR63: Sistema executa verificação de saúde diária do extrator SEFAZ com três recibos de teste rotativos
- FR64: Sistema disponibiliza fila de reprocessamento automático para jobs NFC-e e OCR com até 3 tentativas
- FR65: Sistema move jobs com falha persistente para dead letter queue e aciona alerta para investigação manual
- FR66: Operador recebe alerta quando taxa de sucesso do extrator SEFAZ cai abaixo de 90%
- FR67: Operador recebe alertas escalonados de uso de storage do Supabase (60%, 80%, 95% do limite do plano)
- FR68: Sistema aplica circuit breaker na API de OCR após falhas consecutivas, pausando a fila e alertando operador
- FR69: Operador pode reprocessar jobs da dead letter queue após corrigir a causa raiz da falha
- FR70: Sistema aplica fallback automático para OCR via prompt quando o extrator SEFAZ falha em um job específico
- FR71: Sistema registra logs estruturados de todas as operações de ingestão (NFC-e, OCR, OpenFoodFacts) para diagnóstico via GCP Cloud Run

### Qualidade e Integridade de Dados

- FR72: Sistema aplica threshold mínimo de concordância entre fontes antes de incluir dado OCR nas médias da biblioteca compartilhada
- FR73: Sistema contribui automaticamente resultados de OCR verificados de volta para a base OpenFoodFacts (V1.5)
- FR74: Sistema exibe badge de fonte de dados em cada entrada nutricional do usuário (OpenFoodFacts / OCR / manual / estimativa)
- FR75: Usuário pode buscar produto com autocomplete com resultados em até 300ms após pausa de digitação

### Conformidade e Privacidade

- FR76: Sistema armazena dados sensíveis de saúde de usuários com criptografia em repouso; dados compartilhados com profissional trafegam e são armazenados exclusivamente como ciphertext, com decriptação ocorrendo apenas no cliente
- FR77: Sistema coleta e armazena a idade do usuário durante onboarding para aplicação de restrições a menores de forma server-side

## Non-Functional Requirements

### Performance

- **NFR-P1:** Endpoint `/dashboard/summary` responde em menos de 2 segundos para qualquer usuário com até 1 ano de histórico
- **NFR-P2:** Autocomplete de produtos retorna resultados em até 300ms após pausa de digitação (debounced)
- **NFR-P3:** OCR de rótulo (ponta a ponta) completa em menos de 5 segundos; acima de 8 segundos o sistema exibe mensagem de progresso empática ao usuário
- **NFR-P4:** Importação de NFC-e retorna `202 Accepted` imediatamente; notificação in-app chega em até 60 segundos após conclusão do job de processamento
- **NFR-P5:** App inicializa e atinge tela principal em menos de 3 segundos em dispositivos dentro dos requisitos mínimos (iOS 16 / Android 8.0+)

### Segurança

- **NFR-S1:** Todos os dados em trânsito trafegam exclusivamente via TLS 1.2+
- **NFR-S2:** Dados sensíveis de saúde (peso, altura, sexo biológico, metas, histórico de consumo) são criptografados em repouso no Supabase
- **NFR-S3:** Dados compartilhados entre paciente e nutricionista são armazenados como ciphertext no servidor; o servidor não possui capacidade de decriptação (arquitetura E2EE client-side — V2)
- **NFR-S4:** Chaves de decriptação E2EE são derivadas no cliente via PBKDF2/Argon2 e armazenadas no secure enclave do dispositivo via `expo-secure-store`; nunca trafegam em plaintext para o servidor
- **NFR-S5:** Conta profissional exige autenticação biométrica como gatilho de decriptação; sem biometria ativa, dados do paciente permanecem inacessíveis mesmo com sessão aberta (V2)
- **NFR-S6:** Todas as transações de pagamento são processadas via Stripe (PCI-DSS compliant); o servidor nutri-lens nunca armazena dados de cartão
- **NFR-S7:** Rate limiting aplicado nos endpoints de importação de NFC-e e OCR para prevenir abuso de custo por usuário ou IP
- **NFR-S8:** Logs de auditoria de acesso a dados de paciente por nutricionista são imutáveis e visíveis ao próprio paciente (V2)

### Confiabilidade

- **NFR-R1:** BullMQ processa jobs NFC-e e OCR com retry automático de até 3 tentativas com backoff exponencial
- **NFR-R2:** Jobs com falha persistente são movidos para dead letter queue; operador é alertado em até 5 minutos
- **NFR-R3:** Circuit breaker da API de OCR pausa a fila após 5 falhas consecutivas e emite alerta; reativação requer ação manual do operador
- **NFR-R4:** SEFAZ health check executa diariamente com 3 recibos rotativos; alerta dispara se taxa de sucesso cai abaixo de 90%
- **NFR-R5:** Falhas do extrator SEFAZ em jobs individuais ativam fallback automático para OCR via prompt — sem intervenção manual necessária
- **NFR-R6:** Consumo de storage do Supabase monitorado com alertas escalonados em 60%, 80% e 95% do limite do plano

### Escalabilidade

- **NFR-SC1:** Backend (GCP Cloud Run) escala horizontalmente sem mudança de código; target de suporte a 10.000 usuários ativos mensais até 12 meses pós-lançamento
- **NFR-SC2:** Fila BullMQ suporta picos de ingestão sem degradar tempo de resposta da API — jobs processados em FIFO com concorrência configurável por tipo de job
- **NFR-SC3:** Biblioteca colaborativa de produtos é cacheada localmente via React Query com persistência — acessível offline e tolerante a latência de rede
- **NFR-SC4:** Endpoint `/dashboard/summary` usa agregação server-side em única requisição em vez de múltiplas queries no cliente, garantindo performance independente do volume de histórico do usuário

### Integração

- **NFR-I1:** OpenFoodFacts consultado por EAN com timeout de 5 segundos; fallback automático para OCR se API indisponível
- **NFR-I2:** API do CFN consultada por número CRN com cache de 30 dias; circuit breaker ativa após 3 falhas consecutivas; conta aceita como "validação pendente" durante indisponibilidade da API (V2)
- **NFR-I3:** Contribuições de OCR verificado enviadas de volta à base OpenFoodFacts via API de contribuição após atingir threshold de concordância (V1.5)
- **NFR-I4:** Extrator SEFAZ-SC usa Strategy Pattern (cheerio); adição de novos estados não requer reescrita do núcleo de processamento
