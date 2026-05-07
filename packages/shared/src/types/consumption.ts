import type { DataSource } from './product';

export interface NutritionalSnapshot {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  sodiumMg?: number;
  fiberG?: number;
  servingSizeG: number;
  source: DataSource;
}

export interface ConsumptionLog {
  id: string;
  userId: string;
  productId?: string;
  genericFood?: string;
  quantityG: number;
  nutritionalSnapshot: NutritionalSnapshot;
  loggedAt: string;
  mealType?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}
