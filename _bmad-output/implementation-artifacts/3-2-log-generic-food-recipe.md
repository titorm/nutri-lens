# Story 3.2: Log Generic Food & Recipe

Status: ready-for-dev

## Story

As a user,
I want to log a generic food (e.g., "rice") using library averages, or log a composite recipe,
so that I can track consumption even without an exact product match.

## Acceptance Criteria

1. Given the user searches for "rice" and no exact brand match is found, when a generic average exists in the library, then "Rice (average)" appears with a note: "Using average estimate. Add a product photo for precision." (FR31).
2. Given the user selects a composite recipe, when they log it, then the aggregated macro totals from all recipe ingredients are added to the daily log (FR32).

## Tasks / Subtasks

- [ ] Implement generic food average computation (AC: 1)
  - [ ] `ProductsService.getGenericAverage(foodName: string): Promise<NutritionalTable | null>`
  - [ ] Query: find all products WHERE `name ILIKE $1` AND `source IN ('openfoodfacts', 'ocr_auto')` (exclude manual)
  - [ ] Compute mean of: calories, protein_g, carbs_g, fat_g per 100g (normalized to 100g for averaging)
  - [ ] Returns virtual `NutritionalTable` with `source: 'generic_average'` (new DataSource value)
  - [ ] If < 2 verified entries: return null (not enough data for a reliable average)
- [ ] Surface generic average in search results (AC: 1)
  - [ ] `GET /api/v1/products/search` — if query returns < 3 exact matches, also check for generic average
  - [ ] Generic average item format: `{ name: 'Rice (average)', isGenericAverage: true, source: 'generic_average' }`
  - [ ] Mobile: show disclaimer inline: "Using average estimate. Add a product photo for precision." (UX-DR5)
- [ ] Implement recipe log (AC: 2)
  - [ ] `ConsumptionService.logRecipe(userId, recipeId, servings)`:
    1. Fetch recipe + all recipe_items with their nutritional_tables
    2. For each non-zero-kcal item: calculate macros proportional to quantity_g (using serving_size_g)
    3. Sum all item macros → aggregate `NutritionalSnapshot`
    4. INSERT single `consumption_logs` row with `product_id: null`, `generic_food: recipe.name`, `nutritional_snapshot: aggregated`
  - [ ] `POST /api/v1/consumption` — extend DTO to accept `recipeId?: string`
  - [ ] `is_zero_kcal` items: included in recipe_items list but their calories = 0 (already stored as zero in nutritional_table)
- [ ] Add `generic_average` to `DataSource` type (AC: 1)
  - [ ] `packages/shared/types/product.ts` — `type DataSource = 'openfoodfacts' | 'ocr_auto' | 'manual' | 'estimate' | 'generic_average'`
  - [ ] Source badge color for `generic_average`: yellow/amber (different from verified sources)
  - [ ] Never included in concordance/confidence badge computation

## Dev Notes

- **Generic average normalization — per 100g:**
  All nutritional_tables store per-serving values, but serving sizes vary. To compute an average, normalize everything to per-100g first:
  ```typescript
  const per100g = (value: number, serving_size_g: number) => (value / serving_size_g) * 100;
  // Average across all entries, then the final NutritionalTable uses serving_size_g = 100
  ```

- **Recipe macro aggregation — `is_zero_kcal` handling:**
  ```typescript
  for (const item of recipe.items) {
    if (item.is_zero_kcal) continue; // salt, spices — skip
    const factor = item.quantity_g / item.product.nutritional_table.serving_size_g;
    totalCalories += item.product.nutritional_table.calories * factor;
    // ... etc
  }
  ```

- **Recipe logging UX:** The user selects a recipe from their recipe list, then optionally adjusts the number of servings (default: 1). The impact preview (Story 3.1) should also work for recipe logs — pass `recipeId + servings` to `GET /consumption/preview`.

- **Generic average `source` badge:** Show "Average estimate" badge in amber/yellow (not the green "OCR" or blue "OpenFoodFacts"). Always show the disclaimer "Using average estimate" — never present it as precise.

- **DataSource enum update:** Adding `'generic_average'` to `DataSource` type in `packages/shared` will require updating any switch statements or exhaustive checks in both mobile and API code. Check for TypeScript errors after adding.

- **Dependencies:** Story 3.1 (LogConsumptionDto already defined), Story 4.1 (Recipe model — recipe_items and is_zero_kcal). Note: Story 4.1 creates recipes; Story 3.2 only reads them. The recipe UI is in Epic 4, but the consumption logging of recipes is here in Epic 3.

### Project Structure Notes

```
apps/api/src/
├── products/
│   └── products.service.ts    # + getGenericAverage()
└── consumption/
    └── consumption.service.ts # + logRecipe()

packages/shared/types/
└── product.ts                 # + 'generic_average' to DataSource
```

### References

- [Source: epics.md#story-32-log-generic-food-recipe] — AC (FR31, FR32)
- [Source: architecture.md#5-product-library-model] — Generic average logic
- [Source: architecture.md#6-consumption-tracking] — Consumption modes table

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
