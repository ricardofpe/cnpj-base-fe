import { AlertCircle, LoaderCircle, SearchX } from "lucide-react";

export function LoadingState({
  label = "Carregando dados da base…",
}: {
  label?: string;
}) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-sm text-ink-400">
      <LoaderCircle className="animate-spin text-brand-600" size={22} />
      {label}
    </div>
  );
}

export function ErrorState({
  message = "Não foi possível carregar os dados.",
}: {
  message?: string;
}) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-2 px-5 text-center text-sm text-rose-700">
      <AlertCircle size={22} />
      {message}
    </div>
  );
}

export function EmptyState({
  title = "Nenhum registro encontrado",
  message = "Tente outra busca ou ajuste os filtros.",
}: {
  title?: string;
  message?: string;
}) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center gap-2 px-5 text-center">
      <span className="mb-1 grid size-11 place-items-center rounded-2xl bg-ink-50 text-ink-400">
        <SearchX size={20} />
      </span>
      <p className="text-sm font-semibold text-ink-700">{title}</p>
      <p className="max-w-sm text-xs leading-5 text-ink-400">{message}</p>
    </div>
  );
}
