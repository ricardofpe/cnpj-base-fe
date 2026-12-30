import { NavLink } from "react-router-dom";
import { Radar, ChartNoAxesCombined, Code2, Terminal } from "lucide-react";
import { Logo } from "../Logo/Logo";

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[232px] flex-col border-r border-ink-100 bg-surface-1 px-3 py-5 lg:flex">
      <div className="px-2 mb-6">
        <Logo />
      </div>

      <div className="mb-1.5 px-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-400">
        Workspace
      </div>

      <nav className="flex flex-col gap-0.5" aria-label="Navegação principal">
        <NavLink to="/prospects" className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
          <Radar size={16} strokeWidth={1.8} />
          <span>Prospecção</span>
        </NavLink>
        <NavLink to="/pipeline" className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
          <ChartNoAxesCombined size={16} strokeWidth={1.8} />
          <span>Funil</span>
        </NavLink>
        <NavLink to="/offer" className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
          <Code2 size={16} strokeWidth={1.8} />
          <span>Minha oferta</span>
        </NavLink>
      </nav>

      <div className="mt-auto">
        <div className="mb-3 h-px bg-ink-100" />
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg">
          <span className="grid size-8 place-items-center rounded-lg bg-brand-100 text-brand-700">
            <Terminal size={15} />
          </span>
          <span>
            <span className="block text-xs font-semibold text-ink-900">Meu workspace</span>
            <span className="block text-[10px] text-ink-400 font-mono">dev · local</span>
          </span>
        </div>
      </div>
    </aside>
  );
}
