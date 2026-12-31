import React, { useEffect, useRef } from 'react';

const LOOP_SECONDS = 10;
const TAU = Math.PI * 2;

/**
 * Enhanced multi-layered 3D-shaded forest-green silk wave background.
 * Preserves the original diagonal waving cloth identity and palette while
 * delivering energetic, fluid motion on a seamless 10s integer-harmonic loop,
 * symmetric 3-point lighting, continuous traveling reflections, and
 * responsive desktop cursor parallax.
 */
export const HeroSilkWaves: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointerQuery = window.matchMedia('(pointer: fine)');
    let prefersReduced = motionQuery.matches;

    const offscreen = document.createElement('canvas');
    const offCtx = offscreen.getContext('2d');
    if (!offCtx) return;

    let bufferW = 156;
    let bufferH = 92;
    let imgData = offCtx.createImageData(bufferW, bufferH);
    let data = imgData.data;

    let width = 0;
    let height = 0;
    let rafId: number | null = null;
    let isVisible = true;
    const startTime = performance.now();

    // Smoothly damped cursor parallax state (desktop fine pointer only)
    let targetPtrX = 0;
    let targetPtrY = 0;
    let ptrX = 0;
    let ptrY = 0;

    // Base Scalehouse Forest Green (#0F3D19)
    const baseR = 15;
    const baseG = 61;
    const baseB = 25;

    const allocateBuffer = (compact: boolean) => {
      const nextW = compact ? 104 : 156;
      const nextH = compact ? 62 : 92;
      if (nextW === bufferW && nextH === bufferH && offscreen.width === nextW) {
        return;
      }
      bufferW = nextW;
      bufferH = nextH;
      offscreen.width = bufferW;
      offscreen.height = bufferH;
      imgData = offCtx.createImageData(bufferW, bufferH);
      data = imgData.data;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const compact = window.innerWidth < 768;
      allocateBuffer(compact);

      const dpr = Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    };

    /**
     * Multi-layer heightfield using strictly integer harmonics over phase [0..TAU]
     * so every fold, swell, and curvature shift loops seamlessly forever.
     */
    const sampleWaveField = (
      u: number,
      v: number,
      phase: number,
      px: number,
      py: number
    ): { h: number; layerAccent: number } => {
      // Softly anchored on the left, billowing deeper across the hero canvas
      const breezeAmp = 0.42 + 0.58 * Math.pow(u, 0.76);

      // Gentle curvature warp so ridges bend organically rather than forming straight stripes
      const curveBend =
        Math.sin((v - 0.5) * Math.PI * 1.4 + phase) * 0.14 +
        Math.cos((u - 0.35) * Math.PI + phase * 2) * 0.05;
      const ub = u + curveBend * 0.38 + px * 0.035;
      const vb = v + py * 0.025;

      // Subtle breathing amplitude modulation (makes wave height evolve naturally)
      const heightBreath =
        0.88 +
        0.12 * Math.sin(phase - u * 1.7 + v * 0.9) +
        0.07 * Math.cos(phase * 2 - v * 2.1);

      // Layer 1 (Deep Base): slow, broad sculptural diagonal folds
      const p1 = (ub * 2.05 + vb * 0.76) * TAU - phase * 2.0;
      const l1 = Math.sin(p1);

      // Layer 2 (Mid Coupled Cloth): slightly faster counter-angled folds
      const p2 = (ub * 3.35 - vb * 1.08 + px * 0.02) * TAU - phase * 3.0;
      const l2 = Math.sin(p2) * 0.34;

      // Layer 3 (Slow Broad Swell): vertical drapery volume shifting through the sheet
      const p3 = (ub * 1.12 + vb * 1.32) * TAU - phase * 1.0;
      const l3 = Math.sin(p3) * 0.36;

      // Layer 4 (Upper Silk Veil): delicate high-frequency surface ripples
      const p4 = (ub * 5.1 + vb * 1.85 - py * 0.015) * TAU - phase * 4.0;
      const l4 = Math.sin(p4) * 0.11;

      // Organic nonlinear interaction where broad folds lift secondary ripples
      const coupled = l1 + l2 * (0.78 + 0.22 * l3) + l3 + l4 * (0.65 + 0.35 * Math.max(0, l1));
      const h = coupled * breezeAmp * heightBreath;

      // Separate subtle veil intensity used to tint top-layer silk reflections
      const layerAccent = Math.max(0, l2 * 0.55 + l4 * 0.95 + 0.15);

      return { h, layerAccent };
    };

    const drawWaves = (elapsedSec: number) => {
      // Responsive, smooth cursor parallax without sluggish lag
      const lerp = prefersReduced ? 0 : 0.1;
      ptrX += (targetPtrX - ptrX) * lerp;
      ptrY += (targetPtrY - ptrY) * lerp;

      const phase = ((elapsedSec % LOOP_SECONDS) / LOOP_SECONDS) * TAU;

      // Continuous lively traveling reflection sweep (2 smooth passes per loop, zero pause)
      const sweepPos = ((elapsedSec * 2) % LOOP_SECONDS) / LOOP_SECONDS;
      const sweepU = -0.3 + sweepPos * 1.65;

      // Key light gently responds to desktop cursor parallax for living depth
      const klx = -0.5 + ptrX * 0.22;
      const kly = -0.44 + ptrY * 0.18;
      const klz = 0.74;
      const klLen = Math.hypot(klx, kly, klz) || 1;
      const keyX = klx / klLen;
      const keyY = kly / klLen;
      const keyZ = klz / klLen;

      // Secondary cool emerald-white rim light from upper-right
      const rimX = 0.62 - ptrX * 0.12;
      const rimY = -0.46;
      const rimZ = 0.64;
      const rimLen = Math.hypot(rimX, rimY, rimZ) || 1;
      const rx = rimX / rimLen;
      const ry = rimY / rimLen;
      const rz = rimZ / rimLen;

      const eps = 0.011;
      let idx = 0;

      for (let py = 0; py < bufferH; py++) {
        const v = py / (bufferH - 1);
        const edgeV = Math.min(v / 0.16, (1 - v) / 0.16, 1);
        const edgeBlend = edgeV < 0 ? 0 : edgeV > 1 ? 1 : edgeV;

        for (let px = 0; px < bufferW; px++) {
          const u = px / (bufferW - 1);

          // Symmetric central-difference gradient for smooth, artifact-free 3D normals
          const center = sampleWaveField(u, v, phase, ptrX, ptrY);
          const left = sampleWaveField(u - eps, v, phase, ptrX, ptrY).h;
          const right = sampleWaveField(u + eps, v, phase, ptrX, ptrY).h;
          const up = sampleWaveField(u, v - eps, phase, ptrX, ptrY).h;
          const down = sampleWaveField(u, v + eps, phase, ptrX, ptrY).h;

          const dx = (right - left) / (eps * 2);
          const dy = (down - up) / (eps * 2);

          const normalStrength = 0.23;
          const invLen = 1 / Math.sqrt(dx * dx * normalStrength * normalStrength + dy * dy * normalStrength * normalStrength + 1);
          const nx = -dx * normalStrength * invLen;
          const ny = -dy * normalStrength * invLen;
          const nz = invLen;

          // Three-point studio shading: key + rim + cavity darkening
          const diffKey = nx * keyX + ny * keyY + nz * keyZ;
          const diffRim = Math.max(0, nx * rx + ny * ry + nz * rz);

          // Deep cavity ambient occlusion inside fold troughs
          const cavity = Math.max(0.76, Math.min(1.18, 0.96 + center.h * 0.14));

          // Specular silk crest sheen facing key & rim lights
          const keySheen = Math.pow(Math.max(0, diffKey), 8) * 0.52;
          const rimSheen = Math.pow(diffRim, 6.5) * 0.28;

          // Sophisticated traveling softbox light reflection gliding across diagonal wave ridges
          const diagCoord = u * 0.85 + v * 0.35;
          const distToSweep = Math.abs(diagCoord - sweepU);
          // Smooth Gaussian-like bell fading in/out near ends of the loop
          const sweepEnvelope = Math.sin(sweepPos * Math.PI);
          const sweepGlow =
            Math.exp(-(distToSweep * distToSweep) / 0.048) *
            sweepEnvelope *
            Math.pow(Math.max(0, diffKey), 2.8) *
            (0.45 + center.layerAccent * 0.65);

          // Combine primary tonal shading
          const shade = Math.max(
            -1.1,
            Math.min(1.3, (diffKey - 0.62) * 2.25 * cavity + center.h * 0.2)
          );

          let r: number;
          let g: number;
          let b: number;

          if (shade < 0) {
            // Deep rich forest-pine shadow valley
            const s = Math.min(1, -shade * 0.74);
            r = baseR * (1 - s * 0.72);
            g = baseG * (1 - s * 0.58);
            b = baseB * (1 - s * 0.64);
          } else {
            // Luminous emerald-sage sunlit fold crest
            const s = Math.min(1, shade * 0.8);
            r = baseR + (44 - baseR) * s;
            g = baseG + (136 - baseG) * s;
            b = baseB + (69 - baseB) * s;
          }

          // Subtle pale-silk highlight kissing raised crests
          r += keySheen * 98 + rimSheen * 52;
          g += keySheen * 118 + rimSheen * 96;
          b += keySheen * 94 + rimSheen * 68;

          // Add warm editorial light reflection gliding across the crests
          r += sweepGlow * 76;
          g += sweepGlow * 86;
          b += sweepGlow * 56;

          // Gentle warm bounce near the left-center where the hero's amber glow lives
          const dxGlow = u - 0.24;
          const dyGlow = v - 0.45;
          const warmBounce =
            Math.exp(-(dxGlow * dxGlow * 3.8 + dyGlow * dyGlow * 4.5)) *
            Math.max(0, diffKey - 0.42) *
            0.28;
          r += warmBounce * 118;
          g += warmBounce * 68;
          b += warmBounce * 18;

          // Feather cleanly into #0F3D19 near extreme top/bottom edges
          const fr = baseR + (r - baseR) * edgeBlend;
          const fg = baseG + (g - baseG) * edgeBlend;
          const fb = baseB + (b - baseB) * edgeBlend;

          data[idx] = fr < 0 ? 0 : fr > 255 ? 255 : fr | 0;
          data[idx + 1] = fg < 0 ? 0 : fg > 255 ? 255 : fg | 0;
          data[idx + 2] = fb < 0 ? 0 : fb > 255 ? 255 : fb | 0;
          data[idx + 3] = 255;
          idx += 4;
        }
      }

      offCtx.putImageData(imgData, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(offscreen, 0, 0, width, height);
    };

    const renderFrame = (now: number) => {
      const elapsedSeconds = prefersReduced ? 3.8 : (now - startTime) * 0.001;
      drawWaves(elapsedSeconds);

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

    const onPointerMove = (event: PointerEvent) => {
      if (prefersReduced || !finePointerQuery.matches) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      targetPtrX = Math.max(-1, Math.min(1, nx));
      targetPtrY = Math.max(-1, Math.min(1, ny));
    };

    const onPointerLeave = () => {
      targetPtrX = 0;
      targetPtrY = 0;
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
      if (prefersReduced) {
        targetPtrX = 0;
        targetPtrY = 0;
        ptrX = 0;
        ptrY = 0;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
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
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionQuery.addEventListener('change', onMotionChange);
    if (observer) observer.observe(canvas);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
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
