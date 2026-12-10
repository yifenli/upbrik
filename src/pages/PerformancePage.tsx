import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Blocks,
  CalendarClock,
  CheckCircle2,
  FileDown,
  GitBranch,
  History,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ModalDialog, PageHeader, StatusBadge } from '../components/UiPrimitives';
import { useUpbrikStore } from '../store/useUpbrikStore';
import { translate } from '../domain/i18n';
import { calculateWeightedGoalProgress, validateGoalWeights } from '../domain/goalsEngine';
import {
  AI_COMMENT_TEMPLATES,
  calculateCalibrationDistribution,
  REVIEW_STEP_LABELS,
} from '../domain/performanceEngine';
import { addDays } from '../domain/assignmentEngine';
import { downloadCsv } from '../domain/complianceEngine';
import type {
  CalibrationGrade,
  ReviewAssignment,
  ReviewSection,
  ReviewSectionType,
} from '../domain/types';

type PerfTab = 'reviews' | 'builder' | 'goals' | 'calibration';

const BRICK_META: Record<ReviewSectionType, { label: string; color: string }> = {
  goal_rating: { label: '目標達成評級', color: 'bg-[#D95D39]' },
  competency_rating: { label: '職能行為評量', color: 'bg-[#0F766E]' },
  matrix_pm_eval: { label: '跨單位 PM 矩陣評核', color: 'bg-amber-500' },
  open_questions: { label: '質化問答與反思', color: 'bg-sky-600' },
  evidence_upload: { label: '專案佐證與輔導紀錄', color: 'bg-indigo-600' },
  idp_plan: { label: 'IDP 個人發展連動', color: 'bg-emerald-600' },
  sign_off: { label: '校準與電子簽署', color: 'bg-slate-700' },
};

