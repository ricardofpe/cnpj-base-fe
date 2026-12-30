import { useCallback, useEffect, useRef } from "react";

function edgeSpeed(position: number, start: number, end: number) {
  const zone = Math.min(72, (end - start) / 3);
  if (position < start + zone) return -18 * Math.min(1, (start + zone - position) / zone);
  if (position > end - zone) return 18 * Math.min(1, (position - end + zone) / zone);
  return 0;
}

export function useBoardAutoScroll() {
  const boardRef = useRef<HTMLDivElement>(null);
  const active = useRef(false);
  const point = useRef<{ x: number; y: number } | null>(null);
  const frame = useRef<number | null>(null);

  const stop = useCallback(() => {
    active.current = false;
    point.current = null;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }, []);

  const start = useCallback((x: number, y: number) => {
    stop();
    active.current = true;
    point.current = { x, y };
    const tick = () => {
      if (!active.current) return;
      const board = boardRef.current;
      const cursor = point.current;
      if (board && cursor) {
        const rect = board.getBoundingClientRect();
        if (cursor.y >= rect.top && cursor.y <= rect.bottom && cursor.x >= rect.left - 24 && cursor.x <= rect.right + 24) {
          board.scrollLeft += edgeSpeed(cursor.x, rect.left, rect.right);
        }
        window.scrollBy(0, edgeSpeed(cursor.y, 0, window.innerHeight));
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [stop]);

  useEffect(() => {
    const onDragOver = (event: DragEvent) => {
      if (!active.current) return;
      point.current = { x: event.clientX, y: event.clientY };
      if (boardRef.current?.contains(event.target as Node)) event.preventDefault();
    };
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragend", stop);
    window.addEventListener("drop", stop);
    window.addEventListener("blur", stop);
    return () => {
      stop();
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragend", stop);
      window.removeEventListener("drop", stop);
      window.removeEventListener("blur", stop);
    };
  }, [stop]);
  return { boardRef, start, stop };
}
