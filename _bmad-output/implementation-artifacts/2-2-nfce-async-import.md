# Story 2.2: NFC-e Async Import (SEFAZ-SC)

Status: ready-for-dev

## Story

As a user,
I want to paste an NFC-e URL and have my grocery receipt processed in the background,
so that all purchased products are added to my library without waiting and without manual entry.

## Acceptance Criteria

1. Given the user submits a valid SEFAZ-SC NFC-e URL, when the request hits `POST /receipts`, then the API returns `202 Accepted` immediately (non-blocking) and a BullMQ job is enqueued.
2. Given the BullMQ job processes the NFC-e, when processing completes successfully, then an in-app notification fires within 60 seconds: "Receipt processed — X products added. Y products need a photo."
3. Given the NFC-e URL belongs to a state other than SC, when the extractor processes it, then the system attempts extraction via the same Strategy Pattern; on failure, it gracefully degrades to the OCR prompt fallback.
4. Given the SEFAZ extractor fails on a specific job, when the fallback triggers, then the affected products are added to the pending-photo queue automatically (FR70).
5. Given the user navigates to the pending products screen, when products are awaiting a photo, then they see a list of product names with a "Take photo" action for each (FR28).

## Tasks / Subtasks

- [ ] Implement `POST /api/v1/receipts` endpoint (AC: 1)
  - [ ] `ReceiptsController.import()` — DTO: `{ nfceUrl: string }` validated as URL format
  - [ ] `ReceiptsService.enqueueImport(userId, nfceUrl)`:
    1. Insert `receipt_imports` row with `status: 'pending'`
    2. Enqueue job to `receipt-processing` queue with `{ receiptImportId, nfceUrl, userId }`
    3. Return `{ receiptImportId, status: 'pending' }`
  - [ ] Response: HTTP 202 with `{ receiptImportId }`
  - [ ] Rate limit: max 5 NFC-e imports per user per hour (NFR-S7) — use `@nestjs/throttler`
- [ ] Implement `ReceiptProcessor` BullMQ processor (AC: 2, 3, 4)
  - [ ] `apps/api/src/receipts/receipt.processor.ts` — `@Processor('receipt-processing')`
  - [ ] `process(job)` flow:
    1. Update `receipt_imports.status = 'processing'`
    2. Try `SefazHtmlExtractor.extract(nfceUrl)` → list of `{ name, ean, quantity }`
    3. For each product: lookup EAN in OpenFoodFacts → if found, create product + nutritional_table
    4. Products not found in OpenFoodFacts → add to `pending_photos` (update `receipt_imports.products_missing`)
    5. Update `receipt_imports.status = 'done'`, `products_found`, `products_missing`
    6. Send push notification via `NotificationsService.sendReceiptComplete(userId, found, missing)`
  - [ ] On SEFAZ extractor failure (AC: 3, 4): catch error → all products go to pending-photo queue → still mark as 'done' with `products_missing = total_products`
- [ ] Implement `SefazHtmlExtractor` (AC: 1, 3)
  - [ ] `apps/api/src/receipts/strategies/sefaz-html.extractor.ts`
  - [ ] Install: `cheerio` for HTML parsing
  - [ ] `extract(url: string): Promise<ExtractedProduct[]>`:
    1. HTTP GET the NFC-e URL (axios, 10s timeout)
    2. Parse HTML with cheerio — target: product table rows with name, EAN/GTIN, quantity
    3. Return normalized `ExtractedProduct[]`
  - [ ] Handle SC-specific HTML structure (SEFAZ-SC public URL format)
  - [ ] Multi-state: if URL domain doesn't match SC SEFAZ, attempt same parse; on failure throw `UnsupportedStateError`
- [ ] Implement pending products list (AC: 5)
  - [ ] `GET /api/v1/receipts/:id/pending-products` — returns products with `status: 'pending_photo'`
  - [ ] Add `pending_products` table or extend `receipt_imports` with JSONB `pending_product_names text[]`
  - [ ] Mobile: `apps/mobile/app/(app)/scan/pending-products.tsx` — list view with "Take photo" CTA per product
