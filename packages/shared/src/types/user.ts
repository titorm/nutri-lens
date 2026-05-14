export type UserPlan = 'free' | 'paid';

export interface UserProfile {
  id: string;
  weightKg?: number;
  heightCm?: number;
  biologicalSex?: 'M' | 'F';
  birthYear?: number;
  plan: UserPlan;
  createdAt: string;
  consentGrantedAt?: string;
  macroVisibility?: MacroVisibility;
}

export interface UserGoals {
  id: string;
  userId: string;
  dailyCalories: number;
  dailyProteinG: number;
  dailyCarbsG: number;
  dailyFatG: number;
  dailySodiumMg?: number;
  dailyFiberG?: number;
  activeFrom: string;
}

export interface MacroVisibility {
  calories: boolean;
  protein: boolean;
  carbs: boolean;
  fat: boolean;
  sodium: boolean;
  fiber: boolean;
}
