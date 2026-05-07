import { z } from 'zod';

const DataSourceSchema = z.enum(['openfoodfacts', 'ocr_auto', 'manual', 'estimate']);

export const NutritionalTableSchema = z.object({
  source: DataSourceSchema,
  servingSizeG: z.number().positive(),
  calories: z.number().nonnegative(),
  proteinG: z.number().nonnegative(),
  carbsG: z.number().nonnegative(),
  fatG: z.number().nonnegative(),
  sodiumMg: z.number().nonnegative().optional(),
  fiberG: z.number().nonnegative().optional(),
});

export const CreateProductSchema = z.object({
  name: z.string().min(1),
  ean: z.string().optional(),
  brand: z.string().optional(),
  category: z.string().optional(),
  nutritionalTable: NutritionalTableSchema.optional(),
});

export type CreateProductInput = z.infer<typeof CreateProductSchema>;
export type NutritionalTableInput = z.infer<typeof NutritionalTableSchema>;
