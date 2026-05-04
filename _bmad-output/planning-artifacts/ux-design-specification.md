---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
lastStep: 14
status: complete
inputDocuments:
  - "_bmad-output/planning-artifacts/prd.md"
  - "_bmad-output/planning-artifacts/architecture.md"
  - "_bmad-output/planning-artifacts/epics.md"
  - "_bmad-output/planning-artifacts/project-context.md"
---

# UX Design Specification nutri-lens

**Author:** Tito
**Date:** 2026-04-29

---

<!-- UX design content will be appended sequentially through collaborative workflow steps -->

## Executive Summary

### Project Vision

nutri-lens is a mobile-first nutritional intelligence app built on the principle
"Capture Once, Use Forever." Its core promise: eliminate the daily friction of
nutritional tracking through automated multi-modal data capture (NFC-e fiscal
receipt scanning, product label OCR, EAN barcode lookup) and a collaborative
Brazilian product library that grows more complete over time.

The app's UX philosophy is rooted in the insight that nutritional tracking apps
fail not because of lack of data, but because of the daily cost of acquiring
data. Every UX decision must reduce that cost — friction is the enemy.

However, easy capture solves onboarding friction only. It does not solve week-3
retention. The UX must also design an explicit engagement loop beyond the
novelty of first-use. The product's deepest differentiation is not tracking —
it's the collaborative Brazilian product library. Tracking is the consequence;
the library is the asset.

### Target Users

**Lucas — The Autonomous User (Primary)**

- 28 years old, IT analyst, tracking macros for muscle gain
- Uses a modern smartphone, active during and after workouts
- Core frustration: searching for products that don't exist, giving up after
  repeated failures
- Success condition: logging a meal takes under 20 seconds after week 1
- UX tone: efficient, rewarding, data-confident
- Key UX risk: motivation drop after novelty fades (week 2-3)

**Maria — The Medical Restriction User (Secondary)**

- 52 years old, diabetic, doctor-prescribed carbohydrate limit (150g/day)
- Low digital literacy, mid-range Android device, uses app at home during mealtimes
- Core frustration: complexity, jargon, not understanding if she's doing it right
- Success condition: one visual bar showing carbs remaining; alert before she
  goes over limit with a concrete next action
- UX tone: simple, reassuring, plain language, never punitive
- Key UX risk: motor accessibility (camera OCR), anxiety from raw numbers

**The Contributor (Emerging Archetype)**

- Not all users want daily tracking goals
- Primary value: contributing products via NFC-e and consulting the library
- Must have an onboarding path that doesn't force goal-setting
- UX tone: exploratory, low-commitment, progressive engagement

### Key Design Challenges

**P1 — Launch Blockers (must resolve before any user touches the app)**

1. **Dual-persona onboarding in under 2 minutes**: The flow must serve Lucas
   (speed, completeness) and Maria (simplicity, single-focus-macro mode) without
   branching into two products. Simple mode = "configurable focus macro" — the
   user selects which single nutrient their doctor asked them to watch, using
   plain language: "Is there one nutrient your doctor asked you to watch?"

2. **Accessibility & contrast in Dark Glassmorphism for Maria's context**:
   Maria likely uses a mid-range Android in a well-lit kitchen. The `bg-white/10`
   - `backdrop-blur-3xl` design system creates serious contrast risks for older
     users in bright conditions. Accessibility tokens (higher opacity variants,
     text shadows, minimum WCAG AA contrast ratios) must be designed as first-class
     decisions, not afterthoughts. Dark Glassmorphism's "premium signal" has not
     been validated with Brazilian health app users — may read as "developer app"
     to Maria's demographic.

3. **NFC-e partial success state as a design moment**: The wow moment assumes
   full import success. Reality: a receipt may yield 3 complete and 20 requiring
   a photo. This partial state must be a continuation ritual ("Your shopping trip
   is 15% complete — finish it now or later?"), not a failure message.

4. **NFC-e URL discoverability**: Users must find their NFC-e URL before the
   import flow begins — typically requires switching between 3 apps. The
   onboarding must include an inline guide ("where to find your receipt link")
   with common Brazilian retailers illustrated. A native Share Sheet / Android
   Intent extension eliminates this friction entirely.

5. **Visual impact bar over precise numbers**: For Maria, raw numbers ("142g of
   150g") trigger anxiety paralysis. The visual bar (green → yellow → red) must
   be the primary element; the number is secondary. Validated by focus group:
   Maria processed the bar before the number.

6. **Motor accessibility for OCR camera flow**: OCR assumes steady camera
   pointing — challenging for older users with tremors or arthritis. Manual EAN
   barcode entry (type the number) must be an equally visible alternative, not
   buried in an overflow menu.

7. **Empty state / cold-start library**: On first search, the user may not find
   their specific brand. "Product not found" must be a capture funnel entry point
   (OCR / EAN / manual), not a dead end. The OpenFoodFacts seed coverage for
   Brazilian products must be audited pre-launch — specifically top 500 products
   by purchase frequency. This audit is a UX launch gate.

**P2 — Pre-Launch Important**

8. **Communicating the wow moment (NFC-e success)**: The first successful import
   must be designed as a product-defining emotional moment. Each product "landing"
   in the library should feel significant. The "first OCR success" must be
   designed with equivalent emotional weight for users without NFC-e access.

9. **Empathetic alerts without intrusiveness**: The 80% macro alert and
   pre-confirmation impact preview must feel like a caring assistant. The excess
   alert must include a concrete next action — not abstract encouragement:
   "Tomorrow, aim for 120g carbs. Swap rice for salad at lunch to get there."

10. **Dual-phase UX: learning vs. fluency**: Quick log (<10s) is a fluency-phase
    goal (weeks 3+), not an onboarding goal. Two explicitly designed interaction
    modes: first-time user discovering the flow (acceptable: 30-60s), returning
    user with known products (<10s).

11. **Search ranking by user history**: When 47 products match "frango", ranking
    must surface: (1) recently logged by this user, (2) personal library, (3)
    public library by confidence score. Returning users see their own history first.

12. **Long-term motivation loop beyond capture friction**: The UX must design an
    explicit engagement loop for week 3+. Candidates: subtle goal streaks, library
    contribution as personal achievement ("your scans helped 847 people"), weekly
    insight cards ("you've been hitting protein goals 4/7 days this week").

13. **Data quality feedback loop UX**: "Report incorrect data" is a button, not a
    system. After reporting, users must see what happens next. Without feedback,
    reporting stops. With feedback, reporting becomes a trusted habit.

14. **Contextual re-engagement over generic notification**: After 3 days, the
    message must be contextual: if the user's last action was a failed search —
    "We found what you were looking for." If close to a goal — "You were 12g of
    protein away from your weekly record." Generic messages have near-zero impact.

**P3 — Post-Launch Iteration**

15. **Graceful capture hierarchy**: Four capture methods (NFC-e → OCR → EAN →
    manual) must feel like empowering options, not a degrading fallback chain.

16. **Data density in Dark Glassmorphism**: Typography hierarchy and data
    legibility for dense nutritional numbers must be explicitly designed.

17. **On-pace temporal indicator on dashboard**: At 11am, if user consumed 17%
    of calories and expected pace is 25%, a subtle "a bit behind pace" cue helps
    Lucas plan lunch. A planning tool, not a judgment.

### Design Opportunities

1. **The NFC-e import as a celebration ritual**: No Brazilian nutritional app
   uses fiscal receipts. The first successful import must be a product-defining
   moment — sequential product animations as each item "lands" in the library.

2. **Quick log as primary gesture (combined with camera)**: Tap the floating
   button = text search. Long-press = camera opens directly for OCR. Two capture
   paths, one button, zero extra decisions.

3. **Pre-confirmation impact preview as behavioral design**: "After this meal:
   X remaining of Y" before confirming. Combined with substitution suggestions:
   "Want half the portion? Or swap for egg (3g carbs)?"

4. **Data source badge as a trust contract**: Making the source visible
   (OpenFoodFacts / OCR / manual / estimate) creates an implicit trust contract.
   No Brazilian app does this — reinforces data accuracy as brand value.

5. **Visual impact bar for Maria**: Color-coded bar (green → yellow → red) as
   primary element; number secondary. Communicates safety zones without anxiety.

6. **Dashboard as home screen**: The dashboard IS the home. No navigation to
   reach daily progress. The log button is a floating action over the dashboard.
   Eliminates one navigation step for the most frequent interaction.

7. **iFood-style receipt processing status**: Map NFC-e states to the familiar
   "order tracking" pattern Brazilians already know: "Received your receipt →
   Extracting products → X products ready, Y need a photo." Zero learning curve.

8. **Inferred simple mode**: Instead of asking "which macro do you want to see?",
   infer from the first goal configured. If user sets only a carb limit, dashboard
   opens in simple mode automatically. Explicit configuration becomes an advanced
   option.

9. **Monetization UX — the upgrade moment**: The upgrade screen must appear
   during a moment of perceived value (after a successful NFC-e import, after
   hitting a personal goal), not as a punishment after trial expires. The message
   reinforces what the user just experienced: "You just captured 23 products in
   one scan. Keep doing this without limits."

10. **Re-engagement UX — the return moment**: After 3 days of absence, the screen
    acknowledges the absence empathetically and immediately shows last progress
    state. First action is frictionless: one tap to log the most recent meal.

11. **Native Share extension for NFC-e URL capture**: iOS Share Sheet / Android
    Share Intent allows sharing the NFC-e URL directly from email app to
    nutri-lens. Turns a 3-app friction point into a single gesture.

12. **The "contributor" user archetype onboarding path**: Offer a "just explore"
    path alongside "set goals" — captures users who want the Brazilian product
    library without daily tracking commitment. Progressive engagement: they
    contribute products first, discover tracking value later.

13. **Usability testing with Maria persona as pre-launch gate**: Dark Glassmorphism
    accessibility, OCR motor requirements, and plain-language copy must be
    validated with real users matching Maria's profile (50+, low digital literacy,
    Android mid-range) before public launch. This is a UX risk gate.

14. **Seed audit as a launch prerequisite UX artifact**: OpenFoodFacts coverage
    for Brazilian products must be audited pre-launch for top 500 products by
    purchase frequency. Directly determines first-session quality for every user.

## Core User Experience

### Defining Experience

The core experience of nutri-lens is built around two distinct but connected loops:

**The Adoption Loop (weeks 1–2):**
The user captures an NFC-e receipt → the app processes it asynchronously in the
background → the user's product library is populated with their actual grocery
purchases → the first meal log takes seconds because the products are already
there. This loop delivers the "Capture Once, Use Forever" promise in a single
session. Every UX decision in the first two weeks must protect and amplify this
loop.

**The Retention Loop (weeks 3+):**
The user opens the app → immediately sees today's progress on the dashboard (which
IS the home screen) → quick-logs a meal in under 10 seconds using their
personalized product history → sees the pre-confirmation impact preview → confirms.
The library grows. The habit compounds. Every friction point removed in this loop
directly impacts 30-day retention.

The single most important interaction to get right: **the first NFC-e import and
the moment the user sees their products appear in the library.** Everything else
in the UX exists to serve or enable this moment.

### Platform Strategy

**Primary Platform:** iOS and Android mobile (React Native / Expo SDK)

- Minimum iOS: 16.0 — required for Expo SDK and Metal GPU for future on-device OCR
- Minimum Android: 8.0 (SDK 26)
- Touch-based interaction throughout; no mouse/keyboard path in V1

**Native Capabilities Leveraged:**

- Camera (Expo Camera) — product label OCR, meal photo estimation (V1.5)
- Push Notifications (Expo Notifications) — contextual, not intrusive
- Biometric Authentication (expo-local-authentication) — Face ID / Touch ID
- Secure Storage (expo-secure-store) — E2EE key material
- Home Screen Widget — iOS WidgetKit + Android App Widget
- Share Extension — iOS Share Sheet / Android Intent for NFC-e URL capture

**Offline Strategy:**

- Available offline: product library browse, dashboard (cached), recipe view,
  analytics (cached period)
- Unavailable offline: NFC-e import (requires SEFAZ network), OCR (requires
  LLM API), initial product search (requires Supabase)
- Offline state must be communicated clearly — not silent failure

**Design System:**

- Dark Glassmorphism — `BlurView` (Expo) for translucent card backgrounds,
  NativeWind utilities (`bg-white/10`, `backdrop-blur-3xl`, `border-white/20`)
- Accessibility tokens required: high-opacity variants for bright environments,
  WCAG AA minimum contrast ratios, text shadow on critical data elements
- Optimistic UI for consumption log interactions — updates instant before server

### Effortless Interactions

The following interactions must require zero cognitive effort — they should feel
automatic, not operated:

1. **Quick log from dashboard**: Floating action button always visible on the
   dashboard (home screen). Tap = text search with recent products first.
   Long-press = camera opens directly. No intermediate screen.

