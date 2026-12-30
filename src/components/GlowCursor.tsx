import React, { useEffect, useRef } from 'react';

interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

const MAX_AGE_MS = 520;
const MAX_POINTS = 36;

/**
 * Silky fluid glow ribbon cursor trail rendered on a non-blocking canvas.
 * Automatically disables on touch devices and when prefers-reduced-motion is set.
 */
export const GlowCursor: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches;
    if (reducedMotion || coarsePointer) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const points: TrailPoint[] = [];
    let pointerX = -200;
    let pointerY = -200;
    let hasMoved = false;
    let lastTime = performance.now();
    let rafId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      hasMoved = true;

      const last = points[points.length - 1];
      if (!last || Math.hypot(pointerX - last.x, pointerY - last.y) >= 2) {
        points.push({ x: pointerX, y: pointerY, age: 0 });
        if (points.length > MAX_POINTS) {
          points.shift();
        }
      }
    };

    const handlePointerLeave = () => {
      hasMoved = false;
    };

    const render = (now: number) => {
      const dt = Math.min(now - lastTime, 50);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = points.length - 1; i >= 0; i--) {
        points[i].age += dt;
        if (points[i].age >= MAX_AGE_MS) {
          points.splice(i, 1);
        }
      }

      if (points.length >= 2) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let i = 1; i < points.length; i++) {
          const p0 = points[i - 1];
          const p1 = points[i];
          const progress = i / points.length;
          const life = 1 - p1.age / MAX_AGE_MS;
          const alpha = Math.max(0, Math.min(1, life * progress));

          const midX = (p0.x + p1.x) / 2;
          const midY = (p0.y + p1.y) / 2;

          // Outer soft luminous halo
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.quadraticCurveTo(p0.x, p0.y, midX, midY);
          ctx.strokeStyle = `rgba(181, 114, 123, ${(alpha * 0.24).toFixed(3)})`;
          ctx.lineWidth = 14 * progress + 3;
          ctx.shadowColor = 'rgba(212, 150, 158, 0.55)';
          ctx.shadowBlur = 18;
          ctx.stroke();

          // Mid silky ribbon
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.quadraticCurveTo(p0.x, p0.y, midX, midY);
          ctx.strokeStyle = `rgba(212, 150, 158, ${(alpha * 0.52).toFixed(3)})`;
          ctx.lineWidth = 5.5 * progress + 1.5;
          ctx.shadowColor = 'rgba(248, 228, 230, 0.8)';
          ctx.shadowBlur = 10;
          ctx.stroke();

          // Bright pearl-ivory inner core
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.quadraticCurveTo(p0.x, p0.y, midX, midY);
          ctx.strokeStyle = `rgba(255, 250, 246, ${(alpha * 0.82).toFixed(3)})`;
          ctx.lineWidth = 2 * progress + 0.6;
          ctx.shadowBlur = 4;
          ctx.stroke();
        }

        ctx.restore();
      }

      if (hasMoved) {
        const orb = ctx.createRadialGradient(
          pointerX,
          pointerY,
          0,
          pointerX,
          pointerY,
          24
        );
        orb.addColorStop(0, 'rgba(255, 250, 246, 0.65)');
        orb.addColorStop(0.35, 'rgba(212, 150, 158, 0.28)');
        orb.addColorStop(1, 'rgba(212, 150, 158, 0)');
        ctx.fillStyle = orb;
        ctx.beginPath();
        ctx.arc(pointerX, pointerY, 24, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('resize', resize);
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
};
