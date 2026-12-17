import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {useEffect, useRef, useState} from 'react';
import techArchBackdrop from '../assets/images/tech_architecture_backdrop_1797415355036.jpg';
import techCircuitBackdrop from '../assets/images/tech_circuit_backdrop_1797415355564.jpg';
import techHeroBackdrop from '../assets/images/tech_hero_backdrop_1797415354896.jpg';
import type {VideoReelMode} from '../data/themes';

const REEL_IMAGES = [
  {src: techHeroBackdrop, pos: 'object-center'},
  {src: techCircuitBackdrop, pos: 'object-center'},
  {src: techArchBackdrop, pos: 'object-center'},
];

interface AmbientTechVideoReelProps {
  mode?: VideoReelMode;
  variant?: 'canvas' | 'contrast';
  accentColor?: string;
  initialPlateIndex?: number;
  cycleMs?: number;
  showPhotoReel?: boolean;
}

export function AmbientTechVideoReel({
  mode = 'prism',
  variant = 'canvas',
  accentColor = '#B91C1C',
  initialPlateIndex = 0,
  cycleMs = 6400,
  showPhotoReel = true,
}: AmbientTechVideoReelProps) {
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [plateIdx, setPlateIdx] = useState(initialPlateIndex % REEL_IMAGES.length);

  useEffect(() => {
    setPlateIdx(initialPlateIndex % REEL_IMAGES.length);
  }, [initialPlateIndex]);

  useEffect(() => {
    if (!showPhotoReel || prefersReducedMotion) return;
    const timer = setInterval(() => {
      setPlateIdx((prev) => (prev + 1) % REEL_IMAGES.length);
    }, cycleMs);
    return () => clearInterval(timer);
  }, [showPhotoReel, cycleMs, prefersReducedMotion]);

  // High-DPI 4K crisp 60fps procedural technology motion backdrop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    let time = 0;

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      phase: number;
    }

    interface CircuitPulse {
      x: number;
      y: number;
      horizontal: boolean;
      speed: number;
      length: number;
    }

    interface IsoCube {
      x: number;
      y: number;
      size: number;
      rotSpeed: number;
      phase: number;
      vy: number;
    }

    const particles: Particle[] = [];
    const pulses: CircuitPulse[] = [];
    const cubes: IsoCube[] = [];

    function resize() {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles.length = 0;
      const count = width < 640 ? 22 : 44;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.6,
          vy: (Math.random() - 0.5) * 0.5,
          size: 1.4 + Math.random() * 2.1,
          phase: Math.random() * Math.PI * 2,
        });
      }

      pulses.length = 0;
      const pulseCount = width < 640 ? 6 : 12;
      for (let i = 0; i < pulseCount; i++) {
        const horizontal = i % 2 === 0;
        pulses.push({
          x: Math.random() * width,
          y: Math.random() * height,
          horizontal,
          speed: (1.2 + Math.random() * 1.4) * (i % 3 === 0 ? -1 : 1),
          length: 48 + Math.random() * 70,
        });
      }

      cubes.length = 0;
      const cubeCount = width < 640 ? 3 : 6;
      for (let i = 0; i < cubeCount; i++) {
        cubes.push({
          x: (width / cubeCount) * (i + 0.5) + (Math.random() - 0.5) * 60,
          y: height * (0.2 + Math.random() * 0.6),
          size: 18 + Math.random() * 20,
          rotSpeed: (Math.random() - 0.5) * 0.014,
          phase: Math.random() * Math.PI * 2,
          vy: -0.18 - Math.random() * 0.18,
        });
      }
    }

    resize();
    window.addEventListener('resize', resize);

    function drawPerspectiveFloor() {
      if (!ctx) return;
      const horizonY = height * 0.58;
      const floorH = height - horizonY;
      if (floorH <= 0) return;

      ctx.save();
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 0.85;
      ctx.globalAlpha = variant === 'contrast' ? 0.14 : 0.085;

      // Perspective radiating verticals
      const vanishX = width * 0.5;
      const rays = 14;
      for (let i = -rays; i <= rays; i++) {
        ctx.beginPath();
        ctx.moveTo(vanishX + i * 26, horizonY);
        ctx.lineTo(vanishX + i * 165, height);
        ctx.stroke();
      }

      // Scrolling horizontal depth planes
      const scrollOffset = (time * 0.35) % 1;
      for (let r = 0; r < 9; r++) {
        const t = (r + scrollOffset) / 9;
        const y = horizonY + Math.pow(t, 2.15) * floorH;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawFrame() {
      if (!ctx) return;
      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      const lineAlpha = variant === 'contrast' ? 0.24 : 0.17;
      const nodeAlpha = variant === 'contrast' ? 0.58 : 0.36;

      // Subtle 4K perspective horizon floor across all modes
      drawPerspectiveFloor();

      // Mode-specific kinetic geometry
      if (mode === 'wave' || mode === 'prism') {
        ctx.save();
        ctx.strokeStyle = accentColor;
        ctx.globalAlpha = variant === 'contrast' ? 0.18 : 0.12;
        ctx.lineWidth = 1.3;
        for (let w = 0; w < 4; w++) {
          ctx.beginPath();
          const baseY = height * (0.28 + w * 0.14);
          for (let x = 0; x <= width; x += 24) {
            const y =
              baseY +
              Math.sin(x * 0.0045 + time * (1.1 + w * 0.22) + w) * 32 +
              Math.cos(x * 0.002 - time * 0.7) * 14;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.restore();
      } else if (mode === 'matrix' || mode === 'circuit') {
        ctx.save();
        const cols = 14;
        const step = width / cols;
        for (let c = 0; c < cols; c++) {
          const x = c * step + step * 0.5;
          const beamY = ((time * (52 + (c % 4) * 20) + c * 95) % (height + 160)) - 80;
          const grad = ctx.createLinearGradient(x, beamY - 90, x, beamY + 20);
          grad.addColorStop(0, 'transparent');
          grad.addColorStop(1, accentColor);
          ctx.globalAlpha = variant === 'contrast' ? 0.26 : 0.15;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(x, beamY - 90);
          ctx.lineTo(x, beamY + 20);
          ctx.stroke();
        }
        ctx.restore();
      } else if (mode === 'orbital') {
        ctx.save();
        const cx = width * 0.72;
        const cy = height * 0.44;
        ctx.strokeStyle = accentColor;
        ctx.globalAlpha = variant === 'contrast' ? 0.2 : 0.13;
        ctx.lineWidth = 1.15;
        for (let r = 1; r <= 4; r++) {
          const radius = r * 95 + Math.sin(time + r) * 8;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, time * (0.25 * r), time * (0.25 * r) + Math.PI * 1.45);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Floating Wireframe Hex/Micro-Module Silhouettes
      for (let i = 0; i < cubes.length; i++) {
        const c = cubes[i];
        c.y += c.vy;
        c.phase += c.rotSpeed;
        if (c.y < -40) c.y = height + 40;

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.phase);
        ctx.strokeStyle = accentColor;
        ctx.globalAlpha = variant === 'contrast' ? 0.2 : 0.12;
        ctx.lineWidth = 1.1;
        ctx.strokeRect(-c.size / 2, -c.size / 2, c.size, c.size);
        ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-c.size / 2.8, -c.size / 2.8, c.size / 1.4, c.size / 1.4);
        ctx.restore();
      }

      // Orthogonal High-Speed Circuit Trace Signals
      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i];
        if (p.horizontal) {
          p.x += p.speed;
          if (p.x > width + p.length) p.x = -p.length;
          if (p.x < -p.length) p.x = width + p.length;
        } else {
          p.y += p.speed;
          if (p.y > height + p.length) p.y = -p.length;
          if (p.y < -p.length) p.y = height + p.length;
        }

        ctx.save();
        ctx.strokeStyle = accentColor;
        ctx.globalAlpha = variant === 'contrast' ? 0.28 : 0.18;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        if (p.horizontal) {
          ctx.lineTo(p.x - Math.sign(p.speed) * p.length, p.y);
        } else {
          ctx.lineTo(p.x, p.y - Math.sign(p.speed) * p.length);
        }
        ctx.stroke();

        ctx.fillStyle = accentColor;
        ctx.globalAlpha = variant === 'contrast' ? 0.65 : 0.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Neural Constellation Mesh
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            ctx.save();
            ctx.strokeStyle = accentColor;
            ctx.globalAlpha = lineAlpha * (1 - dist / 145);
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
            ctx.restore();
          }
        }

        ctx.save();
        ctx.fillStyle = accentColor;
        ctx.globalAlpha = nodeAlpha * (0.65 + 0.35 * Math.sin(time * 2 + p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(drawFrame);
    }

    animId = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [mode, variant, accentColor, prefersReducedMotion]);

  const activePlate = REEL_IMAGES[plateIdx];

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Real Looping HD Technology Video Backdrop */}
      {showPhotoReel && (
        <div
          className={`absolute inset-0 transition-opacity duration-500 ${
            variant === 'contrast' ? 'opacity-28' : 'opacity-14'
          }`}
        >
          {!prefersReducedMotion ? (
            <video
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              poster={activePlate.src}
              className="h-full w-full object-cover object-center"
            >
              <source src="/videos/tech-ambient-reel.mp4" type="video/mp4" />
            </video>
          ) : (
            <img
              src={activePlate.src}
              alt=""
              referrerPolicy="no-referrer"
              className={`h-full w-full object-cover ${activePlate.pos}`}
            />
          )}
        </div>
      )}

      {/* Subtle Ken-Burns Image Layer for Theme-Varied Plate Blend */}
      {showPhotoReel && !prefersReducedMotion && (
        <AnimatePresence mode="sync">
          <motion.div
            key={activePlate.src}
            initial={{opacity: 0, scale: 1.03}}
            animate={{
              opacity: variant === 'contrast' ? 0.14 : 0.08,
              scale: [1.03, 1.09, 1.04],
            }}
            exit={{opacity: 0}}
            transition={{
              opacity: {duration: 1.2, ease: 'easeInOut'},
              scale: {duration: cycleMs / 1000 + 1.5, ease: 'easeInOut'},
            }}
            className="absolute inset-0"
          >
            <img
              src={activePlate.src}
              alt=""
              referrerPolicy="no-referrer"
              className={`h-full w-full object-cover ${activePlate.pos}`}
            />
          </motion.div>
        </AnimatePresence>
      )}

      {/* Measured contrast & readability scrim */}
      <div
        className="absolute inset-0"
        style={{
          background:
            variant === 'contrast'
              ? 'radial-gradient(ellipse at 70% 35%, transparent 0%, var(--contrast-bg) 82%), linear-gradient(to bottom, var(--contrast-bg) 0%, transparent 18%, transparent 80%, var(--contrast-bg) 100%)'
              : 'radial-gradient(ellipse at 68% 35%, transparent 0%, var(--canvas-bg) 78%), linear-gradient(to bottom, var(--canvas-bg) 0%, transparent 18%, transparent 82%, var(--canvas-bg) 100%)',
        }}
      />

      {/* High-DPI 4K Kinetic Technology Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
