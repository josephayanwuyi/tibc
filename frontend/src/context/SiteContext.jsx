import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest } from "../lib/api";

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [siteData, setSiteData] = useState({
    site_settings: null,
    service_schedules: [],
    pastors: [],
    giving_accounts: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSiteContent = useCallback(async () => {
    try {
      const data = await apiRequest("/site-content/");
      setSiteData(data);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load church site settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSiteContent();
  }, [fetchSiteContent]);

  return (
    <SiteContext.Provider
      value={{
        ...siteData,
        loading,
        error,
        refreshSiteContent: fetchSiteContent,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSiteContent() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSiteContent must be used inside SiteProvider");
  return ctx;
}
