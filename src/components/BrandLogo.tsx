interface BrandLogoProps {
  compact?: boolean;
  dark?: boolean;
}

export function BrandLogo({ compact = false, dark = false }: BrandLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="34"
        height="34"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-xs"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill={dark ? '#0F172A' : '#1E293B'} />
        <rect x="11" y="39" width="26" height="12" rx="4" fill="#0F766E" />
        <rect x="24" y="25" width="29" height="12" rx="4" fill="#F59E0B" />
        <rect x="15" y="11" width="26" height="12" rx="4" fill="#D95D39" />
      </svg>
      {!compact && (
        <div className="flex flex-col leading-tight">
          <div className="flex items-baseline gap-1.5">
            <span className={`text-lg font-extrabold tracking-tight ${dark ? 'text-white' : 'text-slate-900'}`}>
              績木
            </span>
            <span className="text-sm font-bold tracking-wide text-[#D95D39]">Upbrik</span>
          </div>
          <span className={`text-[10px] font-medium tracking-wider uppercase ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            Build Growth, Brick by Brick
          </span>
        </div>
      )}
    </div>
  );
}
