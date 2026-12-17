"use client";

import { useEffect, useRef, useState } from "react";

interface CountUpProps {
  /** A number, or a string that starts with one (e.g. "7.5/10"). Anything else renders as-is. */
  value: string | number;
  duration?: number;
  className?: string;
}

const parse = (value: string | number) => {
  if (typeof value === "number") return { num: value, suffix: "", decimals: 0 };
  const match = /^(\d+(?:\.(\d+))?)(.*)$/.exec(value.trim());
  if (!match) return null;
  return { num: parseFloat(match[1]), suffix: match[3], decimals: match[2]?.length ?? 0 };
};

/** Counts up to `value` once on mount. Shows the final value immediately for reduced-motion users. */
export function CountUp({ value, duration = 900, className }: CountUpProps) {
  const parsed = parse(value);
  const target = parsed?.num ?? 0;
  const [display, setDisplay] = useState<number>(target);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    if (!parsed) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || target === 0) {
      setDisplay(target);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      setDisplay(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration]);

  if (!parsed) return <span className={className}>{value}</span>;
  return (
    <span className={className}>
      {display.toFixed(parsed.decimals)}
      {parsed.suffix}
    </span>
  );
}
