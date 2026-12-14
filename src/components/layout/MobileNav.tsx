import { NavLink } from "react-router-dom";
import { navigation } from "./Sidebar";

export function MobileNav() {
  return (
    <nav
      className="mobile-nav fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-ink-100 bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur-lg lg:hidden"
      aria-label="Navegação principal"
    >
      {navigation.map(({ label, to, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `mobile-nav-item ${isActive ? "mobile-nav-active" : ""}`
          }
        >
          <Icon size={19} strokeWidth={1.8} />
          <span>{label === "Visão geral" ? "Início" : label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
