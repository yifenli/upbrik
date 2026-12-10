import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AssignmentRule,
  CalibrationGrade,
  Competency,
  Course,
  Enrollment,
  ExternalTrainingRequest,
  Goal,
  IDPItem,
  ILTSession,
  LocaleCode,
  NotificationChannelConfig,
  OrgUnit,
  ReviewAssignment,
  ReviewCycle,
  ReviewSection,
  ReviewTemplate,
  RoleCompetencyRequirement,
  TenantConfig,
  User,
  UserCompetencyRating,
  UserRole,
} from '../domain/types';
import {
  INITIAL_ASSIGNMENT_RULES,
  INITIAL_COMPETENCIES,
  INITIAL_COURSES,
  INITIAL_CYCLES,
  INITIAL_ENROLLMENTS,
  INITIAL_EXTERNAL_REQUESTS,
  INITIAL_GOALS,
  INITIAL_IDP_ITEMS,
  INITIAL_ILT_SESSIONS,
  INITIAL_NOTIFICATION_CHANNELS,
  INITIAL_ORG_UNITS,
  INITIAL_REVIEW_ASSIGNMENTS,
  INITIAL_ROLE_REQS,
  INITIAL_TEMPLATES,
  INITIAL_TENANT,
  INITIAL_USER_COMPETENCIES,
  INITIAL_USERS,
  TODAY_ISO,
} from '../data/seedData';
import { addDays, buildNewEnrollmentsFromRule } from '../domain/assignmentEngine';
import {
  addCoPlannerToReview,
  calculateMatrixReviewScore,
  extendReviewDueDate,
  reopenPreviousReviewStep,
  scoreToRecommendedGrade,
} from '../domain/performanceEngine';

export interface ToastMessage {
  id: string;
  tone: 'success' | 'info' | 'warning';
  text: string;
}

interface UpbrikState {
  // Active Session Context
  currentRole: UserRole;
  currentUserId: string;
  uiLocale: LocaleCode;
  contentLocaleFilter: LocaleCode | 'all';
  toasts: ToastMessage[];

  // Domain Data
  tenant: TenantConfig;
  orgUnits: OrgUnit[];
  users: User[];
  courses: Course[];
  iltSessions: ILTSession[];
  assignmentRules: AssignmentRule[];
  enrollments: Enrollment[];
  externalRequests: ExternalTrainingRequest[];
  goals: Goal[];
  reviewTemplates: ReviewTemplate[];
  reviewCycles: ReviewCycle[];
  reviewAssignments: ReviewAssignment[];
  competencies: Competency[];
  roleRequirements: RoleCompetencyRequirement[];
  userCompetencies: UserCompetencyRating[];
  idpItems: IDPItem[];
  notificationChannels: NotificationChannelConfig[];

  // Session Actions
  switchRole: (role: UserRole) => void;
  setUiLocale: (locale: LocaleCode) => void;
  setContentLocaleFilter: (locale: LocaleCode | 'all') => void;
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;

  // Module 1: Org & Localization
  updateGlossaryTerm: (key: string, value: string) => void;
  resetGlossary: () => void;
  addOrgUnit: (unit: Omit<OrgUnit, 'id'>) => void;
  addUser: (user: Omit<User, 'id' | 'avatarInitials'>) => void;

  // Module 2: Learning (LMS + ILT + Dynamic Rules + External Training)
  addCourse: (course: Omit<Course, 'id'>) => void;
  enrollUserInCourse: (userId: string, courseId: string, dueInDays?: number) => void;
  completeCourseWithEvaluation: (
    enrollmentId: string,
    payload: { l1Rating: number; l2PostScore?: number }
  ) => void;
  addAssignmentRule: (rule: Omit<AssignmentRule, 'id' | 'lastRunAt' | 'assignedCount'>) => void;
  runAssignmentRuleNow: (ruleId: string) => number;
  checkInIltSession: (sessionId: string, userId: string) => void;
  createExternalTrainingRequest: (
    req: Omit<ExternalTrainingRequest, 'id' | 'status'>
  ) => void;
  decideExternalTrainingRequest: (requestId: string, decision: 'approved' | 'rejected') => void;

