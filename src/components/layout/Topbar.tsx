import { Bell, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useBreakpoint } from "../../hooks/useBreakpoint";
import { Logo } from "./Logo";

export function Topbar() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { isMobile } = useBreakpoint();

  function submit(event: FormEvent) {
    event.preventDefault();
    navigate(
      `/prospects${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ""}`,
    );
  }

  return (
    <header className="sticky top-0 z-20 -mx-4 mb-6 border-b border-ink-100 bg-paper/90 px-4 py-3 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10">
      <div className="flex h-11 items-center gap-3">
        <div className="lg:hidden">
          <Logo compact />
        </div>
        <form
          onSubmit={submit}
          className="ml-auto flex h-10 w-full max-w-[440px] items-center gap-2.5 rounded-xl border border-ink-200 bg-white px-3.5 shadow-sm transition focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-100/70"
        >
          <Search size={17} className="shrink-0 text-ink-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={
              isMobile
                ? "Buscar CNPJ ou empresa"
                : "Busque por CNPJ, empresa ou sócio…"
            }
            className="min-w-0 flex-1 bg-transparent text-xs text-ink-800 outline-none placeholder:text-ink-400 sm:text-sm"
            aria-label="Buscar na base"
          />
          {!isMobile && (
            <kbd className="rounded-md border border-ink-200 bg-ink-50 px-1.5 py-0.5 text-[10px] font-medium text-ink-400">
              ⌘ K
            </kbd>
          )}
        </form>
        <button
          type="button"
          className="relative grid size-10 shrink-0 place-items-center rounded-xl border border-ink-100 bg-white text-ink-500 transition hover:text-ink-900"
          aria-label="Notificações"
        >
          <Bell size={17} />
          <span className="absolute right-2 top-2 size-1.5 rounded-full bg-brand-500 ring-2 ring-white" />
        </button>
        <span className="hidden size-9 shrink-0 place-items-center rounded-xl bg-[#dceddf] text-xs font-semibold text-brand-900 sm:grid">
          BC
        </span>
      </div>
    </header>
  );
}
