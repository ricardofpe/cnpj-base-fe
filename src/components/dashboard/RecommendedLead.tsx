import { ArrowRight, Sparkles } from "lucide-react";
import type { CnpjListItem } from "../../types/api";
import { currencyFormat, formatCnpj } from "../../utils/format";

export function RecommendedLead({
  lead,
  onSelect,
}: {
  lead?: CnpjListItem | null;
  onSelect: (cnpj: string) => void;
}) {
  if (!lead)
    return (
      <div className="flex min-h-52 flex-col justify-between overflow-hidden rounded-2xl bg-[#162b22] p-6 text-white">
        <div className="flex items-center gap-2 text-xs font-medium text-emerald-200">
          <Sparkles size={15} />
          Próxima oportunidade
        </div>
        <div>
          <p className="text-lg font-semibold">
            Sua próxima ligação começa aqui.
          </p>
          <p className="mt-2 max-w-xs text-xs leading-5 text-emerald-100/60">
            Carregue a base completa para receber uma recomendação baseada em
            prioridade e dados de contato.
          </p>
        </div>
      </div>
    );
  return (
    <section className="relative overflow-hidden rounded-2xl bg-[#162b22] p-5 text-white sm:p-6">
      <div className="pointer-events-none absolute -right-8 -top-10 size-44 rounded-full border border-emerald-100/10" />
      <div className="pointer-events-none absolute -right-1 -top-3 size-32 rounded-full border border-emerald-100/[0.07]" />
      <div className="relative flex items-center gap-2 text-xs font-medium text-emerald-200">
        <Sparkles size={15} />
        Próxima oportunidade
        <span className="ml-auto rounded-full border border-emerald-100/15 bg-white/[0.06] px-2.5 py-1 text-[10px] text-emerald-100/75">
          Prioridade {lead.callPriorityScore}/100
        </span>
      </div>
      <div className="relative mt-6">
        <p className="text-lg font-semibold tracking-[-0.025em]">
          {lead.nomeFantasia || lead.razaoSocial}
        </p>
        <p className="mt-1 text-xs text-emerald-100/55">
          {formatCnpj(lead.cnpj)} ·{" "}
          {lead.municipio ? `${lead.municipio}, ` : ""}
          {lead.uf}
        </p>
      </div>
      <div className="relative mt-5 flex flex-wrap items-center gap-2.5">
        <span className="rounded-lg bg-white/[0.08] px-3 py-2 text-xs text-emerald-50">
          {currencyFormat.format(lead.capitalSocial || 0)}
        </span>
        <span className="rounded-lg bg-white/[0.08] px-3 py-2 text-xs text-emerald-50">
          {lead.telefonePrincipal || "Sem telefone"}
        </span>
      </div>
      <button
        type="button"
        onClick={() => onSelect(lead.cnpj)}
        className="relative mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-[#a6dbad] px-4 text-xs font-semibold text-[#183324] transition hover:bg-[#c6eccb]"
      >
        Ver oportunidade <ArrowRight size={15} />
      </button>
    </section>
  );
}
