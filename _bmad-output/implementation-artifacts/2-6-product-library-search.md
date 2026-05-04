# Story 2.6: Product Library Search & Confidence Badge

Status: ready-for-dev

## Story

As a user,
I want to search the collaborative product library by name or EAN with fast autocomplete,
so that I can quickly find products when logging meals.

## Acceptance Criteria

1. Given the user types in the product search field, when they pause typing, then autocomplete results appear within 300ms (debounced — FR75, NFR-P2).
2. Given a product has 3 or more concordant verified sources, when it appears in search results or product detail, then a confidence badge is displayed (FR26).
3. Given the user views a product, when they see the nutritional data, then the data source badge is always visible (OpenFoodFacts / OCR / manual / estimate — FR21, FR74).
4. Given the user finds incorrect nutritional data, when they tap "Report incorrect data", then a report is submitted and a confirmation message is shown (FR27).

## Tasks / Subtasks

- [ ] Implement `GET /api/v1/products/search` endpoint (AC: 1, 2, 3)
  - [ ] Query params: `q: string` (min 2 chars), `limit: number` (default 20, max 50)
  - [ ] `ProductsRepository.search(query, userId)`:
    ```sql
    SELECT p.*, nt.source, nt.calories, nt.protein_g, nt.carbs_g, nt.fat_g,
           COUNT(nt2.id) >= 3 AS confidence_badge
    FROM products p
    JOIN product_batches pb ON pb.product_id = p.id
    JOIN nutritional_tables nt ON nt.batch_id = pb.id
    LEFT JOIN nutritional_tables nt2 ON nt2.batch_id IN (
      SELECT id FROM product_batches WHERE product_id = p.id
    ) AND nt2.source IN ('openfoodfacts', 'ocr_auto')
    WHERE (p.name ILIKE $1 OR p.ean = $2)
      AND (nt.source != 'manual' OR nt.contributed_by = $3)
    GROUP BY p.id, nt.id
    ORDER BY confidence_badge DESC, p.name ASC
    LIMIT $4
    ```
  - [ ] Response: `SearchResult[]` with `{ product, nutritionalTable, source, confidenceBadge, dataSourceBadge }`
- [ ] Implement full-text search optimization (AC: 1)
  - [ ] Add Postgres GIN index: `CREATE INDEX idx_products_name_gin ON products USING gin(to_tsvector('portuguese', name));`
  - [ ] Migration: `005_search_index.sql`
  - [ ] Use `to_tsvector` + `plainto_tsquery` for name search; exact match for EAN
  - [ ] Fallback to ILIKE if FTS returns no results (for partial word matches)
- [ ] Mobile search component (AC: 1, 2, 3)
  - [ ] `apps/mobile/components/features/ProductSearch.tsx` — reusable search component
  - [ ] Debounce: 300ms via `useDebounce` hook from `use-debounce` package
  - [ ] React Query: `useQuery(['products', 'search', debouncedQuery])` with `staleTime: 60_000`
  - [ ] Each result card: product name + brand + source badge chip + confidence badge (if applicable)
  - [ ] Source badge colors: OpenFoodFacts=blue, OCR=green, manual=gray, estimate=orange
- [ ] Implement confidence badge computation (AC: 2)
  - [ ] `ProductsService.computeConfidenceBadge(productId)` — count verified sources in `nutritional_tables` WHERE source IN ('openfoodfacts', 'ocr_auto') for same product
  - [ ] Concordance check: values within 10% variance on calories count as concordant
  - [ ] Store result: add `confidence_badge boolean DEFAULT false` column to `products` table
  - [ ] Update via background job when new nutritional data is added
- [ ] Implement product data report (AC: 4)
  - [ ] `POST /api/v1/products/:id/report` — DTO: `{ field: string, issue: string }`
  - [ ] Store in `product_reports` table: `(id, product_id, reported_by, field, issue, created_at)`
  - [ ] New migration: `006_product_reports.sql`
  - [ ] Mobile: "Report incorrect data" button on product detail screen → bottom sheet with field selector + free text
  - [ ] Confirmation: "Thanks for the report! We'll review it." (UX-DR5)

## Dev Notes

- **300ms debounce — CRITICAL for NFR-P2:** The 300ms must be measured from when the user stops typing to when results appear. This means:
  1. Debounce in mobile: 300ms after last keystroke before firing API call
  2. Server response must be fast: use GIN index, limit results to 20
  3. React Query caches results — repeated searches of same term are instant
  ```typescript
  import { useDebounce } from 'use-debounce';
  const [query, setQuery] = useState('');
  const [debouncedQuery] = useDebounce(query, 300);
  const { data } = useQuery({ queryKey: ['products', 'search', debouncedQuery], queryFn: () => searchProducts(debouncedQuery), enabled: debouncedQuery.length >= 2 });
  ```

- **Confidence badge logic — concordance definition:**
  - Count entries where `source IN ('openfoodfacts', 'ocr_auto')` for the same product (by EAN)
  - Two entries are "concordant" if their `calories` values are within 10% of each other
  - Badge shows when ≥ 3 concordant entries exist
  - `confidence_badge` column on `products` is updated whenever a new nutritional table is added for that product (async, not blocking the insert)

- **Manual products in search:** Manual products appear in search results ONLY for the user who created them. The SQL query already handles this with `(nt.source != 'manual' OR nt.contributed_by = $3)`. Use Supabase RPC or service-role query with userId parameter.

- **GIN index migration:** Must be added in a separate migration file, not in the original schema. File: `supabase/migrations/005_search_index.sql`.

- **Product detail screen:** `apps/mobile/app/(app)/products/[id].tsx` — shows full nutritional table, source badge, confidence badge, "Report incorrect data" button. Created in this story.

- **`product_reports` table:** Minimal table — just stores reports for manual operator review. No automated action taken in V1. Operator reviews via Supabase dashboard.

- **Dependencies:** Stories 2.2–2.5 (products in the library), Story 1.4 (schema), Story 2.3 (OCR source badge).

### Project Structure Notes

```
apps/api/src/products/
├── products.controller.ts    # + GET /search, POST /:id/report
└── products.repository.ts    # + search() with GIN index query

apps/mobile/
├── components/features/
│   └── ProductSearch.tsx     # Reusable debounced search component
└── app/(app)/products/
    └── [id].tsx              # Product detail + source badge + report

supabase/migrations/
├── 005_search_index.sql      # GIN index
└── 006_product_reports.sql   # product_reports table
```

### References

- [Source: architecture.md#5-product-library-model] — Precision tiers, confidence badge
- [Source: epics.md#story-26-product-library-search] — AC (FR20, FR21, FR26, FR27, FR74, FR75)
- [Source: architecture.md#14-non-functional-requirements] — NFR-P2: 300ms autocomplete
- [Source: epics.md#ux-design-requirements] — UX-DR7: inline confidence badge

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
