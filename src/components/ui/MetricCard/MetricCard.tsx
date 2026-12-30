import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone?: "green" | "blue" | "violet" | "amber";
}

const toneClasses = {
  green:  "border-brand-300/40 bg-brand-100 text-brand-700",
  blue:   "border-sky-500/30 bg-sky-500/10 text-sky-400",
  violet: "border-violet-500/30 bg-violet-500/10 text-violet-400",
  amber:  "border-warn-500/30 bg-warn-500/10 text-warn-500",
};

export function MetricCard({ label, value, detail, icon: Icon, tone = "green" }: MetricCardProps) {
  return (
    <article className="group rounded-xl border border-ink-100 bg-surface-1 p-5 shadow-card transition-all duration-200 hover:border-ink-200 hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-ink-500">{label}</p>
          <p className="mt-2.5 font-mono text-3xl font-semibold tracking-tight text-ink-950">
            {value}
          </p>
        </div>
        <span className={`grid size-10 shrink-0 place-items-center rounded-lg border ${toneClasses[tone]}`}>
          <Icon size={18} strokeWidth={1.8} />
        </span>
      </div>
      <p className="mt-3 text-xs leading-5 text-ink-400">{detail}</p>
    </article>
  );
}
