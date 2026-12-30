import { Database, HardDrive, RefreshCw, Settings, Upload } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { RfbUpdateStatus } from "../../components/layout/RfbUpdateStatus/RfbUpdateStatus";
import { WorkspaceHeading } from "../../components/ui/WorkspaceHeading/WorkspaceHeading";
import { ErrorState, LoadingState } from "../../components/ui/QueryState/QueryState";
import { useDatabaseStatus } from "../../hooks/queries/system/useDatabaseStatus";
import { formatDate, numberFormat } from "../../utils/format";

export function SettingsPage() {
  const query = useDatabaseStatus();
  const data = query.data;

  return (
    <>
      <WorkspaceHeading icon={Settings} title="Configurações"
        description="Consulte a configuração atual da base e o estado das cargas." />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-mono text-base font-semibold text-ink-950">
          <span className="mr-2 text-brand-700" aria-hidden="true">›</span>Estado da base
        </h2>
        <button type="button" onClick={() => void query.refetch()} disabled={query.isFetching}
          className="inline-flex min-h-9 items-center gap-2 rounded-md border border-ink-200 bg-surface-1 px-3 font-mono text-xs font-semibold text-brand-700 hover:border-brand-400 disabled:opacity-50">
          <RefreshCw size={14} className={query.isFetching ? "animate-spin" : ""} />
          Atualizar
        </button>
      </div>

      {query.isLoading ? (
        <div className="terminal-panel p-5"><LoadingState label="Consultando a base…" /></div>
      ) : query.isError || !data ? (
        <div className="terminal-panel p-5"><ErrorState message="Não foi possível consultar o estado da base." /></div>
      ) : (
        <div className="space-y-4">
          <RfbUpdateStatus showIdle />
          <div className="grid gap-4 md:grid-cols-2">
            <ConfigCard icon={Database} title="Banco de dados" value={data.driver.toUpperCase()}
              detail={data.targetSummary} healthy={data.healthy} />
            <ConfigCard icon={HardDrive} title="Armazenamento de backup"
              value={data.backupStorageDriver.toUpperCase()} detail={data.backupTargetSummary} />
          </div>

          <section className="terminal-panel p-5">
            <div className="mb-4 flex items-center gap-2 border-b border-ink-100 pb-3">
              <HardDrive size={16} className="text-brand-700" />
              <h2 className="font-mono text-sm font-semibold text-ink-950">Retenção de backups</h2>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-ink-500">Quantidade de snapshots mantidos</p>
              <span className="rounded-md border border-brand-300/60 bg-brand-100 px-3 py-1 font-mono text-sm text-brand-700">
                {numberFormat.format(data.retentionCount)}
              </span>
            </div>
          </section>

          <section className="terminal-panel p-5">
            <div className="mb-4 flex items-center gap-2 border-b border-ink-100 pb-3">
              <Upload size={16} className="text-brand-700" />
              <h2 className="font-mono text-sm font-semibold text-ink-950">Última ingestão</h2>
            </div>
            {data.lastIngestion ? (
              <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Fact label="Competência" value={data.lastIngestion.referenceMonth} />
                <Fact label="Modo" value={data.lastIngestion.mode} />
                <Fact label="Estabelecimentos" value={numberFormat.format(data.lastIngestion.estabelecimentosCount)} />
                <Fact label="Empresas" value={numberFormat.format(data.lastIngestion.empresasCount)} />
                <Fact label="Executada em" value={formatDate(data.lastIngestion.createdAt)} />
              </dl>
            ) : <p className="text-sm text-ink-500">Nenhuma carga registrada ainda.</p>}
          </section>
        </div>
      )}
    </>
  );
}

function ConfigCard({ icon: Icon, title, value, detail, healthy }: {
  icon: LucideIcon; title: string; value: string; detail: string; healthy?: boolean;
}) {
  return (
    <section className="terminal-panel p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="grid size-9 place-items-center rounded-md border border-brand-300 bg-brand-100 text-brand-700">
          <Icon size={17} />
        </span>
        {healthy !== undefined && (
          <span className={`rounded-md border px-2 py-1 font-mono text-[10px] ${healthy
            ? "border-brand-300 bg-brand-100 text-brand-700"
            : "border-danger-500/30 bg-danger-500/10 text-danger-500"}`}>
            {healthy ? "Operacional" : "Atenção"}
          </span>
        )}
      </div>
      <p className="font-mono text-[11px] uppercase tracking-wider text-ink-500">{title}</p>
      <p className="mt-1 text-xl font-semibold text-ink-950">{value}</p>
      <p className="mt-3 break-all rounded-md border border-ink-100 bg-paper px-3 py-2 font-mono text-xs text-ink-500">
        {detail}
      </p>
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-mono text-[10px] uppercase tracking-wider text-ink-400">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-ink-900">{value}</dd>
    </div>
  );
}
