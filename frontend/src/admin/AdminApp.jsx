// Admin panel root (lazy-loaded at /admin). Every page is its own lazy chunk.
import { lazy, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { Toaster } from 'sonner';
import { AuthProvider } from './auth/AuthContext';
import RequireAuth from './auth/RequireAuth';
import AdminLayout from './layout/AdminLayout';
import { RESOURCES } from './resources';
import './admin.css';

const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ResourcePage = lazy(() => import('./pages/ResourcePage'));
const MessagesPage = lazy(() => import('./pages/MessagesPage'));

export default function AdminApp() {
  // Admin pages: plain black background, no film grain/vignette from the public site
  useEffect(() => {
    document.body.classList.add('is-admin');
    const prevTitle = document.title;
    document.title = 'Admin · Portfolio';
    return () => {
      document.body.classList.remove('is-admin');
      document.title = prevTitle;
    };
  }, []);

  return (
    <div className="adm">
      <AuthProvider>
        <Routes>
          <Route path="login" element={<Login />} />
          <Route
            element={
              <RequireAuth>
                <AdminLayout />
              </RequireAuth>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="profile" element={<ProfilePage />} />
            {RESOURCES.map((r) => (
              <Route key={r.key} path={r.key} element={<ResourcePage key={r.key} resourceKey={r.key} />} />
            ))}
            <Route path="messages" element={<MessagesPage />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
      <Toaster theme="dark" position="top-right" richColors closeButton toastOptions={{ className: 'adm-toast' }} />
    </div>
  );
}
