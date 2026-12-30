import { useState } from "react";
import { Trash2 } from "lucide-react";
import type { useTracking } from "../../hooks/queries/developerWorkspace/useDeveloperWorkspace";

export function RemoveTrackingButton({ cnpj, tracking, onRemoved }: {
  cnpj: string; tracking: ReturnType<typeof useTracking>; onRemoved?: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function remove() {
    if (!window.confirm("Remover esta empresa do acompanhamento? As notas e os contatos registrados serão apagados. O cadastro da empresa será mantido.")) return;
    setBusy(true); setError("");
    try { await tracking.remove(cnpj); onRemoved?.(); }
    catch { setError("Não foi possível remover o acompanhamento."); }
    finally { setBusy(false); }
  }
  return <div>
    <button type="button" disabled={busy} onClick={() => void remove()} aria-label="Remover acompanhamento" title="Remover acompanhamento" className="grid size-8 place-items-center rounded-lg text-ink-500 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-rose-600 disabled:opacity-50">
      <Trash2 size={16} aria-hidden="true" />
    </button>
    {error && <p role="alert" className="mt-1 text-xs text-rose-700">{error}</p>}
  </div>;
}
