import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Calendar,
  ExternalLink,
  FileEdit,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  Mic,
  X,
} from "lucide-react";
import { useAuth } from "../../shared/context/AuthContext";
import { useSiteContent } from "../../shared/context/SiteContext";
import { adminRoutePath, getMainSiteUrl } from "../../shared/lib/siteMode";
import logoIcon from "../../shared/assets/36606132a4fb2ab2.svg";
import pastorAvatar from "../../shared/assets/e57d2cc10171890d.png";

const ADMIN_NAV = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/sermons", label: "Sermons & Media", icon: Mic },
  { to: "/events", label: "Events & RSVPs", icon: Calendar },
  { to: "/announcements", label: "Announcements", icon: Megaphone },
  { to: "/messages", label: "Prayer & Contact", icon: Mail },
  { to: "/content", label: "Site Content", icon: FileEdit },
];

export default function AdminLayout({ eyebrow, title, headerRight, children }) {
  const { user, logout } = useAuth();
  const { site_settings: settings } = useSiteContent();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate(adminRoutePath("/login"), { replace: true });
  };

  const SidebarContent = ({ onNavigate }) => (
    <div className="flex h-full flex-col justify-between bg-[#140c0a] text-[#feede9]">
      <div className="p-6 flex flex-col gap-8">
        <Link to={adminRoutePath("/")} onClick={onNavigate} className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-[4px] bg-[#7e331d]">
            <img src={logoIcon} alt="" className="size-[18px]" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-[18px] leading-[18px] uppercase text-[#feede9]">
              {settings?.church_name || "TEMPLE INDEPENDENT"}
            </span>
            <span className="mt-1 text-[11px] font-medium uppercase tracking-[1.2px] text-[#ffb5a0]">
              CHURCH ADMIN
            </span>
          </div>
        </Link>

        <nav className="flex flex-col gap-1.5" aria-label="Admin navigation">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={adminRoutePath(item.to)}
                end={item.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-[4px] px-3.5 py-2.5 text-[14px] font-semibold tracking-[0.25px] transition ${
                    isActive
                      ? "border-l-2 border-[#ffb5a0] bg-[#261e1b] text-[#feede9]"
                      : "text-[#dbc1ba] hover:bg-[#261e1b]/60 hover:text-[#feede9]"
                  }`
                }
              >
                <Icon className="size-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#55433e] p-6 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <img
            src={pastorAvatar}
            alt={user?.full_name || "Admin"}
            className="size-9 rounded-full border border-[#55433e] object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-[12px] font-semibold text-[#feede9]">
              {user?.full_name || user?.username || "Parish Admin"}
            </p>
            <p className="truncate text-[12px] text-[#dbc1ba]">
              {user?.role_title || "Administrator"}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <a
            href={getMainSiteUrl("/")}
            onClick={onNavigate}
            className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#dbc1ba] hover:text-[#feede9]"
          >
            <ExternalLink className="size-3.5" />
            <span>View Public Website</span>
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 text-left text-[12px] font-semibold text-[#ffb5a0] hover:text-white"
          >
            <LogOut className="size-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#fff8f6] text-[#221a17]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-[256px] shrink-0 border-r border-[#55433e] bg-[#140c0a]">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <div className="flex items-center justify-between border-b border-[#55433e] bg-[#140c0a] px-4 py-3 text-[#feede9] lg:hidden">
        <Link to={adminRoutePath("/")} className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-[4px] bg-[#7e331d]">
            <img src={logoIcon} alt="" className="size-4" />
          </div>
          <span className="font-display text-[17px] uppercase tracking-[0.4px]">PARISH ADMIN</span>
        </Link>
        <div className="flex items-center gap-2">
          <a
            href={getMainSiteUrl("/")}
            className="rounded-[4px] border border-[#55433e] bg-[#261e1b] px-3 py-1.5 text-[12px] font-semibold text-[#feede9]"
          >
            Public Site
          </a>
          <button
            type="button"
            aria-label="Toggle admin navigation"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            className="flex size-9 items-center justify-center rounded-[4px] border border-[#55433e] bg-[#261e1b]"
          >
            {mobileNavOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="border-b border-[#55433e] lg:hidden">
          <SidebarContent onNavigate={() => setMobileNavOpen(false)} />
        </div>
      )}

      {/* Main Admin Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-[#dbc1ba] bg-white px-5 py-4 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              {eyebrow && (
                <p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-[#7e331d]">
                  {eyebrow}
                </p>
              )}
              <h1 className="font-display text-[26px] sm:text-[28px] leading-[32px] uppercase text-[#221a17]">
                {title}
              </h1>
            </div>
            {headerRight && <div className="flex flex-wrap items-center gap-3">{headerRight}</div>}
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
