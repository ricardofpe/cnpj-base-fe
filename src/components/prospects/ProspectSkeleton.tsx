function SkeletonLine({ w = "w-full", h = "h-3" }: { w?: string; h?: string }) {
  return <div className={`skeleton ${w} ${h}`} />;
}

function CardSkeleton() {
  return (
    <div className="rounded-xl border border-ink-100 bg-surface-1 p-4 space-y-3">
      <SkeletonLine w="w-3/4" h="h-4" />
      <SkeletonLine w="w-1/2" h="h-3" />
      <div className="flex gap-2 pt-1">
        <SkeletonLine w="w-16" h="h-5" />
        <SkeletonLine w="w-16" h="h-5" />
      </div>
      <SkeletonLine w="w-full" h="h-3" />
    </div>
  );
}

function ColumnSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div className="w-[244px] shrink-0 rounded-xl border border-ink-100 bg-surface-2 p-2.5 space-y-2">
      <div className="flex items-center gap-2 px-1 pb-1">
        <SkeletonLine w="w-2 h-2 rounded-full" h="" />
        <SkeletonLine w="w-24" h="h-3.5" />
        <div className="ml-auto skeleton w-7 h-5 rounded-md" />
      </div>
      {Array.from({ length: cards }, (_, i) => <CardSkeleton key={i} />)}
    </div>
  );
}

export function ProspectSkeleton({ view }: { view: "board" | "list" }) {
  return (
    <div role="status" aria-label="Carregando empresas" aria-busy="true">
      <span className="sr-only">Atualizando empresas...</span>
      <div aria-hidden="true">
        {view === "board" ? (
          <div className="overflow-hidden">
            <div className="flex min-w-max gap-3">
              {[3, 2, 1, 2, 1, 1].map((cards, col) => (
                <ColumnSkeleton key={col} cards={cards} />
              ))}
            </div>
          </div>
        ) : (
          <div className="divide-y divide-ink-100 overflow-hidden rounded-xl border border-ink-100 bg-surface-1">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="grid gap-3 p-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] md:items-center">
                <div className="space-y-2">
                  <SkeletonLine w="w-2/3" h="h-4" />
                  <SkeletonLine w="w-32" h="h-3" />
                  <SkeletonLine w="w-48" h="h-3" />
                </div>
                <div className="flex gap-2">
                  <SkeletonLine w="w-16" h="h-5" />
                  <SkeletonLine w="w-20" h="h-5" />
                </div>
                <SkeletonLine w="w-16" h="h-8" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
