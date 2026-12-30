import { LayoutGrid, List, Radar } from "lucide-react";
import { Pagination } from "../../components/ui/Pagination/Pagination";
import { EmptyState, ErrorState, LoadingState } from "../../components/ui/QueryState/QueryState";
import { WorkspaceHeading } from "../../components/ui/WorkspaceHeading/WorkspaceHeading";
import { CnpjDetailsDrawer } from "../../shared/Prospects/CnpjDetailsDrawer";
import { PresenceEditor } from "../../shared/Prospects/PresenceEditor";
import { numberFormat } from "../../utils/format";
import { PresenceJobPanel } from "./components/PresenceJobPanel";
import { ProspectBoard } from "./components/ProspectBoard";
import { ProspectFilters } from "./components/ProspectFilters";
import { ProspectList } from "./components/ProspectList";
import { ProspectSkeleton } from "./components/ProspectSkeleton";
import { ResultsTransition } from "./components/ResultsTransition";
import { useProspectsPage } from "./useProspectsPage";

export function ProspectsPage() {
  const {
    setParams, search, uf, cnae, mei, presenceFilter, openedAfter, openedBefore, page,
    draft, setDraft, cnaeDraft, setCnaeDraft, selected, setSelected, stage, setStage,
    view, setView, boardScope, setBoardScope, verifying, verifyProgress, job, setJob,
    presenceMessage, editingPresence, setEditingPresence, tracking, change, goToPage,
    query, knownPages, exactPages, submit, items, trackedItems, showTracked, presenceQuery, presence,
    presenceLoadingIds, verify, jobActive, controlJob, boardProps, refreshPresence,
  } = useProspectsPage();

  const visibleItems = showTracked ? trackedItems : items || [];
  const countLabel = showTracked ? `${numberFormat.format(trackedItems.length)} acompanhadas`
    : query.isPlaceholderData ? `Carregando página ${page}…`
    : query.data ? query.data.totalExact === false ? "Resultados paginados" : `${numberFormat.format(query.data.total)} empresas`
    : "Empresas ativas";

  function resetFilters() {
    setDraft(""); setCnaeDraft(""); setStage(""); setBoardScope("results"); setParams({ mei: "all" });
  }

  return (
    <>
      <WorkspaceHeading icon={Radar} title="Prospecção de clientes"
        description="Encontre empresas, organize oportunidades e registre seus contatos." />
      <ProspectFilters {...{
        search, draft, setDraft, uf, mei, presenceFilter, cnae, cnaeDraft, setCnaeDraft,
        openedAfter, openedBefore, stage, setStage, change, submit,
      }} tracked={showTracked} fetching={query.isFetching} onReset={resetFilters} />

      <section aria-label="Oportunidades">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-mono text-lg font-semibold tracking-tight text-ink-950">Oportunidades</h2>
            <p className="mt-1 font-mono text-xs text-ink-500" aria-live="polite">{countLabel}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="inline-flex rounded-lg border border-ink-200 bg-surface-1 p-1" aria-label="Origem das oportunidades">
              {([["results", "Resultados"], ["tracked", "Acompanhadas"]] as const).map(([value, label]) => (
                <button key={value} type="button" aria-pressed={boardScope === value}
                  onClick={() => { setBoardScope(value); if (value === "tracked" && stage === "NEW") setStage(""); }}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold ${boardScope === value ? "bg-brand-100 text-brand-700" : "text-ink-500 hover:text-ink-900"}`}>
                  {label}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded-lg border border-ink-200 bg-surface-1 p-1" aria-label="Visualização">
              {([["board", "Kanban", LayoutGrid], ["list", "Lista", List]] as const).map(([value, label, Icon]) => (
                <button key={value} type="button" aria-pressed={view === value} onClick={() => setView(value)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${view === value ? "bg-brand-100 text-brand-700" : "text-ink-500 hover:text-ink-900"}`}>
                  <Icon size={14} />{label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {(verifying || presenceQuery.isError || presenceMessage) && (
          <div className="mb-3 rounded-md border border-ink-200 bg-surface-1 px-3 py-2 text-xs text-ink-600" role="status">
            {verifying ? `Verificando ${verifyProgress.done}/${verifyProgress.total}…` :
              presenceQuery.isError ? "Não foi possível carregar a presença digital." : presenceMessage}
          </div>
        )}
        {job && <PresenceJobPanel job={job} active={jobActive} onControl={action => void controlJob(action)}
          onClose={() => { localStorage.removeItem("presence-batch-job"); setJob(undefined); }} />}

        <ResultsTransition page={showTracked ? undefined : query.data?.page}
          pending={!showTracked && query.isFetching && Boolean(query.data)}>
        {showTracked && tracking.loading ? <LoadingState label="Carregando acompanhadas…" /> :
          showTracked && tracking.error ? <ErrorState message="Não foi possível carregar os acompanhamentos." /> :
          !showTracked && query.isLoading ? <ProspectSkeleton view={view} /> :
          !showTracked && query.isError && !query.data ? (
            <div className="space-y-3">
              <ErrorState message="Não foi possível consultar as empresas." />
              <button type="button" onClick={() => void query.refetch()} className="rounded-md border border-ink-200 px-4 py-2 text-sm text-brand-700">Tentar novamente</button>
            </div>
          ) : !visibleItems.length ? (
            <EmptyState title={showTracked ? "Nenhuma empresa acompanhada nesta etapa" : "Nenhuma oportunidade nesta página"}
              message={showTracked ? "Mova uma empresa para uma etapa de acompanhamento nos resultados." : "Ajuste os filtros ou tente outra busca."} />
          ) : view === "board" ? (
            <ProspectBoard items={visibleItems} tracking={tracking} onSelect={setSelected} trackedOnly={showTracked} {...boardProps} />
          ) : (
            <ProspectList items={visibleItems} tracking={tracking} presence={presence}
              presenceLoadingIds={presenceLoadingIds} canVerify={Boolean(presenceQuery.data?.configured)}
              verifying={verifying || jobActive} onSelect={setSelected}
              onVerify={cnpj => void verify([cnpj])} onEditPresence={setEditingPresence} trackedOnly={showTracked} />
          )}
        </ResultsTransition>
        {!showTracked && query.isError && query.data && <div role="alert" className="mt-3 flex items-center gap-3 text-xs text-rose-400">
          Não foi possível atualizar os resultados. <button type="button" onClick={() => void query.refetch()} className="underline">Tentar novamente</button>
        </div>}
        {!showTracked && query.data && (
          <Pagination page={page} totalPages={exactPages ?? knownPages} exact={exactPages !== undefined}
            pending={query.isPlaceholderData} onChange={goToPage} />
        )}
      </section>
      <CnpjDetailsDrawer cnpj={selected} onClose={() => setSelected(undefined)} tracking={tracking} />
      {editingPresence && <PresenceEditor key={editingPresence} cnpj={editingPresence}
        presence={presence[editingPresence]} onClose={() => setEditingPresence(undefined)} onSaved={refreshPresence} />}
    </>
  );
}
