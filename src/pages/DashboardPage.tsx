import { useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Phone,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useDashboard } from "../hooks/useDashboard";
import { numberFormat } from "../utils/format";
import { PageHeader } from "../components/ui/PageHeader";
import { MetricCard } from "../components/ui/MetricCard";
import { Surface } from "../components/ui/Surface";
import { ErrorState, LoadingState } from "../components/ui/QueryState";
import { ProspectTable } from "../components/prospects/ProspectTable";
import { CnpjDetailsDrawer } from "../components/prospects/CnpjDetailsDrawer";
import { RecommendedLead } from "../components/dashboard/RecommendedLead";
import { StateBreakdown } from "../components/dashboard/StateBreakdown";

export function DashboardPage() {
  const { stats, prospects } = useDashboard();
  const [selectedCnpj, setSelectedCnpj] = useState<string>();
  const data = stats.data;

  return (
    <>
      <PageHeader
        eyebrow={new Intl.DateTimeFormat("pt-BR", {
          weekday: "long",
          day: "numeric",
          month: "long",
        }).format(new Date())}
        title="Visão geral"
        description="Sua base de empresas, organizada para transformar dados em conversas."
        action={
          <Link
            to="/prospects"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-700 px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-800"
          >
            Explorar base <ArrowRight size={15} />
          </Link>
        }
      />
      {stats.isLoading ? (
        <div className="mb-6">
          <LoadingState label="Carregando visão geral…" />
        </div>
      ) : stats.isError ? (
        <div className="mb-6 rounded-2xl border border-rose-100 bg-white">
          <ErrorState message="Não foi possível conectar à API. Inicie o backend e atualize a página." />
        </div>
      ) : (
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
          <MetricCard
            label="CNPJs ativos"
            value={numberFormat.format(data?.activeCnpjs || 0)}
            detail={`${numberFormat.format(data?.totalCnpjs || 0)} registros na base nacional`}
            icon={Building2}
            tone="green"
          />
          <MetricCard
            label="Prontos para contato"
            value={numberFormat.format(data?.readyToCall || 0)}
            detail="Com sinais para uma conversa comercial"
            icon={Phone}
            tone="blue"
          />
          <MetricCard
            label="Com contador vinculado"
            value={numberFormat.format(data?.withAccountant || 0)}
            detail={`${numberFormat.format(data?.totalAccountants || 0)} profissionais na carteira`}
            icon={UsersRound}
            tone="violet"
          />
          <MetricCard
            label="Retornos pendentes"
            value={numberFormat.format(data?.callbacksPending || 0)}
            detail={`${numberFormat.format(data?.interestedCount || 0)} empresas demonstraram interesse`}
            icon={BadgeCheck}
            tone="amber"
          />
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 xl:grid-cols-[1.15fr_.85fr]">
        <RecommendedLead
          lead={data?.nextRecommended}
          onSelect={setSelectedCnpj}
        />
        <StateBreakdown states={data?.topStates} />
      </div>

      <Surface
        title="Empresas em destaque"
        subtitle="Prioridade calculada por potencial e disponibilidade de contato"
        action={
          <Link
            to="/prospects"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-900"
          >
            Ver todas <ArrowRight size={14} />
          </Link>
        }
      >
        <ProspectTable
          items={prospects.data?.items}
          isLoading={prospects.isLoading}
          isError={prospects.isError}
          onSelect={setSelectedCnpj}
          compact
        />
      </Surface>
      <div className="mt-5 flex items-center gap-2 text-[11px] text-ink-400">
        <span className="size-1.5 rounded-full bg-brand-500" />
        Visão atualizada com os dados disponíveis na API.
      </div>
      <CnpjDetailsDrawer
        cnpj={selectedCnpj}
        onClose={() => setSelectedCnpj(undefined)}
      />
    </>
  );
}
