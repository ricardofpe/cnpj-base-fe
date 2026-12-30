import { useEffect, useRef, type ReactNode } from "react";

export function ResultsTransition({ page, pending, children }: { page?: number; pending: boolean; children: ReactNode }) {
  const content = useRef<HTMLDivElement>(null);
  const previousPage = useRef(page);

  useEffect(() => {
    const previous = previousPage.current;
    previousPage.current = page;
    if (page === undefined || previous === undefined || previous === page ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches || !content.current?.animate) return;
    const animation = content.current.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 180, easing: "ease-out" });
    return () => animation.cancel();
  }, [page]);

  return <div className="relative" aria-busy={pending}>
    {pending && <div className="pointer-events-none absolute inset-x-0 -top-1 z-10 h-0.5 overflow-hidden rounded-full bg-surface-3" aria-hidden="true">
      <div className="results-progress h-full w-1/3 rounded-full bg-brand-500" />
    </div>}
    <div ref={content}>{children}</div>
  </div>;
}
