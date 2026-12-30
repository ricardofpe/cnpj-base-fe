import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null;

   
  function getPages(): Array<number | "…"> {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages: Array<number | "…"> = [];
    const delta = 2;
    const left = Math.max(2, page - delta);
    const right = Math.min(totalPages - 1, page + delta);
    pages.push(1);
    if (left > 2) pages.push("…");
    for (let i = left; i <= right; i++) pages.push(i);
    if (right < totalPages - 1) pages.push("…");
    pages.push(totalPages);
    return pages;
  }

  const btnBase =
    "grid h-7 min-w-[28px] place-items-center rounded-md border border-ink-200 bg-surface-2 px-1.5 font-mono text-xs text-ink-600 transition-colors hover:border-ink-300 hover:text-ink-900 disabled:cursor-not-allowed disabled:opacity-30";
  const btnActive =
    "grid h-7 min-w-[28px] place-items-center rounded-md border border-brand-600/50 bg-brand-100 px-1.5 font-mono text-xs font-semibold text-brand-700";

  return (
    <div className="mt-5 flex items-center justify-between gap-3 text-xs text-ink-500">
      <span className="font-mono text-ink-400">
        pág. <span className="text-ink-700">{page}</span> / {totalPages}
      </span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(1)}
          disabled={page <= 1}
          aria-label="Primeira página"
          className={btnBase}
        >
          <ChevronsLeft size={13} />
        </button>
        <button
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          aria-label="Página anterior"
          className={btnBase}
        >
          <ChevronLeft size={13} />
        </button>

        {getPages().map((p, i) =>
          p === "…" ? (
            <span key={`ellipsis-${i}`} className="grid h-7 w-7 place-items-center font-mono text-xs text-ink-400">
              …
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onChange(p)}
              aria-current={p === page ? "page" : undefined}
              className={p === page ? btnActive : btnBase}
            >
              {p}
            </button>
          )
        )}

        <button
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Próxima página"
          className={btnBase}
        >
          <ChevronRight size={13} />
        </button>
        <button
          onClick={() => onChange(totalPages)}
          disabled={page >= totalPages}
          aria-label="Última página"
          className={btnBase}
        >
          <ChevronsRight size={13} />
        </button>
      </div>
    </div>
  );
}
