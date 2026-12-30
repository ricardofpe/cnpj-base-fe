import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Globe, GripVertical, Pencil, Workflow } from "lucide-react";
import { isAccompanied, stages, type Stage, type Tracking } from "../../../lib/prospecting";
import { formatCnpj, formatDate } from "../../../utils/format";
import { ContactRecorder } from "../../../shared/Prospects/ContactRecorder";
import { useBoardAutoScroll } from "./useBoardAutoScroll";
import type { useTracking } from "../../../hooks/queries/developerWorkspace/useDeveloperWorkspace";
import { PresenceBadge } from "../../../shared/Prospects/PresenceBadge";
import { verifyPresenceDirect, type Presence } from "../../../services/digitalPresence.service";

export function MeiBadge({ value }: { value?: string }) {
  if (value !== "S") return null;  
  return (
    <span className="inline-flex rounded border border-brand-300/50 bg-brand-100 px-1 py-px text-[9px] font-semibold text-brand-700">
      MEI
    </span>
  );
}

const stageColors = [
  "bg-ink-400", "bg-ink-500", "bg-brand-500", "bg-brand-700",
  "bg-warn-500", "bg-brand-800", "bg-danger-500",
];
const actionClass =
  "grid size-8 place-items-center rounded-md text-ink-500 transition hover:bg-brand-100 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-30";

