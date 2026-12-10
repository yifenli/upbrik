import { useState, type ReactNode } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Globe,
  Info,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Target,
  AlertTriangle,
  UserCircle2,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useUpbrikStore } from '../store/useUpbrikStore';
import { LOCALE_LABELS, translate } from '../domain/i18n';
import type { LocaleCode, UserRole } from '../domain/types';

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const {
    currentRole,
    currentUserId,
    uiLocale,
    tenant,
    users,
    toasts,
    switchRole,
    setUiLocale,
    dismissToast,
    resetDemoData,
  } = useUpbrikStore();

  const currentUser = users.find((u) => u.id === currentUserId) ?? users[0];
  const t = (key: string) => translate(key, uiLocale, tenant.customGlossary);
  const customGlossaryCount = Object.values(tenant.customGlossary).filter((v) => v.trim()).length;

  const navGroups = [
    {
      heading: '核心工作台',
      items: [
        { to: '/app/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
        { to: '/app/learning', label: t('nav.learning'), icon: BookOpen },
        { to: '/app/performance', label: t('nav.performance'), icon: ClipboardCheck },
        { to: '/app/competencies', label: t('nav.competencies'), icon: Target },
      ],
    },
    {
      heading: '組織與治理',
      items: [
        { to: '/app/org', label: t('nav.org'), icon: Building2 },
        { to: '/app/analytics', label: t('nav.analytics'), icon: BarChart3 },
      ],
    },
  ];

  const allNav = navGroups.flatMap((g) => g.items);
  const currentNavLabel =
    allNav.find((item) => location.pathname.startsWith(item.to))?.label ?? t('nav.dashboard');

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#EFECE6] text-[#18181B] border-r border-[#E2DFD7]">
      {/* Brand Header */}
      <div className="px-5 h-16 border-b border-[#E2DFD7] flex items-center justify-between">
        <Link to="/" onClick={() => setMobileMenuOpen(false)}>
          <BrandLogo />
        </Link>
        <button
          type="button"
          className="lg:hidden p-1.5 rounded-lg text-[#57534E] hover:text-[#18181B]"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="關閉選單"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tenant Switcher Summary */}
      <div className="px-4 pt-4 pb-2">
        <div className="px-3 py-2.5 rounded-lg bg-[#F7F6F2] border border-[#E4E0D8]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold tracking-wider uppercase text-[#78716C]">
              Workspace
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#16695C]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16695C]" />
              營運中
            </span>
          </div>
          <p className="text-[13px] font-bold text-[#18181B] mt-1 truncate">{tenant.name}</p>
          <p className="text-[11px] text-[#78716C] mt-0.5">台北 · 台中 · 東京 · 胡志明</p>
        </div>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 px-3 py-3 space-y-5 overflow-y-auto" aria-label="主要導覽">
        {navGroups.map((group) => (
          <div key={group.heading}>
            <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#78716C]">
              {group.heading}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                        isActive
                          ? 'bg-white text-[#18181B] font-semibold shadow-[0_1px_2px_rgba(24,24,27,0.06)] border border-[#E4E0D8]'
                          : 'text-[#57534E] hover:bg-[#E7E3DB]/70 hover:text-[#18181B] border border-transparent'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-[#C84B28]" />
                        )}
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-[#C84B28]' : 'text-[#78716C] group-hover:text-[#18181B]'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer Account & Utility */}
      <div className="p-3.5 border-t border-[#E2DFD7] space-y-2.5 bg-[#EBE7DF]/60">
        {customGlossaryCount > 0 && (
          <div className="px-2.5 py-1.5 rounded-md bg-[#FDF3EF] border border-[#F5C3B0] text-[11px] font-medium text-[#AE3D1E]">
            已套用 {customGlossaryCount} 項自訂企業術語
          </div>
        )}
        <div className="flex items-center gap-2.5 px-1">
          <div className="w-8 h-8 rounded-lg bg-[#18181B] text-stone-100 font-bold text-xs flex items-center justify-center shrink-0">
            {currentUser?.avatarInitials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#18181B] truncate">{currentUser?.name}</p>
            <p className="text-[11px] text-[#78716C] truncate">{currentUser?.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Link
            to="/"
            className="flex-1 inline-flex items-center justify-center gap-1 text-[11px] font-medium text-[#57534E] hover:text-[#18181B] bg-white border border-[#E4E0D8] rounded-lg py-1.5 transition"
          >
            <span>{t('nav.landing')}</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
          <button
            type="button"
            onClick={resetDemoData}
            title={t('common.resetDemo')}
            aria-label={t('common.resetDemo')}
            className="p-1.5 rounded-lg text-[#57534E] hover:text-[#18181B] bg-white border border-[#E4E0D8] transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F6F2]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen no-print">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 max-w-[85vw] h-full shadow-2xl">{SidebarContent}</div>
          <div className="flex-1 bg-stone-950/40" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Enterprise Top Header */}
        <header className="sticky top-0 z-30 bg-[#F7F6F2]/92 backdrop-blur-md border-b border-[#E4E0D8] px-4 lg:px-8 h-14 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-[#57534E] hover:bg-[#EFECE6]"
              aria-label="開啟導覽選單"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-[#78716C] truncate">
              <span className="hidden sm:inline">{tenant.name}</span>
              <span className="hidden sm:inline text-stone-300">/</span>
              <span className="font-semibold text-[#18181B] truncate">{currentNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Restrained View-As Role Switcher */}
            <div className="inline-flex items-center gap-1.5 bg-white border border-[#E4E0D8] rounded-lg px-2.5 py-1">
              <UserCircle2 className="w-3.5 h-3.5 text-[#C84B28]" />
              <label htmlFor="role-view-select" className="hidden md:inline text-[11px] text-[#78716C]">
                檢視視角
              </label>
              <select
                id="role-view-select"
                aria-label="切換檢視身分"
                value={currentRole}
                onChange={(e) => switchRole(e.target.value as UserRole)}
                className="text-xs font-semibold text-[#18181B] bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="hr_admin">{t('role.hr_admin')}</option>
                <option value="manager">{t('role.manager')}</option>
                <option value="employee">{t('role.employee')}</option>
              </select>
            </div>

            {/* UI Locale Switcher */}
            <div className="inline-flex items-center gap-1.5 bg-white border border-[#E4E0D8] rounded-lg px-2.5 py-1">
              <Globe className="w-3.5 h-3.5 text-[#16695C]" />
              <label htmlFor="ui-locale-select" className="sr-only">
                {t('common.uiLocale')}
              </label>
              <select
                id="ui-locale-select"
                value={uiLocale}
                onChange={(e) => setUiLocale(e.target.value as LocaleCode)}
                className="text-xs font-semibold text-[#18181B] bg-transparent focus:outline-none cursor-pointer"
              >
                {(Object.keys(LOCALE_LABELS) as LocaleCode[]).map((code) => (
                  <option key={code} value={code}>
                    {LOCALE_LABELS[code]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1380px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Live Toast Stack */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none no-print">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-2.5 bg-[#18181B] text-stone-100 px-4 py-3 rounded-lg shadow-xl border border-stone-700 text-xs leading-relaxed"
          >
            {toast.tone === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
            {toast.tone === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />}
            {toast.tone === 'info' && <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />}
            <span className="flex-1">{toast.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-stone-400 hover:text-white"
              aria-label="關閉通知"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
