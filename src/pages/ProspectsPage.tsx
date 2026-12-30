import { useEffect, useRef, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { ArrowUpRight, MapPin, Sparkles, Radar, Search, SlidersHorizontal, LayoutGrid, List } from "lucide-react";
import { getProspects } from "../services/cnpjs";
import { StateFilter } from "../components/dashboard/StateFilter";
import { SelectControl } from "../components/ui/SelectControl";
import { WorkspaceHeading } from "../components/ui/WorkspaceHeading";
import { CnpjDetailsDrawer } from "../components/prospects/CnpjDetailsDrawer";
import { useTracking } from "../components/prospects/DeveloperWorkspace";
import { MeiBadge, ProspectBoard } from "../components/prospects/ProspectBoard";
import { ProspectSkeleton } from "../components/prospects/ProspectSkeleton";
import { PresenceBadge } from "../components/prospects/PresenceBadge";
import { PresenceEditor } from "../components/prospects/PresenceEditor";
import { Pagination } from "../components/ui/Pagination";
import {
  getPresence, getPresenceJob,
  presenceJobAction, verifyPresence, verifyPresenceDirect,
  presenceLabels, type PresenceJob, type PresenceStatus,
} from "../services/digitalPresence";
import { isAccompanied, priority, serviceIdea, stages } from "../lib/prospecting";
import { formatCnpj, formatDate, numberFormat } from "../utils/format";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/QueryState";

const niches = [
  ["", "Todos os setores"], ["47", "Varejo"], ["56", "Alimentação"],
  ["86", "Saúde"], ["68", "Imóveis"], ["43", "Construção"], ["85", "Educação"],
] as const;
const filterClass = "h-9 rounded-lg border border-ink-200 bg-surface-2 px-3 text-sm font-medium text-ink-800";

export function ProspectsPage() {
  const [params, setParams] = useSearchParams();
  const search = params.get("search") || "";
  const uf = params.get("uf") || "";
  const cnae = params.get("cnae") || "";
  const meiParam = params.get("mei");
  const mei = meiParam === null || meiParam === "N" ? "N" : meiParam === "S" ? "S" : undefined;
  const rawPresence = params.get("presence") || "";
  const presenceFilter = Object.prototype.hasOwnProperty.call(presenceLabels, rawPresence) ? rawPresence as PresenceStatus : undefined;
  const openedAfter = params.get("openedAfter") || "";
  const openedBefore = params.get("openedBefore") || "";
  const page = Math.max(1, Number(params.get("page")) || 1);

  const [draft, setDraft] = useState(search);
  const [cnaeDraft, setCnaeDraft] = useState(cnae);
  useEffect(() => { setDraft(search); }, [search]);
  useEffect(() => { setCnaeDraft(cnae); }, [cnae]);

  const [selected, setSelected] = useState<string>();
  const [stage, setStage] = useState("");
  const [view, setView] = useState<"board" | "list">("board");
  const [boardScope, setBoardScope] = useState<"results" | "tracked">("results");
  const [verifying, setVerifying] = useState(false);
  const [verifyProgress, setVerifyProgress] = useState({ done: 0, total: 0 });
  const [job, setJob] = useState<PresenceJob>();
  const [presenceMessage, setPresenceMessage] = useState("");
  const [editingPresence, setEditingPresence] = useState<string>();
  const client = useQueryClient();
  const tracking = useTracking();

  function change(values: Record<string, string>) {
    setBoardScope("results");
    const next = new URLSearchParams(params);
    next.delete("page");
    Object.entries(values).forEach(([key, value]) => {
      if (key === "mei") next.set(key, value || "all");
      else if (value) next.set(key, value);
      else next.delete(key);
    });
    setParams(next);
  }

  function goToPage(p: number) {
    setParams(prev => { const next = new URLSearchParams(prev); next.set("page", String(p)); return next; });
  }

  const query = useQuery({
    queryKey: ["developer-prospects", search, uf, cnae, mei, presenceFilter, openedAfter, openedBefore, page],
    retry: false,
    staleTime: 120_000,
    queryFn: ({ signal }) => getProspects({
      search, uf, cnae, mei, presence: presenceFilter, openedAfter, openedBefore,
      page, pageSize: 10, sortBy: search ? "priority" : "opened", quickBrowse: true, situacao: "02",
    }, signal),
  });

   
  useEffect(() => {
    if (!query.data?.totalPages || page >= query.data.totalPages) return;
    void client.prefetchQuery({
      queryKey: ["developer-prospects", search, uf, cnae, mei, presenceFilter, openedAfter, openedBefore, page + 1],
      staleTime: 120_000,
      queryFn: () => getProspects({
        search, uf, cnae, mei, presence: presenceFilter, openedAfter, openedBefore,
        page: page + 1, pageSize: 10, sortBy: search ? "priority" : "opened", quickBrowse: true, situacao: "02",
      }),
    });
  }, [query.data, page, search, uf, cnae, mei, presenceFilter, openedAfter, openedBefore, client]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const nextSearch = draft.trim();
    const nextCnae = cnaeDraft.replace(/\D/g, "").slice(0, 7);
    const validCnae = nextCnae.length === 0 || nextCnae.length >= 2 ? nextCnae : cnae;
    if (nextSearch === search && validCnae === cnae && page === 1) {
      setBoardScope("results");
      void query.refetch();
      return;
    }
    change({ search: nextSearch, cnae: validCnae });
  }

  const items = query.data?.items.filter(item => !stage || (tracking.records[item.cnpj]?.stage || "NEW") === stage);
  const trackedItems = Object.entries(tracking.records)
    .filter(([, record]) => isAccompanied(record.stage) && (!stage || record.stage === stage))
    .map(([cnpj, record]) => ({
      cnpj, nomeFantasia: record.companyName || "", razaoSocial: record.companyName || cnpj,
      uf: record.uf || "", cnaePrincipal: record.cnaePrincipal || "", dataInicioAtividade: record.dataInicioAtividade || "",
    }));

  const showTracked = view === "board" && boardScope === "tracked";
  const presenceIds = (showTracked ? trackedItems : query.data?.items || []).map(item => item.cnpj);

  const presenceQuery = useQuery({
    queryKey: ["digital-presence", presenceIds.join(",")],
    queryFn: () => getPresence(presenceIds),
    enabled: presenceIds.length > 0,
    staleTime: 60_000,
    refetchInterval: query => query.state.data?.pendingCnpjs?.length ? 5000 : false,
    retry: false,
  });
  const presence = presenceQuery.data?.records || {};
  const pendingSiteIds = new Set(presenceQuery.data?.pendingCnpjs || []);

   
  const autoVerifyingRef = useRef(false);
  const autoVerifyQueueRef = useRef<string[]>([]);
  const autoAttemptedRef = useRef(new Set<string>());
  const [autoVerifyingIds, setAutoVerifyingIds] = useState<Set<string>>(new Set());

   
  const presenceLoadingIds = new Set([
    ...(presenceQuery.isFetching ? presenceIds.filter(id => !presence[id] || presence[id].status === "UNVERIFIED") : []),
    ...autoVerifyingIds,
    ...pendingSiteIds,
  ]);

  useEffect(() => {
    if (!presenceQuery.data?.configured) return;
    if (presenceQuery.isFetching) return;
    const pendingFallbacks = new Set(presenceQuery.data?.pendingCnpjs || []);
    const unverified = presenceIds.filter(id => !autoAttemptedRef.current.has(id) && !pendingFallbacks.has(id) && (!presence[id] || presence[id].status === "UNVERIFIED"));
    if (!unverified.length) return;
     
    const current = new Set([...autoVerifyQueueRef.current, ...autoVerifyingIds]);
    const toAdd = unverified.filter(id => !current.has(id));
    if (!toAdd.length) return;
    toAdd.forEach(id => autoAttemptedRef.current.add(id));
    autoVerifyQueueRef.current = [...autoVerifyQueueRef.current, ...toAdd];
    setAutoVerifyingIds(prev => new Set([...prev, ...toAdd]));
    if (autoVerifyingRef.current) return;  
    autoVerifyingRef.current = true;
    const CONCURRENCY = 3;  
    const worker = async () => {
      while (autoVerifyQueueRef.current.length > 0) {
        const [cnpj] = autoVerifyQueueRef.current.splice(0, 1);
        try {
          await verifyPresenceDirect([cnpj]);
          await client.invalidateQueries({ queryKey: ["digital-presence"] });
        } catch {   }
        setAutoVerifyingIds(prev => { const next = new Set(prev); next.delete(cnpj); return next; });
      }
    };
    void Promise.all(Array.from({ length: CONCURRENCY }, worker)).finally(() => {
      autoVerifyingRef.current = false;
    });
   
  }, [presenceQuery.data, presenceQuery.isFetching]);

  async function verify(cnpjs: string[]) {
    if (verifying || !cnpjs.length || !presenceQuery.data?.configured) return;
    const ids = [...new Set(cnpjs)].slice(0, 3);
    setVerifying(true); setPresenceMessage("");
    setVerifyProgress({ done: 0, total: ids.length });
    let verified = 0; let pending = false;
    try {
      for (let off = 0; off < ids.length; off += 3) {
        const chunk = ids.slice(off, off + 3);
        const result = await verifyPresence(chunk);
        verified += result.results.length;
        pending ||= result.errors.length > 0 || result.results.length < chunk.length;
        setVerifyProgress({ done: off + chunk.length, total: ids.length });
        await client.invalidateQueries({ queryKey: ["digital-presence"] });
        if (!result.results.length && result.errors.length) break;
      }
    } catch { pending = true; }
    finally {
      setPresenceMessage(
        pending || verified < ids.length
          ? `${verified} verificadas. As demais ficaram pendentes.`
          : `${verified} verificadas.`,
      );
      await client.invalidateQueries({ queryKey: ["developer-prospects"] });
      setVerifying(false);
    }
  }

  const jobActive = Boolean(job && ["draft", "queued", "running", "waiting"].includes(job.status));

  useEffect(() => {
    const id = localStorage.getItem("presence-batch-job");
    if (id) void getPresenceJob(id).then(next => {
      if (next.selectionOnly) setJob(next);
      else localStorage.removeItem("presence-batch-job");
    }).catch(() => localStorage.removeItem("presence-batch-job"));
  }, []);

  useEffect(() => {
    if (!job?.id || !jobActive) return;
    const timer = window.setInterval(() => {
      void getPresenceJob(job.id).then(next => {
        setJob(next);
        if (next.done !== job.done || next.status !== job.status) {
          void client.invalidateQueries({ queryKey: ["digital-presence"] });
          void client.invalidateQueries({ queryKey: ["developer-prospects"] });
        }
      }).catch(() => undefined);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [job, jobActive, client]);

  async function controlJob(action: "start" | "cancel") {
    if (!job) return;
    try { setJob(await presenceJobAction(job.id, action)); }
    catch { setPresenceMessage("Não foi possível alterar o lote."); }
  }

  const boardProps = {
    presence,
    presenceLoadingIds,
    onVerify: (ids: string[]) => void verify(ids),
    onEditPresence: setEditingPresence,
    canVerify: Boolean(presenceQuery.data?.configured),
    verifying: verifying || jobActive,
  };

  function refreshPresence() {
    void client.invalidateQueries({ queryKey: ["digital-presence"] });
    void client.invalidateQueries({ queryKey: ["developer-prospects"] });
  }

  return (
    <>
      <WorkspaceHeading icon={Radar} section="Workspace" title="Prospecção de clientes" />

      
      <section className="mb-5 rounded-xl border border-ink-100 bg-surface-1 p-4 shadow-card">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-ink-900">Buscar oportunidades</h2>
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
            <button type="submit" data-search-submit="true" className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-ink-50 hover:bg-brand-600 transition-colors">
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
          <h2 className="text-base font-semibold text-ink-900">Oportunidades</h2>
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
         
        <div className="divide-y divide-ink-100 overflow-hidden rounded-xl border border-ink-100 bg-surface-1 shadow-card">
          {items.map(item => (
            <article key={item.cnpj} className="grid gap-3 p-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] md:items-center">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-ink-900">
                  <button type="button" onClick={() => setSelected(item.cnpj)} className="text-left hover:text-brand-700 transition-colors">
                    {item.nomeFantasia || item.razaoSocial}
                  </button>
                </h3>
                <p className="font-mono text-[10px] text-ink-400">{formatCnpj(item.cnpj)}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-500">
                  <MapPin size={11} />
                  {[item.municipio, item.uf].filter(Boolean).join(", ") || "—"} · {formatDate(item.dataInicioAtividade)}
                </p>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <MeiBadge value={item.opcaoMei} />
                  <PresenceBadge presence={presence[item.cnpj]} loading={presenceLoadingIds.has(item.cnpj)} />
                  <span className="rounded border border-brand-300/40 bg-brand-100 px-1.5 py-px text-[10px] font-medium text-brand-700">
                    {stages.find(([v]) => v === (tracking.records[item.cnpj]?.stage || "NEW"))?.[1]}
                  </span>
                </div>
                <p title={serviceIdea(item.cnaePrincipal)} className="mt-1 truncate text-[11px] text-ink-400">
                  <Sparkles size={11} className="mr-1 inline" />
                  {serviceIdea(item.cnaePrincipal)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono text-ink-400">{priority(item).score}/100</span>
                <button
                  type="button"
                        disabled={!presenceQuery.data?.configured || verifying || jobActive}
                  onClick={() => void verify([item.cnpj])}
                  className="text-brand-700 hover:text-brand-600 disabled:opacity-40"
                >
                  Verificar
                </button>
                <button type="button" onClick={() => setEditingPresence(item.cnpj)} className="text-ink-500 underline hover:text-ink-800">Editar</button>
                <button type="button" onClick={() => setSelected(item.cnpj)} className="inline-flex items-center gap-1 font-semibold text-brand-700">
                  Ficha <ArrowUpRight size={13} />
                </button>
              </div>
            </article>
          ))}
        </div>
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
