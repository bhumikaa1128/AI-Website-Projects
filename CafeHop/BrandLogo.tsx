import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'dark', size = 'md' }) => {
  const textColor = variant === 'light' ? 'text-[#FAF6F0]' : 'text-[#3B2318]';
  const boxSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const titleSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${textColor}`}>
      <span
        className={`${boxSize} rounded-xl bg-[#5B3828] flex items-center justify-center shrink-0 border border-[#C99565]/30`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
          <path
            d="M11 7.5C11 6 12.2 5.4 12.2 3.8M15.8 6.8C15.8 5 17.2 4.3 17.2 2.5M20.5 7.5C20.5 6 21.7 5.4 21.7 3.8"
            stroke="#E9B9A7"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M7.5 11.5H22V18C22 22.0041 18.7541 25.25 14.75 25.25C10.7459 25.25 7.5 22.0041 7.5 18V11.5Z"
            fill="#F4EBDD"
          />
          <path
            d="M22 13.5H24.25C25.9069 13.5 27.25 14.8431 27.25 16.5C27.25 18.1569 25.9069 19.5 24.25 19.5H22"
            stroke="#F4EBDD"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path d="M6.5 27.5H23" stroke="#C99565" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </span>
      <span className={`font-display font-bold tracking-tight ${titleSize}`}>CafeHop</span>
    </span>
  );
};
