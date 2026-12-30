interface StatusBadgeProps {
  label: string;
  tone?: "green" | "blue" | "amber" | "slate" | "red";
}

const tones = {
  green: "border-brand-300/50 bg-brand-100 text-brand-800",
  blue: "border-sky-500/30 bg-sky-500/10 text-sky-400",
  amber: "border-warn-500/30 bg-warn-500/10 text-warn-500",
  slate: "border-ink-200 bg-ink-50 text-ink-500",
  red: "border-danger-500/30 bg-danger-500/10 text-danger-500",
};

export function StatusBadge({ label, tone = "slate" }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${tones[tone]}`}
    >
      <span className="size-1.5 rounded-full bg-current opacity-80" />
      {label}
    </span>
  );
}
