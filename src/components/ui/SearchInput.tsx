import { Search } from "lucide-react";
import type { InputHTMLAttributes } from "react";

interface SearchInputProps extends InputHTMLAttributes<HTMLInputElement> {
  containerClass?: string;
}

export function SearchInput({ containerClass = "", className = "", ...props }: SearchInputProps) {
  return (
    <div className={`relative ${containerClass}`}>
      <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
      <input
        {...props}
        className={`h-9 w-full rounded-lg border border-ink-200 bg-surface-2 pl-9 pr-3 text-sm placeholder:text-ink-400 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600/40 ${className}`}
      />
    </div>
  );
}
