import { useState } from "react";
import { Link } from "react-router-dom";
import { useSiteContent } from "../../shared/context/SiteContext";
import { getAdminSiteUrl } from "../../shared/lib/siteMode";
import logoIcon from "../../shared/assets/36606132a4fb2ab2.svg";
import pinIcon from "../../shared/assets/abab34c8ea248b54.svg";
import mailIcon from "../../shared/assets/28b1b11a324276c9.svg";
import phoneIcon from "../../shared/assets/941c66c6ded4504d.svg";
import igIcon from "../../shared/assets/4ab56ef7128c14d9.svg";
import ytIcon from "../../shared/assets/afcd0c40435f5d35.svg";
import spIcon from "../../shared/assets/900f0926f7098d1f.svg";
import globeIcon from "../../shared/assets/a28733fa0dc4cdad.svg";

export default function Footer() {
  const { site_settings: settings } = useSiteContent();
  const [legalModal, setLegalModal] = useState(null);

  const churchName = settings?.church_name || "TEMPLE INDEPENDENT";
  const churchSubtitle = settings?.church_subtitle || "BAPTIST CHURCH";
  const footerAbout =
    settings?.footer_about ||
    "A historic, welcoming congregation rooted in scripture, quiet liturgy, and compassionate service to our city.";
  const address = settings?.sanctuary_address || "P.O. Box 1554, Papa Alapo Area, Ogbomoso.";
  const email = settings?.email || "hello@tibcogbomoso.org";
  const phone1 = settings?.phone_primary || "+234 803 555 0194";
  const phone2 = settings?.phone_secondary || "";

  return (
    <footer className="w-full border-t border-[#55433e] bg-[#140c0a] text-[#dbc1ba]">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:px-16 lg:py-16">
        {/* Column 1: Logo & About */}
        <div className="lg:col-span-3 flex flex-col gap-5">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-[4px] bg-[#7e331d]">
              <img src={logoIcon} alt="" className="size-[18px]" />
            </div>
            <div className="flex flex-col">
              <span className="font-display text-[18px] leading-[18px] uppercase text-[#feede9]">
                {churchName}
              </span>
              <span className="mt-1 text-[11px] font-semibold uppercase leading-[14px] tracking-[1.2px] text-[#dbc1ba]">
                {churchSubtitle}
              </span>
            </div>
          </Link>
          <p className="text-[14px] leading-[22px] text-[#dbc1ba]">{footerAbout}</p>
        </div>

        {/* Column 2: Useful Links */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <h3 className="text-[12px] font-semibold uppercase tracking-[0.6px] text-[#feede9]">
            USEFUL LINKS
          </h3>
          <nav className="flex flex-col gap-2.5 text-[14px]">
            <Link to="/about" className="hover:text-[#feede9]">
              About Us
            </Link>
            <Link to="/sermons" className="hover:text-[#feede9]">
              Sermons
            </Link>
            <Link to="/events" className="hover:text-[#feede9]">
              Upcoming Events
            </Link>
            <Link to="/contact" className="hover:text-[#feede9]">
              Plan a Visit
            </Link>
            <Link to="/contact?topic=Prayer+Request" className="hover:text-[#feede9]">
              Submit Prayer Request
            </Link>
            <Link to="/give" className="hover:text-[#feede9]">
              Give
            </Link>
            <Link to="/contact" className="hover:text-[#feede9]">
              Contact Us
            </Link>
            <a href={getAdminSiteUrl("/login")} className="text-[#ffb5a0] hover:text-[#feede9]">
              Church Staff Sign In
            </a>
          </nav>
        </div>

        {/* Column 3: Address, Email, Call Lines */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="flex flex-col gap-2.5">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.6px] text-[#feede9]">
              ADDRESS
            </h3>
            <div className="flex items-start gap-2.5 text-[14px] leading-[20px]">
              <img src={pinIcon} alt="" className="mt-0.5 size-4 shrink-0" />
              <span>{address}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.6px] text-[#feede9]">
              EMAIL
            </h3>
            <a
              href={`mailto:${email}`}
              className="flex items-center gap-2.5 text-[14px] hover:text-[#feede9]"
            >
              <img src={mailIcon} alt="" className="size-4 shrink-0" />
              <span>{email}</span>
            </a>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.6px] text-[#feede9]">
              CALL LINES
            </h3>
            <div className="flex items-start gap-2.5 text-[14px] leading-[20px]">
              <img src={phoneIcon} alt="" className="mt-0.5 size-4 shrink-0" />
              <div className="flex flex-col gap-0.5">
                <a href={`tel:${phone1}`} className="hover:text-[#feede9]">
                  {phone1}
                </a>
                {phone2 && (
                  <a href={`tel:${phone2}`} className="hover:text-[#feede9]">
                    {phone2}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Column 4: Connect */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <h3 className="text-[12px] font-semibold uppercase tracking-[0.6px] text-[#feede9]">
            CONNECT
          </h3>
          <div className="flex flex-col gap-3 text-[14px] font-semibold tracking-[0.25px]">
            <a
              href={settings?.instagram_url || "https://instagram.com"}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 hover:text-[#feede9]"
            >
              <img src={igIcon} alt="" className="size-4 shrink-0" />
              <span>Instagram</span>
            </a>
            <a
              href={settings?.youtube_url || "https://youtube.com"}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 hover:text-[#feede9]"
            >
              <img src={ytIcon} alt="" className="size-4 shrink-0" />
              <span>YouTube</span>
            </a>
            <a
              href={settings?.spotify_url || "https://open.spotify.com"}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 hover:text-[#feede9]"
            >
              <img src={spIcon} alt="" className="size-4 shrink-0" />
              <span>Spotify</span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Language Bar */}
      <div className="border-t border-[#55433e]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-[14px] lg:px-16">
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => setLegalModal("Privacy Policy")}
              className="hover:text-[#feede9]"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal("Terms of Service")}
              className="hover:text-[#feede9]"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => setLegalModal("Cookie Settings")}
              className="hover:text-[#feede9]"
            >
              Cookie Settings
            </button>
          </div>
          <div className="flex items-center gap-6">
            <span>© {new Date().getFullYear()} TIBC Media Team</span>
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.4px] text-[#feede9]">
              <img src={globeIcon} alt="" className="size-4" />
              <span>English</span>
            </span>
          </div>
        </div>
      </div>

      {/* Simple Legal Info Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="max-w-md rounded-[8px] border border-[#55433e] bg-[#fff8f6] p-6 text-[#221a17] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="font-display text-[24px] uppercase">{legalModal}</h4>
            <p className="mt-3 text-[14px] leading-[22px] text-[#55433e]">
              {legalModal === "Privacy Policy" &&
                "We respect your privacy. Any contact details, prayer requests or event RSVPs submitted through this website are used solely for pastoral care and can only be seen by them."}
              {legalModal === "Terms of Service" &&
                "All sermons and event resources shared on this website are provided for personal spiritual growth and congregational fellowship."}
              {legalModal === "Cookie Settings" &&
                "This site uses essential storage only to maintain secure administrator authentication sessions and does not run third-party advertising trackers."}
            </p>
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="mt-5 rounded-[4px] bg-[#7e331d] px-4 py-2 text-[14px] font-semibold text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </footer>
  );
}
