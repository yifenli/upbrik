import type {
  Competency,
  Course,
  RoleCompetencyRequirement,
  UserCompetencyRating,
} from './types';

export interface CompetencyGapResult {
  competency: Competency;
  requiredLevel: number;
  currentLevel: number;
  gap: number; // negative means skill gap
  recommendedCourses: Course[];
}

export function analyzeCompetencyGaps(
  userId: string,
  positionId: string,
  competencies: Competency[],
  requirements: RoleCompetencyRequirement[],
  ratings: UserCompetencyRating[],
  courses: Course[]
): CompetencyGapResult[] {
  const roleReqs = requirements.filter((r) => r.positionId === positionId);

  const results: CompetencyGapResult[] = [];
  for (const req of roleReqs) {
    const comp = competencies.find((c) => c.id === req.competencyId);
    if (!comp) continue;

    const rating = ratings.find(
      (r) => r.userId === userId && r.competencyId === req.competencyId
    );
    const currentLevel = rating?.currentLevel ?? 0;
    const gap = currentLevel - req.requiredLevel;
    const recommendedCourses = courses.filter((c) =>
      c.competencyIds.includes(comp.id)
    );

    results.push({
      competency: comp,
      requiredLevel: req.requiredLevel,
      currentLevel,
      gap,
      recommendedCourses,
    });
  }

  return results.sort((a, b) => a.gap - b.gap);
}
