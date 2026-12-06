import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%*+';

export function DecryptedText({
  text = '',
  speed = 28,
  className = '',
  revealKey
}) {
  const reducedMotion = useReducedMotion();
  const [displayText, setDisplayText] = useState(text);

  useEffect(() => {
    if (reducedMotion || !text) {
      setDisplayText(text);
      return;
    }

    let step = 0;
    const total = Math.max(8, text.length);
    const id = window.setInterval(() => {
      step += 1;
      const locked = Math.floor((step / 10) * total);
      const next = text
        .split('')
        .map((char, idx) => {
          if (char === ' ' || idx < locked) return char;
          return GLYPHS[(idx + step * 3) % GLYPHS.length];
        })
        .join('');
      setDisplayText(next);
      if (step >= 10) {
        window.clearInterval(id);
        setDisplayText(text);
      }
    }, speed);

    return () => window.clearInterval(id);
  }, [text, speed, revealKey, reducedMotion]);

  return <span className={className}>{displayText}</span>;
}
