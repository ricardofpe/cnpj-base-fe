import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

type Option = { value: string; label: string };

export function DropdownSelect({ value, options, onChange, label, triggerLabel, icon, compact = false, disabled = false }: {
  value: string; options: readonly Option[]; onChange: (value: string) => void; label: string;
  triggerLabel?: string; icon?: ReactNode; compact?: boolean; disabled?: boolean;
}) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 216, maxHeight: 320 });
  const typed = useRef({ text: "", time: 0 });

  const placeMenu = useCallback(() => {
    const rect = button.current?.getBoundingClientRect();
    if (!rect) return;
    const width = Math.min(compact ? 216 : Math.max(160, rect.width), window.innerWidth - 16);
    const desired = Math.min(320, menu.current ? menu.current.scrollHeight + 2 : options.length * 32 + 10);
    const below = Math.max(0, window.innerHeight - rect.bottom - 12);
    const above = Math.max(0, rect.top - 12);
    const down = below >= desired || below >= above;
    const height = Math.min(desired, down ? below : above);
    setPosition({ width, maxHeight: height, left: Math.max(8, Math.min(compact ? rect.right - width : rect.left, window.innerWidth - width - 8)),
      top: down ? rect.bottom + 4 : rect.top - height - 4 });
  }, [compact, options.length]);

  function show() {
    placeMenu();
    setActive(Math.max(0, options.findIndex(option => option.value === value)));
    setOpen(true);
  }

  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    setOpen(false);
    button.current?.focus();
    if (option.value !== value) onChange(option.value);
  }

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!button.current?.contains(event.target as Node) && !menu.current?.contains(event.target as Node)) setOpen(false);
    };
    const scroll = (event: Event) => {
      if (event.target instanceof Node && menu.current?.contains(event.target)) return;
      const rect = button.current?.getBoundingClientRect();
      if (!rect || rect.bottom < 0 || rect.top > window.innerHeight || rect.right < 0 || rect.left > window.innerWidth) setOpen(false);
      else placeMenu();
    };
    window.addEventListener("pointerdown", outside);
    window.addEventListener("resize", placeMenu);
    window.addEventListener("scroll", scroll, true);
    return () => {
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", placeMenu);
      window.removeEventListener("scroll", scroll, true);
    };
  }, [open, placeMenu]);

  useLayoutEffect(() => {
    if (open) placeMenu();
  }, [open, placeMenu]);

  useLayoutEffect(() => {
    if (!open || !menu.current) return;
    const option = document.getElementById(`${id}-${active}`);
    if (!option) return;
    const rail = menu.current;
    if (option.offsetTop < rail.scrollTop) rail.scrollTop = option.offsetTop;
    else if (option.offsetTop + option.offsetHeight > rail.scrollTop + rail.clientHeight)
      rail.scrollTop = option.offsetTop + option.offsetHeight - rail.clientHeight;
  }, [open, active, id]);

  return <>
    <button ref={button} type="button" role="combobox" aria-label={label} aria-expanded={open} disabled={disabled}
      aria-controls={open ? id : undefined} aria-haspopup="listbox" aria-activedescendant={open ? `${id}-${active}` : undefined}
      onClick={() => open ? setOpen(false) : show()} onBlur={() => setOpen(false)}
      onKeyDown={event => {
        if (event.key === "Escape" && open) { event.preventDefault(); setOpen(false); }
        else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          if (!open) show();
          else setActive(index => (index + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
        } else if (open && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); choose(active); }
        else if (open && (event.key === "Home" || event.key === "End")) { event.preventDefault(); setActive(event.key === "Home" ? 0 : options.length - 1); }
        else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && event.key !== " ") {
          const now = Date.now();
          typed.current = { text: (now - typed.current.time < 700 ? typed.current.text : "") + event.key.toLocaleLowerCase(), time: now };
          const index = options.findIndex(option => option.label.toLocaleLowerCase().startsWith(typed.current.text));
          if (index >= 0) { if (!open) show(); setActive(index); }
        }
      }}
      className={`inline-flex items-center gap-1.5 rounded-md border border-ink-200 bg-surface-3 text-ink-700 transition-colors hover:border-brand-600/60 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600/60 disabled:cursor-not-allowed disabled:opacity-40 ${compact ? "h-7 px-2 text-[11px] font-medium" : "h-10 w-full px-3 text-sm"}`}>
      {icon}<span className="min-w-0 flex-1 truncate text-left">{triggerLabel ?? options.find(option => option.value === value)?.label}</span>
      <ChevronDown size={compact ? 12 : 15} className={`shrink-0 text-ink-400 transition-transform ${open ? "rotate-180" : ""}`} />
    </button>
    {open && createPortal(<div ref={menu} id={id} role="listbox" aria-label={label}
      className="board-menu fixed z-50 overflow-y-auto rounded-lg border border-ink-200 bg-surface-2 p-1 shadow-xl"
      style={position} onMouseDown={event => event.preventDefault()}>
      {options.map((option, index) => <div key={option.value} id={`${id}-${index}`} role="option" aria-selected={option.value === value}
        onMouseEnter={() => setActive(index)} onClick={() => choose(index)}
        className={`relative flex min-h-[32px] cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-xs ${active === index ? "bg-surface-3 text-ink-950" : "text-ink-700"} ${option.value === value ? "text-brand-700" : ""}`}>
        {option.label}{option.value === value && <Check size={14} className="shrink-0 text-brand-700" />}
      </div>)}
    </div>, document.body)}
  </>;
}
