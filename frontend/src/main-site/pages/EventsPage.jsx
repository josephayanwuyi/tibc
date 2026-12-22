import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Search } from "lucide-react";
import { apiRequest } from "../../shared/lib/api";
import { useSiteContent } from "../../shared/context/SiteContext";
import Navbar from "../components/Navbar";
import GiveBanner from "../components/GiveBanner";
import Footer from "../components/Footer";
import { EmptyState, LoadingSpinner, StatusBanner } from "../../shared/components/UIPrimitives";
import eventFallbackImg from "../../shared/assets/91e835c090bd4606.png";

const CATEGORIES = ["All Events", "Worship", "Fellowship", "Choir & Music", "Outreach"];

function formatEventDateTime(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const datePart = d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const timePart = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${datePart} · ${timePart}`;
}

function formatCompactDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const datePart = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const timePart = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${datePart} · ${timePart}`;
}

export default function EventsPage() {
  const { service_schedules: schedules } = useSiteContent();
  const [events, setEvents] = useState([]);
  const [featured, setFeatured] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [category, setCategory] = useState("All Events");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/events/?featured=true")
      .then((res) => {
        const first = res?.results?.[0] || null;
        if (first) setFeatured(first);
        else {
          return apiRequest("/events/?page_size=1").then((allRes) => {
            setFeatured(allRes?.results?.[0] || null);
          });
        }
      })
      .catch(() => {});

    apiRequest("/announcements/")
      .then((res) => setAnnouncements(Array.isArray(res) ? res : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setSearchQuery(searchInput.trim()), 250);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    params.set("page_size", "30");
    if (category !== "All Events") params.set("category", category);
    if (searchQuery) params.set("search", searchQuery);

    apiRequest(`/events/?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setEvents(res?.results || []);
        setError("");
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load events.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col bg-[#fff8f6] text-[#221a17]">
      <Navbar />

      <main className="flex-1">
        {/* Dark Header + Featured Gathering */}
        <section className="bg-[#140c0a] px-5 pb-16 pt-12 sm:px-8 lg:px-20 lg:pb-20 lg:pt-16">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-10 lg:px-16">
            <div className="grid grid-cols-1 items-end gap-6 border-b border-[#55433e] pb-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-[12px] font-medium uppercase tracking-[1.2px] text-[#ffb5a0]">
                  COMMUNITY &amp; CALENDAR
                </p>
                <h1 className="mt-2 font-display text-[40px] leading-[44px] sm:text-[56px] sm:leading-[60px] uppercase text-[#feede9]">
                  EVENTS &amp; GATHERINGS
                </h1>
              </div>
              <p className="lg:col-span-5 text-[16px] leading-[25px] text-[#dbc1ba]">
                You won't want to miss any of our lovely service.
              </p>
            </div>

            {featured && (
              <article className="grid grid-cols-1 overflow-hidden rounded-[8px] border border-[#55433e] bg-[#261e1b] lg:grid-cols-12">
                <div className="lg:col-span-7 min-h-[260px] bg-[#1b1412]">
                  <img
                    src={featured.image_url || eventFallbackImg}
                    alt={featured.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="lg:col-span-5 flex flex-col justify-between gap-6 p-6 sm:p-8">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <span className="rounded-[4px] bg-[#7e331d] px-2.5 py-1 text-[12px] font-medium text-[#feede9]">
                        Featured Gathering
                      </span>
                      <span className="text-[12px] text-[#dbc1ba]">
                        {formatEventDateTime(featured.event_date)}
                      </span>
                    </div>
                    <h2 className="font-display text-[30px] leading-[34px] uppercase text-[#feede9]">
                      {featured.title}
                    </h2>
                    <p className="text-[15px] leading-[23px] text-[#dbc1ba]">
                      {featured.summary || featured.description}
                    </p>
                    <div className="border-t border-[#55433e] pt-3 text-[13px] text-[#feede9]">
                      <p className="font-semibold">
                        {featured.venue}
                        {featured.address ? ` · ${featured.address}` : ""}
                      </p>
                      <p className="mt-1 text-[#dbc1ba]">{featured.admission_note}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Link
                      to={`/events/${featured.slug}`}
                      className="inline-flex items-center gap-2 rounded-[4px] bg-white px-5 py-2.5 text-[14px] font-semibold text-[#221a17] hover:bg-[#feede9]"
                    >
                      <Calendar className="size-4 text-[#7e331d]" />
                      <span>View Details &amp; RSVP</span>
                    </Link>
                    <a
                      href="#upcoming-calendar"
                      className="inline-flex items-center rounded-[4px] border border-[#55433e] px-5 py-2.5 text-[14px] font-semibold text-[#feede9] hover:bg-[#140c0a]"
                    >
                      Browse Full Calendar
                    </a>
                  </div>
                </div>
              </article>
            )}
          </div>
        </section>

        {/* Filter Chips & Upcoming Calendar Grid */}
        <section id="upcoming-calendar" className="bg-[#fff8f6] px-5 py-14 sm:px-8 lg:px-20 lg:py-20">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-10 lg:px-16">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-[4px] border px-4 py-2 text-[13px] font-semibold transition ${
                        active
                          ? "border-[#7e331d] bg-[#7e331d] text-white"
                          : "border-[#dbc1ba] bg-white text-[#221a17] hover:bg-[#fff1ed]"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full max-w-[340px]">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#55433e]" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search gatherings or locations..."
                  className="w-full rounded-[4px] border border-[#dbc1ba] bg-white py-2.5 pl-10 pr-4 text-[14px] text-[#221a17] placeholder:text-[#55433e]/60 focus:border-[#7e331d] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#dbc1ba] pb-4">
              <h2 className="font-display text-[32px] uppercase text-[#221a17]">
                UPCOMING CALENDAR
              </h2>
              <span className="text-[13px] text-[#55433e]">
                Showing {events.length} upcoming gathering{events.length === 1 ? "" : "s"}
              </span>
            </div>

            {error && <StatusBanner message={error} />}

            {loading ? (
              <LoadingSpinner label="Loading events..." />
            ) : events.length === 0 ? (
              <EmptyState
                title="No Matching Events"
                description="Try selecting another category or clearing your search filter."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setCategory("All Events");
                      setSearchInput("");
                      setSearchQuery("");
                    }}
                    className="rounded-[4px] bg-[#7e331d] px-4 py-2 text-[14px] font-semibold text-white"
                  >
                    Show All Events
                  </button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {events.map((ev) => (
                  <article
                    key={ev.id}
                    className="flex flex-col overflow-hidden rounded-[8px] border border-[#dbc1ba] bg-white transition hover:border-[#7e331d]"
                  >
                    <Link to={`/events/${ev.slug}`} className="block aspect-[16/10] bg-[#fbeae6]">
                      <img
                        src={ev.image_url || eventFallbackImg}
                        alt={ev.title}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-[4px] bg-[#c3e7db] px-2.5 py-0.5 text-[11px] font-semibold text-[#48695f]">
                            {ev.category}
                          </span>
                          <span className="text-[12px] text-[#55433e]">
                            {formatCompactDate(ev.event_date)}
                          </span>
                        </div>
                        <h3 className="font-display text-[22px] leading-[26px] uppercase text-[#221a17]">
                          <Link to={`/events/${ev.slug}`} className="hover:text-[#7e331d]">
                            {ev.title}
                          </Link>
                        </h3>
                        <p className="text-[14px] leading-[21px] text-[#55433e] line-clamp-3">
                          {ev.summary || ev.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between border-t border-[#dbc1ba] pt-3 text-[13px]">
                        <span className="font-medium text-[#55433e]">{ev.venue}</span>
                        <Link
                          to={`/events/${ev.slug}`}
                          className="font-semibold text-[#7e331d] hover:underline"
                        >
                          Details →
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Weekly Rhythm & Announcements Split Band */}
        <section className="bg-[#fbeae6]/50 px-5 py-14 sm:px-8 lg:px-20 lg:py-20">
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 lg:grid-cols-2 lg:px-16">
            <div>
              <p className="text-[12px] font-medium uppercase tracking-[1.2px] text-[#7e331d]">
                WEEKLY RHYTHM
              </p>
              <h2 className="mt-1 font-display text-[32px] uppercase text-[#221a17]">
                REGULAR GATHERINGS
              </h2>
              <div className="mt-5 divide-y divide-[#dbc1ba] rounded-[8px] border border-[#dbc1ba] bg-white">
                {schedules.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-4 p-5">
                    <div>
                      <h3 className="font-display text-[18px] uppercase text-[#221a17]">{s.title}</h3>
                      <p className="mt-0.5 text-[13px] text-[#55433e]">{s.location}</p>
                    </div>
                    <span className="shrink-0 text-[13px] font-semibold text-[#7e331d]">
                      {s.day_time}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[12px] font-medium uppercase tracking-[1.2px] text-[#7e331d]">
                CHURCH NOTICES
              </p>
              <h2 className="mt-1 font-display text-[32px] uppercase text-[#221a17]">
                ANNOUNCEMENTS
              </h2>
              <div className="mt-5 flex flex-col gap-4">
                {announcements.length === 0 ? (
                  <EmptyState
                    title="No Active Notices"
                    description="Parish announcements will appear here when published."
                  />
                ) : (
                  announcements.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-[8px] border border-[#dbc1ba] bg-white p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#7e331d]">
                          {item.badge_label || "PARISH NOTICE"}
                        </span>
                        {item.date_range_label && (
                          <span className="text-[12px] text-[#55433e]">{item.date_range_label}</span>
                        )}
                      </div>
                      <h3 className="mt-1.5 font-display text-[20px] uppercase text-[#221a17]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-[14px] leading-[22px] text-[#55433e]">{item.body}</p>
                    </article>
                  ))
                )}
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
