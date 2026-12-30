import { Link } from "react-router-dom";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/prospects" className="group inline-flex items-center gap-3" aria-label="DevRadar — início">
      <img src="/favicon.svg?v=terminal" alt="" className="size-10 shrink-0" />
      {!compact && (
        <span className="min-w-0">
          <span className="block font-mono text-[17px] font-bold tracking-[-0.07em] text-ink-950">
            DevRadar<span className="text-brand-700">_</span>
          </span>
        </span>
      )}
    </Link>
  );
}
