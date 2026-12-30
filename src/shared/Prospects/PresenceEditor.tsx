import { useEffect, useRef, useState } from "react";
import { channelLabels, savePresenceChannels, type Presence, type PresenceChannel, type PresenceChannels } from "../../services/digitalPresence.service";

export function PresenceEditor({ cnpj, presence, onClose, onSaved }: {
  cnpj: string; presence?: Presence; onClose: () => void; onSaved: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [channels, setChannels] = useState<PresenceChannels>(() => {
    if (presence?.channels && Object.keys(presence.channels).length) return { ...presence.channels };
    if (!presence?.url) return {};
    const key = presence.status === "SITE" ? "SITE" : presence.status === "MAPS" ? "MAPS" : "SOCIAL";
    return { [key]: presence.url };
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} onCancel={onClose} className="m-auto max-h-[90vh] w-[min(92vw,440px)] overflow-y-auto rounded-2xl border border-ink-200 bg-ink-50 p-5 text-ink-900 backdrop:bg-black/60">
    <form onSubmit={async event => {
      event.preventDefault(); setBusy(true); setError("");
      try { await savePresenceChannels(cnpj, channels); onSaved(); onClose(); }
      catch { setError("Não foi possível salvar. Confira as URLs e tente novamente."); }
      finally { setBusy(false); }
    }}>
      <h2 className="text-lg font-semibold">Editar presença digital</h2>
      <p className="mt-1 text-xs text-ink-500">CNPJ {cnpj} · Links por canal</p>
      {(Object.entries(channelLabels) as Array<[PresenceChannel, string]>).map(([key, label]) => <label key={key} className="mt-3 block text-sm">{label}
        <input type="url" value={channels[key] || ""} onChange={e => setChannels(previous => ({ ...previous, [key]: e.target.value }))}
          placeholder="https://..." maxLength={2048} className="mt-1 block w-full rounded-lg border border-ink-300 bg-ink-100 p-2" />
      </label>)}
      {error && <p role="alert" className="mt-3 text-xs text-rose-400">{error}</p>}
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" disabled={busy} onClick={onClose} className="rounded-lg border border-ink-300 px-3 py-2 text-sm">Cancelar</button>
        <button disabled={busy} className="rounded-lg bg-brand-700 px-3 py-2 text-sm text-white">{busy ? "Salvando..." : "Salvar"}</button>
      </div>
    </form>
  </dialog>;
}
