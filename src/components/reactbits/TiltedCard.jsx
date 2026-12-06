import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export function GlareHover({ children, className = '' }) {
  const reducedMotion = useReducedMotion();
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setSpot({ x, y, active: true });
      }}
      onPointerLeave={() => setSpot((s) => ({ ...s, active: false }))}
    >
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(circle 180px at ${spot.x}% ${spot.y}%, rgba(255,255,255,0.28), rgba(255,255,255,0) 70%)`
        }}
      />
    </div>
  );
}

export function TiltedCard({ children, maxTilt = 6, className = '' }) {
  const reducedMotion = useReducedMotion();
  const ref = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, scale: 1 });

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ perspective: 900, transformStyle: 'preserve-3d' }}
      animate={{ rotateX: tilt.rx, rotateY: tilt.ry, scale: tilt.scale }}
      transition={{ type: 'spring', stiffness: 260, damping: 24, mass: 0.6 }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({
          rx: -py * maxTilt * 2,
          ry: px * maxTilt * 2,
          scale: 1.01
        });
      }}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0, scale: 1 })}
    >
      {children}
    </motion.div>
  );
}
