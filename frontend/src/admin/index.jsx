// Entry of the admin chunk: a data router (needed for the unsaved-changes
// blocker) with every admin page under /admin. Links back to the public
// site are plain <a href="/"> (full page load).
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import AdminApp from './AdminApp';

const router = createBrowserRouter([
  { path: '/admin/*', element: <AdminApp /> },
  { path: '*', element: <Navigate to="/admin" replace /> },
]);

export default function AdminRoot() {
  return <RouterProvider router={router} />;
}
