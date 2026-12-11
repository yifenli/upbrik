import { Link } from 'react-router-dom';
import { ArrowRight, Bell } from 'lucide-react';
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
import { MetricStrip, PageHeader, StatusBadge } from '../components/UiPrimitives';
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
    <div className="space-y-6">
      <PageHeader
        eyebrow={`FY 2026 · ${t(`role.${currentRole}`)}視角`}
        title={`${t('nav.dashboard')} — ${currentUser.name}`}
        description={`${tenant.name} ｜ 年度法定訓時基準 ${tenant.annualStatutoryHours} 小時`}
        actions={
          <>
            <button
              type="button"
              onClick={() =>
                simulateSendReminder(
                  'line',
                  `發送 ${overdueEnrollments.length} 筆逾期課程與 ${reviewAssignments.length - completedReviews} 份進行中評核提醒`
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#DCD7CE] hover:bg-[#EFECE6]/70 text-[#18181B] text-xs font-semibold transition-colors"
            >
              <Bell className="w-3.5 h-3.5 text-[#16695C]" />
              <span>發送 LINE 待辦提醒</span>
            </button>
            <Link
              to="/app/performance"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C84B28] hover:bg-[#AE3D1E] text-white text-xs font-semibold transition-colors"
            >
              <span>進入{t('nav.performance')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </>
        }
      />

      {/* Unified Architectural Hairline Metric Strip */}
      <MetricStrip
        items={[
          {
            label: '年度法定訓時合規率',
            value: `${compliance.complianceRatePct}%`,
            detail: `${compliance.compliantUserCount} / ${compliance.totalUsers} 位在職員工達標`,
            emphasis: 'pine',
          },
          {
            label: `${t('nav.performance')}結案進度`,
            value: `${reviewCompletionPct}%`,
            detail: `共 ${reviewAssignments.length} 份評核表，${reviewAssignments.filter((r) => r.currentStep === 'calibration').length} 份待校準`,
            emphasis: 'brick',
          },
          {
            label: '訓練成效 Kirkpatrick L1 / L2',
            value: `${compliance.avgL1Rating} / 5.0`,
            detail: `前後測平均進步 +${compliance.avgL2GainPct} 分`,
          },
          {
            label: '逾期與 30 天到期證照',
            value: `${compliance.overdueEnrollmentsCount + compliance.expiringSoonCount} 件`,
            detail: `逾期課程 ${compliance.overdueEnrollmentsCount} 筆 · 將到期證照 ${compliance.expiringSoonCount} 張`,
            emphasis: 'amber',
          },
        ]}
      />

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#E4E0D8] p-5">
          <div className="flex items-baseline justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#18181B]">各部門平均完訓時數與法定基準</h2>
              <p className="text-xs text-[#78716C] mt-0.5">彙整線上課、實體課 QR 簽到與認證時數</p>
            </div>
            <span className="text-[11px] font-mono text-[#78716C]">FY 2026</span>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={divisionChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE6" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#57534E' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#78716C' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E4E0D8',
                    fontSize: 12,
                    boxShadow: '0 8px 24px -8px rgba(0,0,0,0.12)',
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 12 }}
                  formatter={(value) => <span className="text-[#57534E] font-medium">{value}</span>}
                />
                <Bar dataKey="平均完訓時數" fill="#16695C" radius={[4, 4, 0, 0]} maxBarSize={32} isAnimationActive={false} />
                <Bar dataKey="法定目標" fill="#DCD7CE" radius={[4, 4, 0, 0]} maxBarSize={32} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E4E0D8] p-5">
          <div className="flex items-baseline justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#18181B]">{t('term.calibration')}分佈與目標配比</h2>
              <p className="text-xs text-[#78716C] mt-0.5">{activeCycle?.name}</p>
            </div>
            <Link to="/app/performance" className="text-xs font-semibold text-[#C84B28] hover:underline">
              開啟校準會議
            </Link>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={calibrationData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE6" vertical={false} />
                <XAxis dataKey="grade" tick={{ fontSize: 12, fontWeight: 700, fill: '#18181B' }} axisLine={false} tickLine={false} />
                <YAxis unit="%" tick={{ fontSize: 11, fill: '#78716C' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(val: number) => `${val}%`}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E4E0D8',
                    fontSize: 12,
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 12 }}
                  formatter={(value) => <span className="text-[#57534E] font-medium">{value}</span>}
                />
                <Bar dataKey="actualPct" name="目前實際佔比 %" fill="#C84B28" radius={[4, 4, 0, 0]} maxBarSize={32} isAnimationActive={false} />
                <Bar dataKey="targetPct" name="目標常態配比 %" fill="#DCD7CE" radius={[4, 4, 0, 0]} maxBarSize={32} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Action Queues Row */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-xl border border-[#E4E0D8] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EFECE6] flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#18181B]">進行中評核進度</h2>
            <Link to="/app/performance" className="text-xs font-semibold text-[#C84B28] hover:underline">
              前往 HR 維運台
            </Link>
          </div>
          <div className="divide-y divide-[#F1EFEA]">
            {reviewAssignments.slice(0, 5).map((ra) => {
              const emp = users.find((u) => u.id === ra.employeeId);
              return (
                <div key={ra.id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-md bg-[#EFECE6] text-[#18181B] font-bold text-xs flex items-center justify-center">
                      {emp?.avatarInitials}
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold text-[#18181B]">{emp?.name}</p>
                      <p className="text-[11px] text-[#78716C]">
                        截止日 {ra.dueDate}
                        {ra.matrixEvaluatorId ? ' · 含跨單位 PM 評核' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {ra.finalScore && (
                      <span className="text-xs font-semibold text-[#18181B] tabular-nums">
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

        <div className="lg:col-span-4 bg-white rounded-xl border border-[#E4E0D8] p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#18181B] mb-4">待處理營運事項</h2>
            <div className="divide-y divide-[#F1EFEA]">
              <Link to="/app/learning" className="py-3 block group">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#18181B] group-hover:text-[#C84B28]">
                    逾期必修課程
                  </span>
                  <StatusBadge tone="danger">{overdueEnrollments.length} 筆</StatusBadge>
                </div>
                <p className="text-[11px] text-[#78716C] mt-1">
                  包含東京與台北據點尚未完成之法定合規課程
                </p>
              </Link>

              <Link to="/app/learning" className="py-3 block group">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#18181B] group-hover:text-[#C84B28]">
                    外訓補助待簽核
                  </span>
                  <StatusBadge tone="warning">{pendingExternalCount} 筆</StatusBadge>
                </div>
                <p className="text-[11px] text-[#78716C] mt-1">
                  核准後自動計入部門預算與員工年度訓練時數
                </p>
              </Link>

              <Link to="/app/competencies" className="py-3 block group">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#18181B] group-hover:text-[#C84B28]">
                    職能落差對應課程
                  </span>
                  <StatusBadge tone="success">已就緒</StatusBadge>
                </div>
                <p className="text-[11px] text-[#78716C] mt-1">
                  可檢視研發與 PM 團隊 Skill Gap 並安排至個人 IDP
                </p>
              </Link>
            </div>
          </div>

          <p className="mt-4 pt-3 border-t border-[#EFECE6] text-[11px] text-[#78716C]">
            所有指標皆隨操作即時更新，並可於報表頁匯出 CSV。
          </p>
        </div>
      </div>
    </div>
  );
}
