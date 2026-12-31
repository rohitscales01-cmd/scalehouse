import React from 'react';

interface DualLayerHeadlineProps {
  topText: string;
  scriptText: string;
  align?: 'center' | 'left';
  as?: 'h1' | 'h2';
  size?: 'hero' | 'section';
  variant?: 'dark' | 'light';
  secondFont?: 'script' | 'sans';
  animateWords?: boolean;
  className?: string;
}

export const DualLayerHeadline: React.FC<DualLayerHeadlineProps> = ({
  topText,
  scriptText,
  align = 'center',
  as = 'h2',
  size = 'section',
  variant = 'dark',
  secondFont = 'script',
  animateWords = false,
  className = '',
}) => {
  const Tag = as;

  const baseSizeClasses =
    size === 'hero'
      ? 'text-5xl sm:text-6xl md:text-[4.5rem]'
      : 'text-4xl sm:text-5xl md:text-6xl';

  const secondSizeClasses =
    secondFont === 'sans'
      ? baseSizeClasses
      : size === 'hero'
        ? 'text-[1.75rem] sm:text-[2.15rem] md:text-[2.65rem]'
        : 'text-2xl sm:text-3xl md:text-[2.35rem]';

  const secondTypographyClasses =
    secondFont === 'sans'
      ? 'font-sans font-semibold tracking-[-0.035em] leading-[1.06] mt-0.5'
      : 'font-script font-normal tracking-[0.04em] -rotate-2 -mt-1 md:-mt-2 leading-[1.05]';

  const alignClasses =
    align === 'center' ? 'items-center text-center mx-auto' : 'items-start text-left';

  const topColorClass = variant === 'light' ? 'text-[#0F3D19]' : 'text-white';
  const scriptColorClass =
    variant === 'light' ? 'text-[#15803D]' : 'text-[#4ADE80]';

  const topWords = topText.split(' ');
  const secondWords = scriptText.split(' ');

  const renderAnimatedWords = (
    words: string[],
    startDelayMs: number,
    stepMs: number,
    isHighlight: boolean
  ) =>
    words.map((word, index) => (
      <React.Fragment key={`${word}-${index}`}>
        <span className="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em] pr-[0.04em]">
          <span
            className={isHighlight ? 'hero-word-highlight' : 'hero-word-inner'}
            style={{ animationDelay: `${startDelayMs + index * stepMs}ms` }}
          >
            {word}
          </span>
        </span>
        {index < words.length - 1 ? ' ' : null}
      </React.Fragment>
    ));

  return (
    <Tag
      className={`flex flex-col max-w-3xl ${alignClasses} [text-wrap:balance] ${className}`}
    >
      <span
        className={`block font-sans font-semibold tracking-[-0.035em] leading-[1.06] ${topColorClass} ${baseSizeClasses}`}
      >
        {animateWords ? renderAnimatedWords(topWords, 90, 95, false) : topText}
      </span>
      <span
        className={`relative z-10 inline-block ${secondTypographyClasses} ${scriptColorClass} ${secondSizeClasses}`}
      >
        {animateWords ? renderAnimatedWords(secondWords, 390, 120, true) : scriptText}
      </span>
    </Tag>
  );
};
