import { useState, type ReactNode } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Building2,
  ClipboardCheck,
  Globe,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Sparkles,
  Target,
  X,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useUpbrikStore } from '../store/useUpbrikStore';
import { LOCALE_LABELS, translate } from '../domain/i18n';
import type { LocaleCode, UserRole } from '../domain/types';

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const navItems = [
    { to: '/app/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { to: '/app/learning', label: t('nav.learning'), icon: BookOpen },
    { to: '/app/performance', label: t('nav.performance'), icon: ClipboardCheck },
    { to: '/app/competencies', label: t('nav.competencies'), icon: Target },
    { to: '/app/org', label: t('nav.org'), icon: Building2 },
    { to: '/app/analytics', label: t('nav.analytics'), icon: BarChart3 },
  ];

  const roles: Array<{ id: UserRole; label: string }> = [
    { id: 'hr_admin', label: t('role.hr_admin') },
    { id: 'manager', label: t('role.manager') },
    { id: 'employee', label: t('role.employee') },
  ];

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#1E293B] text-slate-100">
      <div className="px-5 py-5 border-b border-slate-700/70 flex items-center justify-between">
        <Link to="/" onClick={() => setMobileMenuOpen(false)}>
          <BrandLogo dark />
        </Link>
        <button
          type="button"
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="關閉選單"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tenant badge */}
      <div className="px-4 pt-4">
        <div className="rounded-xl bg-slate-800/90 border border-slate-700/70 px-3.5 py-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-amber-400">
              Enterprise Tenant
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-400" title="Live Sandbox" />
          </div>
          <p className="text-sm font-bold text-white mt-0.5 truncate">{tenant.name}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            台北 · 台中 · 東京 · 胡志明
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="主要導覽">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#D95D39] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom utility */}
      <div className="p-4 border-t border-slate-700/70 space-y-2.5">
        {customGlossaryCount > 0 && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#D95D39]/20 border border-[#D95D39]/40 text-xs text-orange-200">
            <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#F59E0B]" />
            <span>已套用 {customGlossaryCount} 項租戶自訂術語</span>
          </div>
        )}
        <div className="flex items-center gap-2.5 px-2 py-1">
          <div className="w-8 h-8 rounded-full bg-[#D95D39] text-white font-bold text-xs flex items-center justify-center shrink-0">
            {currentUser?.avatarInitials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">{currentUser?.name}</p>
            <p className="text-[11px] text-slate-400 truncate">{currentUser?.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 pt-1">
          <Link
            to="/"
            className="flex-1 inline-flex items-center justify-center gap-1 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg py-1.5 transition"
          >
            <span>{t('nav.landing')}</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
          <button
            type="button"
            onClick={resetDemoData}
            title={t('common.resetDemo')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8F7F4]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen no-print">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] h-full shadow-2xl">{SidebarContent}</div>
          <div
            className="flex-1 bg-slate-900/50"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#E7E5E0] px-4 lg:px-8 h-16 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="開啟導覽選單"
            >
              <Menu className="w-5 h-5" />
            </button>
            {/* Role Switcher */}
            <div className="flex items-center bg-[#F3F1EC] p-1 rounded-xl border border-[#E7E5E0]">
              {roles.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => switchRole(r.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    currentRole === r.id
                      ? 'bg-white text-[#D95D39] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Native Asian Locale Switcher */}
            <div className="inline-flex items-center gap-1.5 bg-[#FAF9F6] border border-[#E7E5E0] rounded-xl px-2.5 py-1.5">
              <Globe className="w-3.5 h-3.5 text-[#0F766E]" />
              <label htmlFor="ui-locale-select" className="sr-only">
                {t('common.uiLocale')}
              </label>
              <select
                id="ui-locale-select"
                value={uiLocale}
                onChange={(e) => setUiLocale(e.target.value as LocaleCode)}
                className="text-xs font-semibold text-slate-700 bg-transparent focus:outline-none cursor-pointer"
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
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Live Toast Stack */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none no-print">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-2.5 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-slate-700 text-xs leading-relaxed"
          >
            {toast.tone === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
            {toast.tone === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />}
            {toast.tone === 'info' && <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />}
            <span className="flex-1">{toast.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-white"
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
