import { Search, X } from "lucide-react";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onClear?: () => void;
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Buscar…",
  onClear,
}: SearchInputProps) {
  return (
    <label className="flex h-11 w-full items-center gap-2.5 rounded-xl border border-ink-200 bg-white px-3.5 transition focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-100/70">
      <Search size={17} className="shrink-0 text-ink-400" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-sm text-ink-800 outline-none placeholder:text-ink-400"
      />
      {value && onClear && (
        <button
          type="button"
          onClick={onClear}
          className="grid size-6 place-items-center rounded-md text-ink-400 hover:bg-ink-50 hover:text-ink-700"
          aria-label="Limpar busca"
        >
          <X size={14} />
        </button>
      )}
    </label>
  );
}
