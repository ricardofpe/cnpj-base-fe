import type { FormEvent } from "react";
import { ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { SelectControl } from "../../../components/ui/SelectControl/SelectControl";
import { isAccompanied, stages } from "../../../lib/prospecting";
import { presenceLabels, type PresenceStatus } from "../../../services/digitalPresence.service";
import { StateFilter } from "./StateFilter";

const niches = [
  ["", "Todos os setores"], ["47", "Varejo"], ["56", "Alimentação"],
  ["86", "Saúde"], ["68", "Imóveis"], ["43", "Construção"], ["85", "Educação"],
] as const;
const fieldClass = "h-10 w-full rounded-md border border-ink-200 bg-surface-2 px-3 text-sm text-ink-900";
const labelClass = "flex min-w-0 flex-col gap-1.5 text-xs font-medium text-ink-600";

type Props = {
  search: string; draft: string; setDraft: (value: string) => void;
  uf: string; mei?: "S" | "N"; presenceFilter?: PresenceStatus;
  cnae: string; cnaeDraft: string; setCnaeDraft: (value: string) => void;
  openedAfter: string; openedBefore: string; stage: string; setStage: (value: string) => void;
  tracked: boolean; fetching: boolean;
  change: (values: Record<string, string>) => void;
  submit: (event: FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
};

export function ProspectFilters({
  search, draft, setDraft, uf, mei, presenceFilter, cnae, cnaeDraft, setCnaeDraft,
  openedAfter, openedBefore, stage, setStage, tracked, fetching, change, submit, onReset,
}: Props) {
  const chips: Array<{ label: string; clear: () => void }> = [];
  if (search) chips.push({ label: `Busca: ${search}`, clear: () => { setDraft(""); change({ search: "" }); } });
  if (uf) chips.push({ label: `Estado: ${uf}`, clear: () => change({ uf: "" }) });
  if (mei) chips.push({ label: mei === "S" ? "MEI" : "Não MEI", clear: () => change({ mei: "" }) });
  if (presenceFilter) chips.push({ label: presenceLabels[presenceFilter], clear: () => change({ presence: "" }) });
  if (cnae) chips.push({ label: `CNAE: ${cnae}`, clear: () => { setCnaeDraft(""); change({ cnae: "" }); } });
  if (openedAfter) chips.push({ label: `Desde: ${openedAfter}`, clear: () => change({ openedAfter: "" }) });
  if (openedBefore) chips.push({ label: `Até: ${openedBefore}`, clear: () => change({ openedBefore: "" }) });
  if (stage) chips.push({ label: stages.find(([value]) => value === stage)?.[1] || stage, clear: () => setStage("") });
  const advancedCount = [cnae, openedAfter, openedBefore].filter(Boolean).length;

  return (
    <section className="@container terminal-panel mb-6 p-4 sm:p-5" aria-label="Filtros de prospecção">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-mono text-sm font-semibold text-ink-950">Buscar oportunidades</h2>
        <button type="button" onClick={onReset} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-ink-500 hover:bg-surface-3 hover:text-ink-900">
          <RotateCcw size={13} /> Limpar filtros
        </button>
      </div>
      <div className="grid gap-3 @min-[1100px]:grid-cols-[minmax(300px,1.6fr)_repeat(4,minmax(130px,1fr))] @min-[1100px]:items-end">
      <form onSubmit={submit} className="min-w-0">
        <label className={labelClass}>Empresa ou CNPJ
          <span className="flex gap-2">
            <span className="relative min-w-0 flex-1">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input value={draft} onChange={e => setDraft(e.target.value)}
                placeholder="Nome ou CNPJ" className={`${fieldClass} pl-9`} />
            </span>
            <button type="submit" data-search-submit="true" className="rounded-md bg-brand-700 px-3 font-mono text-sm font-semibold">
              Buscar
            </button>
          </span>
        </label>
      </form>
      <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4 @min-[1100px]:contents">
        <StateFilter value={uf} compact label="Estado" className="w-full" onChange={value => change({ uf: value })} />
        <label className={labelClass}>
          Enquadramento
          <SelectControl value={mei || ""} onChange={e => change({ mei: e.target.value })}>
            <option value="">Todos</option><option value="S">MEI</option><option value="N">Não MEI</option>
          </SelectControl>
        </label>
        <label className={labelClass}>
          Presença digital
          <SelectControl value={presenceFilter || ""} onChange={e => change({ presence: e.target.value })}>
            <option value="">Todas</option>
            {Object.entries(presenceLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </SelectControl>
        </label>
        <label className={labelClass}>
          Etapa nesta página
          <SelectControl value={stage} onChange={e => setStage(e.target.value)}>
            <option value="">Todas</option>
            {stages.filter(([value]) => !tracked || isAccompanied(value)).map(([value, label]) =>
              <option key={value} value={value}>{label}</option>)}
          </SelectControl>
        </label>
      </div>
      </div>

      <details className="group mt-4 border-t border-ink-100 pt-3">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-semibold text-ink-600">
          <SlidersHorizontal size={14} className="text-brand-700" /> Filtros avançados
          {advancedCount > 0 && <span className="rounded bg-brand-100 px-1.5 py-0.5 font-mono text-brand-700">{advancedCount}</span>}
          <ChevronDown size={14} className="ml-auto transition-transform group-open:rotate-180" />
        </summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <label className={labelClass}>
            CNAE ou prefixo
            <input className={fieldClass} value={cnaeDraft} placeholder="Ex. 5611"
              onChange={e => setCnaeDraft(e.target.value.replace(/\D/g, "").slice(0, 7))}
              onBlur={e => {
                if (e.relatedTarget instanceof HTMLButtonElement && e.relatedTarget.dataset.searchSubmit) return;
                if (cnaeDraft !== cnae && (cnaeDraft.length === 0 || cnaeDraft.length >= 2)) change({ cnae: cnaeDraft });
              }}
              onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }} />
          </label>
          <label className={labelClass}>Abertura desde
            <input type="date" className={fieldClass} value={openedAfter} onChange={e => change({ openedAfter: e.target.value })} />
          </label>
          <label className={labelClass}>Abertura até
            <input type="date" className={fieldClass} value={openedBefore} onChange={e => change({ openedBefore: e.target.value })} />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {niches.map(([value, label]) => (
            <button key={value} type="button" onClick={() => { setCnaeDraft(value); change({ cnae: value }); }}
              aria-pressed={cnae === value}
              className={`rounded-md border px-2.5 py-1.5 text-xs font-medium ${cnae === value ? "border-brand-400 bg-brand-100 text-brand-700" : "border-ink-200 text-ink-500 hover:text-ink-900"}`}>
              {label}
            </button>
          ))}
          <button type="button" className="rounded-md px-2.5 py-1.5 text-xs font-medium text-brand-700 hover:bg-brand-100"
            onClick={() => {
              const date = new Date(); date.setDate(date.getDate() - 7);
              change({ openedAfter: date.toISOString().slice(0, 10), openedBefore: "" });
            }}>Últimos 7 dias</button>
        </div>
      </details>
      {chips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-ink-100 pt-3">
          <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-ink-400">Ativos</span>
          {chips.map(chip => <button key={chip.label} type="button" onClick={chip.clear}
            className="inline-flex items-center gap-1 rounded-md border border-brand-300/60 bg-brand-100 px-2 py-1 text-xs text-brand-700"
            aria-label={`Remover filtro ${chip.label}`}>
            {chip.label} <X size={12} />
          </button>)}
          {fetching && <span role="status" className="ml-auto text-xs text-ink-400">Atualizando…</span>}
        </div>
      )}
    </section>
  );
}
