# Story 5.2: Stripe + PIX Subscription

Status: ready-for-dev

## Story

As a user,
I want to subscribe to the paid plan via credit card or PIX,
So that I can access unlimited history, advanced analytics, and other premium features.

## Acceptance Criteria

1. **Given** the user selects the paid plan, **When** they proceed to checkout, **Then** a Stripe Checkout Session is created server-side and the user is redirected to the Stripe-hosted payment page (FR50)
2. **Given** the user selects the paid plan for the first time, **When** they reach checkout, **Then** a 7-day free trial is applied automatically (`trial_period_days: 7`) (FR48)
3. **Given** the user selects PIX as payment method, **When** they confirm, **Then** a PIX QR code is generated via Stripe and displayed for payment (FR50)
4. **Given** the user's subscription is active, **When** they access history beyond 30 days or advanced analytics, **Then** the content is accessible without a paywall prompt (FR51)
5. **Given** the user cancels their subscription, **When** their billing period ends, **Then** they are downgraded to free plan with the empathetic message: "Your data is safe and you can still track what matters most — anytime you're ready to upgrade, we'll be here." (FR49)
6. **Given** Stripe fires a `customer.subscription.updated` or `customer.subscription.deleted` webhook, **When** the event is received, **Then** the user's `plan_tier` in Supabase is updated immediately (NFR-S6)
7. **Given** a Stripe webhook is received, **When** the signature is verified using `stripe.webhooks.constructEvent()`, **Then** invalid signatures are rejected with 400 and logged
8. **Given** the webhook raw body is required for signature verification, **When** the NestJS app processes the request, **Then** the webhook route receives raw bytes (not parsed JSON) — configured before global `ValidationPipe`

## Tasks / Subtasks

- [ ] Task 1: Stripe service and configuration (AC: 1, 2, 3, 6)
  - [ ] Install `stripe` SDK: `pnpm add stripe` in `apps/api`
  - [ ] Add env vars: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ID_MONTHLY`
  - [ ] Create `SubscriptionModule` with `SubscriptionService`, `SubscriptionController`
  - [ ] Implement `StripeService.createCheckoutSession(userId, email)` returning session URL
  - [ ] Configure `payment_method_types: ['card', 'pix']` and `trial_period_days: 7`
  - [ ] Add `stripe_customers` table to Supabase schema (migration)

- [ ] Task 2: Webhook handling — raw body CRITICAL (AC: 6, 7, 8)
  - [ ] Register webhook route BEFORE global `ValidationPipe` and JSON body parser
  - [ ] Use `RawBodyMiddleware` in `AppModule` to capture raw bytes for `/api/v1/subscriptions/webhook`
  - [ ] Implement `SubscriptionController.handleWebhook()` with `stripe.webhooks.constructEvent()`
  - [ ] Handle events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`
  - [ ] Update `users.plan_tier` column via Supabase service role on subscription changes

- [ ] Task 3: Plan tier enforcement (AC: 4, 5)
  - [ ] Add `plan_tier: 'free' | 'paid'` column to `users` table (migration, default `'free'`)
  - [ ] Add `PlanGuard` that reads `plan_tier` from JWT claims or Supabase and blocks paid endpoints
  - [ ] Apply `PlanGuard` to: `GET /analytics/daily` (AC from 4-2), `GET /consumption/history` beyond 30 days
  - [ ] Return `402 Payment Required` with body `{ code: 'PLAN_UPGRADE_REQUIRED', feature: string }`

- [ ] Task 4: Subscription API endpoints (AC: 1, 2, 3)
  - [ ] `POST /api/v1/subscriptions/checkout` → returns `{ checkoutUrl: string }`
  - [ ] `GET /api/v1/subscriptions/status` → returns `{ planTier, trialEndsAt, currentPeriodEnd }`
  - [ ] `POST /api/v1/subscriptions/webhook` → Stripe webhook handler (raw body)

- [ ] Task 5: Mobile subscription UI (AC: 1, 2, 3, 4, 5)
  - [ ] Create `PaywallScreen` component with plan comparison (free vs paid)
  - [ ] Show trial badge: "Start 7-day free trial" on first subscription
  - [ ] Use `expo-web-browser` to open Stripe Checkout URL (`WebBrowser.openAuthSessionAsync`)
  - [ ] Handle return URL deep link: `nutrilens://subscription/success` and `nutrilens://subscription/cancel`
  - [ ] Create reusable `PaywallPrompt` component (already referenced in Story 3.5) for inline upgrade CTA
  - [ ] Implement empathetic downgrade screen with message from AC5

- [ ] Task 6: `stripe_customers` table and sync (AC: 6, 7)
  - [ ] Migration: `stripe_customers(id uuid PK, user_id uuid FK users.id UNIQUE, stripe_customer_id text UNIQUE, stripe_subscription_id text, plan_tier text, trial_ends_at timestamptz, current_period_end timestamptz, created_at timestamptz)`
  - [ ] `StripeService.getOrCreateCustomer(userId, email)` — idempotent upsert
  - [ ] Sync `users.plan_tier` and `stripe_customers` atomically on webhook

## Dev Notes

### Critical: Webhook Raw Body

The Stripe webhook signature verification requires the **raw request body as bytes**, not parsed JSON. This is the single most common integration failure.

```typescript
// apps/api/src/main.ts — BEFORE any global pipes or middleware
async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
    { rawBody: true }, // Enable raw body capture
  );
  // ...
}

// apps/api/src/subscriptions/subscription.controller.ts
@Post('webhook')
@HttpCode(200)
async handleWebhook(
  @Headers('stripe-signature') sig: string,
  @Req() req: FastifyRequest,
): Promise<void> {
  const rawBody = req.rawBody; // Available when rawBody: true in NestFactory
  const event = this.stripeService.constructEvent(rawBody, sig);
  await this.subscriptionService.handleWebhookEvent(event);
}
```

