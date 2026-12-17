import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type HTMLMotionProps,
} from 'motion/react';
import {type ReactNode, useEffect, useRef, useState} from 'react';

export const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;

export function ScrollProgressBar() {
  const {scrollYProgress} = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[3px] origin-left bg-[var(--accent)]"
      style={{scaleX}}
    />
  );
}

export function CustomPointerFollower() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const mx = useMotionValue(-100);
  const my = useMotionValue(-100);

  const smoothX = useSpring(mx, {stiffness: 380, damping: 28});
  const smoothY = useSpring(my, {stiffness: 380, damping: 28});

  useEffect(() => {
    if (prefersReducedMotion) return;
    function onMove(e: PointerEvent) {
      if (e.pointerType !== 'mouse') return;
      setVisible(true);
      mx.set(e.clientX - 18);
      my.set(e.clientY - 18);
    }
    function onLeave() {
      setVisible(false);
    }
    window.addEventListener('pointermove', onMove, {passive: true});
    window.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, [mx, my, prefersReducedMotion]);

  if (prefersReducedMotion || !visible) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{x: smoothX, y: smoothY}}
      className="pointer-events-none fixed top-0 left-0 z-50 hidden h-9 w-9 rounded-full border border-[var(--accent)] opacity-70 lg:block"
    />
  );
}

interface DanceFloatProps {
  children: ReactNode;
  active?: boolean;
  delay?: number;
  amplitude?: number;
  rotateAmp?: number;
  duration?: number;
  className?: string;
}

export function DanceFloat({
  children,
  active = true,
  delay = 0,
  amplitude = 6,
  rotateAmp = 0.8,
  duration = 3.4,
  className = '',
}: DanceFloatProps) {
  const prefersReducedMotion = useReducedMotion();

  if (!active || prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      animate={{
        y: [0, -amplitude, 0, amplitude * 0.5, 0],
        rotate: [0, rotateAmp, 0, -rotateAmp, 0],
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface KineticWordProps {
  children: string;
  accent?: boolean;
  dance?: boolean;
  index?: number;
}

export function KineticWord({
  children,
  accent = false,
  dance = false,
  index = 0,
}: KineticWordProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.span
      animate={
        dance && !prefersReducedMotion
          ? {y: [0, -3, 0], rotate: [0, index % 2 === 0 ? 0.6 : -0.6, 0]}
          : {y: 0, rotate: 0}
      }
      transition={
        dance && !prefersReducedMotion
          ? {
              duration: 2.8,
              delay: index * 0.14,
              repeat: Infinity,
              ease: 'easeInOut',
            }
          : {duration: 0.2}
      }
      whileHover={{y: -6, scale: 1.04, skewX: -5}}
      className={`inline-block cursor-default transition-colors duration-200 ${
        accent ? 'text-[var(--accent)]' : 'hover:text-[var(--accent)]'
      }`}
    >
      {children}
    </motion.span>
  );
}

interface KineticLineProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function KineticLine({children, delay = 0, className = ''}: KineticLineProps) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{y: '108%', opacity: 0}}
        animate={{y: 0, opacity: 1}}
        transition={{
          duration: 0.72,
          delay,
          ease: EASE_EDITORIAL,
        }}
      >
        {children}
      </motion.span>
    </span>
  );
}

interface RevealBlockProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  delay?: number;
  yOffset?: number;
}

