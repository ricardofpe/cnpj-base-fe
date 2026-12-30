import { useState } from "react";
import { Check, Code2, Copy, Link2, MessageSquareText, RotateCcw, Terminal, Wrench } from "lucide-react";
import { useSaveDeveloperProfile, useWorkspace } from "../components/prospects/DeveloperWorkspace";
import { introduction, type DeveloperProfile } from "../lib/prospecting";
import { WorkspaceHeading } from "../components/ui/WorkspaceHeading";
import { LoadingState, ErrorState } from "../components/ui/QueryState";

const exampleCompany = { nomeFantasia: "Loja Exemplo", razaoSocial: "Loja Exemplo", cnaePrincipal: "47" };

const fieldClass =
  "mt-1.5 block w-full rounded-lg border border-ink-200 bg-surface-2 px-3 py-2.5 text-sm text-ink-800 placeholder:text-ink-400 transition focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600/40";

export function DeveloperOfferPage() {
  const query = useWorkspace();
  return (
    <>
      <WorkspaceHeading
        icon={Code2}
        section="Minha oferta"
        title="Minha oferta de desenvolvimento"
        description="Defina como você se apresenta. Seus dados alimentam as mensagens de prospecção."
      />
      {query.isLoading ? (
        <LoadingState label="Carregando oferta..." />
      ) : query.isError || !query.data ? (
        <div className="space-y-3">
          <ErrorState message="Não foi possível carregar a oferta." />
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="rounded-lg border border-ink-200 bg-surface-1 px-3 py-2 text-sm text-ink-700 hover:border-ink-300"
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <OfferEditor initial={query.data.profile} />
      )}
    </>
  );
}

function OfferEditor({ initial }: { initial: DeveloperProfile }) {
  const [profile, setProfile] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [copied, setCopied] = useState("");
  const mutation = useSaveDeveloperProfile();
  const dirty = (Object.keys(profile) as Array<keyof DeveloperProfile>).some(key => profile[key] !== saved[key]);
  const preview = introduction(exampleCompany, profile);

  function update(key: keyof DeveloperProfile, value: string) {
    setProfile(current => ({ ...current, [key]: value }));
    mutation.reset();
    setCopied("");
  }

  async function copyPreview() {
    try {
      await navigator.clipboard.writeText(preview);
      setCopied("Copiado!");
    } catch {
      setCopied("Selecione o texto manualmente.");
    }
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(300px,0.85fr)]">
      <form
        className="overflow-hidden rounded-xl border border-ink-100 bg-surface-1 shadow-card"
        onSubmit={async event => {
          event.preventDefault();
          try {
            const result = await mutation.mutateAsync(profile);
            setProfile(result);
            setSaved(result);
          } catch {   }
        }}
      >
        <div className="border-b border-ink-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-ink-900">Dados da oferta</h2>
          <p className="mt-0.5 text-xs text-ink-400">Personalize sua apresentação profissional.</p>
        </div>

        <fieldset disabled={mutation.isPending} className="space-y-5 px-5 py-5">
          <label className="block text-xs font-semibold text-ink-600">
            <span className="mb-1 flex items-center gap-1.5">
              <Terminal size={13} className="text-brand-700" />
              Seu nome
            </span>
            <input
              className={fieldClass}
              value={profile.name}
              maxLength={100}
              placeholder="Como deseja se apresentar"
              onChange={e => update("name", e.target.value)}
            />
          </label>

          <label className="block text-xs font-semibold text-ink-600">
            <span className="mb-1 flex items-center gap-1.5">
              <Wrench size={13} className="text-brand-700" />
              Serviços oferecidos
            </span>
            <textarea
              className={fieldClass}
              rows={4}
              maxLength={500}
              value={profile.services}
              placeholder="Ex. sites institucionais, lojas virtuais e automações"
              onChange={e => update("services", e.target.value)}
            />
            <span className="mt-1 flex justify-between font-normal text-ink-400">
              <span>Descreva os serviços que deseja oferecer.</span>
              <span className="font-mono">{profile.services.length}/500</span>
            </span>
          </label>

          <label className="block text-xs font-semibold text-ink-600">
            <span className="mb-1 flex items-center gap-1.5">
              <Link2 size={13} className="text-brand-700" />
              Portfólio
              <span className="font-normal text-ink-400">— opcional</span>
            </span>
            <input
              className={fieldClass}
              type="url"
              maxLength={300}
              value={profile.portfolio}
              placeholder="https://seuportfolio.com"
              onChange={e => update("portfolio", e.target.value)}
            />
          </label>
        </fieldset>

        <div className="flex flex-wrap items-center gap-3 border-t border-ink-100 px-5 py-4">
          <button
            type="submit"
            disabled={!dirty || mutation.isPending}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-ink-50 hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
          >
            <Check size={15} />
            {mutation.isPending ? "Salvando..." : "Salvar oferta"}
          </button>
          <button
            type="button"
            disabled={!dirty || mutation.isPending}
            onClick={() => { setProfile(saved); mutation.reset(); setCopied(""); }}
            className="inline-flex items-center gap-2 rounded-lg border border-ink-200 bg-surface-2 px-3 py-2 text-sm text-ink-600 hover:border-ink-300 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
          >
            <RotateCcw size={14} />
            Descartar
          </button>
          {dirty && <span className="text-xs text-ink-400">Alterações não salvas</span>}
          {mutation.isSuccess && <span role="status" className="text-xs text-brand-700">Oferta salva.</span>}
          {mutation.isError && <span role="alert" className="text-xs text-danger-500">Não foi possível salvar.</span>}
        </div>
      </form>

      <aside className="rounded-xl border border-ink-100 bg-surface-1 p-5 shadow-card xl:sticky xl:top-4">
        <div className="flex items-center gap-2 mb-1">
          <MessageSquareText size={16} className="text-brand-700" />
          <h2 className="text-sm font-semibold text-ink-900">Prévia da apresentação</h2>
        </div>
        <p className="mb-4 text-xs leading-5 text-ink-400">
          Atualizada enquanto você edita. Exemplo para uma empresa do varejo.
        </p>
        <div className="rounded-lg border border-ink-100 bg-surface-2 p-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-ink-400 mb-3">
          </p>
          <p className="whitespace-pre-wrap break-words text-sm leading-6 text-ink-800">{preview}</p>
        </div>
        <button
          type="button"
          onClick={() => void copyPreview()}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-ink-200 bg-surface-2 px-3 py-2 text-xs font-semibold text-ink-600 hover:border-ink-300 hover:text-ink-900 transition-colors"
        >
          <Copy size={13} />
          Copiar prévia
        </button>
        {copied && <p role="status" className="mt-2 text-xs text-ink-400">{copied}</p>}
      </aside>
    </div>
  );
}
