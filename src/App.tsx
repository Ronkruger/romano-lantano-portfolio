import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ProtectedAdminRoute from './components/admin/ProtectedAdminRoute';
import AppShell from './components/AppShell';
import ErrorBoundary from './components/ErrorBoundary';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import ProjectCaseStudyPage from './pages/ProjectCaseStudyPage';
import { SettingsProvider } from './context/SettingsContext';
import { useMediaQuery } from './hooks/useMediaQuery';

const ThreeBackground = lazy(() => import('./components/ThreeBackground'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'));
const AdminProjectsPage = lazy(() => import('./pages/AdminProjectsPage'));

function App() {
  // The WebGL background is ~800 kB; only load it on larger screens for visitors who allow motion.
  const showThreeBackground = useMediaQuery('(min-width: 768px) and (prefers-reduced-motion: no-preference)');

  return (
    <ErrorBoundary>
      <SettingsProvider>
        <Toaster position="top-center" />
        {showThreeBackground && (
          <Suspense fallback={null}>
            <ThreeBackground />
          </Suspense>
        )}

        <Routes>
          <Route path="admin/login" element={<Suspense fallback={null}><AdminLoginPage /></Suspense>} />
          <Route
            path="admin/projects"
            element={(
              <ProtectedAdminRoute>
                <Suspense fallback={null}>
                  <AdminProjectsPage />
                </Suspense>
              </ProtectedAdminRoute>
            )}
          />
          <Route element={<AppShell />}>
            <Route index element={<HomePage />} />
            <Route path="projects/:slug" element={<ProjectCaseStudyPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </SettingsProvider>
    </ErrorBoundary>
  );
}

export default App;