**Fastify note:** With Fastify adapter, use `addContentTypeParser` for the webhook route to preserve raw body, OR configure `rawBody: true` in `NestFactory.create`. Do NOT apply `ValidationPipe` to webhook endpoint.

### Stripe Checkout Session Creation

```typescript
// apps/api/src/subscriptions/stripe.service.ts
async createCheckoutSession(userId: string, email: string): Promise<string> {
  const customer = await this.getOrCreateCustomer(userId, email);

  const session = await this.stripe.checkout.sessions.create({
    customer: customer.stripeCustomerId,
    mode: 'subscription',
    payment_method_types: ['card', 'pix'],
    line_items: [{ price: this.config.stripePriceId, quantity: 1 }],
    subscription_data: {
      trial_period_days: 7,
      metadata: { userId },
    },
    success_url: `nutrilens://subscription/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `nutrilens://subscription/cancel`,
    metadata: { userId },
  });

  return session.url!;
}
```

### Plan Tier Enforcement Pattern

```typescript
// apps/api/src/common/guards/plan.guard.ts
@Injectable()
export class PlanGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user; // Populated by AuthGuard
    if (user.planTier !== 'paid') {
      throw new HttpException(
        { code: 'PLAN_UPGRADE_REQUIRED', feature: 'advanced_analytics' },
        HttpStatus.PAYMENT_REQUIRED,
      );
    }
    return true;
  }
}
```

### Webhook Events to Handle

| Event | Action |
|-------|--------|
| `checkout.session.completed` | Set `plan_tier = 'paid'`, store `stripe_subscription_id` |
| `customer.subscription.updated` | Sync `current_period_end`, `trial_ends_at`, `plan_tier` |
| `customer.subscription.deleted` | Set `plan_tier = 'free'`, queue empathetic notification |
| `invoice.payment_failed` | Log and optionally notify user (grace period) |

### PIX via Stripe

PIX is available as a `payment_method_type` for Stripe in Brazil. It generates a QR code within the Stripe Checkout hosted page — no additional server-side code needed beyond including `'pix'` in `payment_method_types`. The QR code expires in 24 hours.

### Mobile: Opening Stripe Checkout

```typescript
// apps/mobile/src/features/subscription/hooks/useCheckout.ts
export function useCheckout() {
  const mutation = useMutation({
    mutationFn: async () => {
      const { checkoutUrl } = await api.post('/subscriptions/checkout');
      return checkoutUrl;
    },
    onSuccess: async (url) => {
      const result = await WebBrowser.openAuthSessionAsync(
        url,
        'nutrilens://subscription',
      );
      if (result.type === 'success') {
        await queryClient.invalidateQueries({ queryKey: ['subscription'] });
      }
    },
  });
  return mutation;
}
```

### Database Migrations

```sql
-- Migration: add plan_tier to users
ALTER TABLE users ADD COLUMN plan_tier text NOT NULL DEFAULT 'free'
  CHECK (plan_tier IN ('free', 'paid'));

-- Migration: stripe_customers table
CREATE TABLE stripe_customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  stripe_customer_id text NOT NULL UNIQUE,
  stripe_subscription_id text,
  plan_tier text NOT NULL DEFAULT 'free' CHECK (plan_tier IN ('free', 'paid')),
  trial_ends_at timestamptz,
  current_period_end timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- RLS: users can only read their own stripe_customers row
ALTER TABLE stripe_customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own stripe data"
  ON stripe_customers FOR SELECT
  USING (auth.uid() = user_id);
-- Service role bypasses RLS for webhook writes
```

### Environment Variables

```
# apps/api/.env
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID_MONTHLY=price_...
```

### Source Tree

- `apps/api/src/subscriptions/subscription.module.ts` — NEW
- `apps/api/src/subscriptions/subscription.controller.ts` — NEW
- `apps/api/src/subscriptions/subscription.service.ts` — NEW
- `apps/api/src/subscriptions/stripe.service.ts` — NEW
- `apps/api/src/common/guards/plan.guard.ts` — NEW
- `apps/api/src/app.module.ts` — UPDATE (register SubscriptionModule, rawBody config)
- `apps/api/src/main.ts` — UPDATE (rawBody: true in NestFactory.create)
- `apps/mobile/src/features/subscription/screens/PaywallScreen.tsx` — NEW
- `apps/mobile/src/features/subscription/hooks/useCheckout.ts` — NEW
- `apps/mobile/src/features/subscription/components/PaywallPrompt.tsx` — NEW (consumed by Story 3.5)
- `packages/shared/src/types/subscription.ts` — NEW (`PlanTier`, `SubscriptionStatus`)
- `supabase/migrations/XXX_plan_tier.sql` — NEW
- `supabase/migrations/XXX_stripe_customers.sql` — NEW

### Project Structure Notes

- `PaywallPrompt` component is referenced by Story 3.5 (`3-5-edit-delete-historical-logging.md`) — must be created here as it gates history access
- `PlanGuard` must be applied to analytics endpoints (Story 4.2) and history endpoints (Story 3.5)
- `plan_tier` column lives on `users` table for fast JWT claim sync — mirror in `stripe_customers` for billing detail

### References

- [Source: architecture.md#Payments] Stripe + PIX, PCI-DSS, no card data on server
- [Source: epics.md#Epic5-Story5.2] FR48, FR49, FR50, FR51, NFR-S6
- [Source: epics.md#NFR-S6] All payment transactions via Stripe (PCI-DSS); server never stores card data
- [Source: project-context.md#Stack] NestJS, Supabase, TypeScript strict

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
