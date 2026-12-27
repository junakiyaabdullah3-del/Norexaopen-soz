interface NexoraLogoProps {
  variant?: 'dark' | 'light';
  compact?: boolean;
}

export function NexoraLogo({ variant = 'dark', compact = false }: NexoraLogoProps) {
  const isLight = variant === 'light';

  return (
    <span className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <svg
        width={compact ? 30 : 34}
        height={compact ? 30 : 34}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id={`nx-grad-${variant}`} x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isLight ? '#FFFFFF' : '#0B2358'} />
            <stop offset="100%" stopColor={isLight ? '#A8D8FF' : '#1D6BFF'} />
          </linearGradient>
        </defs>
        <rect
          width="40"
          height="40"
          rx="12"
          fill={isLight ? 'rgba(255,255,255,0.16)' : `url(#nx-grad-${variant})`}
          stroke={isLight ? 'rgba(255,255,255,0.34)' : 'none'}
          strokeWidth={isLight ? 1 : 0}
        />
        <path
          d="M12.5 28V12L27.5 28V12"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="27.5" cy="12" r="2.6" fill={isLight ? '#7CC4FF' : '#FF8A2B'} />
      </svg>
      <span
        className={`font-display font-extrabold tracking-[-0.04em] ${
          compact ? 'text-[17px]' : 'text-[19px]'
        } ${isLight ? 'text-white' : 'text-[#0B172E]'}`}
      >
        NEXORA
      </span>
    </span>
  );
}
