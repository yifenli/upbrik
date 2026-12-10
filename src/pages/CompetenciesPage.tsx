import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Layers,
  PlusCircle,
  Users,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { PageHeader, StatusBadge } from '../components/UiPrimitives';
import { useUpbrikStore } from '../store/useUpbrikStore';
import { analyzeCompetencyGaps } from '../domain/competencyEngine';
import { translate } from '../domain/i18n';

export function CompetenciesPage() {
  const {
    uiLocale,
    tenant,
    users,
    orgUnits,
    courses,
    competencies,
    roleRequirements,
    userCompetencies,
    idpItems,
    addIdpFromCompetencyGap,
    toggleIdpStatus,
  } = useUpbrikStore();

  const t = (key: string) => translate(key, uiLocale, tenant.customGlossary);
  const [selectedUserId, setSelectedUserId] = useState<string>('u-emp1');
  const [viewMode, setViewMode] = useState<'gap' | 'matrix'>('gap');

  const selectedUser = users.find((u) => u.id === selectedUserId) ?? users[0];
  const positionName =
    orgUnits.find((o) => o.id === selectedUser.positionId)?.name ?? '一般職務';

  const gaps = useMemo(
    () =>
      analyzeCompetencyGaps(
        selectedUser.id,
        selectedUser.positionId,
        competencies,
        roleRequirements,
        userCompetencies,
        courses
      ),
    [selectedUser, competencies, roleRequirements, userCompetencies, courses]
  );

  const radarData = gaps.map((g) => ({
    subject: g.competency.name,
    目前等級: g.currentLevel,
    職位要求: g.requiredLevel,
  }));

  const userIdps = idpItems.filter((i) => i.userId === selectedUser.id);

  return (
    <div>
      <PageHeader
        title={`${t('nav.competencies')}（Skill Gap × IDP × 團隊矩陣）`}
        description="將職位職能要求與員工現況比對，落差項目一鍵轉化為個人發展計畫（IDP）並自動派訓對應課程。"
        actions={
          <div className="inline-flex bg-white border border-[#E7E5E0] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('gap')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'gap' ? 'bg-[#1E293B] text-white' : 'text-slate-600'
              }`}
            >
              個人職能落差與 IDP
            </button>
            <button
              type="button"
              onClick={() => setViewMode('matrix')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'matrix' ? 'bg-[#1E293B] text-white' : 'text-slate-600'
              }`}
            >
              團隊技能矩陣（People Matrix）
            </button>
          </div>
        }
      />

      {viewMode === 'gap' ? (
        <div className="space-y-6">
          {/* User Selector Bar */}
          <div className="bg-white rounded-2xl border border-[#E7E5E0] p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-xs font-bold text-slate-600">檢視員工職能模型：</label>
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-[#DCD9D0] bg-[#FAF9F6] text-xs font-bold"
              >
                {users
                  .filter((u) =>
                    roleRequirements.some((r) => r.positionId === u.positionId)
                  )
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}（{orgUnits.find((o) => o.id === u.positionId)?.name}）
                    </option>
                  ))}
              </select>
              <StatusBadge tone="info">對應職位模型：{positionName}</StatusBadge>
            </div>
            <div className="text-xs text-slate-500">
              共偵測{' '}
              <strong className="text-[#D95D39]">
                {gaps.filter((g) => g.gap < 0).length} 項
              </strong>{' '}
              需優先補強職能
            </div>
          </div>

          {/* Radar + Gap Action Cards */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E7E5E0] p-5">
              <h2 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#D95D39]" />
                <span>職能雷達落差圖（Scale 0–5）</span>
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                橘色為目前評定等級，深灰虛線為該職位目標水準
              </p>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#E7E5E0" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#334155' }} />
                    <PolarRadiusAxis domain={[0, 5]} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Radar
                      name="職位要求"
                      dataKey="職位要求"
                      stroke="#1E293B"
                      fill="#94A3B8"
                      fillOpacity={0.2}
                    />
                    <Radar
                      name="目前等級"
                      dataKey="目前等級"
                      stroke="#D95D39"
                      fill="#D95D39"
                      fillOpacity={0.4}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              {gaps.map((item) => (
                <div
                  key={item.competency.id}
                  className="bg-white rounded-2xl border border-[#E7E5E0] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{item.competency.name}</h3>
                      <StatusBadge
                        tone={item.gap < 0 ? 'danger' : item.gap > 0 ? 'success' : 'neutral'}
                      >
                        {item.gap < 0
                          ? `落差 ${item.gap} 級（需補強）`
                          : item.gap > 0
                          ? `超越標準 +${item.gap}`
                          : '符合職位標準'}
                      </StatusBadge>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{item.competency.description}</p>
                    <p className="text-xs font-semibold text-slate-700 mt-2 tabular-nums">
                      目前 Lv.{item.currentLevel} / 目標 Lv.{item.requiredLevel}
                    </p>
                    {item.recommendedCourses.length > 0 && (
                      <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#0F766E] font-semibold">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>推薦課程：{item.recommendedCourses[0].title}</span>
                      </div>
                    )}
                  </div>

                  {item.gap < 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        addIdpFromCompetencyGap({
                          userId: selectedUser.id,
                          competencyId: item.competency.id,
                          courseId: item.recommendedCourses[0]?.id,
                          title: `補強「${item.competency.name}」（Lv.${item.currentLevel} → Lv.${item.requiredLevel}）`,
                          actionPlan: item.recommendedCourses[0]
                            ? `完成推薦課程「${item.recommendedCourses[0].title}」並於下季專案實戰應用`
                            : `安排主管 1-on-1 教練輔導與實務演練`,
                        })
                      }
                      className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D95D39] hover:bg-[#BD4827] text-white text-xs font-bold transition"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>一鍵轉入 IDP 並派課</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Individual Development Plan (IDP) List */}
          <div className="bg-white rounded-2xl border border-[#E7E5E0] p-5">
            <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#0F766E]" />
              <span>{selectedUser.name} 的個人發展計畫（IDP）</span>
            </h2>
            {userIdps.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">
                尚未建立 IDP 項目，點選上方紅色落差卡片的「一鍵轉入 IDP 並派課」即可自動產生。
              </p>
            ) : (
              <div className="divide-y divide-[#EFECE6]">
                {userIdps.map((idp) => (
                  <div
                    key={idp.id}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{idp.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{idp.actionPlan}</p>
                      <p className="text-[11px] text-slate-400 mt-1">預計完成日：{idp.dueDate}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleIdpStatus(idp.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] hover:bg-white text-xs font-bold text-slate-700"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E]" />
                      <span>
                        {idp.status === 'completed'
                          ? '已完成'
                          : idp.status === 'in_progress'
                          ? '進行中（點此切換）'
                          : '計畫中（點此開始）'}
                      </span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* TEAM PEOPLE MATRIX */
        <div className="bg-white rounded-2xl border border-[#E7E5E0] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EFECE6] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#D95D39]" />
              <h2 className="text-sm font-bold text-slate-900">
                全公司團隊技能熱力矩陣（People Matrix）
              </h2>
            </div>
            <span className="text-xs text-slate-500">色階：Lv.4–5 專家綠 ｜ Lv.3 熟練藍 ｜ Lv.1–2 待培育橘</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FAF9F6] border-b border-[#E7E5E0]">
                  <th className="py-3 px-4 font-bold text-slate-600">員工 / 職位</th>
                  {competencies.map((c) => (
                    <th key={c.id} className="py-3 px-3 font-bold text-slate-600 text-center">
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FAF9F6]/60">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{u.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {orgUnits.find((o) => o.id === u.positionId)?.name}
                      </div>
                    </td>
                    {competencies.map((c) => {
                      const rating = userCompetencies.find(
                        (r) => r.userId === u.id && r.competencyId === c.id
                      );
                      const lvl = rating?.currentLevel;
                      return (
                        <td key={c.id} className="py-3 px-3 text-center">
                          {typeof lvl === 'number' ? (
                            <span
                              className={`inline-flex items-center justify-center w-9 h-7 rounded-lg font-extrabold tabular-nums ${
                                lvl >= 4
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : lvl === 3
                                  ? 'bg-sky-100 text-sky-800'
                                  : 'bg-[#FFF4F0] text-[#BD4827] border border-[#FBC8B6]'
                              }`}
                            >
                              L{lvl}
                            </span>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
