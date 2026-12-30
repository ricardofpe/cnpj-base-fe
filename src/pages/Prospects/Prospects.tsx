import {
  LayoutGrid,
  List,
  Radar,
  Search,
  SlidersHorizontal,
  SquareTerminal,
} from "lucide-react";
import { Pagination } from "../../components/ui/Pagination/Pagination";
import { EmptyState, ErrorState, LoadingState } from "../../components/ui/QueryState/QueryState";
import { SelectControl } from "../../components/ui/SelectControl/SelectControl";
import { WorkspaceHeading } from "../../components/ui/WorkspaceHeading/WorkspaceHeading";
import { isAccompanied, stages } from "../../lib/prospecting";
import { presenceLabels } from "../../services/digitalPresence.service";
import { CnpjDetailsDrawer } from "../../shared/Prospects/CnpjDetailsDrawer";
import { PresenceEditor } from "../../shared/Prospects/PresenceEditor";
import { ProspectBoard } from "./components/ProspectBoard";
import { ProspectList } from "./components/ProspectList";
import { ProspectSkeleton } from "./components/ProspectSkeleton";
import { StateFilter } from "./components/StateFilter";
import { numberFormat } from "../../utils/format";
import { useProspectsPage } from "./useProspectsPage";

const niches = [
  ["", "Todos os setores"], ["47", "Varejo"], ["56", "Alimentação"],
  ["86", "Saúde"], ["68", "Imóveis"], ["43", "Construção"], ["85", "Educação"],
] as const;
const filterClass = "h-9 rounded-lg border border-ink-200 bg-surface-2 px-3 text-sm font-medium text-ink-800";

