import React from 'react';
import { DualLayerHeadline } from './DualLayerHeadline';
import { HeroSilkWaves } from './HeroSilkWaves';

export const Hero: React.FC = () => {
  return (
    <section
      id="top"
      className="relative min-h-[86vh] bg-[#0F3D19] flex flex-col justify-center px-6 py-24 md:py-32 overflow-hidden"
    >
      {/* Soft natural emerald radial lighting (#1A6129) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_54%_at_35%_45%,rgba(26,97,41,0.75)_0%,rgba(19,74,31,0.35)_45%,rgba(15,61,25,0)_78%)]"
      />

      {/* Subtle flowing silk/flag wave ribbons drifting in slow wind */}
      <HeroSilkWaves />

      {/* Warm amber-orange ambient glow tucked behind the main headline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[2%] sm:left-[4%] lg:left-[6%] top-[20%] md:top-[16%] w-[min(740px,96vw)] h-[380px] md:h-[460px] rounded-full blur-[100px] bg-[radial-gradient(ellipse_at_center,rgba(249,115,22,0.22)_0%,rgba(234,88,12,0.1)_42%,rgba(249,115,22,0)_74%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[4%] sm:left-[6%] lg:left-[10%] top-[28%] md:top-[26%] w-[min(460px,80vw)] h-[210px] md:h-[250px] rounded-full blur-[64px] bg-[radial-gradient(ellipse_at_center,rgba(251,146,60,0.2)_0%,rgba(250,204,21,0.08)_50%,rgba(249,115,22,0)_78%)]"
      />

      <div className="relative z-10 max-w-6xl w-full mx-auto flex flex-col items-start text-left">
        {/* Eyebrow Pill */}
        <div className="inline-flex items-center border border-white/20 bg-white/10 text-[#E2F0E5] font-mono text-[11px] font-medium tracking-[0.22em] uppercase px-4 py-1.5 rounded-full mb-4">
          FOR BRANDS &amp; HIGH-TICKET BUSINESSES
        </div>

        {/* Dual-Layer Editorial Hero Headline with Kinetic Word Reveal */}
        <DualLayerHeadline
          as="h1"
          size="hero"
          align="left"
          variant="dark"
          secondFont="sans"
          animateWords
          topText="Scale with precision,"
          scriptText="NOT GUESSWORK."
        />

        {/* Subheadline */}
        <p className="max-w-xl mt-6 font-sans font-normal text-base md:text-lg leading-relaxed text-[#E2F0E5]">
          We help consumer brands scale profitable orders—and high-ticket
          businesses like real estate and wholesale suppliers generate
          consistent, qualified leads.
        </p>

        {/* Primary & Secondary Actions */}
        <div className="mt-10 flex flex-wrap items-center justify-start gap-5">
          <a
            href="#apply"
            className="group inline-flex items-center gap-2 bg-[#F97316] text-white font-semibold text-sm md:text-base rounded-full px-7 py-3.5 hover:bg-[#EA580C] transition-colors duration-200 whitespace-nowrap shrink-0 shadow-[0_10px_28px_rgba(249,115,22,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FB923C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F3D19]"
          >
            <span>Apply to Scale</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 group-hover:translate-x-1"
            >
              →
            </span>
          </a>

          <a
            href="#services"
            className="inline-flex items-center justify-center text-sm md:text-base font-medium text-white/85 hover:text-[#FDBA74] transition-colors duration-150 px-3 py-2.5 whitespace-nowrap shrink-0 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:text-[#FDBA74]"
          >
            See our services
          </a>
        </div>

        {/* Understated 1-Line Micro-Proof Strip */}
        <div className="mt-10 flex flex-wrap items-center justify-start gap-x-3 gap-y-1.5 text-[11px] font-mono tracking-[0.16em] text-white/75 uppercase">
          <span>Brand Scaling</span>
          <span aria-hidden="true" className="text-[#FB923C]">•</span>
          <span>Real Estate Leads</span>
          <span aria-hidden="true" className="text-[#FB923C]">•</span>
          <span>Wholesale &amp; High-Ticket Funnels</span>
        </div>
      </div>
    </section>
  );
};
