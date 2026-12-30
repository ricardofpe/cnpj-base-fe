import { useState } from "react";
import { CnpjDetailsDrawer } from "../components/prospects/CnpjDetailsDrawer";
import { useTracking } from "../components/prospects/DeveloperWorkspace";
import { RemoveTrackingButton } from "../components/prospects/RemoveTrackingButton";
import { contactChannels, isAccompanied, stages, type Stage } from "../lib/prospecting";
import { formatCnpj } from "../utils/format";
import { Activity, ChartNoAxesCombined, CheckCircle2, FileText, ContactRound, UsersRound, TrendingUp } from "lucide-react";
import { WorkspaceHeading } from "../components/ui/WorkspaceHeading";
import { SelectControl } from "../components/ui/SelectControl";
import { ErrorState } from "../components/ui/QueryState";

function dayKey(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

function PipelineSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className="rounded-xl border border-ink-100 bg-surface-1 p-5 space-y-3">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <div className="skeleton h-3 w-28" />
                <div className="skeleton h-8 w-16" />
              </div>
              <div className="skeleton size-10 rounded-lg" />
            </div>
            <div className="skeleton h-3 w-36" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function PipelinePage() {
  const tracking = useTracking();
  const [selected, setSelected] = useState<string>();
  const [filter, setFilter] = useState<Stage | "ALL">("ALL");

  const entries = Object.entries(tracking.records).filter(([, record]) => isAccompanied(record.stage));
  const trackedCnpjs = new Set(entries.map(([cnpj]) => cnpj));
  const contacts = tracking.contacts.filter(contact => trackedCnpjs.has(contact.cnpj));
  const contacted = new Set(contacts.map(contact => contact.cnpj));
  const won = entries.filter(([, record]) => record.stage === "WON").length;
  const proposals = entries.filter(([, record]) => record.stage === "PROPOSAL").length;

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return {
      key: dayKey(date),
      label: date.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""),
      count: contacts.filter(contact => dayKey(new Date(contact.createdAt)) === dayKey(date)).length,
    };
  });
  const maxDay = Math.max(1, ...days.map(day => day.count));

  const visible = entries
    .filter(([, record]) => filter === "ALL" || record.stage === filter)
    .sort((a, b) => b[1].updatedAt.localeCompare(a[1].updatedAt));

  const metrics = [
    { label: "Acompanhadas", value: entries.length, icon: UsersRound, tone: "green" as const },
    { label: "Em proposta", value: proposals, icon: FileText, tone: "blue" as const },
    { label: "Com contato", value: contacted.size, icon: ContactRound, tone: "violet" as const },
    { label: "Fechadas", value: won, icon: CheckCircle2, tone: "amber" as const },
  ];

  return (
    <>
      <WorkspaceHeading
        icon={ChartNoAxesCombined}
        section="Funil"
        title="Visão geral do funil"
        description="Acompanhe os registros e a atividade comercial da sua prospecção."
      />

      {tracking.loading ? <PipelineSkeleton /> : tracking.error ? (
        <ErrorState message="Não foi possível carregar os indicadores." />
      ) : (
        <>
          
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(({ label, value, icon: Icon, tone }) => (
              <section key={label} className="rounded-xl border border-ink-100 bg-surface-1 p-5 shadow-card transition-all hover:border-ink-200 hover:shadow-card-hover">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-ink-400">{label}</p>
                    <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-ink-950">{value}</p>
                  </div>
                  <span className={`grid size-9 shrink-0 place-items-center rounded-lg border ${
                    tone === "green" ? "border-brand-300/40 bg-brand-100 text-brand-700" :
                    tone === "blue" ? "border-sky-500/30 bg-sky-500/10 text-sky-400" :
                    tone === "violet" ? "border-violet-500/30 bg-violet-500/10 text-violet-400" :
                    "border-warn-500/30 bg-warn-500/10 text-warn-500"
                  }`}>
                    <Icon size={16} strokeWidth={1.8} />
                  </span>
                </div>
              </section>
            ))}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            
            <section className="rounded-xl border border-ink-100 bg-surface-1 p-5 shadow-card">
              <div className="flex items-center gap-2 mb-5">
                <TrendingUp size={15} className="text-brand-700" />
                <h2 className="text-sm font-semibold text-ink-900">Distribuição por etapa</h2>
              </div>
              <div className="space-y-3">
                {stages.filter(([stage]) => isAccompanied(stage)).map(([stage, label]) => {
                  const count = entries.filter(([, record]) => record.stage === stage).length;
                  const pct = entries.length ? Math.round(count / entries.length * 100) : 0;
                  return (
                    <div key={stage}>
                      <div className="mb-1.5 flex justify-between text-xs">
                        <span className="text-ink-500">{label}</span>
                        <span className="font-mono font-semibold text-ink-700">{count}</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-ink-100">
                        <div
                          className="h-full rounded-full bg-brand-600 transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            
            <section className="rounded-xl border border-ink-100 bg-surface-1 p-5 shadow-card">
              <div className="flex items-center gap-2 mb-5">
                <Activity size={15} className="text-accent-500" />
                <h2 className="text-sm font-semibold text-ink-900">Contatos — últimos 7 dias</h2>
              </div>
              <div
                className="flex h-36 items-end gap-1.5"
                role="img"
                aria-label={days.map(day => `${day.label}: ${day.count}`).join(", ")}
              >
                {days.map(day => (
                  <div key={day.key} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
                    <span className="font-mono text-[10px] text-ink-500">{day.count || ""}</span>
                    <div
                      className="w-full max-w-9 rounded-t-sm transition-all duration-500"
                      style={{
                        height: `${(day.count / maxDay) * 100}%`,
                        minHeight: day.count ? 4 : 0,
                        background: day.count
                          ? "linear-gradient(to top, #266640, #4ade80)"
                          : "#1a1d24",
                      }}
                    />
                    <span className="font-mono text-[10px] text-ink-400">{day.label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-3 border-t border-ink-100 pt-3">
                {contactChannels.map(([channel, label]) => (
                  <span key={channel} className="text-xs text-ink-500">
                    <span className="font-medium text-ink-700">{contacts.filter(c => c.channel === channel).length}</span>
                    {" "}{label}
                  </span>
                ))}
              </div>
            </section>
          </div>

          
          <section className="mt-4 rounded-xl border border-ink-100 bg-surface-1 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-ink-900">Empresas acompanhadas</h2>
              <div className="w-44">
                <SelectControl
                  aria-label="Filtrar etapa"
                  value={filter}
                  onChange={e => setFilter(e.target.value as Stage | "ALL")}
                >
                  <option value="ALL">Todas as etapas</option>
                  {stages.filter(([value]) => isAccompanied(value)).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </SelectControl>
              </div>
            </div>

            <div className="divide-y divide-ink-100 px-5">
              {visible.map(([cnpj, entry]) => (
                <div key={cnpj} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <button
                    onClick={() => setSelected(cnpj)}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-ink-200 bg-surface-2 font-mono text-[10px] font-semibold text-ink-500">
                      {entry.stage.slice(0, 2)}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-ink-900 hover:text-brand-700 transition-colors">
                        {entry.companyName || formatCnpj(cnpj)}
                      </span>
                      <span className="font-mono text-[10px] text-ink-400">
                        {formatCnpj(cnpj)} · {entry.notes || "Sem notas"}
                      </span>
                    </span>
                  </button>
                  <div className="flex items-center gap-3">
                    <span className="rounded-md border border-brand-300/40 bg-brand-100 px-2 py-0.5 text-[11px] font-medium text-brand-700">
                      {stages.find(([stage]) => stage === entry.stage)?.[1]}
                    </span>
                    <RemoveTrackingButton cnpj={cnpj} tracking={tracking} />
                  </div>
                </div>
              ))}
              {!visible.length && (
                <p className="py-8 text-center text-sm text-ink-400">
                  Nenhuma empresa nesta etapa.
                </p>
              )}
            </div>
          </section>
        </>
      )}
      <CnpjDetailsDrawer cnpj={selected} onClose={() => setSelected(undefined)} tracking={tracking} />
    </>
  );
}
