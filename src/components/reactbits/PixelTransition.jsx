import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export function PixelTransition({
  triggerKey,
  gridSize = 7,
  pixelColor = '#0a246a',
  durationMs = 260,
  className = '',
  children
}) {
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    setActive(true);
    const t = window.setTimeout(() => setActive(false), durationMs);
    return () => window.clearTimeout(t);
  }, [triggerKey, durationMs, reducedMotion]);

  const cells = gridSize * gridSize;

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {children}
      {active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 grid"
          style={{
            gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
            gridTemplateRows: `repeat(${gridSize}, 1fr)`
          }}
        >
          {Array.from({ length: cells }).map((_, idx) => (
            <span
              key={idx}
              style={{
                backgroundColor: pixelColor,
                opacity: ((idx * 7) % 5) * 0.14 + 0.12,
                animation: `rbPixelFade ${durationMs}ms steps(3) forwards`,
                animationDelay: `${((idx * 13) % 7) * 18}ms`
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
