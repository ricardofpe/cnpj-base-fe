import { useState } from "react";
import { BriefcaseBusiness, MapPin, Phone, UserRound } from "lucide-react";
import { PageHeader } from "../components/ui/PageHeader";
import { SearchInput } from "../components/ui/SearchInput";
import { StatusBadge } from "../components/ui/StatusBadge";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../components/ui/QueryState";
import { useAccountants } from "../hooks/useAccountants";
import { numberFormat } from "../utils/format";

export function AccountantsPage() {
  const [search, setSearch] = useState("");
  const query = useAccountants(search);
  return (
    <>
      <PageHeader
        eyebrow="Rede profissional"
        title="Contadores"
        description="Profissionais e escritórios conectados às empresas da sua base."
      />
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Buscar por nome, escritório ou UF"
        />
        <span className="text-xs text-ink-400 sm:text-right">
          {query.data ? numberFormat.format(query.data.total) : "—"}{" "}
          profissionais
        </span>
      </div>
      {query.isLoading ? (
        <div className="rounded-2xl border border-ink-100 bg-white">
          <LoadingState label="Carregando contadores…" />
        </div>
      ) : query.isError ? (
        <div className="rounded-2xl border border-ink-100 bg-white">
          <ErrorState />
        </div>
      ) : !query.data?.items.length ? (
        <div className="rounded-2xl border border-ink-100 bg-white">
          <EmptyState title="Nenhum contador encontrado" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {query.data.items.map((accountant) => (
            <article
              key={accountant.id}
              className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <div className="flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                  <UserRound size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink-900">
                    {accountant.nome}
                  </span>
                  <span className="mt-1 block truncate text-xs text-ink-400">
                    {accountant.escritorio || "Profissional independente"}
                  </span>
                </span>
                <StatusBadge
                  tone={accountant.origem === "manual" ? "blue" : "green"}
                  label={
                    accountant.origem === "manual" ? "Manual" : "Detectado"
                  }
                />
              </div>
              <div className="mt-5 space-y-3 border-t border-ink-100 pt-4 text-xs text-ink-500">
                <p className="flex items-center gap-2">
                  <BriefcaseBusiness size={14} className="text-ink-400" />
                  {numberFormat.format(accountant.linkedCnpjCount || 0)} CNPJs
                  na carteira
                </p>
                <p className="flex items-center gap-2">
                  <MapPin size={14} className="text-ink-400" />
                  {[accountant.municipio, accountant.uf]
                    .filter(Boolean)
                    .join(" · ") || "Localização não informada"}
                </p>
                <p className="flex items-center gap-2">
                  <Phone size={14} className="text-ink-400" />
                  {accountant.telefone || "Contato não informado"}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-[11px] text-ink-400">
                  Confiança do vínculo
                </span>
                <span className="flex items-center gap-2 text-xs font-semibold text-ink-700">
                  <span className="h-1.5 w-16 overflow-hidden rounded-full bg-ink-100">
                    <span
                      className="block h-full rounded-full bg-brand-500"
                      style={{
                        width: `${Math.min(accountant.confianca || 0, 100)}%`,
                      }}
                    />
                  </span>
                  {accountant.confianca || 0}%
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
