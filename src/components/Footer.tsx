import React from 'react';
import { ScalehouseLogo } from './ScalehouseLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0F3D19] border-t border-white/10 py-10 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <a
          href="#top"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] rounded-full pr-1"
        >
          <ScalehouseLogo size={32} />
          <span className="text-base font-bold tracking-tight text-white">
            Scalehouse
          </span>
        </a>

        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6 text-center sm:text-right text-sm text-[#E2F0E5]">
          <span>
            © 2026 Scalehouse. Built for brands that refuse to plateau.
          </span>
          <a
            href="mailto:hello@scalehouse.agency"
            className="font-mono text-xs text-[#4ADE80] hover:text-[#FB923C] transition-colors duration-150 whitespace-nowrap"
          >
            hello@scalehouse.agency
          </a>
        </div>
      </div>
    </footer>
  );
};
