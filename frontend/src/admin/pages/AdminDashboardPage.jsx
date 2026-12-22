import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Calendar, Mail, Megaphone, Mic, Plus, Search } from "lucide-react";
import { apiRequest } from "../../shared/lib/api";
import { adminRoutePath } from "../../shared/lib/siteMode";
import AdminLayout from "../components/AdminLayout";
import { LoadingSpinner, StatusBanner } from "../../shared/components/UIPrimitives";

function formatShortDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatEventShort(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const datePart = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const timePart = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${datePart} · ${timePart}`;
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [searchFilter, setSearchFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [togglingId, setTogglingId] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await apiRequest("/admin/dashboard/", { auth: true });
      setDashboard(res);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load dashboard overview.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleToggleSermonPublish = async (sermonId) => {
    setTogglingId(sermonId);
    try {
      await apiRequest(`/admin/sermons/${sermonId}/toggle-publish/`, {
        method: "POST",
        auth: true,
      });
      await loadDashboard();
    } catch (err) {
      setError(err.message || "Failed to update sermon status.");
    } finally {
      setTogglingId(null);
    }
  };

  const stats = dashboard?.stats || {};
  const q = searchFilter.trim().toLowerCase();
  const sermons = (dashboard?.recent_sermons || []).filter(
    (s) =>
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.preacher.toLowerCase().includes(q) ||
      s.series.toLowerCase().includes(q)
  );
  const events = (dashboard?.recent_events || []).filter(
    (e) => !q || e.title.toLowerCase().includes(q) || e.venue.toLowerCase().includes(q)
  );
  const messages = dashboard?.recent_messages || [];
  const announcements = dashboard?.active_announcements || [];

  return (
    <AdminLayout
      eyebrow="CONTENT MANAGEMENT"
      title="CHURCH OVERVIEW"
      headerRight={
        <>
          <div className="relative w-full sm:w-[256px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#55433e]" />
            <input
              type="search"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filter sermons or events..."
              className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] py-2 pl-9 pr-3 text-[13px] focus:border-[#7e331d] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => navigate(`${adminRoutePath("/sermons")}?new=1`)}
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#7e331d] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#682816]"
          >
            <Plus className="size-4" />
            <span>New Sermon</span>
          </button>
        </>
      }
    >
      {error && (
        <div className="mb-6">
          <StatusBanner message={error} onDismiss={() => setError("")} />
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading church overview..." />
      ) : (
        <div className="flex flex-col gap-8">
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-[8px] border border-[#dbc1ba] bg-white p-6">
              <div className="flex items-center justify-between text-[#55433e]">
                <span className="text-[12px] font-semibold">Total / Published Sermons</span>
                <Mic className="size-4 text-[#7e331d]" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-display text-[36px] leading-[40px] text-[#221a17]">
                  {stats.published_sermons ?? 0}
                  <span className="text-[20px] text-[#55433e]">/{stats.total_sermons ?? 0}</span>
                </span>
                <span className="text-[12px] font-medium text-[#48695f]">
                  +{stats.sermons_this_month ?? 0} this month
                </span>
              </div>
            </div>

            <div className="rounded-[8px] border border-[#dbc1ba] bg-white p-6">
              <div className="flex items-center justify-between text-[#55433e]">
                <span className="text-[12px] font-semibold">Upcoming Events</span>
                <Calendar className="size-4 text-[#7e331d]" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-display text-[36px] leading-[40px] text-[#221a17]">
                  {stats.upcoming_events ?? 0}
                </span>
                <span className="text-[12px] font-medium text-[#48695f]">
                  {stats.total_rsvps ?? 0} RSVPs
                </span>
              </div>
            </div>

            <div className="rounded-[8px] border border-[#dbc1ba] bg-white p-6">
              <div className="flex items-center justify-between text-[#55433e]">
                <span className="text-[12px] font-semibold">Prayer &amp; Contact</span>
                <Mail className="size-4 text-[#7e331d]" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-display text-[36px] leading-[40px] text-[#221a17]">
                  {stats.total_messages ?? 0}
                </span>
                <span className="text-[12px] font-medium text-[#7e331d]">
                  {stats.unread_messages ?? 0} awaiting reply
                </span>
              </div>
            </div>

            <div className="rounded-[8px] border border-[#dbc1ba] bg-white p-6">
              <div className="flex items-center justify-between text-[#55433e]">
                <span className="text-[12px] font-semibold">Published Notices</span>
                <Megaphone className="size-4 text-[#7e331d]" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-display text-[36px] leading-[40px] text-[#221a17]">
                  {stats.published_announcements ?? 0}
                </span>
                <span className="text-[12px] font-medium text-[#55433e]">
                  {stats.cloudinary_configured ? "Cloudinary Active" : "Local Media Storage"}
                </span>
              </div>
            </div>
          </div>

          {/* Sermon Archive Management Table */}
          <section className="rounded-[8px] border border-[#dbc1ba] bg-white overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dbc1ba] p-6">
              <div>
                <h2 className="font-display text-[22px] uppercase text-[#221a17]">
                  SERMON ARCHIVE MANAGEMENT
                </h2>
                <p className="mt-0.5 text-[13px] text-[#55433e]">
                  Manage weekly teachings, scripture references, and YouTube links.
                </p>
              </div>
              <Link
                to={adminRoutePath("/sermons")}
                className="text-[13px] font-semibold text-[#7e331d] hover:underline"
              >
                Manage All Sermons →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-[#dbc1ba] bg-[#fff8f6] text-[11px] font-semibold uppercase tracking-[0.8px] text-[#55433e]">
                  <tr>
                    <th className="px-6 py-3">Message Title</th>
                    <th className="px-6 py-3">Speaker</th>
                    <th className="px-6 py-3">Series &amp; Scripture</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dbc1ba]">
                  {sermons.map((s) => (
                    <tr key={s.id} className="hover:bg-[#fff8f6]/60">
                      <td className="px-6 py-4 font-semibold text-[#221a17]">{s.title}</td>
                      <td className="px-6 py-4 text-[#55433e]">{s.preacher}</td>
                      <td className="px-6 py-4 text-[#55433e]">
                        {[s.series, s.scripture_reference].filter(Boolean).join(" · ") || "—"}
                      </td>
                      <td className="px-6 py-4 text-[#55433e] whitespace-nowrap">
                        {formatShortDate(s.sermon_date)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-[4px] px-2.5 py-0.5 text-[11px] font-semibold ${
                            s.is_published
                              ? "bg-[#c3e7db] text-[#48695f]"
                              : "bg-[#fff1ed] text-[#7e331d]"
                          }`}
                        >
                          {s.is_published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          disabled={togglingId === s.id}
                          onClick={() => handleToggleSermonPublish(s.id)}
                          className="font-semibold text-[#7e331d] hover:underline disabled:opacity-50"
                        >
                          {s.is_published ? "Unpublish" : "Publish"}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {sermons.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-[#55433e]">
                        No sermons match your filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Bottom Split Grid: Upcoming Events + Recent Contact & Announcements */}
          <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
            <section className="xl:col-span-7 rounded-[8px] border border-[#dbc1ba] bg-white overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#dbc1ba] px-6 py-4">
                <h2 className="font-display text-[20px] uppercase text-[#221a17]">
                  UPCOMING EVENTS &amp; RSVPS
                </h2>
                <Link
                  to={adminRoutePath("/events")}
                  className="text-[13px] font-semibold text-[#7e331d] hover:underline"
                >
                  View Calendar
                </Link>
              </div>
              <div className="divide-y divide-[#dbc1ba]">
                {events.map((ev) => (
                  <div key={ev.id} className="flex items-center justify-between gap-4 px-6 py-4">
                    <div>
                      <h3 className="font-display text-[17px] uppercase text-[#221a17]">
                        {ev.title}
                      </h3>
                      <p className="text-[13px] text-[#55433e]">
                        {formatEventShort(ev.event_date)} · {ev.venue}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-[4px] bg-[#c3e7db] px-3 py-1 text-[12px] font-semibold text-[#48695f]">
                      {ev.rsvp_seats || 0} RSVPs
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <div className="xl:col-span-5 flex flex-col gap-6">
              <section className="rounded-[8px] border border-[#dbc1ba] bg-white overflow-hidden">
                <div className="flex items-center justify-between border-b border-[#dbc1ba] px-6 py-4">
                  <h2 className="font-display text-[20px] uppercase text-[#221a17]">
                    RECENT CONTACT &amp; PRAYER
                  </h2>
                  <Link
                    to={adminRoutePath("/messages")}
                    className="text-[12px] font-semibold text-[#7e331d] hover:underline"
                  >
                    {stats.unread_messages ?? 0} Unread
                  </Link>
                </div>
                <div className="divide-y divide-[#dbc1ba]">
                  {messages.slice(0, 3).map((msg) => (
                    <div key={msg.id} className="flex items-start justify-between gap-3 px-6 py-4">
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[#221a17]">
                          {msg.full_name} · {msg.topic}
                        </p>
                        <p className="mt-0.5 truncate text-[13px] text-[#55433e]">{msg.message}</p>
                      </div>
                      <Link
                        to={adminRoutePath("/messages")}
                        className="shrink-0 text-[12px] font-semibold text-[#7e331d] hover:underline"
                      >
                        Review
                      </Link>
                    </div>
                  ))}
                  {messages.length === 0 && (
                    <p className="px-6 py-6 text-[13px] text-[#55433e]">No messages yet.</p>
                  )}
                </div>
              </section>

              <section className="rounded-[8px] border border-[#dbc1ba] bg-white p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-[20px] uppercase text-[#221a17]">
                    SITE ANNOUNCEMENTS
                  </h2>
                  <Link
                    to={adminRoutePath("/announcements")}
                    className="text-[12px] font-semibold text-[#7e331d] hover:underline"
                  >
                    Manage
                  </Link>
                </div>
                <div className="flex flex-col gap-3">
                  {announcements.slice(0, 3).map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between gap-3 rounded-[4px] border border-[#dbc1ba] px-4 py-3"
                    >
                      <span className="text-[13px] font-medium text-[#221a17]">{a.title}</span>
                      <span
                        className={`text-[11px] font-semibold ${
                          a.is_published ? "text-[#48695f]" : "text-[#7e331d]"
                        }`}
                      >
                        {a.is_published ? "Active" : "Draft"}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
