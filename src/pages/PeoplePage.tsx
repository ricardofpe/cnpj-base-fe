import { useState } from "react";
import {
  ArrowUpRight,
  Building2,
  Fingerprint,
  MapPin,
  UsersRound,
} from "lucide-react";
import { PageHeader } from "../components/ui/PageHeader";
import { SearchInput } from "../components/ui/SearchInput";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../components/ui/QueryState";
import { usePeople } from "../hooks/usePeople";
import { formatCnpj, numberFormat } from "../utils/format";

export function PeoplePage() {
  const [search, setSearch] = useState("");
  const query = usePeople(search);
  return (
    <>
      <PageHeader
        eyebrow="Quadro societário"
        title="Pessoas e conexões"
        description="Explore sócios, empresas relacionadas e a presença de cada perfil na base nacional."
      />
      <div className="mb-5 max-w-xl">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Buscar nome ou CPF/CNPJ do sócio"
        />
      </div>
      {query.isLoading ? (
        <div className="rounded-2xl border border-ink-100 bg-white">
          <LoadingState label="Buscando pessoas…" />
        </div>
      ) : query.isError ? (
        <div className="rounded-2xl border border-ink-100 bg-white">
          <ErrorState />
        </div>
      ) : !query.data?.items.length ? (
        <div className="rounded-2xl border border-ink-100 bg-white">
          <EmptyState title="Nenhuma pessoa encontrada" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          {query.data.items.map((person) => (
            <article
              key={`${person.nomeSocio}-${person.cnpjCpfSocio}`}
              className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card sm:p-6"
            >
              <div className="flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-violet-50 text-violet-700">
                  <Fingerprint size={22} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink-900">
                    {person.nomeSocio}
                  </span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink-400">
                    <span>{person.identificadorLabel || "Sócio"}</span>
                    {person.faixaEtariaLabel && (
                      <>
                        <span className="size-1 rounded-full bg-ink-300" />
                        {person.faixaEtariaLabel}
                      </>
                    )}
                  </span>
                </span>
                <span className="flex items-center gap-1.5 rounded-lg bg-ink-50 px-2.5 py-1.5 text-[11px] font-semibold text-ink-600">
                  <UsersRound size={13} />
                  {person.companyCount}
                </span>
              </div>
              <div className="mt-5 flex flex-col gap-3 rounded-xl border border-ink-100 bg-ink-50/65 p-3.5 sm:flex-row sm:items-center">
                <Building2
                  size={15}
                  className="hidden shrink-0 text-brand-700 sm:block"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-ink-700">
                    {person.sampleCompanyName || "Empresa vinculada"}
                  </span>
                  <span className="mt-1 flex items-center gap-1 text-[11px] text-ink-400">
                    <MapPin size={12} />
                    {person.sampleUf || "Brasil"} ·{" "}
                    {formatCnpj(person.sampleCnpj || "")}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700">
                  Ver vínculos <ArrowUpRight size={13} />
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-3 text-[11px] text-ink-400">
                <span>Qualificações</span>
                <span className="max-w-[65%] truncate text-right font-medium text-ink-600">
                  {person.qualificacoes?.join(", ") || "Sócio"}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
      {query.data && (
        <p className="mt-5 text-xs text-ink-400">
          {numberFormat.format(query.data.total)} perfis correspondentes
        </p>
      )}
    </>
  );
}
