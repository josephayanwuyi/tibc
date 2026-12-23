import { Link } from "react-router-dom";
import { useSiteContent } from "../../shared/context/SiteContext";
import Navbar from "../components/Navbar";
import GiveBanner from "../components/GiveBanner";
import Footer from "../components/Footer";
import { LoadingSpinner } from "../../shared/components/UIPrimitives";
import churchExteriorImg from "../../shared/assets/fc36470f054f0716.png";
import arrowRightDark from "../../shared/assets/8ae831d55945fb81.svg";

export default function AboutPage() {
  const { site_settings: settings, pastors, loading } = useSiteContent();

  const milestones = settings?.history_milestones || [];
  const beliefs = settings?.beliefs || [];
  const values = settings?.values || [];

  return (
    <div className="min-h-screen flex flex-col bg-[#fff8f6] text-[#221a17]">
      <Navbar />

      <main className="flex-1">
        {/* Dark Editorial Hero */}
        <section className="bg-[#140c0a] px-5 pb-8 pt-6 sm:px-8 lg:px-20 lg:pb-20 lg:pt-16">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-12 lg:px-16">
            <div className="grid grid-cols-1 items-end gap-3 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-8 flex flex-col gap-2">
                <p className="text-[8px] md:text-[12px] font-medium uppercase tracking-[1.2px] text-[#ffb5a0]">
                  {settings?.about_hero_eyebrow || "ABOUT TEMPLE INDEPENDENT BAPTIST CHURCH"}
                </p>
                <h1 className="font-display text-[clamp(1.6rem,5.7vw,2.5rem)] leading-[1.12] sm:text-[56px] sm:leading-[60px] uppercase text-[#feede9]">
                  {settings?.about_hero_headline ||
                    "A CHURCH WHERE EVERYBODY IS SOMEBODY AND CHRIST THE HEAD."}
                </h1>
              </div>
              <div className="lg:col-span-4">
                <p className="text-[14px] md:text-[17px] leading-[1.12] text-[#dbc1ba]">
                  {settings?.about_hero_aside ||
                    "We preach the Crucifixion, Death and Resurrection of Jesus Christ."}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-[8px] border border-[#55433e] bg-[#261e1b]">
              <div className="aspect-[1150/640] max-h-[540px] w-full">
                <img
                  src={churchExteriorImg}
                  alt="Sanctuary exterior"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Story & History */}
        <section className="bg-[#fff8f6] px-5 py-8 sm:px-8 lg:px-20 lg:py-24">
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-12 lg:grid-cols-12 lg:px-16">
            <div className="lg:col-span-5 flex flex-col gap-3 lg:grid-cols-12 lg:gap-8">
              <p className="text-[10px] md:text-[12px] font-medium uppercase tracking-[1.2px] text-[#7e331d]">
                {settings?.history_eyebrow || "OUR STORY & HISTORY"}
              </p>
              <h2 className="font-display text-[clamp(1.6rem,5.7vw,2.5rem)] leading-[1.12] sm:text-[42px] sm:leading-[46px] uppercase text-[#221a17]">
                {settings?.history_headline || "A JOURNEY OF FAITH, GROWTH AND GOD'S FAITHFULNESS."}
              </h2>
              {milestones.length > 0 && (
                <div className="mt-2 divide-y divide-[#dbc1ba] border-y border-[#dbc1ba]">
                  {milestones.map((m, idx) => (
                    <div key={idx} className="flex items-baseline gap-6 py-4">
                      <span className="font-display text-[18px] text-[#7e331d] shrink-0">{m.year}</span>
                      <span className="text-[14px] leading-[20px] text-[#55433e]">{m.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 flex flex-col gap-5 text-[16px] leading-[26px] text-[#55433e]">
              {(settings?.history_body || "")
                .split(/\r?\n+/)
                .filter(Boolean)
                .map((para, idx) => (
                  <p key={idx} className={idx === 0 ? "text-[18px] leading-[24px] text-[#221a17]" : "text-[12px] md:text-[16px] leading-[1.12] text-justify"}>
                    {para}
                  </p>
                ))}
            </div>
          </div>
        </section>

        {/* Vision & Mission Dark Band */}
        <section className="bg-[#140c0a] px-5 py-16 sm:px-8 lg:px-20 lg:py-24">
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16 lg:px-16">
            <div className="flex flex-col gap-4 border-t border-[#55433e] pt-8">
              <p className="text-[12px] font-medium uppercase tracking-[1.2px] text-[#ffb5a0]">
                OUR VISION
              </p>
              <h2 className="font-display text-[32px] leading-[36px] uppercase text-[#feede9]">
                PREACHING CHRIST, RAISING DISCIPLES, TRANSFORMING LIVES.
              </h2>
              <p className="text-[16px] leading-[25px] text-[#dbc1ba]">
                {settings?.vision_body}
              </p>
            </div>
            <div className="flex flex-col gap-4 border-t border-[#55433e] pt-8">
              <p className="text-[12px] font-medium uppercase tracking-[1.2px] text-[#ffb5a0]">
                OUR MISSION
              </p>
              <h2 className="font-display text-[32px] leading-[36px] uppercase text-[#feede9]">
                SPREAD THE GOSPEL, BUILD LIVES, NURTURE FAITH.
              </h2>
              <p className="text-[16px] leading-[25px] text-[#dbc1ba]">
                {settings?.mission_body}
              </p>
            </div>
          </div>
        </section>

        {/* What We Believe */}
        <section className="bg-[#fff8f6] px-5 py-16 sm:px-8 lg:px-20 lg:py-24">
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-12 lg:grid-cols-12 lg:px-16">
            <div className="lg:col-span-4 flex flex-col gap-3">
              <p className="text-[12px] font-medium uppercase tracking-[1.2px] text-[#7e331d]">
                STATEMENT OF FAITH
              </p>
              <h2 className="font-display text-[36px] leading-[40px] uppercase text-[#221a17]">
                WHAT WE BELIEVE.
              </h2>
              <p className="text-[15px] leading-[24px] text-[#55433e]">
                We preach the Crucifixion, Death and Resurrection of Jesus Christ.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#dbc1ba] border-y border-[#dbc1ba]">
              {beliefs.map((item, idx) => (
                <div key={idx} className="py-6">
                  <h3 className="font-display text-[20px] uppercase text-[#221a17]">{item.title}</h3>
                  <p className="mt-2 text-[15px] leading-[24px] text-[#55433e]">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Four Commitments */}
        <section className="bg-[#fbeae6]/50 px-5 py-16 sm:px-8 lg:px-20 lg:py-24">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-10 lg:px-16">
            <div className="flex flex-col gap-2">
              <p className="text-[12px] font-medium uppercase tracking-[1.2px] text-[#7e331d]">
                OUR VALUES
              </p>
              <h2 className="font-display text-[36px] leading-[40px] uppercase text-[#221a17]">
                FOUR COMMITMENTS THAT SHAPE OUR LIFE.
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {values.map((val, idx) => (
                <div
                  key={idx}
                  className="rounded-[8px] border border-[#dbc1ba] bg-white p-8"
                >
                  <h3 className="font-display text-[22px] uppercase text-[#221a17]">{val.title}</h3>
                  <p className="mt-3 text-[15px] leading-[24px] text-[#55433e]">{val.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Meet Our Pastors */}
        <section className="bg-[#140c0a] px-5 py-16 sm:px-8 lg:px-20 lg:py-24">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-12 lg:px-16">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#55433e] pb-6">
              <div>
                <p className="text-[12px] font-medium uppercase tracking-[1.2px] text-[#ffb5a0]">
                  PASTORAL LEADERSHIP
                </p>
                <h2 className="mt-1 font-display text-[36px] leading-[40px] uppercase text-[#feede9]">
                  MEET OUR PASTORS
                </h2>
              </div>
              <p className="max-w-[360px] text-[15px] leading-[22px] text-[#dbc1ba]">
                Our congregation is shepherded by a collaborative team of pastors and deacons.
              </p>
            </div>

            {loading ? (
              <LoadingSpinner dark label="Loading pastoral team..." />
            ) : (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                {pastors.map((pastor) => (
                  <article
                    key={pastor.id}
                    className="flex flex-col sm:flex-row gap-4 sm:gap-6 rounded-[8px] border border-[#55433e] bg-[#261e1b] p-5 sm:p-6"
                  >
                    <div className="mx-auto aspect-[4/5] w-full max-w-[240px] shrink-0 overflow-hidden rounded-[6px] border border-[#55433e] bg-[#140c0a] flex items-center justify-center sm:h-[180px] sm:w-[150px]">
                      {pastor.photo_url ? (
                        <img
                          src={pastor.photo_url}
                          alt={pastor.name}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <span className="font-display text-[32px] text-[#ffb5a0]">
                          {pastor.name
                            .split(" ")
                            .slice(-2)
                            .map((w) => w[0])
                            .join("")}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-[#ffb5a0]">
                        {pastor.role}
                      </p>
                      <h3 className="font-display text-[24px] uppercase text-[#feede9]">
                        {pastor.name}
                      </h3>
                      <p className="text-[14px] leading-[22px] text-[#dbc1ba]">{pastor.bio}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Visit This Sunday Banner */}
            <div className="rounded-[8px] border border-[#55433e] bg-[#261e1b] p-5 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
              <div className="max-w-[560px]">
                <p className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[1.1px] sm:tracking-[1.2px] text-[#ffb5a0]">
                  VISIT THIS SUNDAY
                </p>
                <h3 className="mt-1 font-display text-[clamp(1.6rem,6.8vw,2rem)] leading-[1.1] sm:text-[32px] uppercase text-white">
                  COME WORSHIP WITH US THIS SUNDAY.
                </h3>
                <p className="mt-1.5 sm:mt-2 text-[14px] leading-[22px] sm:text-[15px] sm:leading-[24px] text-[#dbc1ba]">
                  Service on {settings?.sunday_service_times || "Sundays · 9:00"} at{" "}
                  {settings?.sanctuary_address || "No. 2 Papa Alapo, Ogbomoso"}
                </p>
              </div>
              <div className="flex w-full items-center gap-2.5 sm:w-auto sm:gap-3">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[44px] flex-1 sm:flex-none items-center justify-center gap-1.5 sm:gap-2 rounded-[4px] bg-white px-3 py-2.5 sm:px-5 sm:py-3 text-[13px] sm:text-[14px] font-semibold text-[#221a17] hover:bg-[#feede9] whitespace-nowrap"
                >
                  <span>Plan Your Visit</span>
                  <img src={arrowRightDark} alt="" className="size-3.5 sm:size-4 shrink-0" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex min-h-[44px] flex-1 sm:flex-none items-center justify-center rounded-[4px] border border-[#dbc1ba] px-3 py-2.5 sm:px-5 sm:py-3 text-[13px] sm:text-[14px] font-semibold text-white hover:bg-white/10 whitespace-nowrap"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </section>

        <GiveBanner />
      </main>

      <Footer />
    </div>
  );
}
