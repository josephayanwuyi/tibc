import { useEffect } from "react";
import { BrowserRouter, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { AuthProvider } from "./shared/context/AuthContext";
import { SiteProvider } from "./shared/context/SiteContext";
import { getAppMode } from "./shared/lib/siteMode";
import MainSiteApp from "./main-site/MainSiteApp";
import AdminApp from "./admin/AdminApp";
import BookstoreApp from "./bookstore/BookstoreApp";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function DocumentTitle({ mode }) {
  useEffect(() => {
    if (mode === "admin") {
      document.title = "Admin Portal · Temple Independent Baptist Church, Ogbomoso";
    } else if (mode === "bookstore") {
      document.title = "Bookstore · Temple Independent Baptist Church, Ogbomoso";
    } else {
      document.title = "Temple Independent Baptist Church, Ogbomoso";
    }
  }, [mode]);
  return null;
}

export default function App() {
  const appMode = getAppMode();

  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <SiteProvider>
          <BrowserRouter>
            <DocumentTitle mode={appMode} />
            <ScrollToTop />
            {appMode === "admin" ? (
              <AdminApp />
            ) : appMode === "bookstore" ? (
              <BookstoreApp />
            ) : (
              <MainSiteApp />
            )}
          </BrowserRouter>
        </SiteProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
