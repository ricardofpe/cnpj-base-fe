import { NavLink } from "react-router-dom";
import {
  Activity,
  Building2,
  ContactRound,
  LayoutDashboard,
  Settings2,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Logo } from "./Logo";

export const navigation: Array<{
  label: string;
  to: string;
  icon: LucideIcon;
}> = [
  { label: "Visão geral", to: "/dashboard", icon: LayoutDashboard },
  { label: "Prospecção", to: "/prospects", icon: Building2 },
  { label: "Contadores", to: "/accountants", icon: ContactRound },
  { label: "Sócios", to: "/people", icon: UsersRound },
];

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-white/[0.07] bg-[#101d24] px-5 py-6 lg:flex">
      <Logo />
      <div className="mt-10 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
        Workspace
      </div>
      <nav className="mt-3 space-y-1" aria-label="Navegação principal">
        {navigation.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `nav-link ${isActive ? "nav-link-active" : ""}`
            }
          >
            <Icon size={18} strokeWidth={1.8} />
            <span>{label}</span>
            {to === "/prospects" && (
              <span className="ml-auto rounded-md bg-white/[0.07] px-1.5 py-0.5 text-[10px] text-slate-400">
                CRM
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `nav-link ${isActive ? "nav-link-active" : ""}`
          }
        >
          <Settings2 size={18} strokeWidth={1.8} />
          <span>Configurações</span>
        </NavLink>
        <div className="mt-5 rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Activity size={15} className="text-emerald-400" />
            Base conectada
          </div>
          <p className="mt-2 text-[11px] leading-5 text-slate-500">
            Dados locais sincronizados com a API.
          </p>
        </div>
        <div className="mt-5 flex items-center gap-3 border-t border-white/[0.07] pt-5">
          <span className="grid size-9 place-items-center rounded-xl bg-slate-700 text-xs font-semibold text-white">
            BC
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-medium text-slate-200">
              Equipe comercial
            </span>
            <span className="mt-1 block text-[10px] text-slate-500">
              Plano local
            </span>
          </span>
        </div>
      </div>
    </aside>
  );
}
