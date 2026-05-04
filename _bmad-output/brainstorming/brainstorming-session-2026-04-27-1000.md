---
stepsCompleted: [1, 2, 3, 4]
session_topic: "nutri-lens product review and evolution"
session_goals: "Review, improve, and restructure the nutri-lens product vision, features, and architecture"
selected_approach: "progressive-flow"
techniques_used:
  [
    "What If Scenarios",
    "Assumption Reversal",
    "SCAMPER",
    "Decision Tree Mapping",
  ]
context_file: "_bmad-output/planning-artifacts/project-context.md"
---

# Brainstorming Session — nutri-lens product evolution

**Date:** 2026-04-27
**Approach:** Progressive Technique Flow

---

## Session Overview

**Topic:** nutri-lens — product vision, architecture, and business model review
**Goals:** Identify what to improve, add, or restructure before development begins

---

## Phase 1: Expansive Exploration — What If Scenarios

### Key ideas generated

**Data Ingestion**

- NFC-e is an entry point, not the core — real asset is the collaborative product library
- EAN + product name from NFC-e → OCR or OpenFoodFacts for nutritional data
- VisionOcrExtractor already serves as NFC-e fallback (and standalone path)
- OpenFoodFacts (https://br.openfoodfacts.org/) as free external data source
- Manual input as absolute last resort — not shared to prevent error propagation
- Processing is async: user submits NFC-e and continues using the app immediately
- In-app notification later: "X products need a photo to complete their data"

**Product Library**

- Library is public and shared across all users
- Batch/lot-level nutritional tables handle reformulations and product variations
- Generic product averages: auto-computed mean of all verified entries for a product type (e.g. "rice")
- Manual entries isolated — not shared, not included in averages

**Consumption Tracking**

- Track what you ate, not what you bought (NFC-e is capture tool, not consumption tracker)
- Entry modes: verified product, generic food (average), composite recipe, raw input
- User profile: weight, height, biological sex → auto deficit/excess detection
- Communication must be empathetic: "see how to get back on track" not "you failed"
- Widget showing main daily goals (calories, protein, carbs, fat)

**User Profiles**

- Autonomous user: sets own goals, tracks independently
- Patient user (V2): receives goals from nutritionist, tracks consumption
- Professional user (V2): nutritionist, configures patient goals, monitors progress

**Offline & Sync**

- Product library + recipes cached locally (React Query persistence)
- Consumption logging queued offline, synced on reconnect
- Core data (user's products, recipes) saved on device

**Growth & Distribution**

- "Wow moment": user realizes how easy it is to control diet without being an expert
- Simple, direct, accurate — the anti-thesis of complex nutrition apps
- Nutricionista influencer would stop using it if it's complex or has wrong data

---

## Phase 2: Pattern Recognition — Assumption Reversal

### Patterns identified

1. **The real core is the product library, not NFC-e** — NFC-e is a fast entry point; OCR and OpenFoodFacts are equally valid paths
2. **Three distinct user profiles** with different needs: autonomous, patient, professional
3. **Freemium model undefined** — biggest sustainability risk before hitting Supabase free tier limits (~50k users)
4. **OCR cost is the main scaling blocker** — Gemma 4 on-device investigated (see Phase 3 findings)
5. **Precision by layers** — batch-specific → generic average → manual (not shared)
6. **Empathetic communication is a product differentiator**, not just a UX detail

### Assumptions challenged

| Assumption                        | Status after reversal                                       |
| --------------------------------- | ----------------------------------------------------------- |
| "User enters data manually"       | App does 80% automatically; manual is last resort           |
| "Precision is the main value"     | Consistency of logging matters more than perfect accuracy   |
| "Professional mode is V2"         | Confirmed V2, but it may become the business viability path |
| "Gamification is V3"              | Streaks: single element sufficient for retention in V3      |
| "API pública não está nos planos" | Confirmed: no public API planned                            |

---

## Phase 3: Idea Development — SCAMPER

### Topic A: OCR on-device (Gemma 4 / alternatives)

**Research findings:**

- **Gemma 3n (E2B/E4B)** is designed for edge devices but has no React Native bridge today (April 2026)
- **LiteRT-LM** (Google's official runtime) supports only Kotlin/Swift — no JS/RN SDK
- **llama.rn + LLaVA-Phi-3-mini**: viable, 100% on-device, understands table structure semantically
  - Requires ~2.8 GB model download + Expo CNG (no Expo Go)
  - Hardware minimum: 6 GB RAM (iPhone 12+, Android flagship)
- **ML Kit Text Recognition v2**: on-device OCR, free, <1s, works on any device
  - Returns raw text without semantic understanding of table structure
  - Requires parser for ANVISA label format
- **Hybrid recommended for V2**: ML Kit on-device → extract text → send text (not image) to LLM API
  - ~90% cost reduction (text vs multimodal image)
  - Works on all devices, no model download

**Roadmap decision:**

- V1: multimodal LLM API (send image)
- V2: ML Kit + LLM text API (hybrid)
- V3+: llama.rn on-device when user base justifies CNG requirement

### Topic B: Business model (SCAMPER)

- **Substitute (chosen):** Volume-based freemium — 25 products/month free, unlimited paid
- **Combine:** Professional mode + paid plan could be same tier for nutritionists
- **Eliminate:** App is 100% free for end users who just eat; monetize only professionals (V2 analysis)
- Paywall insight: advanced insights (analytics trends, intelligent alerts) as premium differentiator

**Decision:** Free plan = 25 products/month via NFC-e import + basic analytics. Paid plan = unlimited + advanced insights.

### Topic C: Product registration UX (SCAMPER)

- **Reverse (chosen):** NFC-e submitted → user continues normally → async notification for missing products
- **Combine:** NFC-e + camera in single flow once notification is tapped
- **Eliminate:** No confirmation screen when product already in library with verified batch data

---

## Phase 4: Action Planning — Decision Tree Mapping

### Decisions made

| Decision            | Resolution                                                            |
| ------------------- | --------------------------------------------------------------------- |
| Free plan limit     | 25 products/month via NFC-e import                                    |
| Geographic scope V1 | SEFAZ-SC primary (tested); other states best-effort via same strategy |
| NFC-e processing    | Async (202 + background job + in-app notification)                    |
| Product data model  | Batch-level nutritional tables + auto-computed generic averages       |
| Manual entry policy | Not shared, not used in averages                                      |
| OCR V1              | Multimodal LLM API                                                    |
| OCR V2              | Hybrid (ML Kit on-device + LLM text API)                              |
| Open data           | Contribute verified OCR results back to OpenFoodFacts                 |
| Alert tone          | Empathetic — "see how to recover focus", never "you failed"           |
| Gamification        | V3 only, single streak element                                        |

### Decisions finalized

| Decision                 | Resolution                                                           |
| ------------------------ | -------------------------------------------------------------------- |
| Paid plan                | R$ 29,90/mês · R$ 299,00/ano (2 meses grátis)                        |
| Professional per-patient | R$ 10,00/paciente ativo/mês                                          |
| Professional unlimited   | R$ 99,90/mês · R$ 999,00/ano                                         |
| Recipe units             | Gramas (g) e mililitros (ml) — sem conversão automática de densidade |

### Open questions (carried forward)

1. ANVISA label format: specific OCR parser test coverage needed
2. Billing provider: Stripe vs Brazilian alternative (Iugu, Pagar.me)
3. Professional plan CFN validation: programmatic or manual review?

### V1 Scope confirmed

- NFC-e import (SC primary, others best-effort)
- OCR via multimodal LLM
- OpenFoodFacts by EAN
- Public product library with batch tables + generic averages
- Daily consumption logging (product, generic, recipe)
- User goals + empathetic alerts
- Analytics: daily / weekly / monthly
- Widget + in-app notifications
- Freemium: 25 products/month

### V2 Scope confirmed

- Nutritionist account (validated via CFN)
- Patient management dashboard
- Professional-configured goals
- OCR hybrid (cost reduction)

### V3 Scope confirmed

- Light gamification (streak)
- On-device VLM (llama.rn, hardware-gated)
- Additional SEFAZ states with test coverage
- Data export (paid)
