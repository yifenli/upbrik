import { describe, expect, it } from 'vitest';
import { translate } from '../i18n';
import {
  evaluateDynamicAssignmentRule,
  buildNewEnrollmentsFromRule,
} from '../assignmentEngine';
import {
  validateGoalWeights,
  calculateWeightedGoalProgress,
} from '../goalsEngine';
import {
  calculateMatrixReviewScore,
  extendReviewDueDate,
  reopenPreviousReviewStep,
  addCoPlannerToReview,
  calculateCalibrationDistribution,
} from '../performanceEngine';
import { analyzeCompetencyGaps } from '../competencyEngine';
import { calculateComplianceSummary } from '../complianceEngine';
import type {
  AssignmentRule,
  Course,
  Enrollment,
  Goal,
  OrgUnit,
  ReviewAssignment,
  User,
  Competency,
  RoleCompetencyRequirement,
  UserCompetencyRating,
} from '../types';

const sampleOrgUnits: OrgUnit[] = [
  { id: 'div-root', type: 'division', code: 'HQ', name: '總部', parentId: null },
  { id: 'div-rd', type: 'division', code: 'RD', name: '研發處', parentId: 'div-root' },
  { id: 'div-rd-fe', type: 'division', code: 'RD-FE', name: '前端工程部', parentId: 'div-rd' },
  { id: 'div-sales', type: 'division', code: 'SALES', name: '業務處', parentId: 'div-root' },
];

const sampleUsers: User[] = [
  {
    id: 'u1',
    employeeNo: 'E001',
    name: '陳柏翰',
    englishName: 'Bo-Han Chen',
    email: 'bohan@woodsen.tw',
    avatarInitials: '陳',
    role: 'employee',
    companyId: 'co-tw',
    divisionId: 'div-rd-fe',
    positionId: 'pos-swe',
    gradeId: 'g-3',
    locationId: 'loc-tpe',
    managerId: 'u2',
    hireDate: '2026-11-25',
    uiLocale: 'zh-TW',
    preferredContentLocales: ['zh-TW', 'en'],
    status: 'active',
  },
  {
    id: 'u2',
    employeeNo: 'E002',
    name: '林怡君',
    englishName: 'Yi-Chun Lin',
    email: 'yichun@woodsen.tw',
    avatarInitials: '林',
    role: 'manager',
    companyId: 'co-tw',
    divisionId: 'div-rd',
    positionId: 'pos-em',
    gradeId: 'g-5',
    locationId: 'loc-tpe',
    managerId: null,
    hireDate: '2023-04-01',
    uiLocale: 'zh-TW',
    preferredContentLocales: ['zh-TW'],
    status: 'active',
  },
  {
    id: 'u3',
    employeeNo: 'E003',
    name: '佐藤健太',
    englishName: 'Kenta Sato',
    email: 'kenta@woodsen.jp',
    avatarInitials: '佐',
    role: 'employee',
    companyId: 'co-jp',
    divisionId: 'div-sales',
    positionId: 'pos-ae',
    gradeId: 'g-3',
    locationId: 'loc-tyo',
    managerId: null,
    hireDate: '2026-12-01',
    uiLocale: 'ja-JP',
    preferredContentLocales: ['ja-JP', 'en'],
    status: 'active',
  },
];

describe('1. i18n & Tenant Glossary Engine', () => {
  it('resolves native Asian locales accurately without CSOD mistranslations', () => {
    expect(translate('nav.performance', 'zh-TW')).toBe('績效評估');
    expect(translate('nav.performance', 'en')).toBe('Performance');
    expect(translate('nav.performance', 'ja-JP')).toBe('人事評価');
    expect(translate('nav.performance', 'zh-CN')).toBe('绩效评估');
  });

  it('overrides default labels with tenant custom glossary terms immediately', () => {
    const customGlossary = {
      'nav.performance': '年度考績評鑑',
      'term.manager': '課長／部門主管',
    };
    expect(translate('nav.performance', 'zh-TW', customGlossary)).toBe('年度考績評鑑');
    expect(translate('term.manager', 'en', customGlossary)).toBe('課長／部門主管');
  });

  it('falls back gracefully when a translation key is missing', () => {
    expect(translate('unknown.custom.key', 'zh-TW')).toBe('unknown.custom.key');
  });
});

