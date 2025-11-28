import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, RequireAuth } from 'miaoda-auth-react';
import { supabase } from '@/db/supabase';
import { Toaster } from '@/components/ui/toaster';
import Sidebar from '@/components/common/Sidebar';
import TopBar from '@/components/common/TopBar';
import MobileNav from '@/components/common/MobileNav';
import APIDocs from '@/pages/APIDocs';
import routes from './routes';

// Scroll to top component
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

const App = () => {
  return (
    <Router>
      <AuthProvider client={supabase}>
        <Toaster />
        <ScrollToTop />
        <Routes>
          {/* Public API Docs Route - No Auth Required */}
          <Route path="/api/docs" element={<APIDocs />} />
          
          {/* Protected Routes */}
          <Route path="*" element={
            <RequireAuth whiteList={['/login']}>
              <div className="flex min-h-screen">
                <Sidebar />
                <div className="flex-1 flex flex-col">
                  <TopBar />
                  <main className="flex-grow overflow-auto pb-20 xl:pb-0">
                    <Routes>
                      {routes.filter(route => route.path !== '/api/docs').map((route, index) => (
                        <Route
                          key={index}
                          path={route.path}
                          element={route.element}
                        />
                      ))}
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </main>
                </div>
                <MobileNav />
              </div>
            </RequireAuth>
          } />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
