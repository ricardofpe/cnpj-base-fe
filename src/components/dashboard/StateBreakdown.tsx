import { Map } from "lucide-react";
import type { ProspectStats } from "../../types/api";
import { numberFormat } from "../../utils/format";
import { EmptyState } from "../ui/QueryState";
import { Surface } from "../ui/Surface";

export function StateBreakdown({
  states,
}: {
  states?: ProspectStats["topStates"];
}) {
  const max = Math.max(...(states || []).map((state) => state.count), 1);
  return (
    <Surface
      title="Oportunidades por estado"
      subtitle="Empresas ativas com maior concentração"
      action={
        <span className="grid size-8 place-items-center rounded-lg bg-ink-50 text-ink-400">
          <Map size={15} />
        </span>
      }
    >
      {!states?.length ? (
        <EmptyState
          title="Sem distribuição disponível"
          message="A distribuição aparece depois que a base for carregada."
        />
      ) : (
        <div className="space-y-4 px-5 py-5 sm:px-6">
          {states.slice(0, 6).map((state, index) => (
            <div key={state.uf}>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink-700">
                  {state.uf}
                  <span className="ml-2 font-normal text-ink-400">
                    {index < 3 ? "Destaque" : "Ativo"}
                  </span>
                </span>
                <span className="font-medium tabular-nums text-ink-600">
                  {numberFormat.format(state.count)}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-ink-100">
                <div
                  className="h-full rounded-full bg-brand-500"
                  style={{
                    width: `${Math.max(6, (state.count / max) * 100)}%`,
                    opacity: 1 - index * 0.08,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </Surface>
  );
}
