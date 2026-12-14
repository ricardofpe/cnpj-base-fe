import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone?: "green" | "blue" | "violet" | "amber";
}

const toneClasses = {
  green: "bg-brand-50 text-brand-700",
  blue: "bg-sky-50 text-sky-700",
  violet: "bg-violet-50 text-violet-700",
  amber: "bg-amber-50 text-amber-700",
};

export function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "green",
}: MetricCardProps) {
  return (
    <article className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-card-hover sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-ink-500">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-ink-950 sm:text-[2rem]">
            {value}
          </p>
        </div>
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-xl ${toneClasses[tone]}`}
        >
          <Icon size={19} strokeWidth={1.8} />
        </span>
      </div>
      <p className="mt-4 text-xs leading-5 text-ink-400">{detail}</p>
    </article>
  );
}
