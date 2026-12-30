import { ProspectWorkspace } from "./ProspectWorkspace";
import type { useTracking } from "../../hooks/queries/developerWorkspace/useDeveloperWorkspace";
import { RemoveTrackingButton } from "./RemoveTrackingButton";
import { useEffect } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Building2,
  CalendarDays,
  Mail,
  MapPin,
  Phone,
  X,
} from "lucide-react";
import { useCnpjDetail } from "../../hooks/queries/cnpjs/useCnpjDetail";
import { currencyFormat, formatCnpj, formatDate } from "../../utils/format";
import { StatusBadge } from "../../components/ui/StatusBadge/StatusBadge";
import { ErrorState, LoadingState } from "../../components/ui/QueryState/QueryState";

export function CnpjDetailsDrawer({
  cnpj,
  onClose,
  tracking,
}: {
  cnpj?: string;
  onClose: () => void;
  tracking?: ReturnType<typeof useTracking>;
}) {
  const query = useCnpjDetail(cnpj);
  useEffect(() => {
    if (!cnpj) return;
    const onKeyDown = (event: KeyboardEvent) =>
      event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cnpj, onClose]);

  if (!cnpj) return null;
  const detail = query.data;
  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink-950/35 backdrop-blur-[2px]"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Detalhes do CNPJ"
        className="flex h-full w-full max-w-[540px] flex-col overflow-hidden bg-surface-1 border-l border-ink-100 shadow-2xl animate-in"
      >
        <div className="flex items-center justify-between border-b border-ink-100 bg-surface-2 px-5 py-4 sm:px-7">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">
            <Building2 size={15} className="text-brand-700" />
            Ficha da empresa
          </div>
          <button
            onClick={onClose}
            className="grid size-9 place-items-center rounded-xl text-ink-400 hover:bg-ink-50 hover:text-ink-800"
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>
        {query.isLoading ? (
          <LoadingState />
        ) : query.isError || !detail ? (
          <ErrorState message="Não foi possível carregar os detalhes deste CNPJ." />
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xl font-semibold leading-7 tracking-[-0.03em] text-ink-950">
                  {detail.nomeFantasia || detail.razaoSocial}
                </p>
                <p className="mt-1.5 text-sm text-ink-500">
                  {detail.razaoSocial}
                </p>
                <p className="mt-2 font-mono text-xs text-ink-400">
                  {formatCnpj(detail.cnpj)}
                </p>
              </div>
              <StatusBadge
                tone="green"
                label={detail.situacaoLabel || "Ativa"}
              />
            </div>
            {tracking?.loading && <p role="status">Carregando acompanhamento...</p>}
            {tracking?.error && <p role="alert">Não foi possível carregar o acompanhamento.</p>}
            {tracking && !tracking.loading && !tracking.error && <ProspectWorkspace key={detail.cnpj} company={detail} record={tracking.records[detail.cnpj]} profile={tracking.profile} onSave={tracking.save} contacts={tracking.contacts} onContact={tracking.logContact} />}
            {tracking?.records[detail.cnpj] && <div className="mt-3"><RemoveTrackingButton cnpj={detail.cnpj} tracking={tracking} onRemoved={onClose} /></div>}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-ink-50 p-4">
                <p className="text-[11px] font-medium text-ink-400">
                  Capital social
                </p>
                <p className="mt-2 text-sm font-semibold text-ink-900">
                  {currencyFormat.format(detail.capitalSocial || 0)}
                </p>
              </div>
              <div className="rounded-xl bg-ink-50 p-4">
                <p className="text-[11px] font-medium text-ink-400">
                  Início de atividade
                </p>
                <p className="mt-2 text-sm font-semibold text-ink-900">
                  {formatDate(detail.dataInicioAtividade)}
                </p>
              </div>
            </div>
            <div className="mt-6 space-y-4 border-b border-ink-100 pb-6">
              <InfoLine
                icon={MapPin}
                label="Endereço"
                value={`${detail.endereco?.logradouro || ""} ${detail.endereco?.numero || ""}, ${detail.endereco?.municipio || detail.municipio || ""} - ${detail.endereco?.uf || detail.uf || ""}`}
              />
              <InfoLine
                icon={Phone}
                label="Telefone"
                value={detail.telefonePrincipal || "Não informado"}
              />
              <InfoLine
                icon={Mail}
                label="E-mail"
                value={detail.email || "Não informado"}
              />
              <InfoLine
                icon={CalendarDays}
                label="Atividade principal"
                value={`${detail.cnaePrincipal || ""} ${detail.cnaePrincipalFormatado || detail.cnaeDescricao || ""}`}
              />
            </div>

          </div>
        )}
        <div className="border-t border-ink-100 bg-surface-2 px-5 py-4 font-mono text-[10px] text-ink-400 sm:px-7">
          Dados consultados na base local e em fontes públicas.
        </div>
      </aside>

    </div>
  );
}

function InfoLine({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon size={15} className="mt-0.5 shrink-0 text-ink-400" />
      <span className="min-w-0">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400">
          {label}
        </span>
        <span className="mt-1 block break-words text-xs leading-5 text-ink-700">
          {value.trim() || "—"}
        </span>
      </span>
    </div>
  );
}