describe('2. Dynamic Assignment Rule Engine', () => {
  it('matches child divisions recursively and filters by tenure days', () => {
    const rule: AssignmentRule = {
      id: 'r1',
      name: '研發新人資安必訓',
      courseId: 'c1',
      criteria: { divisionIds: ['div-rd'], maxTenureDays: 30 },
      dueInDays: 14,
      isDynamic: true,
      isActive: true,
      lastRunAt: '2026-12-01',
      assignedCount: 0,
    };

    const matched = evaluateDynamicAssignmentRule(rule, sampleUsers, sampleOrgUnits, '2026-12-09');
    expect(matched.map((u) => u.id)).toEqual(['u1']);
  });

  it('prevents duplicate enrollments idempotently when already assigned or completed', () => {
    const rule: AssignmentRule = {
      id: 'r1',
      name: '全體研發資安訓',
      courseId: 'c1',
      criteria: { divisionIds: ['div-rd'] },
      dueInDays: 30,
      isDynamic: true,
      isActive: true,
      lastRunAt: '2026-12-01',
      assignedCount: 0,
    };
    const existing: Enrollment[] = [
      {
        id: 'en1',
        userId: 'u1',
        courseId: 'c1',
        status: 'in_progress',
        progressPct: 50,
        assignedAt: '2026-12-01',
        dueDate: '2026-12-31',
      },
    ];
    const created = buildNewEnrollmentsFromRule(rule, sampleUsers, sampleOrgUnits, existing, '2026-12-09');
    expect(created).toHaveLength(1);
    expect(created[0].userId).toBe('u2');
    expect(created[0].dueDate).toBe('2027-01-08');
  });
});

describe('3. Goals Weight Validation & Weighted Progress Engine', () => {
  it('validates that active goals sum strictly to 100%', () => {
    const validGoals: Goal[] = [
      { id: 'g1', userId: 'u1', parentGoalId: null, cycleLabel: '2026 H2', framework: 'OKR', title: 'G1', metricTarget: '100%', weightPct: 60, progressPct: 80, approvalStatus: 'approved' },
      { id: 'g2', userId: 'u1', parentGoalId: null, cycleLabel: '2026 H2', framework: 'KPI', title: 'G2', metricTarget: '99.9%', weightPct: 40, progressPct: 50, approvalStatus: 'approved' },
    ];
    const invalidGoals: Goal[] = [
      { ...validGoals[0], weightPct: 50 },
      { ...validGoals[1], weightPct: 30 },
    ];

    expect(validateGoalWeights(validGoals)).toEqual({ isValid: true, totalWeight: 100, delta: 0 });
    expect(validateGoalWeights(invalidGoals)).toEqual({ isValid: false, totalWeight: 80, delta: -20 });
    expect(calculateWeightedGoalProgress(validGoals)).toBe(68);
  });
});

describe('4. Performance Review, Matrix Scoring, HR Rescue Ops & Calibration', () => {
  const baseAssignment: ReviewAssignment = {
    id: 'ra1',
    cycleId: 'cyc1',
    employeeId: 'u1',
    managerId: 'u2',
    matrixEvaluatorId: 'u3',
    coPlannerIds: [],
    currentStep: 'calibration',
    dueDate: '2026-12-20',
    selfScore: 4.0,
    managerScore: 4.5,
    matrixScore: 4.0,
    selfComment: '完成所有里程碑',
    managerComment: '表現優異',
    matrixComment: '跨單位配合順暢',
    auditTrail: [],
  };

  it('calculates normalized matrix weighted score (Self 10% / Manager 60% / Matrix PM 30%)', () => {
    expect(calculateMatrixReviewScore({ selfScore: 4.0, managerScore: 4.5, matrixScore: 4.0 })).toBe(4.3);
    // When no matrix evaluator exists, re-normalizes Manager 85% / Self 15%
    expect(calculateMatrixReviewScore({ selfScore: 4.0, managerScore: 4.6 })).toBe(4.51);
  });

  it('executes HR Rescue Operations cleanly with audit trail entries', () => {
    const extended = extendReviewDueDate(baseAssignment, '2026-12-31', 'HR Admin', '年度專案繁忙申請展延');
    expect(extended.dueDate).toBe('2026-12-31');
    expect(extended.auditTrail).toHaveLength(1);
    expect(extended.auditTrail[0].action).toBe('EXTEND_DUE_DATE');

    const reopened = reopenPreviousReviewStep(extended, 'HR Admin', '主管補充具體事例');
    expect(reopened.currentStep).toBe('matrix_review');
    expect(reopened.managerComment).toBe('表現優異'); // preserves existing comment
    expect(reopened.auditTrail[1].action).toBe('REOPEN_STEP');

    const withCoPlanner = addCoPlannerToReview(reopened, 'u9', 'HR Admin');
    expect(withCoPlanner.coPlannerIds).toEqual(['u9']);
    const dedup = addCoPlannerToReview(withCoPlanner, 'u9', 'HR Admin');
    expect(dedup.coPlannerIds).toEqual(['u9']);
  });

  it('computes calibration distribution vs target bell curve', () => {
    const assignments: ReviewAssignment[] = [
      { ...baseAssignment, id: '1', calibratedGrade: 'S' },
      { ...baseAssignment, id: '2', calibratedGrade: 'A' },
      { ...baseAssignment, id: '3', calibratedGrade: 'B' },
      { ...baseAssignment, id: '4', calibratedGrade: 'B' },
    ];
    const dist = calculateCalibrationDistribution(assignments, { S: 10, A: 20, B: 50, C: 15, D: 5 });
    const sRow = dist.find((d) => d.grade === 'S');
    const bRow = dist.find((d) => d.grade === 'B');
    expect(sRow?.actualPct).toBe(25);
    expect(sRow?.variancePct).toBe(15);
    expect(bRow?.actualPct).toBe(50);
    expect(bRow?.variancePct).toBe(0);
  });
});

