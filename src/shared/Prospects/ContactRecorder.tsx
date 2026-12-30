import { useEffect, useRef, useState } from "react";
import { MessageSquarePlus, X } from "lucide-react";
import { contactChannels, type Contact, type ContactChannel } from "../../lib/prospecting";

export function ContactRecorder({ cnpj, contacts, onLog, compact = false, showLabel = false }: {
  cnpj: string; contacts: Contact[]; onLog: (cnpj: string, channel: ContactChannel, note: string) => Promise<void>;
  compact?: boolean;
  showLabel?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [channel, setChannel] = useState<ContactChannel>("PHONE");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const history = contacts.filter(contact => contact.cnpj === cnpj);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (compact && open) dialog.current?.showModal(); }, [compact, open]);
  const content = <>
    {open && <form className="space-y-2 rounded-xl border border-ink-200 bg-ink-50 p-3" onSubmit={async e => {
      e.preventDefault(); setBusy(true); setMessage("");
      try { await onLog(cnpj, channel, note); setNote(""); setOpen(false); setMessage("Contato registrado."); }
      catch { setMessage("Não foi possível registrar o contato."); } finally { setBusy(false); }
    }}>
      <label className="block text-xs font-medium">Canal
        <select value={channel} onChange={e => setChannel(e.target.value as ContactChannel)} className="mt-1 block w-full rounded-lg border border-ink-200 bg-white p-2">
          {contactChannels.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label className="block text-xs font-medium">Resultado ou observação
        <textarea value={note} maxLength={2000} onChange={e => setNote(e.target.value)} className="mt-1 block w-full rounded-lg border border-ink-200 bg-white p-2" rows={2} placeholder="Ex. Enviei apresentação, retornar sexta" />
      </label>
      <button disabled={busy} className="rounded-lg bg-brand-700 px-3 py-2 text-xs font-semibold text-white">{busy ? "Salvando..." : "Confirmar contato realizado"}</button>
    </form>}
    {message && <p role="status" className="text-xs text-ink-500">{message}</p>}
    {history.length > 0 && <details><summary className="cursor-pointer text-xs font-semibold text-ink-500">Histórico de contatos ({history.length})</summary>
      <ul className="mt-2 space-y-2">{history.map(contact => <li key={contact.id} className="rounded-lg bg-ink-50 p-2 text-xs">
        <strong>{contactChannels.find(([value]) => value === contact.channel)?.[1]}</strong> · {new Date(contact.createdAt).toLocaleString("pt-BR")}
        {contact.note && <p className="mt-1 text-ink-500">{contact.note}</p>}
      </li>)}</ul>
    </details>}
  </>;
  if (compact) return <div>
    <button type="button" onClick={() => setOpen(true)} title="Registrar contato" aria-label="Registrar contato"
      className={showLabel
        ? "inline-flex min-h-8 items-center gap-1.5 rounded-md border border-ink-200 bg-surface-1 px-2.5 text-xs font-medium text-ink-600 hover:border-brand-400 hover:text-brand-700"
        : "grid size-8 place-items-center rounded-lg text-ink-500 hover:bg-brand-50 hover:text-brand-800"}>
      <MessageSquarePlus size={16} />{showLabel && "Registrar contato"}
    </button>
    {open && <dialog ref={dialog} onCancel={() => setOpen(false)} onDragStart={event => event.stopPropagation()} className="m-auto w-[min(92vw,420px)] rounded-2xl border border-ink-200 bg-ink-50 p-5 text-ink-900 backdrop:bg-black/60">
      <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Registrar contato</h2>
        <button type="button" onClick={() => setOpen(false)} aria-label="Fechar" className="grid size-8 place-items-center rounded-lg hover:bg-ink-100"><X size={16} /></button></div>
      <p className="mb-3 font-mono text-xs text-ink-500">{cnpj}</p>
      <div className="space-y-3">{content}</div>
    </dialog>}
    {!open && message && <span role="status" className="block text-[10px] text-ink-500">{message}</span>}
  </div>;
  return <div className="space-y-3">
    <button type="button" onClick={() => setOpen(!open)} className="rounded-lg bg-brand-700 px-3 py-2 text-xs font-semibold text-white">{open ? "Fechar registro" : "Registrar contato"}</button>
    {content}
  </div>;
}