export function ProspectBoard({
  items, tracking, onSelect, presence, presenceLoadingIds,
  onEditPresence, canVerify, verifying, trackedOnly = false,
}: {
  items: { cnpj: string; nomeFantasia: string; razaoSocial: string; uf: string; cnaePrincipal: string; opcaoMei?: string; dataInicioAtividade?: string | null }[];
  tracking: ReturnType<typeof useTracking>;
  onSelect: (cnpj: string) => void;
  presence: Record<string, Presence>;
  presenceLoadingIds?: Set<string>;
  onVerify: (cnpjs: string[]) => void;
  canVerify: boolean;
  verifying: boolean;
  onEditPresence: (cnpj: string) => void;
  trackedOnly?: boolean;
}) {
  const [error, setError] = useState("");
  const [moving, setMoving] = useState(false);
  const [overStage, setOverStage] = useState<Stage | null>(null);
  const [manualVerifying, setManualVerifying] = useState<Set<string>>(new Set());
  const [scrollEdges, setScrollEdges] = useState({ left: false, right: false });
  const scroll = useBoardAutoScroll();
  const client = useQueryClient();

  const updateScrollEdges = useCallback(() => {
    const board = scroll.boardRef.current;
    if (!board) return;
    const left = board.scrollLeft > 1;
    const right = board.scrollLeft + board.clientWidth < board.scrollWidth - 1;
    setScrollEdges(previous => previous.left === left && previous.right === right ? previous : { left, right });
  }, [scroll.boardRef]);

  useEffect(() => {
    const board = scroll.boardRef.current;
    if (!board) return;
    const observer = new ResizeObserver(updateScrollEdges);
    observer.observe(board);
    return () => observer.disconnect();
  }, [scroll.boardRef, trackedOnly, updateScrollEdges]);

  async function verifyOne(cnpj: string) {
    if (!canVerify || verifying || manualVerifying.has(cnpj)) return;
    setManualVerifying(prev => new Set([...prev, cnpj]));
    try {
      await verifyPresenceDirect([cnpj]);
      await client.invalidateQueries({ queryKey: ["digital-presence"] });
    } catch { setError("Não foi possível verificar a presença digital."); }
    finally {
      setManualVerifying(prev => { const next = new Set(prev); next.delete(cnpj); return next; });
    }
  }

  function finishDrag() { scroll.stop(); setOverStage(null); }

  async function move(cnpj: string, stage: Stage) {
    if (!items.some(item => item.cnpj === cnpj)) return;
    setMoving(true); setError("");
    const entry: Tracking = { stage, notes: tracking.records[cnpj]?.notes || "", updatedAt: new Date().toISOString() };
    try { await tracking.save(cnpj, entry); } catch { setError("Não foi possível mudar a etapa."); }
    finally { setMoving(false); }
  }

  function scrollBoard(dir: number) {
    scroll.boardRef.current?.scrollBy({ left: dir * 500, behavior: "smooth" });
  }

  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-xs text-ink-500">Arraste os cartões ou use Mover para alterar a etapa.</p>
        <div className="flex gap-1">
          <button type="button" disabled={!scrollEdges.left} onClick={() => scrollBoard(-1)} aria-label="Rolar esquerda" className={actionClass}><ArrowLeft size={15} /></button>
          <button type="button" disabled={!scrollEdges.right} onClick={() => scrollBoard(1)} aria-label="Rolar direita" className={actionClass}><ArrowRight size={15} /></button>
        </div>
      </div>
      {error && <p role="alert" className="mb-2 text-xs text-rose-400">{error}</p>}
      <div ref={scroll.boardRef} onScroll={updateScrollEdges} className="overflow-x-auto pb-3">
        <div className="flex w-full min-w-max items-start gap-2">
          {stages.map(([stage, label], index) => {
            if (trackedOnly && !isAccompanied(stage)) return null;
            const cards = items.filter(item => (tracking.records[item.cnpj]?.stage || "NEW") === stage);
            return (
              <section
                key={stage}
                onDragOver={e => { e.preventDefault(); setOverStage(stage); }}
                onDrop={e => { e.preventDefault(); finishDrag(); if (!moving) void move(e.dataTransfer.getData("text/plain"), stage); }}
                className={`flex min-h-36 max-h-[min(68vh,760px)] min-w-[240px] flex-1 flex-col rounded-lg border p-2.5 transition-all duration-150 ${overStage === stage ? "border-brand-600/50 bg-brand-100/40" : "border-ink-200 bg-surface-1/80"}`}
              >
                
                <h3 className="mb-2 flex items-center gap-2 border-b border-ink-100 px-1 pb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-500">
                  <span className={`size-2 rounded-sm ${stageColors[index]}`} />
                  {label}
                  <span className="ml-auto rounded bg-ink-100 px-1.5 py-px text-[10px] font-medium text-ink-500">{cards.length}</span>
                </h3>

                
                <div className="min-h-0 space-y-2 overflow-y-auto">
                  {cards.map(item => (
                    <article
                      key={item.cnpj}
                      className="rounded-md border border-ink-200 bg-surface-2 shadow-card transition-all duration-150 hover:border-brand-400"
                    >
                      
                      <div className="flex items-start gap-2 px-3 pt-3 pb-2">
                        <button
                          type="button"
                          onClick={() => onSelect(item.cnpj)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <span className="flex items-start gap-1 text-sm font-semibold leading-snug text-ink-950 hover:text-brand-700 transition-colors">
                            <span className="min-w-0 break-words">{item.nomeFantasia || item.razaoSocial}</span>
                            <ArrowUpRight size={13} className="mt-0.5 shrink-0 text-ink-400" />
                          </span>
                          <span className="mt-1 block font-mono text-[11px] text-ink-500">
                            {formatCnpj(item.cnpj)}
                          </span>
                          <span className="mt-1 block font-mono text-[11px] text-ink-400">
                            {item.uf || "—"} · <CalendarDays size={11} className="inline -mt-px" /> {formatDate(item.dataInicioAtividade)}
                          </span>
                        </button>
                        <span
                          draggable={!moving && !tracking.loading && !tracking.error}
                          onDragStart={e => { e.dataTransfer.setData("text/plain", item.cnpj); e.dataTransfer.effectAllowed = "move"; scroll.start(e.clientX, e.clientY); }}
                          onDragEnd={finishDrag}
                          className="mt-0.5 cursor-grab text-ink-300 hover:text-ink-500"
                          title="Arrastar"
                        >
                          <GripVertical size={16} aria-hidden="true" />
                        </span>
                      </div>

                      
                      <div className="flex flex-wrap items-center gap-1 px-3 pb-2">
                        <MeiBadge value={item.opcaoMei} />
                        <PresenceBadge
                          presence={presence[item.cnpj]}
                          loading={presenceLoadingIds?.has(item.cnpj) || manualVerifying.has(item.cnpj)}
                        />
                      </div>

                      
                      <div className="flex items-center justify-between border-t border-ink-100/60 px-2 py-1">
                        <div className="flex items-center gap-0">
                          <ContactRecorder cnpj={item.cnpj} contacts={tracking.contacts} onLog={tracking.logContact} compact />
                          <button
                            type="button"
                    disabled={!canVerify || verifying || manualVerifying.has(item.cnpj)}
                            onClick={() => void verifyOne(item.cnpj)}
                            title="Reverificar presença digital"
                            aria-label="Reverificar presença digital"
                            className={actionClass}
                          >
                            <Globe size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditPresence(item.cnpj)}
                            title="Editar presença digital"
                            aria-label="Editar presença digital"
                            className={actionClass}
                          >
                            <Pencil size={15} />
                          </button>
                        </div>
                        <label
                          className="relative inline-flex min-h-8 items-center gap-1 rounded-md px-1.5 text-xs text-ink-500 hover:bg-brand-100 hover:text-brand-700 focus-within:ring-1 focus-within:ring-brand-500"
                          title="Mover para etapa"
                        >
                          <Workflow size={14} /> Mover
                          <select
                            aria-label="Mover para etapa"
                            disabled={moving || tracking.loading || tracking.error}
                            value={stage}
                            onChange={e => void move(item.cnpj, e.target.value as Stage)}
                            className="absolute inset-0 cursor-pointer opacity-0"
                          >
                            {stages.map(([value, title]) => <option key={value} value={value}>{title}</option>)}
                          </select>
                        </label>
                      </div>
                    </article>
                  ))}
                </div>

                {!cards.length && (
                  <p className="rounded-lg border border-dashed border-ink-200/50 py-3 text-center text-[10px] text-ink-400">
                    Sem cartões
                  </p>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
