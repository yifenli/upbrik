export type LocaleCode = 'zh-TW' | 'en' | 'zh-CN' | 'ja-JP';

export type UserRole = 'hr_admin' | 'manager' | 'employee';

export type OrgUnitType = 'company' | 'division' | 'position' | 'grade' | 'location';

export interface OrgUnit {
  id: string;
  type: OrgUnitType;
  code: string;
  name: string;
  parentId: string | null;
  defaultLocale?: LocaleCode;
}

export interface User {
  id: string;
  employeeNo: string;
  name: string;
  englishName: string;
  email: string;
  avatarInitials: string;
  role: UserRole;
  companyId: string;
  divisionId: string;
  positionId: string;
  gradeId: string;
  locationId: string;
  managerId: string | null;
  hireDate: string; // YYYY-MM-DD
  uiLocale: LocaleCode;
  preferredContentLocales: LocaleCode[];
  status: 'active' | 'on_leave';
}

export type CourseType = 'online' | 'ilt' | 'test' | 'certification' | 'curriculum';

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  description: string;
  type: CourseType;
  contentLocale: LocaleCode;
  category: string;
  durationHours: number;
  isStatutory: boolean;
  validityMonths?: number;
  passScore?: number;
  competencyIds: string[];
  provider: string;
  quiz?: QuizQuestion[];
}

export interface ILTSession {
  id: string;
  courseId: string;
  locatorCode: string;
  instructorName: string;
  locationName: string;
  date: string; // YYYY-MM-DD
  timeRange: string;
  capacity: number;
  enrolledUserIds: string[];
  checkedInUserIds: string[];
  qrToken: string;
  status: 'scheduled' | 'in_progress' | 'completed';
}

export interface AssignmentCriteria {
  divisionIds?: string[];
  locationIds?: string[];
  gradeIds?: string[];
  roleFilter?: UserRole[];
  maxTenureDays?: number;
}

export interface AssignmentRule {
  id: string;
  name: string;
  courseId: string;
  criteria: AssignmentCriteria;
  dueInDays: number;
  isDynamic: boolean;
  isActive: boolean;
  lastRunAt: string;
  assignedCount: number;
}

export type EnrollmentStatus = 'assigned' | 'in_progress' | 'completed' | 'overdue' | 'exempted';

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  sessionId?: string;
  ruleId?: string;
  status: EnrollmentStatus;
  progressPct: number;
  assignedAt: string;
  dueDate: string;
  completedAt?: string;
  expiresAt?: string;
  l1Rating?: number; // 1-5 Kirkpatrick Level 1
  l2PreScore?: number; // 0-100 Kirkpatrick Level 2
  l2PostScore?: number; // 0-100 Kirkpatrick Level 2
  checkedInViaQr?: boolean;
}

export interface ExternalTrainingRequest {
  id: string;
  userId: string;
  courseTitle: string;
  providerName: string;
  trainingDate: string;
  hours: number;
  estimatedCost: number;
  currency: 'TWD' | 'JPY' | 'USD' | 'VND';
  justification: string;
  status: 'pending' | 'approved' | 'rejected';
  approverId?: string;
  decidedAt?: string;
}

export interface Goal {
  id: string;
  userId: string;
  parentGoalId: string | null;
  cycleLabel: string;
  framework: 'OKR' | 'KPI';
  title: string;
  metricTarget: string;
  weightPct: number;
  progressPct: number;
  approvalStatus: 'draft' | 'pending' | 'approved' | 'rejected';
}

export type ReviewSectionType =
  | 'goal_rating'
  | 'competency_rating'
  | 'matrix_pm_eval'
  | 'open_questions'
  | 'evidence_upload'
  | 'idp_plan'
  | 'sign_off';

export interface ReviewSection {
  id: string;
  type: ReviewSectionType;
  title: string;
  description: string;
  weightPct: number;
  required: boolean;
  prompts?: string[];
}

export type ReviewTemplateCategory = 'annual' | 'mid_year' | 'probation' | 'pip' | 'promotion' | 'matrix_pm';

export interface ReviewTemplate {
  id: string;
  name: string;
  category: ReviewTemplateCategory;
  version: string;
  sections: ReviewSection[];
  updatedAt: string;
}

export type ReviewStep = 'self_review' | 'manager_review' | 'matrix_review' | 'calibration' | 'completed';

export type CalibrationGrade = 'S' | 'A' | 'B' | 'C' | 'D';

export interface ReviewAuditEntry {
  timestamp: string;
  actorName: string;
  action: string;
  detail: string;
}

export interface ReviewAssignment {
  id: string;
  cycleId: string;
  employeeId: string;
  managerId: string;
  matrixEvaluatorId?: string;
  coPlannerIds: string[];
  currentStep: ReviewStep;
  dueDate: string;
  selfScore?: number;
  managerScore?: number;
  matrixScore?: number;
  finalScore?: number;
  calibratedGrade?: CalibrationGrade;
  selfComment: string;
  managerComment: string;
  matrixComment: string;
  evidenceNote?: string;
  auditTrail: ReviewAuditEntry[];
}

export interface ReviewCycle {
  id: string;
  name: string;
  templateId: string;
  startDate: string;
  dueDate: string;
  targetDistribution: Record<CalibrationGrade, number>;
  status: 'draft' | 'active' | 'calibrating' | 'closed';
}

export interface Competency {
  id: string;
  name: string;
  category: 'core' | 'leadership' | 'functional';
  description: string;
  scaleMax: number;
}

export interface RoleCompetencyRequirement {
  positionId: string;
  competencyId: string;
  requiredLevel: number;
}

export interface UserCompetencyRating {
  userId: string;
  competencyId: string;
  currentLevel: number;
  assessedAt: string;
}

export interface IDPItem {
  id: string;
  userId: string;
  competencyId?: string;
  linkedCourseId?: string;
  title: string;
  actionPlan: string;
  dueDate: string;
  status: 'planned' | 'in_progress' | 'completed';
}

export interface NotificationChannelConfig {
  id: 'email' | 'line' | 'teams';
  label: string;
  enabled: boolean;
  webhookHint: string;
  templatePreview: string;
  lastSentCount: number;
}

export interface TenantConfig {
  id: string;
  name: string;
  slug: string;
  fiscalYearStartMonth: number;
  annualStatutoryHours: number;
  customGlossary: Record<string, string>;
}
