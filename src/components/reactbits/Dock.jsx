import { motion, useReducedMotion } from 'motion/react';

export function Dock({ items = [], className = '' }) {
  const reducedMotion = useReducedMotion();

  return (
    <div className={`rb-dock flex flex-wrap items-center justify-end gap-1.5 ${className}`}>
      {items.map((item) => {
        const isPrimary = item.variant === 'primary';
        const isAccent = item.variant === 'accent';
        return (
          <motion.button
            key={item.id}
            id={item.domId}
            type="button"
            disabled={item.disabled}
            onClick={item.onClick}
            title={item.title || item.label}
            aria-label={item.ariaLabel || item.label}
            whileHover={reducedMotion || item.disabled ? undefined : { y: -2, scale: 1.03 }}
            whileTap={reducedMotion || item.disabled ? undefined : { scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className={`win-btn ${isPrimary ? 'btn-primary' : ''} ${isAccent ? 'btn-support' : ''} ${item.extraClass || ''}`}
          >
            {item.icon && (
              <svg className="ico" aria-hidden="true">
                <use href={`#${item.icon}`} />
              </svg>
            )}
            <span>{item.label}</span>
            {item.kbd && (
              <span className="hidden sm:inline font-mono text-[10px] opacity-85">
                [{item.kbd}]
              </span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
