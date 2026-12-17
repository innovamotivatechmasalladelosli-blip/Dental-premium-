interface BrandLogoProps {
  variant?: 'dark' | 'light';
}

export function BrandLogo({ variant = 'dark' }: BrandLogoProps) {
  const isLight = variant === 'light';
  const strokeMain = isLight ? '#FAF9F6' : '#0F3D4C';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      {/* Minimalist architectural emblem (no cartoonish icons) */}
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M4 17.5C4 10.6 7.5 6 12 6C16.5 6 20 10.6 20 17.5"
          stroke={strokeMain}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M8.5 17.5C8.5 13.4 10 10.5 12 10.5C14 10.5 15.5 13.4 15.5 17.5"
          stroke="#1E9E8E"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-editorial text-[15px] sm:text-[18px] font-medium tracking-[-0.02em] whitespace-nowrap shrink-0 ${
          isLight ? 'text-[#FAF9F6]' : 'text-[#162228]'
        }`}
      >
        Clínica Dental Center
      </span>
    </span>
  );
}
