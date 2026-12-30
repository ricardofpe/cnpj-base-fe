import { useState } from "react";
import { Check, Copy, Mail, Phone, Sparkles } from "lucide-react";
import { introduction, priority, serviceIdea, stages, type Contact, type ContactChannel, type DeveloperProfile, type Stage, type Tracking } from "../../lib/prospecting";
import type { CnpjListItem } from "../../types/api";
import { ContactRecorder } from "./ContactRecorder";

const fieldClass = "mt-1.5 block w-full rounded-md border border-ink-200 bg-surface-2 p-3 text-sm text-ink-900";
const actionClass = "inline-flex min-h-9 items-center gap-1.5 rounded-md border border-ink-200 bg-surface-2 px-3 text-xs font-semibold text-ink-700 hover:border-brand-400 hover:text-brand-700";

export function ProspectWorkspace({ company, record, profile, onSave, contacts, onContact }: {
  company: CnpjListItem; record?: Tracking; profile: DeveloperProfile;
  onSave: (cnpj: string, entry: Tracking) => Promise<void>;
  contacts: Contact[]; onContact: (cnpj: string, channel: ContactChannel, note: string) => Promise<void>;
}) {
  const [stage, setStage] = useState<Stage>(record?.stage || "NEW");
  const [notes, setNotes] = useState(record?.notes || "");
  const [saved, setSaved] = useState({ stage: record?.stage || "NEW", notes: record?.notes || "" });
  const [draft, setDraft] = useState(() => introduction(company, profile));
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const rank = priority(company);
  const dirty = stage !== saved.stage || notes !== saved.notes;

  async function copy() {
    try { await navigator.clipboard.writeText(draft); setMessage("Mensagem copiada."); }
    catch { setMessage("Selecione e copie a mensagem."); }
  }

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-brand-300/60 bg-brand-100/40 p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="inline-flex items-center gap-2 font-mono text-sm font-semibold text-brand-700"><Sparkles size={15} /> Oportunidade</h3>
          <span className="font-mono text-sm font-semibold text-brand-700">{rank.score}/100</span>
        </div>
        <p className="mt-2 text-xs text-ink-500">{rank.reasons.join(" · ") || "Poucos dados disponíveis"}</p>
        <p className="mt-3 border-t border-brand-300/40 pt-3 text-sm font-medium text-ink-900">{serviceIdea(company.cnaePrincipal)}</p>
        <p className="mt-1 text-xs text-ink-500">Sugestão baseada na atividade econômica.</p>
      </section>

      <section className="space-y-3">
        <h3 className="font-mono text-sm font-semibold text-ink-950">Mensagem de apresentação</h3>
        <label className="sr-only" htmlFor="approach-draft">Mensagem de apresentação</label>
        <textarea id="approach-draft" className={fieldClass} rows={6} value={draft} onChange={e => setDraft(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={actionClass} onClick={() => void copy()}><Copy size={14} /> Copiar</button>
          {company.email && <a className={actionClass} href={`mailto:${encodeURIComponent(company.email)}?body=${encodeURIComponent(draft)}`}><Mail size={14} /> E-mail</a>}
          {company.telefonePrincipal && <a className={actionClass} href={`tel:${company.telefonePrincipal.replace(/[^+\d]/g, "")}`}><Phone size={14} /> Ligar</a>}
        </div>
      </section>

      <section className="border-t border-ink-100 pt-4">
        <h3 className="mb-3 font-mono text-sm font-semibold text-ink-950">Contatos realizados</h3>
        <ContactRecorder cnpj={company.cnpj} contacts={contacts} onLog={async (cnpj, channel, note) => {
          await onContact(cnpj, channel, note);
          if (stage === "NEW") { setStage("CONTACTED"); setSaved(previous => ({ ...previous, stage: "CONTACTED" })); }
        }} />
      </section>

      <form className="space-y-3 border-t border-ink-100 pt-4" onSubmit={async e => {
        e.preventDefault(); setSaving(true); setMessage("");
        try {
          await onSave(company.cnpj, { stage, notes, updatedAt: new Date().toISOString() });
          setSaved({ stage, notes }); setMessage("Acompanhamento salvo.");
        } catch { setMessage("Não foi possível salvar o acompanhamento."); }
        finally { setSaving(false); }
      }}>
        <h3 className="font-mono text-sm font-semibold text-ink-950">Acompanhamento</h3>
        <label className="block text-xs font-medium text-ink-600">Etapa do funil
          <select className={fieldClass} value={stage} onChange={e => setStage(e.target.value as Stage)}>
            {stages.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="block text-xs font-medium text-ink-600">Notas e próximo passo
          <textarea className={fieldClass} rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Ex. Retornar na sexta-feira" />
        </label>
        <button disabled={!dirty || saving} className="inline-flex min-h-9 items-center gap-2 rounded-md bg-brand-700 px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40">
          <Check size={15} /> {saving ? "Salvando…" : "Salvar acompanhamento"}
        </button>
      </form>
      {message && <p role="status" className="text-xs text-ink-500">{message}</p>}
    </div>
  );
}