export function PerformancePage() {
  const {
    currentRole,
    uiLocale,
    tenant,
    users,
    goals,
    reviewTemplates,
    reviewCycles,
    reviewAssignments,
    addGoal,
    updateGoalProgress,
    approveGoal,
    updateTemplateSections,
    submitReviewStep,
    hrExtendDueDate,
    hrReopenPreviousStep,
    hrAddCoPlanner,
    setCalibratedGrade,
    finalizeCalibration,
  } = useUpbrikStore();

  const t = (key: string) => translate(key, uiLocale, tenant.customGlossary);
  const [activeTab, setActiveTab] = useState<PerfTab>('reviews');

  // Goals state
  const [goalOwnerId, setGoalOwnerId] = useState<string>('u-emp1');
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [goalForm, setGoalForm] = useState({
    framework: 'OKR' as 'OKR' | 'KPI',
    title: '',
    metricTarget: '',
    weightPct: 20,
    parentGoalId: 'goal-mgr-1',
  });

  // Form Builder state
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(reviewTemplates[0]?.id ?? '');
  const activeTemplate =
    reviewTemplates.find((tpl) => tpl.id === selectedTemplateId) ?? reviewTemplates[0];
  const [draftSections, setDraftSections] = useState<ReviewSection[]>(
    activeTemplate?.sections ?? []
  );

  const selectTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    const found = reviewTemplates.find((tpl) => tpl.id === tplId);
    if (found) setDraftSections(found.sections);
  };

  // Review Evaluation & HR Rescue Modal state
  const [activeReviewId, setActiveReviewId] = useState<string | null>(null);
  const activeReview: ReviewAssignment | undefined = reviewAssignments.find(
    (r) => r.id === activeReviewId
  );
  const [evalScore, setEvalScore] = useState<number>(4.2);
  const [evalComment, setEvalComment] = useState<string>('');
  const [rescueDueDate, setRescueDueDate] = useState<string>('2026-12-31');
  const [rescueReason, setRescueReason] = useState<string>('');
  const [coPlannerSelection, setCoPlannerSelection] = useState<string>('u-pm');

  const ownerGoals = useMemo(
    () => goals.filter((g) => g.userId === goalOwnerId),
    [goals, goalOwnerId]
  );
  const weightCheck = validateGoalWeights(ownerGoals);
  const weightedProgress = calculateWeightedGoalProgress(ownerGoals);

  const activeCycle = reviewCycles[0];
  const calibrationRows = calculateCalibrationDistribution(
    reviewAssignments,
    activeCycle?.targetDistribution ?? { S: 10, A: 20, B: 50, C: 15, D: 5 }
  );

  // Builder helpers
  const moveSection = (index: number, delta: -1 | 1) => {
    const next = [...draftSections];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setDraftSections(next);
  };

  const addBrickSection = (type: ReviewSectionType) => {
    setDraftSections((prev) => [
      ...prev,
      {
        id: `sec-${Date.now().toString(36)}`,
        type,
        title: `${BRICK_META[type].label}（新積木）`,
        description: '可自由調整權重、必填條件與填寫引導說明',
        weightPct: 0,
        required: true,
      },
    ]);
  };

  const totalBuilderWeight = draftSections.reduce((s, sec) => s + sec.weightPct, 0);

  const openReviewModal = (ra: ReviewAssignment) => {
    setActiveReviewId(ra.id);
    setRescueDueDate(addDays(ra.dueDate, 7));
    setRescueReason('');
    if (ra.currentStep === 'self_review') {
      setEvalScore(ra.selfScore ?? 4.0);
      setEvalComment(ra.selfComment);
    } else if (ra.currentStep === 'manager_review') {
      setEvalScore(ra.managerScore ?? 4.2);
      setEvalComment(ra.managerComment);
    } else {
      setEvalScore(ra.matrixScore ?? 4.2);
      setEvalComment(ra.matrixComment);
    }
  };

  const handleSubmitGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalForm.title.trim()) return;
    addGoal({
      userId: goalOwnerId,
      parentGoalId: goalForm.parentGoalId || null,
      cycleLabel: '2026 H2',
      framework: goalForm.framework,
      title: goalForm.title,
      metricTarget: goalForm.metricTarget || '依里程碑如期達成',
      weightPct: Number(goalForm.weightPct),
      progressPct: 0,
      approvalStatus: 'pending',
    });
    setGoalModalOpen(false);
    setGoalForm({
      framework: 'OKR',
      title: '',
      metricTarget: '',
      weightPct: 20,
      parentGoalId: 'goal-mgr-1',
    });
  };

  const exportPerformanceCsv = () => {
    downloadCsv(
      'upbrik_performance_reviews_2026H2.csv',
      ['員工編號', '姓名', '目前關卡', '截止日', '自評', '主管評', '跨單位PM評', '加權總分', '校準等第'],
      reviewAssignments.map((ra) => {
        const emp = users.find((u) => u.id === ra.employeeId);
        return [
          emp?.employeeNo ?? '',
          emp?.name ?? '',
          REVIEW_STEP_LABELS[ra.currentStep],
          ra.dueDate,
          ra.selfScore ?? '',
          ra.managerScore ?? '',
          ra.matrixScore ?? '',
          ra.finalScore ?? '',
          ra.calibratedGrade ?? '',
        ];
      })
    );
  };

  return (
    <div>
      <PageHeader
        title={`${t('nav.performance')}與${t('term.calibration')}`}
        description="結合積木式表單建置器、OKR/KPI 權重檢核、跨單位 PM 矩陣評核，以及 HR 評核季必備救火工具箱。"
        actions={
          <button
            type="button"
            onClick={exportPerformanceCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#DCD9D0] hover:bg-slate-50 text-slate-700 text-xs font-bold transition"
          >
            <FileDown className="w-3.5 h-3.5 text-[#0F766E]" />
            <span>匯出評核進度 CSV</span>
          </button>
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-[#E7E5E0] pb-3">
        {[
          { id: 'reviews', label: '評核進度與 HR 救火控制台' },
          { id: 'builder', label: '績木表單建置器（Form Builder）' },
          { id: 'goals', label: 'OKR / KPI 目標與權重檢核' },
          { id: 'calibration', label: `${t('term.calibration')}（Bell Curve）` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as PerfTab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === tab.id
                ? 'bg-[#1E293B] text-white shadow-xs'
                : 'bg-white text-slate-600 border border-[#E7E5E0] hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: REVIEWS + HR RESCUE CONSOLE */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#E7E5E0] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <StatusBadge tone="brick">進行中週期</StatusBadge>
                <span className="text-xs text-slate-500">
                  {activeCycle?.startDate} ~ {activeCycle?.dueDate}
                </span>
              </div>
              <h2 className="text-base font-extrabold text-slate-900 mt-1">{activeCycle?.name}</h2>
            </div>
            <div className="text-xs text-slate-600">
              點選任一員工列可開啟<strong>「評核填寫 / AI 評語助理 / HR 展延與退回救火台」</strong>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E7E5E0] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#FAF9F6] border-b border-[#E7E5E0] text-xs text-slate-500">
                    <th className="py-3.5 px-5 font-bold">受評員工</th>
                    <th className="py-3.5 px-4 font-bold">{t('term.manager')} / 跨單位 PM</th>
                    <th className="py-3.5 px-4 font-bold">目前關卡</th>
                    <th className="py-3.5 px-4 font-bold">截止日</th>
                    <th className="py-3.5 px-4 font-bold">加權總分 / 等第</th>
                    <th className="py-3.5 px-5 font-bold text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE6]">
                  {reviewAssignments.map((ra) => {
                    const emp = users.find((u) => u.id === ra.employeeId);
                    const mgr = users.find((u) => u.id === ra.managerId);
                    const pm = users.find((u) => u.id === ra.matrixEvaluatorId);
                    return (
                      <tr key={ra.id} className="hover:bg-[#FAF9F6]/70">
                        <td className="py-3.5 px-5">
                          <div className="font-bold text-slate-900">{emp?.name}</div>
                          <div className="text-xs text-slate-400">{emp?.employeeNo}</div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600">
                          <div>主管：{mgr?.name ?? '-'}</div>
                          {pm && <div className="text-[#D95D39] font-semibold">PM：{pm.name}</div>}
                          {ra.coPlannerIds.length > 0 && (
                            <div className="text-[#0F766E]">
                              共同規劃者：{ra.coPlannerIds.length} 人
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge
                            tone={
                              ra.currentStep === 'completed'
                                ? 'success'
                                : ra.currentStep === 'calibration'
                                ? 'brick'
                                : ra.currentStep === 'matrix_review'
                                ? 'warning'
                                : 'info'
                            }
                          >
                            {REVIEW_STEP_LABELS[ra.currentStep]}
                          </StatusBadge>
                        </td>
                        <td className="py-3.5 px-4 text-xs font-medium text-slate-700 tabular-nums">
                          {ra.dueDate}
                        </td>
                        <td className="py-3.5 px-4">
                          {ra.finalScore ? (
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-slate-900 tabular-nums">
                                {ra.finalScore.toFixed(2)}
                              </span>
                              {ra.calibratedGrade && (
                                <StatusBadge tone="brick">{ra.calibratedGrade} 等</StatusBadge>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">尚未評分</span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => openReviewModal(ra)}
                            className="px-3.5 py-1.5 rounded-lg bg-[#1E293B] hover:bg-[#D95D39] text-white text-xs font-bold transition"
                          >
                            評核 / HR 維運
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: UPBRIK MODULAR FORM BUILDER */}
      {activeTab === 'builder' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl border border-[#E7E5E0] p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">1. 選擇亞洲企業表單範本</h2>
              <div className="space-y-2">
                {reviewTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => selectTemplate(tpl.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition ${
                      selectedTemplateId === tpl.id
                        ? 'bg-[#FFF4F0] border-[#D95D39] text-slate-900'
                        : 'bg-[#FAF9F6] border-[#E7E5E0] text-slate-600 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">{tpl.name}</span>
                      <span className="text-[11px] font-mono text-[#D95D39] font-bold">
                        {tpl.version}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      含 {tpl.sections.length} 塊積木 · 更新於 {tpl.updatedAt}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E7E5E0] p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Blocks className="w-4 h-4 text-[#D95D39]" />
                <span>2. 點選加入績木區塊</span>
              </h2>
              <div className="grid grid-cols-1 gap-2">
                {(Object.keys(BRICK_META) as ReviewSectionType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => addBrickSection(type)}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] hover:bg-white hover:border-[#D95D39]/60 text-xs font-semibold text-slate-800 transition"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${BRICK_META[type].color}`} />
                      <span>{BRICK_META[type].label}</span>
                    </span>
                    <Plus className="w-3.5 h-3.5 text-[#D95D39]" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E7E5E0] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFECE6]">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">{activeTemplate?.name}</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  目前版本：{activeTemplate?.version} ｜ 計分區塊權重總計：
                  <strong
                    className={
                      totalBuilderWeight === 100 ? 'text-[#0F766E]' : 'text-rose-600'
                    }
                  >
                    {' '}
                    {totalBuilderWeight}%
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  activeTemplate && updateTemplateSections(activeTemplate.id, draftSections)
                }
                className="px-4 py-2 rounded-xl bg-[#D95D39] hover:bg-[#BD4827] text-white text-xs font-bold shadow-xs transition"
              >
                儲存並發布新版本
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {draftSections.map((sec, idx) => (
                <div
                  key={sec.id}
                  className="flex items-stretch rounded-2xl border border-[#E7E5E0] bg-[#FAF9F6] overflow-hidden"
                >
                  <div className={`w-2 shrink-0 ${BRICK_META[sec.type].color}`} />
                  <div className="flex-1 p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <input
                        value={sec.title}
                        onChange={(e) =>
                          setDraftSections((prev) =>
                            prev.map((s) =>
                              s.id === sec.id ? { ...s, title: e.target.value } : s
                            )
                          )
                        }
                        className="font-bold text-sm text-slate-900 bg-transparent border-b border-transparent focus:border-[#D95D39] focus:outline-none flex-1 min-w-[200px]"
                      />
                      <div className="flex items-center gap-2">
                        <label className="inline-flex items-center gap-1 text-xs text-slate-600">
                          <span>權重</span>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={sec.weightPct}
                            onChange={(e) =>
                              setDraftSections((prev) =>
                                prev.map((s) =>
                                  s.id === sec.id
                                    ? { ...s, weightPct: Number(e.target.value) }
                                    : s
                                )
                              )
                            }
                            className="w-14 px-2 py-1 rounded-lg border border-[#DCD9D0] bg-white text-xs font-bold text-right tabular-nums"
                          />
                          <span>%</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, -1)}
                          className="p-1.5 rounded-lg hover:bg-white text-slate-500"
                          aria-label="上移"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, 1)}
                          className="p-1.5 rounded-lg hover:bg-white text-slate-500"
                          aria-label="下移"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftSections((prev) => prev.filter((s) => s.id !== sec.id))
                          }
                          className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500"
                          aria-label="移除區塊"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500">{sec.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: GOALS (OKR / KPI + 100% WEIGHT VALIDATION) */}
      {activeTab === 'goals' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-[#E7E5E0] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-xs font-bold text-slate-600">檢視員工目標：</label>
              <select
                value={goalOwnerId}
                onChange={(e) => setGoalOwnerId(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#DCD9D0] bg-[#FAF9F6] text-xs font-bold"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}（{u.employeeNo}）
                  </option>
                ))}
              </select>

              <StatusBadge tone={weightCheck.isValid ? 'success' : 'danger'}>
                {weightCheck.isValid ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5" />
                )}
                <span>
                  總權重 {weightCheck.totalWeight}%
                  {weightCheck.isValid
                    ? '（符合 100% 檢核）'
                    : `（需調整 ${weightCheck.delta > 0 ? `-${weightCheck.delta}` : `+${Math.abs(weightCheck.delta)}`}%）`}
                </span>
              </StatusBadge>
              <StatusBadge tone="info">加權達成率 {weightedProgress}%</StatusBadge>
            </div>

            <button
              type="button"
              onClick={() => setGoalModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D95D39] text-white text-xs font-bold hover:bg-[#BD4827] transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新增 OKR / KPI 目標</span>
            </button>
          </div>

          <div className="space-y-3">
            {ownerGoals.map((goal) => {
              const parentGoal = goals.find((g) => g.id === goal.parentGoalId);
              return (
                <div
                  key={goal.id}
                  className="bg-white rounded-2xl border border-[#E7E5E0] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge tone={goal.framework === 'OKR' ? 'brick' : 'neutral'}>
                          {goal.framework}
                        </StatusBadge>
                        <StatusBadge
                          tone={
                            goal.approvalStatus === 'approved'
                              ? 'success'
                              : goal.approvalStatus === 'rejected'
                              ? 'danger'
                              : 'warning'
                          }
                        >
                          {t(`status.${goal.approvalStatus}`)}
                        </StatusBadge>
                        <span className="text-xs font-extrabold text-slate-700 tabular-nums">
                          權重 {goal.weightPct}%
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-2">{goal.title}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">衡量標準：{goal.metricTarget}</p>
                      {parentGoal && (
                        <p className="inline-flex items-center gap-1 text-[11px] text-[#0F766E] font-semibold mt-1.5">
                          <GitBranch className="w-3.5 h-3.5" />
                          <span>對齊上級目標：{parentGoal.title}</span>
                        </p>
                      )}
                    </div>

                    {goal.approvalStatus === 'pending' && currentRole !== 'employee' && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => approveGoal(goal.id, 'rejected')}
                          className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-50"
                        >
                          退回調整
                        </button>
                        <button
                          type="button"
                          onClick={() => approveGoal(goal.id, 'approved')}
                          className="px-3.5 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-bold hover:bg-teal-800"
                        >
                          核准目標
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-4 pt-2">
                    <span className="text-xs font-bold text-slate-600 w-20">
                      達成進度 {goal.progressPct}%
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={goal.progressPct}
                      onChange={(e) => updateGoalProgress(goal.id, Number(e.target.value))}
                      className="flex-1 accent-[#D95D39]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: CALIBRATION BELL CURVE */}
      {activeTab === 'calibration' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E7E5E0] p-5 space-y-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">即時常態分佈檢視（Bell Curve）</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                右側調整員工最終評等時，左側實際配比與偏差值將即時連動更新。
              </p>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={calibrationRows} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFECE6" />
                  <XAxis dataKey="grade" />
                  <YAxis unit="%" />
                  <Tooltip formatter={(val: number) => `${val}%`} />
                  <Legend
                    wrapperStyle={{ fontSize: 12 }}
                    formatter={(value) => <span className="text-slate-600 font-medium">{value}</span>}
                  />
                  <Bar dataKey="actualPct" name="實際佔比 %" fill="#D95D39" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="targetPct" name="建議常態 %" fill="#CBD5E1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {calibrationRows.map((row) => (
                <div
                  key={row.grade}
                  className="flex items-center justify-between text-xs px-3 py-2 rounded-xl bg-[#FAF9F6]"
                >
                  <span className="font-extrabold text-slate-900">
                    {row.grade} 等（{row.count} 人）
                  </span>
                  <div className="flex items-center gap-3 tabular-nums">
                    <span className="text-slate-600">實際 {row.actualPct}%</span>
                    <span className="text-slate-400">目標 {row.targetPct}%</span>
                    <span
                      className={`font-bold ${
                        Math.abs(row.variancePct) > 10 ? 'text-rose-600' : 'text-[#0F766E]'
                      }`}
                    >
                      {row.variancePct > 0 ? `+${row.variancePct}%` : `${row.variancePct}%`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E7E5E0] p-5">
            <h2 className="text-sm font-bold text-slate-900 mb-4">參與校準審議名單</h2>
            <div className="divide-y divide-[#EFECE6]">
              {reviewAssignments.map((ra) => {
                const emp = users.find((u) => u.id === ra.employeeId);
                return (
                  <div
                    key={ra.id}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{emp?.name}</p>
                      <p className="text-xs text-slate-500">
                        加權得分：{ra.finalScore ? `${ra.finalScore.toFixed(2)} 分` : '評核中'} ·{' '}
                        {REVIEW_STEP_LABELS[ra.currentStep]}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {ra.calibratedGrade ? (
                        <select
                          aria-label={`${emp?.name ?? ''} 校準等第`}
                          disabled={ra.currentStep === 'completed'}
                          value={ra.calibratedGrade}
                          onChange={(e) =>
                            setCalibratedGrade(ra.id, e.target.value as CalibrationGrade)
                          }
                          className="px-3 py-1.5 rounded-lg border border-[#DCD9D0] bg-[#FAF9F6] disabled:opacity-60 text-xs font-extrabold text-slate-900"
                        >
                          {(['S', 'A', 'B', 'C', 'D'] as CalibrationGrade[]).map((g) => (
                            <option key={g} value={g}>
                              {g} 等
                            </option>
                          ))}
                        </select>
                      ) : (
                        <StatusBadge tone="neutral">待評分</StatusBadge>
                      )}
                      {ra.currentStep !== 'completed' ? (
                        <button
                          type="button"
                          disabled={!ra.calibratedGrade}
                          onClick={() => finalizeCalibration(ra.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#0F766E] hover:bg-teal-800 disabled:opacity-40 text-white text-xs font-bold"
                        >
                          定案簽署
                        </button>
                      ) : (
                        <StatusBadge tone="success">已定案</StatusBadge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* REVIEW EVALUATION + HR RESCUE MODAL */}
      <ModalDialog
        open={Boolean(activeReview)}
        title={`績效評核與 HR 救火控制台 — ${
          users.find((u) => u.id === activeReview?.employeeId)?.name ?? ''
        }`}
        subtitle={
          activeReview
            ? `目前關卡：${REVIEW_STEP_LABELS[activeReview.currentStep]} ｜ 截止日：${activeReview.dueDate}`
            : ''
        }
        onClose={() => setActiveReviewId(null)}
        maxWidth="max-w-3xl"
      >
        {activeReview && (
          <div className="space-y-6">
            {/* Multi-evaluator Score Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E7E5E0]">
                <p className="text-[11px] text-slate-500">員工自評（10%）</p>
                <p className="text-lg font-extrabold text-slate-900 tabular-nums">
                  {activeReview.selfScore?.toFixed(1) ?? '-'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E7E5E0]">
                <p className="text-[11px] text-slate-500">直屬主管（60%）</p>
                <p className="text-lg font-extrabold text-slate-900 tabular-nums">
                  {activeReview.managerScore?.toFixed(1) ?? '-'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#FFF4F0] border border-[#FBC8B6]">
                <p className="text-[11px] text-[#BD4827]">跨單位 PM（30%）</p>
                <p className="text-lg font-extrabold text-[#D95D39] tabular-nums">
                  {activeReview.matrixScore?.toFixed(1) ?? '-'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#1E293B] text-white">
                <p className="text-[11px] text-slate-300">加權總分</p>
                <p className="text-lg font-extrabold tabular-nums">
                  {activeReview.finalScore?.toFixed(2) ?? '-'}
                </p>
              </div>
            </div>

            {/* Active Evaluation Input */}
            {activeReview.currentStep !== 'completed' &&
              activeReview.currentStep !== 'calibration' && (
                <div className="p-4 rounded-2xl border border-[#E7E5E0] bg-white space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-900">
                      填寫本關卡評分與評語（{REVIEW_STEP_LABELS[activeReview.currentStep]}）
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        const bucket =
                          evalScore >= 4.4 ? 'high' : evalScore >= 3.5 ? 'solid' : 'growth';
                        const list = AI_COMMENT_TEMPLATES[bucket];
                        setEvalComment(list[Math.floor(Math.random() * list.length)]);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF4F0] text-[#BD4827] text-xs font-bold hover:bg-[#FDE5DC]"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AI 評語助理建議</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="text-xs font-semibold text-slate-600">評分（1.0–5.0）：</label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      step={0.1}
                      value={evalScore}
                      onChange={(e) => setEvalScore(Number(e.target.value))}
                      className="w-24 px-3 py-1.5 rounded-lg border border-[#DCD9D0] text-sm font-bold tabular-nums"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={evalComment}
                    onChange={(e) => setEvalComment(e.target.value)}
                    placeholder="輸入具體行為事例與下一階段期許（或點上方按鈕使用 AI 評語建議）..."
                    className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        const stepType =
                          activeReview.currentStep === 'self_review'
                            ? 'self'
                            : activeReview.currentStep === 'manager_review'
                            ? 'manager'
                            : 'matrix';
                        submitReviewStep(activeReview.id, {
                          score: evalScore,
                          comment: evalComment,
                          stepType,
                        });
                      }}
                      className="px-4 py-2 rounded-xl bg-[#D95D39] hover:bg-[#BD4827] text-white text-xs font-bold"
                    >
                      提交本關卡並送交下一關
                    </button>
                  </div>
                </div>
              )}

            {/* HR Rescue Toolbox */}
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold text-amber-900 uppercase tracking-wider">
                  HR 評核季救火工具箱（Rescue Operations）
                </h4>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 text-[11px] font-bold"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>列印評核表 PDF</span>
                </button>
              </div>
              <input
                type="text"
                value={rescueReason}
                onChange={(e) => setRescueReason(e.target.value)}
                placeholder="輸入維運操作原因（自動寫入稽核軌跡，例：專案上線申請展延）"
                className="w-full px-3 py-2 rounded-xl border border-amber-300 bg-white text-xs"
              />
              <div className="grid sm:grid-cols-3 gap-2.5">
                <div className="flex gap-1.5">
                  <input
                    type="date"
                    value={rescueDueDate}
                    onChange={(e) => setRescueDueDate(e.target.value)}
                    className="flex-1 min-w-0 px-2 py-1.5 rounded-lg border border-amber-300 bg-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => hrExtendDueDate(activeReview.id, rescueDueDate, rescueReason)}
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold hover:bg-amber-700"
                  >
                    <CalendarClock className="w-3.5 h-3.5" />
                    <span>展延</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => hrReopenPreviousStep(activeReview.id, rescueReason)}
                  disabled={activeReview.currentStep === 'self_review'}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-400 text-amber-900 hover:bg-amber-100 disabled:opacity-40 text-xs font-bold"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>退回上一關重評</span>
                </button>

                <div className="flex gap-1.5">
                  <select
                    value={coPlannerSelection}
                    onChange={(e) => setCoPlannerSelection(e.target.value)}
                    className="flex-1 min-w-0 px-2 py-1.5 rounded-lg border border-amber-300 bg-white text-xs"
                  >
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => hrAddCoPlanner(activeReview.id, coPlannerSelection)}
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1E293B] text-white text-xs font-bold"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>共評</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Audit Trail */}
            {activeReview.auditTrail.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5" />
                  <span>不可篡改稽核軌跡（Audit Trail）</span>
                </h4>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {activeReview.auditTrail.map((item, idx) => (
                    <div
                      key={`${item.timestamp}-${idx}`}
                      className="text-[11px] px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                    >
                      <span>
                        <strong>{item.actorName}</strong>：{item.detail}
                      </span>
                      <span className="text-slate-400 shrink-0 tabular-nums">{item.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </ModalDialog>

      {/* ADD GOAL MODAL */}
      <ModalDialog
        open={goalModalOpen}
        title="新增 OKR / KPI 目標"
        subtitle={`所屬員工：${users.find((u) => u.id === goalOwnerId)?.name ?? ''}`}
        onClose={() => setGoalModalOpen(false)}
      >
        <form onSubmit={handleSubmitGoal} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">目標架構</label>
              <select
                value={goalForm.framework}
                onChange={(e) =>
                  setGoalForm({ ...goalForm, framework: e.target.value as 'OKR' | 'KPI' })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs bg-white"
              >
                <option value="OKR">OKR（目標與關鍵結果）</option>
                <option value="KPI">KPI（關鍵績效指標）</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">權重（%）</label>
              <input
                type="number"
                min={5}
                max={100}
                value={goalForm.weightPct}
                onChange={(e) => setGoalForm({ ...goalForm, weightPct: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">目標描述</label>
            <input
              required
              placeholder="例：推動自動化回歸測試覆蓋核心結帳流程"
              value={goalForm.title}
              onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">量化衡量標準</label>
            <input
              required
              placeholder="例：CI 覆蓋率達 90% 且零線上嚴重缺陷"
              value={goalForm.metricTarget}
              onChange={(e) => setGoalForm({ ...goalForm, metricTarget: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setGoalModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#DCD9D0] text-xs font-bold text-slate-600"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#D95D39] text-white text-xs font-bold"
            >
              提交目標
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