  // Module 3: Performance (Goals + Modular Form Builder + Review Flow + HR Rescue + Calibration)
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoalProgress: (goalId: string, progressPct: number) => void;
  approveGoal: (goalId: string, status: 'approved' | 'rejected') => void;
  updateTemplateSections: (templateId: string, sections: ReviewSection[]) => void;
  submitReviewStep: (
    assignmentId: string,
    payload: {
      score: number;
      comment: string;
      stepType: 'self' | 'manager' | 'matrix';
    }
  ) => void;
  hrExtendDueDate: (assignmentId: string, newDueDate: string, reason: string) => void;
  hrReopenPreviousStep: (assignmentId: string, reason: string) => void;
  hrAddCoPlanner: (assignmentId: string, coPlannerId: string) => void;
  setCalibratedGrade: (assignmentId: string, grade: CalibrationGrade) => void;
  finalizeCalibration: (assignmentId: string) => void;

  // Module 4: Competencies & IDP
  addIdpFromCompetencyGap: (payload: {
    userId: string;
    competencyId: string;
    courseId?: string;
    title: string;
    actionPlan: string;
  }) => void;
  toggleIdpStatus: (idpId: string) => void;

  // Module 5: Notifications & Integrations
  toggleNotificationChannel: (channelId: NotificationChannelConfig['id']) => void;
  simulateSendReminder: (channelId: NotificationChannelConfig['id'], contextLabel: string) => void;
}

