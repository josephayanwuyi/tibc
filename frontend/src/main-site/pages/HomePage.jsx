import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../shared/lib/api";
import { useSiteContent } from "../../shared/context/SiteContext";
import Navbar from "../components/Navbar";
import GiveBanner from "../components/GiveBanner";
import Footer from "../components/Footer";
import { EmptyState, LoadingSpinner, StatusBanner } from "../../shared/components/UIPrimitives";

import heroSanctuaryImg from "../../shared/assets/7d66550532f0fe64.png";
import welcomeFoyerImg from "../../shared/assets/18f40310d8e1fade.png";
import welcomeFoyerImg2 from "../../shared/assets/18f40310d8e1fade2.png";
import featuredSermonFallbackImg from "../../shared/assets/b9d5c538ecbbbe91.png";
import eventFallbackImg from "../../shared/assets/91e835c090bd4606.png";
import playArrowDark from "../../shared/assets/891e93ed25656beb.svg";
import arrowDownLight from "../../shared/assets/1312b5a6dfcb582b.svg";
import arrowRightTerracotta from "../../shared/assets/d365d8f50c3a849f.svg";
import arrowRightLight from "../../shared/assets/41d06b6581be8e19.svg";
import watchWhiteIcon from "../../shared/assets/3d0493e1d18bba6d.svg";
import playWhiteIcon from "../../shared/assets/b40319e72cb26488.svg";
import playTerracottaIcon from "../../shared/assets/e111478e154ad781.svg";
import arrowRightCream from "../../shared/assets/9c5133d9c08152d7.svg";
import arrowRightDark from "../../shared/assets/8ae831d55945fb81.svg";

function formatShortDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatEventDateTime(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const datePart = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const timePart = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${datePart} · ${timePart}`;
}

export default function HomePage() {
  const { site_settings: contextSettings } = useSiteContent();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/homepage/")
      .then((res) => {
        if (active) {
          setData(res);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load homepage content.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const settings = data?.site_settings || contextSettings || {};
  const schedules = data?.service_schedules || [];
  const featuredSermon = data?.featured_sermon;
  const recentSermons = data?.recent_sermons || [];
  const upcomingEvents = data?.upcoming_events || [];
  const announcements = data?.announcements || [];

  return (
    <div className="min-h-screen flex flex-col bg-[#fff8f6] text-[#221a17]">
      <Navbar />

      <main className="flex-1">
        {/* Section 1: Full-Bleed Atmospheric Hero */}
        <section className="relative flex min-h-[460px] sm:min-h-[560px] lg:min-h-[680px] items-end overflow-hidden bg-[#140c0a] px-4 sm:px-8 lg:px-20 pt-20 sm:pt-28 lg:pt-44">
          <img
            src={heroSanctuaryImg}
            alt="Sunlight streaming through sanctuary arched windows"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#000000e6] via-[#000000a6] to-[#00000059]" />

          <div className="relative mx-auto flex w-full max-w-[1280px] flex-col gap-6 sm:gap-8 lg:gap-10 pb-8 pt-8 sm:pb-12 sm:pt-14 lg:px-16 lg:pb-14 lg:pt-16">
            <div className="flex max-w-[768px] flex-col gap-2.5 sm:gap-4">
              <p className="text-[8px] md:text-[12px] font-medium uppercase leading-[16px] tracking-[0.9px] sm:tracking-[1.2px] text-[#feede9]">
                {settings.hero_eyebrow || "SUNDAYS AT 9:30 AM · PAPA ALAPO, OGBOMOSO."}
              </p>
              <h1 className="font-display text-[clamp(1.6rem,5.7vw,2.5rem)] leading-[1.12] sm:text-[56px] sm:leading-[60px] uppercase tracking-[0.3px] sm:tracking-[0.5px] text-white break-words">
                {settings.hero_headline_prefix || "A CHURCH WHERE"}{" "}
                <span className="text-[#ffb5a0]">
                  {settings.hero_headline_highlight || "EVERYBODY IS SOMEBODY"}
                </span>{" "}
                {settings.hero_headline_suffix || "AND CHRIST THE HEAD."}
              </h1>
              <p className="max-w-[680px] text-[12px] md:text-[16px] leading-[14px] sm:text-[16px] sm:leading-[24px] text-[#feede9] italic">
                {settings.hero_subtitle ||
                  "All worshippers especially those worshipping with us for the first time, (our guest) are welcome to the church."}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 pt-2">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-[#7e331d] px-4 py-2.5 sm:px-6 sm:py-3 text-[13px] sm:text-[14px] font-semibold tracking-[0.25px] text-white transition hover:bg-[#682816] whitespace-nowrap"
                >
                  JOIN US NOW
                </Link>
                <Link
                  to={featuredSermon ? `/sermons/${featuredSermon.slug}` : "/sermons"}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] border border-[#dbc1ba] bg-white px-4 py-2.5 sm:px-6 sm:py-3 text-[13px] sm:text-[14px] font-semibold tracking-[0.25px] text-[#221a17] transition hover:bg-[#feede9] whitespace-nowrap"
                >
                  <img src={playArrowDark} alt="" className="size-4 sm:size-[18px] shrink-0" />
                  <span>Watch Latest Sermon</span>
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 border-t border-white/15 pt-3 sm:pt-4">
              <p className="text-[12px] sm:text-[14px] text-[#feede9]">
                {settings.short_footer_label || "© 2026 TIBC - No. 2 Papa Alapo, Ogbomoso."}
              </p>
              <a
                href="#service-schedules"
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.4px] text-[#feede9] hover:text-[#ffb5a0] whitespace-nowrap"
              >
                <span>Service Times</span>
                <img src={arrowDownLight} alt="" className="size-4" />
              </a>
            </div>
          </div>
        </section>

        {error && (
          <div className="mx-auto max-w-[1280px] px-6 pt-6 lg:px-16">
            <StatusBanner message={error} />
          </div>
        )}

        {/* Section 2: Editorial Welcome & Identity Section */}
        <section className="bg-[#fff8f6] px-4 py-10 sm:px-8 sm:py-16 lg:px-20 lg:py-24">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-10 sm:gap-14 lg:gap-16 lg:px-16">
            <div className="grid grid-cols-1 items-center gap-6 sm:gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6 flex flex-col gap-1.5 sm:gap-2">
                <p className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[1px] sm:tracking-[1.2px] text-[#7e331d]">
                  {settings.welcome_eyebrow || "WELCOME TO TIBC, OGBOMOSO"}
                </p>
                <h2 className="font-display text-[clamp(1.6rem,6.5vw,2.25rem)] leading-[1.1] sm:text-[42px] sm:leading-[48px] uppercase text-[#221a17] break-words">
                  {settings.welcome_headline || "A CHURCH WHERE EVERYBODY IS SOMEBODY AND CHRIST THE HEAD."}
                </h2>
              </div>
              <div className="lg:col-span-6 overflow-hidden rounded-[8px] border border-[#dbc1ba] bg-[#fff1ed]">
                <div className="aspect-[4/3] w-full">
                  <img
                    src={welcomeFoyerImg2}
                    alt="Church members greeting one another"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5 flex flex-col gap-2 sm:gap-3">
                <p className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[1.2px] text-[#44655b]">
                  OUR VISION &amp; MISSION
                </p>
                <h3 className="font-display text-[22px] leading-[27px] sm:text-[28px] sm:leading-[32px] uppercase text-[#221a17]">
                  {settings.vision_title ||
                    "A COMMUNITY SHAPED BY GRACE, TABLE FELLOWSHIP, AND QUIET SERVICE."}
                </h3>
              </div>
              <div className="lg:col-span-7 flex flex-col gap-3 sm:gap-4">
                <p className="text-[15px] leading-[24px] sm:text-[17px] sm:leading-[27px] text-[#55433e] text-left sm:text-justify">
                  {settings.vision_body}
                </p>
                <p className="text-[15px] leading-[24px] sm:text-[16px] sm:leading-[25px] text-[#55433e] text-left sm:text-justify">
                  {settings.mission_body}
                </p>
                <div className="pt-1 sm:pt-2">
                  <Link
                    to="/about" 
                    className="inline-flex items-center gap-2 text-[14px] font-semibold tracking-[0.25px] text-[#7e331d] underline underline-offset-4 hover:text-[#682816]"
                  >
                    <span>Learn more about us</span>
                    <img src={arrowRightTerracotta} alt="" className="size-[18px]" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Dark Contrast 3-Card Service & Connect Band */}
        <section id="service-schedules" className="bg-[#140c0a] px-4 py-12 sm:px-8 sm:py-16 lg:px-[144px] lg:py-24">
          <div className="mx-auto max-w-[1152px]">
            {loading && schedules.length === 0 ? (
              <LoadingSpinner dark label="Loading service times..." />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:gap-8 md:grid-cols-3">
                {schedules.map((card, idx) => {
                  const isTerracottaCta = idx === 2 || card.cta_label?.toLowerCase() === "watch";
                  return (
                    <article
                      key={card.id}
                      className="flex flex-col justify-between gap-6 sm:gap-8 rounded-[8px] bg-white p-6 sm:p-8"
                    >
                      <div className="flex flex-col gap-4">
                        <div className="flex size-10 items-center justify-center rounded-[4px] bg-[#fff1ed] text-[#7e331d]">
                          <span className="material-symbols-outlined">{card.icon_name || "church"}</span>
                        </div>
                        <h2 className="font-display text-[22px] leading-[28px] uppercase text-[#221a17]">
                          {card.title}
                        </h2>
                        <p className="text-[16px] leading-[24px] text-[#55433e]">{card.description}</p>
                        {card.location && idx === 0 && (
                          <p className="text-[14px] font-semibold leading-[20px] text-[#221a17]">
                            {card.location}
                          </p>
                        )}
                      </div>
                      <div>
                        <Link
                          to={card.cta_link || "/contact"}
                          className={`inline-flex items-center gap-2 rounded-[4px] px-5 py-2.5 text-[14px] font-semibold tracking-[0.25px] transition ${
                            isTerracottaCta
                              ? "bg-[#7e331d] text-white hover:bg-[#682816]"
                              : "bg-[#140c0a] text-[#feede9] hover:bg-[#261e1b]"
                          }`}
                        >
                          <span>{card.cta_label || "Learn More"}</span>
                          <img
                            src={isTerracottaCta ? watchWhiteIcon : arrowRightLight}
                            alt=""
                            className="size-4"
                          />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Section 4: Editorial Sermons Section */}
        <section className="bg-[#fff8f6] px-4 py-12 sm:px-8 sm:py-16 lg:px-20 lg:py-24">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-8 sm:gap-12 lg:px-16">
            <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4 border-b border-[#dbc1ba] pb-5 sm:pb-6">
              <div className="max-w-[576px] flex flex-col gap-1.5 sm:gap-2">
                <h2 className="font-display text-[32px] leading-[36px] sm:text-[44px] sm:leading-[48px] uppercase text-[#221a17]">
                  SERMONS
                </h2>
                <p className="text-[15px] leading-[22px] sm:text-[16px] sm:leading-[24px] text-[#55433e]">
                  Each message is rooted in scripture and crafted to equip our soul in this heavenly journey.
                </p>
              </div>
              <Link
                to="/sermons"
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold tracking-[0.25px] text-[#7e331d] underline underline-offset-4 hover:text-[#682816]"
              >
                <span>View all sermons</span>
                <img src={arrowRightTerracotta} alt="" className="size-[18px]" />
              </Link>
            </div>

            {loading ? (
              <LoadingSpinner label="Loading latest sermons..." />
            ) : !featuredSermon ? (
              <EmptyState
                title="No Sermons Published Yet"
                description="Recent messages will appear here once published by the parish team."
              />
            ) : (
              <>
                {/* Featured Sermon Card */}
                <article className="grid grid-cols-1 overflow-hidden rounded-[8px] border border-[#dbc1ba] bg-white lg:grid-cols-12">
                  <div className="lg:col-span-6 bg-[#fbeae6] aspect-[16/10] lg:aspect-auto lg:min-h-[260px]">
                    <img
                      src={featuredSermon.resolved_thumbnail_url || featuredSermonFallbackImg}
                      alt={featuredSermon.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="lg:col-span-6 flex flex-col justify-between gap-6 sm:gap-8 p-5 sm:p-8">
                    <div className="flex flex-col gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-[4px] bg-[#c3e7db] px-2.5 py-1 text-[12px] font-medium tracking-[0.5px] text-[#48695f]">
                          Featured Sermon
                        </span>
                        <span className="text-[12px] font-medium tracking-[0.5px] text-[#55433e]">
                          {formatShortDate(featuredSermon.sermon_date)}
                        </span>
                      </div>
                      <h3 className="font-display text-[26px] leading-[30px] sm:text-[28px] sm:leading-[32px] uppercase text-[#221a17]">
                        {featuredSermon.title}
                      </h3>
                      <p className="text-[14px] text-[#55433e]">
                        {featuredSermon.preacher}
                        {featuredSermon.series ? ` · Series: ${featuredSermon.series}` : ""}
                      </p>
                      <p className="text-[16px] leading-[24px] text-[#55433e]">
                        {featuredSermon.summary}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#dbc1ba] pt-4">
                      <Link
                        to={`/sermons/${featuredSermon.slug}`}
                        className="inline-flex items-center gap-2 rounded-[4px] bg-[#7e331d] px-5 py-2.5 text-[14px] font-semibold tracking-[0.25px] text-white hover:bg-[#682816]"
                      >
                        <img src={playWhiteIcon} alt="" className="size-[18px]" />
                        <span>Watch Sermon</span>
                      </Link>
                      <span className="text-[12px] font-medium tracking-[0.5px] text-[#55433e]">
                        {featuredSermon.duration_label || "38 min"} · YouTube
                      </span>
                    </div>
                  </div>
                </article>

                {/* Editorial Sermon Rows */}
                {recentSermons.length > 0 && (
                  <div className="border-t border-[#dbc1ba] divide-y divide-[#dbc1ba]">
                    {recentSermons.map((sermon) => (
                      <article
                        key={sermon.id}
                        className="grid grid-cols-1 gap-4 py-8 lg:grid-cols-12 lg:gap-6"
                      >
                        <div className="lg:col-span-5 pt-1">
                          <span className="text-[12px] font-medium tracking-[0.5px] text-[#55433e]">
                            {formatShortDate(sermon.sermon_date)}
                          </span>
                        </div>
                        <div className="lg:col-span-7 flex flex-col gap-3">
                          <h3 className="font-display text-[22px] leading-[28px] uppercase text-[#221a17]">
                            {sermon.title} | {sermon.preacher}
                          </h3>
                          <p className="text-[16px] leading-[24px] text-[#55433e]">{sermon.summary}</p>
                          <div>
                            <Link
                              to={`/sermons/${sermon.slug}`}
                              className="inline-flex items-center gap-1.5 text-[14px] font-semibold tracking-[0.25px] text-[#7e331d] hover:text-[#682816]"
                            >
                              <img src={playTerracottaIcon} alt="" className="size-4" />
                              <span>Watch</span>
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Section 5: Upcoming Events & Announcements */}
        <section className="bg-[#140c0a] px-4 py-12 sm:px-8 sm:py-16 lg:px-20 lg:py-24">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-8 sm:gap-12 lg:px-16">
            <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4 border-b border-[#55433e] pb-5 sm:pb-6">
              <div className="max-w-[576px] flex flex-col gap-1.5 sm:gap-2">
                <h2 className="font-display text-[32px] leading-[36px] sm:text-[44px] sm:leading-[48px] uppercase text-[#feede9]">
                  UPCOMING EVENTS
                </h2>
                <p className="text-[15px] leading-[22px] sm:text-[16px] sm:leading-[24px] text-[#dbc1ba]">
                  Check this for the latest events happening in our church.
                </p>
              </div>
              <Link
                to="/events"
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold tracking-[0.25px] text-[#feede9] underline underline-offset-4 hover:text-[#ffb5a0]"
              >
                <span>View Full Calendar</span>
                <img src={arrowRightCream} alt="" className="size-[18px]" />
              </Link>
            </div>

            {loading ? (
              <LoadingSpinner dark label="Loading upcoming events..." />
            ) : upcomingEvents.length === 0 ? (
              <EmptyState
                dark
                title="No Upcoming Events"
                description="Check back soon for our next church gatherings and services."
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:gap-8 md:grid-cols-3">
                {upcomingEvents.map((ev) => (
                  <Link
                    key={ev.id}
                    to={`/events/${ev.slug}`}
                    className="group flex flex-col overflow-hidden rounded-[8px] border border-[#55433e] bg-[#261e1b] transition hover:border-[#ffb5a0]"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#1b1412]">
                      <img
                        src={ev.image_url || eventFallbackImg}
                        alt={ev.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
                      <div className="flex flex-col gap-2">
                        <span className="text-[12px] font-medium tracking-[0.5px] text-[#ffb5a0]">
                          {formatEventDateTime(ev.event_date)}
                        </span>
                        <h3 className="font-display text-[22px] leading-[28px] uppercase text-[#feede9]">
                          {ev.title}
                        </h3>
                        <p className="text-[14px] leading-[20px] text-[#dbc1ba] line-clamp-3">
                          {ev.summary || ev.description}
                        </p>
                      </div>
                      <span className="text-[12px] font-semibold tracking-[0.4px] text-[#feede9] underline underline-offset-4 group-hover:text-[#ffb5a0]">
                        View Event
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Published Parish Announcements strip */}
            {announcements.length > 0 && (
              <div className="rounded-[8px] border border-[#55433e] bg-[#261e1b] p-5 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#55433e]">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[1.2px] text-[#ffb5a0]">
                      CHURCH NOTICES
                    </p>
                    <h3 className="font-display text-[24px] uppercase text-[#feede9]">
                      LATEST ANNOUNCEMENTS
                    </h3>
                  </div>
                  <Link to="/events" className="text-[13px] font-semibold text-[#ffb5a0] hover:underline">
                    See all notices →
                  </Link>
                </div>
                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {announcements.slice(0, 2).map((item) => (
                    <div key={item.id} className="rounded-[6px] border border-[#55433e] bg-[#140c0a] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-[4px] bg-[#7e331d]/30 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.6px] text-[#ffb5a0]">
                          {item.badge_label || "NOTICE"}
                        </span>
                        {item.date_range_label && (
                          <span className="text-[12px] text-[#dbc1ba]">{item.date_range_label}</span>
                        )}
                      </div>
                      <h4 className="mt-2 font-display text-[18px] uppercase text-[#feede9]">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-[14px] leading-[20px] text-[#dbc1ba]">{item.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Section 6: Framed Photographic Visit CTA Banner */}
        <section className="bg-[#140c0a] px-4 pb-12 sm:px-8 sm:pb-16 lg:px-[144px] lg:pb-24">
          <div className="relative mx-auto max-w-[1152px] overflow-hidden rounded-[8px] border border-[#55433e]">
            <img
              src={welcomeFoyerImg}
              alt="Welcoming parishioners"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#000000e6] via-[#000000bf] to-[#0000008c]" />

            <div className="relative flex flex-col items-start justify-between gap-5 p-5 sm:gap-8 sm:p-10 lg:flex-row lg:items-center lg:p-12">
              <div className="max-w-[576px] flex flex-col gap-1.5 sm:gap-3">
                <p className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[1.1px] sm:tracking-[1.2px] text-[#ffb5a0]">
                  VISIT THIS SUNDAY
                </p>
                <h2 className="font-display text-[clamp(1.6rem,6.8vw,2.25rem)] leading-[1.08] sm:text-[44px] sm:leading-[48px] uppercase text-white break-words">
                  WE WOULD LOVE TO WELCOME YOU IN PERSON.
                </h2>
                <p className="text-[14px] leading-[21px] sm:text-[16px] sm:leading-[24px] text-[#feede9]">
                  Have a question or what to expect on Sunday morning? Reach out to plan your visit ahead.
                </p>
              </div>
              <div className="flex w-full items-center gap-2.5 sm:w-auto sm:gap-4">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[44px] flex-1 sm:flex-none items-center justify-center gap-1.5 sm:gap-2 rounded-[4px] bg-white px-3 py-2.5 sm:px-6 sm:py-3 text-[13px] sm:text-[14px] font-semibold tracking-[0.2px] sm:tracking-[0.25px] text-[#221a17] hover:bg-[#feede9] whitespace-nowrap"
                >
                  <span>Plan Your Visit</span>
                  <img src={arrowRightDark} alt="" className="size-3.5 sm:size-4 shrink-0" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex min-h-[44px] flex-1 sm:flex-none items-center justify-center rounded-[4px] border border-[#dbc1ba] px-3 py-2.5 sm:px-6 sm:py-3 text-[13px] sm:text-[14px] font-semibold tracking-[0.2px] sm:tracking-[0.25px] text-white hover:bg-white/10 whitespace-nowrap"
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
