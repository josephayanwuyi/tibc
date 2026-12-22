import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../shared/lib/api";
import { useSiteContent } from "../../shared/context/SiteContext";
import AdminLayout from "../components/AdminLayout";
import { LoadingSpinner, StatusBanner } from "../../shared/components/UIPrimitives";

export default function AdminSiteContentPage() {
  const { refreshSiteContent } = useSiteContent();
  const [settingsForm, setSettingsForm] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [newNoticeTitle, setNewNoticeTitle] = useState("");
  const [newNoticeBody, setNewNoticeBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [contentRes, noticesRes] = await Promise.all([
        apiRequest("/admin/site-content/", { auth: true }),
        apiRequest("/admin/announcements/", { auth: true }),
      ]);
      setSettingsForm(contentRes.site_settings);
      setSchedules(contentRes.service_schedules || []);
      setAnnouncements(Array.isArray(noticesRes) ? noticesRes : []);
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Failed to load site content." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePublishUpdates = async (e) => {
    e?.preventDefault();
    if (!settingsForm) return;
    setSaving(true);
    setStatus(null);
    try {
      await apiRequest("/admin/site-content/", {
        method: "PATCH",
        auth: true,
        body: settingsForm,
      });
      await Promise.all(
        schedules.map((sch) =>
          apiRequest(`/admin/schedules/${sch.id}/`, {
            method: "PATCH",
            auth: true,
            body: sch,
          })
        )
      );
      await refreshSiteContent();
      setStatus({
        type: "success",
        message: "Site content and service schedules published to the live website.",
      });
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Could not save site updates." });
    } finally {
      setSaving(false);
    }
  };

  const handleQuickAddAnnouncement = async (e) => {
    e.preventDefault();
    if (!newNoticeTitle.trim()) return;
    try {
      await apiRequest("/admin/announcements/", {
        method: "POST",
        auth: true,
        body: {
          badge_label: "CHURCH NOTICE",
          title: newNoticeTitle.trim(),
          body: newNoticeBody.trim() || newNoticeTitle.trim(),
          is_published: true,
        },
      });
      setNewNoticeTitle("");
      setNewNoticeBody("");
      setStatus({ type: "success", message: "Announcement added and published." });
      await loadData();
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Could not create announcement." });
    }
  };

  const updateScheduleField = (idx, field, val) => {
    setSchedules((prev) => prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item)));
  };

  return (
    <AdminLayout
      eyebrow="GENERAL CONTENT"
      title="SITE CONTENT & ANNOUNCEMENTS"
      headerRight={
        <button
          type="button"
          disabled={saving || !settingsForm}
          onClick={handlePublishUpdates}
          className="rounded-[4px] bg-[#7e331d] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#682816] disabled:opacity-60"
        >
          {saving ? "Publishing..." : "Publish Site Updates"}
        </button>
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

      {loading || !settingsForm ? (
        <LoadingSpinner label="Loading site content settings..." />
      ) : (
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
          {/* Left 7 cols: Church Info, Worship Times, Contact, Social Links */}
          <form
            onSubmit={handlePublishUpdates}
            className="xl:col-span-7 flex flex-col gap-6"
          >
            <section className="rounded-[8px] border border-[#dbc1ba] bg-white p-6 flex flex-col gap-4">
              <h2 className="font-display text-[22px] uppercase text-[#221a17] border-b border-[#dbc1ba] pb-3">
                WORSHIP TIMES &amp; HOMEPAGE COPY
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Church Name
                  </label>
                  <input
                    type="text"
                    value={settingsForm.church_name}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, church_name: e.target.value })
                    }
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Subtitle / Tagline
                  </label>
                  <input
                    type="text"
                    value={settingsForm.church_subtitle}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, church_subtitle: e.target.value })
                    }
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Sunday Service Times
                  </label>
                  <input
                    type="text"
                    value={settingsForm.sunday_service_times}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, sunday_service_times: e.target.value })
                    }
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Midweek Prayer
                  </label>
                  <input
                    type="text"
                    value={settingsForm.midweek_prayer_time}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, midweek_prayer_time: e.target.value })
                    }
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                  Homepage Hero Eyebrow
                </label>
                <input
                  type="text"
                  value={settingsForm.hero_eyebrow}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, hero_eyebrow: e.target.value })
                  }
                  className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                  Homepage Hero Subtitle
                </label>
                <textarea
                  rows={2}
                  value={settingsForm.hero_subtitle}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, hero_subtitle: e.target.value })
                  }
                  className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                  Sanctuary Address
                </label>
                <input
                  type="text"
                  value={settingsForm.sanctuary_address}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, sanctuary_address: e.target.value })
                  }
                  className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                  Pre-Footer Giving Banner Copy
                </label>
                <textarea
                  rows={3}
                  value={settingsForm.giving_banner_copy}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, giving_banner_copy: e.target.value })
                  }
                  className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                />
              </div>
            </section>

            <section className="rounded-[8px] border border-[#dbc1ba] bg-white p-6 flex flex-col gap-4">
              <h2 className="font-display text-[22px] uppercase text-[#221a17] border-b border-[#dbc1ba] pb-3">
                CONTACT DETAILS &amp; SOCIAL LINKS
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Church Email
                  </label>
                  <input
                    type="email"
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Prayer Email
                  </label>
                  <input
                    type="email"
                    value={settingsForm.prayer_email}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, prayer_email: e.target.value })
                    }
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Primary Phone
                  </label>
                  <input
                    type="text"
                    value={settingsForm.phone_primary}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, phone_primary: e.target.value })
                    }
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Office Hours
                  </label>
                  <input
                    type="text"
                    value={settingsForm.office_hours}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, office_hours: e.target.value })
                    }
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Instagram URL
                  </label>
                  <input
                    type="url"
                    value={settingsForm.instagram_url}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, instagram_url: e.target.value })
                    }
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    YouTube URL
                  </label>
                  <input
                    type="url"
                    value={settingsForm.youtube_url}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, youtube_url: e.target.value })
                    }
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Spotify URL
                  </label>
                  <input
                    type="url"
                    value={settingsForm.spotify_url}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, spotify_url: e.target.value })
                    }
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[13px]"
                  />
                </div>
              </div>
            </section>

            {/* Service Schedule Cards */}
            <section className="rounded-[8px] border border-[#dbc1ba] bg-white p-6 flex flex-col gap-4">
              <h2 className="font-display text-[22px] uppercase text-[#221a17] border-b border-[#dbc1ba] pb-3">
                SERVICE SCHEDULE CARDS
              </h2>
              {schedules.map((sch, idx) => (
                <div
                  key={sch.id}
                  className="rounded-[6px] border border-[#dbc1ba] bg-[#fff8f6] p-4 flex flex-col gap-3"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={sch.title}
                      onChange={(e) => updateScheduleField(idx, "title", e.target.value)}
                      placeholder="Card Title"
                      className="rounded-[4px] border border-[#dbc1ba] bg-white px-3 py-2 text-[13px] font-semibold"
                    />
                    <input
                      type="text"
                      value={sch.day_time}
                      onChange={(e) => updateScheduleField(idx, "day_time", e.target.value)}
                      placeholder="Time"
                      className="rounded-[4px] border border-[#dbc1ba] bg-white px-3 py-2 text-[13px]"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={sch.description}
                    onChange={(e) => updateScheduleField(idx, "description", e.target.value)}
                    className="rounded-[4px] border border-[#dbc1ba] bg-white px-3 py-2 text-[13px]"
                  />
                </div>
              ))}
            </section>
          </form>

          {/* Right 5 cols: Church Announcements Quick Card */}
          <div className="xl:col-span-5 flex flex-col gap-6">
            <section className="rounded-[8px] border border-[#dbc1ba] bg-white p-6 flex flex-col gap-4">
              <h2 className="font-display text-[22px] uppercase text-[#221a17] border-b border-[#dbc1ba] pb-3">
                CHURCH ANNOUNCEMENTS
              </h2>

              <div className="flex flex-col gap-3">
                {announcements.map((a) => (
                  <div key={a.id} className="rounded-[6px] border border-[#dbc1ba] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[14px] font-semibold text-[#221a17]">{a.title}</h3>
                      <span
                        className={`rounded-[4px] px-2 py-0.5 text-[11px] font-semibold ${
                          a.is_published
                            ? "bg-[#c3e7db] text-[#48695f]"
                            : "bg-[#fff1ed] text-[#7e331d]"
                        }`}
                      >
                        {a.is_published ? "Active" : "Draft"}
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] text-[#55433e]">{a.body}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleQuickAddAnnouncement} className="border-t border-[#dbc1ba] pt-4 flex flex-col gap-3">
                <label className="text-[12px] font-semibold text-[#221a17]">
                  Post New Announcement
                </label>
                <input
                  type="text"
                  required
                  value={newNoticeTitle}
                  onChange={(e) => setNewNoticeTitle(e.target.value)}
                  placeholder="e.g. Choir rehearsals resume Jan 7"
                  className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                />
                <textarea
                  rows={2}
                  value={newNoticeBody}
                  onChange={(e) => setNewNoticeBody(e.target.value)}
                  placeholder="Optional details..."
                  className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                />
                <button
                  type="submit"
                  className="rounded-[4px] border border-[#dbc1ba] bg-[#fff1ed] px-4 py-2.5 text-[13px] font-semibold text-[#221a17] hover:bg-[#fbeae6]"
                >
                  Add Announcement
                </button>
              </form>
            </section>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
