import { z } from 'zod';
import { NutritionalTableSchema } from './product.schema';

export const LogConsumptionSchema = z.object({
  productId: z.string().optional(),
  genericFood: z.string().optional(),
  quantityG: z.number().positive(),
  nutritionalSnapshot: NutritionalTableSchema,
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack']).optional(),
  loggedAt: z.string().datetime().optional(),
});

export type LogConsumptionInput = z.infer<typeof LogConsumptionSchema>;
