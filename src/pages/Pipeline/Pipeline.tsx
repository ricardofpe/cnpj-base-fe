import { useRef } from "react";
import { Activity, ArrowUpRight, ChartNoAxesCombined, TrendingUp } from "lucide-react";
import { ErrorState, LoadingState } from "../../components/ui/QueryState/QueryState";
import { SelectControl } from "../../components/ui/SelectControl/SelectControl";
import { WorkspaceHeading } from "../../components/ui/WorkspaceHeading/WorkspaceHeading";
import { contactChannels, isAccompanied, stages } from "../../lib/prospecting";
import { CnpjDetailsDrawer } from "../../shared/Prospects/CnpjDetailsDrawer";
import { RemoveTrackingButton } from "../../shared/Prospects/RemoveTrackingButton";
import { formatCnpj } from "../../utils/format";
import { usePipelinePage, type PipelineFilter } from "./usePipelinePage";

export function PipelinePage() {
  const { tracking, selected, setSelected, filter, setFilter, entries, contacts, days, maxDay, visible, metrics } = usePipelinePage();
  const listRef = useRef<HTMLElement>(null);

  function selectMetric(value: PipelineFilter) {
    setFilter(value);
    listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <WorkspaceHeading icon={ChartNoAxesCombined} title="Visão geral do funil"
        description="Acompanhe a evolução das empresas e os contatos registrados." />
      {tracking.loading ? <LoadingState label="Carregando indicadores…" /> : tracking.error ? (
        <ErrorState message="Não foi possível carregar os indicadores." />
      ) : <>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {metrics.map(({ label, value, icon: Icon, filter: metricFilter }) => (
            <button key={label} type="button" onClick={() => selectMetric(metricFilter)} aria-pressed={filter === metricFilter}
              className={`terminal-panel p-4 text-left transition-colors hover:border-brand-400 sm:p-5 ${filter === metricFilter ? "border-brand-400" : ""}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wide text-ink-500">{label}</span>
                  <span className="mt-2 block font-mono text-3xl font-semibold text-brand-700">{value}</span>
                </div>
                <Icon size={18} className="shrink-0 text-brand-600" />
              </div>
              <span className="mt-3 block text-[11px] text-ink-500">Ver empresas <ArrowUpRight size={11} className="inline" /></span>
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-4 xl:grid-cols-2">
          <section className="terminal-panel p-5">
            <div className="mb-5 flex items-center gap-2">
              <TrendingUp size={16} className="text-brand-700" />
              <h2 className="font-mono text-sm font-semibold text-ink-950">Distribuição por etapa</h2>
            </div>
            <div className="space-y-3">
              {stages.filter(([stage]) => isAccompanied(stage)).map(([stage, label]) => {
                const count = entries.filter(([, record]) => record.stage === stage).length;
                const percent = entries.length ? Math.round(count / entries.length * 100) : 0;
                return (
                  <button key={stage} type="button" onClick={() => selectMetric(stage)} className="block w-full rounded text-left hover:text-brand-700">
                    <span className="mb-1.5 flex justify-between gap-2 text-xs">
                      <span>{label}</span><span className="font-mono text-ink-500">{count} · {percent}%</span>
                    </span>
                    <span className="block h-2 overflow-hidden rounded-sm bg-ink-100">
                      <span className="block h-full bg-brand-600" style={{ width: `${percent}%` }} />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
          <section className="terminal-panel p-5">
            <div className="mb-5 flex items-center gap-2">
              <Activity size={16} className="text-brand-700" />
              <h2 className="font-mono text-sm font-semibold text-ink-950">Contatos nos últimos 7 dias</h2>
            </div>
            <div className="grid grid-cols-7 gap-2" role="img" aria-label={days.map(day => `${day.label}: ${day.count}`).join(", ")}>
              {days.map(day => (
                <div key={day.key} className="min-w-0 text-center font-mono text-[10px] text-ink-500">
                  <div className="flex h-32 flex-col justify-end rounded-t-sm border-b border-ink-200">
                    <span className="mb-1">{day.count}</span>
                    <span className="block rounded-t-sm bg-brand-600" style={{ height: `${day.count / maxDay * 100}px` }} />
                  </div>
                  <span className="mt-2 block">{day.label}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-ink-100 pt-3">
              {contactChannels.map(([channel, label]) => (
                <span key={channel} className="rounded-md border border-ink-200 bg-surface-2 px-2 py-1 text-xs text-ink-500">
                  <strong className="font-mono text-ink-900">{contacts.filter(c => c.channel === channel).length}</strong> {label}
                </span>
              ))}
            </div>
          </section>
        </div>

        <section ref={listRef} className="mt-4 scroll-mt-4 rounded-xl border border-ink-200 bg-surface-1">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 px-4 py-4 sm:px-5">
            <div>
              <h2 className="font-mono text-sm font-semibold text-ink-950">Empresas acompanhadas</h2>
              <p className="mt-1 text-xs text-ink-500">{visible.length} exibidas</p>
            </div>
            <div className="w-full sm:w-52">
              <SelectControl aria-label="Filtrar acompanhamentos" value={filter} onChange={e => setFilter(e.target.value as PipelineFilter)}>
                <option value="ALL">Todas as etapas</option>
                <option value="CONTACTED_ANY">Com contato registrado</option>
                {stages.filter(([value]) => isAccompanied(value)).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </SelectControl>
            </div>
          </div>
          <div className="divide-y divide-ink-100 px-4 sm:px-5">
            {visible.map(([cnpj, entry]) => (
              <div key={cnpj} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <button type="button" onClick={() => setSelected(cnpj)} className="min-w-0 flex-1 text-left">
                  <span className="block text-sm font-semibold text-ink-950 hover:text-brand-700">{entry.companyName || formatCnpj(cnpj)}</span>
                  <span className="mt-1 block font-mono text-xs text-ink-500">{formatCnpj(cnpj)}</span>
                  <span className="mt-1 block truncate text-xs text-ink-500">{entry.notes || "Sem notas registradas"}</span>
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-brand-300/60 bg-brand-100 px-2 py-1 font-mono text-xs text-brand-700">
                    {stages.find(([stage]) => stage === entry.stage)?.[1]}
                  </span>
                  <button type="button" onClick={() => setSelected(cnpj)}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-100">
                    Abrir ficha <ArrowUpRight size={14} />
                  </button>
                  <RemoveTrackingButton cnpj={cnpj} tracking={tracking} />
                </div>
              </div>
            ))}
            {!visible.length && <p className="py-8 text-center text-sm text-ink-500">Nenhuma empresa neste filtro.</p>}
          </div>
        </section>
      </>}
      <CnpjDetailsDrawer cnpj={selected} onClose={() => setSelected(undefined)} tracking={tracking} />
    </>
  );
}
