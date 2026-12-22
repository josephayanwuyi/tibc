import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Plus, Trash2, Upload } from "lucide-react";
import { apiRequest } from "../../shared/lib/api";
import { getMainSiteUrl } from "../../shared/lib/siteMode";
import AdminLayout from "../components/AdminLayout";
import { LoadingSpinner, StatusBanner } from "../../shared/components/UIPrimitives";

const CATEGORIES = ["Worship", "Fellowship", "Choir & Music", "Outreach", "General"];

const EMPTY_EVENT = {
  title: "",
  category: "Worship",
  event_date: new Date().toISOString().slice(0, 16),
  end_time_label: "7:00 PM – 8:30 PM",
  venue: "Main Sanctuary",
  address: "No. 2 Papa Alapo, Ogbomoso",
  lead_pastor: "",
  admission_note: "Free & Open to All",
  description: "",
  image_url: "",
  rsvp_enabled: true,
  is_featured: false,
  is_published: true,
};

function toDatetimeLocal(isoStr) {
  if (!isoStr) return "";
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return isoStr.slice(0, 16);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function formatShortEventDate(isoStr) {
  if (!isoStr) return "";
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return isoStr;
  return `${d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  })} · ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [rsvps, setRsvps] = useState([]);
  const [form, setForm] = useState(EMPTY_EVENT);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  const loadRsvps = useCallback(async (eventId) => {
    if (!eventId) {
      setRsvps([]);
      return;
    }
    try {
      const data = await apiRequest(`/admin/events/${eventId}/rsvps/`, { auth: true });
      setRsvps(Array.isArray(data) ? data : []);
    } catch {
      setRsvps([]);
    }
  }, []);

  const loadEvents = useCallback(
    async (selectId = null) => {
      try {
        const res = await apiRequest("/admin/events/?page_size=50", { auth: true });
        const list = res?.results || [];
        setEvents(list);
        if (selectId === "new") {
          setSelectedId(null);
          setForm(EMPTY_EVENT);
          setImageFile(null);
          setRsvps([]);
        } else {
          const target = selectId
            ? list.find((e) => e.id === selectId)
            : list.find((e) => e.id === selectedId) || list[0];
          if (target) {
            setSelectedId(target.id);
            setForm({
              ...EMPTY_EVENT,
              ...target,
              event_date: toDatetimeLocal(target.event_date),
            });
            await loadRsvps(target.id);
          }
        }
      } catch (err) {
        setStatus({ type: "error", message: err.message || "Failed to load events." });
      } finally {
        setLoading(false);
      }
    },
    [loadRsvps, selectedId]
  );

  useEffect(() => {
    loadEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelect = async (ev) => {
    setSelectedId(ev.id);
    setForm({
      ...EMPTY_EVENT,
      ...ev,
      event_date: toDatetimeLocal(ev.event_date),
    });
    setImageFile(null);
    setStatus(null);
    await loadRsvps(ev.id);
  };

  const handleNew = () => {
    setSelectedId(null);
    setForm(EMPTY_EVENT);
    setImageFile(null);
    setRsvps([]);
    setStatus(null);
  };

  const handleSave = async (publishFlag) => {
    if (!form.title.trim() || !form.venue.trim() || !form.description.trim()) {
      setStatus({
        type: "error",
        message: "Event title, venue, and description are required.",
      });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const fd = new FormData();
      fd.append("title", form.title.trim());
      fd.append("category", form.category);
      fd.append("event_date", new Date(form.event_date).toISOString());
      fd.append("end_time_label", form.end_time_label.trim());
      fd.append("venue", form.venue.trim());
      fd.append("address", form.address.trim());
      fd.append("lead_pastor", form.lead_pastor.trim());
      fd.append("admission_note", form.admission_note.trim());
      fd.append("description", form.description.trim());
      fd.append("image_url", form.image_url.trim());
      fd.append("rsvp_enabled", String(Boolean(form.rsvp_enabled)));
      fd.append("is_featured", String(Boolean(form.is_featured)));
      fd.append("is_published", String(publishFlag));
      if (imageFile) {
        fd.append("image", imageFile);
      }

      const saved = selectedId
        ? await apiRequest(`/admin/events/${selectedId}/`, {
            method: "PATCH",
            auth: true,
            body: fd,
          })
        : await apiRequest("/admin/events/", {
            method: "POST",
            auth: true,
            body: fd,
          });

      setStatus({
        type: "success",
        message: selectedId
          ? "Event updated (image URL stored in database)."
          : "Event created successfully.",
      });
      setImageFile(null);
      await loadEvents(saved.id);
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Could not save event." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    if (!window.confirm(`Delete event "${form.title}"?`)) return;
    setSaving(true);
    try {
      await apiRequest(`/admin/events/${selectedId}/`, { method: "DELETE", auth: true });
      setStatus({ type: "success", message: "Event deleted." });
      await loadEvents("new");
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Could not delete event." });
    } finally {
      setSaving(false);
    }
  };

  const selectedEvent = events.find((e) => e.id === selectedId);

  return (
    <AdminLayout
      eyebrow="CHURCH CALENDAR"
      title="EVENTS & RSVPS"
      headerRight={
        <>
          <a
            href={getMainSiteUrl("/events")}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#dbc1ba] bg-white px-4 py-2 text-[13px] font-semibold text-[#221a17] hover:bg-[#fff1ed]"
          >
            <ExternalLink className="size-3.5" />
            <span>View Live Calendar</span>
          </a>
          <button
            type="button"
            onClick={handleNew}
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#7e331d] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#682816]"
          >
            <Plus className="size-4" />
            <span>New Event</span>
          </button>
        </>
      }
    >
      {status && (
        <div className="mb-6">
          <StatusBanner
            type={status.type}
            message={status.message}
            onDismiss={() => setStatus(null)}
          />
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading events..." />
      ) : (
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
          {/* Left Column: Events List & Selected Event RSVPs */}
          <div className="xl:col-span-7 flex flex-col gap-6">
            <section className="rounded-[8px] border border-[#dbc1ba] bg-white overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#dbc1ba] px-6 py-4">
                <h2 className="font-display text-[20px] uppercase text-[#221a17]">
                  SCHEDULED GATHERINGS
                </h2>
                <span className="text-[13px] text-[#55433e]">{events.length} Events</span>
              </div>
              <div className="divide-y divide-[#dbc1ba]">
                {events.map((ev) => {
                  const isSelected = selectedId === ev.id;
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => handleSelect(ev)}
                      className={`w-full text-left flex items-center justify-between gap-4 px-6 py-4 transition ${
                        isSelected ? "bg-[#fff1ed]" : "hover:bg-[#fff8f6]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-[18px] uppercase text-[#221a17] truncate">
                            {ev.title}
                          </h3>
                          {!ev.is_published && (
                            <span className="rounded-[4px] border border-[#dbc1ba] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#7e331d]">
                              Draft
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[13px] text-[#55433e]">
                          {formatShortEventDate(ev.event_date)} · {ev.venue}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-[4px] bg-[#c3e7db] px-2.5 py-1 text-[11px] font-semibold text-[#48695f]">
                        {ev.rsvp_seats || 0} RSVPs
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Recent RSVPs */}
            <section className="rounded-[8px] border border-[#dbc1ba] bg-white overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#dbc1ba] px-6 py-4">
                <h2 className="font-display text-[20px] uppercase text-[#221a17]">
                  {selectedEvent ? `RSVPS — ${selectedEvent.title}` : "RECENT RSVPS"}
                </h2>
                <span className="text-[13px] font-semibold text-[#7e331d]">
                  {selectedEvent?.rsvp_seats || 0} Total Seats
                </span>
              </div>
              <div className="divide-y divide-[#dbc1ba]">
                {rsvps.map((r) => (
                  <div key={r.id} className="flex items-center justify-between gap-4 px-6 py-4">
                    <div>
                      <p className="text-[14px] font-semibold text-[#221a17]">{r.full_name}</p>
                      <p className="text-[12px] text-[#55433e]">
                        {r.email} · {r.needs_nursery ? "Nursery needed" : "No childcare"}
                      </p>
                    </div>
                    <span className="text-[13px] font-semibold text-[#221a17]">
                      {r.guests_count} Guests
                    </span>
                  </div>
                ))}
                {rsvps.length === 0 && (
                  <p className="px-6 py-6 text-[13px] text-[#55433e]">
                    No RSVPs recorded for this gathering yet.
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Event Editor */}
          <div className="xl:col-span-5 rounded-[8px] border border-[#dbc1ba] bg-white p-6 self-start">
            <div className="flex items-center justify-between border-b border-[#dbc1ba] pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-[#7e331d]">
                  EDITOR
                </p>
                <h2 className="font-display text-[24px] uppercase text-[#221a17]">
                  {selectedId ? "EDIT EVENT DETAILS" : "CREATE NEW EVENT"}
                </h2>
              </div>
              {selectedId && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="inline-flex items-center gap-1 rounded-[4px] border border-[#dbc1ba] px-3 py-1.5 text-[12px] font-semibold text-[#7e331d] hover:bg-[#fff1ed]"
                >
                  <Trash2 className="size-3.5" />
                  <span>Delete</span>
                </button>
              )}
            </div>

            <div className="mt-5 flex flex-col gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                  Event Title
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Lessons & Carols by Candlelight"
                  className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Date &amp; Time
                  </label>
                  <input
                    type="datetime-local"
                    value={form.event_date}
                    onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Venue
                  </label>
                  <input
                    type="text"
                    value={form.venue}
                    onChange={(e) => setForm({ ...form, venue: e.target.value })}
                    placeholder="Main Sanctuary"
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Display Hours
                  </label>
                  <input
                    type="text"
                    value={form.end_time_label}
                    onChange={(e) => setForm({ ...form, end_time_label: e.target.value })}
                    placeholder="7:00 PM – 8:30 PM"
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                  Address
                </label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                />
              </div>

              {/* Event Image Upload (Cloudinary + DB Link) */}
              <div>
                <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                  Event Image (Uploaded to Cloudinary &amp; Saved in DB)
                </label>
                <div className="flex flex-col gap-2">
                  <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[4px] border border-dashed border-[#7e331d] bg-[#fff8f6] px-3 py-2.5 text-[13px] font-semibold text-[#7e331d] hover:bg-[#fff1ed]">
                    <Upload className="size-4" />
                    <span>{imageFile ? imageFile.name : "Upload Event Image (JPG/PNG/WebP)"}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    />
                  </label>
                  <input
                    type="url"
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    placeholder="Or paste stored Cloudinary image URL..."
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[12px]"
                  />
                  {form.image_url && (
                    <img
                      src={form.image_url}
                      alt="Event preview"
                      className="h-28 w-full rounded-[4px] border border-[#dbc1ba] object-cover"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                  Description
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2.5 text-[13px] text-[#55433e] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.rsvp_enabled)}
                    onChange={(e) => setForm({ ...form, rsvp_enabled: e.target.checked })}
                    className="size-4 accent-[#7e331d]"
                  />
                  <span>Enable public RSVP form &amp; nursery childcare option</span>
                </label>
                <label className="flex items-center gap-2.5 text-[13px] text-[#55433e] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.is_featured)}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                    className="size-4 accent-[#7e331d]"
                  />
                  <span>Feature this event on the Events hero banner</span>
                </label>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave(true)}
                  className="flex-1 rounded-[4px] bg-[#7e331d] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#682816] disabled:opacity-60"
                >
                  {saving ? "Saving..." : selectedId ? "Update & Publish" : "Publish Event"}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave(false)}
                  className="rounded-[4px] border border-[#dbc1ba] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#221a17] hover:bg-[#fff1ed] disabled:opacity-60"
                >
                  Save Draft
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