export function ProspectsPage() {
  const {
    setParams, uf, cnae, mei, presenceFilter, openedAfter, openedBefore, page,
    draft, setDraft, cnaeDraft, setCnaeDraft, selected, setSelected, stage, setStage,
    view, setView, boardScope, setBoardScope, verifying, verifyProgress, job, setJob,
    presenceMessage, editingPresence, setEditingPresence, tracking, change, goToPage,
    query, submit, items, trackedItems, showTracked, presenceQuery, presence,
    presenceLoadingIds, verify, jobActive, controlJob, boardProps, refreshPresence,
  } = useProspectsPage();

  return (
    <>
      <WorkspaceHeading icon={Radar} section="Workspace" title="Prospecção de clientes" />

      
      <section className="terminal-panel mb-6 p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-mono text-sm font-semibold text-ink-950">
            <SquareTerminal size={16} className="text-brand-700" />
            Buscar oportunidades
          </h2>
          <button
            type="button"
            onClick={() => { setDraft(""); setCnaeDraft(""); setStage(""); setBoardScope("results"); setParams({ mei: "all" }); }}
            className="text-xs font-medium text-ink-400 hover:text-ink-700"
          >
            Limpar filtros
          </button>
        </div>

        <div className="grid gap-3 min-[1150px]:grid-cols-[minmax(220px,1fr)_auto] min-[1150px]:items-end">
          <form onSubmit={submit} className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                aria-label="Nome da empresa ou CNPJ"
                value={draft}
                onChange={e => setDraft(e.target.value)}
                placeholder="Nome da empresa ou CNPJ"
                className="h-9 w-full rounded-lg border border-ink-200 bg-surface-2 pl-9 pr-3 text-sm placeholder:text-ink-400 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600/40"
              />
            </div>
            <button type="submit" data-search-submit="true" className="rounded-md bg-brand-700 px-4 py-2 font-mono text-sm font-bold transition-colors">
              Buscar
            </button>
          </form>

          <div className="flex flex-wrap items-end gap-x-3 gap-y-2">
            <StateFilter value={uf} compact label="Estado" className="w-44" onChange={value => change({ uf: value })} />
            <label className="flex w-32 flex-col gap-1 text-xs font-semibold text-ink-500">
              Enquadramento
              <SelectControl value={mei || ""} onChange={e => change({ mei: e.target.value })}>
                <option value="">Todos</option>
                <option value="S">MEI</option>
                <option value="N">Não MEI</option>
              </SelectControl>
            </label>
            <label className="flex w-40 flex-col gap-1 text-xs font-semibold text-ink-500">
              Presença digital
              <SelectControl value={presenceFilter || ""} onChange={e => change({ presence: e.target.value })}>
                <option value="">Todas</option>
                {Object.entries(presenceLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </SelectControl>
            </label>
          </div>
        </div>

        <details className="mt-3 border-t border-ink-100 pt-3">
          <summary className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink-500">
            <SlidersHorizontal size={13} /> Filtros avançados
            {(cnae || openedAfter || openedBefore || stage) && (
              <span className="rounded-full border border-brand-300/50 bg-brand-100 px-2 py-px text-[10px] text-brand-700">Ativos</span>
            )}
          </summary>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 text-xs font-semibold text-ink-500">
              CNAE ou prefixo
              <input
                className={`${filterClass} w-32`}
                value={cnaeDraft}
                onChange={e => setCnaeDraft(e.target.value.replace(/\D/g, "").slice(0, 7))}
                onBlur={e => {
                  if (e.relatedTarget instanceof HTMLButtonElement && e.relatedTarget.dataset.searchSubmit) return;
                  if (cnaeDraft !== cnae && (cnaeDraft.length === 0 || cnaeDraft.length >= 2)) change({ cnae: cnaeDraft });
                }}
                onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }}
                placeholder="Ex. 5611"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-ink-500">
              Abertura desde
              <input type="date" className={filterClass} value={openedAfter} onChange={e => change({ openedAfter: e.target.value })} />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-ink-500">
              Até
              <input type="date" className={filterClass} value={openedBefore} onChange={e => change({ openedBefore: e.target.value })} />
            </label>
            <label className="flex w-40 flex-col gap-1 text-xs font-semibold text-ink-500">
              Etapa nesta página
              <SelectControl value={stage} onChange={e => setStage(e.target.value)}>
                <option value="">Todas</option>
                {stages.filter(([value]) => !showTracked || isAccompanied(value)).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </SelectControl>
            </label>
          </div>
          <button
            type="button"
            className="mt-3 text-xs font-semibold text-brand-700 hover:text-brand-600"
            onClick={() => { const d = new Date(); d.setDate(d.getDate() - 7); change({ openedAfter: d.toISOString().slice(0, 10), openedBefore: "" }); }}
          >
            Abertas nos últimos 7 dias
          </button>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {niches.map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => change({ cnae: value })}
                className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${cnae === value
                  ? "border-brand-600/50 bg-brand-100 text-brand-700"
                  : "border-ink-200 bg-surface-2 text-ink-500 hover:border-ink-300 hover:text-ink-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </details>
      </section>

      
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-mono text-base font-semibold tracking-tight text-ink-950">
            <span className="mr-2 text-brand-700" aria-hidden="true">›</span>Oportunidades
          </h2>
          <span className="font-mono text-[11px] text-ink-400">
            {query.isFetching && !showTracked
              ? "Atualizando..."
              : query.data
                ? (query.data.totalExact === false ? "Resultados paginados" : numberFormat.format(query.data.total) + " empresas")
                : "Empresas ativas"}
          </span>
        </div>
        <div className="flex gap-1 rounded-lg border border-ink-200 bg-surface-2 p-0.5">
          {(["board", "list"] as const).map(v => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${view === v ? "bg-brand-700 text-ink-50" : "text-ink-500 hover:text-ink-800"}`}
            >
              {v === "board" ? <LayoutGrid size={13} /> : <List size={13} />}
              {v === "board" ? "Kanban" : "Lista"}
            </button>
          ))}
        </div>
      </div>

      
      {view === "board" && (
        <div className="mb-3 flex items-center gap-1 rounded-lg border border-ink-100 bg-surface-2 p-0.5 w-fit">
          {(["results", "tracked"] as const).map(v => (
            <button
              key={v}
              type="button"
              aria-pressed={boardScope === v}
              onClick={() => { setBoardScope(v); if (v === "tracked" && stage === "NEW") setStage(""); }}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${boardScope === v ? "bg-ink-100 text-ink-950" : "text-ink-500 hover:text-ink-800"}`}
            >
              {v === "results" ? "Resultados da busca" : "Acompanhadas"}
            </button>
          ))}
        </div>
      )}

      
      {(verifying || presenceQuery.isError || presenceMessage) && (
        <div className="mb-2 flex flex-wrap items-center gap-3">
          {verifying && (
            <span role="status" className="font-mono text-xs text-ink-400">
              Verificando {verifyProgress.done}/{verifyProgress.total}...
            </span>
          )}
          {presenceQuery.isError && (
            <span role="alert" className="text-xs text-danger-500">Não foi possível carregar a presença digital.</span>
          )}
          {presenceMessage && (
            <span role="status" className="text-xs text-ink-400">{presenceMessage}</span>
          )}
        </div>
      )}

      
      {job && (
        <section className="mb-4 rounded-xl border border-ink-100 bg-surface-2 p-3 text-sm shadow-card" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-ink-900">
              Verificação em lote ·{" "}
              <span className="font-mono text-xs text-ink-500">
                {{ draft: "preparando", queued: "na fila", running: "em andamento", waiting: "aguardando", paused: "pausado", cancelled: "cancelado", completed: "concluído" }[job.status]}
              </span>
            </span>
            <div className="flex gap-2">
              {["draft", "queued", "running", "waiting"].includes(job.status) && (
                <button onClick={() => void controlJob("cancel")} className="text-xs text-ink-500 underline">Cancelar</button>
              )}
              {(["draft", "paused", "cancelled"].includes(job.status) || (job.status === "completed" && (job.partial > 0 || job.failed > 0))) && (
                <button onClick={() => void controlJob("start")} className="text-xs text-brand-700 underline">Retomar</button>
              )}
              {!jobActive && (
                <button onClick={() => { localStorage.removeItem("presence-batch-job"); setJob(undefined); }} className="text-xs text-ink-500 underline">Fechar</button>
              )}
            </div>
          </div>
          <p className="mt-1 font-mono text-xs text-ink-400">
            {job.done + job.partial + job.failed + job.skipped}/{job.total} processadas
            {job.partial > 0 && ` · ${job.partial} parciais`}
            {job.failed > 0 && ` · ${job.failed} falhas`}
          </p>
          {job.total > 0 && (
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink-100">
              <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${(job.done + job.partial + job.failed + job.skipped) / job.total * 100}%` }} />
            </div>
          )}
          {job.message && <p className="mt-1 text-xs text-ink-400">{job.message}</p>}
        </section>
      )}

      
      {showTracked ? (
        tracking.loading ? <LoadingState /> :
        tracking.error ? <ErrorState message="Não foi possível carregar os acompanhamentos." /> :
        !trackedItems.length ? <EmptyState title="Nenhuma empresa acompanhada nesta etapa" message="Mova uma empresa para Contatada ou outra etapa no resultado da busca." /> :
        <ProspectBoard items={trackedItems} tracking={tracking} onSelect={setSelected} trackedOnly {...boardProps} />
      ) : query.isFetching ? (
        <ProspectSkeleton view={view} />
      ) : query.isError ? (
        <div>
          <ErrorState message="Não foi possível consultar a API." />
          <button type="button" onClick={() => void query.refetch()} className="mt-3 rounded-lg bg-brand-700 px-4 py-2 text-sm text-ink-50">Tentar novamente</button>
        </div>
      ) : !items?.length && view === "board" ? (
        <ProspectBoard items={[]} tracking={tracking} onSelect={setSelected} {...boardProps} />
      ) : !items?.length ? (
        <EmptyState title="Nenhuma oportunidade nesta página" />
      ) : view === "board" ? (
        <ProspectBoard items={items} tracking={tracking} onSelect={setSelected} {...boardProps} />
      ) : (
         
        <ProspectList
          items={items}
          tracking={tracking}
          presence={presence}
          presenceLoadingIds={presenceLoadingIds}
          canVerify={Boolean(presenceQuery.data?.configured)}
          verifying={verifying || jobActive}
          onSelect={setSelected}
          onVerify={cnpj => void verify([cnpj])}
          onEditPresence={setEditingPresence}
        />
      )}

      
      {!showTracked && !query.isFetching && query.data && (
        <Pagination page={page} totalPages={query.data.totalPages} onChange={goToPage} />
      )}

      <CnpjDetailsDrawer cnpj={selected} onClose={() => setSelected(undefined)} tracking={tracking} />
      {editingPresence && (
        <PresenceEditor
          key={editingPresence}
          cnpj={editingPresence}
          presence={presence[editingPresence]}
          onClose={() => setEditingPresence(undefined)}
          onSaved={refreshPresence}
        />
      )}
    </>
  );
}
