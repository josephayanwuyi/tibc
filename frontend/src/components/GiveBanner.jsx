import { Link } from "react-router-dom";
import { useSiteContent } from "../context/SiteContext";
import arrowDark from "../assets/8ae831d55945fb81.svg";
import giveBg from "../assets/18f40310d8e1fade.png";

export default function GiveBanner() {
  const { site_settings: settings } = useSiteContent();

  const eyebrow = settings?.giving_banner_eyebrow || "WANT TO GIVE";
  const headline = settings?.giving_banner_headline || "OFFERING, TITHE OR SEED OF FAITH";
  const copy =
    settings?.giving_banner_copy ||
    "When you give, you're not just donating; you're investing in transformed lives, restored hearts, and the growth of God's kingdom.";

  return (
    <section className="relative w-full py-10 px-5 sm:px-8 lg:px-[144px]">
      {/* Split Cream / Dark background matching Figma */}
      <div className="pointer-events-none absolute inset-0 flex flex-col">
        <div className="flex-1 bg-[#fff8f6]" />
        <div className="flex-1 bg-[#140c0a]" />
      </div>

      <div className="relative mx-auto max-w-[1152px] overflow-hidden rounded-[8px] border border-[#55433e] bg-[#140c0a]">
        <img
          src={giveBg}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#000000e6] via-[#000000cc] to-[#000000a6]" />

        <div className="relative flex flex-col gap-4 p-7 sm:p-10 lg:p-12">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <h2 className="font-display text-[34px] leading-[38px] sm:text-[44px] sm:leading-[48px] uppercase text-[#ffb5a0]">
              {eyebrow}
            </h2>
            <Link
              to="/give"
              className="inline-flex items-center gap-2 rounded-[4px] bg-white px-6 py-3 text-[14px] font-semibold tracking-[0.25px] text-[#221a17] transition hover:bg-[#feede9]"
            >
              <span>Give Today</span>
              <img src={arrowDark} alt="" className="size-4" />
            </Link>
          </div>
          <p className="font-display text-[32px] leading-[36px] sm:text-[44px] sm:leading-[48px] uppercase text-[#feede9]">
            {headline}
          </p>
          <p className="max-w-[576px] text-[16px] leading-[24px] text-[#dbc1ba]">{copy}</p>
        </div>
      </div>
    </section>
  );
}
