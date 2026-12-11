import type { ReactNode } from 'react';
import { X } from 'lucide-react';

export function MetricStrip({
  items,
}: {
  items: Array<{
    label: string;
    value: string | number;
    detail?: string;
    emphasis?: 'default' | 'pine' | 'brick' | 'amber';
  }>;
}) {
  const valueColor = (emphasis?: 'default' | 'pine' | 'brick' | 'amber') => {
    switch (emphasis) {
      case 'pine':
        return 'text-[#16695C]';
      case 'brick':
        return 'text-[#C84B28]';
      case 'amber':
        return 'text-amber-700';
      default:
        return 'text-[#18181B]';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-[#E4E0D8] grid sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EAE6DF]">
      {items.map((item) => (
        <div key={item.label} className="px-5 py-4.5">
          <p className="text-[11px] font-semibold text-[#78716C] tracking-wide">{item.label}</p>
          <p className={`mt-1.5 text-[26px] font-bold tracking-tight tabular-nums leading-none ${valueColor(item.emphasis)}`}>
            {item.value}
          </p>
          {item.detail && <p className="mt-2 text-xs text-[#57534E] leading-snug">{item.detail}</p>}
        </div>
      ))}
    </div>
  );
}

export function StatusBadge({
  tone,
  children,
}: {
  tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'brick';
  children: ReactNode;
}) {
  // Restrained dot-based enterprise status indicator; soft surface only for urgent risk states
  if (tone === 'danger' || tone === 'warning') {
    const alertStyle =
      tone === 'danger'
        ? 'bg-rose-50/90 text-rose-800 border-rose-200/80'
        : 'bg-amber-50/90 text-amber-900 border-amber-200/80';
    const dot = tone === 'danger' ? 'bg-rose-600' : 'bg-amber-600';
    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-semibold rounded-md border ${alertStyle}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
        {children}
      </span>
    );
  }

  const dotColor = {
    success: 'bg-[#16695C]',
    info: 'bg-sky-600',
    neutral: 'bg-stone-400',
    brick: 'bg-[#C84B28]',
  }[tone];

  const textColor = {
    success: 'text-[#16695C]',
    info: 'text-slate-700',
    neutral: 'text-[#57534E]',
    brick: 'text-[#AE3D1E]',
  }[tone];

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${textColor}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
      <span className="inline-flex items-center gap-1">{children}</span>
    </span>
  );
}

export function UnderlineTabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: Array<{ id: T; label: string; count?: number }>;
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="border-b border-[#E4E0D8] mb-6 overflow-x-auto">
      <div className="flex items-center gap-6 min-w-max">
        {tabs.map((tab) => {
          const isActive = tab.id === active;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`relative pb-3 text-[13px] font-semibold transition-colors inline-flex items-center gap-2 ${
                isActive ? 'text-[#18181B]' : 'text-[#78716C] hover:text-[#18181B]'
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={`text-[11px] tabular-nums px-1.5 py-0.5 rounded ${
                    isActive
                      ? 'bg-[#FDF3EF] text-[#AE3D1E]'
                      : 'bg-[#EFECE6] text-[#78716C]'
                  }`}
                >
                  {tab.count}
                </span>
              )}
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C84B28]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ModalDialog({
  open,
  title,
  subtitle,
  onClose,
  children,
  maxWidth = 'max-w-2xl',
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/40 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidth} bg-white rounded-xl border border-[#E4E0D8] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#EAE6DF] bg-[#FAF9F6]">
          <div>
            <h3 className="text-[15px] font-bold text-[#18181B]">{title}</h3>
            {subtitle && <p className="text-xs text-[#78716C] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#78716C] hover:text-[#18181B] hover:bg-[#EFECE6] transition"
            aria-label="關閉視窗"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6 pb-5 border-b border-[#E6E3DC]">
      <div>
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#78716C] mb-1">
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl font-bold text-[#18181B] tracking-tight">{title}</h1>
        <p className="text-[13px] text-[#57534E] mt-1">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
