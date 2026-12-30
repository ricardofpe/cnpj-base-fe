import { useEffect, useRef, useState } from "react";
import { Check, ListChecks, RotateCcw, Search, X } from "lucide-react";
import { formatCnpj } from "../../utils/format";
import type { PresenceSelection } from "../../services/digitalPresence.service";

export function SelectionEntry({ active, onClick }: { active: boolean; onClick: () => void }) {
  return <button type="button" aria-pressed={active} onClick={onClick}
    className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-semibold transition-colors ${active
      ? "border-brand-500 bg-brand-50 text-brand-800"
      : "border-ink-200 bg-white text-ink-700 hover:border-brand-400 hover:text-brand-800"}`}>
    <ListChecks size={16} /> {active ? "Seleção ativa" : "Selecionar empresas"}
  </button>;
}

export function ContactSelectionPanel({ active, selected, companies, pending, visibleIds, busy, canVerify, jobActive,
  onToggleMode, onSelectPage, onRemove, onVerify }: {
  active: boolean; selected: Set<string>; companies: PresenceSelection["companies"]; pending: number;
  visibleIds: string[]; busy: boolean; canVerify: boolean; jobActive: boolean;
  onToggleMode: () => void; onSelectPage: (selected: boolean) => void;
  onRemove: (ids: string[]) => void; onVerify: (recheck: boolean) => void;
}) {
  const [review, setReview] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const pageCheck = useRef<HTMLInputElement>(null);
  const selectedOnPage = visibleIds.filter(id => selected.has(id)).length;
  const allPage = visibleIds.length > 0 && selectedOnPage === visibleIds.length;
  useEffect(() => {
    if (pageCheck.current) pageCheck.current.indeterminate = selectedOnPage > 0 && !allPage;
  }, [selectedOnPage, allPage, active]);
  useEffect(() => {
    const element = dialog.current;
    if (review && element && !element.open) element.showModal();
    if (!review && element?.open) element.close();
  }, [review]);
  useEffect(() => { if (!selected.size) setReview(false); }, [selected.size]);
  if (!active && !selected.size) return null;
  const recheck = Math.max(0, selected.size - pending);
  return <>
    <section aria-label="Seleção para contato" className="sticky top-2 z-20 mb-4 overflow-hidden rounded-2xl border border-brand-400/40 bg-ink-50 shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-700 text-white"><ListChecks size={18} /></span>
          <div>
            <h3 className="text-sm font-semibold text-ink-950">Seleção para contato</h3>
            <p className="text-xs text-ink-500">{selected.size} {selected.size === 1 ? "empresa selecionada" : "empresas selecionadas"} · {pending} para verificar</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {selected.size > 0 && <button type="button" onClick={() => setReview(true)}
            className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs font-semibold text-ink-700 hover:border-ink-400">Revisar seleção</button>}
          {pending > 0 && canVerify && <button type="button" disabled={busy || jobActive} onClick={() => onVerify(false)}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-700 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-600 disabled:opacity-45">
            <Search size={15} /> Verificar {pending}</button>}
          {active && <button type="button" onClick={onToggleMode} className="rounded-lg px-3 py-2 text-xs font-semibold text-ink-600 hover:bg-ink-100">Concluir</button>}
        </div>
      </div>
      {active && <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-200 px-4 py-2.5">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink-700">
          <input ref={pageCheck} type="checkbox" checked={allPage} disabled={busy || !visibleIds.length}
            onChange={() => onSelectPage(!allPage)} className="size-4 accent-brand-600" />
          Selecionar página <span className="font-normal text-ink-500">({selectedOnPage}/{visibleIds.length})</span>
        </label>
        <p className="text-xs text-ink-500">Clique nos cards para marcar ou desmarcar.</p>
      </div>}
    </section>
    <dialog ref={dialog} onClose={() => setReview(false)} onClick={e => { if (e.target === e.currentTarget) setReview(false); }}
      className="m-auto max-h-[85vh] w-[min(92vw,520px)] rounded-2xl border border-ink-200 bg-white p-0 text-ink-900 shadow-xl backdrop:bg-black/50">
      <div className="flex items-start justify-between gap-3 border-b border-ink-200 p-5">
        <div><h2 className="text-lg font-semibold">Revisar seleção</h2><p className="mt-1 text-xs text-ink-500">Confira as empresas antes de consultar a web.</p></div>
        <button type="button" aria-label="Fechar revisão" onClick={() => setReview(false)} className="rounded-lg p-2 text-ink-500 hover:bg-ink-100"><X size={18} /></button>
      </div>
      <div className="max-h-[48vh] divide-y divide-ink-100 overflow-y-auto px-5">
        {companies.map(company => <div key={company.cnpj} className="flex items-center gap-3 py-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700"><Check size={15} /></span>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{company.name || "Empresa"}</p>
            <p className="font-mono text-xs text-ink-500">{formatCnpj(company.cnpj)}</p></div>
          <button type="button" disabled={busy} aria-label={`Remover ${company.name || company.cnpj} da seleção`}
            onClick={() => onRemove([company.cnpj])} className="rounded-lg p-2 text-ink-500 hover:bg-ink-100 disabled:opacity-40"><X size={16} /></button>
        </div>)}
        {!companies.length && <p className="py-6 text-sm text-ink-500">Nenhuma empresa selecionada.</p>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-200 p-4">
        <button type="button" disabled={busy || !selected.size} onClick={() => {
          if (window.confirm("Limpar toda a seleção para contato?")) { onRemove([...selected]); setReview(false); }
        }} className="text-xs font-semibold text-ink-600 underline disabled:opacity-40">Limpar seleção</button>
        {recheck > 0 && canVerify && <button type="button" disabled={busy || jobActive} onClick={() => { setReview(false); onVerify(true); }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 px-3 py-2 text-xs font-semibold text-ink-700 disabled:opacity-40">
          <RotateCcw size={14} /> Reverificar {recheck}</button>}
        {pending > 0 && canVerify && <button type="button" disabled={busy || jobActive} onClick={() => { setReview(false); onVerify(false); }}
          className="rounded-lg bg-brand-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40">Verificar {pending}</button>}
      </div>
    </dialog>
  </>;
}
