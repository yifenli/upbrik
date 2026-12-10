import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { LearningPage } from './pages/LearningPage';
import { PerformancePage } from './pages/PerformancePage';
import { CompetenciesPage } from './pages/CompetenciesPage';
import { OrgLocalizationPage } from './pages/OrgLocalizationPage';
import { AnalyticsIntegrationsPage } from './pages/AnalyticsIntegrationsPage';

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/app/*"
          element={
            <AppShell>
              <Routes>
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="learning" element={<LearningPage />} />
                <Route path="performance" element={<PerformancePage />} />
                <Route path="competencies" element={<CompetenciesPage />} />
                <Route path="org" element={<OrgLocalizationPage />} />
                <Route path="analytics" element={<AnalyticsIntegrationsPage />} />
                <Route path="*" element={<Navigate to="/app/dashboard" replace />} />
              </Routes>
            </AppShell>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
