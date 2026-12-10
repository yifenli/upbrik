import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  TrendingUp,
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
import { PageHeader, StatCard, StatusBadge } from '../components/UiPrimitives';
import { useUpbrikStore } from '../store/useUpbrikStore';
import { calculateComplianceSummary } from '../domain/complianceEngine';
import { calculateCalibrationDistribution, REVIEW_STEP_LABELS } from '../domain/performanceEngine';
import { translate } from '../domain/i18n';
import { TODAY_ISO } from '../data/seedData';

export function DashboardPage() {
  const {
    currentRole,
    currentUserId,
    uiLocale,
    tenant,
    users,
    orgUnits,
    courses,
    enrollments,
    externalRequests,
    reviewCycles,
    reviewAssignments,
    simulateSendReminder,
  } = useUpbrikStore();

  const t = (key: string) => translate(key, uiLocale, tenant.customGlossary);
  const currentUser = users.find((u) => u.id === currentUserId) ?? users[0];

  const compliance = calculateComplianceSummary(
    users,
    courses,
    enrollments,
    tenant.annualStatutoryHours,
    TODAY_ISO
  );

  const activeCycle = reviewCycles[0];
  const completedReviews = reviewAssignments.filter((r) => r.currentStep === 'completed').length;
  const reviewCompletionPct =
    reviewAssignments.length > 0
      ? Math.round((completedReviews / reviewAssignments.length) * 100)
      : 0;

  const calibrationData = calculateCalibrationDistribution(
    reviewAssignments,
    activeCycle?.targetDistribution ?? { S: 10, A: 20, B: 50, C: 15, D: 5 }
  );

  // Division hours chart
  const divisions = orgUnits.filter((ou) => ou.type === 'division' && ou.parentId !== null);
  const divisionChartData = divisions.map((div) => {
    const divRows = compliance.rows.filter((r) => r.user.divisionId === div.id);
    const avgHours =
      divRows.length > 0
        ? Math.round(
            (divRows.reduce((sum, r) => sum + r.completedHours, 0) / divRows.length) * 10
          ) / 10
        : 0;
    return {
      name: div.name.replace('處', '').replace('部', ''),
      平均完訓時數: avgHours,
      法定目標: tenant.annualStatutoryHours,
    };
  });

  const pendingExternalCount = externalRequests.filter((r) => r.status === 'pending').length;
  const overdueEnrollments = enrollments.filter((e) => e.status === 'overdue');

  return (
    <div>
      <PageHeader
        title={`${t('nav.dashboard')} — 歡迎回來，${currentUser.name}`}
        description={`目前身分：${t(`role.${currentRole}`)} ｜ 企業租戶：${tenant.name} ｜ 年度法定訓時基準：${tenant.annualStatutoryHours} 小時`}
        actions={
          <>
            <button
              type="button"
              onClick={() =>
                simulateSendReminder(
                  'line',
                  `催辦 ${overdueEnrollments.length} 筆逾期課程與 ${reviewAssignments.length - completedReviews} 份進行中績效表單`
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs font-bold shadow-xs transition"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>一鍵 LINE 催辦待辦</span>
            </button>
            <Link
              to="/app/performance"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D95D39] hover:bg-[#BD4827] text-white text-xs font-bold shadow-xs transition"
            >
              <span>前往{t('nav.performance')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </>
        }
      />

      {/* Top 4 KPI Stat Cards */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="年度法定訓時合規率"
          value={`${compliance.complianceRatePct}%`}
          subtext={`${compliance.compliantUserCount} / ${compliance.totalUsers} 位在職員工達標`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          accent="sage"
        />
        <StatCard
          label={`${t('nav.performance')}結案進度`}
          value={`${reviewCompletionPct}%`}
          subtext={`共 ${reviewAssignments.length} 份評核表（${reviewAssignments.filter((r) => r.currentStep === 'calibration').length} 份待校準）`}
          icon={<ClipboardCheck className="w-5 h-5" />}
          accent="brick"
        />
        <StatCard
          label="訓練成效 Kirkpatrick L1 / L2"
          value={`${compliance.avgL1Rating} ★`}
          subtext={`前後測平均進步 +${compliance.avgL2GainPct} 分`}
          icon={<TrendingUp className="w-5 h-5" />}
          accent="slate"
        />
        <StatCard
          label="逾期與 30 天證照到期預警"
          value={`${compliance.overdueEnrollmentsCount + compliance.expiringSoonCount} 件`}
          subtext={`逾期 ${compliance.overdueEnrollmentsCount} 筆 · 即將到期證照 ${compliance.expiringSoonCount} 張`}
          icon={<AlertTriangle className="w-5 h-5" />}
          accent="amber"
        />
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl border border-[#E7E5E0] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">各部門平均完訓時數 vs 法定基準</h2>
              <p className="text-xs text-slate-500 mt-0.5">即時彙整線上課、實體課 QR 簽到與認證時數</p>
            </div>
            <StatusBadge tone="info">FY 2026</StatusBadge>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={divisionChartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE6" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Legend
                  wrapperStyle={{ fontSize: 12 }}
                  formatter={(value) => <span className="text-slate-600 font-medium">{value}</span>}
                />
                <Bar dataKey="平均完訓時數" fill="#0F766E" radius={[6, 6, 0, 0]} />
                <Bar dataKey="法定目標" fill="#E2E8F0" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E7E5E0] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">{t('term.calibration')}評等實際分佈 vs 目標常態配比</h2>
              <p className="text-xs text-slate-500 mt-0.5">{activeCycle?.name}</p>
            </div>
            <Link to="/app/performance" className="text-xs font-bold text-[#D95D39] hover:underline">
              開啟校準會議 →
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={calibrationData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE6" />
                <XAxis dataKey="grade" tick={{ fontSize: 12, fontWeight: 700, fill: '#1E293B' }} />
                <YAxis unit="%" tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip formatter={(val: number) => `${val}%`} />
                <Legend
                  wrapperStyle={{ fontSize: 12 }}
                  formatter={(value) => <span className="text-slate-600 font-medium">{value}</span>}
                />
                <Bar dataKey="actualPct" name="目前實際佔比 %" fill="#D95D39" radius={[6, 6, 0, 0]} />
                <Bar dataKey="targetPct" name="目標常態配比 %" fill="#CBD5E1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Action Queues Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Pending Performance Reviews */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E7E5E0] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900">進行中評核進度追蹤</h2>
            <Link to="/app/performance" className="text-xs font-bold text-[#D95D39] hover:underline">
              查看 HR 救火控制台 →
            </Link>
          </div>
          <div className="divide-y divide-[#EFECE6]">
            {reviewAssignments.slice(0, 5).map((ra) => {
              const emp = users.find((u) => u.id === ra.employeeId);
              return (
                <div key={ra.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center">
                      {emp?.avatarInitials}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{emp?.name}</p>
                      <p className="text-xs text-slate-500">
                        截止日：{ra.dueDate}
                        {ra.matrixEvaluatorId ? ' · 含跨單位 PM 評核' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    {ra.finalScore && (
                      <span className="text-xs font-bold text-slate-700 tabular-nums">
                        {ra.finalScore.toFixed(2)} 分
                      </span>
                    )}
                    <StatusBadge
                      tone={
                        ra.currentStep === 'completed'
                          ? 'success'
                          : ra.currentStep === 'calibration'
                          ? 'brick'
                          : 'info'
                      }
                    >
                      {REVIEW_STEP_LABELS[ra.currentStep]}
                    </StatusBadge>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Urgent HR/Manager Alerts */}
        <div className="bg-white rounded-2xl border border-[#E7E5E0] p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 mb-4">待處理營運項目</h2>
            <div className="space-y-3">
              <Link
                to="/app/learning"
                className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-50/70 border border-rose-200/70 hover:bg-rose-50 transition"
              >
                <Clock className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-rose-900">
                    {overdueEnrollments.length} 筆逾期必修課程
                  </p>
                  <p className="text-[11px] text-rose-700 mt-0.5">
                    包含日本與台北據點法定合規課程未完成
                  </p>
                </div>
              </Link>

              <Link
                to="/app/learning"
                className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/70 hover:bg-amber-50 transition"
              >
                <Award className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-amber-900">
                    {pendingExternalCount} 筆外訓補助申請待簽核
                  </p>
                  <p className="text-[11px] text-amber-800 mt-0.5">
                    核准後自動計入部門訓練預算與員工個人時數
                  </p>
                </div>
              </Link>

              <Link
                to="/app/competencies"
                className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F0FDFA] border border-teal-200/70 hover:bg-teal-50 transition"
              >
                <BookOpen className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-teal-900">
                    職能落差自動推薦課程就緒
                  </p>
                  <p className="text-[11px] text-teal-800 mt-0.5">
                    已偵測研發與 PM 團隊關鍵 Skill Gap，可一鍵加入 IDP
                  </p>
                </div>
              </Link>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#EFECE6] text-[11px] text-slate-400">
            所有儀表板指標隨操作即時更新，並支援 CSV 合規報表匯出。
          </div>
        </div>
      </div>
    </div>
  );
}
