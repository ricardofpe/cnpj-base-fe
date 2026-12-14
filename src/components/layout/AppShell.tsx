import { Outlet } from "react-router-dom";
import { MobileNav } from "./MobileNav";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function AppShell() {
  return (
    <div className="min-h-screen bg-paper text-ink-900">
      <Sidebar />
      <div className="min-h-screen lg:pl-[248px]">
        <main className="mx-auto min-h-screen max-w-[1540px] px-4 pb-28 pt-3 sm:px-8 sm:pb-12 lg:px-10">
          <Topbar />
          <Outlet />
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
