import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export function CountUp({ to = 0, durationMs = 550, suffix = '', className = '' }) {
  const reducedMotion = useReducedMotion();
  const target = Math.max(0, Number(to) || 0);
  const [val, setVal] = useState(target);

  useEffect(() => {
    if (reducedMotion || target <= 0) {
      setVal(target);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const from = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(from + (target - from) * eased));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs, reducedMotion]);

  return (
    <span className={className}>
      {val}
      {suffix}
    </span>
  );
}
