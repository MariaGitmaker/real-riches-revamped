import { useEffect, useRef, useState } from "react";

interface AnimatedNumberProps {
  value: number;
  format?: (n: number) => string;
  className?: string;
  duration?: number;
  triggerPop?: boolean;
}

/**
 * Smooth counter that animates from old to new value with a rolling effect.
 * Pure CSS-class pop animation on change — no Framer Motion required.
 */
export function AnimatedNumber({
  value,
  format = (n) => String(Math.floor(n)),
  className = "",
  duration = 600,
  triggerPop = true,
}: AnimatedNumberProps) {
  const [displayed, setDisplayed] = useState(value);
  const [popping, setPopping] = useState(false);
  const prevRef = useRef(value);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (value === prevRef.current) return;
    const from = prevRef.current;
    const to = value;
    prevRef.current = value;

    // Trigger pop animation
    if (triggerPop) {
      setPopping(true);
      const t = setTimeout(() => setPopping(false), 400);
      return () => clearTimeout(t);
    }

    // Cancel previous animation
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    startRef.current = null;

    const animate = (timestamp: number) => {
      if (!startRef.current) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayed(from + (to - from) * eased);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayed(to);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [value, duration, triggerPop]);

  return (
    <span className={`${className} ${popping ? "animate-number-pop" : ""} transition-colors duration-300`}>
      {format(displayed)}
    </span>
  );
}
