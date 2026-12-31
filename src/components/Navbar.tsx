import React, { useEffect, useState } from 'react';
import { ScalehouseLogo } from './ScalehouseLogo';

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'bg-[#0F3D19]/92 backdrop-blur-md border-b border-white/10 shadow-sm'
          : 'bg-[#0F3D19] border-b border-white/5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Circular Logo + Wordmark */}
        <a
          href="#top"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80]"
        >
          <ScalehouseLogo size={36} />
          <span className="text-lg font-bold tracking-tight text-white">
            Scalehouse
          </span>
        </a>

        {/* Zone 2: Minimal Center Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#E2F0E5]"
        >
          <a
            href="#about"
            className="hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:text-white"
          >
            About
          </a>
          <a
            href="#services"
            className="hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:text-white"
          >
            Services
          </a>
          <a
            href="#apply"
            className="hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:text-white"
          >
            Apply
          </a>
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="shrink-0">
          <a
            href="#apply"
            className="inline-flex items-center justify-center bg-[#F97316] text-white text-sm font-semibold rounded-full px-5 md:px-6 py-2.5 hover:bg-[#EA580C] transition-colors duration-200 whitespace-nowrap shrink-0 shadow-[0_6px_18px_rgba(249,115,22,0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FB923C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F3D19]"
          >
            Get in touch
          </a>
        </div>
      </div>
    </header>
  );
};
