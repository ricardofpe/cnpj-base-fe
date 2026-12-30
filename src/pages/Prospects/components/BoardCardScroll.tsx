import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export function BoardCardScroll({ children }: { children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; scroll: number } | null>(null);
  const [thumb, setThumb] = useState({ top: 0, height: 0 });

  const update = useCallback(() => {
    const el = viewport.current;
    const rail = track.current;
    if (!el || !rail) return;
    const range = el.scrollHeight - el.clientHeight;
    const height = range > 1 ? Math.min(rail.clientHeight, Math.max(24, rail.clientHeight * el.clientHeight / el.scrollHeight)) : 0;
    const top = range > 0 ? (rail.clientHeight - height) * el.scrollTop / range : 0;
    setThumb(previous => previous.top === top && previous.height === height ? previous : { top, height });
  }, []);

  useEffect(() => {
    const observer = new ResizeObserver(update);
    if (viewport.current) observer.observe(viewport.current);
    if (content.current) observer.observe(content.current);
    if (track.current) observer.observe(track.current);
    return () => observer.disconnect();
  }, [update]);

  return <div className="relative flex min-h-0 flex-col">
    <div ref={viewport} onScroll={update} className="board-card-viewport min-h-0 overflow-y-auto">
      <div ref={content} className="space-y-2">{children}</div>
    </div>
    <div ref={track} aria-hidden="true" className="board-card-rail absolute inset-y-0 -right-2 w-1.5">
      {thumb.height > 0 && <div className="board-card-thumb absolute left-0 w-full touch-none rounded-full"
        style={{ top: thumb.top, height: thumb.height }}
        onPointerDown={event => {
          if (!viewport.current) return;
          drag.current = { y: event.clientY, scroll: viewport.current.scrollTop };
          event.currentTarget.setPointerCapture(event.pointerId);
          event.preventDefault();
        }}
        onPointerMove={event => {
          const el = viewport.current;
          const rail = track.current;
          if (!drag.current || !el || !rail) return;
          const travel = rail.clientHeight - thumb.height;
          if (travel > 0) el.scrollTop = drag.current.scroll + (event.clientY - drag.current.y) * (el.scrollHeight - el.clientHeight) / travel;
        }}
        onLostPointerCapture={() => { drag.current = null; }} />}
    </div>
  </div>;
}
