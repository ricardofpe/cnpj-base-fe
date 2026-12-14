interface StatusBadgeProps {
  label: string;
  tone?: "green" | "blue" | "amber" | "slate" | "red";
}

const tones = {
  green: "bg-brand-50 text-brand-800 ring-brand-200",
  blue: "bg-sky-50 text-sky-800 ring-sky-200",
  amber: "bg-amber-50 text-amber-800 ring-amber-200",
  slate: "bg-ink-50 text-ink-600 ring-ink-200",
  red: "bg-rose-50 text-rose-800 ring-rose-200",
};

export function StatusBadge({ label, tone = "slate" }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${tones[tone]}`}
    >
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {label}
    </span>
  );
}
