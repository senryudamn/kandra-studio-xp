import { useCallback, useEffect, useRef, useState } from 'react';

export function clampWindowOffset(offset, bounds) {
  const vw = Math.max(320, Number(bounds?.width) || 1280);
  const vh = Math.max(320, Number(bounds?.height) || 800);
  const rw = Math.max(120, Number(bounds?.rectWidth) || 320);
  const originLeft = Number(bounds?.originLeft) || 0;
  const originTop = Number(bounds?.originTop) || 0;

  const minX = -(originLeft + rw - 120);
  const maxX = vw - originLeft - 120;
  const minY = -originTop + 4;
  const maxY = vh - originTop - 84;

  const rawX = Number(offset?.x) || 0;
  const rawY = Number(offset?.y) || 0;

  return {
    x: Math.round(Math.max(minX, Math.min(maxX, rawX))),
    y: Math.round(Math.max(minY, Math.min(maxY, rawY)))
  };
}

export function useWindowDrag({ onFocus } = {}) {
  const windowRef = useRef(null);
  const dragRef = useRef(null);
  const cleanupRef = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const resetOffset = useCallback(() => {
    setOffset({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  const handleTitlebarPointerDown = useCallback(
    (ev) => {
      if (ev.button !== 0 && ev.pointerType === 'mouse') return;
      if (ev.target?.closest?.('.titlebar-controls, button, a, input, select')) return;
      onFocus?.();

      const el = windowRef.current;
      if (!el || typeof window === 'undefined') return;
      // On narrow mobile screens windows stay docked cleanly for usability
      if (window.innerWidth <= 960) return;

      cleanupRef.current?.();

      const rect = el.getBoundingClientRect();
      const originLeft = rect.left - offset.x;
      const originTop = rect.top - offset.y;

      dragRef.current = {
        startX: ev.clientX,
        startY: ev.clientY,
        baseX: offset.x,
        baseY: offset.y,
        bounds: {
          width: window.innerWidth,
          height: window.innerHeight,
          rectWidth: rect.width,
          rectHeight: rect.height,
          originLeft,
          originTop
        }
      };

      const onPointerMove = (moveEv) => {
        const d = dragRef.current;
        if (!d) return;
        const dx = moveEv.clientX - d.startX;
        const dy = moveEv.clientY - d.startY;
        setOffset(
          clampWindowOffset(
            { x: d.baseX + dx, y: d.baseY + dy },
            d.bounds
          )
        );
      };

      const onPointerUp = () => {
        dragRef.current = null;
        setIsDragging(false);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        cleanupRef.current = null;
      };

      cleanupRef.current = onPointerUp;
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
      setIsDragging(true);
    },
    [offset.x, offset.y, onFocus]
  );

  const dragStyle =
    offset.x !== 0 || offset.y !== 0
      ? { transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }
      : {};

  return {
    windowRef,
    isDragging,
    dragStyle,
    resetOffset,
    handleTitlebarPointerDown
  };
}