const ROLE_DEFAULT_USER: Record<UserRole, string> = {
  hr_admin: 'u-hr',
  manager: 'u-mgr',
  employee: 'u-emp1',
};

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useUpbrikStore = create<UpbrikState>()(
  persist(
    (set, get) => ({
      currentRole: 'hr_admin',
      currentUserId: 'u-hr',
      uiLocale: 'zh-TW',
      contentLocaleFilter: 'all',
      toasts: [],

      tenant: INITIAL_TENANT,
      orgUnits: INITIAL_ORG_UNITS,
      users: INITIAL_USERS,
      courses: INITIAL_COURSES,
      iltSessions: INITIAL_ILT_SESSIONS,
      assignmentRules: INITIAL_ASSIGNMENT_RULES,
      enrollments: INITIAL_ENROLLMENTS,
      externalRequests: INITIAL_EXTERNAL_REQUESTS,
      goals: INITIAL_GOALS,
      reviewTemplates: INITIAL_TEMPLATES,
      reviewCycles: INITIAL_CYCLES,
      reviewAssignments: INITIAL_REVIEW_ASSIGNMENTS,
      competencies: INITIAL_COMPETENCIES,
      roleRequirements: INITIAL_ROLE_REQS,
      userCompetencies: INITIAL_USER_COMPETENCIES,
      idpItems: INITIAL_IDP_ITEMS,
      notificationChannels: INITIAL_NOTIFICATION_CHANNELS,

      switchRole: (role) => {
        const userId = ROLE_DEFAULT_USER[role];
        const user = get().users.find((u) => u.id === userId);
        set({ currentRole: role, currentUserId: userId });
        get().pushToast(
          `已切換體驗身分：${user?.name ?? role}（${
            role === 'hr_admin' ? 'HR 管理員' : role === 'manager' ? '部門主管' : '一般員工'
          }）`,
          'info'
        );
      },

      setUiLocale: (locale) => set({ uiLocale: locale }),
      setContentLocaleFilter: (locale) => set({ contentLocaleFilter: locale }),

      pushToast: (text, tone = 'success') => {
        const id = makeId('toast');
        set((state) => ({ toasts: [...state.toasts.slice(-3), { id, tone, text }] }));
        setTimeout(() => {
          set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
        }, 4200);
      },

      dismissToast: (id) =>
        set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

      resetDemoData: () => {
        set({
          tenant: INITIAL_TENANT,
          orgUnits: INITIAL_ORG_UNITS,
          users: INITIAL_USERS,
          courses: INITIAL_COURSES,
          iltSessions: INITIAL_ILT_SESSIONS,
          assignmentRules: INITIAL_ASSIGNMENT_RULES,
          enrollments: INITIAL_ENROLLMENTS,
          externalRequests: INITIAL_EXTERNAL_REQUESTS,
          goals: INITIAL_GOALS,
          reviewTemplates: INITIAL_TEMPLATES,
          reviewCycles: INITIAL_CYCLES,
          reviewAssignments: INITIAL_REVIEW_ASSIGNMENTS,
          competencies: INITIAL_COMPETENCIES,
          roleRequirements: INITIAL_ROLE_REQS,
          userCompetencies: INITIAL_USER_COMPETENCIES,
          idpItems: INITIAL_IDP_ITEMS,
          notificationChannels: INITIAL_NOTIFICATION_CHANNELS,
          uiLocale: 'zh-TW',
          contentLocaleFilter: 'all',
        });
        get().pushToast('已重設木森科技完整示範資料', 'info');
      },

      updateGlossaryTerm: (key, value) => {
        set((state) => ({
          tenant: {
            ...state.tenant,
            customGlossary: {
              ...state.tenant.customGlossary,
              [key]: value,
            },
          },
        }));
      },

      resetGlossary: () => {
        set((state) => ({
          tenant: { ...state.tenant, customGlossary: {} },
        }));
        get().pushToast('已恢復原廠亞洲多語標準術語', 'info');
      },

      addOrgUnit: (unit) => {
        const created: OrgUnit = { ...unit, id: makeId('ou') };
        set((state) => ({ orgUnits: [...state.orgUnits, created] }));
        get().pushToast(`已新增組織單位「${created.name}」`);
      },

      addUser: (user) => {
        const created: User = {
          ...user,
          id: makeId('u'),
          avatarInitials: user.name.slice(0, 1).toUpperCase(),
        };
        set((state) => ({ users: [...state.users, created] }));
        get().pushToast(`已建立員工「${created.name}」（${created.employeeNo}）`);
      },

      addCourse: (course) => {
        const created: Course = { ...course, id: makeId('c') };
        set((state) => ({ courses: [created, ...state.courses] }));
        get().pushToast(`已上架新課程「${created.title}」`);
      },

      enrollUserInCourse: (userId, courseId, dueInDays = 30) => {
        const exists = get().enrollments.some(
          (e) => e.userId === userId && e.courseId === courseId && e.status !== 'overdue'
        );
        if (exists) {
          get().pushToast('該員工已在課程學習清單中', 'info');
          return;
        }
        const created: Enrollment = {
          id: makeId('en'),
          userId,
          courseId,
          status: 'assigned',
          progressPct: 0,
          assignedAt: TODAY_ISO,
          dueDate: addDays(TODAY_ISO, dueInDays),
        };
        set((state) => ({ enrollments: [created, ...state.enrollments] }));
        get().pushToast('已成功加入學習清單並指派期限');
      },

      completeCourseWithEvaluation: (enrollmentId, { l1Rating, l2PostScore }) => {
        set((state) => ({
          enrollments: state.enrollments.map((en) => {
            if (en.id !== enrollmentId) return en;
            const course = state.courses.find((c) => c.id === en.courseId);
            const expiresAt = course?.validityMonths
              ? addDays(TODAY_ISO, course.validityMonths * 30)
              : en.expiresAt;
            return {
              ...en,
              status: 'completed',
              progressPct: 100,
              completedAt: TODAY_ISO,
              expiresAt,
              l1Rating,
              l2PreScore: en.l2PreScore ?? 65,
              l2PostScore: l2PostScore ?? en.l2PostScore ?? 92,
            };
          }),
        }));
        get().pushToast('恭喜完成課程！學習時數與 L1/L2 成效已即時寫入合規報表');
      },

      addAssignmentRule: (rule) => {
        const created: AssignmentRule = {
          ...rule,
          id: makeId('rule'),
          lastRunAt: TODAY_ISO,
          assignedCount: 0,
        };
        set((state) => ({ assignmentRules: [created, ...state.assignmentRules] }));
        get().pushToast(`已建立動態派訓規則「${created.name}」`);
      },

      runAssignmentRuleNow: (ruleId) => {
        const state = get();
        const rule = state.assignmentRules.find((r) => r.id === ruleId);
        if (!rule) return 0;

        const created = buildNewEnrollmentsFromRule(
          rule,
          state.users,
          state.orgUnits,
          state.enrollments,
          TODAY_ISO
        );

        set((prev) => ({
          enrollments: [...created, ...prev.enrollments],
          assignmentRules: prev.assignmentRules.map((r) =>
            r.id === ruleId
              ? {
                  ...r,
                  lastRunAt: TODAY_ISO,
                  assignedCount: r.assignedCount + created.length,
                }
              : r
          ),
        }));

        if (created.length > 0) {
          get().pushToast(`規則執行完成：已自動指派給 ${created.length} 位新符合資格員工`);
        } else {
          get().pushToast('規則檢查完成：所有符合條件員工皆已派訓（冪等防重複）', 'info');
        }
        return created.length;
      },

      checkInIltSession: (sessionId, userId) => {
        const session = get().iltSessions.find((s) => s.id === sessionId);
        if (!session) return;
        const already = session.checkedInUserIds.includes(userId);
        if (already) {
          get().pushToast('此員工已完成 QR Code 報到', 'info');
          return;
        }
        set((state) => ({
          iltSessions: state.iltSessions.map((s) =>
            s.id === sessionId
              ? {
                  ...s,
                  enrolledUserIds: s.enrolledUserIds.includes(userId)
                    ? s.enrolledUserIds
                    : [...s.enrolledUserIds, userId],
                  checkedInUserIds: [...s.checkedInUserIds, userId],
                }
              : s
          ),
          enrollments: state.enrollments.some(
            (e) => e.userId === userId && e.courseId === session.courseId
          )
            ? state.enrollments.map((e) =>
                e.userId === userId && e.courseId === session.courseId
                  ? {
                      ...e,
                      status: 'completed',
                      progressPct: 100,
                      completedAt: TODAY_ISO,
                      checkedInViaQr: true,
                    }
                  : e
              )
            : [
                {
                  id: makeId('en-ilt'),
                  userId,
                  courseId: session.courseId,
                  sessionId: session.id,
                  status: 'completed',
                  progressPct: 100,
                  assignedAt: TODAY_ISO,
                  dueDate: session.date,
                  completedAt: TODAY_ISO,
                  checkedInViaQr: true,
                },
                ...state.enrollments,
              ],
        }));
        get().pushToast('QR Code 實體課簽到成功！已同步登錄訓練時數');
      },

      createExternalTrainingRequest: (req) => {
        const created: ExternalTrainingRequest = {
          ...req,
          id: makeId('ext'),
          status: 'pending',
        };
        set((state) => ({ externalRequests: [created, ...state.externalRequests] }));
        get().pushToast(`已提交外訓申請「${created.courseTitle}」，等待主管簽核`);
      },

      decideExternalTrainingRequest: (requestId, decision) => {
        const approverId = get().currentUserId;
        set((state) => ({
          externalRequests: state.externalRequests.map((r) =>
            r.id === requestId
              ? { ...r, status: decision, approverId, decidedAt: TODAY_ISO }
              : r
          ),
        }));
        get().pushToast(
          decision === 'approved' ? '已核准外訓申請與預算補助' : '已退回外訓申請',
          decision === 'approved' ? 'success' : 'warning'
        );
      },

      addGoal: (goal) => {
        const created: Goal = { ...goal, id: makeId('goal') };
        set((state) => ({ goals: [...state.goals, created] }));
        get().pushToast(`已新增目標「${created.title}」`);
      },

      updateGoalProgress: (goalId, progressPct) => {
        set((state) => ({
          goals: state.goals.map((g) => (g.id === goalId ? { ...g, progressPct } : g)),
        }));
      },

      approveGoal: (goalId, status) => {
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === goalId ? { ...g, approvalStatus: status } : g
          ),
        }));
        get().pushToast(status === 'approved' ? '已核准此目標' : '已退回目標請員工調整');
      },

      updateTemplateSections: (templateId, sections) => {
        set((state) => ({
          reviewTemplates: state.reviewTemplates.map((tpl) => {
            if (tpl.id !== templateId) return tpl;
            const minor = Number(tpl.version.replace('v', '').split('.')[1] ?? 0) + 1;
            const major = tpl.version.replace('v', '').split('.')[0] ?? '1';
            return {
              ...tpl,
              sections,
              version: `v${major}.${minor}`,
              updatedAt: TODAY_ISO,
            };
          }),
        }));
        get().pushToast('積木表單結構已儲存並自動遞增版本號');
      },

      submitReviewStep: (assignmentId, { score, comment, stepType }) => {
        const actor = get().users.find((u) => u.id === get().currentUserId)?.name ?? '系統';
        set((state) => ({
          reviewAssignments: state.reviewAssignments.map((ra) => {
            if (ra.id !== assignmentId) return ra;
            const nextSelf = stepType === 'self' ? score : ra.selfScore;
            const nextMgr = stepType === 'manager' ? score : ra.managerScore;
            const nextMatrix = stepType === 'matrix' ? score : ra.matrixScore;
            const finalScore = calculateMatrixReviewScore({
              selfScore: nextSelf,
              managerScore: nextMgr,
              matrixScore: nextMatrix,
            });
            let nextStep = ra.currentStep;
            if (stepType === 'self') nextStep = 'manager_review';
            else if (stepType === 'manager')
              nextStep = ra.matrixEvaluatorId ? 'matrix_review' : 'calibration';
            else if (stepType === 'matrix') nextStep = 'calibration';

            return {
              ...ra,
              selfScore: nextSelf,
              managerScore: nextMgr,
              matrixScore: nextMatrix,
              finalScore,
              calibratedGrade: ra.calibratedGrade ?? scoreToRecommendedGrade(finalScore),
              selfComment: stepType === 'self' ? comment : ra.selfComment,
              managerComment: stepType === 'manager' ? comment : ra.managerComment,
              matrixComment: stepType === 'matrix' ? comment : ra.matrixComment,
              currentStep: nextStep,
              auditTrail: [
                ...ra.auditTrail,
                {
                  timestamp: `${TODAY_ISO} 18:30`,
                  actorName: actor,
                  action: `SUBMIT_${stepType.toUpperCase()}`,
                  detail: `提交評分 ${score.toFixed(1)} 分，進入下一關卡`,
                },
              ],
            };
          }),
        }));
        get().pushToast('評核已提交，系統已自動計算加權分數並推進關卡');
      },

      hrExtendDueDate: (assignmentId, newDueDate, reason) => {
        const actor = get().users.find((u) => u.id === get().currentUserId)?.name ?? 'HR 管理員';
        set((state) => ({
          reviewAssignments: state.reviewAssignments.map((ra) =>
            ra.id === assignmentId
              ? extendReviewDueDate(ra, newDueDate, actor, reason)
              : ra
          ),
        }));
        get().pushToast(`已展延評核截止日至 ${newDueDate} 並寫入稽核紀錄`);
      },

      hrReopenPreviousStep: (assignmentId, reason) => {
        const actor = get().users.find((u) => u.id === get().currentUserId)?.name ?? 'HR 管理員';
        set((state) => ({
          reviewAssignments: state.reviewAssignments.map((ra) =>
            ra.id === assignmentId ? reopenPreviousReviewStep(ra, actor, reason) : ra
          ),
        }));
        get().pushToast('已安全退回上一評核關卡，原有評語完整保留', 'warning');
      },

      hrAddCoPlanner: (assignmentId, coPlannerId) => {
        const actor = get().users.find((u) => u.id === get().currentUserId)?.name ?? 'HR 管理員';
        set((state) => ({
          reviewAssignments: state.reviewAssignments.map((ra) =>
            ra.id === assignmentId ? addCoPlannerToReview(ra, coPlannerId, actor) : ra
          ),
        }));
        get().pushToast('已指派共同規劃者（Co-Planner）參與協助評核');
      },

      setCalibratedGrade: (assignmentId, grade) => {
        set((state) => ({
          reviewAssignments: state.reviewAssignments.map((ra) =>
            ra.id === assignmentId ? { ...ra, calibratedGrade: grade } : ra
          ),
        }));
      },

      finalizeCalibration: (assignmentId) => {
        const actor = get().users.find((u) => u.id === get().currentUserId)?.name ?? 'HR 管理員';
        set((state) => ({
          reviewAssignments: state.reviewAssignments.map((ra) =>
            ra.id === assignmentId
              ? {
                  ...ra,
                  currentStep: 'completed',
                  auditTrail: [
                    ...ra.auditTrail,
                    {
                      timestamp: `${TODAY_ISO} 18:45`,
                      actorName: actor,
                      action: 'FINAL_SIGN_OFF',
                      detail: `校準確認最終等第「${ra.calibratedGrade ?? 'B'}」並結案歸檔`,
                    },
                  ],
                }
              : ra
          ),
        }));
        get().pushToast('已完成校準定案與最終電子簽署歸檔');
      },

      addIdpFromCompetencyGap: ({ userId, competencyId, courseId, title, actionPlan }) => {
        const created: IDPItem = {
          id: makeId('idp'),
          userId,
          competencyId,
          linkedCourseId: courseId,
          title,
          actionPlan,
          dueDate: addDays(TODAY_ISO, 90),
          status: 'planned',
        };
        set((state) => ({ idpItems: [created, ...state.idpItems] }));
        if (courseId) {
          const alreadyEnrolled = get().enrollments.some(
            (e) => e.userId === userId && e.courseId === courseId && e.status !== 'overdue'
          );
          if (alreadyEnrolled) {
            get().pushToast('已加入個人發展計畫（IDP）！對應推薦課程已在員工學習清單中');
          } else {
            const enrollment: Enrollment = {
              id: makeId('en'),
              userId,
              courseId,
              status: 'assigned',
              progressPct: 0,
              assignedAt: TODAY_ISO,
              dueDate: addDays(TODAY_ISO, 60),
            };
            set((state) => ({ enrollments: [enrollment, ...state.enrollments] }));
            get().pushToast('已加入個人發展計畫（IDP）並自動派發對應推薦課程');
          }
        } else {
          get().pushToast('已將職能落差項目加入個人發展計畫（IDP）');
        }
      },

      toggleIdpStatus: (idpId) => {
        const nextMap: Record<IDPItem['status'], IDPItem['status']> = {
          planned: 'in_progress',
          in_progress: 'completed',
          completed: 'planned',
        };
        set((state) => ({
          idpItems: state.idpItems.map((i) =>
            i.id === idpId ? { ...i, status: nextMap[i.status] } : i
          ),
        }));
      },

      toggleNotificationChannel: (channelId) => {
        set((state) => ({
          notificationChannels: state.notificationChannels.map((c) =>
            c.id === channelId ? { ...c, enabled: !c.enabled } : c
          ),
        }));
      },

      simulateSendReminder: (channelId, contextLabel) => {
        set((state) => ({
          notificationChannels: state.notificationChannels.map((c) =>
            c.id === channelId ? { ...c, lastSentCount: c.lastSentCount + 1 } : c
          ),
        }));
        get().pushToast(`已透過 ${channelId.toUpperCase()} 發送催辦通知：${contextLabel}`);
      },
    }),
    {
      name: 'upbrik-saas-store-v1',
      partialize: (state) => ({
        currentRole: state.currentRole,
        currentUserId: state.currentUserId,
        uiLocale: state.uiLocale,
        contentLocaleFilter: state.contentLocaleFilter,
        tenant: state.tenant,
        orgUnits: state.orgUnits,
        users: state.users,
        courses: state.courses,
        iltSessions: state.iltSessions,
        assignmentRules: state.assignmentRules,
        enrollments: state.enrollments,
        externalRequests: state.externalRequests,
        goals: state.goals,
        reviewTemplates: state.reviewTemplates,
        reviewCycles: state.reviewCycles,
        reviewAssignments: state.reviewAssignments,
        competencies: state.competencies,
        roleRequirements: state.roleRequirements,
        userCompetencies: state.userCompetencies,
        idpItems: state.idpItems,
        notificationChannels: state.notificationChannels,
      }),
    }
  )
);
