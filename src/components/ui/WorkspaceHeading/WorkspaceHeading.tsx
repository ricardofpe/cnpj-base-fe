import type { LucideIcon } from "lucide-react";

export function WorkspaceHeading({ icon: Icon, title, section, description }: {
  icon: LucideIcon; title: string; section: string; description?: string;
}) {
  return (
    <header className="mb-6 flex items-start gap-3 pt-1">
      <span
        className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl border border-brand-300 bg-brand-100 text-brand-700"
        aria-hidden="true"
      >
        <Icon size={20} strokeWidth={1.8} />
      </span>
      <div className="min-w-0">
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink-400">
          DevRadar / {section}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-ink-950 sm:text-[1.75rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-500">{description}</p>
        )}
      </div>
    </header>
  );
}
