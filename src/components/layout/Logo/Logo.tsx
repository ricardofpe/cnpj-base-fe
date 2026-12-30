import { Link } from "react-router-dom";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/prospects"
      className="group flex items-center gap-3"
      aria-label="DevRadar — início"
    >
      <img src="/favicon.svg?v=devradar" alt="" className="size-10 shrink-0" />
      {!compact && (
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold tracking-[-0.035em] text-white">
            DevRadar
          </span>
          <span className="mt-0.5 block text-[10px] font-medium tracking-[0.08em] text-slate-400">
            Prospecção para devs
          </span>
        </span>
      )}
    </Link>
  );
}
