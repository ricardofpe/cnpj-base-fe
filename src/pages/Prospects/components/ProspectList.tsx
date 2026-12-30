import { useState } from "react";
import {
  ArrowUpRight, Building2, CalendarDays, Globe, MapPin, Pencil, Sparkles,
} from "lucide-react";
import type { useTracking } from "../../../hooks/queries/developerWorkspace/useDeveloperWorkspace";
import { priority, serviceIdea, stages, type Stage } from "../../../lib/prospecting";
import type { Presence } from "../../../services/digitalPresence.service";
import type { CnpjListItem } from "../../../types/api";
import { ContactRecorder } from "../../../shared/Prospects/ContactRecorder";
import { PresenceBadge } from "../../../shared/Prospects/PresenceBadge";
import { formatCnpj, formatDate } from "../../../utils/format";
import { MeiBadge } from "./ProspectBoard";

type Tracking = ReturnType<typeof useTracking>;
type ListItem = Pick<CnpjListItem, "cnpj" | "nomeFantasia" | "razaoSocial" | "uf" | "cnaePrincipal" | "dataInicioAtividade"> &
  Partial<CnpjListItem>;

type ProspectListProps = {
  items: ListItem[];
  trackedOnly?: boolean;
  tracking: Tracking;
  presence: Record<string, Presence>;
  presenceLoadingIds: Set<string>;
  canVerify: boolean;
  verifying: boolean;
  onSelect: (cnpj: string) => void;
  onVerify: (cnpj: string) => void;
  onEditPresence: (cnpj: string) => void;
};

function ProspectListCard({
  item, tracking, presence, loading, canVerify, verifying, onSelect, onVerify, onEditPresence, trackedOnly,
}: Omit<ProspectListProps, "items" | "presence" | "presenceLoadingIds"> & {
  item: ListItem;
  presence?: Presence;
  loading: boolean;
}) {
  const [moving, setMoving] = useState(false);
  const [error, setError] = useState("");
  const stage = tracking.records[item.cnpj]?.stage || "NEW";
  const score = priority(item).score;

  async function move(next: Stage) {
    setMoving(true);
    setError("");
    try {
      await tracking.save(item.cnpj, {
        stage: next,
        notes: tracking.records[item.cnpj]?.notes || "",
        updatedAt: new Date().toISOString(),
      });
    } catch {
      setError("Não foi possível mudar a etapa.");
    } finally {
      setMoving(false);
    }
  }

  const actionClass = "inline-flex min-h-8 items-center justify-center gap-1.5 rounded-md border border-ink-200 bg-surface-1 px-2.5 text-xs font-medium text-ink-600 transition-colors hover:border-brand-400 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <article className="rounded-lg border border-ink-200 bg-surface-2 shadow-card transition-colors hover:border-brand-400">
      <div className="grid gap-3 p-3 sm:p-4 xl:grid-cols-[minmax(220px,1.2fr)_minmax(200px,1fr)_auto] xl:items-center">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-md border border-brand-300/60 bg-brand-100 text-brand-700">
            <Building2 size={17} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3>
              <button type="button" onClick={() => onSelect(item.cnpj)}
                className="block max-w-full truncate text-left text-sm font-semibold text-ink-950 transition-colors hover:text-brand-700">
                {item.nomeFantasia || item.razaoSocial}
              </button>
            </h3>
            <p className="mt-0.5 font-mono text-[11px] text-ink-500">{formatCnpj(item.cnpj)}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-ink-500">
              <span className="inline-flex items-center gap-1">
                <MapPin size={12} className="text-ink-400" />
                {[item.municipio, item.uf].filter(Boolean).join(", ") || "—"}
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays size={12} className="text-ink-400" />
                {formatDate(item.dataInicioAtividade)}
              </span>
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <MeiBadge value={item.opcaoMei} />
            <PresenceBadge presence={presence} loading={loading} />
          </div>
          <p className="mt-1.5 flex items-start gap-1.5 text-xs text-ink-500" title={serviceIdea(item.cnaePrincipal)}>
            <Sparkles size={13} className="mt-0.5 shrink-0 text-brand-600" />
            <span>{serviceIdea(item.cnaePrincipal)}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 xl:justify-end">
          {!trackedOnly && <span className="rounded-md border border-ink-200 bg-surface-1 px-2 py-1 font-mono text-[11px] text-brand-700"
            title="Prioridade da oportunidade">{score}/100</span>}
          <label className="sr-only" htmlFor={`stage-${item.cnpj}`}>Etapa de {item.nomeFantasia || item.razaoSocial}</label>
          <select id={`stage-${item.cnpj}`} value={stage} disabled={moving || tracking.loading || tracking.error}
            onChange={event => void move(event.target.value as Stage)}
            className="min-h-8 rounded-md border border-brand-300/60 bg-brand-100 px-2 font-mono text-xs font-medium text-brand-700">
            {stages.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-200/70 bg-surface-1/60 px-3 py-2 sm:px-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <ContactRecorder cnpj={item.cnpj} contacts={tracking.contacts} onLog={tracking.logContact} compact showLabel />
          <button type="button" className={actionClass} disabled={!canVerify || verifying}
            onClick={() => onVerify(item.cnpj)}>
            <Globe size={13} /> Verificar
          </button>
          <button type="button" className={actionClass} onClick={() => onEditPresence(item.cnpj)}>
            <Pencil size={13} /> Editar presença
          </button>
        </div>
        <button type="button" onClick={() => onSelect(item.cnpj)}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 font-mono text-xs font-semibold text-brand-700 hover:bg-brand-100">
          Abrir ficha <ArrowUpRight size={14} />
        </button>
      </div>
      {error && <p role="alert" className="px-4 pb-2 text-xs text-danger-500">{error}</p>}
    </article>
  );
}

export function ProspectList({ items, presence, presenceLoadingIds, ...actions }: ProspectListProps) {
  return (
    <div className="space-y-2.5">
      {items.map(item => (
        <ProspectListCard key={item.cnpj} item={item} presence={presence[item.cnpj]}
          loading={presenceLoadingIds.has(item.cnpj)} {...actions} />
      ))}
    </div>
  );
}