2. **NFC-e URL import via Share Extension**: User receives receipt email → taps
   share → selects nutri-lens → import begins. Never leaves the email app to
   copy a URL manually.

3. **Product search with personal history**: Search field auto-focuses on quick
   log tap. Recent and frequent products appear before typing. Results ranked:
   user history first, then library by confidence.

4. **Pre-confirmation impact preview**: Appears automatically after quantity is
   entered — no extra tap required. Color-coded bar (green → yellow → red) is
   the primary element; number is secondary.

5. **Inferred simple mode**: If the user configured only one goal during
   onboarding, the dashboard opens in simple mode automatically. No explicit
   configuration required.

6. **Widget sync**: Widget updates on every consumption log sync — user sees
   progress on home screen without opening the app.

### Critical Success Moments

These are the make-or-break interactions — if they fail, the user leaves:

**1. The NFC-e Wow Moment (most critical)**
The first successful NFC-e import must create genuine surprise and delight. The
user must feel: "I never have to search for these products again." Implementation:
sequential product animations as each item "lands" in the library, culminating
in a count — "23 products captured. Here's your shopping trip." A failed or
partial import must be framed as a continuation, not a failure.

**2. The First Quick Log (conversion moment)**
The first time the user finds a product from their library, enters a quantity,
sees the pre-confirmation preview, and confirms — this is when the app proves
its daily value. This must happen within 5 minutes of completing onboarding.
If the user searches and finds nothing on first log attempt, they may not return.

**3. The 80% Alert (retention moment)**
When a user reaches 80% of any tracked macro, the alert is not a warning — it
is a moment of partnership. The tone, visual weight, and presence of a concrete
next action determine whether the user feels supported or policed. This moment
defines whether nutri-lens is a tracking tool or a health companion.

