import { Code2 } from "lucide-react";
import { ErrorState, LoadingState } from "../../components/ui/QueryState/QueryState";
import { WorkspaceHeading } from "../../components/ui/WorkspaceHeading/WorkspaceHeading";
import { useWorkspace } from "../../hooks/queries/developerWorkspace/useDeveloperWorkspace";
import { OfferEditor } from "./components/OfferEditor";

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

