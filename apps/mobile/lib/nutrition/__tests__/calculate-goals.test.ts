import { calculateGoals } from '../calculate-goals';

describe('calculateGoals', () => {
  const maleMaintain = {
    weightKg: 80,
    heightCm: 180,
    biologicalSex: 'M' as const,
    ageYears: 30,
    objective: 'maintain' as const,
  };

  const femaleLoseWeight = {
    weightKg: 65,
    heightCm: 165,
    biologicalSex: 'F' as const,
    ageYears: 25,
    objective: 'lose_weight' as const,
  };

  it('calculates BMR using Mifflin-St Jeor for male', () => {
    // male BMR = 10*80 + 6.25*180 - 5*30 + 5 = 800 + 1125 - 150 + 5 = 1780
    // TDEE = 1780 * 1.55 = 2759
    const goals = calculateGoals(maleMaintain);
    expect(goals.dailyCalories).toBe(2759);
  });

  it('calculates BMR using Mifflin-St Jeor for female', () => {
    // female BMR = 10*65 + 6.25*165 - 5*25 - 161 = 650 + 1031.25 - 125 - 161 = 1395.25
    // TDEE = 1395.25 * 1.55 = 2162.6375 → rounded = 2163
    const goals = calculateGoals(femaleLoseWeight);
    expect(goals.dailyCalories).toBe(2163);
  });

  it('uses 1.6g/kg protein for maintain', () => {
    // protein = 1.6 * 80 = 128g
    const goals = calculateGoals(maleMaintain);
    expect(goals.dailyProteinG).toBe(128);
  });

  it('uses 1.6g/kg protein for lose_weight', () => {
    // protein = 1.6 * 65 = 104g
    const goals = calculateGoals(femaleLoseWeight);
    expect(goals.dailyProteinG).toBe(104);
  });

  it('uses 1.8g/kg protein for gain_muscle', () => {
    const goals = calculateGoals({ ...maleMaintain, objective: 'gain_muscle' });
    // protein = 1.8 * 80 = 144g
    expect(goals.dailyProteinG).toBe(144);
  });

  it('uses 1.8g/kg protein for athletic_performance', () => {
    const goals = calculateGoals({ ...maleMaintain, objective: 'athletic_performance' });
    // protein = 1.8 * 80 = 144g
    expect(goals.dailyProteinG).toBe(144);
  });

  it('calculates fat as 1.0g/kg', () => {
    // fat = 1.0 * 80 = 80g
    const goals = calculateGoals(maleMaintain);
    expect(goals.dailyFatG).toBe(80);
  });

  it('calculates carbs from remaining calories after protein and fat', () => {
    // protein cals = 128 * 4 = 512
    // fat cals = 80 * 9 = 720
    // remaining = 2759 - 512 - 720 = 1527
    // carbs = 1527 / 4 = 381.75 → rounded = 382
    const goals = calculateGoals(maleMaintain);
    expect(goals.dailyCarbsG).toBe(382);
  });

  it('returns all required goal fields', () => {
    const goals = calculateGoals(maleMaintain);
    expect(goals).toHaveProperty('dailyCalories');
    expect(goals).toHaveProperty('dailyProteinG');
    expect(goals).toHaveProperty('dailyCarbsG');
    expect(goals).toHaveProperty('dailyFatG');
  });

  it('never returns negative dailyCarbsG for extreme inputs', () => {
    // Very old + very low weight female: BMR could produce calories < protein+fat cals
    const goals = calculateGoals({
      weightKg: 30,
      heightCm: 140,
      biologicalSex: 'F',
      ageYears: 80,
      objective: 'gain_muscle',
    });
    expect(goals.dailyCarbsG).toBeGreaterThanOrEqual(0);
  });
});
