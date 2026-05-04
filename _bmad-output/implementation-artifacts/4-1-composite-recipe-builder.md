# Story 4.1: Composite Recipe Builder

Status: ready-for-dev

## Story

As a user,
I want to create a composite recipe with ingredients and quantities,
so that I can log multi-ingredient meals as a single entry repeatedly.

## Acceptance Criteria

1. Given the user creates a new recipe, when they add ingredients (products from library) with quantities in grams or ml, then the recipe's aggregated nutritional profile is calculated and displayed (FR24).
2. Given the user adds a seasoning or zero-calorie addition (e.g., salt), when it is marked as a zero-kcal addition, then it is saved as metadata on the recipe item and does NOT affect caloric calculation (FR25).
3. Given the recipe is saved, when the user views their recipes list, then the recipe appears with its name, number of servings, and total macro summary.

## Tasks / Subtasks

- [ ] Implement recipe CRUD endpoints (AC: 1, 3)
  - [ ] `POST /api/v1/recipes` — DTO: `{ name: string, servings: number, items: RecipeItemDto[] }`
    - `RecipeItemDto`: `{ productId: string, quantityG: number, isZeroKcal?: boolean }`
  - [ ] `GET /api/v1/recipes` — returns user's recipes list with aggregated macro summary per recipe
  - [ ] `GET /api/v1/recipes/:id` — returns full recipe with items + nutritional breakdown
  - [ ] `PUT /api/v1/recipes/:id` — full update (replace all items)
  - [ ] `DELETE /api/v1/recipes/:id` — cascades to recipe_items via FK
- [ ] Implement `RecipesService.computeMacros(items)` (AC: 1, 2)
  - [ ] For each item where `is_zero_kcal = false`:
    ```typescript
    const factor = item.quantity_g / nutritionalTable.serving_size_g;
    totalCalories += nutritionalTable.calories * factor;
    totalProteinG += nutritionalTable.protein_g * factor;
    totalCarbsG += nutritionalTable.carbs_g * factor;
    totalFatG += nutritionalTable.fat_g * factor;
    ```
  - [ ] `is_zero_kcal = true` items: stored in `recipe_items` but excluded from calculation
  - [ ] Returns `RecipeMacroSummary`: `{ calories, protein_g, carbs_g, fat_g, per_serving: MacroTotals }`
  - [ ] `per_serving = total / servings` (for display when user logs 1 serving vs 2 etc.)
- [ ] Implement recipe list screen (AC: 3)
  - [ ] `apps/mobile/app/(app)/recipes/index.tsx` — list of user's recipes
  - [ ] Each card: recipe name + servings count + total macros summary (per serving)
  - [ ] FAB: "Create new recipe" → navigate to builder screen
  - [ ] React Query: `useQuery(['recipes'])` with `staleTime: 300_000`
- [ ] Implement recipe builder screen (AC: 1, 2)
  - [ ] `apps/mobile/app/(app)/recipes/new.tsx` (and `[id]/edit.tsx` for editing)
  - [ ] Fields: Recipe name (required), Servings (default 1)
  - [ ] Ingredient list: search products (reuse `ProductSearch` component from Story 2.6)
  - [ ] Each ingredient row: product name + quantity input (g) + "Zero-kcal" toggle checkbox
  - [ ] Live macro preview: updates as ingredients are added/modified
  - [ ] Minimum 2 ingredients validation
- [ ] Implement zero-kcal toggle UX (AC: 2)
  - [ ] Toggle labeled: "Seasoning / Zero-kcal addition (salt, spices...)"
  - [ ] When toggled: ingredient still shows in recipe but contribution to macros = 0
  - [ ] Visual indicator on zero-kcal items: strikethrough calories or "0 kcal" badge

## Dev Notes

- **`is_zero_kcal` semantic:** This flag does NOT mean the product has zero calories in its nutritional table. It means the user is using it as a seasoning/additive and choosing not to count its calories. The stored `nutritional_table` data remains unchanged. The recipe service simply skips macro aggregation for items with `is_zero_kcal = true`.

- **`per_serving` calculation:** When displaying the recipe in the consumption log flow (Story 3.2), the user selects how many servings to log. `per_serving` macros × number of servings = logged amount. Store `servings` on the recipe (default 1).

- **Recipe list query with macros:** The `GET /recipes` list endpoint should return pre-computed macro summaries to avoid N+1 queries. Use a single query with JOINs:
  ```sql
  SELECT r.*, 
    SUM(CASE WHEN ri.is_zero_kcal = false THEN (nt.calories * ri.quantity_g / nt.serving_size_g) ELSE 0 END) AS total_calories,
    -- ... similar for protein, carbs, fat
  FROM recipes r
  LEFT JOIN recipe_items ri ON ri.recipe_id = r.id
  LEFT JOIN product_batches pb ON pb.product_id = ri.product_id
  LEFT JOIN nutritional_tables nt ON nt.batch_id = pb.id
  WHERE r.user_id = $1
  GROUP BY r.id
  ORDER BY r.created_at DESC
  ```

- **`PUT /recipes/:id` replaces all items:** Delete all existing `recipe_items` for the recipe, then re-insert. Use a transaction to ensure atomicity:
  ```typescript
  await supabase.rpc('replace_recipe_items', { recipe_id, items });
  ```
  Or use service role client with sequential operations.

- **`ProductSearch` reuse:** The ingredient search in the recipe builder reuses the same `ProductSearch` component from Story 2.6. Pass `onSelect(product)` callback — when product is selected, add it to the ingredient list with a default quantity of 100g.

- **Recipe → consumption flow:** Story 3.2 already handles logging a recipe. The `recipeId` is passed to `POST /consumption`. `ConsumptionService.logRecipe()` calls `RecipesService.computeMacros()` to get the aggregate snapshot.

- **Dependencies:** Story 1.4 (recipes + recipe_items tables), Story 2.6 (ProductSearch component), Story 3.2 (recipe logging references recipe macros).

### Project Structure Notes

```
apps/api/src/recipes/
├── recipes.module.ts
├── recipes.controller.ts    # CRUD endpoints
├── recipes.service.ts       # computeMacros(), business logic
└── recipes.repository.ts    # DB queries with JOIN aggregation

apps/mobile/app/(app)/recipes/
├── index.tsx                # Recipe list
├── new.tsx                  # Create recipe
└── [id]/
    ├── index.tsx            # Recipe detail
    └── edit.tsx             # Edit recipe
```

### References

- [Source: epics.md#story-41-composite-recipe-builder] — AC (FR23, FR24, FR25)
- [Source: architecture.md#12-data-model] — recipes + recipe_items schema
- [Source: architecture.md#6-2-consumption-entry-modes] — Composite recipe mode

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
