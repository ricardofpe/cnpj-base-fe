import type { ReactNode } from "react";

export function PageHeader({ children, actions, eyebrow, title, description, action }: {
  children?: ReactNode; actions?: ReactNode; eyebrow?: string; title?: string; description?: string; action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">{children || <>
        {eyebrow && <p className="text-xs font-medium text-ink-500">{eyebrow}</p>}
        {title && <h1 className="text-2xl font-semibold text-ink-950">{title}</h1>}
        {description && <p className="text-sm text-ink-500">{description}</p>}
      </>}</div>
      {(actions || action) && <div className="flex flex-wrap items-center gap-2">{actions || action}</div>}
    </div>
  );
}
