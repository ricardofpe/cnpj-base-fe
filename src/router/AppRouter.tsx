import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell/AppShell";
import { NotFoundPage } from "../pages/NotFound/NotFound";
import { ProspectsPage } from "../pages/Prospects/Prospects";
import { PipelinePage } from "../pages/Pipeline/Pipeline";
import { DeveloperOfferPage } from "../pages/DeveloperOffer/DeveloperOffer";
import { SettingsPage } from "../pages/Settings/Settings";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/prospects" replace />} />
          <Route path="/dashboard" element={<Navigate to="/prospects" replace />} />
          <Route path="/pipeline" element={<PipelinePage />} />
          <Route path="/offer" element={<DeveloperOfferPage />} />
          <Route path="/prospects" element={<ProspectsPage />} />
          <Route path="/accountants" element={<Navigate to="/prospects" replace />} />
          <Route path="/people" element={<Navigate to="/prospects" replace />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

