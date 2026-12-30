import type { SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";

export function SelectControl({ className = "", children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative w-full">
      <select
        {...props}
        className={`h-9 w-full appearance-none rounded-lg border border-ink-200 bg-surface-2 pl-3 pr-8 text-sm text-ink-800 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600/40 ${className}`}
      >
        {children}
      </select>
      <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-400" />
    </div>
  );
}
