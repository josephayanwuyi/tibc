import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import { adminRoutePath } from "../shared/lib/siteMode";

import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminSermonsPage from "./pages/AdminSermonsPage";
import AdminEventsPage from "./pages/AdminEventsPage";
import AdminAnnouncementsPage from "./pages/AdminAnnouncementsPage";
import AdminMessagesPage from "./pages/AdminMessagesPage";
import AdminSiteContentPage from "./pages/AdminSiteContentPage";

/**
 * Admin portal routes (served under admin.<domain>).
 * Routes mount at root (/, /login, /sermons, ...), with legacy /admin/* redirects.
 */
export default function AdminApp({ legacyPrefix = false }) {
  const p = (subPath) => (legacyPrefix ? adminRoutePath(subPath) : subPath);

  return (
    <Routes>
      <Route path={p("/login")} element={<AdminLoginPage />} />
      <Route
        path={p("/")}
        element={
          <ProtectedRoute>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={p("/sermons")}
        element={
          <ProtectedRoute>
            <AdminSermonsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={p("/events")}
        element={
          <ProtectedRoute>
            <AdminEventsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={p("/announcements")}
        element={
          <ProtectedRoute>
            <AdminAnnouncementsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={p("/messages")}
        element={
          <ProtectedRoute>
            <AdminMessagesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={p("/content")}
        element={
          <ProtectedRoute>
            <AdminSiteContentPage />
          </ProtectedRoute>
        }
      />

      {!legacyPrefix && (
        <>
          <Route path="/admin" element={<Navigate to="/" replace />} />
          <Route path="/admin/login" element={<Navigate to="/login" replace />} />
          <Route path="/admin/sermons" element={<Navigate to="/sermons" replace />} />
          <Route path="/admin/events" element={<Navigate to="/events" replace />} />
          <Route path="/admin/announcements" element={<Navigate to="/announcements" replace />} />
          <Route path="/admin/messages" element={<Navigate to="/messages" replace />} />
          <Route path="/admin/content" element={<Navigate to="/content" replace />} />
        </>
      )}

      <Route path="*" element={<Navigate to={p("/")} replace />} />
    </Routes>
  );
}
