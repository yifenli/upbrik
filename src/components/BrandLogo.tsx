interface BrandLogoProps {
  compact?: boolean;
  dark?: boolean;
}

export function BrandLogo({ compact = false, dark = false }: BrandLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="30"
        height="30"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="14" fill={dark ? '#27272A' : '#18181B'} />
        <rect x="12" y="40" width="24" height="10" rx="2.5" fill="#16695C" />
        <rect x="26" y="27" width="26" height="10" rx="2.5" fill="#D4A359" />
        <rect x="15" y="14" width="25" height="10" rx="2.5" fill="#C84B28" />
      </svg>
      {!compact && (
        <div className="flex items-baseline gap-1.5 leading-none">
          <span
            className={`text-[17px] font-bold tracking-tight ${
              dark ? 'text-stone-100' : 'text-[#18181B]'
            }`}
          >
            績木
          </span>
          <span
            className={`text-xs font-bold tracking-[0.06em] uppercase ${
              dark ? 'text-[#E07A5F]' : 'text-[#C84B28]'
            }`}
          >
            Upbrik
          </span>
        </div>
      )}
    </div>
  );
}
