import { AlertCircle, SearchX } from "lucide-react";

export function LoadingState({ label = "Carregando dados…" }: { label?: string }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3">
      <div className="flex gap-1" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="size-2 rounded-full bg-brand-700"
            style={{
              animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </div>
      <p className="text-xs text-ink-400">{label}</p>
    </div>
  );
}

export function ErrorState({ message = "Não foi possível carregar os dados." }: { message?: string }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-xl border border-danger-500/20 bg-danger-500/5 px-5 text-center">
      <AlertCircle size={20} className="text-danger-500" />
      <p className="text-sm text-danger-500">{message}</p>
    </div>
  );
}

export function EmptyState({
  title = "Nenhum registro encontrado",
  message = "Tente outra busca ou ajuste os filtros.",
}: { title?: string; message?: string }) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center gap-2 px-5 text-center">
      <span className="mb-1 grid size-10 place-items-center rounded-xl border border-ink-200 bg-surface-2 text-ink-400">
        <SearchX size={18} />
      </span>
      <p className="text-sm font-semibold text-ink-700">{title}</p>
      <p className="max-w-sm text-xs leading-5 text-ink-400">{message}</p>
    </div>
  );
}