describe('5. Competency Gap Analysis & Course Recommendation Engine', () => {
  it('identifies negative skill gaps sorted by severity and links relevant courses', () => {
    const competencies: Competency[] = [
      { id: 'comp-1', name: '跨文化溝通', category: 'core', description: '', scaleMax: 5 },
      { id: 'comp-2', name: '系統架構設計', category: 'functional', description: '', scaleMax: 5 },
    ];
    const reqs: RoleCompetencyRequirement[] = [
      { positionId: 'pos-swe', competencyId: 'comp-1', requiredLevel: 4 },
      { positionId: 'pos-swe', competencyId: 'comp-2', requiredLevel: 4 },
    ];
    const ratings: UserCompetencyRating[] = [
      { userId: 'u1', competencyId: 'comp-1', currentLevel: 3, assessedAt: '2026-12-01' },
      { userId: 'u1', competencyId: 'comp-2', currentLevel: 2, assessedAt: '2026-12-01' },
    ];
    const courses: Course[] = [
      { id: 'c-arch', code: 'ARCH-101', title: '高併發架構實戰', description: '', type: 'online', contentLocale: 'zh-TW', category: '技術', durationHours: 4, isStatutory: false, competencyIds: ['comp-2'], provider: '內訓' },
    ];

    const gaps = analyzeCompetencyGaps('u1', 'pos-swe', competencies, reqs, ratings, courses);
    expect(gaps[0].competency.id).toBe('comp-2'); // gap -2 comes before -1
    expect(gaps[0].gap).toBe(-2);
    expect(gaps[0].recommendedCourses.map((c) => c.id)).toEqual(['c-arch']);
  });
});

describe('6. Statutory Training Hours & TTQS Compliance Engine', () => {
  it('calculates fiscal year hours, compliance rate, and expiring certifications within 30 days', () => {
    const courses: Course[] = [
      { id: 'c1', code: 'SEC-01', title: '資安合規', description: '', type: 'certification', contentLocale: 'zh-TW', category: '合規', durationHours: 6, isStatutory: true, validityMonths: 12, competencyIds: [], provider: '內訓' },
      { id: 'c2', code: 'OSH-01', title: '職安衛', description: '', type: 'online', contentLocale: 'zh-TW', category: '合規', durationHours: 6, isStatutory: true, competencyIds: [], provider: '內訓' },
    ];
    const enrollments: Enrollment[] = [
      { id: 'e1', userId: 'u1', courseId: 'c1', status: 'completed', progressPct: 100, assignedAt: '2026-01-10', dueDate: '2026-02-10', completedAt: '2026-01-20', expiresAt: '2026-12-25', l1Rating: 4.8, l2PreScore: 60, l2PostScore: 92 },
      { id: 'e2', userId: 'u1', courseId: 'c2', status: 'completed', progressPct: 100, assignedAt: '2026-03-01', dueDate: '2026-04-01', completedAt: '2026-03-15', l1Rating: 4.5, l2PreScore: 70, l2PostScore: 95 },
      { id: 'e3', userId: 'u2', courseId: 'c1', status: 'overdue', progressPct: 20, assignedAt: '2026-05-01', dueDate: '2026-06-01' },
    ];

    const summary = calculateComplianceSummary([sampleUsers[0], sampleUsers[1]], courses, enrollments, 12, '2026-12-09');
    expect(summary.compliantUserCount).toBe(1);
    expect(summary.complianceRatePct).toBe(50);
    expect(summary.expiringSoonCount).toBe(1);
    expect(summary.avgL1Rating).toBe(4.7);
    expect(summary.avgL2GainPct).toBe(28.5);
  });
});
