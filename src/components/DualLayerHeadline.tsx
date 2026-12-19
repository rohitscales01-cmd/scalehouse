import React from 'react';

interface DualLayerHeadlineProps {
  topText: string;
  scriptText: string;
  align?: 'center' | 'left';
  as?: 'h1' | 'h2';
  size?: 'hero' | 'section';
  variant?: 'dark' | 'light';
  topFont?: 'sans' | 'serif';
  scriptFont?: 'script' | 'serif';
  className?: string;
}

export const DualLayerHeadline: React.FC<DualLayerHeadlineProps> = ({
  topText,
  scriptText,
  align = 'center',
  as = 'h2',
  size = 'section',
  variant = 'dark',
  topFont = 'sans',
  scriptFont = 'script',
  className = '',
}) => {
  const Tag = as;

  const topSizeClasses =
    size === 'hero'
      ? topFont === 'serif'
        ? 'text-[2.65rem] sm:text-[3.5rem] md:text-[4.35rem] lg:text-[5rem]'
        : 'text-[2.35rem] sm:text-5xl md:text-6xl lg:text-[4.25rem]'
      : 'text-3xl sm:text-4xl md:text-5xl';

  const secondSizeClasses =
    size === 'hero'
      ? scriptFont === 'serif'
        ? 'text-[2.65rem] sm:text-[3.5rem] md:text-[4.35rem] lg:text-[5rem]'
        : 'text-[2.65rem] sm:text-[3.5rem] md:text-[4.25rem] lg:text-[4.85rem]'
      : 'text-[2.25rem] sm:text-[2.85rem] md:text-[3.5rem]';

  const alignClasses =
    align === 'center' ? 'items-center text-center' : 'items-start text-left';

  const topColorClass = variant === 'light' ? 'text-[#0F3D19]' : 'text-white';
  const topTypographyClass =
    topFont === 'serif'
      ? 'font-serif-display font-normal tracking-[-0.01em] leading-[1.06]'
      : 'font-sans font-extrabold tracking-[-0.03em] leading-[1.02]';

  const secondTypographyClass =
    scriptFont === 'serif'
      ? 'font-serif-display font-normal tracking-[-0.01em] leading-[1.04] mt-1'
      : `font-script font-bold -rotate-2 ${
          topFont === 'serif' ? '-mt-2 md:-mt-4' : '-mt-3 md:-mt-5'
        } leading-[0.95] tracking-[-0.01em]`;

  const secondColorClass =
    variant === 'light'
      ? 'text-[#16A34A] drop-shadow-[0_2px_6px_rgba(247,250,248,0.9)]'
      : scriptFont === 'serif'
        ? 'text-[#4ADE80]'
        : 'text-[#4ADE80] drop-shadow-[0_3px_12px_rgba(10,41,17,0.7)]';

  return (
    <Tag
      className={`flex flex-col ${alignClasses} [text-wrap:balance] ${className}`}
    >
      <span
        className={`block ${topTypographyClass} ${topColorClass} ${topSizeClasses}`}
      >
        {topText}
      </span>
      <span
        className={`relative z-10 inline-block ${secondTypographyClass} ${secondColorClass} ${secondSizeClasses}`}
      >
        {scriptText}
      </span>
    </Tag>
  );
};