export function RevealBlock({
  children,
  delay = 0,
  yOffset = 22,
  className = '',
  ...rest
}: RevealBlockProps) {
  return (
    <motion.div
      initial={{opacity: 0, y: yOffset}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, amount: 0.1}}
      transition={{
        duration: 0.56,
        delay,
        ease: EASE_EDITORIAL,
      }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface SpotlightSurfaceProps {
  children: ReactNode;
  className?: string;
  hoverLift?: number;
  variant?: 'canvas' | 'contrast';
}

export function SpotlightSurface({
  children,
  className = '',
  hoverLift = -5,
  variant = 'canvas',
}: SpotlightSurfaceProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(-350);
  const mouseY = useMotionValue(-350);

  const glow = useMotionTemplate`radial-gradient(380px circle at ${mouseX}px ${mouseY}px, var(--accent-soft), transparent 72%)`;

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  function handlePointerLeave() {
    mouseX.set(-350);
    mouseY.set(-350);
  }

  const baseStyles =
    variant === 'canvas'
      ? 'border-[var(--card-border)] bg-[var(--card-bg)]/88 backdrop-blur-md text-[var(--card-text)] shadow-xs hover:border-[var(--accent)] hover:shadow-[0_20px_44px_-16px_var(--accent-soft)]'
      : 'border-[var(--contrast-border)] bg-[var(--contrast-card-bg)]/86 backdrop-blur-md text-[var(--contrast-text)] hover:border-[var(--accent)] hover:shadow-[0_22px_48px_-14px_rgba(0,0,0,0.65)]';

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      whileHover={hoverLift !== 0 ? {y: hoverLift, scale: 1.012} : {scale: 1.004}}
      transition={{type: 'spring', stiffness: 340, damping: 24}}
      className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 ${baseStyles} ${className}`}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{background: glow}}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-80"
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

interface MagneticWrapProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

export function MagneticWrap({
  children,
  className = '',
  strength = 0.25,
}: MagneticWrapProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, {stiffness: 300, damping: 20});
  const springY = useSpring(y, {stiffness: 300, damping: 20});

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  }

  function handlePointerLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{x: springX, y: springY}}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface VelocityTickerProps {
  items: string[];
  baseVelocity?: number;
}

export function VelocityTicker({items, baseVelocity = -38}: VelocityTickerProps) {
  const prefersReducedMotion = useReducedMotion();
  const baseX = useMotionValue(0);
  const {scrollY} = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {damping: 50, stiffness: 360});
  const velocityFactor = useTransform(smoothVelocity, [0, 1400], [0, 0.85], {
    clamp: true,
  });

  const x = useTransform(baseX, (v) => `${((v % 50) - 50) % 50}%`);
  const directionFactor = useRef(1);

  useAnimationFrame((_, delta) => {
    if (prefersReducedMotion) return;
    let moveBy = directionFactor.current * baseVelocity * (delta / 1000) * 0.055;
    const vf = velocityFactor.get();
    if (vf < 0) directionFactor.current = -1;
    else if (vf > 0) directionFactor.current = 1;
    moveBy += directionFactor.current * moveBy * Math.abs(vf);
    baseX.set(baseX.get() + moveBy);
  });

  const repeated = [...items, ...items, ...items, ...items];

  return (
    <div className="overflow-hidden border-y border-[var(--canvas-border)] bg-[var(--card-bg)] py-3.5 select-none transition-colors duration-300">
      <motion.div
        style={prefersReducedMotion ? undefined : {x}}
        className="flex w-max items-center gap-8 text-xs font-mono tracking-wide text-[var(--card-muted)]"
      >
        {repeated.map((text, idx) => (
          <div key={`${text}-${idx}`} className="flex items-center gap-8 whitespace-nowrap shrink-0">
            <span className="font-medium text-[var(--card-text)]">{text}</span>
            <span aria-hidden="true" className="text-[var(--accent)]">
              /
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

interface PortraitFrameProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  onClick?: () => void;
  enableTilt?: boolean;
}

export function PortraitFrame({
  src,
  alt,
  title,
  className = '',
  imgClassName = '',
  priority = false,
  onClick,
  enableTilt = true,
}: PortraitFrameProps) {
  const [hasError, setHasError] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [6, -6]), {
    stiffness: 220,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-6, 6]), {
    stiffness: 220,
    damping: 22,
  });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!enableTilt || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(px);
    mouseY.set(py);
  }

  function handlePointerLeave() {
    mouseX.set(0);
    mouseY.set(0);
  }

  const Wrapper = onClick ? 'button' : 'div';

  return (
    <motion.div
      ref={frameRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={enableTilt ? {rotateX, rotateY, transformPerspective: 1100} : undefined}
      className={`group relative overflow-hidden rounded-2xl border border-[var(--card-border)] bg-zinc-900 shadow-sm transition-colors duration-300 hover:border-[var(--accent)] ${className}`}
    >
      <Wrapper
        type={onClick ? 'button' : undefined}
        onClick={onClick}
        className={`relative block h-full w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
          onClick ? 'cursor-pointer' : ''
        }`}
      >
        {!hasError ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            loading={priority ? 'eager' : 'lazy'}
            onError={() => setHasError(true)}
            className={`h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] ${imgClassName}`}
          />
        ) : (
          <div className="flex h-full min-h-[260px] w-full flex-col items-center justify-center bg-zinc-900 p-6 text-center">
            <span className="font-display text-lg font-semibold text-white">
              {title || 'Pranami Sachin'}
            </span>
            <span className="mt-1 text-xs text-zinc-400">{alt}</span>
          </div>
        )}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-3 h-3.5 w-3.5 border-t-2 border-l-2 border-white/50 transition-all duration-300 group-hover:h-5 group-hover:w-5 group-hover:border-[var(--accent)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 bottom-3 h-3.5 w-3.5 border-r-2 border-b-2 border-white/50 transition-all duration-300 group-hover:h-5 group-hover:w-5 group-hover:border-[var(--accent)]"
        />
      </Wrapper>
    </motion.div>
  );
}
