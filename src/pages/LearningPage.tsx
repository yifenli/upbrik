import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Filter,
  Globe,
  PlayCircle,
  Plus,
  QrCode,
  Receipt,
  Sparkles,
  Zap,
} from 'lucide-react';
import { ModalDialog, PageHeader, StatusBadge } from '../components/UiPrimitives';
import { useUpbrikStore } from '../store/useUpbrikStore';
import { LOCALE_LABELS, translate } from '../domain/i18n';
import { evaluateDynamicAssignmentRule } from '../domain/assignmentEngine';
import { TODAY_ISO } from '../data/seedData';
import type { Course, CourseType, Enrollment, LocaleCode } from '../domain/types';

type LearningTab = 'learner' | 'catalog' | 'rules' | 'ilt' | 'external';

export function LearningPage() {
  const {
    currentRole,
    currentUserId,
    uiLocale,
    contentLocaleFilter,
    tenant,
    users,
    orgUnits,
    courses,
    iltSessions,
    assignmentRules,
    enrollments,
    externalRequests,
    setContentLocaleFilter,
    addCourse,
    enrollUserInCourse,
    completeCourseWithEvaluation,
    addAssignmentRule,
    runAssignmentRuleNow,
    checkInIltSession,
    createExternalTrainingRequest,
    decideExternalTrainingRequest,
  } = useUpbrikStore();

  const t = (key: string) => translate(key, uiLocale, tenant.customGlossary);
  const [activeTab, setActiveTab] = useState<LearningTab>(
    currentRole === 'employee' ? 'learner' : 'catalog'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statutoryOnly, setStatutoryOnly] = useState(false);

  // Interactive Course Player / Quiz L1+L2 Modal
  const [activeEnrollment, setActiveEnrollment] = useState<Enrollment | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [l1Rating, setL1Rating] = useState<number>(5);

  // Add Course Modal
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [newCourseForm, setNewCourseForm] = useState({
    code: 'NEW-2026',
    title: '',
    description: '',
    type: 'online' as CourseType,
    contentLocale: 'zh-TW' as LocaleCode,
    category: '專業技能',
    durationHours: 2,
    isStatutory: false,
    provider: '木森學院自製',
  });

  // Add Dynamic Rule Modal
  const [ruleModalOpen, setRuleModalOpen] = useState(false);
  const [newRuleForm, setNewRuleForm] = useState({
    name: '',
    courseId: courses[0]?.id ?? '',
    divisionId: '',
    locationId: '',
    maxTenureDays: '',
    dueInDays: 30,
    isDynamic: true,
  });

  // External Training Request Modal
  const [extModalOpen, setExtModalOpen] = useState(false);
  const [extForm, setExtForm] = useState({
    courseTitle: '',
    providerName: '',
    trainingDate: '2027-01-20',
    hours: 8,
    estimatedCost: 12000,
    currency: 'TWD' as const,
    justification: '',
  });

  // QR Check-in Modal
  const [qrSessionId, setQrSessionId] = useState<string | null>(null);
  const [qrCheckInUserId, setQrCheckInUserId] = useState<string>('u-emp1');

  const currentUser = users.find((u) => u.id === currentUserId) ?? users[0];
  const myEnrollments = useMemo(
    () => enrollments.filter((e) => e.userId === currentUserId),
    [enrollments, currentUserId]
  );

  const myCompletedHours = useMemo(() => {
    return myEnrollments
      .filter((e) => e.status === 'completed')
      .reduce((sum, e) => {
        const c = courses.find((course) => course.id === e.courseId);
        return sum + (c?.durationHours ?? 0);
      }, 0);
  }, [myEnrollments, courses]);

  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      if (contentLocaleFilter !== 'all' && c.contentLocale !== contentLocaleFilter) return false;
      if (statutoryOnly && !c.isStatutory) return false;
      if (
        searchQuery.trim() &&
        !`${c.title} ${c.code} ${c.category} ${c.provider}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [courses, contentLocaleFilter, statutoryOnly, searchQuery]);

  const activeCourseForPlayer: Course | undefined = activeEnrollment
    ? courses.find((c) => c.id === activeEnrollment.courseId)
    : undefined;

  const handleFinishCourse = () => {
    if (!activeEnrollment || !activeCourseForPlayer) return;
    let l2PostScore = 95;
    if (activeCourseForPlayer.quiz && activeCourseForPlayer.quiz.length > 0) {
      const correctCount = activeCourseForPlayer.quiz.filter(
        (q) => quizAnswers[q.id] === q.correctIndex
      ).length;
      l2PostScore = Math.round((correctCount / activeCourseForPlayer.quiz.length) * 100);
    }
    completeCourseWithEvaluation(activeEnrollment.id, { l1Rating, l2PostScore });
    setActiveEnrollment(null);
    setQuizAnswers({});
    setL1Rating(5);
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseForm.title.trim()) return;
    addCourse({
      ...newCourseForm,
      competencyIds: [],
    });
    setCourseModalOpen(false);
    setNewCourseForm({
      code: `CRS-${Math.floor(100 + Math.random() * 900)}`,
      title: '',
      description: '',
      type: 'online',
      contentLocale: 'zh-TW',
      category: '專業技能',
      durationHours: 2,
      isStatutory: false,
      provider: '木森學院自製',
    });
  };

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleForm.name.trim() || !newRuleForm.courseId) return;
    addAssignmentRule({
      name: newRuleForm.name,
      courseId: newRuleForm.courseId,
      criteria: {
        divisionIds: newRuleForm.divisionId ? [newRuleForm.divisionId] : undefined,
        locationIds: newRuleForm.locationId ? [newRuleForm.locationId] : undefined,
        maxTenureDays: newRuleForm.maxTenureDays ? Number(newRuleForm.maxTenureDays) : undefined,
      },
      dueInDays: Number(newRuleForm.dueInDays) || 30,
      isDynamic: newRuleForm.isDynamic,
      isActive: true,
    });
    setRuleModalOpen(false);
    setNewRuleForm({
      name: '',
      courseId: courses[0]?.id ?? '',
      divisionId: '',
      locationId: '',
      maxTenureDays: '',
      dueInDays: 30,
      isDynamic: true,
    });
  };

  const handleCreateExternal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!extForm.courseTitle.trim()) return;
    createExternalTrainingRequest({
      userId: currentUserId,
      ...extForm,
    });
    setExtModalOpen(false);
    setExtForm({
      courseTitle: '',
      providerName: '',
      trainingDate: '2027-01-20',
      hours: 8,
      estimatedCost: 12000,
      currency: 'TWD',
      justification: '',
    });
  };

  const divisions = orgUnits.filter((o) => o.type === 'division');
  const locations = orgUnits.filter((o) => o.type === 'location');
  const activeQrSession = iltSessions.find((s) => s.id === qrSessionId);

  const tabs: Array<{ id: LearningTab; label: string; count?: number }> = [
    { id: 'learner', label: '學員首頁與培訓紀錄', count: myEnrollments.length },
    { id: 'catalog', label: '多語課程目錄', count: courses.length },
    { id: 'rules', label: '動態派訓規則引擎', count: assignmentRules.length },
    { id: 'ilt', label: '實體課 ILT 與 QR 簽到', count: iltSessions.length },
    {
      id: 'external',
      label: '外訓補助申請簽核',
      count: externalRequests.filter((r) => r.status === 'pending').length,
    },
  ];

  return (
    <div>
      <PageHeader
        title={`${t('nav.learning')}（LMS × ILT × 合規追蹤）`}
        description="整合動態自動派訓、UI 與課程內容語系分離、實體課 QR 現場簽到與 Kirkpatrick L1/L2 互動測驗。"
        actions={
          <>
            <button
              type="button"
              onClick={() => setExtModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#DCD9D0] hover:bg-slate-50 text-slate-700 text-xs font-bold transition"
            >
              <Receipt className="w-3.5 h-3.5 text-amber-600" />
              <span>申請外訓補助</span>
            </button>
            {currentRole !== 'employee' && (
              <button
                type="button"
                onClick={() => setCourseModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D95D39] hover:bg-[#BD4827] text-white text-xs font-bold shadow-xs transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>上架新課程</span>
              </button>
            )}
          </>
        }
      />

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-[#E7E5E0] pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === tab.id
                ? 'bg-[#1E293B] text-white shadow-xs'
                : 'bg-white text-slate-600 border border-[#E7E5E0] hover:bg-slate-50'
            }`}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ${
                  activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* TAB 1: LEARNER HOME */}
      {activeTab === 'learner' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#E7E5E0] p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#0F766E] uppercase tracking-wider">
                  FY 2026 個人年度法定訓時護照 · {currentUser.name}
                </p>
                <h2 className="text-xl font-extrabold text-slate-900 mt-1 tabular-nums">
                  已完成 {myCompletedHours} / {tenant.annualStatutoryHours} 小時
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  完訓後系統自動計入年度 TTQS 稽核紀錄，並於證照到期前 30 天透過 LINE / Email 提醒。
                </p>
              </div>
              <div className="w-full md:w-72">
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-600">年度達標率</span>
                  <span className="text-[#0F766E] tabular-nums">
                    {Math.min(100, Math.round((myCompletedHours / tenant.annualStatutoryHours) * 100))}%
                  </span>
                </div>
                <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-[#0F766E] rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, Math.round((myCompletedHours / tenant.annualStatutoryHours) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {myEnrollments.map((en) => {
              const course = courses.find((c) => c.id === en.courseId);
              if (!course) return null;
              return (
                <div
                  key={en.id}
                  className="bg-white rounded-2xl border border-[#E7E5E0] p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <StatusBadge
                          tone={
                            en.status === 'completed'
                              ? 'success'
                              : en.status === 'overdue'
                              ? 'danger'
                              : 'brick'
                          }
                        >
                          {t(`status.${en.status}`)}
                        </StatusBadge>
                        {course.isStatutory && <StatusBadge tone="warning">法定必修</StatusBadge>}
                      </div>
                      <span className="text-xs font-semibold text-slate-400">
                        {LOCALE_LABELS[course.contentLocale]}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-3">{course.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{course.description}</p>
                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {course.durationHours} 小時
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> 期限：{en.dueDate}
                      </span>
                      {en.expiresAt && (
                        <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                          <Award className="w-3.5 h-3.5" /> 證照效期至：{en.expiresAt}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#EFECE6]">
                    {en.status === 'completed' ? (
                      <div className="text-xs text-emerald-700 font-semibold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          已完訓（{en.completedAt}）
                          {en.l2PostScore ? ` · 測驗 ${en.l2PostScore} 分` : ''}
                          {en.l1Rating ? ` · 滿意度 ${en.l1Rating}★` : ''}
                        </span>
                      </div>
                    ) : (
                      <>
                        <div className="text-xs text-slate-500">目前進度 {en.progressPct}%</div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveEnrollment(en);
                            setQuizAnswers({});
                            setL1Rating(5);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D95D39] hover:bg-[#BD4827] text-white text-xs font-bold transition"
                        >
                          <PlayCircle className="w-3.5 h-3.5" />
                          <span>進入學習與測驗</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: MULTI-LOCALE CATALOG */}
      {activeTab === 'catalog' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#E7E5E0] p-4 flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜尋課程名稱、代碼、供應商..."
              className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-[#DCD9D0] text-xs focus:outline-none focus:border-[#D95D39]"
            />
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F0FDFA] border border-teal-200">
              <Globe className="w-3.5 h-3.5 text-[#0F766E]" />
              <span className="text-xs font-bold text-[#0F766E]">課程內容語系（獨立於 UI 語系）：</span>
              <select
                value={contentLocaleFilter}
                onChange={(e) => setContentLocaleFilter(e.target.value as LocaleCode | 'all')}
                className="text-xs font-bold text-slate-800 bg-transparent focus:outline-none"
              >
                <option value="all">全部語系</option>
                {(Object.keys(LOCALE_LABELS) as LocaleCode[]).map((loc) => (
                  <option key={loc} value={loc}>
                    {LOCALE_LABELS[loc]}
                  </option>
                ))}
              </select>
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={statutoryOnly}
                onChange={(e) => setStatutoryOnly(e.target.checked)}
                className="rounded accent-[#D95D39]"
              />
              <Filter className="w-3.5 h-3.5" />
              <span>只看法定必修</span>
            </label>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCourses.map((course) => (
              <div
                key={course.id}
                className="bg-white rounded-2xl border border-[#E7E5E0] p-5 flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-400">{course.code}</span>
                    <div className="flex items-center gap-1.5">
                      <StatusBadge tone={course.type === 'ilt' ? 'brick' : 'info'}>
                        {course.type === 'ilt'
                          ? '實體課 ILT'
                          : course.type === 'certification'
                          ? '認證課'
                          : '線上課'}
                      </StatusBadge>
                      {course.isStatutory && <StatusBadge tone="warning">法定</StatusBadge>}
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-2.5">{course.title}</h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{course.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#EFECE6] flex items-center justify-between">
                  <div className="text-[11px] text-slate-500 space-y-0.5">
                    <div>
                      {course.durationHours} 小時 · {course.provider}
                    </div>
                    <div className="font-semibold text-[#0F766E]">
                      教材語系：{LOCALE_LABELS[course.contentLocale]}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => enrollUserInCourse(currentUserId, course.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#FFF4F0] hover:bg-[#D95D39] text-[#BD4827] hover:text-white text-xs font-bold transition"
                  >
                    + 加入學習
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: DYNAMIC ASSIGNMENT ENGINE */}
      {activeTab === 'rules' && (
        <div className="space-y-4">
          <div className="bg-[#1E293B] text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400">
                <Zap className="w-4 h-4" />
                <span>自動化動態規則引擎（Dynamic Assignment Engine）</span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                依據「組織層級（含子部門繼承）＋據點＋職等＋到職天數」自動派訓，內建冪等防重複機制，新人報到即自動收到必訓任務。
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRuleModalOpen(true)}
              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D95D39] hover:bg-[#BD4827] text-white text-xs font-bold transition"
            >
              <Plus className="w-4 h-4" />
              <span>新增動態派訓規則</span>
            </button>
          </div>

          <div className="space-y-3">
            {assignmentRules.map((rule) => {
              const course = courses.find((c) => c.id === rule.courseId);
              const matchedUsers = evaluateDynamicAssignmentRule(rule, users, orgUnits, TODAY_ISO);
              return (
                <div
                  key={rule.id}
                  className="bg-white rounded-2xl border border-[#E7E5E0] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{rule.name}</h3>
                      <StatusBadge tone={rule.isDynamic ? 'success' : 'neutral'}>
                        {rule.isDynamic ? '動態持續監聽' : '單次標準派訓'}
                      </StatusBadge>
                    </div>
                    <p className="text-xs text-slate-600">
                      指派課程：<strong>{course?.title}</strong> ｜ 完訓期限：派訓後{' '}
                      <strong>{rule.dueInDays} 天</strong>
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span>即時預覽命中員工（{matchedUsers.length} 人）：</span>
                      {matchedUsers.map((u) => (
                        <span
                          key={u.id}
                          className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium"
                        >
                          {u.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right text-xs">
                      <p className="font-bold text-slate-800 tabular-nums">
                        累計派發 {rule.assignedCount} 人次
                      </p>
                      <p className="text-[11px] text-slate-400">上次執行：{rule.lastRunAt}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => runAssignmentRuleNow(rule.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs font-bold transition"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>立即執行派訓</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: ILT & QR CHECK-IN */}
      {activeTab === 'ilt' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {iltSessions.map((ses) => {
            const course = courses.find((c) => c.id === ses.courseId);
            return (
              <div
                key={ses.id}
                className="bg-white rounded-2xl border border-[#E7E5E0] p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#D95D39]">
                      {ses.locatorCode}
                    </span>
                    <StatusBadge tone={ses.status === 'in_progress' ? 'success' : 'info'}>
                      {ses.status === 'in_progress' ? '現場報到中' : '開放報名'}
                    </StatusBadge>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-2">{course?.title}</h3>
                  <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                    <p>講師：{ses.instructorName}</p>
                    <p>地點：{ses.locationName}</p>
                    <p>
                      時間：{ses.date}（{ses.timeRange}）
                    </p>
                  </div>
                  <div className="mt-4 p-3 rounded-xl bg-[#FAF9F6] border border-[#EFECE6] flex items-center justify-between text-xs">
                    <span className="text-slate-600">報名 / 已 QR 簽到</span>
                    <span className="font-extrabold text-slate-900 tabular-nums">
                      {ses.enrolledUserIds.length} 人 /{' '}
                      <span className="text-[#0F766E]">{ses.checkedInUserIds.length} 人</span>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setQrSessionId(ses.id);
                    setQrCheckInUserId(ses.enrolledUserIds[0] ?? 'u-emp1');
                  }}
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-bold transition"
                >
                  <QrCode className="w-4 h-4 text-amber-400" />
                  <span>開啟現場 QR Code 簽到牌</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 5: EXTERNAL TRAINING REQUESTS */}
      {activeTab === 'external' && (
        <div className="bg-white rounded-2xl border border-[#E7E5E0] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EFECE6] flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">外訓申請與教育訓練預算簽核</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                對應亞洲企業常見外部研討會／考證補助申請流程，核准後連動個人培訓履歷。
              </p>
            </div>
            <button
              type="button"
              onClick={() => setExtModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-[#D95D39] text-white text-xs font-bold hover:bg-[#BD4827] transition"
            >
              + 新增外訓申請
            </button>
          </div>
          <div className="divide-y divide-[#EFECE6]">
            {externalRequests.map((req) => {
              const requester = users.find((u) => u.id === req.userId);
              return (
                <div
                  key={req.id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{req.courseTitle}</span>
                      <StatusBadge
                        tone={
                          req.status === 'approved'
                            ? 'success'
                            : req.status === 'rejected'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {t(`status.${req.status}`)}
                      </StatusBadge>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      申請人：{requester?.name} ｜ 機構：{req.providerName} ｜ 日期：
                      {req.trainingDate}（{req.hours} 小時）｜ 費用：
                      <strong>
                        {req.currency} {req.estimatedCost.toLocaleString()}
                      </strong>
                    </p>
                    <p className="text-xs text-slate-500 mt-1">申請說明：{req.justification}</p>
                  </div>

                  {req.status === 'pending' && currentRole !== 'employee' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => decideExternalTrainingRequest(req.id, 'rejected')}
                        className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold"
                      >
                        退回
                      </button>
                      <button
                        type="button"
                        onClick={() => decideExternalTrainingRequest(req.id, 'approved')}
                        className="px-3.5 py-1.5 rounded-lg bg-[#0F766E] hover:bg-teal-800 text-white text-xs font-bold"
                      >
                        核准補助
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* INTERACTIVE COURSE PLAYER + L1/L2 MODAL */}
      <ModalDialog
        open={Boolean(activeEnrollment && activeCourseForPlayer)}
        title={activeCourseForPlayer?.title ?? ''}
        subtitle="互動式學習播放器 · 完訓自動計算 Kirkpatrick L2 測驗分數與 L1 滿意度"
        onClose={() => setActiveEnrollment(null)}
      >
        {activeCourseForPlayer && (
          <div className="space-y-5">
            <div className="rounded-xl bg-[#1E293B] text-white p-5">
              <div className="flex items-center gap-2 text-xs text-amber-400 font-bold">
                <BookOpen className="w-4 h-4" />
                <span>SCORM / 課程核心重點教材</span>
              </div>
              <p className="text-sm text-slate-200 mt-2 leading-relaxed">
                {activeCourseForPlayer.description}
              </p>
              <p className="text-xs text-slate-400 mt-3">
                時數認定：{activeCourseForPlayer.durationHours} 小時 ｜ 語系：
                {LOCALE_LABELS[activeCourseForPlayer.contentLocale]}
              </p>
            </div>

            {activeCourseForPlayer.quiz && activeCourseForPlayer.quiz.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Kirkpatrick L2 課後認證測驗
                </h4>
                {activeCourseForPlayer.quiz.map((q, idx) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E7E5E0] space-y-2"
                  >
                    <p className="text-sm font-semibold text-slate-900">
                      Q{idx + 1}. {q.prompt}
                    </p>
                    <div className="space-y-1.5">
                      {q.options.map((opt, optIdx) => (
                        <label
                          key={opt}
                          className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={quizAnswers[q.id] === optIdx}
                            onChange={() =>
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                            }
                            className="accent-[#D95D39]"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="p-4 rounded-xl bg-[#FFF4F0] border border-[#FBC8B6]">
              <p className="text-xs font-bold text-[#BD4827] mb-2">
                Kirkpatrick L1 課後滿意度評分（1–5 顆星）
              </p>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setL1Rating(star)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                      l1Rating === star
                        ? 'bg-[#D95D39] text-white border-[#D95D39]'
                        : 'bg-white text-slate-700 border-[#E7E5E0]'
                    }`}
                  >
                    {star} ★
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveEnrollment(null)}
                className="px-4 py-2 rounded-xl border border-[#DCD9D0] text-xs font-bold text-slate-600"
              >
                稍後再續
              </button>
              <button
                type="button"
                onClick={handleFinishCourse}
                className="px-5 py-2 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs font-bold"
              >
                提交測驗並完成課程
              </button>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* QR CHECK-IN MODAL */}
      <ModalDialog
        open={Boolean(activeQrSession)}
        title="實體課現場 QR Code 簽到牌"
        subtitle={activeQrSession ? `場次代碼：${activeQrSession.locatorCode}` : ''}
        onClose={() => setQrSessionId(null)}
        maxWidth="max-w-md"
      >
        {activeQrSession && (
          <div className="text-center space-y-4">
            <div className="inline-flex p-5 rounded-2xl bg-white border-2 border-slate-900 shadow-sm">
              {/* Crisp deterministic geometric QR illustration */}
              <svg width="160" height="160" viewBox="0 0 21 21" fill="none" aria-label="QR Code">
                <rect width="21" height="21" fill="#FFFFFF" />
                <path
                  d="M1 1h6v6H1V1zm1 1v4h4V2H2zm1 1h2v2H3V3zm11-2h6v6h-6V1zm1 1v4h4V2h-4zm1 1h2v2h-2V3zM1 14h6v6H1v-6zm1 1v4h4v-4H2zm1 1h2v2H3v-2zm6-14h2v2H9V2zm3 0h1v3h-1V2zM9 6h3v2H9V6zm-7 4h3v2H2v-2zm5 0h4v3H7v-3zm5 1h3v2h-3v-2zm4-1h4v2h-4v-2zm-7 4h3v2H9v-2zm4 0h2v4h-2v-4zm3 2h4v3h-4v-3zm-6 2h2v2h-2v-2z"
                  fill="#1E293B"
                />
              </svg>
            </div>
            <p className="text-xs font-mono text-slate-500">Token: {activeQrSession.qrToken}</p>
            <div className="text-left p-4 rounded-xl bg-[#FAF9F6] border border-[#E7E5E0] space-y-3">
              <label className="block text-xs font-bold text-slate-700">
                模擬現場學員手機掃碼報到：
              </label>
              <select
                value={qrCheckInUserId}
                onChange={(e) => setQrCheckInUserId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] bg-white text-xs"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}（{u.employeeNo}）
                    {activeQrSession.checkedInUserIds.includes(u.id) ? ' — 已簽到' : ''}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => checkInIltSession(activeQrSession.id, qrCheckInUserId)}
                className="w-full py-2.5 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs font-bold transition"
              >
                確認掃碼簽到並寫入訓時
              </button>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* ADD COURSE MODAL */}
      <ModalDialog
        open={courseModalOpen}
        title="上架新課程至多語目錄"
        onClose={() => setCourseModalOpen(false)}
      >
        <form onSubmit={handleCreateCourse} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">課程代碼</label>
              <input
                required
                value={newCourseForm.code}
                onChange={(e) => setNewCourseForm({ ...newCourseForm, code: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">課程型態</label>
              <select
                value={newCourseForm.type}
                onChange={(e) =>
                  setNewCourseForm({ ...newCourseForm, type: e.target.value as CourseType })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs bg-white"
              >
                <option value="online">線上課程（SCORM / 影片）</option>
                <option value="ilt">實體課 / 混合工作坊（ILT）</option>
                <option value="certification">法定認證課程</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">課程標題</label>
            <input
              required
              placeholder="例：企業生成式 AI 資安治理實戰"
              value={newCourseForm.title}
              onChange={(e) => setNewCourseForm({ ...newCourseForm, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">課程簡介</label>
            <textarea
              rows={2}
              value={newCourseForm.description}
              onChange={(e) => setNewCourseForm({ ...newCourseForm, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
            />
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">教材內容語系</label>
              <select
                value={newCourseForm.contentLocale}
                onChange={(e) =>
                  setNewCourseForm({
                    ...newCourseForm,
                    contentLocale: e.target.value as LocaleCode,
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs bg-white"
              >
                {(Object.keys(LOCALE_LABELS) as LocaleCode[]).map((loc) => (
                  <option key={loc} value={loc}>
                    {LOCALE_LABELS[loc]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">認證時數（小時）</label>
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={newCourseForm.durationHours}
                onChange={(e) =>
                  setNewCourseForm({ ...newCourseForm, durationHours: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={newCourseForm.isStatutory}
                  onChange={(e) =>
                    setNewCourseForm({ ...newCourseForm, isStatutory: e.target.checked })
                  }
                  className="accent-[#D95D39]"
                />
                <span>標記為法定必修</span>
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCourseModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#DCD9D0] text-xs font-bold text-slate-600"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#D95D39] text-white text-xs font-bold"
            >
              確認上架
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* ADD RULE MODAL */}
      <ModalDialog
        open={ruleModalOpen}
        title="建立動態派訓規則"
        subtitle="系統將依組織樹向下遞迴匹配符合資格的員工"
        onClose={() => setRuleModalOpen(false)}
      >
        <form onSubmit={handleCreateRule} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">規則名稱</label>
            <input
              required
              placeholder="例：海外據點全員英文資安認證"
              value={newRuleForm.name}
              onChange={(e) => setNewRuleForm({ ...newRuleForm, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">指派課程</label>
            <select
              value={newRuleForm.courseId}
              onChange={(e) => setNewRuleForm({ ...newRuleForm, courseId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs bg-white"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  [{c.code}] {c.title}
                </option>
              ))}
            </select>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">目標部門（含子部門）</label>
              <select
                value={newRuleForm.divisionId}
                onChange={(e) => setNewRuleForm({ ...newRuleForm, divisionId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs bg-white"
              >
                <option value="">不限部門</option>
                {divisions.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">工作據點</label>
              <select
                value={newRuleForm.locationId}
                onChange={(e) => setNewRuleForm({ ...newRuleForm, locationId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs bg-white"
              >
                <option value="">不限據點</option>
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">到職天數內（選填）</label>
              <input
                type="number"
                placeholder="例：30"
                value={newRuleForm.maxTenureDays}
                onChange={(e) =>
                  setNewRuleForm({ ...newRuleForm, maxTenureDays: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRuleModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#DCD9D0] text-xs font-bold text-slate-600"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#D95D39] text-white text-xs font-bold"
            >
              儲存規則
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* EXTERNAL TRAINING MODAL */}
      <ModalDialog
        open={extModalOpen}
        title="提交外部訓練與預算補助申請"
        onClose={() => setExtModalOpen(false)}
      >
        <form onSubmit={handleCreateExternal} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">外部課程名稱</label>
              <input
                required
                placeholder="例：Kubernetes 資安與自動化佈署"
                value={extForm.courseTitle}
                onChange={(e) => setExtForm({ ...extForm, courseTitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">主辦機構</label>
              <input
                required
                placeholder="例：資策會 / 恆逸"
                value={extForm.providerName}
                onChange={(e) => setExtForm({ ...extForm, providerName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
              />
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">開課日期</label>
              <input
                type="date"
                value={extForm.trainingDate}
                onChange={(e) => setExtForm({ ...extForm, trainingDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">總時數</label>
              <input
                type="number"
                min={1}
                value={extForm.hours}
                onChange={(e) => setExtForm({ ...extForm, hours: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">預估費用（TWD）</label>
              <input
                type="number"
                min={0}
                value={extForm.estimatedCost}
                onChange={(e) =>
                  setExtForm({ ...extForm, estimatedCost: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">工作關聯性與申請理由</label>
            <textarea
              required
              rows={2}
              value={extForm.justification}
              onChange={(e) => setExtForm({ ...extForm, justification: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setExtModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#DCD9D0] text-xs font-bold text-slate-600"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#D95D39] text-white text-xs font-bold"
            >
              送出簽核
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
