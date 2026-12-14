import type { HTMLAttributes, ReactNode } from "react";

interface SurfaceProps extends HTMLAttributes<HTMLElement> {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}

export function Surface({
  title,
  subtitle,
  action,
  children,
  className = "",
  ...props
}: SurfaceProps) {
  return (
    <section
      className={`rounded-2xl border border-ink-100 bg-white shadow-card ${className}`}
      {...props}
    >
      {(title || action) && (
        <div className="flex items-start justify-between gap-4 border-b border-ink-100 px-5 py-4 sm:px-6">
          <div>
            {title && (
              <h2 className="text-sm font-semibold text-ink-900">{title}</h2>
            )}
            {subtitle && (
              <p className="mt-1 text-xs text-ink-400">{subtitle}</p>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
