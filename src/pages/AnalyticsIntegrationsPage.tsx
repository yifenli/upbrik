import {
  BellRing,
  CheckCircle2,
  Code2,
  Database,
  FileDown,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader, StatusBadge } from '../components/UiPrimitives';
import { useUpbrikStore } from '../store/useUpbrikStore';
import { calculateComplianceSummary, downloadCsv } from '../domain/complianceEngine';
import { translate } from '../domain/i18n';
import { TODAY_ISO } from '../data/seedData';

export function AnalyticsIntegrationsPage() {
  const {
    uiLocale,
    tenant,
    users,
    orgUnits,
    courses,
    enrollments,
    notificationChannels,
    toggleNotificationChannel,
    simulateSendReminder,
  } = useUpbrikStore();

  const t = (key: string) => translate(key, uiLocale, tenant.customGlossary);
  const compliance = calculateComplianceSummary(
    users,
    courses,
    enrollments,
    tenant.annualStatutoryHours,
    TODAY_ISO
  );

  const exportTtqsCsv = () => {
    downloadCsv(
      'upbrik_ttqs_compliance_2026.csv',
      ['員工編號', '姓名', '部門', '工作據點', '年度總完訓時數', '法定課程時數', '逾期筆數', '30天到期證照', '合規狀態'],
      compliance.rows.map((r) => [
        r.user.employeeNo,
        r.user.name,
        orgUnits.find((o) => o.id === r.user.divisionId)?.name ?? '',
        orgUnits.find((o) => o.id === r.user.locationId)?.name ?? '',
        r.completedHours,
        r.statutoryHours,
        r.overdueCount,
        r.expiringSoonCount,
        r.isCompliant ? '合規達標' : '待追蹤',
      ])
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Compliance & Integrations"
        title={t('nav.analytics')}
        description="提供 TTQS 法定訓時稽核報表匯出、LINE / Microsoft Teams 推播通道管理與 Open API 整合設定。"
        actions={
          <button
            type="button"
            onClick={exportTtqsCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16695C] hover:bg-teal-800 text-white text-xs font-semibold transition"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>匯出 TTQS 法定訓時報表 CSV</span>
          </button>
        }
      />

      {/* TTQS & Statutory Compliance Table */}
      <div className="bg-white rounded-2xl border border-[#E7E5E0] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EFECE6] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
              <span>FY 2026 全員法定訓時與 TTQS 稽核佐證明細</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              年度法定標準：{tenant.annualStatutoryHours} 小時 ｜ 全公司達標率：
              <strong className="text-[#0F766E]">{compliance.complianceRatePct}%</strong> ｜ Kirkpatrick L1 平均{' '}
              <strong>{compliance.avgL1Rating} ★</strong> ／ L2 進步{' '}
              <strong>+{compliance.avgL2GainPct} 分</strong>
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#E7E5E0] text-slate-500">
                <th className="py-3 px-4 font-bold">員工</th>
                <th className="py-3 px-3 font-bold">部門 / 據點</th>
                <th className="py-3 px-3 font-bold text-right">年度總時數</th>
                <th className="py-3 px-3 font-bold text-right">法定必修時數</th>
                <th className="py-3 px-3 font-bold text-center">逾期課程</th>
                <th className="py-3 px-3 font-bold text-center">30天到期證照</th>
                <th className="py-3 px-4 font-bold text-right">合規判定</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {compliance.rows.map((row) => (
                <tr key={row.user.id} className="hover:bg-[#FAF9F6]/60">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{row.user.name}</div>
                    <div className="text-[11px] text-slate-400">{row.user.employeeNo}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-600">
                    {orgUnits.find((o) => o.id === row.user.divisionId)?.name} ·{' '}
                    {orgUnits.find((o) => o.id === row.user.locationId)?.name}
                  </td>
                  <td className="py-3 px-3 text-right font-extrabold tabular-nums text-slate-900">
                    {row.completedHours} hr
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums text-slate-600">
                    {row.statutoryHours} hr
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums">
                    {row.overdueCount > 0 ? (
                      <StatusBadge tone="danger">{row.overdueCount} 筆</StatusBadge>
                    ) : (
                      <span className="text-slate-400">0</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center tabular-nums">
                    {row.expiringSoonCount > 0 ? (
                      <StatusBadge tone="warning">{row.expiringSoonCount} 張</StatusBadge>
                    ) : (
                      <span className="text-slate-400">0</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <StatusBadge tone={row.isCompliant ? 'success' : 'warning'}>
                      {row.isCompliant ? '合規達標' : '需追催'}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ASIAN MESSAGING CHANNELS (LINE / TEAMS / EMAIL) */}
      <div className="grid lg:grid-cols-3 gap-5">
        {notificationChannels.map((ch) => (
          <div
            key={ch.id}
            className="bg-white rounded-2xl border border-[#E7E5E0] p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <BellRing className="w-4 h-4 text-[#D95D39]" />
                  <span className="text-xs font-extrabold uppercase text-slate-500">{ch.id}</span>
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ch.enabled}
                    onChange={() => toggleNotificationChannel(ch.id)}
                    className="accent-[#0F766E]"
                  />
                  <span>{ch.enabled ? '已啟用' : '已停用'}</span>
                </label>
              </div>
              <h3 className="text-sm font-bold text-slate-900 mt-2">{ch.label}</h3>
              <p className="text-[11px] font-mono text-slate-400 mt-1 break-all">
                {ch.webhookHint}
              </p>
              <div className="mt-3 p-3 rounded-xl bg-[#FAF9F6] border border-[#EFECE6] text-xs text-slate-700 leading-relaxed">
                {ch.templatePreview}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#EFECE6]">
              <span className="text-[11px] text-slate-500 tabular-nums">
                本月已推播 <strong>{ch.lastSentCount}</strong> 次
              </span>
              <button
                type="button"
                disabled={!ch.enabled}
                onClick={() => simulateSendReminder(ch.id, '測試催辦逾期課程與待評核表單')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1E293B] hover:bg-[#D95D39] disabled:opacity-40 text-white text-xs font-bold transition"
              >
                <Send className="w-3 h-3" />
                <span>發送測試推播</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ENTERPRISE OPEN API & MULTI-TENANT DB READINESS */}
      <div className="bg-[#18181B] text-stone-100 rounded-xl p-6 grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-400">
            <Code2 className="w-4 h-4" />
            <span>Open API v1 / HRIS 雙向整合就緒</span>
          </div>
          <h3 className="text-base font-bold">標準 REST Webhook 與 SSO 串接端點</h3>
          <div className="p-3.5 rounded-xl bg-slate-900/90 font-mono text-[11px] text-emerald-300 space-y-1">
            <div>POST /api/v1/tenants/woodsen/hris-sync/employees</div>
            <div>POST /api/v1/learning/rules/:ruleId/evaluate</div>
            <div>GET  /api/v1/reports/ttqs-compliance?fy=2026</div>
            <div>POST /api/v1/performance/reviews/:id/rescue-reopen</div>
          </div>
        </div>
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400">
            <Database className="w-4 h-4" />
            <span>PostgreSQL / Supabase 多租戶 RLS Schema 已內建</span>
          </div>
          <h3 className="text-base font-bold">一鍵從沙盒展示升級為雲端商用資料庫</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            本產品程式碼庫已內含完整 13 張核心資料表遷移檔（
            <code className="px-1.5 py-0.5 rounded bg-slate-800 text-emerald-300 font-mono text-[11px]">
              supabase/migrations/001_upbrik_schema.sql
            </code>
            ）與 Row-Level Security 租戶隔離設定，支援免費靜態站台先上線獲客，再零痛接上 Supabase 正式多租戶後端。
          </p>
          <div className="pt-1 inline-flex items-center gap-2 text-xs text-emerald-300 font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <span>已通過 11 項核心領域引擎 TDD 自動化測試</span>
          </div>
        </div>
      </div>
    </div>
  );
}
