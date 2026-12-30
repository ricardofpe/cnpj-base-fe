import { ArrowUpRight, Building2, CalendarDays, MapPin } from "lucide-react";
import type { CnpjListItem } from "../../types/api";
import { currencyFormat, formatCnpj, formatDate } from "../../utils/format";
import { StatusBadge } from "../../components/ui/StatusBadge/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "../../components/ui/QueryState/QueryState";

interface ProspectTableProps {
  items?: CnpjListItem[];
  isLoading?: boolean;
  isError?: boolean;
  onSelect: (cnpj: string) => void;
  compact?: boolean;
}

function Signal({ item }: { item: CnpjListItem }) {
  const callSignals: Record<string, string> = {
    tentativa: "Tentativa de contato",
    contato_contador: "Contato realizado",
    interessado: "Demonstrou interesse",
    callback: "Retorno agendado",
    descartado: "Descartado",
    convertido: "Convertido",
  };
  const label =
    callSignals[item.callStatus] ||
    (item.hasPhone && item.hasEmail
      ? "Telefone e e-mail disponíveis"
      : item.hasPhone
        ? "Telefone disponível"
        : item.hasEmail
          ? "E-mail disponível"
          : item.situacaoLabel || "Sem contato");
  const tone =
    item.callStatus === "descartado"
      ? "slate"
      : item.callStatus === "callback"
        ? "amber"
        : ["interessado", "convertido"].includes(item.callStatus)
          ? "green"
          : item.hasPhone || item.hasEmail
            ? "blue"
            : "slate";

  return <StatusBadge tone={tone} label={label} />;
}

export function ProspectTable({
  items,
  isLoading,
  isError,
  onSelect,
  compact = false,
}: ProspectTableProps) {
  if (isLoading) return <LoadingState label="Buscando empresas…" />;
  if (isError)
    return (
      <ErrorState message="A API não respondeu. Verifique se o backend está rodando." />
    );
  if (!items?.length) return <EmptyState title="Nenhum CNPJ por aqui" />;

  return (
    <>
      <div className="divide-y divide-ink-100 md:hidden">
        {items.map((item) => (
          <button
            key={item.cnpj}
            type="button"
            onClick={() => onSelect(item.cnpj)}
            className="flex w-full flex-col gap-3 px-4 py-4 text-left transition hover:bg-ink-50/70"
          >
            <div className="flex w-full items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="line-clamp-1 text-sm font-semibold text-ink-900">
                  {item.nomeFantasia || item.razaoSocial}
                </p>
                <p className="mt-1 text-xs text-ink-400">
                  {formatCnpj(item.cnpj)}
                </p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-ink-400">
                  <CalendarDays size={12} />
                  Abertura: {formatDate(item.dataInicioAtividade)}
                </p>
              </div>
              <span className="shrink-0 rounded-lg bg-brand-50 px-2 py-1 text-xs font-semibold text-brand-800">
                {item.callPriorityScore}
                <span className="ml-1 text-[10px] font-medium">pts</span>
              </span>
            </div>
            <div className="flex w-full items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1.5 truncate text-xs text-ink-500">
                <MapPin size={13} />
                {item.municipio
                  ? `${item.municipio}, ${item.uf}`
                  : item.uf || "—"}
              </span>
              <Signal item={item} />
            </div>
          </button>
        ))}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-ink-100 bg-ink-50/60 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400">
              <th className="px-6 py-3.5">Empresa</th>
              <th className="px-4 py-3.5">Localização</th>
              <th className="px-4 py-3.5">Abertura</th>
              {!compact && <th className="px-4 py-3.5">Capital social</th>}
              <th className="px-4 py-3.5">Contato e situação</th>
              <th className="px-6 py-3.5 text-right">Prioridade</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {items.map((item) => (
              <tr
                key={item.cnpj}
                onClick={() => onSelect(item.cnpj)}
                tabIndex={0}
                onKeyDown={(event) =>
                  event.key === "Enter" && onSelect(item.cnpj)
                }
                className="cursor-pointer transition hover:bg-brand-50/35 focus:bg-brand-50/40"
              >
                <td className="px-6 py-4">
                  <div className="flex min-w-[220px] items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-ink-50 text-ink-500">
                      <Building2 size={16} strokeWidth={1.8} />
                    </span>
                    <span className="min-w-0">
                      <span className="block max-w-[260px] truncate text-sm font-semibold text-ink-800">
                        {item.nomeFantasia || item.razaoSocial}
                      </span>
                      <span className="mt-1 block text-[11px] text-ink-400">
                        {formatCnpj(item.cnpj)}
                      </span>
                    </span>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span className="flex min-w-[130px] items-center gap-1.5 text-xs text-ink-500">
                    <MapPin size={13} />
                    {item.municipio
                      ? `${item.municipio}, ${item.uf}`
                      : item.uf || "—"}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-600">
                  {formatDate(item.dataInicioAtividade)}
                </td>
                {!compact && (
                  <td className="whitespace-nowrap px-4 py-4 text-xs font-medium text-ink-600">
                    {currencyFormat.format(item.capitalSocial || 0)}
                  </td>
                )}
                <td className="px-4 py-4">
                  <Signal item={item} />
                </td>
                <td className="px-6 py-4 text-right">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink-800">
                    {item.callPriorityScore}
                    <span className="text-[10px] font-normal text-ink-400">
                      /100
                    </span>
                    <ArrowUpRight size={14} className="text-brand-600" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
