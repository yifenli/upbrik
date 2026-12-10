import type {
  CalibrationGrade,
  ReviewAssignment,
  ReviewStep,
} from './types';

export const REVIEW_STEP_ORDER: ReviewStep[] = [
  'self_review',
  'manager_review',
  'matrix_review',
  'calibration',
  'completed',
];

export const REVIEW_STEP_LABELS: Record<ReviewStep, string> = {
  self_review: '員工自評',
  manager_review: '直屬主管初評',
  matrix_review: '跨單位 PM 矩陣評核',
  calibration: '校準會議審議',
  completed: '已完成簽署',
};

export function calculateMatrixReviewScore(scores: {
  selfScore?: number;
  managerScore?: number;
  matrixScore?: number;
}): number {
  const { selfScore, managerScore, matrixScore } = scores;
  const entries: Array<{ score: number; weight: number }> = [];

  if (typeof matrixScore === 'number') {
    if (typeof selfScore === 'number') entries.push({ score: selfScore, weight: 0.1 });
    if (typeof managerScore === 'number') entries.push({ score: managerScore, weight: 0.6 });
    entries.push({ score: matrixScore, weight: 0.3 });
  } else {
    if (typeof selfScore === 'number') entries.push({ score: selfScore, weight: 0.15 });
    if (typeof managerScore === 'number') entries.push({ score: managerScore, weight: 0.85 });
  }

  const totalWeight = entries.reduce((sum, item) => sum + item.weight, 0);
  if (totalWeight === 0) return 0;

  const raw = entries.reduce((sum, item) => sum + (item.score * item.weight) / totalWeight, 0);
  return Math.round(raw * 100) / 100;
}

export function scoreToRecommendedGrade(score: number): CalibrationGrade {
  if (score >= 4.6) return 'S';
  if (score >= 4.1) return 'A';
  if (score >= 3.3) return 'B';
  if (score >= 2.5) return 'C';
  return 'D';
}

function formatLocalTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

export function extendReviewDueDate(
  assignment: ReviewAssignment,
  newDueDate: string,
  actorName: string,
  reason: string
): ReviewAssignment {
  return {
    ...assignment,
    dueDate: newDueDate,
    auditTrail: [
      ...assignment.auditTrail,
      {
        timestamp: formatLocalTimestamp(),
        actorName,
        action: 'EXTEND_DUE_DATE',
        detail: `展延截止日至 ${newDueDate}（原因：${reason || 'HR 維運調整'}）`,
      },
    ],
  };
}

export function reopenPreviousReviewStep(
  assignment: ReviewAssignment,
  actorName: string,
  reason: string
): ReviewAssignment {
  const idx = REVIEW_STEP_ORDER.indexOf(assignment.currentStep);
  if (idx <= 0) return assignment;

  let prevStep = REVIEW_STEP_ORDER[idx - 1];
  // Skip matrix_review if assignment has no matrix evaluator
  if (prevStep === 'matrix_review' && !assignment.matrixEvaluatorId) {
    prevStep = 'manager_review';
  }

  return {
    ...assignment,
    currentStep: prevStep,
    auditTrail: [
      ...assignment.auditTrail,
      {
        timestamp: formatLocalTimestamp(),
        actorName,
        action: 'REOPEN_STEP',
        detail: `退回至「${REVIEW_STEP_LABELS[prevStep]}」（原因：${reason || '補充評核說明'}）`,
      },
    ],
  };
}

export function addCoPlannerToReview(
  assignment: ReviewAssignment,
  coPlannerId: string,
  actorName: string
): ReviewAssignment {
  if (assignment.coPlannerIds.includes(coPlannerId)) {
    return assignment;
  }
  return {
    ...assignment,
    coPlannerIds: [...assignment.coPlannerIds, coPlannerId],
    auditTrail: [
      ...assignment.auditTrail,
      {
        timestamp: formatLocalTimestamp(),
        actorName,
        action: 'ADD_CO_PLANNER',
        detail: `新增共同規劃者（ID: ${coPlannerId}）`,
      },
    ],
  };
}

export interface CalibrationDistributionRow {
  grade: CalibrationGrade;
  count: number;
  actualPct: number;
  targetPct: number;
  variancePct: number;
}

export function calculateCalibrationDistribution(
  assignments: ReviewAssignment[],
  targetDistribution: Record<CalibrationGrade, number>
): CalibrationDistributionRow[] {
  const grades: CalibrationGrade[] = ['S', 'A', 'B', 'C', 'D'];
  const graded = assignments.filter((a) => Boolean(a.calibratedGrade));
  const total = graded.length;

  return grades.map((grade) => {
    const count = graded.filter((a) => a.calibratedGrade === grade).length;
    const actualPct = total > 0 ? Math.round((count / total) * 1000) / 10 : 0;
    const targetPct = targetDistribution[grade] ?? 0;
    const variancePct = Math.round((actualPct - targetPct) * 10) / 10;
    return { grade, count, actualPct, targetPct, variancePct };
  });
}

export const AI_COMMENT_TEMPLATES: Record<string, string[]> = {
  high: [
    '本季目標達成度表現突出，能主動預見跨部門瓶頸並提出系統化解法，建議下一階段擴大專案主導範疇並擔任團隊導師角色。',
    '在高品質交付核心 KPI 的同時，與跨單位 PM 協作極具信任感，展現高度當責精神與解決複雜問題的成熟度。',
  ],
  solid: [
    '整體表現穩定且符合職等期待，各項核心任務皆能如期交付；建議下季強化向上管理與跨語系／跨據點簡報影響力。',
    '具備紮實的專業執行力與團隊合作態度，若能進一步深化數據分析與自動化思維，將可有效放大個人產出槓桿。',
  ],
  growth: [
    '在核心工作交付節奏與跨單位對齊上仍有精進空間，建議透過個人發展計畫（IDP）安排專項實戰課程，並建立雙週 Check-In 追蹤機制。',
  ],
};
