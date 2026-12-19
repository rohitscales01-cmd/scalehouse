/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Services } from './components/Services';
import { VideoShowcase } from './components/VideoShowcase';
import { ApplicationSection } from './components/ApplicationSection';
import { Footer } from './components/Footer';

export default function App() {
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('.reveal-section'));
    if (sections.length === 0) return;

    if (typeof IntersectionObserver === 'undefined') {
      sections.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative min-h-screen bg-[#0F3D19] text-white flex flex-col">
      {/* Subtle 2.5% atmospheric film grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 bg-noise-grain"
      />

      <Navbar />
      <main className="relative z-10 flex-1">
        <Hero />
        <About />
        <Services />
        <VideoShowcase />
        <ApplicationSection />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}
