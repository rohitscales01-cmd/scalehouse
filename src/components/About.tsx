import React, { useState } from 'react';
import { DualLayerHeadline } from './DualLayerHeadline';

export const About: React.FC = () => {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="about"
      className="reveal-section bg-[#F7FAF8] text-[#2A3F2E] py-24 md:py-32 px-6"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Column: Founders Cutout Portrait Frame */}
        <div className="lg:col-span-5">
          <div className="relative rounded-2xl border border-[#0F3D19]/12 bg-[#EDF4EF] p-2.5 shadow-[0_14px_38px_rgba(15,61,25,0.08)]">
            <div className="relative w-full aspect-[4/5] rounded-xl overflow-hidden bg-[#175B43]">
              {!imgError ? (
                <img
                  src="/assets/aistudio/scale-shorter-person-up_4ddec974.webp"
                  alt="Scalehouse co-founders Himnesh Yadav and Rohit Chaudhari"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-top block"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white">
                  <span className="font-mono text-[11px] tracking-[0.22em] text-[#4ADE80] uppercase">
                    Co-Founders
                  </span>
                  <span className="mt-2 text-lg font-semibold">
                    Himnesh Yadav &amp; Rohit Chaudhari
                  </span>
                </div>
              )}
            </div>

            {/* Bottom-right overlapping tilted dark forest badge */}
            <div className="absolute -bottom-5 right-3 sm:-right-4 z-20 rotate-2 bg-[#0F3D19] border border-[#0F3D19]/20 rounded-xl px-4 py-2.5 shadow-xl max-w-[calc(100%-1.5rem)]">
              <div className="font-mono text-[10px] tracking-[0.2em] text-[#4ADE80] uppercase">
                FOUNDED BY
              </div>
              <div className="text-sm font-semibold text-white mt-0.5 leading-snug">
                Himnesh Yadav &amp; Rohit Chaudhari
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Editorial Copy */}
        <div className="lg:col-span-7">
          <div className="font-mono text-[11px] font-medium tracking-[0.22em] uppercase text-[#15803D] mb-4">
            [ ABOUT US ]
          </div>

          <DualLayerHeadline
            as="h2"
            size="section"
            align="left"
            variant="light"
            topText="Two partners obsessed with"
            scriptText="COMPOUNDING GROWTH."
          />

          <div className="mt-6 space-y-5 font-sans font-normal text-base md:text-[17px] leading-relaxed text-[#2A3F2E] max-w-xl">
            <p>
              Scalehouse is led directly by{' '}
              <strong className="font-semibold text-[#0F3D19]">
                Himnesh Yadav
              </strong>{' '}
              and{' '}
              <strong className="font-semibold text-[#0F3D19]">
                Rohit Chaudhari
              </strong>
              —performance operators specialized in advanced Meta Ads and
              strategic ad creatives for both scaling brands and high-ticket
              lead generation.
            </p>
            <p>
              Whether you&apos;re selling products online or closing high-value
              deals in real estate and wholesale supply, we replace scattered
              marketing with one engineered pipeline built for net profit and
              qualified buyer intent.
            </p>
          </div>

          <div className="mt-8">
            <a
              href="#apply"
              className="group inline-flex items-center gap-2 text-[#15803D] font-semibold text-base hover:text-[#0F3D19] transition-colors duration-200 focus-visible:outline-none focus-visible:underline"
            >
              <span>Apply to work with us</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-200 group-hover:translate-x-1.5"
              >
                →
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
