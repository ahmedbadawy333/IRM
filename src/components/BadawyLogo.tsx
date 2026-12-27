import React from 'react';

interface BadawyLogoProps {
  onClick?: () => void;
  size?: 'sm' | 'md';
}

export const BadawyLogo: React.FC<BadawyLogoProps> = ({ onClick, size = 'md' }) => {
  const iconSize = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-lg' : 'text-[22px]';

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0" dir="ltr">
      {/* Custom geometric monogram emblem combining 'B' + rising macro trend */}
      <svg
        viewBox="0 0 40 40"
        className={`${iconSize} shrink-0 drop-shadow-sm`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="badawy-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F5C6E" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="40" height="40" rx="10" fill="url(#badawy-grad)" />
        {/* Stylized 'B' vertical stem & loops */}
        <path
          d="M12 10h8.5c3.2 0 5.5 1.8 5.5 4.8 0 2-1.1 3.5-2.8 4.2 2.2.7 3.6 2.4 3.6 4.8 0 3.4-2.6 5.4-6.2 5.4H12V10Zm4.2 7.5h3.7c1.3 0 2.1-.7 2.1-1.9 0-1.2-.8-1.9-2.1-1.9h-3.7v3.8Zm0 7.9h4.1c1.5 0 2.4-.8 2.4-2.1 0-1.3-.9-2.1-2.4-2.1h-4.1v4.2Z"
          fill="#FFFFFF"
        />
        {/* Crisp rising accent bar along bottom right */}
        <path d="M26 30.5l4.5-4.5 2.5 2.5" stroke="#BAE6FD" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>

      {/* Bold display wordmark */}
      <span
        className={`${textSize} font-extrabold tracking-[-0.03em] leading-none text-slate-900 dark:text-white`}
        style={{ fontFamily: "'Cairo', system-ui, sans-serif" }}
      >
        badawy
        <span className="text-[#0284C7] dark:text-[#38BDF8]">.</span>
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label="badawy — الصفحة الرئيسية"
        className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C6E]/40 rounded-lg transition-opacity hover:opacity-90 cursor-pointer shrink-0"
      >
        {content}
      </button>
    );
  }

  return content;
};
