import { Fingerprint } from "lucide-react";
import { Link } from "react-router-dom";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/dashboard"
      className="group flex items-center gap-3"
      aria-label="Base CNPJ — início"
    >
      <span className="grid size-10 place-items-center rounded-[14px] bg-brand-500 text-white shadow-[0_5px_16px_rgba(44,128,95,.28)] transition group-hover:rotate-[-5deg]">
        <Fingerprint size={23} strokeWidth={1.8} />
      </span>
      {!compact && (
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold tracking-[-0.035em] text-white">
            base cnpj
          </span>
          <span className="mt-0.5 block text-[10px] font-medium tracking-[0.13em] text-slate-400">
            INTELIGÊNCIA COMERCIAL
          </span>
        </span>
      )}
    </Link>
  );
}
