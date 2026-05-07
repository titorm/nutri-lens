-- Migration: 001_initial_schema
-- Auth is managed by Supabase Auth (auth.users)

-- ─── user_profiles ─────────────────────────────────────────────────────────
CREATE TABLE user_profiles (
  id             uuid PRIMARY KEY REFERENCES auth.users,
  weight_kg      numeric,
  height_cm      numeric,
  biological_sex text CHECK (biological_sex IN ('M', 'F')),
  birth_year     integer,
  plan           text DEFAULT 'free' CHECK (plan IN ('free', 'paid')),
  created_at     timestamptz DEFAULT now()
);

-- ─── user_goals ────────────────────────────────────────────────────────────
CREATE TABLE user_goals (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid REFERENCES auth.users ON DELETE CASCADE,
  daily_calories  numeric NOT NULL,
  daily_protein_g numeric NOT NULL,
  daily_carbs_g   numeric NOT NULL,
  daily_fat_g     numeric NOT NULL,
  daily_sodium_mg numeric,
  daily_fiber_g   numeric,
  active_from     date NOT NULL DEFAULT current_date
);

-- ─── products ──────────────────────────────────────────────────────────────
CREATE TABLE products (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ean        text UNIQUE,
  name       text NOT NULL,
  brand      text,
  category   text,
  created_at timestamptz DEFAULT now()
);

-- ─── product_batches ───────────────────────────────────────────────────────
CREATE TABLE product_batches (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id      uuid REFERENCES products(id) ON DELETE CASCADE,
  lot_number      text,
  production_date date
);

-- ─── nutritional_tables ────────────────────────────────────────────────────
CREATE TABLE nutritional_tables (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id       uuid REFERENCES product_batches(id) ON DELETE CASCADE,
  source         text NOT NULL CHECK (source IN ('openfoodfacts', 'ocr_auto', 'manual')),
  serving_size_g numeric NOT NULL,
  calories       numeric NOT NULL,
  protein_g      numeric NOT NULL,
  carbs_g        numeric NOT NULL,
  fat_g          numeric NOT NULL,
  sodium_mg      numeric,
  fiber_g        numeric,
  contributed_by uuid REFERENCES auth.users,
  created_at     timestamptz DEFAULT now()
);

-- ─── consumption_logs ──────────────────────────────────────────────────────
CREATE TABLE consumption_logs (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id              uuid REFERENCES auth.users NOT NULL,
  logged_at            timestamptz NOT NULL DEFAULT now(),
  product_id           uuid REFERENCES products(id),
  generic_food         text,
  quantity_g           numeric NOT NULL,
  nutritional_snapshot jsonb NOT NULL CHECK (jsonb_typeof(nutritional_snapshot) = 'object')
);

-- ─── recipes ───────────────────────────────────────────────────────────────
CREATE TABLE recipes (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid REFERENCES auth.users NOT NULL,
  name       text NOT NULL,
  servings   integer DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

-- ─── recipe_items ──────────────────────────────────────────────────────────
CREATE TABLE recipe_items (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id   uuid REFERENCES recipes(id) ON DELETE CASCADE,
  product_id  uuid REFERENCES products(id),
  quantity_g  numeric NOT NULL,
  is_zero_kcal boolean DEFAULT false
);

-- ─── receipt_imports ───────────────────────────────────────────────────────
CREATE TABLE receipt_imports (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid REFERENCES auth.users NOT NULL,
  nfce_url         text NOT NULL,
  state            text NOT NULL DEFAULT 'SC',
  status           text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'done', 'failed')),
  products_found   integer DEFAULT 0,
  products_missing integer DEFAULT 0,
  created_at       timestamptz DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════════════════
-- RLS: Enable Row Level Security
-- ═══════════════════════════════════════════════════════════════════════════

-- User-scoped tables
ALTER TABLE user_profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_goals       ENABLE ROW LEVEL SECURITY;
ALTER TABLE consumption_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipes          ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_items     ENABLE ROW LEVEL SECURITY;
ALTER TABLE receipt_imports  ENABLE ROW LEVEL SECURITY;

-- Public read tables (RLS still enabled; write restricted to service_role)
ALTER TABLE products           ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_batches    ENABLE ROW LEVEL SECURITY;
ALTER TABLE nutritional_tables ENABLE ROW LEVEL SECURITY;

-- ═══════════════════════════════════════════════════════════════════════════
-- RLS Policies: user-scoped tables
-- ═══════════════════════════════════════════════════════════════════════════

CREATE POLICY "user_isolation" ON user_profiles
  FOR ALL TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "user_isolation" ON user_goals
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "user_isolation" ON consumption_logs
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "user_isolation" ON recipes
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- recipe_items: user can access items belonging to their own recipes
CREATE POLICY "user_isolation" ON recipe_items
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM recipes WHERE id = recipe_items.recipe_id AND user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM recipes WHERE id = recipe_items.recipe_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "user_isolation" ON receipt_imports
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ═══════════════════════════════════════════════════════════════════════════
-- RLS Policies: public read / service-role write tables
-- ═══════════════════════════════════════════════════════════════════════════

-- products: any authenticated user can read; only service_role can write
CREATE POLICY "public_read" ON products
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "service_role_write" ON products
  FOR INSERT TO authenticated
  WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "service_role_update" ON products
  FOR UPDATE TO authenticated
  USING (auth.role() = 'service_role');

CREATE POLICY "service_role_delete" ON products
  FOR DELETE TO authenticated
  USING (auth.role() = 'service_role');

-- product_batches: follows products access pattern
CREATE POLICY "public_read" ON product_batches
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "service_role_write" ON product_batches
  FOR INSERT TO authenticated
  WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "service_role_update" ON product_batches
  FOR UPDATE TO authenticated
  USING (auth.role() = 'service_role');

CREATE POLICY "service_role_delete" ON product_batches
  FOR DELETE TO authenticated
  USING (auth.role() = 'service_role');

-- nutritional_tables: public read; service_role or contributor can write
CREATE POLICY "public_read" ON nutritional_tables
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "service_role_or_contributor_write" ON nutritional_tables
  FOR INSERT TO authenticated
  WITH CHECK (
    (auth.role() = 'service_role') OR
    (contributed_by = auth.uid() AND source = 'manual')
  );

CREATE POLICY "service_role_or_contributor_update" ON nutritional_tables
  FOR UPDATE TO authenticated
  USING (
    (auth.role() = 'service_role') OR
    (contributed_by = auth.uid() AND source = 'manual')
  );

CREATE POLICY "service_role_delete" ON nutritional_tables
  FOR DELETE TO authenticated
  USING (auth.role() = 'service_role');