**4. The Trial Expiry Moment (monetization moment)**
When the 7-day trial ends, the downgrade message must reinforce value, not
create regret. The user should feel: "I understand what I'm giving up — and I
want to keep it." The upgrade CTA must reference specific value the user
experienced (e.g., "You imported 47 products in your trial. Keep going without
limits."), not generic premium benefits.

**5. The 3-Day Absence Return (re-engagement moment)**
When a lapsed user opens the app after 3+ days, the first screen must acknowledge
the absence empathetically and immediately make the next action frictionless.
Generic encouragement fails here. Contextual reference to the user's last state
(goal proximity, last product searched, last log entry) creates relevance that
generic notifications cannot.

### Experience Principles

These principles govern every UX decision in nutri-lens:

**1. Friction is the Enemy — Remove Every Step That Isn't Essential**
Every extra tap, every screen transition, every form field is an opportunity for
abandonment. Default to the simplest path; complexity requires justification.

**2. Capture is the Promise — Protect Every Data Entry Point**
NFC-e, OCR, EAN, manual — each is a door into the library. No door should feel
like a consolation prize. The capture hierarchy is a progression of options, not
a ranking of failures.

**3. Data Has a Source — Show It Always**
Every nutritional value displayed must have a visible source badge. Users who
trust their data will use the app daily. Users who doubt it will leave. Transparency
is not a feature — it is the product's credibility.

**4. Alerts Are Partnership, Not Surveillance**
80% macro alert, daily reminder, re-engagement notification — every alert must
pass one test: "Would a caring friend say this?" If the answer is no, rewrite it.
Concrete next actions transform alerts from interruptions into guidance.

**5. The Library is the Asset — Every Scan Makes It Better**
The Brazilian product library is the sustainable competitive advantage. Every
NFC-e import and OCR scan contributes to it. Users must feel this contribution
— their scans help other users. This framing transforms data entry from personal
effort into collective value creation.

**6. Two Users, One Interface — Simple by Default, Powerful by Choice**
Lucas's precision mode and Maria's simple mode must coexist without either
feeling like a compromise. Simple mode is inferred from configuration. Advanced
features are discoverable, not hidden — but never the default path.

## Desired Emotional Response

### Core Emotional Goals (Primary Hierarchy)

Three emotions define nutri-lens across every interaction — all others are derived from these:

| Core Emotion                           | Definition                                                                                                     | Validation Status                                  |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| **Fluidity**                           | App and thought move together — the app anticipates the next step, it doesn't merely simplify                  | Grounded hypothesis                                |
| **"I learned something about myself"** | Discovery of personal patterns outweighs any goal achievement                                                  | Validated (Headspace model + qualitative feedback) |
| **Active Belonging**                   | "I'm part of something that grows" — shared family library as primary vector; anonymous community as secondary | Untested bet                                       |

### Emotional Journey by Phase

**Early Phase (Days 1–14) — "Confident Learner"**

| Moment                         | Target Emotion                                                     | Emotion to Avoid                | Note                                                     |
| ------------------------------ | ------------------------------------------------------------------ | ------------------------------- | -------------------------------------------------------- |
| Onboarding                     | Curiosity + anticipation                                           | Overwhelm, confusion            | —                                                        |
| First NFC-e import             | Genuine surprise → delight                                         | Frustration, unmet expectations | Surprise is a first-time emotion — not sustainable       |
| Partial NFC-e state            | Momentum ("I'm almost there")                                      | Failure, abandonment            | Frame as continuation, not failure                       |
| First session without success  | **Momentum preserved** ("I tried, it's saved, next step is clear") | First-impression failure        | Mandatory recovery state                                 |
| Empty state in search          | **Contribution opportunity**                                       | Dead-end frustration            | Emotional transition: not found → captured → contributed |
| Quick log with library product | Nascent competence                                                 | Effort, fruitless search        | "My next log will be easier" — not temporal comparison   |
| During OCR (Maria)             | **Assisted confidence** — visual feedback that the app is trying   | Performance anxiety, shame      | Critical for motor accessibility                         |
| During OCR (Lucas)             | **Perceived efficiency** — visible progress during processing      | Passive waiting                 | —                                                        |

**Fluency Phase (Weeks 3–8) — "Comfortable Routine"**

| Moment                    | Target Emotion                                                         | Emotion to Avoid     |
| ------------------------- | ---------------------------------------------------------------------- | -------------------- |
| Opening the app (Lucas)   | Positive anticipation — "what will I discover today"                   | Obligatory task      |
| Opening the app (Maria)   | Comfortable routine — familiar like checking balance on Nubank         | Complexity, jargon   |
| Pre-confirmation preview  | Awareness without judgment — "I know the impact before confirming"     | Anxiety, guilt       |
| 80% macro alert           | **Co-planning** — "I planned my dinner with the app's help"            | Policing, judgment   |
| Weekly pattern insight    | **Discovery** — "I never noticed this about myself"                    | Negative comparison  |
| Logging in social context | **Comfortable discretion** — "I can do this without drawing attention" | Social embarrassment |

_Note: users without stable eating routines reach fluency in 6–8 weeks, not 3–4._

**Week 12+ Phase — "Comfortably Invisible"**

The emotional goal at week 12 is not intense engagement — it is the **absence of emotional friction**. The app goes unnoticed during use. Thought and interface move together without conscious effort.

- **Invisibility in use** (desired): the app requires no cognitive effort during use
- **Invisibility in habit** (undesired): the user forgets the app exists
- Operational distinction: widget replaced app opening → invisibility in use. Total absence → invisibility in habit

Celebrate non-opening when the widget was used: "You tracked your progress without opening the app today — exactly as it should be."

### Micro-Emotions

**Cultivate:**

- Growing competence: "my next log will be easier" (not comparison with yesterday)
- Accumulated trust: each source badge builds incremental, silent credibility
- "My fluency benefits others": when Lucas logs fast AND knows his data improves the library for others
- Pattern discovery: automatic insights ("you eat more carbs on Fridays") have higher sharing rate than goal achievements

**Actively eliminate:**

- Guilt for macro excess — never moralizing language
- Precision anxiety — "estimated" is a valid source, communicate explicitly
- Shame for abandonment — return after 3 days is a welcome, not a reprimand
- Loss aversion from broken streaks — **no streak or performance record mechanics**
- Surprise as a sustainable goal — replace with pleasurable reliability at week 12+

### Emotional Journey — The Contributor

The Contributor archetype is not a separate persona — it is an **emergent behavior** of tracking users. The contribution emotional journey overlaps the tracking journey:

| Moment                                         | Target Emotion                                                                          |
| ---------------------------------------------- | --------------------------------------------------------------------------------------- |
| First accepted contribution                    | Belonging — "I was part of something larger"                                            |
| Impact feedback (≥10 contributions or ≥7 days) | Specific pride — "X people used my data"                                                |
| Contribution rejection                         | **Empowerment, not exclusion** — "duplicate ≠ wrong; your other 12 products are active" |
| Contribution → tracking transition             | Natural discovery — "I can use this library I helped build"                             |

_Impact counter: display only after ≥10 accepted contributions OR ≥7 days of use. Before that threshold, "0 people" is emotionally worse than silence._

### Design Implications

**Fluidity → UX Decisions:**

- FAB always visible — zero navigation for the most frequent action
- Long-press on FAB opens camera directly — eliminates one decision
- Pre-confirmation preview automatic after quantity entered — zero extra tap
- Search auto-focuses on quick log tap; personal history appears before typing
- Dashboard as conversation: contextual phrase addressed to the user ("Good morning, Lucas. You have 87g of protein left for the day") — not a data report

**"I learned something about myself" → UX Decisions:**

- Automatic pattern insights as primary feature (not secondary info card)
- Format: "you eat more carbs on Fridays — does it coincide with your work lunch?"
- Weekly insights with greater visual prominence than goal achievements
- Insight sharing as primary social gesture (not sharing achievements)

**Active Belonging → UX Decisions:**

- Shared family library as primary vector of collective belonging
- Contribution impact counter with activation threshold (≥10 / ≥7 days)
- Framing: "you are one of X contributors building the largest Brazilian nutritional library" (group identity) — not "your photos helped X people" (individual broadcast)

**Alerts as Co-planning → UX Decisions:**

- Configurable tone inferred from profile:
  - Medical/restriction profile (Maria): "You're getting close to your limit. Your next meal still fits well within it."
  - Performance profile (Lucas): "Protein: 85% — plan dinner now."
- Alert always includes a concrete next meal suggestion
- Excess: "Tomorrow, aim for 120g. Swapping rice for salad at lunch will get you there." — never "you exceeded"

**Privacy as Control Emotion → UX Decisions:**

- Onboarding must make explicit: what is private (personal log, goals, history) vs what contributes to the library (product nutritional data)
- Privacy settings accessible and recurrent — not buried
- Source badge always visible — active transparency as trust contract

**Discrete Mode → UX Decisions:**

- Quick log: no sound, no flashy animations, minimal UI
- Automatic configuration by time/context or explicit toggle
- Compact pre-confirmation preview in discrete mode

### Emotional Resilience Layer

How design responds when the user arrives in a negative emotional state:

| User State                         | Trigger                       | Design Response                                                                                                     |
| ---------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| After a "bad" meal (Maria)         | Log above configured limit    | Bar with immediate supportive language: "You're still fine for the rest of the day." No prominent raw numbers.      |
| OCR trust rupture (Lucas)          | User discovers incorrect data | "Found an error? Fix it here — your correction improves the data for everyone." Empowerment, not apology.           |
| OCR trust rupture (Maria)          | User gives up on correcting   | Active assistance: "Want us to fix it together? We just need a photo of the packaging."                             |
| Return after 3 days (with history) | Absence detected              | Contextual message: user's specific state, not generic. "You were 12g of protein away from your weekly record."     |
| Return after 3 days (week 1–2)     | Absence in early phase        | Continuity message: "Where we left off: you can still complete the import from your last shopping trip."            |
| Goal achieved ("what now?")        | Configured goal reached       | **"Arrival as portal"**: "You hit your protein goal — want to explore micronutrients now?" Transition, not closure. |

### Emotional State → UI Contract

Direct mapping for implementation:

| Emotion                          | Screen/Component            | Behavior                                                                    | Required Data                                     |
| -------------------------------- | --------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------- |
| Assisted confidence (OCR, Maria) | Camera OCR screen           | Animated progress indicator + "analyzing..." text while processing          | OCR API processing state                          |
| Contextual phrase on dashboard   | Dashboard header            | Dynamically generated by time + nutrient closest to limit + name            | user.name, macro_remaining[], current_hour        |
| Discrete quick log mode          | FAB + log sheet             | No haptics, no celebration animations, compact bottom sheet                 | user.social_context_mode (inferred or configured) |
| Co-planning in alert             | Notification + in-app alert | Tone inferred from profile + concrete meal suggestion                       | user.profile_type, next_meal_suggestions[]        |
| Momentum preserved (failure)     | Post-session screen         | "Attempt saved — continue whenever you're ready" + single visible next step | session.partial_state, next_action                |
| Arrival as portal                | Goal completion screen      | Celebration + immediate transition to new dimension                         | goal.achieved, next_goal_suggestions[]            |

### Emotional Design Principles

**1. The right emotion at the right moment**
Delight belongs to the NFC-e wow moment. Clarity belongs to the daily dashboard. Welcome belongs to the return after absence. Don't mix emotional tones — each screen has one primary emotional goal.

**2. Positive emotions are earned, not declared**
nutri-lens doesn't say "you're crushing it" — it makes the user feel they're crushing it through experience. Competence is demonstrated, not announced.

**3. Never punish with data**
Raw numbers never appear alone. Always contextualized: not "142g of carbohydrates", but "142g of 150g — you have 8g for your next meal."

**4. The absence of friction IS an emotion**
Fluidity is the hardest emotion to design and the most important for retention. Every step eliminated from the log flow is a direct contribution to that emotion.

**5. Discovery beats achievement**
Automatic pattern insights ("you eat more on Fridays") have greater emotional and viral impact than badges and records. The product that teaches users about themselves is retained; the product that celebrates goals is discarded when goals are achieved.

**6. Belonging is built, not declared**
Showing a "people helped" number doesn't create belonging. Belonging emerges from actively built group identity (contribution onboarding, family library, community narrative).

**7. No performance gamification**
Streaks, records, and comparisons create loss aversion that conflicts with "never punish." No mechanic that generates negative emotion from non-use will be implemented.

### Emotional Validation Checklist (Usability Testing — Maria)

Observe during testing with user matching Maria's profile (50+, low digital literacy, mid-range Android):

| Emotion to Validate        | Observable Indicator                    | Pass                               | Fail                                            |
| -------------------------- | --------------------------------------- | ---------------------------------- | ----------------------------------------------- |
| Visual confidence in bar   | Eyes go to bar before number            | Mentions color without being asked | Asks "what does this number mean?"              |
| Absence of data anxiety    | Neutral facial expression on yellow bar | Reacts calmly                      | Expresses concern, asks "did I make a mistake?" |
| Assisted confidence in OCR | Continues trying after first error      | Attempts at least 2 times          | Gives up on first failure                       |
| Welcome on return          | First action after 3 days absence       | Logs something in <30s             | Closes app without interacting                  |
| Simple language            | Understands alerts without explanation  | Correctly paraphrases              | Asks what the alert means                       |
| Social validation          | Reaction when observed using app        | Shows screen comfortably           | Hides the screen                                |

## UX Pattern Analysis & Inspiration

### Inspiring Products Analysis

**1. iFood — Status Tracking as Brazilian Mental Model**

iFood trained tens of millions of Brazilians on the "you are here in the process" pattern. The visual sequence "Order received → Being prepared → On the way → Delivered" is a UX pattern that nutri-lens users already know by heart.

Direct transfer to NFC-e: "Received your receipt → Extracting products → X products ready, Y need a photo" maps directly to this pattern. Zero learning curve for the Brazilian user.

What iFood does well:

- Progress state always visible, never ambiguous
- Each state transition is visually celebrated (micro-animation)
- Partial state ("your order is being prepared") is never communicated as failure

**2. Nubank — Radical Transparency + Human Language as Trust**

Nubank transformed the emotion of "dealing with a bank" from anxiety to empowerment. The mechanism: radical transparency (you see exactly what happened and when) + completely human language (no financial jargon) + absence of punishment (no hidden fees, no negative surprises).

For nutri-lens and Maria specifically: the emotion of "checking my carbs" should be as natural as checking your balance. Nubank proves that financial data — as intimate and anxiety-inducing as dietary data — can be presented in a reassuring way.

What Nubank does well:

- Home screen = current state + most likely next action
- First-person language from the app ("Hello, Maria. Your bill closes in 5 days.")
- Negative data (high spending) presented without judgment, with context

**3. Headspace — Daily Habit Without Performance Pressure**

Headspace solves the same fundamental problem as nutri-lens: creating a daily habit in something that requires cognitive effort. And it does so without performance gamification — no streaks that punish abandonment, no comparison with other users.

The core emotional mechanism: "you took care of yourself today" > "you completed your task." The distinction is subtle but completely transforms the user's relationship with the app.

What Headspace does well:

- Onboarding that starts with an identity question, not a goal ("what brought you here?")
- Completed session = calm closing screen, not loud celebration
- Return after absence: "Welcome back" with no mention of time away

**4. Duolingo — First Success Capture in Under 2 Minutes**

Duolingo is the master of "immediate first success." The user completes a lesson before even creating an account. The emotion of nascent competence is established before any registration friction.

For nutri-lens: the ideal sequence would be the user capturing their first product BEFORE completing goal configuration. The library starts growing immediately — the product's promise is fulfilled before onboarding finishes.

What Duolingo does well:

- Product before registration
- First success in <90 seconds
- Immediate visual progress (XP bar) showing the user "did something"

**5. Notion — Blank Canvas with Templates as Entry Ramp**

Notion has a "blank canvas" problem — product too powerful for beginners without an entry point. The solution: templates that deliver immediate value while teaching the product through use.

For nutri-lens and the library cold start: templates are analogous to the OpenFoodFacts seed. A user who opens the app and already finds the 200 most consumed products in Brazil has a completely different experience from one who finds an empty library.

What Notion does well:

- Pre-populated templates as first state, not empty
- Each template is a functional demonstration of the product
- The user "uses" before "learning"

**6. Strava — Collective Contribution as Identity, not Functionality**

Strava transformed "recording runs" into "being part of the athlete community." The mechanism: each activity contributes to the global route map (which other athletes use), and the user sees this happening.

For nutri-lens: the collaborative library needs to be communicated as identity ("you are one of X building the largest Brazilian nutritional library"), not as functionality ("your data contributes to the public database"). The difference is the same one Strava makes between "you trained today" and "you conquered a segment."

What Strava does well:

- Individual activity always visible in the collective context
- Passive contribution (simply using the app) has visible collective impact
- Group identity ("Strava athletes") stronger than individual features

### Transferable UX Patterns

**Navigation Patterns:**

- **iFood Status Track → NFC-e Processing States**: process import status map using the same visual pattern Brazilians already know. Apply directly to the async processing flow.
- **Nubank Home = Current State + Next Action**: nutri-lens dashboard must follow this pattern. The first visible thing is "where you are" + "what you can do now" — not a navigation menu.
- **Headspace Session Complete → Quick Log Confirmed**: the post-log screen should have Headspace's calm, satisfied tone, not Duolingo's loud celebration.

**Interaction Patterns:**

- **Duolingo: Product Before Registration → NFC-e Before Goals**: allow the user to import their first receipt BEFORE configuring goals. The library starts growing; the promise is fulfilled; goal onboarding happens afterward, with real context.
- **Notion Templates → Seed by Regional Category**: pre-populate the library with regionally relevant products. The user from Florianópolis finds different products than the user from Recife on first access.
- **Strava Segments → Contribution Impact**: show contribution impact in the collective context in real time, not just in personal history.

**Visual Patterns:**

- **Nubank: First-Person Language**: all interface texts address the user directly. "You have 87g of protein left for the day" — not "Remaining protein: 87g."
- **Headspace: Calm Closing**: log confirmation without celebration animations. A soft checkmark and return to dashboard. Celebration is reserved for milestones (first import, first goal achieved).
- **iFood: State Transition Micro-animations**: each state change in NFC-e processing has a micro-animation that communicates progress without requiring active attention.

### Anti-Patterns to Avoid

**1. MyFitnessPal: Judgment Language in Alerts**
"You exceeded your calorie goal" is a verdict, not a partnership. Correlated with abandonment and anxious eating behavior. nutri-lens never uses exceedance language — always planning language for tomorrow.

**2. Duolingo (old version): Streak as Primary Retention Mechanic**
Streaks create severe loss aversion. A user who breaks a 30-day streak may abandon the app out of shame. Any mechanic that penalizes non-use is prohibited in nutri-lens.

**3. Generic Health Apps: Motivational Notification Without Context**
"You can still reach your goal today! 💪" is a message that completely ignores the user's context. If the user had a hard day, this message is irritating. If they're 50g from their goal, it's useless without specific information. Every nutri-lens notification must have real context.

**4. Traditional Banking Apps: Technical Jargon as Default**
"Daily intake: 142g CHO / 87g PTN" is incomprehensible to Maria. Any nutritional data in nutri-lens must have a human-language label before the technical value.

**5. Notion: Blank Canvas Without Entry Ramp**
An app that opens empty on first use creates "what do I do now?" anxiety. nutri-lens can never open with an empty library — regional seeding ensures the first state already has relevant products.

**6. Strava: Social Comparison as Default**
The "who ran the most this week" ranking creates pressure that doesn't serve nutri-lens. Social comparison in dietary data is especially problematic (eating disorders, judgment). Zero user-to-user comparison in nutri-lens.

### Design Inspiration Strategy

**Adopt directly:**

- iFood status track pattern for NFC-e processing — mental model already installed in the Brazilian user
- Nubank first-person language for all interface texts
- Headspace calm closing tone for log confirmation (no loud celebration)
- Nubank home screen = current state + next action for dashboard structure

**Adapt:**

- Duolingo "product before registration" → NFC-e import before goal configuration (adapt for nutrition context: import first, configure later)
- Notion templates → regional seed by Brazilian product categories (adapt: templates are pre-loaded products, not page structures)
- Strava contribution impact → contribution impact with activation threshold (adapt: no user-to-user comparison, only anonymous collective impact)

**Actively avoid:**

- MyFitnessPal judgment language — no alert text uses exceedance or failure
- Duolingo streaks — no mechanic that penalizes non-use
- Generic notifications without context — every push notification references the user's specific state
- Social comparison in any dimension — dietary data is intimate

## Design System Foundation

### Design System Choice

**Foundation System:** Material Design 3 (MD3)
**Visual Language:** Proprietary Dark Glassmorphism
**Implementation:** NativeWind (Tailwind CSS for React Native) + BlurView (Expo) + adapted MD3 tokens
**Paradigm:** Mobile-first, touch-only, Dark theme as absolute default

**The fundamental distinction:**

- MD3 defines **how** the system behaves: spacing, typography, density, elevation, accessibility, interaction states
- Dark Glassmorphism defines **how** the system looks: translucent surfaces, depth, dark palette, subtle borders

This separation is intentional. MD3 resolves all the accessibility and consistency problems that pure glassmorphism has (contrast, legibility, data density) — glassmorphism delivers the visual differentiation without compromising the foundation.

### Rationale for Selection

**Why MD3 as foundation:**

1. **Validated spacing and typography**: MD3 defines a typographic scale (Display, Headline, Title, Body, Label) and a spacing grid (4dp base, multiples of 4) extensively tested on mobile. No need to reinvent what already works.

2. **Accessibility built-in**: MD3 guarantees minimum contrast ratios, touch targets (48dp minimum), and focus states — resolves glassmorphism's accessibility risk for Maria without manual fixes.

3. **Consistent interaction states**: pressed, focused, hovered, disabled — MD3 defines state overlays as opacity percentages that work over any surface, including translucent ones.

4. **Elevation as depth system**: MD3 uses elevation (0dp → 5dp) for visual hierarchy. In glassmorphism, elevation is expressed as blur intensity and opacity — the semantics are compatible, only the visual expression changes.

**Why Dark Glassmorphism as visual language:**

1. **Product differentiation**: no Brazilian nutrition app uses glassmorphism. Signals a premium app — aligned with product positioning.

2. **Support for fluidity emotion**: translucency and visual depth create continuity between content and interface — the app "disappears" in advanced use (week 12+, comfortably invisible).

3. **Compatibility with MD3**: MD3 surfaces are abstract by design — they can be solid, translucent, or blur. The MD3 token system (`surface`, `surfaceVariant`, `surfaceTint`) is replaced by glassmorphism equivalents without breaking the elevation model.

### Implementation Approach

**Layer 1 — MD3 Typography (adopt without modification)**

| MD3 Role         | nutri-lens Usage                 | Size / Weight  |
| ---------------- | -------------------------------- | -------------- |
| `displayLarge`   | Primary macro value on dashboard | 57sp / Regular |
| `displayMedium`  | Value in progress bar            | 45sp / Regular |
| `headlineLarge`  | Main section title               | 32sp / Regular |
| `headlineMedium` | Product name in log              | 28sp / Regular |
| `titleLarge`     | Card header                      | 22sp / Regular |
| `titleMedium`    | Secondary macro label            | 16sp / Medium  |
| `bodyLarge`      | Alert and insight text           | 16sp / Regular |
| `bodyMedium`     | Product description              | 14sp / Regular |
| `labelLarge`     | Button text                      | 14sp / Medium  |
| `labelSmall`     | Data source badge                | 11sp / Medium  |

**Layer 2 — MD3 Spacing (adopt without modification)**

```
Base unit: 4dp
Component internals: 8dp, 12dp, 16dp
Between components: 16dp, 24dp
Screen margins: 16dp (compact) / 24dp (medium)
Minimum touch target: 48dp × 48dp
```

**Layer 3 — MD3 Elevation → Glassmorphism Expression**

| MD3 Level      | Solid MD3 Surface    | Glassmorphism Equivalent   |
| -------------- | -------------------- | -------------------------- |
| Level 0 (0dp)  | `surface`            | `bg-transparent` — no blur |
| Level 1 (1dp)  | `surface + 5% tint`  | `bg-white/5 + blur(4px)`   |
| Level 2 (3dp)  | `surface + 8% tint`  | `bg-white/10 + blur(8px)`  |
| Level 3 (6dp)  | `surface + 11% tint` | `bg-white/15 + blur(16px)` |
| Level 4 (8dp)  | `surface + 12% tint` | `bg-white/20 + blur(24px)` |
| Level 5 (12dp) | `surface + 14% tint` | `bg-white/25 + blur(32px)` |

**Layer 4 — Accessibility Tokens (MD3 extension)**

MD3 guarantees minimum 4.5:1 contrast ratio (WCAG AA). In bright environments with glassmorphism surfaces, apply:

```
--glass-standard:    bg-white/10 + blur(8px)   → general use
--glass-important:   bg-white/25 + blur(16px)  → critical data, alerts
--glass-accessible:  bg-white/40 + blur(24px)  → bright environment detection
--glass-maximum:     bg-white/60 + blur(32px)  → maximum contrast fallback
```

**Layer 5 — Semantic Color States (within MD3 palette)**

```
success:  #22C55E  → bar ≤70% of limit   (green/500)
warning:  #EAB308  → bar 70–90%          (yellow/500)
error:    #EF4444  → bar >90%            (red/500)
```

_Note: semantic colors must pass MD3 contrast ratio over glassmorphism surfaces at each elevation level._

**Layer 6 — Optimistic UI**

```
Log interactions: instant local update → later sync
Portion slider/dial: response <16ms (60fps mandatory)
Transition animations: 200–300ms ease-out (MD3 Motion: Emphasized)
```

### Customization Strategy

**Mandatory proprietary components:**

| Component                   | MD3 Base                       | Glassmorphism Customization                       | Priority |
| --------------------------- | ------------------------------ | ------------------------------------------------- | -------- |
| `MacroProgressBar`          | `LinearProgressIndicator`      | Glass Level 2 surface + semantic colors           | P0       |
| `GlassCard`                 | `Card` (Level 2)               | `bg-white/10 + blur(8px) + border-white/20`       | P0       |
| `QuickLogFAB`               | `FloatingActionButton` (Large) | Glass Level 4 + compound tap/long-press gesture   | P0       |
| `SourceBadge`               | `Chip` (Assist)                | Glass Level 1 + `labelSmall`                      | P0       |
| `NfceStatusTrack`           | `Stepper` (custom)             | Glass Level 2 + state transition micro-animations | P1       |
| `PreConfirmPreview`         | `BottomSheet` (Modal)          | Glass Level 5 + semantic bar + suggestion         | P1       |
| `InsightCard`               | `Card` (Level 3)               | Glass Level 3 + `headlineMedium` typography       | P1       |
| `ContextualDashboardHeader` | `TopAppBar` (Large)            | Glass Level 1 + dynamic contextual phrase         | P1       |
| `DiscreteLogSheet`          | `BottomSheet` (Standard)       | Glass Level 3 + no haptics + no animations        | P2       |
| `ContributionCounter`       | `Badge` + `bodyMedium`         | Glass Level 2 + activation threshold              | P2       |

**Simple mode vs Precision mode — implementation:**

Simple mode is a set of MD3 overrides applied globally:

```
[data-mode="simple"] .macro-value     → displayLarge (maximum size)
[data-mode="simple"] .source-badge    → opacity: 0 (reduce noise)
[data-mode="simple"] .secondary-macro → opacity: 0 (single macro focus)
[data-mode="precision"]               → MD3 default state, all elements visible
```

## Core User Experience (Defining Interaction)

### Defining Experience

**"Point at your receipt and never search for that product again."**

The defining experience of nutri-lens is the **NFC-e import + first quick log**:

1. User shares the receipt URL → app processes in background
2. Products from the purchase appear in the personal library, one by one, with animation
3. At the first meal, user searches "chicken" → the brand they bought is already there
4. Logs in 8 seconds

This is the moment the user describes to a friend: _"man, I pointed at the QR code on my supermarket receipt and the app already knew everything I bought."_ No Brazilian app does this. It's a differentiator that needs no explanation — it demonstrates itself.

Hierarchy of defining experiences:

| #   | Experience                               | When        | Why it defines                                             |
| --- | ---------------------------------------- | ----------- | ---------------------------------------------------------- |
| 1   | **NFC-e import → wow moment**            | Session 1   | Proves the "Capture Once, Use Forever" promise in minutes  |
| 2   | **First quick log with library product** | Session 1–2 | Proves daily value — the library works for the user        |
| 3   | **Weekly pattern insight**               | Week 2–3    | Proves the app learns — "I learned something about myself" |

### User Mental Model

**How users solve this today:**

Lucas uses MyFitnessPal or Cronômetro. The current flow: opens app → searches "grilled chicken" → gets a list with 47 variations without brand or reliable portion → picks any one → distrusts the data → loses motivation after 2–3 weeks of inaccurate entries.

The mental model he brings: _"I know what I ate, but I don't trust what the app tells me about it."_

Maria doesn't use any nutrition app regularly. She writes on paper or in her phone's notes app. Her mental model: _"this kind of app is for athletes, not for me."_ Any interface with more than 3 visible elements confirms this belief.

**What they expect:**

- Lucas expects fast search + accurate data + no portion friction
- Maria expects one visible thing, in language she understands, that tells her if she's okay or not
- Both expect the app to do the heavy lifting, not them

**Where they get confused or frustrated today:**

- "Grilled chicken 100g" returns 47 results with no quality differentiation
- Portion in grams requires the user to know the weight — most don't weigh food
- Brazilian product data absent or with English names
- Goal configuration requires nutritional knowledge most people don't have

### Success Criteria

**What makes users say "this just works":**

| Criterion                                 | Metric                                                | Phase      |
| ----------------------------------------- | ----------------------------------------------------- | ---------- |
| NFC-e import completed without abandoning | ≥80% of users who start, complete                     | Week 1     |
| Product found on first search             | ≥70% of searches return relevant result at position 1 | Week 1     |
| Quick log under 20s                       | p75 log time ≤20s                                     | Week 1–2   |
| Quick log under 10s                       | p75 log time ≤10s                                     | Week 3+    |
| User returns next day                     | D1 retention ≥60%                                     | Week 1     |
| User returns next week                    | D7 retention ≥35%                                     | Week 1–2   |
| Maria understands bar without explanation | 100% in usability test                                | Pre-launch |

**Feedback that tells users it's working:**

- During NFC-e import: product list appearing one by one with name and photo
- During quick log: search auto-focuses, personal history appears immediately
- After log selection: pre-confirmation preview shows impact before confirming — user sees outcome before committing
- After confirming: dashboard updates instantly (optimistic UI) — zero perceived latency

**What must happen automatically (no user decision):**

- Simple mode inferred from first configured goal
- Search ranking: personal history first, library by confidence second
- Pre-confirmation preview appears after quantity entered — no extra tap
- 80% alert with concrete suggestion — no manual alert configuration
- Widget syncs after each log — no manual action

### Novel UX Patterns

**Established patterns adopted directly:**

- **Pull-to-refresh / infinite scroll** for product list — universal pattern, zero education needed
- **Bottom sheet for log** — familiar pattern in Brazilian apps (iFood, Rappi)
- **FAB for primary action** — established MD3 standard
- **Swipe to delete log** — universal pattern in lists

**Innovative patterns requiring minimal education:**

| Pattern                               | Innovation                                   | Education Strategy                                                     |
| ------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------- |
| **Long-press on FAB → direct camera** | Compound gesture not universal               | Single tooltip on first session: "Hold to open camera"                 |
| **NFC-e URL via Share Extension**     | New flow for most users                      | Inline tutorial with screenshot of specific email app (Gmail, Outlook) |
| **Pre-confirmation impact preview**   | Doesn't exist in any Brazilian nutrition app | Zero education needed — appears contextually, self-explanatory         |
| **iFood-style NFC-e status track**    | Adaptation of known pattern to new context   | Zero education needed — mental model already installed                 |

**Familiar metaphors used:**

- **Receipt → pre-populated shopping cart**: user understands the receipt represents what they bought; the library is where products "get stored"
- **Progress bar → traffic light**: green/yellow/red is a universal language requiring no legend
- **Quick log → calculator**: fast tap, immediate result, no unnecessary context

### Experience Mechanics

**Defining Experience #1 — NFC-e Import**

**1. Initiation:**

- Via Share Extension (iOS/Android): user receives email with receipt → taps "Share" → selects nutri-lens → import begins automatically
- Via manual input: user opens app → taps "Import receipt" on dashboard → pastes or types the URL
- Via onboarding: in first session, inline tutorial guides user to find the URL in the retailer's app

**2. Interaction:**

- App displays iFood-style status screen immediately: "We received your receipt"
- Processing happens in background (BullMQ) — user can close the app
- Push notification when complete: "Your [Supermarket] shopping is ready — 23 products captured"
- On open: sequential animation of each product "landing" in the library with name + brand

**3. Feedback:**

- Partial state: "15 products ready · 8 need a photo" → "Complete now" or "Later" button
- Each landing product has individual micro-animation (200ms) + discrete sound (disableable)
- Final count: "23 products from your [Supermarket] shopping are now in your library"
- For Contributor: "Your 23 products also help other users find them"

**4. Completion:**

- Natural CTA: "Want to log what you ate today?" — direct transition to quick log with newly captured products highlighted in search
- Top 3 most likely products to be consumed already appear as suggestions

---

**Defining Experience #2 — Quick Log**

**1. Initiation:**

- Tap on FAB (always visible on dashboard) → bottom sheet with auto-focused search
- Long-press on FAB → camera opens directly for OCR
- Personal history appears immediately before any typing

**2. Interaction:**

- Search with ranking: user history first → library by confidence
- Product selection → portion screen with slider + numeric input
- Slider moves in smart increments (25g, 50g, 100g, 150g, 200g for solids; 100ml, 150ml, 200ml, 250ml, 300ml for liquids)
- Pre-confirmation preview appears automatically after quantity defined: visual bar + "After this meal: X remaining of Y"

**3. Feedback:**

- Preview updates in real time as slider moves (optimistic, <16ms)
- Bar color changes with impact: green → yellow → red
- Contextual suggestion if yellow/red: "Want half the portion? Or swap for [alternative product]?"
- For Maria: automatic supportive language if bar reaches yellow

**4. Completion:**

- "Confirm" button → dashboard updates instantly (optimistic UI)
- Calm confirmation screen (Headspace-style): soft checkmark + "Meal logged" + return to dashboard
- Zero loud celebration — except at milestones (first log, first goal achieved)

## Visual Design Foundation

### Color System

**Base Palette — Deep Dark**

```
Background:     #0A0A0F  (near-black, slight blue tone — depth)
Background Alt: #0F0F1A  (variation for subtle section separation)
```

**Brand Palette — Green as Anchor**

```
Primary:        #16A34A  (green-600 — primary actions, buttons, links)
Primary Light:  #22C55E  (green-500 — hover states, success)
Primary Dark:   #15803D  (green-700 — pressed states)
```

**Semantic Palette (MD3 scale)**

```
Success:        #22C55E  (green-500)   → bar ≤70% | confirmations
Warning:        #EAB308  (yellow-500)  → bar 70–90% | attention
Error:          #EF4444  (red-500)     → bar >90% | limit
Info:           #3B82F6  (blue-500)    → source badges, neutral information
```

**Text Palette (over glassmorphism surfaces)**

```
text-primary:   rgba(255,255,255,0.95)  → critical values, titles
text-secondary: rgba(255,255,255,0.70)  → labels, descriptions
text-tertiary:  rgba(255,255,255,0.45)  → metadata, source badges
text-disabled:  rgba(255,255,255,0.25)  → disabled states
```

**Glassmorphism Surfaces (mapped to MD3 levels)**

```
surface-0:  transparent                           → Level 0 — pure background
surface-1:  rgba(255,255,255,0.05) + blur(4px)   → Level 1 — subtle separators
surface-2:  rgba(255,255,255,0.10) + blur(8px)   → Level 2 — default cards
surface-3:  rgba(255,255,255,0.15) + blur(16px)  → Level 3 — featured cards
surface-4:  rgba(255,255,255,0.20) + blur(24px)  → Level 4 — FAB, floating elements
surface-5:  rgba(255,255,255,0.25) + blur(32px)  → Level 5 — modals, bottom sheets
```

**Surface Borders**

```
border-subtle:  rgba(255,255,255,0.08)   → separation between cards
border-default: rgba(255,255,255,0.15)   → default card border
border-strong:  rgba(255,255,255,0.25)   → focused element border
border-accent:  rgba(22,163,74,0.40)     → action element border (primary)
```

**Accessibility Tokens (bright environment)**

```
surface-accessible:  rgba(255,255,255,0.40) + blur(24px)  → Maria / bright environment
surface-maximum:     rgba(255,255,255,0.60) + blur(32px)  → maximum contrast fallback
```

### Typography System

**Primary Font: Inter**

Inter was designed specifically for digital screen legibility — especially at small and medium sizes. Widely used in fintech and healthtech (Nubank, Linear, Vercel). OFL license — free, natively supported in Expo via `@expo-google-fonts/inter`.

Relevant characteristics for nutri-lens:

- Excellent legibility for numerical data (tabular figures available)
- Works well over translucent surfaces with text-shadow
- Familiar to Brazilian users of premium apps

**Typographic Scale — MD3 mapped to Inter**

| MD3 Role         | Inter Weight   | Size | Line Height | Usage                                    |
| ---------------- | -------------- | ---- | ----------- | ---------------------------------------- |
| `displayLarge`   | Regular (400)  | 57sp | 64sp        | Primary macro value on dashboard (Lucas) |
| `displayMedium`  | Regular (400)  | 45sp | 52sp        | Macro value in Simple Mode (Maria)       |
| `displaySmall`   | Regular (400)  | 36sp | 44sp        | Secondary values in highlight            |
| `headlineLarge`  | SemiBold (600) | 32sp | 40sp        | Section title, featured product name     |
| `headlineMedium` | SemiBold (600) | 28sp | 36sp        | Screen header, product name in log       |
| `headlineSmall`  | SemiBold (600) | 24sp | 32sp        | Section subtitles                        |
| `titleLarge`     | Medium (500)   | 22sp | 28sp        | Card header                              |
| `titleMedium`    | Medium (500)   | 16sp | 24sp        | Secondary macro label, list title        |
| `titleSmall`     | Medium (500)   | 14sp | 20sp        | Field label, card subtitle               |
| `bodyLarge`      | Regular (400)  | 16sp | 24sp        | Alert text, insight, main description    |
| `bodyMedium`     | Regular (400)  | 14sp | 20sp        | Product description, support text        |
| `bodySmall`      | Regular (400)  | 12sp | 16sp        | Footer text, tertiary information        |
| `labelLarge`     | Medium (500)   | 14sp | 20sp        | Button text, tab label                   |
| `labelMedium`    | Medium (500)   | 12sp | 16sp        | Chip, secondary badge                    |
| `labelSmall`     | Medium (500)   | 11sp | 16sp        | Data source badge, metadata              |

**Tabular Numbers for Nutritional Data**

For macro numerical values (which change frequently and need stable visual alignment):

```
font-variant-numeric: tabular-nums
font-feature-settings: "tnum"
```

Apply to: `MacroProgressBar`, `PreConfirmPreview`, `ContextualDashboardHeader`.

**Text Shadow for Glassmorphism Legibility**

On critical data elements over glassmorphism surfaces:

```
text-shadow: 0px 1px 3px rgba(0,0,0,0.60)
```

Apply to: macro values, alerts, pre-confirmation preview.

### Spacing & Layout Foundation

**Base Grid: 4dp (MD3 standard)**

```
4dp  → micro-spacing (icon + label, badge internals)
8dp  → compact component internal spacing
12dp → standard component internal spacing
16dp → card internal spacing, screen margin (compact)
20dp → between cards
24dp → screen margin (medium), between sections
32dp → major section separation
48dp → minimum touch target (MD3 mandatory)
56dp → FAB height (MD3 Large FAB)
```

**Dashboard Layout (main screen)**

```
StatusBar: 0dp (content starts behind status bar — glassmorphism)
SafeArea top: 44dp (iOS) / 24dp (Android)
Header (ContextualDashboardHeader): 72dp
MacroProgressBar section: 160dp (Simple Mode) / 220dp (Precision Mode)
Quick log section: 80dp
Daily log feed: flex (remaining screen)
FAB: absolute position, bottom: 24dp, right: 16dp
```

**Adaptive Density by Mode**

```
Simple Mode (Maria):
  - Primary macro: displayMedium, bar 12dp height
  - Secondary macros: hidden
  - Log cards: height 72dp, bodyLarge

Precision Mode (Lucas):
  - Primary macro: displayLarge
  - Secondary macros: titleMedium, visible
  - Log cards: height 56dp, bodyMedium (denser)
```

**Bottom Sheet Heights (Quick Log)**

```
Peek:  120dp (shows search field)
Half:  50% of screen (shows search results)
Full:  90% of screen (shows portion screen + preview)
```

### Accessibility Considerations

**WCAG AA Contrast — layer verification**

| Element                 | Surface                 | Text Color                | Estimated Ratio | Status           |
| ----------------------- | ----------------------- | ------------------------- | --------------- | ---------------- |
| Macro value (dashboard) | surface-2 (bg-white/10) | text-primary (white/95)   | ~8.5:1          | ✅ AAA           |
| Macro label             | surface-2               | text-secondary (white/70) | ~5.2:1          | ✅ AA            |
| Source badge            | surface-1 (bg-white/5)  | text-tertiary (white/45)  | ~3.1:1          | ⚠️ AA Large only |
| Alert text              | surface-5 (bg-white/25) | text-primary (white/95)   | ~6.8:1          | ✅ AA            |
| Primary button          | Primary (#16A34A)       | white                     | ~4.6:1          | ✅ AA            |

_Source badge (labelSmall, 11sp) is AA Large only — acceptable for non-critical metadata text. If Maria usability testing indicates a problem, elevate to text-secondary._

**Touch Targets — MD3 compliance**

```
FAB: 56dp × 56dp ✅ (>48dp)
Primary buttons: 40dp height min + 48dp touch target ✅
List items: 56dp height ✅
Chips / badges: 32dp height + 48dp touch target area ✅
Portion slider: 40dp thumb + 48dp track area ✅
```

**Bright Environment Detection**

When high luminosity detected (Android sensor / iOS):

```
surface-2 → surface-accessible (bg-white/40)
text-secondary → text-primary
border-default → border-strong
```

Apply automatically to: `MacroProgressBar`, `ContextualDashboardHeader`, critical data.

**Reduced Motion**

For users with `prefers-reduced-motion` or active accessibility setting:

```
Product landing animations in library: replace with simple fade (200ms)
NFC-e state transition micro-animations: replace with instant change
Portion slider: remove spring animation, use linear
```

## Design Direction Decision

### Design Directions Explored

8 visual directions were explored and documented in `ux-design-directions.html`:

| Direction          | Focus                                  | Target                      |
| ------------------ | -------------------------------------- | --------------------------- |
| A — Dashboard Hero | Dominant macro value + log list        | Lucas / Precision Mode      |
| B — Glass Cards    | Stacked cards + conversational header  | Lucas / Premium feel        |
| C — Simple Mode    | Single large number + prominent bar    | Maria / Medical restriction |
| D — Rings + Nav    | Circular rings + bottom navigation     | Lucas / Visual-first        |
| E — Insight First  | Pattern card on top + horizontal bars  | Week 3+ / Discovery         |
| F — NFC-e Status   | iFood-style import + product preview   | Onboarding / Wow moment     |
| G — Quick Log      | Ranked search + pre-confirmation sheet | Core daily interaction      |
| H — Alert Partner  | Empathetic alert + concrete suggestion | 80% macro / Maria           |

### Chosen Direction

**Primary: Direction A — Dashboard Hero**

The dashboard layout follows Direction A as its structural foundation: a dominant primary macro value at the top (displayLarge, 57sp), a linear progress bar, secondary macros in a compact horizontal row, and a scrollable log list below. FAB always visible at bottom-right.

**Complementary elements from other directions:**

| Element                       | Source      | Applied to                                                            |
| ----------------------------- | ----------- | --------------------------------------------------------------------- |
| Conversational header phrase  | Direction B | Dashboard top — "Bom dia, Lucas. Você tem 87g de proteína."           |
| Simple Mode variant           | Direction C | Same A layout, single macro in displayMedium, secondary macros hidden |
| NFC-e status track            | Direction F | Dedicated import flow screen (not dashboard)                          |
| Quick log + pre-confirm sheet | Direction G | Quick log bottom sheet flow (not dashboard)                           |
| Partnership alert             | Direction H | 80% macro alert state overlaid on dashboard                           |

**Directions not adopted:**

- D (Rings) — circular rings add visual complexity without data clarity benefit; barras lineares communicate progress more directly for Lucas and Maria
- E (Insight First) — insight card as primary dashboard element is appropriate for week 3+, not week 1; insight appears as secondary card below main macro section

### Design Rationale

**Why Dashboard Hero (A) as base:**

1. **Data confidence as primary value**: the dominant numeric value (calorias / macro principal) is the single most important piece of information for both Lucas and Maria. Making it visually dominant reinforces the product's core promise — you always know where you stand.

2. **Information hierarchy matches mental model**: users open the app with one question: "am I on track?" The hero value answers it immediately, without scanning. Secondary macros are available for Lucas without dominating Maria's view.

3. **FAB always visible**: the most frequent action (quick log) is always one tap away from the primary state. No navigation required.

4. **Adaptable to Simple Mode**: the A layout scales gracefully to Simple Mode — hide secondary macros, increase font size of primary macro, add supportive language. Same structure, different density.

5. **Compatible with all complementary states**: alert (H), NFC-e (F), and quick log (G) are flows that overlay or replace the A dashboard temporarily — they don't require structural changes.

### Implementation Approach

**Dashboard screen structure (top to bottom):**

```
StatusBar (transparent, content behind)
SafeArea top: 44dp iOS / 24dp Android
ContextualDashboardHeader: 72dp
  └─ Greeting phrase (bodyLarge, text-secondary)
  └─ Contextual sentence (titleMedium, text-primary)
MacroHeroSection: 160dp (Simple) / 220dp (Precision)
  └─ Primary macro label (labelSmall, text-tertiary)
  └─ Hero value (displayLarge / displayMedium in Simple)
  └─ Remaining context (bodyMedium, text-secondary)
  └─ LinearProgressBar (8dp height, semantic colors)
  └─ Secondary macros row (titleMedium, 3 items) — hidden in Simple
QuickAccessRow: 80dp
  └─ Recent products as chips (optional, week 2+)
LogFeed: flex remaining
  └─ Log items (56dp each in Precision / 72dp in Simple)
FAB: absolute, bottom 24dp, right 16dp (56dp × 56dp, Level 4 glass)
```

**State variants of the dashboard:**

| State                | Trigger                                | Visual Change                                                 |
| -------------------- | -------------------------------------- | ------------------------------------------------------------- |
| Default (Precision)  | Lucas profile                          | Full layout as above                                          |
| Simple Mode          | Single goal configured / Maria profile | Larger hero, no secondary macros, supportive text             |
| Alert 80%            | Any macro ≥80%                         | Alert card appears above LogFeed, warning color on bar        |
| Return after 3+ days | Absence detected                       | Header replaced with contextual welcome message               |
| Goal achieved        | Goal threshold reached                 | Hero value with "portal" card below suggesting next dimension |

## User Journey Flows

### Journey 1 — Onboarding & First NFC-e Import

The user opens the app for the first time. Goal: reach the wow moment (products in library) before the end of the first session.

```mermaid
flowchart TD
    A([App installed — First open]) --> B[Splash + logo animation]
    B --> C{Has account?}
    C -->|No| D[Welcome screen\nCTA: Create account / Sign in with Google]
    C -->|Yes| Z([Dashboard])

    D --> E[Auth: email + password\nor OAuth Google/Apple]
    E --> F{Success?}
    F -->|No| E
    F -->|Yes| G

    G[Onboarding Step 1\n'What brought you here?'\nIdentity, not goal] --> H

    H{Profile choice} -->|Track macros| I[Goal setup\nProtein / Carbs / Calories\nUnit: g or % per macro]
    H -->|Medical restriction| J[Simple Mode setup\n'Which nutrient did your doctor\nask you to watch?'\nPlain language selection]
    H -->|Just explore| K[Contributor path\nNo goal setup\nDirect to capture]

    I --> L[Dashboard preview\nin Precision mode]
    J --> M[Dashboard preview\nin Simple mode]
    K --> N

    L --> N[CTA: Import your first\nreceipt now?]
    M --> N

    N --> O{Has receipt URL?}
    O -->|Yes| P[URL input\nor Share Extension]
    O -->|No| Q[Inline tutorial\n'Where to find your receipt'\nwith retailer examples]
    Q --> P

    P --> R[Import started — status screen\n'We received your receipt']
    R --> S[Background processing\nBullMQ + SEFAZ]
    S --> T{Result}

    T -->|Full success| U[Sequential animation\nproducts landing in library\nCounter: '23 products captured']
    T -->|Partial success| V[Partial state\n'15 ready · 8 need a photo'\nCTA: Complete now / Later]
    T -->|Failure| W[Recovery state\n'Could not process\nTry OCR or EAN']

    V --> X[OCR flow for\npending products]
    X --> U
    W --> Y[Alternative capture\nOCR / EAN / Manual]
    Y --> U

    U --> Z([Dashboard with library\nproducts available])
```

### Journey 2 — Quick Log (Core Daily Flow)

Fluent user logging a meal. Goal: ≤10s for known product, ≤20s for new product.

```mermaid
flowchart TD
    A([Dashboard — FAB visible]) --> B{FAB gesture}
    B -->|Tap| C[Bottom sheet opens\nSearch auto-focused\nPersonal history visible]
    B -->|Long-press| D[Camera opens directly\nfor OCR]

    C --> E{User types?}
    E -->|Not yet| F[Shows recent history\nand frequent products]
    E -->|Typed| G[Search with ranking:\n1. Personal history\n2. Library by confidence\n3. OpenFoodFacts]

    F --> H[User selects product]
    G --> H

    H --> I[Portion screen\nSlider + numeric input\nSmart increments]
    D --> J[OCR captures label\nExtracts nutritional table]
    J --> K{OCR confidence}
    K -->|High| L[Data pre-filled\nUser confirms portion]
    K -->|Low| M[Partial data\nUser completes manually]
    M --> I
    L --> I

    I --> N[Pre-confirmation preview\nappears automatically\nVisual bar + impact]

    N --> O{Bar zone?}
    O -->|Green ≤70%| P[Neutral preview\n'After meal: Xg remaining']
    O -->|Yellow 70–90%| Q[Preview with suggestion\n'Want half the portion?\nOr swap for...']
    O -->|Red >90%| R[Attention preview\n'You will exceed X —\ntomorrow aim for...']

    P --> S[Confirm button]
    Q --> S
    R --> S

    S --> T[Dashboard updates instantly\nOptimistic UI]
    T --> U[Calm confirmation screen\nSoft checkmark + return]
    U --> V([Updated dashboard])

    V --> W{Is milestone?}
    W -->|First log| X[Discrete celebration\n'First meal logged!']
    W -->|Goal achieved| Y[Arrival as portal\nCTA for next dimension]
    W -->|Routine| V
```

### Journey 3 — OCR New Product Capture

Product not found in library. User captures via camera to enrich the library.

```mermaid
flowchart TD
    A([Search with no result]) --> B[Empty state:\n'Product not found'\nCTA: Capture now]

    B --> C{Capture method}
    C -->|OCR — Label photo| D[Camera opens\nFraming guide visible]
    C -->|EAN — Barcode| E[Barcode scanner\nor manual number entry]
    C -->|Manual| F[Product form\nname + macros + portion]

    D --> G{Image quality}
    G -->|Good| H[LLM processing\nNutritional table extraction]
    G -->|Poor / shaky| I[Visual feedback:\n'Try holding steadier'\nor 'Try better lighting']
    I --> D

    H --> J{OCR confidence}
    J -->|High ≥85%| K[Data auto-filled\nUser reviews and confirms]
    J -->|Low <85%| L[Partial data highlighted\nUncertain fields marked\nUser completes]

    E --> M[EAN lookup in OpenFoodFacts\n+ collaborative library]
    M --> N{EAN found?}
    N -->|Yes| K
    N -->|No| L

    L --> K
    F --> K

    K --> O[Product preview\nwith nutritional data\nSource badge: OCR / manual]
    O --> P{User approves?}
    P -->|Yes| Q[Product saved to personal library\n+ collective contribution]
    P -->|Corrects| R[Inline field editing\nfor incorrect fields]
    R --> Q

    Q --> S[Contribution feedback:\n'Product added to library'\nFor Contributors: collective impact]
    S --> T[Continue to log\ncurrent portion]
    T --> U([Pre-confirmation preview\nNormal log flow])
```

### Journey 4 — Return After 3+ Days Absence

Lapsed user reopens the app. Goal: welcome + frictionless first action in ≤30s.

```mermaid
flowchart TD
    A([App opened after 3+ days]) --> B{User phase}

    B -->|Early — no rich history| C[Welcome header:\n'Where we left off: you can still\ncomplete your last shopping import']
    B -->|Fluency — with history| D{User's last state}

    D -->|Was close to goal| E[Contextual header:\n'You were 12g of protein\naway from your weekly record']
    D -->|Last search failed| F[Contextual header:\n'We found what you\nwere looking for']
    D -->|No specific context| G[Neutral return header:\n'Welcome back —\nhere is where you were']

    C --> H[Dashboard in current state\nProminent CTA: most likely action]
    E --> H
    F --> H
    G --> H

    H --> I{User interacts?}
    I -->|Logs a meal| J([Normal quick log flow])
    I -->|Completes pending import| K([NFC-e status + OCR flow])
    I -->|Browses without logging| L[Dashboard available\nno pressure]
    I -->|Closes app| M[Contextual push notification\nin 24h]

    M --> N{Notification sent}
    N -->|Close to goal| O['You were 12g away —\nwant to finish the week strong?']
    N -->|Last search failed| P['We found Sadia chicken\nin the library now']
    N -->|Generic| Q[Do not send —\navoid contextless message]
```

### Journey 5 — 80% Macro Alert & Co-planning

User reaches 80% of any tracked macro. Goal: transform alert into co-planning, not policing.

```mermaid
flowchart TD
    A([Log confirmed]) --> B{Any macro ≥80%?}
    B -->|No| C([Normal dashboard])
    B -->|Yes| D{User profile}

    D -->|Precision — Lucas| E[Direct alert:\n'Protein: 85%'\nNo emotional language]
    D -->|Simple / Restriction — Maria| F[Partnership alert:\n'You are getting close\nto your carb limit']

    E --> G[Bar changes to yellow/red\nAlert card appears above log feed]
    F --> G

    G --> H[Concrete next meal suggestion\n'Swapping rice for salad saves 38g']

    H --> I{User interacts with alert?}
    I -->|Ignores| J[Alert persists discreetly\nDoes not block usage]
    I -->|Taps suggestion| K[Opens search with\nsuggested product pre-selected]
    I -->|Taps 'See options'| L[List of alternative meals\nfor rest of day]

    K --> M([Quick log with suggested product])
    L --> M

    J --> N{User logs something\nthat exceeds limit?}
    N -->|Yes| O[Pre-confirmation preview\nmarks exceedance clearly\nDoes not block — user decides]
    N -->|No| P([Normal dashboard])

    O --> Q{User confirms anyway?}
    Q -->|Yes| R[Log confirmed\nDashboard shows exceedance\nno punitive message]
    Q -->|No| S[Returns to search\nfor alternative]

    R --> T[Tomorrow message:\n'Tomorrow, aim for 120g carbs.\nSwapping rice for salad helps.']
    T --> P
```

### Journey Patterns

Reusable patterns identified across the 5 flows:

**Navigation Patterns:**

- **Progressive bottom sheet**: peek (search) → half (results) → full (detail + confirm) — used in Quick Log and OCR
- **Contextual header**: first visible element is a phrase referencing the user's specific state — used in Return and Dashboard
- **FAB always present**: primary action always accessible regardless of screen state

**Decision Patterns:**

- **Profile inferred, not asked**: alert tone, dashboard mode, and suggestions are inferred from onboarding profile — never ask user to choose in the moment
- **Alternative always visible**: at every failure or blocker, there is exactly one clear alternative (not multiple)
- **Confirm without blocking**: the system never prevents the user from proceeding — shows consequences, lets them decide

**Feedback Patterns:**

- **Contextual feedback before confirming**: pre-confirmation preview appears automatically — impact visible before committing
- **Partial state as momentum**: any incomplete result is framed as "continue" not "failed"
- **Proportional celebration**: milestones get discrete celebration; daily routine gets calm confirmation without sound

### Flow Optimization Principles

1. **Maximum 3 taps to value** — from FAB to confirmed nutritional data: tap FAB → select from history → confirm. For new product: +2 taps (portion + preview).

2. **Zero extra taps for contextual information** — pre-confirmation preview, history-ranked search, and inferred simple mode happen without user action.

3. **Failure always has one clear exit** — no dead ends. Product not found → capture. OCR failed → EAN or manual. NFC-e partial → complete later.

4. **Emotion before data** — onboarding starts with identity, alerts start with context, return starts with welcome. Data comes after.

5. **Universal optimistic UI on log** — no log interaction waits for the server. Dashboard updates instantly; sync happens in background.

## Component Strategy

### Design System Components (MD3 — Available as Foundation)

| MD3 Component                  | Used for                       | Customization                                      |
| ------------------------------ | ------------------------------ | -------------------------------------------------- |
| `FloatingActionButton` (Large) | Quick log FAB                  | Glass Level 4 + compound tap/long-press gesture    |
| `BottomSheet` (Standard)       | Quick log sheet                | Glass Level 5 + progressive heights peek/half/full |
| `BottomSheet` (Modal)          | Pre-confirmation preview       | Glass Level 5 + no outside-tap dismiss             |
| `LinearProgressIndicator`      | Macro bars                     | Semantic colors + custom height 8dp/12dp/16dp      |
| `SearchBar`                    | Product search                 | Glass Level 3 + auto-focus on sheet open           |
| `ListItem`                     | Search results, log feed       | Glass Level 2 + source badge slot                  |
| `Card` (filled)                | Dashboard cards                | Glass Level 2/3                                    |
| `TopAppBar` (Large)            | Dashboard header               | Glass Level 1 + dynamic content                    |
| `Chip` (Assist)                | Source badges, recent products | Glass Level 1 + labelSmall                         |
| `Slider`                       | Portion selection              | MD3 standard + smart increment snap                |
| `TextField` (outlined)         | Portion numeric input          | Glass Level 2 + unit suffix                        |
| `Snackbar`                     | Log confirmation, feedback     | Position customization + action                    |
| `Badge`                        | Contribution counter           | Activation by threshold                            |
| `NavigationBar`                | —                              | Not used (FAB replaces primary navigation)         |
| `Dialog`                       | Log deletion confirmation      | Glass Level 5                                      |
| `CircularProgressIndicator`    | OCR/NFC-e loading              | Primary green                                      |

### Custom Components

#### MacroProgressBar

**Purpose:** Visualize the progress of a macro nutrient with zone semantics (safe / attention / limit) and persona calibration.

**Anatomy:**

```
MacroProgressBar
├── label (labelSmall, text-tertiary) — macro name
├── track (height: 8dp Precision / 12dp Simple, border-radius: 4dp)
│   ├── fill (semantic color, animated width)
│   └── [optional threshold marker at 80%]
├── valueText (titleMedium, semantic color) — current value
└── limitText (bodySmall, text-tertiary) — "of Xg"
```

**States:**

| State              | Fill Color        | Track Background       | Behavior                          |
| ------------------ | ----------------- | ---------------------- | --------------------------------- |
| Safe (≤70%)        | `#22C55E`         | `surface-3`            | Neutral                           |
| Attention (70–90%) | `#EAB308`         | `surface-3`            | Maria: supportive text appears    |
| Limit (>90%)       | `#EF4444`         | `surface-3`            | Alert card triggers if not active |
| Exceeded (>100%)   | `#EF4444` pulsing | `rgba(239,68,68,0.15)` | Tomorrow planning message         |

**Variants:** `size="compact"` (8dp), `size="standard"` (12dp), `size="hero"` (16dp Simple Mode)

**Persona calibration:**

```typescript
if (mode === "simple" && zone === "attention") {
  showSupportMessage("Você ainda está bem para a próxima refeição.");
}
```

**Accessibility:** `accessibilityRole="progressbar"`, `accessibilityValue={{ min: 0, max: limit, now: current }}`

---

#### GlassCard

**Purpose:** Reusable translucent surface for all app cards, with configurable elevation level and bright environment detection.

**Props:**

```typescript
interface GlassCardProps {
  level: 1 | 2 | 3 | 4 | 5; // MD3 elevation level
  accessible?: boolean; // forces accessibility tokens
  padding?: number; // default 16dp
  borderRadius?: number; // default 16dp
  children: ReactNode;
}
```

**Bright environment:** When sensor detects high luminosity, level 2 → `surface-accessible` (bg-white/40) automatically.

---

#### QuickLogFAB

**Purpose:** Primary dashboard FAB with two gestures: tap (text search) and long-press (direct camera).

**Gesture handling:**

```typescript
// Tap → opens search BottomSheet with auto-focused search
// Long-press (400ms threshold) → opens camera for OCR
// Haptic feedback: tap = light, long-press = medium
```

**States:** default, pressed (tap), long-pressing (visual indicator after 200ms), camera-mode

First-session tooltip: "Segure para abrir câmera" (shown once, dismissed on any interaction).

---

#### SourceBadge

**Purpose:** Data source badge for each nutritional value — part of the product's transparency contract.

**Sources and colors:**

```
'openfoodfacts' → "OpenFoodFacts" (info blue)
'ocr'          → "OCR verificado" (green)
'manual'       → "Manual" (yellow)
'estimated'    → "Estimado" (gray)
'family'       → "Biblioteca familiar" (light green)
```

Tap on badge opens tooltip explaining what the source means and how to improve data quality.

---

#### NfceStatusTrack

**Purpose:** Visual tracking of async receipt processing, following the iFood mental pattern.

**Step states:**

```
done    → ✓ green, strikethrough text
active  → ↻ animated blue, bold text
pending → ○ gray, text-tertiary
error   → ✗ red, red text with action CTA
```

Includes product preview chips for items already processed.

---

#### PreConfirmPreview

**Purpose:** Modal bottom sheet showing impact preview before confirming a log. Appears automatically after quantity is set.

**Anatomy:**

```
PreConfirmPreview (BottomSheet Modal, level 5)
├── handle
├── productName (headlineMedium)
├── portionSummary (bodyMedium) — "150g · 247 kcal"
├── MacroProgressBar (updated state, real-time)
├── impactText (bodyMedium) — "After meal: Xg remaining of Yg"
├── [suggestionCard — if yellow/red zone]
└── confirmButton (FilledButton, primary)
```

MacroProgressBar updates in real-time as slider moves (optimistic, <16ms). SuggestionCard animates in/out on zone threshold crossing.

---

#### ContextualDashboardHeader

**Purpose:** Dashboard header that generates a dynamic contextual phrase addressed to the user.

**Phrase generation logic:**

```typescript
function generateContextPhrase(user, macros, time, absence): string {
  if (absence.days >= 3) return getReturnPhrase(user, absence);
  if (macros.goalAchieved) return getPortalPhrase(user, macros);
  if (macros.anyAtRisk) return getAlertPhrase(user, macros.atRisk);
  const nutrient = macros.mostRelevantRemaining;
  return `Você tem ${nutrient.remaining}${nutrient.unit} de ${nutrient.name} para o resto do dia.`;
}
```

---

#### InsightCard

**Purpose:** Automatically detected behavioral pattern card — focus on "I learned something about myself."

**Display rules:**

- Appears on dashboard once per day (no more)
- Requires minimum 7 days of data to generate a pattern
- Quality > frequency — better no insight than a generic one

---

#### DiscreteLogSheet

**Purpose:** Quick log bottom sheet variant for social contexts — no sound, no flashy animations, minimal UI.

**Differences from standard LogSheet:**

- No haptic feedback
- No entrance/exit animations (simple 150ms fade)
- No celebration on confirm
- Progress bar without animation
- Slightly larger font size (bodyLarge instead of bodyMedium)

**Activation:** manual settings toggle or automatic detection by time (12h–14h = work lunch).

---

### Component Implementation Strategy

1. **Composition over inheritance** — all custom components are composed from MD3 primitives + GlassCard. No component reimplements MD3 primitives.

2. **Tokens as single source of truth** — colors, spacing, and typography always referenced by token, never hardcoded.

3. **Performance-first** — frequently animated components (`MacroProgressBar`, `PreConfirmPreview`) use `useAnimatedValue` + `runOnUI` (Reanimated 3) to guarantee 60fps without bridge overhead.

4. **Accessibility first-class** — every component has correct `accessibilityRole`, `accessibilityLabel`, and `accessibilityState` before being considered complete.

### Implementation Roadmap

**Phase 1 — Core (Epic 1 + Epic 3):**

| Component                   | Blocks                       |
| --------------------------- | ---------------------------- |
| `GlassCard`                 | All other components         |
| `MacroProgressBar`          | Dashboard, PreConfirmPreview |
| `QuickLogFAB`               | Quick log flow               |
| `ContextualDashboardHeader` | Dashboard                    |
| `SourceBadge`               | Search results, product card |
| `PreConfirmPreview`         | Quick log confirmation       |

**Phase 2 — Import & Capture (Epic 2):**

| Component          | Blocks             |
| ------------------ | ------------------ |
| `NfceStatusTrack`  | NFC-e import flow  |
| `DiscreteLogSheet` | Social context use |

**Phase 3 — Engagement (Epic 5 + Epic 6):**

| Component             | Blocks                      |
| --------------------- | --------------------------- |
| `InsightCard`         | Weekly insights (week 3+)   |
| `ContributionCounter` | Contribution impact display |

---

## UX Consistency Patterns

### Button Hierarchy

O nutri-lens usa 4 níveis de hierarquia de ações, alinhados ao MD3 + glassmorphism:

| Nível          | Variante MD3       | Visual Glassmorphism                          | Uso                                             |
| -------------- | ------------------ | --------------------------------------------- | ----------------------------------------------- |
| **Primário**   | Filled             | `bg-[accent]/90 shadow-lg` + blur leve        | Ação principal da tela (ex: "Confirmar log")    |
| **Secundário** | Outlined           | `border-white/30 bg-white/10` + backdrop-blur | Ações alternativas (ex: "Ajustar quantidade")   |
| **Terciário**  | Text               | Sem fundo, cor de texto accent                | Ações destrutivas ou de escape (ex: "Cancelar") |
| **FAB**        | FAB Extended / FAB | Glassmorphism elevado `bg-white/15 shadow-xl` | Ação de captura rápida global                   |

**Regras gerais:**

- Máximo 1 botão primário por tela
- Botões destrutivos sempre como Terciário, nunca Primário
- Touch target mínimo: 48×48dp
- Textos de botão: Label Large (14sp, medium, sem caps forçado)
- Espaçamento entre botões: 8dp (horizontal) ou 16dp (vertical)

**Estados:**

- `default` → opacidade base
- `hover/pressed` → `scale(0.97)` + overlay branco adicional `bg-white/5`
- `disabled` → `opacity-40`, sem blur
- `loading` → spinner inline substituindo label

---

### Feedback Patterns

#### Otimismo como padrão (Optimistic UI)

Toda ação de log acontece em 3 fases visuais:

1. **Toque** → dashboard atualiza imediatamente (animação Reanimated 3, 200ms)
2. **Background** → chamada API em paralelo
3. **Confirmação silenciosa** → haptic `notificationSuccess` ao confirmar servidor
4. **Erro** → rollback visual + snackbar de recuperação

#### Snackbar (notificações transitórias)

- Duração: 4 segundos (ações sem botão) ou 8 segundos (com botão "Desfazer")
- Posição: bottom, acima do FAB, `mb-20`
- Visual: `bg-surface-glass border-white/20 backdrop-blur-xl`
- Máximo 1 ativo por vez; fila de no máximo 3
- **Sucesso:** ícone check verde + mensagem concisa
- **Erro:** ícone alerta vermelho + mensagem + botão "Tentar novamente"
- **Info:** ícone info azul + mensagem

#### Toast de celebração

Ativado em marcos (primeiro log, 7 dias streak, meta atingida):

- Visual: card glassmorphism animado entrando do topo, emoji + mensagem curta
- Duração: 3 segundos, dismissível por swipe
- Haptic: `impactMedium` na entrada

#### Estados de progresso

- **Operações rápidas (<500ms):** nenhum indicador
- **Operações médias (500ms–3s):** skeleton shimmer inline
- **Operações longas (>3s):** progress bar no topo da tela + texto explicativo
- **Operações críticas (import NFC-e):** tela dedicada `NfceStatusTrack` com steps visuais

---

### Form Patterns

- **Labels:** sempre acima do campo (nunca placeholder como substituto)
- **Campos numéricos (macros, porções):** teclado numérico automático, `tabular-nums`
- **Validação:** inline, aparece ao sair do campo (onBlur), nunca ao digitar
- **Mensagem de erro:** texto vermelho 12sp abaixo do campo + borda vermelha no input
- **Campo obrigatório:** não usar asterisco — validar ao submeter com shake animation
- **Autocomplete (busca de produtos):** debounce 300ms, skeleton durante busca
- **Sliders (porção/quantidade):** haptic `selectionChanged` a cada step discreto
- **Confirmação de formulário:** botão Primário desabilitado até campos obrigatórios preenchidos

---

### Navigation Patterns

**Arquitetura principal:** FAB-centric sem bottom navigation bar

| Padrão                   | Quando usar                                                 |
| ------------------------ | ----------------------------------------------------------- |
| FAB global (QuickLogFAB) | Acesso à captura rápida de qualquer tela principal          |
| Push navigation          | Fluxos de detalhe (produto → editar, receita → ingrediente) |
| Bottom sheet modal       | Configurações rápidas, seleção de opções, confirmações      |
| Full-screen modal        | Fluxos de import NFC-e, escaneamento de câmera              |
| Drawer / Settings        | Perfil, configurações de app, tema                          |

**Gestos de navegação:**

- Swipe left/right: entre abas do dashboard (dias anteriores)
- Swipe down: dismiss de bottom sheets
- Long press no FAB: menu radial de ações de captura
- Pull-to-refresh: atualizar dados do dashboard

**Breadcrumb de profundidade:** nunca mais que 3 níveis de push navigation antes de resetar para root.

---

### Modal e Overlay Patterns

- **Bottom Sheet leve:** ações de contexto, seleção rápida — altura automática até 60vh
- **Bottom Sheet pesado:** formulários, `DiscreteLogSheet` — altura fixa 80vh, handle visível
- **Dialog de confirmação:** exclusivamente para ações destrutivas irreversíveis (deletar produto, resetar dados)
- **Overlay blur:** toda modal usa `BlurView intensity={25}` no fundo
- **Dismiss:** tap fora, swipe down, botão "X" explícito em modais pesadas

---

### Empty States e Loading States

**Empty States por contexto:**

| Tela                 | Empty State                                       | CTA                             |
| -------------------- | ------------------------------------------------- | ------------------------------- |
| Dashboard sem logs   | Ilustração + "Seu dia começa aqui"                | FAB pulsante                    |
| Busca sem resultado  | "Não encontramos '[query]'" + sugestão de captura | Botão "Escanear produto"        |
| Biblioteca vazia     | "Sua biblioteca está vazia"                       | Botão "Importar primeira NFC-e" |
| Receitas sem receita | "Crie sua primeira receita"                       | Botão primário                  |

**Loading States:**

- Skeleton screens para listas e cards (nunca spinner no centro da tela para dados)
- Spinner apenas em ações pontuais (submit de formulário, upload)
- Shimmer animado: `animate-pulse opacity-30→70` loop suave

---

### Search e Filtering Patterns

- Barra de busca sempre expandida em telas de biblioteca/search (não ícone de lupa)
- Histórico de buscas recentes (últimas 5) ao focar no campo vazio
- Filtros: chips horizontais scrolláveis abaixo da barra
- Ordenação: menu dropdown acessível por ícone `↕` no canto direito
- Resultados: lista com `SourceBadge` indicando origem (biblioteca pessoal, Open Food Facts, NFC-e)
- Estado de busca ativa: X para limpar, contador de resultados inline

---

### Gesture e Haptic Patterns

| Gesto                      | Tela       | Ação                                                    |
| -------------------------- | ---------- | ------------------------------------------------------- |
| Swipe right em card de log | Dashboard  | "Editar quantidade" (bottom sheet)                      |
| Swipe left em card de log  | Dashboard  | "Remover do dia" (com confirmação)                      |
| Long press em produto      | Biblioteca | Menu de contexto (editar, adicionar à receita, deletar) |
| Pinch em slider            | Porção     | Zoom para precisão de 1g                                |
| Double tap em macro bar    | Dashboard  | Expandir detalhe de macros                              |

**Mapa de haptics:**

- `impactLight` → toque em chips, seleção de lista
- `impactMedium` → confirmação de log, seleção no slider
- `impactHeavy` → ação destrutiva (remover item)
- `notificationSuccess` → confirmação do servidor
- `notificationError` → erro de captura/import
- `selectionChanged` → steps discretos no slider de porção

---

## Sistema de Temas

### Visão Geral

O nutri-lens suporta dois temas visuais completos, com **padrão seguindo a preferência do sistema operacional** e possibilidade de override manual nas configurações do app.

```typescript
// Implementação com Expo + NativeWind
import { useColorScheme } from "react-native";
import { useAppSettings } from "@/hooks/useAppSettings";

type ThemePreference = "system" | "dark" | "light";

function useActiveTheme(): "dark" | "light" {
  const systemScheme = useColorScheme(); // 'dark' | 'light' | null
  const { themePreference } = useAppSettings(); // ThemePreference

  if (themePreference === "system" || themePreference === null) {
    return systemScheme ?? "dark"; // fallback para dark se sistema não reportar
  }
  return themePreference;
}
```

**Comportamento padrão:**

- `themePreference` inicial: `'system'`
- Sistema em dark → app usa tema escuro (glassmorphism sobre fundo escuro)
- Sistema em light → app usa tema claro (glassmorphism sobre fundo claro)
- Override do usuário: persistido via `AsyncStorage` / Supabase user settings

---

### Tema Escuro (Padrão Dark Glassmorphism)

O tema escuro é a identidade visual principal do nutri-lens. Definido no Step 8 (Visual Design Foundation):

**Paleta de fundo:**

```
Background: #0A0E1A (dark navy)
Surface L0: rgba(255,255,255,0.05) + blur(0px)
Surface L1: rgba(255,255,255,0.08) + blur(8px)
Surface L2: rgba(255,255,255,0.12) + blur(16px)
Surface L3: rgba(255,255,255,0.16) + blur(24px)
```

**Tokens NativeWind (dark):**

```
bg-background    → #0A0E1A
bg-surface       → bg-white/5
bg-surface-md    → bg-white/8
bg-surface-lg    → bg-white/12
border-default   → border-white/20
text-primary     → text-white
text-secondary   → text-white/70
text-disabled    → text-white/40
accent-primary   → #4FFFB0 (verde neon)
accent-secondary → #00D4FF (ciano)
```

---

### Tema Claro (Light Glassmorphism)

O tema claro adapta o glassmorphism para fundos luminosos, mantendo a profundidade e translucidez como linguagem visual, mas invertendo os valores de opacidade e ajustando a paleta:

**Princípio:** Em vez de camadas brancas semitransparentes sobre fundo escuro, usamos camadas escuras/coloridas semitransparentes sobre fundo claro, com o mesmo blur como elemento de profundidade.

**Paleta de fundo:**

```
Background: #F0F4FF (azul gelo quase branco)
Surface L0: rgba(0,0,0,0.03) + blur(0px)
Surface L1: rgba(0,0,0,0.06) + blur(8px)
Surface L2: rgba(0,0,0,0.10) + blur(16px)
Surface L3: rgba(0,0,0,0.14) + blur(24px)
```

**Tokens NativeWind (light):**

```
bg-background    → #F0F4FF
bg-surface       → bg-black/3
bg-surface-md    → bg-black/6
bg-surface-lg    → bg-black/10
border-default   → border-black/15
text-primary     → text-gray-900 (#111827)
text-secondary   → text-gray-600 (#4B5563)
text-disabled    → text-gray-400 (#9CA3AF)
accent-primary   → #00A86B (verde esmeralda, mais saturado para fundo claro)
accent-secondary → #0095B3 (ciano escuro)
```

**Elevação MD3 → Light Glassmorphism:**

| Nível MD3    | Dark                  | Light                 |
| ------------ | --------------------- | --------------------- |
| 0 — Resting  | `bg-white/5`          | `bg-black/3`          |
| 1 — Raised   | `bg-white/8 blur-sm`  | `bg-black/6 blur-sm`  |
| 2 — Floating | `bg-white/12 blur-md` | `bg-black/10 blur-md` |
| 3 — Overlay  | `bg-white/16 blur-lg` | `bg-black/14 blur-lg` |
| 4 — Sticky   | `bg-white/20 blur-xl` | `bg-black/18 blur-xl` |

**Acentos no tema claro:**

Os acentos neon do tema escuro precisam de versões mais saturadas e escuras para manter contraste WCAG AA sobre fundo claro:

| Token                | Dark                   | Light                    |
| -------------------- | ---------------------- | ------------------------ |
| `--accent-primary`   | `#4FFFB0` (verde neon) | `#00A86B` (esmeralda)    |
| `--accent-secondary` | `#00D4FF` (ciano neon) | `#0095B3` (ciano escuro) |
| `--accent-warning`   | `#FFB830` (âmbar neon) | `#B8790A` (âmbar escuro) |
| `--accent-error`     | `#FF6B6B` (coral neon) | `#DC2626` (vermelho)     |
| `--accent-success`   | `#4FFFB0` (verde neon) | `#15803D` (verde escuro) |

**Contraste mínimo garantido:** 4.5:1 para texto sobre qualquer superfície glass em ambos os temas.

---

### Implementação do Tema

**Estrutura de tokens unificada:**

```typescript
// theme/tokens.ts
export const darkTheme = {
  background: "#0A0E1A",
  surface: "rgba(255,255,255,0.05)",
  surfaceMd: "rgba(255,255,255,0.08)",
  surfaceLg: "rgba(255,255,255,0.12)",
  border: "rgba(255,255,255,0.20)",
  textPrimary: "#FFFFFF",
  textSecondary: "rgba(255,255,255,0.70)",
  textDisabled: "rgba(255,255,255,0.40)",
  accentPrimary: "#4FFFB0",
  accentSecondary: "#00D4FF",
} as const;

export const lightTheme = {
  background: "#F0F4FF",
  surface: "rgba(0,0,0,0.03)",
  surfaceMd: "rgba(0,0,0,0.06)",
  surfaceLg: "rgba(0,0,0,0.10)",
  border: "rgba(0,0,0,0.15)",
  textPrimary: "#111827",
  textSecondary: "#4B5563",
  textDisabled: "#9CA3AF",
  accentPrimary: "#00A86B",
  accentSecondary: "#0095B3",
} as const;

export type Theme = typeof darkTheme;
```

**BlurView adaptado por tema:**

```tsx
// No tema claro, o BlurView usa tint 'light' para melhor resultado visual
<BlurView
  intensity={theme === "dark" ? 25 : 20}
  tint={theme === "dark" ? "dark" : "light"}
  style={styles.glassCard}
/>
```

**Seletor de tema nas configurações:**

```
[Configurações → Aparência]
  ○ Automático (sistema)  ← padrão
  ○ Escuro
  ○ Claro
```

UI: Radio buttons glassmorphism com preview miniatura de cada tema ao lado da opção.

---

### Ajustes específicos por tema

**Ilustrações e ícones:**

- Tema escuro: ícones filled branco com opacity variável
- Tema claro: ícones outlined cinza escuro (`text-gray-700`)

**Gradientes de fundo:**

- Tema escuro: radial gradient `#1A2744 → #0A0E1A` (azul profundo → navy)
- Tema claro: radial gradient `#E8EDFF → #F0F4FF` (azul lavanda suave → azul gelo)

**Sombras:**

- Tema escuro: `shadow-black/50` (sombra escura sobre fundo escuro)
- Tema claro: `shadow-black/15` (sombra sutil sobre fundo claro)

**Status bar:**

- Tema escuro: `StatusBar style="light"` (ícones brancos)
- Tema claro: `StatusBar style="dark"` (ícones pretos)

---

## Responsive Design & Acessibilidade

### Estratégia Responsiva

**Foco mobile-first absoluto.** O nutri-lens é um app de captura contextual — o usuário está na cozinha, no supermercado, na mesa de jantar. O design existe para o smartphone. Tablet e web são contextos secundários de visualização/gestão, não de captura.

**Hierarquia de dispositivos:**

| Dispositivo              | Prioridade     | Uso principal                           |
| ------------------------ | -------------- | --------------------------------------- |
| Smartphone (iOS/Android) | **Primário**   | Captura, log diário, consulta rápida    |
| Tablet (iPad)            | **Secundário** | Visualização de receitas, planejamento  |
| Web (browser)            | **Futuro v2**  | Gestão de biblioteca, relatórios longos |

---

### Estratégia de Breakpoints (React Native)

Em React Native não há CSS breakpoints — usamos `Dimensions` e `useWindowDimensions()`:

```typescript
// hooks/useBreakpoint.ts
export function useBreakpoint() {
  const { width } = useWindowDimensions();
  return {
    isCompact: width < 390,
    isRegular: width >= 390 && width < 768,
    isWide: width >= 768,
  };
}
```

**Adaptações por breakpoint:**

| Elemento        | Compact (<390dp)             | Regular (390–767dp)    | Wide (≥768dp)                    |
| --------------- | ---------------------------- | ---------------------- | -------------------------------- |
| Dashboard cards | 1 coluna, padding 12dp       | 1 coluna, padding 16dp | 2 colunas, padding 24dp          |
| Macro bars      | Compactas, labels abreviadas | Padrão com labels      | Expandidas com valores absolutos |
| FAB             | Padrão 56dp                  | Padrão 56dp            | Extended FAB com label           |
| Bottom sheet    | Altura 70vh                  | Altura 80vh            | Side sheet modal (40vw)          |
| Fonte base      | Reduzir 1 step MD3           | Escala padrão          | Escala padrão                    |

---

### Estratégia de Acessibilidade

**Nível alvo: WCAG 2.1 AA** — padrão da indústria, adequado ao público-alvo brasileiro.

#### 1. Contraste de Cor

- Texto primário sobre surface: mínimo **4.5:1** (small text) / **3:1** (large text ≥18sp)
- Acentos como único indicador de estado: **proibido** — sempre acompanhar com ícone ou texto
- Daltonismo: estados de erro/sucesso usam ícone + cor (nunca só cor)

#### 2. Touch Targets

- Mínimo absoluto: **48×48dp** para qualquer elemento interativo
- FAB: 56dp
- Chips de filtro com `hitSlop` garantindo área real de 48dp
- Sliders: `hitSlop={{ top: 16, bottom: 16 }}`

#### 3. Suporte a Screen Readers

```tsx
<Pressable
  accessibilityRole="button"
  accessibilityLabel="Adicionar 100g de arroz branco ao almoço"
  accessibilityHint="Confirma o log e atualiza o dashboard"
  accessibilityState={{ disabled: isLoading }}
>
```

- Imagens decorativas: `accessibilityElementsHidden={true}`
- Ícones standalone: `accessibilityLabel` obrigatório
- Ordem de foco: top-to-bottom, left-to-right (garantida por ordem no JSX)
- VoiceOver/TalkBack: testado nos componentes críticos

#### 4. Reduced Motion

```tsx
// hooks/useReducedMotion.ts
import { AccessibilityInfo } from "react-native";

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduced,
    );
    return () => sub.remove();
  }, []);
  return reduced;
}
```

- Animações de entrada de cards: desabilitadas se `reduceMotion = true`
- Shimmer de loading: substituído por fade simples
- Celebrações/toasts: aparecem diretamente sem animação de bounce

#### 5. Texto Dinâmico (Dynamic Type)

- Respeitar `fontScale` do sistema operacional
- Testar com `fontScale: 1.4` (acessibilidade comum em iOS)
- Containers com altura fixa: proibidos para elementos com texto — usar `minHeight` + wrap

#### 6. Ambiente de Brilho (Bright Environment)

- `--glass-accessible`: `bg-white/40` (contraste aumentado ao ar livre)
- Toggle manual nas configurações (detecção automática via sensor: v2)

---

### Estratégia de Testes

**Testes automatizados:**

- `@testing-library/react-native` com queries por `accessibilityLabel`
- `jest-axe` para verificação de árvore de acessibilidade
- Contraste de cor: verificação automatizada no CI

**Testes manuais prioritários:**

| Teste                     | Ferramenta                              | Frequência            |
| ------------------------- | --------------------------------------- | --------------------- |
| VoiceOver (iOS)           | iPhone físico                           | A cada sprint         |
| TalkBack (Android)        | Android físico                          | A cada sprint         |
| Daltonismo (Deuteranopia) | Simulator iOS + Accessibility Inspector | A cada feature de cor |
| Fonte grande (1.4×)       | Settings → Accessibility                | A cada sprint         |
| Modo alto contraste       | iOS Accessibility                       | Por milestone         |

**Dispositivos alvo para teste manual:**

- iPhone SE 3ª gen (compact)
- iPhone 14 (regular)
- Samsung Galaxy A-series (Android mid-range ~6.5")
- iPad Air (wide, receitas)

---

### Diretrizes de Implementação

1. **Nunca usar tamanho de fonte fixo em px** — usar `sp` via MD3 type scale
2. **FlexBox por padrão** — evitar `position: absolute` exceto em overlays/FAB
3. **SafeAreaInsets sempre** — `useSafeAreaInsets()` para notch e home indicator
4. **Keyboard avoiding** — `KeyboardAvoidingView` em todas as telas com input
5. **`accessibilityLabel` obrigatório** em todo `Pressable`, `TouchableOpacity`, `Image`
6. **Contraste testado antes de PR** — Colour Contrast Analyser
7. **`hitSlop`** em elementos menores que 48dp
8. **Não depender apenas de cor** para transmitir informação de estado
