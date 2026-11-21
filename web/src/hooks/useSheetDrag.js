import { useCallback, useRef, useState } from 'react';

// Makes the handle bar at the top of a bottom sheet actually draggable:
// drag down past a threshold to dismiss, otherwise it snaps back.
export default function useSheetDrag(onClose) {
  const sheetRef = useRef(null);
  const startY = useRef(0);
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);

  const onPointerDown = useCallback((e) => {
    startY.current = e.clientY;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }, []);

  const onPointerMove = useCallback((e) => {
    if (!dragging) return;
    setDragY(Math.max(0, e.clientY - startY.current));
  }, [dragging]);

  const endDrag = useCallback(() => {
    setDragging(false);
    const sheetHeight = sheetRef.current?.offsetHeight ?? 0;
    setDragY((prev) => {
      if (prev > Math.min(140, sheetHeight * 0.35)) onClose?.();
      return 0;
    });
  }, [onClose]);

  return {
    sheetRef,
    sheetStyle: dragging
      ? { transform: `translateY(${dragY}px)`, transition: 'none' }
      : dragY
        ? { transform: 'translateY(0)', transition: 'transform .2s ease' }
        : undefined,
    handleProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      style: { touchAction: 'none', cursor: dragging ? 'grabbing' : 'grab' },
    },
  };
}
