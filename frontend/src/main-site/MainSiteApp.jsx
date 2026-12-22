import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { getAdminSiteUrl } from "../shared/lib/siteMode";
import { LoadingSpinner } from "../shared/components/UIPrimitives";
import AdminApp from "../admin/AdminApp";

import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import SermonsPage from "./pages/SermonsPage";
import SermonDetailPage from "./pages/SermonDetailPage";
import EventsPage from "./pages/EventsPage";
import EventDetailPage from "./pages/EventDetailPage";
import ContactPage from "./pages/ContactPage";
import GivePage from "./pages/GivePage";

function ExternalAdminRedirect() {
  const { pathname, search } = useLocation();
  const subPath = pathname.replace(/^\/admin/, "") || "/login";
  const target = `${getAdminSiteUrl(subPath)}${search || ""}`;

  useEffect(() => {
    window.location.replace(target);
  }, [target]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fff8f6] px-6 text-center">
      <div className="flex flex-col items-center gap-3">
        <LoadingSpinner label="Redirecting to the church admin portal..." />
        <a href={target} className="text-[13px] font-semibold text-[#7e331d] underline">
          Continue to Admin Portal
        </a>
      </div>
    </div>
  );
}

export default function MainSiteApp() {
  const host = window.location.hostname.toLowerCase();
  const hasExplicitAdminUrl = Boolean((import.meta.env.VITE_ADMIN_SITE_URL || "").trim());
  const allowLocalFallbackAdmin =
    !hasExplicitAdminUrl && (host === "localhost" || host === "127.0.0.1");

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/sermons" element={<SermonsPage />} />
      <Route path="/sermons/:slug" element={<SermonDetailPage />} />
      <Route path="/events" element={<EventsPage />} />
      <Route path="/events/:slug" element={<EventDetailPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/give" element={<GivePage />} />

      {/* Admin routes live on admin.<domain>; redirect visitors from main domain */}
      <Route
        path="/admin/*"
        element={
          allowLocalFallbackAdmin ? <AdminApp legacyPrefix /> : <ExternalAdminRedirect />
        }
      />
      <Route
        path="/admin"
        element={
          allowLocalFallbackAdmin ? <AdminApp legacyPrefix /> : <ExternalAdminRedirect />
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
