import { useState } from 'react';
import {
  Building2,
  Globe2,
  Languages,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
  Users,
} from 'lucide-react';
import { ModalDialog, PageHeader, StatusBadge } from '../components/UiPrimitives';
import { useUpbrikStore } from '../store/useUpbrikStore';
import {
  CUSTOMIZABLE_GLOSSARY_FIELDS,
  LOCALE_LABELS,
  translate,
} from '../domain/i18n';
import type { LocaleCode, OrgUnitType, UserRole } from '../domain/types';

const OU_TYPE_LABELS: Record<OrgUnitType, string> = {
  company: '公司法人（Company）',
  division: '部門組織（Division）',
  position: '職位職務（Position）',
  grade: '職等職級（Grade）',
  location: '工作據點（Location）',
};

export function OrgLocalizationPage() {
  const {
    uiLocale,
    tenant,
    orgUnits,
    users,
    setUiLocale,
    updateGlossaryTerm,
    resetGlossary,
    addOrgUnit,
    addUser,
  } = useUpbrikStore();

  const t = (key: string) => translate(key, uiLocale, tenant.customGlossary);
  const [selectedOuType, setSelectedOuType] = useState<OrgUnitType>('division');
  const [ouModalOpen, setOuModalOpen] = useState(false);
  const [userModalOpen, setUserModalOpen] = useState(false);

  const [ouForm, setOuForm] = useState({
    type: 'division' as OrgUnitType,
    code: '',
    name: '',
    parentId: 'div-hq',
  });

  const [userForm, setUserForm] = useState({
    employeeNo: `WS-${Math.floor(400 + Math.random() * 500)}`,
    name: '',
    englishName: '',
    email: '',
    role: 'employee' as UserRole,
    companyId: 'co-tw',
    divisionId: 'div-rd-fe',
    positionId: 'pos-swe',
    gradeId: 'g-3',
    locationId: 'loc-tpe',
    hireDate: '2026-12-08',
    uiLocale: 'zh-TW' as LocaleCode,
  });

  const filteredUnits = orgUnits.filter((o) => o.type === selectedOuType);

  const handleCreateOu = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ouForm.name.trim()) return;
    addOrgUnit({
      type: ouForm.type,
      code: ouForm.code || `OU-${Date.now().toString().slice(-3)}`,
      name: ouForm.name,
      parentId: ouForm.parentId || null,
    });
    setOuModalOpen(false);
    setOuForm({ type: selectedOuType, code: '', name: '', parentId: '' });
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userForm.name.trim() || !userForm.email.trim()) return;
    addUser({
      ...userForm,
      managerId: 'u-mgr',
      preferredContentLocales: [userForm.uiLocale, 'en'],
      status: 'active',
    });
    setUserModalOpen(false);
    setUserForm({
      ...userForm,
      employeeNo: `WS-${Math.floor(400 + Math.random() * 500)}`,
      name: '',
      englishName: '',
      email: '',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${t('nav.org')}（多維 OU × 租戶術語引擎）`}
        description="將實體法人／部門／職位／職等／據點五維解耦，並內建原生亞洲多語與租戶自訂術語即時熱更新。"
        actions={
          <>
            <button
              type="button"
              onClick={() => {
                setOuForm({ type: selectedOuType, code: '', name: '', parentId: '' });
                setOuModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#DCD9D0] hover:bg-slate-50 text-slate-700 text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新增組織單位</span>
            </button>
            <button
              type="button"
              onClick={() => setUserModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D95D39] hover:bg-[#BD4827] text-white text-xs font-bold shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新增員工（即時觸發新人規則）</span>
            </button>
          </>
        }
      />

      {/* DIFFERENTIATOR PANEL: TENANT CUSTOM GLOSSARY + NATIVE ASIAN i18n */}
      <div className="bg-white rounded-2xl border border-[#E7E5E0] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#EFECE6]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D95D39]">
              <Sparkles className="w-4 h-4" />
              <span>核心差異化：原生亞洲多語 × 租戶自訂術語（Tenant Glossary）</span>
            </div>
            <h2 className="text-base font-extrabold text-slate-900 mt-1">
              輸入企業專屬名詞，左側導覽列與全站介面立即同步生效
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              徹底解決 Cornerstone 港陸台詞彙混雜（如「表現」「批核」「電郵」）與專有名詞誤譯（如將 LTI 譯為長期獎勵計劃）的企業痛點。
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF9F6] border border-[#E7E5E0]">
              <Languages className="w-3.5 h-3.5 text-[#0F766E]" />
              <select
                value={uiLocale}
                onChange={(e) => setUiLocale(e.target.value as LocaleCode)}
                className="text-xs font-bold bg-transparent focus:outline-none"
              >
                {(Object.keys(LOCALE_LABELS) as LocaleCode[]).map((loc) => (
                  <option key={loc} value={loc}>
                    {LOCALE_LABELS[loc]}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={resetGlossary}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#DCD9D0] text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>恢復預設</span>
            </button>
          </div>
        </div>

        <div className="mt-4 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CUSTOMIZABLE_GLOSSARY_FIELDS.map((field) => {
            const currentVal = tenant.customGlossary[field.key] ?? '';
            return (
              <div
                key={field.key}
                className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E7E5E0] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">{field.defaultZhTW}</span>
                  <span className="text-[10px] font-mono text-slate-400">{field.key}</span>
                </div>
                <p className="text-[11px] text-slate-500">{field.description}</p>
                <input
                  type="text"
                  value={currentVal}
                  placeholder={`預設：${field.defaultZhTW}`}
                  onChange={(e) => updateGlossaryTerm(field.key, e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-[#DCD9D0] bg-white text-xs font-bold text-[#D95D39] focus:outline-none focus:border-[#D95D39]"
                />
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {field.examples.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => updateGlossaryTerm(field.key, ex)}
                      className="px-2 py-0.5 rounded-md bg-white border border-[#E7E5E0] hover:border-[#D95D39] text-[10px] font-medium text-slate-600"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5-DIMENSIONAL ORG UNITS + USER DIRECTORY */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E7E5E0] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#0F766E]" />
            <h2 className="text-sm font-bold text-slate-900">五維度獨立組織單位樹（Org Units）</h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(OU_TYPE_LABELS) as OrgUnitType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedOuType(type)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${
                  selectedOuType === type
                    ? 'bg-[#1E293B] text-white'
                    : 'bg-[#FAF9F6] text-slate-600 border border-[#E7E5E0]'
                }`}
              >
                {OU_TYPE_LABELS[type].split('（')[0]}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {filteredUnits.map((ou) => {
              const parent = orgUnits.find((p) => p.id === ou.parentId);
              return (
                <div
                  key={ou.id}
                  className="p-3 rounded-xl bg-[#FAF9F6] border border-[#EFECE6] flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono font-bold text-[#D95D39]">
                        {ou.code}
                      </span>
                      <span className="text-xs font-bold text-slate-900">{ou.name}</span>
                    </div>
                    {parent && (
                      <p className="text-[11px] text-slate-400 mt-0.5">上層：{parent.name}</p>
                    )}
                  </div>
                  {ou.defaultLocale && (
                    <StatusBadge tone="info">
                      <Globe2 className="w-3 h-3" />
                      {ou.defaultLocale}
                    </StatusBadge>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E7E5E0] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EFECE6] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#D95D39]" />
              <h2 className="text-sm font-bold text-slate-900">
                集團員工名錄與 RBAC 權限（共 {users.length} 人）
              </h2>
            </div>
            <StatusBadge tone="neutral">
              <Shield className="w-3 h-3" />
              Row-Level Security Ready
            </StatusBadge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FAF9F6] border-b border-[#E7E5E0] text-slate-500">
                  <th className="py-3 px-4 font-bold">員工</th>
                  <th className="py-3 px-3 font-bold">部門 / 據點</th>
                  <th className="py-3 px-3 font-bold">角色 RBAC</th>
                  <th className="py-3 px-3 font-bold">到職日</th>
                  <th className="py-3 px-4 font-bold">UI 語系</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FAF9F6]/60">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{u.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {u.employeeNo} · {u.email}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-slate-600">
                      <div>{orgUnits.find((o) => o.id === u.divisionId)?.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {orgUnits.find((o) => o.id === u.locationId)?.name}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge
                        tone={
                          u.role === 'hr_admin'
                            ? 'brick'
                            : u.role === 'manager'
                            ? 'info'
                            : 'neutral'
                        }
                      >
                        {t(`role.${u.role}`)}
                      </StatusBadge>
                    </td>
                    <td className="py-3 px-3 tabular-nums text-slate-600">{u.hireDate}</td>
                    <td className="py-3 px-4 font-semibold text-[#0F766E]">{u.uiLocale}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ADD ORG UNIT MODAL */}
      <ModalDialog
        open={ouModalOpen}
        title="新增組織單位（Org Unit）"
        onClose={() => setOuModalOpen(false)}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateOu} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">維度類型</label>
            <select
              value={ouForm.type}
              onChange={(e) => setOuForm({ ...ouForm, type: e.target.value as OrgUnitType })}
              className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs bg-white"
            >
              {(Object.keys(OU_TYPE_LABELS) as OrgUnitType[]).map((type) => (
                <option key={type} value={type}>
                  {OU_TYPE_LABELS[type]}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">代碼</label>
              <input
                required
                placeholder="例：RD-AI"
                value={ouForm.code}
                onChange={(e) => setOuForm({ ...ouForm, code: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">單位名稱</label>
              <input
                required
                placeholder="例：AI 演算法部"
                value={ouForm.name}
                onChange={(e) => setOuForm({ ...ouForm, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOuModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#DCD9D0] text-xs font-bold text-slate-600"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#D95D39] text-white text-xs font-bold"
            >
              確認新增
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* ADD USER MODAL */}
      <ModalDialog
        open={userModalOpen}
        title="新增員工資料"
        subtitle="新到職員工可立即被「動態派訓規則引擎」自動偵測並派發新人訓"
        onClose={() => setUserModalOpen(false)}
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">員工編號</label>
              <input
                required
                value={userForm.employeeNo}
                onChange={(e) => setUserForm({ ...userForm, employeeNo: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">中文／當地姓名</label>
              <input
                required
                placeholder="例：黃子軒"
                value={userForm.name}
                onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">企業 Email</label>
              <input
                required
                type="email"
                placeholder="zixuan@woodsen.tw"
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
              />
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">部門</label>
              <select
                value={userForm.divisionId}
                onChange={(e) => setUserForm({ ...userForm, divisionId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs bg-white"
              >
                {orgUnits
                  .filter((o) => o.type === 'division')
                  .map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">工作據點</label>
              <select
                value={userForm.locationId}
                onChange={(e) => setUserForm({ ...userForm, locationId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs bg-white"
              >
                {orgUnits
                  .filter((o) => o.type === 'location')
                  .map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">到職日期</label>
              <input
                type="date"
                value={userForm.hireDate}
                onChange={(e) => setUserForm({ ...userForm, hireDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCD9D0] text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setUserModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#DCD9D0] text-xs font-bold text-slate-600"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#D95D39] text-white text-xs font-bold"
            >
              建立員工
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
