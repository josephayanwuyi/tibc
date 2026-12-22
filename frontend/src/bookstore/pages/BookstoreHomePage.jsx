import { ArrowRight, BookOpen, ExternalLink, Headphones, Mail } from "lucide-react";
import { useSiteContent } from "../../shared/context/SiteContext";
import { getMainSiteUrl } from "../../shared/lib/siteMode";
import logoIcon from "../../shared/assets/36606132a4fb2ab2.svg";

export default function BookstoreHomePage() {
  const { site_settings: settings } = useSiteContent();

  const churchName = settings?.church_name || "TEMPLE INDEPENDENT";
  const churchSubtitle = settings?.church_subtitle || "BAPTIST CHURCH";
  const email = settings?.email || "hello@tibcogbomoso.org";
  const address = settings?.sanctuary_address || "No. 2 Papa Alapo, Ogbomoso, Oyo State";

  return (
    <div className="min-h-screen flex flex-col bg-[#fff8f6] text-[#221a17]">
      <header className="sticky top-0 z-40 w-full border-b border-[#55433e] bg-[#140c0a]">
        <div className="mx-auto flex h-[80px] max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-16">
          <a href="/" className="flex items-center gap-3 min-w-0">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-[4px] bg-[#7e331d]">
              <img src={logoIcon} alt="" className="size-[18px]" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-display text-[17px] sm:text-[18px] leading-[18px] uppercase text-[#feede9] truncate">
                {churchName}
              </span>
              <span className="mt-1 text-[11px] font-medium uppercase leading-[14px] tracking-[1.2px] text-[#ffb5a0]">
                BOOKSTORE
              </span>
            </div>
          </a>

          <a
            href={getMainSiteUrl("/")}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#55433e] bg-[#261e1b] px-4 py-2 text-[12px] sm:text-[13px] font-semibold text-[#feede9] transition hover:border-[#ffb5a0] whitespace-nowrap"
          >
            <span>Main Website</span>
            <ExternalLink className="size-3.5" />
          </a>
        </div>
      </header>

      <main className="flex-1">
        <section className="bg-[#140c0a] px-5 py-16 sm:px-8 sm:py-24 lg:px-20">
          <div className="mx-auto max-w-[1280px] lg:px-16">
            <div className="max-w-[720px] flex flex-col gap-4">
              <p className="text-[12px] font-medium uppercase tracking-[1.2px] text-[#ffb5a0]">
                CHURCH BOOKSTORE &amp; RESOURCES
              </p>
              <h1 className="font-display text-[clamp(2rem,8vw,3.5rem)] leading-[1.06] uppercase text-white">
                CHRISTIAN LITERATURE &amp; STUDY{" "}
                <span className="text-[#ffb5a0]">RESOURCES.</span>
              </h1>
              <p className="text-[15px] leading-[24px] sm:text-[17px] sm:leading-[27px] text-[#dbc1ba]">
                Welcome to the {churchName} {churchSubtitle} bookstore portal. Our online
                catalogue is currently being prepared so you can browse Bibles, devotional guides,
                sermon series books, and church publications in one place.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-3">
                <a
                  href={getMainSiteUrl("/sermons")}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] bg-[#7e331d] px-5 py-3 text-[14px] font-semibold text-white transition hover:bg-[#682816]"
                >
                  <Headphones className="size-4" />
                  <span>Explore Sermons</span>
                </a>
                <a
                  href={getMainSiteUrl("/contact?topic=General+Inquiry")}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] border border-[#dbc1ba] bg-white px-5 py-3 text-[14px] font-semibold text-[#221a17] transition hover:bg-[#feede9]"
                >
                  <span>Inquire About Books</span>
                  <ArrowRight className="size-4" />
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 py-14 sm:px-8 sm:py-20 lg:px-20">
          <div className="mx-auto max-w-[1280px] flex flex-col gap-10 lg:px-16">
            <div className="border-b border-[#dbc1ba] pb-5">
              <p className="text-[12px] font-medium uppercase tracking-[1.2px] text-[#7e331d]">
                COMING SOON
              </p>
              <h2 className="mt-1 font-display text-[30px] leading-[34px] sm:text-[38px] sm:leading-[42px] uppercase text-[#221a17]">
                WHAT TO EXPECT
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <article className="rounded-[8px] border border-[#dbc1ba] bg-white p-6 sm:p-8 flex flex-col gap-3">
                <div className="flex size-10 items-center justify-center rounded-[4px] bg-[#fff1ed] text-[#7e331d]">
                  <BookOpen className="size-5" />
                </div>
                <h3 className="font-display text-[22px] uppercase text-[#221a17]">
                  BIBLES &amp; COMMENTARIES
                </h3>
                <p className="text-[14px] leading-[22px] text-[#55433e]">
                  Study Bibles, concordances, and trusted commentaries curated by our pastoral team
                  for personal devotion and small groups.
                </p>
              </article>

              <article className="rounded-[8px] border border-[#dbc1ba] bg-white p-6 sm:p-8 flex flex-col gap-3">
                <div className="flex size-10 items-center justify-center rounded-[4px] bg-[#fff1ed] text-[#7e331d]">
                  <Headphones className="size-5" />
                </div>
                <h3 className="font-display text-[22px] uppercase text-[#221a17]">
                  TEACHING &amp; DEVOTIONALS
                </h3>
                <p className="text-[14px] leading-[22px] text-[#55433e]">
                  Companion reading guides, hymnals, and Christian living books supporting our
                  Sunday worship and midweek studies.
                </p>
              </article>

              <article className="rounded-[8px] border border-[#dbc1ba] bg-white p-6 sm:p-8 flex flex-col gap-3">
                <div className="flex size-10 items-center justify-center rounded-[4px] bg-[#fff1ed] text-[#7e331d]">
                  <Mail className="size-5" />
                </div>
                <h3 className="font-display text-[22px] uppercase text-[#221a17]">
                  REQUEST A TITLE
                </h3>
                <p className="text-[14px] leading-[22px] text-[#55433e]">
                  Looking for a specific book or church resource today? Reach our office at{" "}
                  <a href={`mailto:${email}`} className="font-semibold text-[#7e331d] underline">
                    {email}
                  </a>
                  .
                </p>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#55433e] bg-[#140c0a] px-5 py-8 text-[#dbc1ba] sm:px-8 lg:px-20">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 text-[13px] lg:px-16">
          <span>{address}</span>
          <div className="flex items-center gap-5">
            <a href={getMainSiteUrl("/")} className="hover:text-[#feede9]">
              Church Website
            </a>
            <a href={getMainSiteUrl("/contact")} className="hover:text-[#feede9]">
              Contact Us
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
