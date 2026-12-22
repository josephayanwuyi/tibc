import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { apiRequest } from "../../shared/lib/api";
import AdminLayout from "../components/AdminLayout";
import { EmptyState, LoadingSpinner, StatusBanner } from "../../shared/components/UIPrimitives";

const EMPTY_NOTICE = {
  badge_label: "CHURCH NOTICE",
  title: "",
  body: "",
  date_range_label: "",
  is_published: true,
};

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_NOTICE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  const loadAnnouncements = useCallback(async () => {
    try {
      const data = await apiRequest("/admin/announcements/", { auth: true });
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Failed to load announcements." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) {
      setStatus({ type: "error", message: "Announcement title and message are required." });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      if (editingId) {
        await apiRequest(`/admin/announcements/${editingId}/`, {
          method: "PATCH",
          auth: true,
          body: form,
        });
        setStatus({ type: "success", message: "Announcement updated." });
      } else {
        await apiRequest("/admin/announcements/", {
          method: "POST",
          auth: true,
          body: form,
        });
        setStatus({ type: "success", message: "Announcement created." });
      }
      setEditingId(null);
      setForm(EMPTY_NOTICE);
      await loadAnnouncements();
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Could not save announcement." });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      await apiRequest(`/admin/announcements/${id}/toggle-publish/`, {
        method: "POST",
        auth: true,
      });
      await loadAnnouncements();
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Could not update status." });
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete announcement "${title}"?`)) return;
    try {
      await apiRequest(`/admin/announcements/${id}/`, { method: "DELETE", auth: true });
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_NOTICE);
      }
      await loadAnnouncements();
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Could not delete announcement." });
    }
  };

  return (
    <AdminLayout
      eyebrow="CHURCH NOTICES"
      title="ANNOUNCEMENTS"
      headerRight={
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm(EMPTY_NOTICE);
          }}
          className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#7e331d] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#682816]"
        >
          <Plus className="size-4" />
          <span>New Announcement</span>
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

      {loading ? (
        <LoadingSpinner label="Loading announcements..." />
      ) : (
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
          <div className="xl:col-span-7 flex flex-col gap-4">
            {items.length === 0 ? (
              <EmptyState
                title="No Announcements"
                description="Post your first church notice using the editor."
              />
            ) : (
              items.map((item) => (
                <article
                  key={item.id}
                  className="rounded-[8px] border border-[#dbc1ba] bg-white p-6 flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#7e331d]">
                        {item.badge_label}
                      </span>
                      {item.date_range_label && (
                        <span className="text-[12px] text-[#55433e]">· {item.date_range_label}</span>
                      )}
                    </div>
                    <span
                      className={`rounded-[4px] px-2.5 py-0.5 text-[11px] font-semibold ${
                        item.is_published
                          ? "bg-[#c3e7db] text-[#48695f]"
                          : "bg-[#fff1ed] text-[#7e331d]"
                      }`}
                    >
                      {item.is_published ? "Published" : "Draft"}
                    </span>
                  </div>

                  <h2 className="font-display text-[22px] uppercase text-[#221a17]">{item.title}</h2>
                  <p className="text-[14px] leading-[22px] text-[#55433e]">{item.body}</p>

                  <div className="flex flex-wrap items-center gap-3 border-t border-[#dbc1ba] pt-3 text-[13px]">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setForm({ ...EMPTY_NOTICE, ...item });
                      }}
                      className="font-semibold text-[#221a17] hover:text-[#7e331d]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggle(item.id)}
                      className="font-semibold text-[#7e331d] hover:underline"
                    >
                      {item.is_published ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id, item.title)}
                      className="ml-auto inline-flex items-center gap-1 text-[12px] font-semibold text-[#7e331d] hover:underline"
                    >
                      <Trash2 className="size-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>

          <form
            onSubmit={handleSave}
            className="xl:col-span-5 rounded-[8px] border border-[#dbc1ba] bg-white p-6 self-start flex flex-col gap-4"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-[#7e331d]">
                EDITOR
              </p>
              <h2 className="font-display text-[24px] uppercase text-[#221a17]">
                {editingId ? "EDIT ANNOUNCEMENT" : "POST NEW ANNOUNCEMENT"}
              </h2>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                Announcement Title
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Choir rehearsals resume Jan 7"
                className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                  Badge Label
                </label>
                <input
                  type="text"
                  value={form.badge_label}
                  onChange={(e) => setForm({ ...form, badge_label: e.target.value })}
                  placeholder="HOLIDAY SCHEDULE"
                  className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                  Date Window (Optional)
                </label>
                <input
                  type="text"
                  value={form.date_range_label}
                  onChange={(e) => setForm({ ...form, date_range_label: e.target.value })}
                  placeholder="Dec 24 – Jan 2"
                  className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                Notice Details
              </label>
              <textarea
                rows={4}
                required
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
              />
            </div>

            <label className="flex items-center gap-2 text-[13px] text-[#55433e] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.is_published)}
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                className="size-4 accent-[#7e331d]"
              />
              <span>Publish immediately on public website</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="rounded-[4px] bg-[#7e331d] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#682816] disabled:opacity-60"
            >
              {saving ? "Saving..." : editingId ? "Update Announcement" : "Add Announcement"}
            </button>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
