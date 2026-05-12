export type Objective = 'lose_weight' | 'maintain' | 'gain_muscle' | 'athletic_performance';

export const OBJECTIVES: Objective[] = [
  'lose_weight',
  'maintain',
  'gain_muscle',
  'athletic_performance',
];

export const OBJECTIVE_LABELS: Record<Objective, string> = {
  lose_weight: 'Perder peso',
  maintain: 'Manter peso',
  gain_muscle: 'Ganhar músculo',
  athletic_performance: 'Performance atlética',
};
