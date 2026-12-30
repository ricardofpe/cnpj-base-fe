import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProspectsPage } from "./pages/ProspectsPage";
import { PipelinePage } from "./pages/PipelinePage";
import { DeveloperOfferPage } from "./pages/DeveloperOfferPage";

export default function App() {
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
          <Route path="/settings" element={<Navigate to="/prospects" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

