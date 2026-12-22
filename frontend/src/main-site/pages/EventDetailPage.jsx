import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Download, MapPin, Users } from "lucide-react";
import { apiRequest, getApiUrl } from "../../shared/lib/api";
import Navbar from "../components/Navbar";
import GiveBanner from "../components/GiveBanner";
import Footer from "../components/Footer";
import { EmptyState, LoadingSpinner, StatusBanner } from "../../shared/components/UIPrimitives";
import eventFallbackImg from "../../shared/assets/91e835c090bd4606.png";

function formatFullDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatHeaderDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const datePart = d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const timePart = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${datePart} · ${timePart}`;
}

export default function EventDetailPage() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [guestsCount, setGuestsCount] = useState(2);
  const [needsNursery, setNeedsNursery] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [rsvpStatus, setRsvpStatus] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setRsvpStatus(null);
    apiRequest(`/events/${slug}/`)
      .then((res) => {
        if (active) {
          setEvent(res);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Event not found.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const handleRsvpSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      setRsvpStatus({ type: "error", message: "Please provide your name and email address." });
      return;
    }
    setSubmitting(true);
    setRsvpStatus(null);
    try {
      const res = await apiRequest(`/events/${event.slug}/rsvp/`, {
        method: "POST",
        body: {
          full_name: fullName.trim(),
          email: email.trim(),
          guests_count: Number(guestsCount),
          needs_nursery: needsNursery,
        },
      });
      setRsvpStatus({
        type: "success",
        message: res?.detail || "Your seat reservation has been confirmed.",
      });
      setFullName("");
      setEmail("");
      setGuestsCount(2);
      setNeedsNursery(false);
    } catch (err) {
      setRsvpStatus({ type: "error", message: err.message || "Could not submit RSVP." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fff8f6] text-[#221a17]">
      <Navbar />

      <main className="flex-1">
        {loading ? (
          <div className="bg-[#140c0a] py-20">
            <LoadingSpinner dark label="Loading event details..." />
          </div>
        ) : error || !event ? (
          <div className="mx-auto max-w-[900px] px-6 py-20">
            <StatusBanner message={error || "Event not found."} />
            <div className="mt-6">
              <EmptyState
                title="Event Unavailable"
                description="This event may have ended or been unpublished."
                action={
                  <Link
                    to="/events"
                    className="inline-flex rounded-[4px] bg-[#7e331d] px-4 py-2 text-[14px] font-semibold text-white"
                  >
                    Back to All Events
                  </Link>
                }
              />
            </div>
          </div>
        ) : (
          <>
            {/* Dark Hero Header & Gathering Details Card */}
            <section className="bg-[#140c0a] px-5 pb-16 pt-8 sm:px-8 lg:px-20">
              <div className="mx-auto flex max-w-[1280px] flex-col gap-6 lg:px-16">
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#dbc1ba] hover:text-[#feede9]"
                >
                  <ArrowLeft className="size-4" />
                  <span>Back to All Events</span>
                </Link>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-[4px] bg-[#7e331d] px-2.5 py-1 text-[12px] font-medium text-[#feede9]">
                    {event.category} Gathering
                  </span>
                  <span className="text-[13px] text-[#dbc1ba]">
                    {formatHeaderDate(event.event_date)}
                  </span>
                </div>

                <h1 className="font-display text-[40px] leading-[44px] sm:text-[56px] sm:leading-[60px] uppercase text-[#feede9]">
                  {event.title}
                </h1>

                <div className="grid grid-cols-1 gap-8 pt-2 lg:grid-cols-12">
                  <div className="lg:col-span-7 overflow-hidden rounded-[8px] border border-[#55433e] bg-[#261e1b] min-h-[280px]">
                    <img
                      src={event.image_url || eventFallbackImg}
                      alt={event.title}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <aside className="lg:col-span-5 flex flex-col justify-between gap-6 rounded-[8px] border border-[#55433e] bg-[#261e1b] p-6 sm:p-8 text-[#feede9]">
                    <div className="flex flex-col gap-5">
                      <h2 className="font-display text-[22px] uppercase border-b border-[#55433e] pb-3">
                        GATHERING DETAILS
                      </h2>
                      <div className="flex items-start gap-3">
                        <Calendar className="mt-0.5 size-4 shrink-0 text-[#ffb5a0]" />
                        <div>
                          <p className="text-[14px] font-semibold">
                            {formatFullDate(event.event_date)}
                          </p>
                          <p className="text-[13px] text-[#dbc1ba]">
                            {event.end_time_label || formatHeaderDate(event.event_date)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-[#ffb5a0]" />
                        <div>
                          <p className="text-[14px] font-semibold">{event.venue}</p>
                          {event.address && (
                            <p className="text-[13px] text-[#dbc1ba]">{event.address}</p>
                          )}
                        </div>
                      </div>
                      {event.lead_pastor && (
                        <div className="flex items-start gap-3">
                          <Users className="mt-0.5 size-4 shrink-0 text-[#ffb5a0]" />
                          <p className="text-[14px] text-[#dbc1ba]">{event.lead_pastor}</p>
                        </div>
                      )}
                      {event.admission_note && (
                        <p className="rounded-[4px] border border-[#55433e] bg-[#140c0a] px-3 py-2 text-[13px] text-[#dbc1ba]">
                          {event.admission_note}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-3">
                      {event.rsvp_enabled && (
                        <a
                          href="#rsvp-form"
                          className="inline-flex items-center justify-center gap-2 rounded-[4px] bg-white px-5 py-3 text-[14px] font-semibold text-[#221a17] hover:bg-[#feede9]"
                        >
                          <Calendar className="size-4 text-[#7e331d]" />
                          <span>Reserve a Seat</span>
                        </a>
                      )}
                      <a
                        href={getApiUrl(`/events/${event.slug}/ics/`)}
                        className="inline-flex items-center justify-center gap-2 rounded-[4px] border border-[#55433e] bg-[#140c0a] px-5 py-2.5 text-[13px] font-semibold text-[#feede9] hover:border-[#ffb5a0]"
                      >
                        <Download className="size-4" />
                        <span>Add to Calendar (.ics)</span>
                      </a>
                    </div>
                  </aside>
                </div>
              </div>
            </section>

            {/* About This Gathering + RSVP Form */}
            <section className="bg-[#fff8f6] px-5 py-14 sm:px-8 lg:px-20 lg:py-20">
              <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-12 lg:grid-cols-12 lg:px-16">
                <div className="lg:col-span-7 flex flex-col gap-8">
                  <div>
                    <h2 className="font-display text-[32px] uppercase text-[#221a17]">
                      ABOUT THIS GATHERING
                    </h2>
                    <div className="mt-4 flex flex-col gap-4 text-[16px] leading-[26px] text-[#55433e]">
                      {event.description
                        .split(/\n\n+/)
                        .filter(Boolean)
                        .map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                    </div>
                  </div>

                  {event.order_of_evening?.length > 0 && (
                    <div>
                      <h3 className="font-display text-[24px] uppercase text-[#221a17]">
                        ORDER OF THE EVENING
                      </h3>
                      <div className="mt-4 divide-y divide-[#dbc1ba] rounded-[8px] border border-[#dbc1ba] bg-white">
                        {event.order_of_evening.map((step, idx) => (
                          <div key={idx} className="flex items-center justify-between gap-4 p-5">
                            <div>
                              <h4 className="font-display text-[17px] uppercase text-[#221a17]">
                                {step.title}
                              </h4>
                              {step.subtitle && (
                                <p className="mt-0.5 text-[13px] text-[#55433e]">{step.subtitle}</p>
                              )}
                            </div>
                            <span className="shrink-0 text-[13px] font-semibold text-[#7e331d]">
                              {step.time}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div id="rsvp-form" className="lg:col-span-5">
                  <div className="rounded-[8px] border border-[#dbc1ba] bg-white p-6 sm:p-8">
                    <p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-[#7e331d]">
                      RSVP
                    </p>
                    <h2 className="mt-1 font-display text-[28px] uppercase text-[#221a17]">
                      LET US KNOW YOU&apos;RE COMING
                    </h2>
                    <p className="mt-2 text-[14px] leading-[21px] text-[#55433e]">
                      Reserve seats for your household so our hospitality team can prepare booklets and nursery care.
                    </p>

                    {!event.rsvp_enabled ? (
                      <p className="mt-6 rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] p-4 text-[14px] text-[#55433e]">
                        No RSVP is required for this gathering—simply arrive and join us!
                      </p>
                    ) : (
                      <form onSubmit={handleRsvpSubmit} className="mt-6 flex flex-col gap-4">
                        {rsvpStatus && (
                          <StatusBanner
                            type={rsvpStatus.type}
                            message={rsvpStatus.message}
                            onDismiss={() => setRsvpStatus(null)}
                          />
                        )}
                        <div>
                          <label className="block text-[12px] font-semibold text-[#221a17] mb-1.5">
                            Full Name
                          </label>
                          <input
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Hannah Alvarez"
                            className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3.5 py-2.5 text-[14px] focus:border-[#7e331d] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-[#221a17] mb-1.5">
                            Email Address
                          </label>
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="hannah@example.org"
                            className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3.5 py-2.5 text-[14px] focus:border-[#7e331d] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-[#221a17] mb-1.5">
                            Number of Guests
                          </label>
                          <select
                            value={guestsCount}
                            onChange={(e) => setGuestsCount(Number(e.target.value))}
                            className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3.5 py-2.5 text-[14px] focus:border-[#7e331d] focus:outline-none"
                          >
                            {[1, 2, 3, 4, 5, 6, 8, 10].map((num) => (
                              <option key={num} value={num}>
                                {num} {num === 1 ? "Guest" : "Guests"}
                              </option>
                            ))}
                          </select>
                        </div>
                        <label className="flex items-center gap-2.5 text-[13px] text-[#55433e] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={needsNursery}
                            onChange={(e) => setNeedsNursery(e.target.checked)}
                            className="size-4 accent-[#7e331d]"
                          />
                          <span>We would like nursery childcare (ages 0–4)</span>
                        </label>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="mt-2 rounded-[4px] bg-[#7e331d] px-5 py-3 text-[14px] font-semibold text-white transition hover:bg-[#682816] disabled:opacity-60"
                        >
                          {submitting ? "Confirming..." : "Confirm RSVP"}
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* More Upcoming Gatherings */}
            {event.related_events?.length > 0 && (
              <section className="bg-[#fbeae6]/50 px-5 py-14 sm:px-8 lg:px-20 lg:py-20">
                <div className="mx-auto flex max-w-[1280px] flex-col gap-8 lg:px-16">
                  <div className="flex items-center justify-between border-b border-[#dbc1ba] pb-4">
                    <h2 className="font-display text-[32px] uppercase text-[#221a17]">
                      MORE UPCOMING GATHERINGS
                    </h2>
                    <Link
                      to="/events"
                      className="text-[14px] font-semibold text-[#7e331d] hover:underline"
                    >
                      View All Events
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {event.related_events.map((rel) => (
                      <Link
                        key={rel.id}
                        to={`/events/${rel.slug}`}
                        className="rounded-[8px] border border-[#dbc1ba] bg-white p-6 hover:border-[#7e331d]"
                      >
                        <span className="text-[12px] text-[#55433e]">
                          {formatHeaderDate(rel.event_date)}
                        </span>
                        <h3 className="mt-1.5 font-display text-[20px] uppercase text-[#221a17]">
                          {rel.title}
                        </h3>
                        <p className="mt-2 text-[13px] font-semibold text-[#7e331d]">{rel.venue}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        <GiveBanner />
      </main>

      <Footer />
    </div>
  );
}
