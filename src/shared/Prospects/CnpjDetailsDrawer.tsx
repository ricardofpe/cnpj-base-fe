import { useEffect, useRef, useState } from "react";
import { Building2, CalendarDays, Copy, Mail, MapPin, Phone, X, type LucideIcon } from "lucide-react";
import type { useTracking } from "../../hooks/queries/developerWorkspace/useDeveloperWorkspace";
import { useCnpjDetail } from "../../hooks/queries/cnpjs/useCnpjDetail";
import { ErrorState, LoadingState } from "../../components/ui/QueryState/QueryState";
import { currencyFormat, formatCnpj, formatDate } from "../../utils/format";
import { ProspectWorkspace } from "./ProspectWorkspace";
import { RemoveTrackingButton } from "./RemoveTrackingButton";

export function CnpjDetailsDrawer({ cnpj, onClose, tracking }: {
  cnpj?: string; onClose: () => void; tracking?: ReturnType<typeof useTracking>;
}) {
  const query = useCnpjDetail(cnpj);
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<"overview" | "approach">("overview");
  const [copyMessage, setCopyMessage] = useState("");

  useEffect(() => {
    if (!cnpj) return;
    const element = dialog.current;
    element?.showModal();
    return () => { if (element?.open) element.close(); };
  }, [cnpj]);

  if (!cnpj) return null;
  const detail = query.data;

  function close() {
    setTab("overview");
    setCopyMessage("");
    onClose();
  }

  async function copyCnpj() {
    try { await navigator.clipboard.writeText(cnpj!); setCopyMessage("CNPJ copiado."); }
    catch { setCopyMessage("Não foi possível copiar o CNPJ."); }
  }

  return (
    <dialog ref={dialog} aria-label="Ficha da empresa"
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right) close();
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[560px] overflow-hidden border-l border-ink-200 bg-surface-1 p-0 text-ink-900 shadow-2xl backdrop:bg-black/60">
      <div className="flex h-full flex-col">
        <header className="border-b border-ink-100 bg-surface-2 px-5 py-4 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-brand-700">
              <Building2 size={15} /> Ficha da empresa
            </span>
            <button type="button" onClick={close} aria-label="Fechar ficha"
              className="grid size-9 place-items-center rounded-md border border-ink-200 text-ink-500 hover:bg-surface-3 hover:text-ink-950">
              <X size={17} />
            </button>
          </div>
          {detail && <>
            <h2 className="mt-3 break-words text-xl font-semibold tracking-tight text-ink-950">{detail.nomeFantasia || detail.razaoSocial}</h2>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-ink-500">{formatCnpj(detail.cnpj)}</span>
              <button type="button" onClick={() => void copyCnpj()} aria-label="Copiar CNPJ" title="Copiar CNPJ"
                className="rounded p-1 text-ink-400 hover:text-brand-700"><Copy size={13} /></button>
              <span role="status" className="text-xs text-brand-700">{copyMessage}</span>
            </div>
          </>}
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {query.isLoading ? <LoadingState label="Carregando empresa…" /> :
            query.isError || !detail ? <div className="p-5"><ErrorState message="Não foi possível carregar a empresa." />
              <button type="button" onClick={() => void query.refetch()} className="mt-3 rounded-md border border-ink-200 px-3 py-2 text-sm text-brand-700">Tentar novamente</button>
            </div> : <>
              {tracking && <div className="sticky top-0 z-10 flex gap-4 border-b border-ink-100 bg-surface-1 px-5 sm:px-6" aria-label="Seções da ficha">
                {([["overview", "Visão geral"], ["approach", "Abordagem"]] as const).map(([value, label]) => (
                  <button key={value} type="button" aria-pressed={tab === value} onClick={() => setTab(value)}
                    className={`border-b-2 px-1 py-3 text-sm font-semibold ${tab === value ? "border-brand-600 text-brand-700" : "border-transparent text-ink-500 hover:text-ink-900"}`}>
                    {label}
                  </button>
                ))}
              </div>}
              <div className="space-y-5 px-5 py-5 sm:px-6">
                <section hidden={tab !== "overview"} className="space-y-5">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-ink-400">Razão social</p>
                    <p className="mt-1 text-sm text-ink-800">{detail.razaoSocial}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Fact label="Capital social" value={currencyFormat.format(detail.capitalSocial || 0)} />
                    <Fact label="Início de atividade" value={formatDate(detail.dataInicioAtividade)} />
                  </div>
                  <div className="space-y-4 rounded-lg border border-ink-200 bg-surface-2 p-4">
                    <h3 className="font-mono text-sm font-semibold text-ink-950">Dados de contato</h3>
                    <InfoLine icon={Phone} label="Telefone" value={detail.telefonePrincipal || "Não informado"}
                      href={detail.telefonePrincipal ? `tel:${detail.telefonePrincipal.replace(/[^+\d]/g, "")}` : undefined} />
                    <InfoLine icon={Mail} label="E-mail" value={detail.email || "Não informado"}
                      href={detail.email ? `mailto:${encodeURIComponent(detail.email)}` : undefined} />
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-mono text-sm font-semibold text-ink-950">Cadastro</h3>
                    <InfoLine icon={MapPin} label="Endereço"
                      value={[`${detail.endereco?.logradouro || ""} ${detail.endereco?.numero || ""}`.trim(),
                        detail.endereco?.municipio || detail.municipio, detail.endereco?.uf || detail.uf].filter(Boolean).join(" · ")} />
                    <InfoLine icon={CalendarDays} label="Atividade principal"
                      value={`${detail.cnaePrincipal || ""} ${detail.cnaePrincipalFormatado || detail.cnaeDescricao || ""}`} />
                  </div>
                  {tracking && <button type="button" onClick={() => setTab("approach")}
                    className="w-full rounded-md bg-brand-700 px-4 py-2.5 font-mono text-sm font-semibold">Planejar abordagem</button>}
                </section>
                {tracking && <section hidden={tab !== "approach"}>
                  {tracking.loading ? <LoadingState /> : tracking.error ? <ErrorState message="Não foi possível carregar o acompanhamento." /> : <>
                    <ProspectWorkspace key={detail.cnpj} company={detail} record={tracking.records[detail.cnpj]}
                      profile={tracking.profile} onSave={tracking.save} contacts={tracking.contacts} onContact={tracking.logContact} />
                    {tracking.records[detail.cnpj] && <div className="mt-4"><RemoveTrackingButton cnpj={detail.cnpj} tracking={tracking} onRemoved={close} /></div>}
                  </>}
                </section>}
              </div>
            </>}
        </div>
      </div>
    </dialog>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg border border-ink-100 bg-surface-2 p-3">
    <p className="font-mono text-[10px] uppercase text-ink-400">{label}</p>
    <p className="mt-1 text-sm font-semibold text-ink-900">{value}</p>
  </div>;
}

function InfoLine({ icon: Icon, label, value, href }: { icon: LucideIcon; label: string; value: string; href?: string }) {
  return <div className="flex items-start gap-3">
    <Icon size={15} className="mt-0.5 shrink-0 text-brand-600" />
    <div className="min-w-0">
      <p className="font-mono text-[10px] uppercase text-ink-400">{label}</p>
      {href ? <a href={href} className="break-all text-sm text-brand-700 hover:underline">{value}</a>
        : <p className="break-words text-sm text-ink-800">{value.trim() || "—"}</p>}
    </div>
  </div>;
}
