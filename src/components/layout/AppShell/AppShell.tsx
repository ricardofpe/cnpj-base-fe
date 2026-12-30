import { NavLink, Outlet, useLocation } from "react-router-dom";
import { ChevronRight, Terminal } from "lucide-react";
import { Sidebar } from "../Sidebar/Sidebar";
import { Logo } from "../Logo/Logo";
import { RfbUpdateStatus } from "../RfbUpdateStatus/RfbUpdateStatus";
import { settingsNavigation, workspaceNavigation } from "../navigation";

export function AppShell() {
  const { pathname } = useLocation();
  const navigation = [...workspaceNavigation, settingsNavigation];
  const current = navigation.find(item => pathname === item.path || pathname.startsWith(item.path + "/"));

  return (
    <div className="terminal-workspace min-h-screen text-ink-900">
      <Sidebar />
      <div className="min-h-screen lg:pl-[248px]">
        <div className="terminal-bar flex min-h-[66px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="lg:hidden"><Logo /></div>
          <div className="hidden items-center gap-2 font-mono text-xs text-ink-400 sm:flex">
            <Terminal size={15} className="text-brand-700" />
            <span>devradar</span>
            <ChevronRight size={12} />
            <span>workspace</span>
            <ChevronRight size={12} />
            <span className="text-brand-700">{current?.command ?? "404"}</span>
          </div>
        </div>
        <main className="mx-auto max-w-[1600px] px-4 pb-12 pt-5 sm:px-6 lg:px-8 lg:pt-7">
          <nav className="mb-5 flex flex-wrap gap-1 border-b border-ink-100 pb-3 lg:hidden" aria-label="Navegação principal">
            {navigation.map(({ path, label, icon: Icon }) => (
              <NavLink key={path} to={path} className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-md border px-2.5 py-2 font-mono text-xs ${isActive
                  ? "border-brand-300 bg-brand-100 text-brand-700"
                  : "border-ink-100 bg-surface-1 text-ink-500"}`
              }>
                <Icon size={14} />{label}
              </NavLink>
            ))}
          </nav>
          <RfbUpdateStatus />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
