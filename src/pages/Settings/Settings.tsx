import {
  Database,
  HardDrive,
  RefreshCw,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader/PageHeader";
import { Surface } from "../../components/ui/Surface/Surface";
import { StatusBadge } from "../../components/ui/StatusBadge/StatusBadge";
import { ErrorState, LoadingState } from "../../components/ui/QueryState/QueryState";
import { useDatabaseStatus } from "../../hooks/queries/system/useDatabaseStatus";
import { formatDate, numberFormat } from "../../utils/format";

export function SettingsPage() {
  const query = useDatabaseStatus();
  return (
    <>
      <PageHeader
        eyebrow="Sistema"
        title="Configurações e saúde"
        description="Confira o banco ativo, o armazenamento de backup e a última carga da Receita."
        action={
          <button
            type="button"
            onClick={() => query.refetch()}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-ink-200 bg-white px-4 text-xs font-semibold text-ink-700 shadow-sm hover:bg-ink-50"
          >
            <RefreshCw size={14} />
            Atualizar
          </button>
        }
      />
      {query.isLoading ? (
        <div className="rounded-2xl border border-ink-100 bg-white">
          <LoadingState label="Consultando o estado do sistema…" />
        </div>
      ) : query.isError || !query.data ? (
        <div className="rounded-2xl border border-ink-100 bg-white">
          <ErrorState message="Não foi possível consultar o status do backend." />
        </div>
      ) : (
        <>
          <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <StatusCard
              icon={Database}
              title="Banco de dados"
              value={query.data.driver.toUpperCase()}
              detail={query.data.targetSummary}
              healthy={query.data.healthy}
            />
            <StatusCard
              icon={HardDrive}
              title="Armazenamento de backup"
              value={query.data.backupStorageDriver.toUpperCase()}
              detail={query.data.backupTargetSummary}
              healthy
            />
          </div>
          <Surface
            title="Última ingestão"
            subtitle="Carga mais recente registrada no banco"
          >
            <div className="p-5 sm:p-6">
              {query.data.lastIngestion ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <Fact
                    label="Competência"
                    value={query.data.lastIngestion.referenceMonth}
                  />
                  <Fact label="Modo" value={query.data.lastIngestion.mode} />
                  <Fact
                    label="Estabelecimentos"
                    value={numberFormat.format(
                      query.data.lastIngestion.estabelecimentosCount,
                    )}
                  />
                  <Fact
                    label="Executada em"
                    value={formatDate(query.data.lastIngestion.createdAt)}
                  />
                </div>
              ) : (
                <div className="flex items-center gap-3 text-sm text-ink-500">
                  <ShieldCheck size={18} className="text-amber-600" />
                  Nenhuma carga registrada ainda.
                </div>
              )}
            </div>
          </Surface>
          <Surface
            title="Retenção"
            subtitle="Política de backups configurada"
            className="mt-4"
          >
            <div className="flex items-center justify-between p-5 sm:p-6">
              <div>
                <p className="text-sm font-semibold text-ink-800">
                  Backups mantidos
                </p>
                <p className="mt-1 text-xs text-ink-400">
                  Snapshots antigos são removidos após o limite configurado.
                </p>
              </div>
              <span className="rounded-xl bg-ink-50 px-4 py-2 text-sm font-semibold text-ink-700">
                {query.data.retentionCount}
              </span>
            </div>
          </Surface>
        </>
      )}
    </>
  );
}

function StatusCard({
  icon: Icon,
  title,
  value,
  detail,
  healthy,
}: {
  icon: LucideIcon;
  title: string;
  value: string;
  detail: string;
  healthy: boolean;
}) {
  return (
    <Surface>
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
            <Icon size={18} />
          </span>
          <StatusBadge
            tone={healthy ? "green" : "red"}
            label={healthy ? "Operacional" : "Atenção"}
          />
        </div>
        <p className="mt-5 text-xs text-ink-400">{title}</p>
        <p className="mt-1 text-lg font-semibold text-ink-900">{value}</p>
        <p className="mt-2 truncate text-xs text-ink-500" title={detail}>
          {detail}
        </p>
      </div>
    </Surface>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400">
        {label}
      </p>
      <p
        className="mt-2 truncate text-sm font-semibold text-ink-800"
        title={value}
      >
        {value}
      </p>
    </div>
  );
}

