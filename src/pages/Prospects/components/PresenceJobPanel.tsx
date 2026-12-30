import type { PresenceJob } from "../../../services/digitalPresence.service";

const statusLabels: Record<PresenceJob["status"], string> = {
  draft: "Preparando", queued: "Na fila", running: "Em andamento", waiting: "Aguardando",
  paused: "Pausado", cancelled: "Cancelado", completed: "Concluído",
};

export function PresenceJobPanel({ job, active, onControl, onClose }: {
  job: PresenceJob; active: boolean; onControl: (action: "start" | "cancel") => void; onClose: () => void;
}) {
  const processed = job.done + job.partial + job.failed + job.skipped;
  return (
    <section className="mb-4 rounded-lg border border-ink-200 bg-surface-1 p-4" aria-live="polite">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-ink-950">Verificação em lote</h3>
          <p className="mt-1 font-mono text-xs text-ink-500">{statusLabels[job.status]} · {processed}/{job.total} processadas</p>
        </div>
        <div className="flex gap-2">
          {["draft", "queued", "running", "waiting"].includes(job.status) && (
            <button type="button" onClick={() => onControl("cancel")} className="rounded-md border border-ink-200 px-3 py-1.5 text-xs text-ink-600 hover:text-ink-950">Cancelar</button>
          )}
          {(["draft", "paused", "cancelled"].includes(job.status) || (job.status === "completed" && (job.partial > 0 || job.failed > 0))) && (
            <button type="button" onClick={() => onControl("start")} className="rounded-md border border-brand-300 bg-brand-100 px-3 py-1.5 text-xs text-brand-700">Retomar</button>
          )}
          {!active && <button type="button" onClick={onClose} className="rounded-md px-3 py-1.5 text-xs text-ink-500 hover:bg-surface-2">Fechar</button>}
        </div>
      </div>
      {job.total > 0 && <progress aria-label="Progresso da verificação" value={processed} max={job.total} className="mt-3 h-1.5 w-full accent-brand-600" />}
      {(job.partial > 0 || job.failed > 0 || job.message) && (
        <p className="mt-2 text-xs text-ink-500">
          {job.partial > 0 && `${job.partial} parciais · `}
          {job.failed > 0 && `${job.failed} falhas · `}{job.message}
        </p>
      )}
    </section>
  );
}
