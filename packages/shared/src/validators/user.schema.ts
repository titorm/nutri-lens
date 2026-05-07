import { z } from 'zod';

export const UpdateProfileSchema = z.object({
  weightKg: z.number().positive().optional(),
  heightCm: z.number().positive().optional(),
  biologicalSex: z.enum(['M', 'F']).optional(),
  birthYear: z.number().int().min(1900).max(new Date().getFullYear()).optional(),
});

export const SetGoalsSchema = z.object({
  dailyCalories: z.number().nonnegative(),
  dailyProteinG: z.number().nonnegative(),
  dailyCarbsG: z.number().nonnegative(),
  dailyFatG: z.number().nonnegative(),
  dailySodiumMg: z.number().nonnegative().optional(),
  dailyFiberG: z.number().nonnegative().optional(),
  activeFrom: z.string().date(),
});

export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
export type SetGoalsInput = z.infer<typeof SetGoalsSchema>;
