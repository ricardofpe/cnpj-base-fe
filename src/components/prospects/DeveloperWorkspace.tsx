import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { request } from "../../services/http";
import { ContactRecorder } from "./ContactRecorder";
import type { CnpjListItem } from "../../types/api";
import { emptyProfile, introduction, priority, serviceIdea, stages, type Contact, type ContactChannel, type DeveloperProfile, type Stage, type Tracking } from "../../lib/prospecting";

export type TrackingMap = Record<string, Tracking>;
type Workspace = { profile: DeveloperProfile; records: TrackingMap; contacts: Contact[] };
const workspaceKey = ["developer-workspace"];
export function useWorkspace() {
  return useQuery({ queryKey: workspaceKey, queryFn: () => request<Workspace>("/developer-workspace") });
}
export function useTracking() {
  const query = useWorkspace();
  const client = useQueryClient();
  async function save(cnpj: string, entry: Tracking) {
    const saved = await request<Tracking>(`/developer-workspace/tracking/${cnpj}`, { method: "PUT", body: JSON.stringify(entry) });
    client.setQueryData<Workspace>(workspaceKey, old => old ? { ...old, records: { ...old.records, [cnpj]: { ...old.records[cnpj], ...saved } } } : old);
    void client.invalidateQueries({ queryKey: workspaceKey });
    void client.invalidateQueries({ queryKey: ["presence-selection"] });
  }
  async function logContact(cnpj: string, channel: ContactChannel, note: string) {
    const contact = await request<Contact>(`/developer-workspace/contacts/${cnpj}`, { method: "POST", body: JSON.stringify({ channel, note }) });
    client.setQueryData<Workspace>(workspaceKey, old => old ? {
      ...old, contacts: [contact, ...old.contacts],
      records: { ...old.records, [cnpj]: {
        stage: !old.records[cnpj] || old.records[cnpj].stage === "NEW" ? "CONTACTED" : old.records[cnpj].stage,
        notes: old.records[cnpj]?.notes || "", updatedAt: contact.createdAt,
      } },
    } : old);
    void client.invalidateQueries({ queryKey: workspaceKey });
    void client.invalidateQueries({ queryKey: ["presence-selection"] });
  }
  async function remove(cnpj: string) {
    await request<{ deleted: boolean }>(`/developer-workspace/tracking/${cnpj}`, { method: "DELETE" });
    client.setQueryData<Workspace>(workspaceKey, old => {
      if (!old) return old;
      const records = { ...old.records };
      delete records[cnpj];
      return { ...old, records, contacts: old.contacts.filter(contact => contact.cnpj !== cnpj) };
    });
    void client.invalidateQueries({ queryKey: workspaceKey });
  }
  return { records: query.data?.records ?? {}, contacts: query.data?.contacts ?? [], profile: query.data?.profile ?? emptyProfile, save, remove, logContact, loading: query.isLoading, error: query.isError };
}

export function useSaveDeveloperProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (profile: DeveloperProfile) => request<DeveloperProfile>("/developer-workspace/profile", { method: "PUT", body: JSON.stringify(profile) }),
    onSuccess: profile => { client.setQueryData<Workspace>(workspaceKey, old => old ? { ...old, profile } : old); },
  });
}

export function ProspectWorkspace({ company, record, profile, onSave, contacts, onContact }: {
  company: CnpjListItem; record?: Tracking; profile: DeveloperProfile;
  onSave: (cnpj: string, entry: Tracking) => Promise<void>;
  contacts: Contact[]; onContact: (cnpj: string, channel: ContactChannel, note: string) => Promise<void>;
}) {
  const [stage, setStage] = useState<Stage>(record?.stage || "NEW");
  const [notes, setNotes] = useState(record?.notes || "");
  const [draft, setDraft] = useState(() => introduction(company, profile));
  const [message, setMessage] = useState("");
  const rank = priority(company);
  return <section className="mt-6 space-y-4 rounded-2xl border border-brand-200 bg-brand-50/50 p-4">
    <div><p className="text-xs font-semibold uppercase tracking-widest text-brand-700">Prospecção para devs</p>
    <h3 className="mt-1 text-lg font-semibold">Plano de abordagem</h3></div>
    <div className="rounded-xl bg-white p-3"><p className="text-sm font-semibold">Prioridade {rank.score}/100</p>
    <p className="mt-1 text-xs text-ink-500">{rank.reasons.join(" · ") || "Poucos dados disponíveis"}</p></div>
    <div><p className="text-xs font-semibold text-brand-700">SERVIÇO SUGERIDO</p><p className="mt-1 text-sm font-medium">{serviceIdea(company.cnaePrincipal)}</p>
    <p className="mt-1 text-xs text-ink-500">Sugestão por atividade econômica. Valide a necessidade com a empresa.</p></div>
    <label className="block text-sm font-medium">Mensagem de apresentação
      <textarea className="mt-1 block w-full rounded-xl border border-ink-200 bg-white p-3" rows={5} value={draft} onChange={e => setDraft(e.target.value)} />
    </label>
    <div className="flex flex-wrap gap-2">
      <button type="button" className="rounded-lg border bg-white px-3 py-2 text-xs font-semibold" onClick={() => { void navigator.clipboard.writeText(draft).then(() => setMessage("Mensagem copiada.")).catch(() => setMessage("Selecione e copie a mensagem.")); }}>Copiar mensagem</button>
      {company.email && <a className="rounded-lg border bg-white px-3 py-2 text-xs font-semibold" href={`mailto:${encodeURIComponent(company.email)}?body=${encodeURIComponent(draft)}`}>Abrir e-mail</a>}
      {company.telefonePrincipal && <a className="rounded-lg border bg-white px-3 py-2 text-xs font-semibold" href={`tel:${company.telefonePrincipal.replace(/[^+\d]/g, "")}`}>Ligar</a>}
    </div>
    <ContactRecorder cnpj={company.cnpj} contacts={contacts} onLog={async (cnpj, channel, note) => {
      await onContact(cnpj, channel, note);
      setStage(current => current === "NEW" ? "CONTACTED" : current);
    }} />
    <form className="space-y-3" onSubmit={async e => { e.preventDefault(); try { await onSave(company.cnpj, { stage, notes, updatedAt: new Date().toISOString() }); setMessage("Acompanhamento salvo na API."); } catch { setMessage("Não foi possível salvar."); } }}>
      <label className="block text-sm font-medium">Etapa do funil
      <select className="mt-1 block w-full rounded-xl border border-ink-200 bg-white p-3" value={stage} onChange={e => setStage(e.target.value as Stage)}>{stages.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label className="block text-sm font-medium">Notas e próximo passo
      <textarea className="mt-1 block w-full rounded-xl border border-ink-200 bg-white p-3" rows={3} value={notes} onChange={e => setNotes(e.target.value)} /></label>
      <button className="rounded-xl bg-brand-700 px-4 py-2 text-sm font-semibold text-white">Salvar acompanhamento</button>
    </form>
    <p role="status" className="text-xs text-brand-800">{message}</p>
  </section>;
}
