import { NavLink } from "react-router-dom";
import { Logo } from "../Logo/Logo";
import { settingsNavigation, workspaceNavigation } from "../navigation";

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-ink-100 bg-surface-1 lg:flex">
      <div className="flex h-[66px] items-center border-b border-ink-100 px-5">
        <Logo />
      </div>
      <div className="px-3 pt-7">
        <p className="mb-3 px-3 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-ink-400">
          <span className="text-brand-600">/</span> Navegação
        </p>
        <nav className="space-y-1" aria-label="Navegação principal">
          {workspaceNavigation.map(({ path, label, command, icon: Icon }, index) => (
            <NavLink key={path} to={path} className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
              <Icon size={17} strokeWidth={1.7} />
              <span className="flex-1">{label}</span>
              <span className="font-mono text-[10px] text-ink-400">0{index + 1}</span>
              <span className="sr-only">{command}</span>
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="mt-auto border-t border-ink-100 p-3">
        <NavLink to={settingsNavigation.path} className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
          <settingsNavigation.icon size={17} strokeWidth={1.7} />
          <span>{settingsNavigation.label}</span>
        </NavLink>
      </div>
    </aside>
  );
}