- [ ] Push notification stub for receipt complete (AC: 2)
  - [ ] `NotificationsService.sendReceiptComplete()` — stub that logs to console (full impl in Epic 5)
  - [ ] Message format: "Receipt processed — {found} products added. {missing} products need a photo."

## Dev Notes

- **Strategy Pattern implementation — CRITICAL:**
  ```typescript
  // receipts/strategies/receipt-extractor.strategy.ts
  export interface ReceiptExtractorStrategy {
    extract(input: string): Promise<ExtractedProduct[]>;
  }
  export interface ExtractedProduct {
    name: string;
    ean?: string;
    quantity?: number;
    unit?: string;
  }
  ```
  `SefazHtmlExtractor` implements this interface. `VisionOcrExtractor` (Story 2.3) implements the same. `ReceiptsService` selects strategy by URL/input type — never hardcodes a specific extractor.

- **SEFAZ-SC HTML structure (known format):**
  - NFC-e public URL: `https://nfce.set.sc.gov.br/consultarNFCe/...`
  - Product table: `table#tabResult` or similar — parse `<tr>` rows
  - Product name: typically in `<td>` with class `txtTit`
  - EAN/GTIN: in `<td>` with class `RCod`
  - Quantity: in `<td>` with class `Qtd`
  - ⚠️ SEFAZ HTML structure can change — wrap parse logic in try/catch, return partial results on parse failure

- **Rate limiting (NFR-S7):**
  ```typescript
  @Throttle({ default: { limit: 5, ttl: 3600000 } }) // 5 per hour per user
  @Post()
  async import(@Body() dto: ImportReceiptDto) { ... }
  ```
  Use `@nestjs/throttler` with Redis store for distributed rate limiting across Cloud Run instances.

- **Exponential backoff retry (NFR-R1):** Job options from Story 2.1 apply: `{ attempts: 3, backoff: { type: 'exponential', delay: 2000 } }`.

- **OpenFoodFacts lookup per product:** After extracting product list from receipt, for each product with an EAN, call `GET https://br.openfoodfacts.org/api/v2/product/{ean}.json`. 5-second timeout (NFR-I1). On timeout/failure → product goes to pending-photo list.

- **`receipt_imports.products_missing`:** This is the count of products that need a photo. The `pending_product_names` JSONB array stores the product names for the pending-photos screen (FR28).

- **Notification timing (NFR-P4):** The BullMQ job must complete and notification must fire within 60 seconds of the original POST. For SC receipts with < 20 products and no OpenFoodFacts failures, this is achievable. Monitor job completion time in structured logs.

- **Dependency:** Story 2.1 (BullMQ infrastructure) MUST be complete. `receipt-processing` queue must exist.

### Project Structure Notes

```
apps/api/src/receipts/
├── receipts.module.ts
├── receipts.controller.ts          # POST /receipts, GET /receipts/:id/pending-products
├── receipts.service.ts             # enqueueImport(), getPendingProducts()
├── receipts.repository.ts          # DB operations on receipt_imports
├── receipt.processor.ts            # @Processor('receipt-processing')
└── strategies/
    ├── receipt-extractor.strategy.ts   # Interface + ExtractedProduct type
    └── sefaz-html.extractor.ts         # cheerio-based SC parser

apps/mobile/app/(app)/scan/
├── nfce.tsx                        # NFC-e URL input screen
└── pending-products.tsx            # List: products awaiting photo
```

### References

- [Source: architecture.md#4-data-ingestion-strategy] — Strategy Pattern, NFC-e async flow
- [Source: epics.md#story-22-nfce-async-import] — AC (FR13, FR14, FR15, FR28, FR70)
- [Source: architecture.md#14-non-functional-requirements] — NFR-P4, NFR-R1, NFR-S7, NFR-I1
- [Source: architecture.md#18-technical-notes] — SEFAZ-SC extractor details

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
