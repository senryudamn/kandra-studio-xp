import { motion, useReducedMotion } from 'motion/react';

export function AnimatedList({ items = [], getKey, renderItem, className = '', emptyContent = null }) {
  const reducedMotion = useReducedMotion();

  if (!items || items.length === 0) {
    return emptyContent;
  }

  return (
    <div className={className}>
      {items.map((item, idx) => {
        const key = getKey ? getKey(item, idx) : idx;
        if (reducedMotion) {
          return <div key={key}>{renderItem(item, idx)}</div>;
        }
        return (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: Math.min(idx * 0.035, 0.25) }}
          >
            {renderItem(item, idx)}
          </motion.div>
        );
      })}
    </div>
  );
}
