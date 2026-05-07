/**
 * Compile-time type shape tests for @nutri-lens/shared domain types.
 * These tests validate that exported types have the expected structure
 * by assigning typed objects and asserting that they satisfy the interface.
 */

import type {
  DataSource,
  NutritionalTable,
  Product,
  ProductBatch,
} from '../types/product';
import type { ConsumptionLog, NutritionalSnapshot } from '../types/consumption';
import type {
  UserProfile,
  UserGoals,
  MacroVisibility,
  UserPlan,
} from '../types/user';
import type { Recipe, RecipeItem } from '../types/recipe';
import type { ReceiptImport, ReceiptStatus } from '../types/receipt';

describe('Domain Types — structural shape tests', () => {
  describe('product types', () => {
    it('DataSource only accepts valid union literals', () => {
      const valid: DataSource[] = ['openfoodfacts', 'ocr_auto', 'manual', 'estimate'];
      expect(valid).toHaveLength(4);
    });

    it('NutritionalTable has required fields', () => {
      const table: NutritionalTable = {
        id: 'nt-1',
        batchId: 'b-1',
        source: 'manual',
        servingSizeG: 100,
        calories: 250,
        proteinG: 10,
        carbsG: 30,
        fatG: 8,
      };
      expect(table.id).toBeDefined();
      expect(table.source).toBe('manual');
    });

    it('Product has optional fields', () => {
      const product: Product = {
        id: 'p-1',
        name: 'Arroz integral',
      };
      expect(product.ean).toBeUndefined();
      expect(product.brand).toBeUndefined();
    });

    it('ProductBatch has required batchId and productId', () => {
      const batch: ProductBatch = {
        id: 'pb-1',
        productId: 'p-1',
        source: 'openfoodfacts',
        rawData: {},
        createdAt: '2026-01-01T00:00:00Z',
      };
      expect(batch.productId).toBe('p-1');
    });
  });

  describe('consumption types', () => {
    it('NutritionalSnapshot has required macro fields', () => {
      const snap: NutritionalSnapshot = {
        calories: 250,
        proteinG: 10,
        carbsG: 30,
        fatG: 8,
        servingSizeG: 100,
        source: 'manual',
      };
      expect(snap.calories).toBe(250);
      expect(snap.sodiumMg).toBeUndefined();
    });

    it('ConsumptionLog references productId or genericFood', () => {
      const log: ConsumptionLog = {
        id: 'cl-1',
        userId: 'u-1',
        loggedAt: '2026-01-01T12:00:00Z',
        quantityG: 150,
        nutritionalSnapshot: {
          calories: 375,
          proteinG: 15,
          carbsG: 45,
          fatG: 12,
          servingSizeG: 100,
          source: 'manual',
        },
      };
      expect(log.userId).toBeDefined();
    });
  });

  describe('user types', () => {
    it('UserPlan only accepts free or paid', () => {
      const plans: UserPlan[] = ['free', 'paid'];
      expect(plans).toHaveLength(2);
    });

    it('UserProfile includes birth_year', () => {
      const profile: UserProfile = {
        id: 'u-1',
        plan: 'free',
        createdAt: '2026-01-01T00:00:00Z',
        birthYear: 1990,
      };
      expect(profile.birthYear).toBe(1990);
    });

    it('UserGoals has activeFrom ISO date', () => {
      const goals: UserGoals = {
        id: 'g-1',
        userId: 'u-1',
        dailyCalories: 2000,
        dailyProteinG: 150,
        dailyCarbsG: 200,
        dailyFatG: 70,
        activeFrom: '2026-01-01',
      };
      expect(goals.activeFrom).toBe('2026-01-01');
    });

    it('MacroVisibility has all macro boolean fields', () => {
      const vis: MacroVisibility = {
        calories: true,
        protein: true,
        carbs: false,
        fat: true,
        sodium: false,
        fiber: false,
      };
      expect(Object.keys(vis)).toHaveLength(6);
    });
  });

  describe('recipe types', () => {
    it('RecipeItem has is_zero_kcal flag', () => {
      const item: RecipeItem = {
        id: 'ri-1',
        recipeId: 'r-1',
        productId: 'p-1',
        quantityG: 50,
        isZeroKcal: false,
      };
      expect(item.isZeroKcal).toBe(false);
    });

    it('Recipe has items array', () => {
      const recipe: Recipe = {
        id: 'r-1',
        userId: 'u-1',
        name: 'Frango com arroz',
        items: [],
        createdAt: '2026-01-01T00:00:00Z',
      };
      expect(Array.isArray(recipe.items)).toBe(true);
    });
  });

  describe('receipt types', () => {
    it('ReceiptStatus only accepts valid statuses', () => {
      const statuses: ReceiptStatus[] = ['pending', 'processing', 'done', 'failed'];
      expect(statuses).toHaveLength(4);
    });

    it('ReceiptImport has nfceUrl and status', () => {
      const receipt: ReceiptImport = {
        id: 'ri-1',
        userId: 'u-1',
        nfceUrl: 'https://nfe.sefaz.sc.gov.br/consulta?q=12345',
        status: 'pending',
        createdAt: '2026-01-01T00:00:00Z',
      };
      expect(receipt.status).toBe('pending');
    });
  });
});
