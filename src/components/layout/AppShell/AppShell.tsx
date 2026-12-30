import { NavLink, Outlet } from "react-router-dom";
import { Sidebar } from "../Sidebar/Sidebar";
import { Logo } from "../Logo/Logo";
import { RfbUpdateStatus } from "../RfbUpdateStatus/RfbUpdateStatus";

export function AppShell() {
  return (
    <div className="min-h-screen bg-paper text-ink-900">
      <Sidebar />
      <div className="min-h-screen lg:pl-[232px]">
        <main className="mx-auto min-h-screen max-w-[1540px] px-4 pb-28 pt-4 sm:px-6 sm:pb-12 lg:px-8">
          <div className="mb-5 lg:hidden">
            <Logo />
          </div>
          <nav className="mb-5 flex gap-1 border-b border-ink-100 pb-4 lg:hidden" aria-label="Navegação principal">
            {([["/prospects", "Prospecção"], ["/pipeline", "Funil"], ["/offer", "Oferta"]] as const).map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-brand-100 text-brand-700"
                      : "text-ink-500 hover:text-ink-900"
                  }`
                }
              >
                {label}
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
