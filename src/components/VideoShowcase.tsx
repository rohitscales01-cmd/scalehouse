import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { DualLayerHeadline } from './DualLayerHeadline';

export const VideoShowcase: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setIsPlaying(false);
      });
    }
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);

    if (!nextMuted && video.paused) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
      setIsPlaying(true);
    }
  };

  return (
    <section
      id="reel"
      className="reveal-section bg-[#EEF4EF] border-b border-[#0F3D19]/[0.08] py-20 md:py-28 px-4 sm:px-6"
    >
      <div className="max-w-6xl mx-auto">
        {/* Centered Header */}
        <div className="flex flex-col items-center text-center">
          <div className="font-mono text-[11px] font-medium tracking-[0.22em] text-[#15803D] uppercase mb-4">
            [ THE SCALEHOUSE REEL ]
          </div>

          <DualLayerHeadline
            as="h2"
            size="section"
            align="center"
            variant="light"
            topText="Brand scaling, in"
            scriptText="20 SECONDS."
          />
        </div>

        {/* Strict 16:9 Video Showcase Frame */}
        <div className="max-w-5xl mx-auto mt-12">
          <div className="relative aspect-video w-full rounded-2xl md:rounded-3xl overflow-hidden border border-[#0F3D19]/15 bg-[#0F3D19] shadow-[0_24px_60px_rgba(15,61,25,0.16)]">
            <video
              ref={videoRef}
              src="/assets/aistudio/scalehouse_video_2_951f9096.mp4"
              autoPlay
              loop
              muted={isMuted}
              playsInline
              preload="auto"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              aria-label="Scalehouse 20-second kinetic typography agency reel"
              className="w-full h-full object-cover object-center block"
            />

            {/* Minimal Floating Glass Controls (Bottom-Right) */}
            <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause video' : 'Play video'}
                className="group inline-flex items-center gap-1.5 bg-[#0F3D19]/80 backdrop-blur-md text-white border border-white/15 rounded-full px-3.5 py-2 text-xs font-mono hover:bg-[#0F3D19] hover:border-[#F97316]/60 transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FB923C]"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-[#4ADE80] group-hover:text-[#FB923C] transition-colors" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-[#4ADE80] group-hover:text-[#FB923C] transition-colors" aria-hidden="true" />
                    <span>Play</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Turn sound on' : 'Mute video'}
                aria-pressed={!isMuted}
                className="group inline-flex items-center gap-1.5 bg-[#0F3D19]/80 backdrop-blur-md text-white border border-white/15 rounded-full px-3.5 py-2 text-xs font-mono hover:bg-[#0F3D19] hover:border-[#F97316]/60 transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FB923C]"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-[#4ADE80] group-hover:text-[#FB923C] transition-colors" aria-hidden="true" />
                    <span>Sound On</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-[#4ADE80] group-hover:text-[#FB923C] transition-colors" aria-hidden="true" />
                    <span>Mute</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
