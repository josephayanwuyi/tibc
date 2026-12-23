import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useSiteContent } from "../../shared/context/SiteContext";
import { getAdminSiteUrl } from "../../shared/lib/siteMode";
import { EDITORIAL_EASE } from "../../shared/components/MotionPrimitives";
import logoIcon from "../../shared/assets/36606132a4fb2ab2.svg";
import playArrowDark from "../../shared/assets/0c38a788ba4859d1.svg";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/sermons", label: "Sermons" },
  { to: "/events", label: "Events" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { site_settings: settings } = useSiteContent();

  const churchName = settings?.church_name || "TEMPLE INDEPENDENT";
  const churchSubtitle = settings?.church_subtitle || "BAPTIST CHURCH";

  return (
    <header className="sticky top-0 z-40 w-full bg-[#140c0a] border-b border-[#55433e]">
      <div className="mx-auto flex h-[80px] max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-16">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-[4px] focus:outline-none focus:ring-2 focus:ring-[#ffb5a0]"
          onClick={() => setMobileOpen(false)}
        >
          <div className="flex size-9 shrink-0 items-center justify-center rounded-[4px] bg-[#7e331d]">
            <img src={logoIcon} alt="" className="size-[18px]" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-[18px] leading-[18px] uppercase text-[#feede9]">
              {churchName}
            </span>
            <span className="mt-1 text-[11px] font-medium uppercase leading-[14px] tracking-[1.2px] text-[#dbc1ba]">
              {churchSubtitle}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `pb-[6px] pt-[4px] text-[14px] font-semibold leading-[20px] tracking-[0.25px] transition-colors ${
                  isActive
                    ? "border-b-2 border-[#ffb5a0] text-[#feede9]"
                    : "border-b-2 border-transparent text-[#dbc1ba] hover:text-[#feede9]"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Right CTA */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            to="https://www.youtube.com/tibc-channel"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[14px] font-semibold tracking-[0.25px] text-[#221a17] transition hover:bg-[#feede9]"
          >
            <img src={playArrowDark} alt="" className="size-5" />
            <span>LIVE</span>
          </Link>
        </div>

        {/* Mobile Right Actions */}
        <div className="flex items-center gap-2.5 md:hidden">
          {/* <Link
            to="/contact"
            className="inline-flex items-center rounded-full bg-white px-4 py-2 text-[12px] font-semibold text-[#221a17]"
            onClick={() => setMobileOpen(false)}
          >
            Plan Visit
          </Link> */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex size-10 items-center justify-center rounded-[4px] border border-[#55433e] bg-[#261e1b] text-[#feede9]"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            key="mobile-nav-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            className="overflow-hidden border-t border-[#55433e] bg-[#140c0a] md:hidden"
          >
            <div className="px-5 py-4">
              <nav className="flex flex-col gap-2">
                {NAV_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `rounded-[4px] px-3 py-2.5 text-[15px] font-semibold ${
                        isActive
                          ? "bg-[#261e1b] text-[#ffb5a0] border-l-2 border-[#ffb5a0]"
                          : "text-[#dbc1ba] hover:bg-[#261e1b] hover:text-[#feede9]"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
                <NavLink
                  to="/give"
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-[4px] px-3 py-2.5 text-[15px] font-semibold ${
                      isActive
                        ? "bg-[#261e1b] text-[#ffb5a0]"
                        : "text-[#dbc1ba] hover:bg-[#261e1b] hover:text-[#feede9]"
                    }`
                  }
                >
                  Give &amp; Offerings
                </NavLink>
                <a
                  href={getAdminSiteUrl("/login")}
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 border-t border-[#55433e] pt-3 px-3 text-[13px] font-medium text-[#dbc1ba] hover:text-[#feede9]"
                >
                  Staff Admin Portal →
                </a>
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
