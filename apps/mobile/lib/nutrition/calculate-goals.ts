import type { Objective } from '@nutri-lens/shared';
import type { UserGoals } from '@nutri-lens/shared';

interface GoalProfile {
  weightKg: number;
  heightCm: number;
  biologicalSex: 'M' | 'F';
  ageYears: number;
  objective: Objective;
}

type CalculatedGoals = Pick<UserGoals, 'dailyCalories' | 'dailyProteinG' | 'dailyCarbsG' | 'dailyFatG'>;

export function calculateGoals(profile: GoalProfile): CalculatedGoals {
  const { weightKg, heightCm, biologicalSex, ageYears, objective } = profile;

  const bmr =
    biologicalSex === 'M'
      ? 10 * weightKg + 6.25 * heightCm - 5 * ageYears + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * ageYears - 161;

  const dailyCalories = Math.round(bmr * 1.55);

  const proteinPerKg = objective === 'gain_muscle' || objective === 'athletic_performance' ? 1.8 : 1.6;
  const dailyProteinG = Math.round(proteinPerKg * weightKg);
  const dailyFatG = Math.round(1.0 * weightKg);

  const remainingCalories = Math.max(0, dailyCalories - dailyProteinG * 4 - dailyFatG * 9);
  const dailyCarbsG = Math.round(remainingCalories / 4);

  return { dailyCalories, dailyProteinG, dailyCarbsG, dailyFatG };
}
