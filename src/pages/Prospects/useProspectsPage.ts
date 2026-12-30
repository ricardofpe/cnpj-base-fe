import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { useTracking } from "../../hooks/queries/developerWorkspace/useDeveloperWorkspace";
import type { CnpjListItem, PaginatedResult } from "../../types/api";
import { isAccompanied } from "../../lib/prospecting";
import { getProspects } from "../../services/cnpjs.service";
import {
  getPresence,
  getPresenceJob,
  presenceJobAction,
  presenceLabels,
  verifyPresence,
  verifyPresenceDirect,
  type PresenceJob,
  type PresenceStatus,
} from "../../services/digitalPresence.service";

export function useProspectsPage() {
  const [params, setParams] = useSearchParams();
  const search = params.get("search") || "";
  const uf = params.get("uf") || "";
  const cnae = params.get("cnae") || "";
  const meiParam = params.get("mei");
  const mei: "S" | "N" | undefined = meiParam === null || meiParam === "N" ? "N" : meiParam === "S" ? "S" : undefined;
  const rawPresence = params.get("presence") || "";
  const presenceFilter = Object.prototype.hasOwnProperty.call(presenceLabels, rawPresence) ? rawPresence as PresenceStatus : undefined;
  const openedAfter = params.get("openedAfter") || "";
  const openedBefore = params.get("openedBefore") || "";
  const page = Math.max(1, Math.floor(Number(params.get("page")) || 1));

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

  const queryPrefix = ["developer-prospects", search, uf, cnae, mei, presenceFilter, openedAfter, openedBefore];
  const query = useQuery<PaginatedResult<CnpjListItem>>({
    queryKey: [...queryPrefix, page],
    retry: false,
    enabled: boardScope === "results",
    staleTime: 120_000,
    placeholderData: (previous, previousQuery) => previousQuery &&
      queryPrefix.every((part, index) => Object.is(part, previousQuery.queryKey[index])) ? previous : undefined,
    queryFn: ({ signal }) => getProspects({
      search, uf, cnae, mei, presence: presenceFilter, openedAfter, openedBefore,
      page, pageSize: 10, sortBy: search ? "priority" : "opened", quickBrowse: true, situacao: "02",
    }, signal),
  });

   
  useEffect(() => {
    if (boardScope !== "results" || query.isPlaceholderData || !query.data?.totalPages || page >= query.data.totalPages) return;
    void client.prefetchQuery({
      queryKey: ["developer-prospects", search, uf, cnae, mei, presenceFilter, openedAfter, openedBefore, page + 1],
      staleTime: 120_000,
      queryFn: () => getProspects({
        search, uf, cnae, mei, presence: presenceFilter, openedAfter, openedBefore,
        page: page + 1, pageSize: 10, sortBy: search ? "priority" : "opened", quickBrowse: true, situacao: "02",
      }),
    });
  }, [boardScope, query.data, query.isPlaceholderData, page, search, uf, cnae, mei, presenceFilter, openedAfter, openedBefore, client]);

  const cachedPages = client.getQueriesData<PaginatedResult<CnpjListItem>>({ queryKey: queryPrefix })
    .flatMap(([, data]) => data && (data.items.length || data.page === 1) ? [data] : []);
  const knownPages = Math.max(1, ...cachedPages.map(data => data.totalPages));
  const exactPages = cachedPages.find(data => data.totalExact !== false)?.totalPages;

  useEffect(() => {
    if (boardScope !== "results" || query.isPlaceholderData || !query.data || page <= 1 || query.data.items.length) return;
    const previous = Math.max(1, ...client.getQueriesData<PaginatedResult<CnpjListItem>>({ queryKey: queryPrefix })
      .flatMap(([, data]) => data?.items.length && data.page < page ? [data.page] : []));
    setParams(prev => { const next = new URLSearchParams(prev); next.set("page", String(previous)); return next; }, { replace: true });
    // The prefix consists of the filter values listed below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardScope, query.isPlaceholderData, query.data, page, client, setParams, search, uf, cnae, mei, presenceFilter, openedAfter, openedBefore]);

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

  const showTracked = boardScope === "tracked";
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

  return {
    setParams, search, uf, cnae, mei, presenceFilter, openedAfter, openedBefore, page,
    draft, setDraft, cnaeDraft, setCnaeDraft, selected, setSelected, stage, setStage,
    view, setView, boardScope, setBoardScope, verifying, verifyProgress, job, setJob,
    presenceMessage, editingPresence, setEditingPresence, tracking, change, goToPage,
    query, knownPages, exactPages, submit, items, trackedItems, showTracked, presenceQuery, presence,
    presenceLoadingIds, verify, jobActive, controlJob, boardProps, refreshPresence,
  };
}
