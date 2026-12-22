const VALID_MODES = new Set(["main", "admin", "bookstore"]);

function normalizeUrl(url) {
  return (url || "").trim().replace(/\/$/, "");
}

function getBaseDomain(hostname) {
  const host = (hostname || "").toLowerCase();
  if (host.startsWith("www.")) return host.slice(4);
  if (host.startsWith("admin.")) return host.slice(6);
  if (host.startsWith("bookstore.")) return host.slice(10);
  return host;
}

export function isLocalHost(hostname = window.location.hostname) {
  const host = (hostname || "").toLowerCase();
  return host === "localhost" || host === "127.0.0.1" || host.endsWith(".localhost");
}

/**
 * Determine which frontend experience to render from the current hostname:
 * - admin.<domain>     -> "admin"
 * - bookstore.<domain> -> "bookstore"
 * - anything else      -> "main"
 */
export function getAppMode(hostname = window.location.hostname) {
  const forced = (import.meta.env.VITE_FORCE_APP_MODE || "").trim().toLowerCase();
  if (VALID_MODES.has(forced)) return forced;

  const host = (hostname || "").toLowerCase();
  const configuredAdminHost = (import.meta.env.VITE_ADMIN_HOST || "").trim().toLowerCase();
  const configuredBookstoreHost = (import.meta.env.VITE_BOOKSTORE_HOST || "").trim().toLowerCase();

  if (
    (configuredAdminHost && host === configuredAdminHost) ||
    host.startsWith("admin.") ||
    host === "admin"
  ) {
    return "admin";
  }

  if (
    (configuredBookstoreHost && host === configuredBookstoreHost) ||
    host.startsWith("bookstore.") ||
    host === "bookstore"
  ) {
    return "bookstore";
  }

  return "main";
}

export function isAdminSubdomain(hostname = window.location.hostname) {
  return getAppMode(hostname) === "admin";
}

export function getMainSiteUrl(path = "/") {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const configured = normalizeUrl(import.meta.env.VITE_MAIN_SITE_URL);
  if (configured) return `${configured}${normalizedPath}`;

  const { protocol, hostname, port } = window.location;
  const portSuffix = port ? `:${port}` : "";
  const base = getBaseDomain(hostname);

  if (base === "localhost" || base === "127.0.0.1") {
    return `${protocol}//${base}${portSuffix}${normalizedPath}`;
  }

  return `${protocol}//www.${base}${portSuffix}${normalizedPath}`;
}

export function getAdminSiteUrl(path = "/login") {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const configured = normalizeUrl(import.meta.env.VITE_ADMIN_SITE_URL);
  if (configured) return `${configured}${normalizedPath}`;

  const { protocol, hostname, port } = window.location;
  const portSuffix = port ? `:${port}` : "";
  const base = getBaseDomain(hostname);

  if (getAppMode(hostname) === "admin") {
    return normalizedPath;
  }

  if (base === "localhost" || base === "127.0.0.1") {
    // On bare local dev host, support admin.localhost while preserving /admin path fallback
    return `${protocol}//${base}${portSuffix}/admin${normalizedPath === "/" ? "" : normalizedPath}`;
  }

  return `${protocol}//admin.${base}${portSuffix}${normalizedPath}`;
}

export function getBookstoreSiteUrl(path = "/") {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const configured = normalizeUrl(import.meta.env.VITE_BOOKSTORE_SITE_URL);
  if (configured) return `${configured}${normalizedPath}`;

  const { protocol, hostname, port } = window.location;
  const portSuffix = port ? `:${port}` : "";
  const base = getBaseDomain(hostname);

  return `${protocol}//bookstore.${base}${portSuffix}${normalizedPath}`;
}

/**
 * Returns the route path for internal navigation inside AdminApp:
 * - On admin subdomain: "/sermons", "/events", "/login", "/"
 * - On bare localhost fallback: "/admin/sermons", "/admin/events", "/admin/login", "/admin"
 */
export function adminRoutePath(subPath = "/") {
  const clean = subPath.startsWith("/") ? subPath : `/${subPath}`;
  if (isAdminSubdomain()) {
    return clean;
  }
  return clean === "/" ? "/admin" : `/admin${clean}`;
}
