import { useEffect } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  Mail,
  MapPin,
  Phone,
  Users,
  X,
} from "lucide-react";
import { useCnpjDetail } from "../../hooks/useCnpjDetail";
import { currencyFormat, formatCnpj, formatDate } from "../../utils/format";
import { StatusBadge } from "../ui/StatusBadge";
import { ErrorState, LoadingState } from "../ui/QueryState";

export function CnpjDetailsDrawer({
  cnpj,
  onClose,
}: {
  cnpj?: string;
  onClose: () => void;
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
        className="flex h-full w-full max-w-[540px] flex-col overflow-hidden bg-white shadow-2xl animate-in"
      >
        <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4 sm:px-7">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">
            <Building2 size={15} />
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
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-ink-800">
                  Quadro societário
                </h3>
                <span className="text-xs text-ink-400">
                  {detail.socios?.length || 0} pessoas
                </span>
              </div>
              {detail.socios?.length ? (
                <div className="divide-y divide-ink-100 rounded-xl border border-ink-100">
                  {detail.socios.map((socio) => (
                    <div
                      key={socio.id}
                      className="flex items-center gap-3 p-3.5"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-violet-50 text-violet-700">
                        <Users size={16} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-ink-800">
                          {socio.nomeSocio}
                        </span>
                        <span className="mt-1 block text-[11px] text-ink-400">
                          {socio.qualificacaoDescricao ||
                            socio.faixaEtaria ||
                            "Sócio"}
                        </span>
                      </span>
                      <ArrowUpRight size={14} className="text-ink-300" />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-ink-50 p-4 text-xs text-ink-400">
                  Sem dados societários disponíveis.
                </p>
              )}
            </div>
          </div>
        )}
        <div className="border-t border-ink-100 bg-white px-5 py-4 text-[11px] text-ink-400 sm:px-7">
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
