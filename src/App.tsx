import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, RequireAuth } from 'miaoda-auth-react';
import { supabase } from '@/db/supabase';
import { Toaster } from '@/components/ui/toaster';
import Sidebar from '@/components/common/Sidebar';
import TopBar from '@/components/common/TopBar';
import PWAInstallPrompt from '@/components/common/PWAInstallPrompt';
import OfflineIndicator from '@/components/common/OfflineIndicator';
import { AIChatAssistant } from '@/components/ai/AIChatAssistant';
import APIDocs from '@/pages/APIDocs';
import Login from '@/pages/Login';
import routes from './routes';

// Scroll to top component
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

// Layout wrapper for authenticated pages
function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <main className="flex-grow overflow-auto">
          {children}
        </main>
      </div>
      <AIChatAssistant />
    </div>
  );
}

const App = () => {
  return (
    <Router>
      <AuthProvider client={supabase}>
        <Toaster />
        <ScrollToTop />
        <OfflineIndicator />
        <PWAInstallPrompt />
        <Routes>
          {/* Public Routes - No Auth Required */}
          <Route path="/api/docs" element={<APIDocs />} />
          <Route path="/login" element={<Login />} />
          
          {/* Protected Routes - Auth Required */}
          {routes
            .filter(route => route.path !== '/api/docs' && route.path !== '/login')
            .map((route, index) => (
              <Route
                key={index}
                path={route.path}
                element={
                  <RequireAuth whiteList={['/login', '/api/docs']}>
                    <AuthenticatedLayout>
                      {route.element}
                    </AuthenticatedLayout>
                  </RequireAuth>
                }
              />
            ))}
          
          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
