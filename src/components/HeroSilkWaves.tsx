import React, { useEffect, useRef } from 'react';

/**
 * Renders a full-bleed, real-time 3D-shaded forest-green silk flag cloth
 * rippling smoothly in diagonal wind folds (Lambertian + soft specular shading).
 */
export const HeroSilkWaves: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = motionQuery.matches;

    // Low-res offscreen cloth shading buffer upscaled smoothly for silky drapery at <1ms/frame
    const bufferW = 144;
    const bufferH = 84;
    const offscreen = document.createElement('canvas');
    offscreen.width = bufferW;
    offscreen.height = bufferH;
    const offCtx = offscreen.getContext('2d');
    if (!offCtx) return;

    const imgData = offCtx.createImageData(bufferW, bufferH);
    const data = imgData.data;

    let width = 0;
    let height = 0;
    let rafId: number | null = null;
    let isVisible = true;
    const startTime = performance.now();

    // Base Scalehouse Forest Green (#0F3D19)
    const baseR = 15;
    const baseG = 61;
    const baseB = 25;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    };

    const clothHeight = (u: number, v: number, t: number): number => {
      // Flag anchored softly on the left, billowing deeper across the canvas toward the right
      const breezeAmp = 0.45 + 0.55 * Math.pow(u, 0.78);

      // Diagonal primary drapery folds (matching a classic waving flag sheet)
      const p1 = (u * 2.15 + v * 0.78) * Math.PI * 2 - t * 0.72;
      const fold1 = Math.sin(p1);

      // Secondary rolling crease for organic cloth tension (not mechanical parallel ripples)
      const p2 = (u * 3.65 - v * 1.15) * Math.PI * 2 - t * 1.05;
      const fold2 = Math.sin(p2) * 0.3;

      // Broad slow swell drifting vertically through the sheet
      const p3 = (u * 1.15 + v * 1.35) * Math.PI * 2 - t * 0.38;
      const swell = Math.sin(p3) * 0.35;

      return (fold1 + fold2 + swell) * breezeAmp;
    };

    const drawFlag = (t: number) => {
      const eps = 0.012;
      let idx = 0;

      for (let py = 0; py < bufferH; py++) {
        const v = py / (bufferH - 1);

        for (let px = 0; px < bufferW; px++) {
          const u = px / (bufferW - 1);

          const hC = clothHeight(u, v, t);
          const hX = clothHeight(u + eps, v, t);
          const hY = clothHeight(u, v + eps, t);

          // Approximate surface gradient for realistic 3D fold light/shadow
          const dx = (hX - hC) / eps;
          const dy = (hY - hC) / eps;

          // Normalize normal vector (-dx, -dy, strength)
          const invLen = 1 / Math.sqrt(dx * dx * 0.04 + dy * dy * 0.04 + 1);
          const nx = -dx * 0.2 * invLen;
          const ny = -dy * 0.2 * invLen;
          const nz = invLen;

          // Soft diagonal studio light direction from upper-left
          const diffuse = nx * -0.52 + ny * -0.44 + nz * 0.73;

          // Specular silk crest sheen on raised ridges facing the light
          const halfSpec = Math.max(0, diffuse);
          const sheen = Math.pow(halfSpec, 7.5) * 0.55;

          // Combine fold height cavity darkening + directional shading
          const shade = Math.max(-1.05, Math.min(1.25, (diffuse - 0.62) * 2.15 + hC * 0.22));

          let r: number;
          let g: number;
          let b: number;

          if (shade < 0) {
            // Deep rich forest-pine shadow valley
            const s = Math.min(1, -shade * 0.72);
            r = baseR * (1 - s * 0.68);
            g = baseG * (1 - s * 0.56);
            b = baseB * (1 - s * 0.62);
          } else {
            // Luminous emerald-sage sunlit fold crest
            const s = Math.min(1, shade * 0.78);
            r = baseR + (46 - baseR) * s;
            g = baseG + (132 - baseG) * s;
            b = baseB + (68 - baseB) * s;
          }

          // Subtle pale-silk highlight kissing the sharpest fold crests
          r += sheen * 95;
          g += sheen * 115;
          b += sheen * 92;

          // Gentle feather fade into base #0F3D19 near extreme top/bottom edges
          const edgeV = Math.min(v / 0.16, (1 - v) / 0.16, 1);
          const blend = Math.max(0, Math.min(1, edgeV));

          data[idx] = Math.max(0, Math.min(255, Math.round(baseR + (r - baseR) * blend)));
          data[idx + 1] = Math.max(0, Math.min(255, Math.round(baseG + (g - baseG) * blend)));
          data[idx + 2] = Math.max(0, Math.min(255, Math.round(baseB + (b - baseB) * blend)));
          data[idx + 3] = 255;
          idx += 4;
        }
      }

      offCtx.putImageData(imgData, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(offscreen, 0, 0, width, height);
    };

    const renderFrame = (now: number) => {
      const elapsedSeconds = prefersReduced ? 1.4 : (now - startTime) * 0.001;
      drawFlag(elapsedSeconds);

      if (!prefersReduced && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    };

    const ensureLoop = () => {
      if (rafId !== null) return;
      if (!prefersReduced && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else {
        ensureLoop();
      }
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      prefersReduced = event.matches;
      if (prefersReduced && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      renderFrame(performance.now());
    };

    const onResize = () => {
      resize();
      renderFrame(performance.now());
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries.some((entry) => entry.isIntersecting);
              if (!isVisible && rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
              } else {
                ensureLoop();
              }
            },
            { threshold: 0.05 }
          )
        : null;

    resize();
    renderFrame(startTime);

    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionQuery.addEventListener('change', onMotionChange);
    if (observer) observer.observe(canvas);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery.removeEventListener('change', onMotionChange);
      if (observer) observer.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Subtle readability scrim on the far left & seamless top/bottom blend into #0F3D19 */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(15,61,25,0.42)_0%,rgba(15,61,25,0.12)_48%,transparent_80%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(15,61,25,0.52)_0%,transparent_18%,transparent_82%,rgba(15,61,25,0.68)_100%)]" />
    </div>
  );
};
