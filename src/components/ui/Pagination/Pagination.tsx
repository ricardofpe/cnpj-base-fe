import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  exact?: boolean;
  pending?: boolean;
  onChange: (page: number) => void;
}

export function Pagination({ page, totalPages, exact = true, pending = false, onChange }: PaginationProps) {
  if (totalPages <= 1) return null;
  const pages = new Set([1, totalPages]);
  if (pending) pages.add(page);
  for (let p = Math.max(1, page - 1); p <= Math.min(totalPages, page + 1); p++) pages.add(p);
  const visible = [...pages].sort((a, b) => a - b);
  const button = "inline-grid size-9 shrink-0 place-items-center rounded-md border border-transparent font-mono text-xs text-ink-600 transition-colors hover:border-ink-200 hover:bg-surface-3 hover:text-ink-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 disabled:cursor-not-allowed disabled:opacity-30";

  return <nav aria-label="Paginação de oportunidades" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-ink-200 bg-surface-1 px-3 py-2.5">
    <div className="font-mono text-xs text-ink-500" aria-live="polite">
      {pending ? `Carregando página ${page}…` : <>Página <strong className="text-ink-900">{page}</strong>{exact ? ` de ${totalPages}` : " · mais resultados disponíveis"}</>}
    </div>
    <div className="flex flex-wrap items-center gap-0.5">
      <button type="button" className={button} disabled={page <= 1} onClick={() => onChange(1)} aria-label="Primeira página"><ChevronsLeft size={15} /></button>
      <button type="button" className={button} disabled={page <= 1 || pending} onClick={() => onChange(Math.max(1, page - 10))} aria-label="Voltar 10 páginas" title="Voltar 10 páginas">−10</button>
      <button type="button" className={button} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Página anterior"><ChevronLeft size={16} /></button>
      {visible.map((p, index) => <span key={p} className="contents">
        {index > 0 && p - visible[index - 1] > 1 && <span className="px-1 text-xs text-ink-400" aria-hidden="true">…</span>}
        <button type="button" aria-label={`Página ${p}`} aria-current={p === page ? "page" : undefined}
          onClick={() => { if (p !== page) onChange(p); }}
          className={`${button} ${p === page ? "border-brand-600/50 bg-brand-100 font-semibold text-brand-700" : ""}`}>{p}</button>
      </span>)}
      <button type="button" className={button} disabled={page >= totalPages || pending} onClick={() => onChange(page + 1)} aria-label="Próxima página"><ChevronRight size={16} /></button>
      <button type="button" className={button} disabled={page >= totalPages || pending} onClick={() => onChange(exact ? Math.min(totalPages, page + 10) : page + 10)} aria-label="Avançar 10 páginas" title="Avançar 10 páginas">+10</button>
      {exact && <button type="button" className={button} disabled={page >= totalPages} onClick={() => onChange(totalPages)} aria-label="Última página"><ChevronsRight size={15} /></button>}
    </div>
  </nav>;
}
