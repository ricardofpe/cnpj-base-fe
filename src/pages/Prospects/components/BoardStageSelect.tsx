import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Workflow } from "lucide-react";
import { stages, type Stage } from "../../../lib/prospecting";

export function BoardStageSelect({ value, disabled, onChange }: {
  value: Stage; disabled: boolean; onChange: (stage: Stage) => void;
}) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [position, setPosition] = useState({ top: 0, left: 0, maxHeight: 300 });

  function placeMenu() {
    const rect = button.current?.getBoundingClientRect();
    if (!rect) return;
    const width = Math.min(216, window.innerWidth - 16);
    const below = window.innerHeight - rect.bottom - 8;
    const above = rect.top - 8;
    const height = Math.min(300, Math.max(below, above));
    setPosition({
      left: Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8)),
      top: below >= Math.min(300, above) ? rect.bottom + 4 : Math.max(8, rect.top - height - 4),
      maxHeight: height,
    });
  }

  function showMenu() {
    placeMenu();
    setActive(stages.findIndex(([stage]) => stage === value));
    setOpen(true);
  }

  function choose(index: number) {
    const stage = stages[index]?.[0];
    if (!stage) return;
    setOpen(false);
    button.current?.focus();
    if (stage !== value) onChange(stage);
  }

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!button.current?.contains(event.target as Node) && !menu.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", outside);
    window.addEventListener("resize", placeMenu);
    window.addEventListener("scroll", placeMenu, true);
    return () => {
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", placeMenu);
      window.removeEventListener("scroll", placeMenu, true);
    };
  }, [open]);

  return <>
    <button ref={button} type="button" role="combobox" aria-label="Mover para etapa" aria-expanded={open}
      aria-controls={open ? id : undefined} aria-haspopup="listbox"
      aria-activedescendant={open ? `${id}-${active}` : undefined} disabled={disabled}
      onClick={() => open ? setOpen(false) : showMenu()}
      onBlur={event => { if (!menu.current?.contains(event.relatedTarget)) setOpen(false); }}
      onKeyDown={event => {
        if (event.key === "Escape" && open) { event.preventDefault(); setOpen(false); }
        else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          if (!open) showMenu();
          else setActive(index => (index + (event.key === "ArrowDown" ? 1 : -1) + stages.length) % stages.length);
        } else if (open && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); choose(active); }
        else if (open && (event.key === "Home" || event.key === "End")) {
          event.preventDefault(); setActive(event.key === "Home" ? 0 : stages.length - 1);
        }
      }}
      className="inline-flex h-7 items-center gap-1 rounded-md border border-ink-200 bg-surface-3 px-2 text-[11px] font-medium text-ink-700 transition hover:border-brand-600/60 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600/60 disabled:cursor-not-allowed disabled:opacity-40">
      <Workflow size={13} /> Mover <ChevronDown size={12} className={open ? "rotate-180" : ""} />
    </button>
    {open && createPortal(<div ref={menu} id={id} role="listbox" aria-label="Etapas"
      className="board-menu fixed z-50 w-[min(216px,calc(100vw-16px))] overflow-y-auto rounded-lg border border-ink-200 bg-surface-2 p-1 shadow-xl"
      style={position} onMouseDown={event => event.preventDefault()}>
      {stages.map(([stage, label], index) => <div key={stage} id={`${id}-${index}`} role="option" aria-selected={stage === value}
        onMouseEnter={() => setActive(index)} onClick={() => choose(index)}
        className={`flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-xs ${active === index ? "bg-surface-3 text-ink-950" : "text-ink-700"} ${stage === value ? "text-brand-700" : ""}`}>
        {label}{stage === value && <Check size={14} className="text-brand-700" />}
      </div>)}
    </div>, document.body)}
  </>;
}
