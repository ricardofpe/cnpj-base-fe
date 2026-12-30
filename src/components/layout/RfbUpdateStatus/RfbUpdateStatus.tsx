import { useQuery } from "@tanstack/react-query";
import { request } from "../../../services/api";
import { RefreshCw, AlertTriangle, CheckCircle2 } from "lucide-react";

type UpdateStatus = {
  enabled: boolean; phase: string; maintenance: boolean; currentMonth: string | null;
  availableMonth: string | null; checkedAt: string | null; nextCheckAt: string | null; error: string | null;
};

export function RfbUpdateStatus() {
  const { data } = useQuery({
    queryKey: ["rfb-update-status"],
    queryFn: () => request<UpdateStatus>("/rfb-update/status"),
    refetchInterval: 60_000,
    retry: false,
  });

  if (!data || !data.enabled) return null;

  const labels: Record<string, string> = {
    idle: "Base sincronizada",
    checking: "Consultando Receita Federal",
    downloading: "Baixando nova competência",
    updating: "Importando base",
    error: "Falha na atualização",
  };

  const isActive = data.phase === "checking" || data.phase === "downloading" || data.phase === "updating";
  const isError = Boolean(data.error);

  return (
    <div
      role="status"
      className={`mb-4 flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs font-medium ${
        isError
          ? "border-warn-500/30 bg-warn-500/5 text-warn-500"
          : isActive
          ? "border-accent-700/30 bg-accent-700/5 text-accent-500"
          : "border-ink-100 bg-surface-2 text-ink-500"
      }`}
    >
      {isError ? (
        <AlertTriangle size={13} className="shrink-0" />
      ) : isActive ? (
        <RefreshCw size={13} className="shrink-0 animate-spin" />
      ) : (
        <CheckCircle2 size={13} className="shrink-0 text-brand-700" />
      )}
      <span>
        {labels[data.phase] || data.phase}
        {data.currentMonth ? ` · Base ${data.currentMonth}` : ""}
        {data.maintenance && " · Consultas pausadas durante importação"}
        {!isActive && !isError && data.nextCheckAt && (
          <span className="text-ink-400">
            {" · próxima verificação "}
            {new Date(data.nextCheckAt).toLocaleString("pt-BR")}
          </span>
        )}
      </span>
      {isError && data.error && (
        <details className="ml-auto">
          <summary className="cursor-pointer">detalhes</summary>
          <p className="mt-1 break-words font-normal">{data.error}</p>
        </details>
      )}
    </div>
  );
}
