import type { LucideIcon } from "lucide-react";

export function WorkspaceHeading({ icon: Icon, title, section, description }: {
  icon: LucideIcon; title: string; section: string; description?: string;
}) {
  return (
    <header className="mb-7">
      <div className="mb-3 flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-ink-400">
        <span className="text-brand-700">~/</span>
        <span>workspace</span>
        <span className="text-ink-300">/</span>
        <span className="text-brand-700">{section}</span>
      </div>
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg border border-brand-300 bg-brand-100 text-brand-700" aria-hidden="true">
          <Icon size={21} strokeWidth={1.7} />
        </span>
        <div className="min-w-0">
          <h1 className="font-mono text-xl font-semibold tracking-[-0.055em] text-ink-950 sm:text-[30px] sm:leading-tight">
            {title}<span aria-hidden="true" className="ml-1 text-brand-700">_</span>
          </h1>
          {description && <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-500">{description}</p>}
        </div>
      </div>
    </header>
  );
}
