import type { Goal } from './types';

export interface GoalWeightValidation {
  isValid: boolean;
  totalWeight: number;
  delta: number;
}

export function validateGoalWeights(goals: Goal[]): GoalWeightValidation {
  const activeGoals = goals.filter((g) => g.approvalStatus !== 'rejected');
  const totalWeight = activeGoals.reduce((sum, g) => sum + g.weightPct, 0);
  return {
    isValid: totalWeight === 100,
    totalWeight,
    delta: totalWeight - 100,
  };
}

export function calculateWeightedGoalProgress(goals: Goal[]): number {
  const activeGoals = goals.filter((g) => g.approvalStatus !== 'rejected');
  const totalWeight = activeGoals.reduce((sum, g) => sum + g.weightPct, 0);
  if (totalWeight <= 0) return 0;

  const weightedSum = activeGoals.reduce(
    (sum, g) => sum + (g.progressPct * g.weightPct) / totalWeight,
    0
  );
  return Math.round(weightedSum * 10) / 10;
}
