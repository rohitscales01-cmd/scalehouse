import React from 'react';
import { DualLayerHeadline } from './DualLayerHeadline';

interface ServiceItem {
  index: string;
  title: string;
  description: string;
  flowPill?: string;
}

const SERVICES: ServiceItem[] = [
  {
    index: '[001]',
    title: 'Strategic Ad Creatives',
    description:
      'Research-backed scripts, scroll-stopping hooks, and direct-response ad variations engineered to win attention and lower your cost per acquisition.',
  },
  {
    index: '[002]',
    title: 'Full-Funnel Paid Ads',
    description:
      'End-to-end paid acquisition built as one cohesive pipeline—from winning ad click, to high-converting landing page, all the way to completed order.',
    flowPill: 'Ads → Landing Page → Order',
  },
  {
    index: '[003]',
    title: 'Social Media Management',
    description:
      'Consistent brand positioning, organic content systems, and community momentum that build trust and warm up cold audiences before they ever click an ad.',
  },
  {
    index: '[004]',
    title: 'Profit & Data Tracking',
    description:
      'Clean attribution, contribution margin analysis, and real-time KPI tracking so you always know your true ROAS, blended CAC, and where the next dollar goes.',
  },
];

const InstagramBadgeIcon: React.FC = () => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Instagram"
    className="w-8 h-8 shrink-0"
  >
    <rect
      x="2.4"
      y="2.4"
      width="19.2"
      height="19.2"
      rx="5.4"
      stroke="currentColor"
      strokeWidth="2"
    />
    <circle
      cx="12"
      cy="12"
      r="4.2"
      stroke="currentColor"
      strokeWidth="2"
    />
    <circle cx="17.4" cy="6.6" r="1.25" fill="currentColor" />
  </svg>
);

const FacebookBadgeIcon: React.FC = () => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Facebook"
    className="w-8 h-8 shrink-0"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.099 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.313 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.099 24 12.073Z"
      fill="currentColor"
    />
  </svg>
);

export const Services: React.FC = () => {
  return (
    <section
      id="services"
      className="reveal-section relative bg-[#11441C] py-24 md:py-32 px-6 overflow-hidden"
    >
      {/* Soft radial emerald glow behind the Services header */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 w-[min(960px,100%)] h-[420px] bg-[radial-gradient(ellipse_at_center,rgba(26,97,41,0.65)_0%,rgba(17,68,28,0)_74%)]"
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header Row: Centered Headline + Upper-Right Platform Badges */}
        <div className="relative flex flex-col items-center md:block">
          <div className="flex flex-col items-center text-center">
            <DualLayerHeadline
              as="h2"
              size="section"
              align="center"
              variant="dark"
              topText="What We Do"
              scriptText="SERVICES"
            />
          </div>

          <div
            aria-label="Core Meta advertising platforms"
            className="mt-7 md:mt-0 md:absolute md:right-0 md:bottom-0 flex items-center gap-3"
          >
            <div
              title="Instagram Growth & Ads"
              className="w-12 h-12 rounded-xl bg-white border border-white/80 shadow-[0_8px_24px_rgba(6,28,11,0.2)] flex items-center justify-center text-[#0F3D19] hover:text-[#16A34A] hover:-translate-y-0.5 transition-all duration-200"
            >
              <InstagramBadgeIcon />
            </div>
            <div
              title="Facebook Ads & Scaling"
              className="w-12 h-12 rounded-xl bg-white border border-white/80 shadow-[0_8px_24px_rgba(6,28,11,0.2)] flex items-center justify-center text-[#0F3D19] hover:text-[#16A34A] hover:-translate-y-0.5 transition-all duration-200"
            >
              <FacebookBadgeIcon />
            </div>
          </div>
        </div>

        {/* 4-Column Crisp White Service Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 max-w-7xl mx-auto mt-14">
          {SERVICES.map((service) => (
            <article
              key={service.index}
              className="bg-white border border-[#0F3D19]/10 rounded-2xl p-6 md:p-7 flex flex-col justify-between shadow-[0_12px_32px_rgba(6,28,11,0.16)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(6,28,11,0.24)]"
            >
              <div>
                <div className="font-mono text-xs font-medium tracking-[0.14em] text-[#16A34A] tabular-nums">
                  {service.index}
                </div>

                <h3 className="mt-5 text-xl font-bold tracking-tight text-[#0F3D19]">
                  {service.title}
                </h3>

                <p className="mt-3 text-sm md:text-[15px] leading-relaxed text-[#3B5240]">
                  {service.description}
                </p>
              </div>

              {service.flowPill && (
                <div className="mt-6 pt-4 border-t border-[#0F3D19]/10">
                  <span className="inline-flex items-center font-mono text-[11px] font-medium tracking-[0.02em] bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/20 rounded-full px-3 py-1 whitespace-nowrap">
                    {service.flowPill}
                  </span>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
