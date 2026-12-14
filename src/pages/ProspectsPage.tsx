import { useState, type FormEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  SlidersHorizontal,
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { PageHeader } from "../components/ui/PageHeader";
import { SearchInput } from "../components/ui/SearchInput";
import { Surface } from "../components/ui/Surface";
import { ProspectTable } from "../components/prospects/ProspectTable";
import { CnpjDetailsDrawer } from "../components/prospects/CnpjDetailsDrawer";
import { useProspects } from "../hooks/useProspects";
import { numberFormat } from "../utils/format";

export function ProspectsPage() {
  const [params, setParams] = useSearchParams();
  const search = params.get("search") || "";
  const page = Math.max(1, Number(params.get("page") || 1));
  const [draft, setDraft] = useState(search);
  const [selectedCnpj, setSelectedCnpj] = useState<string>();
  const query = useProspects(search, page);

  function submit(event: FormEvent) {
    event.preventDefault();
    setParams(draft.trim() ? { search: draft.trim() } : {});
  }

  function exportCsv() {
    const items = query.data?.items;
    if (!items?.length) return;
    const rows = [
      [
        "CNPJ",
        "Razão social",
        "Nome fantasia",
        "Município",
        "UF",
        "Telefone",
        "E-mail",
        "Capital social",
        "Prioridade",
      ],
      ...items.map((item) => [
        item.cnpj,
        item.razaoSocial,
        item.nomeFantasia,
        item.municipio,
        item.uf,
        item.telefonePrincipal,
        item.email,
        String(item.capitalSocial || 0),
        String(item.callPriorityScore),
      ]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value || "").replace(/"/g, '""')}"`)
          .join(";"),
      )
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `base-cnpj-prospeccao-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <PageHeader
        eyebrow="Prospecção"
        title="Empresas para conhecer"
        description="Encontre empresas por nome ou CNPJ e priorize sua abordagem."
        action={
          <button
            type="button"
            onClick={exportCsv}
            disabled={!query.data?.items.length}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-ink-200 bg-white px-3.5 text-xs font-semibold text-ink-700 shadow-sm transition hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download size={15} />
            Exportar página
          </button>
        }
      />
      <form onSubmit={submit} className="mb-5 flex flex-col gap-3 sm:flex-row">
        <SearchInput
          value={draft}
          onChange={setDraft}
          onClear={() => {
            setDraft("");
            setParams({});
          }}
          placeholder="Razão social, nome fantasia ou CNPJ"
        />
        <button
          type="submit"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 text-sm font-semibold text-white transition hover:bg-brand-800"
        >
          <SlidersHorizontal size={16} />
          Buscar empresas
        </button>
      </form>
      <Surface
        title="Resultados"
        subtitle={
          query.data
            ? `${numberFormat.format(query.data.total)} empresas encontradas`
            : "Empresas ordenadas por prioridade comercial"
        }
      >
        <ProspectTable
          items={query.data?.items}
          isLoading={query.isLoading}
          isError={query.isError}
          onSelect={setSelectedCnpj}
        />
        {query.data && query.data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-ink-100 px-4 py-3.5 sm:px-6">
            <p className="text-xs text-ink-400">
              Página{" "}
              <span className="font-semibold text-ink-700">
                {query.data.page}
              </span>{" "}
              de {query.data.totalPages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() =>
                  setParams({
                    ...(search ? { search } : {}),
                    page: String(page - 1),
                  })
                }
                className="grid size-9 place-items-center rounded-lg border border-ink-200 bg-white text-ink-600 disabled:opacity-40"
                aria-label="Página anterior"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                disabled={page >= query.data.totalPages}
                onClick={() =>
                  setParams({
                    ...(search ? { search } : {}),
                    page: String(page + 1),
                  })
                }
                className="grid size-9 place-items-center rounded-lg border border-ink-200 bg-white text-ink-600 disabled:opacity-40"
                aria-label="Próxima página"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </Surface>
      <CnpjDetailsDrawer
        cnpj={selectedCnpj}
        onClose={() => setSelectedCnpj(undefined)}
      />
    </>
  );
}
