import { CreateProductSchema, NutritionalTableSchema } from '../validators/product.schema';
import { LogConsumptionSchema } from '../validators/consumption.schema';
import { UpdateProfileSchema, SetGoalsSchema } from '../validators/user.schema';
import { ImportReceiptSchema } from '../validators/receipt.schema';

describe('Zod Validators', () => {
  describe('CreateProductSchema', () => {
    it('accepts a valid product', () => {
      const result = CreateProductSchema.safeParse({
        name: 'Arroz integral',
        ean: '7891234567890',
        brand: 'Camil',
      });
      expect(result.success).toBe(true);
    });

    it('rejects a product without name', () => {
      const result = CreateProductSchema.safeParse({ ean: '7891234567890' });
      expect(result.success).toBe(false);
    });
  });

  describe('NutritionalTableSchema', () => {
    it('accepts a valid nutritional table', () => {
      const result = NutritionalTableSchema.safeParse({
        source: 'manual',
        servingSizeG: 100,
        calories: 250,
        proteinG: 10,
        carbsG: 30,
        fatG: 8,
      });
      expect(result.success).toBe(true);
    });

    it('rejects invalid source', () => {
      const result = NutritionalTableSchema.safeParse({
        source: 'invalid_source',
        servingSizeG: 100,
        calories: 250,
        proteinG: 10,
        carbsG: 30,
        fatG: 8,
      });
      expect(result.success).toBe(false);
    });

    it('rejects negative calories', () => {
      const result = NutritionalTableSchema.safeParse({
        source: 'manual',
        servingSizeG: 100,
        calories: -10,
        proteinG: 10,
        carbsG: 30,
        fatG: 8,
      });
      expect(result.success).toBe(false);
    });
  });

  describe('LogConsumptionSchema', () => {
    const validSnapshot = {
      source: 'manual' as const,
      servingSizeG: 100,
      calories: 250,
      proteinG: 10,
      carbsG: 30,
      fatG: 8,
    };

    it('accepts log with productId and quantityG', () => {
      const result = LogConsumptionSchema.safeParse({
        productId: 'p-1',
        quantityG: 150,
        nutritionalSnapshot: validSnapshot,
      });
      expect(result.success).toBe(true);
    });

    it('accepts log with genericFood and quantityG', () => {
      const result = LogConsumptionSchema.safeParse({
        genericFood: 'Banana prata',
        quantityG: 120,
        nutritionalSnapshot: validSnapshot,
      });
      expect(result.success).toBe(true);
    });

    it('rejects log without quantityG', () => {
      const result = LogConsumptionSchema.safeParse({ productId: 'p-1' });
      expect(result.success).toBe(false);
    });

    it('rejects zero quantityG', () => {
      const result = LogConsumptionSchema.safeParse({
        productId: 'p-1',
        quantityG: 0,
      });
      expect(result.success).toBe(false);
    });
  });

  describe('UpdateProfileSchema', () => {
    it('accepts partial profile update', () => {
      const result = UpdateProfileSchema.safeParse({
        weightKg: 75,
        heightCm: 175,
      });
      expect(result.success).toBe(true);
    });

    it('accepts empty update (all fields optional)', () => {
      const result = UpdateProfileSchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it('rejects invalid biological_sex', () => {
      const result = UpdateProfileSchema.safeParse({ biologicalSex: 'X' });
      expect(result.success).toBe(false);
    });
  });

  describe('SetGoalsSchema', () => {
    it('accepts valid goals', () => {
      const result = SetGoalsSchema.safeParse({
        dailyCalories: 2000,
        dailyProteinG: 150,
        dailyCarbsG: 200,
        dailyFatG: 70,
        activeFrom: '2026-05-07',
      });
      expect(result.success).toBe(true);
    });

    it('rejects missing required macro fields', () => {
      const result = SetGoalsSchema.safeParse({
        dailyCalories: 2000,
      });
      expect(result.success).toBe(false);
    });

    it('rejects negative calorie goal', () => {
      const result = SetGoalsSchema.safeParse({
        dailyCalories: -100,
        dailyProteinG: 150,
        dailyCarbsG: 200,
        dailyFatG: 70,
      });
      expect(result.success).toBe(false);
    });
  });

  describe('ImportReceiptSchema', () => {
    it('accepts a valid NFC-e URL', () => {
      const result = ImportReceiptSchema.safeParse({
        nfceUrl: 'https://nfe.sefaz.sc.gov.br/consulta?q=12345',
      });
      expect(result.success).toBe(true);
    });

    it('rejects a non-URL string', () => {
      const result = ImportReceiptSchema.safeParse({
        nfceUrl: 'not-a-url',
      });
      expect(result.success).toBe(false);
    });

    it('rejects missing nfceUrl', () => {
      const result = ImportReceiptSchema.safeParse({});
      expect(result.success).toBe(false);
    });
  });
});
