import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ExternalLink, Plus, Trash2, Upload } from "lucide-react";
import { apiRequest } from "../../shared/lib/api";
import { getMainSiteUrl } from "../../shared/lib/siteMode";
import AdminLayout from "../components/AdminLayout";
import { LoadingSpinner, StatusBanner } from "../../shared/components/UIPrimitives";

const EMPTY_SERMON = {
  title: "",
  preacher: "Rev. Thomas Lindqvist",
  series: "",
  scripture_reference: "",
  sermon_date: new Date().toISOString().slice(0, 10),
  duration_label: "38 min",
  youtube_url: "",
  thumbnail_url: "",
  summary: "",
  notes: "",
  is_featured: false,
  is_published: true,
};

function formatDate(d) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function AdminSermonsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sermons, setSermons] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(EMPTY_SERMON);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  const loadSermons = useCallback(async (selectId = null) => {
    try {
      const res = await apiRequest("/admin/sermons/?page_size=50", { auth: true });
      const list = res?.results || [];
      setSermons(list);
      if (selectId === "new") {
        setSelectedId(null);
        setForm(EMPTY_SERMON);
        setThumbnailFile(null);
      } else if (selectId) {
        const match = list.find((s) => s.id === selectId);
        if (match) {
          setSelectedId(match.id);
          setForm({ ...EMPTY_SERMON, ...match });
        }
      } else if (list.length > 0 && selectedId === null && searchParams.get("new") !== "1") {
        setSelectedId(list[0].id);
        setForm({ ...EMPTY_SERMON, ...list[0] });
      }
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Unable to load sermons." });
    } finally {
      setLoading(false);
    }
  }, [searchParams, selectedId]);

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setSelectedId(null);
      setForm(EMPTY_SERMON);
    }
    loadSermons();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelect = (sermon) => {
    setSelectedId(sermon.id);
    setForm({ ...EMPTY_SERMON, ...sermon });
    setThumbnailFile(null);
    setStatus(null);
  };

  const handleNew = () => {
    setSelectedId(null);
    setForm(EMPTY_SERMON);
    setThumbnailFile(null);
    setStatus(null);
    if (searchParams.get("new")) setSearchParams({});
  };

  const handleSave = async (publishFlag) => {
    if (!form.title.trim() || !form.preacher.trim() || !form.youtube_url.trim()) {
      setStatus({
        type: "error",
        message: "Title, speaker, and a valid YouTube link are required.",
      });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const fd = new FormData();
      fd.append("title", form.title.trim());
      fd.append("preacher", form.preacher.trim());
      fd.append("series", form.series.trim());
      fd.append("scripture_reference", form.scripture_reference.trim());
      fd.append("sermon_date", form.sermon_date);
      fd.append("duration_label", form.duration_label.trim() || "38 min");
      fd.append("youtube_url", form.youtube_url.trim());
      if (form.thumbnail_url) fd.append("thumbnail_url", form.thumbnail_url.trim());
      fd.append("summary", form.summary.trim() || form.title.trim());
      fd.append("notes", form.notes || "");
      fd.append("is_featured", String(Boolean(form.is_featured)));
      fd.append("is_published", String(publishFlag));
      if (thumbnailFile) {
        fd.append("thumbnail", thumbnailFile);
      }

      const saved = selectedId
        ? await apiRequest(`/admin/sermons/${selectedId}/`, {
            method: "PATCH",
            auth: true,
            body: fd,
          })
        : await apiRequest("/admin/sermons/", {
            method: "POST",
            auth: true,
            body: fd,
          });

      setStatus({
        type: "success",
        message: selectedId ? "Sermon updated successfully." : "Sermon created successfully.",
      });
      setThumbnailFile(null);
      await loadSermons(saved.id);
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Could not save sermon." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    if (!window.confirm(`Delete sermon "${form.title}"? This cannot be undone.`)) return;
    setSaving(true);
    try {
      await apiRequest(`/admin/sermons/${selectedId}/`, { method: "DELETE", auth: true });
      setStatus({ type: "success", message: "Sermon deleted." });
      setSelectedId(null);
      setForm(EMPTY_SERMON);
      await loadSermons("new");
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Could not delete sermon." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      eyebrow="MEDIA LIBRARY"
      title="SERMONS & MEDIA"
      headerRight={
        <>
          <a
            href={getMainSiteUrl("/sermons")}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#dbc1ba] bg-white px-4 py-2 text-[13px] font-semibold text-[#221a17] hover:bg-[#fff1ed]"
          >
            <ExternalLink className="size-3.5" />
            <span>View Live Page</span>
          </a>
          <button
            type="button"
            onClick={handleNew}
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#7e331d] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#682816]"
          >
            <Plus className="size-4" />
            <span>New Sermon</span>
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
        <LoadingSpinner label="Loading sermon library..." />
      ) : (
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
          {/* Left List: All Recorded Teachings */}
          <div className="xl:col-span-7 rounded-[8px] border border-[#dbc1ba] bg-white overflow-hidden self-start">
            <div className="flex items-center justify-between border-b border-[#dbc1ba] px-6 py-4">
              <h2 className="font-display text-[20px] uppercase text-[#221a17]">
                ALL RECORDED TEACHINGS
              </h2>
              <span className="text-[13px] text-[#55433e]">{sermons.length} Messages</span>
            </div>

            <div className="divide-y divide-[#dbc1ba]">
              {sermons.map((s) => {
                const isSelected = selectedId === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelect(s)}
                    className={`w-full text-left flex items-center justify-between gap-4 px-6 py-4 transition ${
                      isSelected ? "bg-[#fff1ed]" : "hover:bg-[#fff8f6]"
                    }`}
                  >
                    <div className="min-w-0">
                      <h3 className="font-display text-[18px] uppercase text-[#221a17] truncate">
                        {s.title}
                      </h3>
                      <p className="mt-0.5 text-[13px] text-[#55433e]">
                        {s.preacher} · {s.scripture_reference || s.series || "Teaching"} ·{" "}
                        {formatDate(s.sermon_date)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-[4px] px-2.5 py-0.5 text-[11px] font-semibold ${
                        s.is_published
                          ? "bg-[#c3e7db] text-[#48695f]"
                          : "bg-[#fff1ed] border border-[#dbc1ba] text-[#7e331d]"
                      }`}
                    >
                      {s.is_published ? "Published" : "Draft"}
                    </span>
                  </button>
                );
              })}
              {sermons.length === 0 && (
                <p className="px-6 py-8 text-center text-[14px] text-[#55433e]">
                  No sermons yet. Create your first sermon on the right.
                </p>
              )}
            </div>
          </div>

          {/* Right Panel: Sermon Editor */}
          <div className="xl:col-span-5 rounded-[8px] border border-[#dbc1ba] bg-white p-6 self-start">
            <div className="flex items-center justify-between border-b border-[#dbc1ba] pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-[#7e331d]">
                  EDITOR
                </p>
                <h2 className="font-display text-[24px] uppercase text-[#221a17]">
                  {selectedId ? "EDIT SERMON DETAILS" : "NEW SERMON"}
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
                  Message Title
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Grace in the Quiet Places"
                  className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Speaker
                  </label>
                  <input
                    type="text"
                    value={form.preacher}
                    onChange={(e) => setForm({ ...form, preacher: e.target.value })}
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Series
                  </label>
                  <input
                    type="text"
                    value={form.series}
                    onChange={(e) => setForm({ ...form, series: e.target.value })}
                    placeholder="Advent Stillness"
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Scripture
                  </label>
                  <input
                    type="text"
                    value={form.scripture_reference}
                    onChange={(e) => setForm({ ...form, scripture_reference: e.target.value })}
                    placeholder="Psalm 46:1-11"
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Service Date
                  </label>
                  <input
                    type="date"
                    value={form.sermon_date}
                    onChange={(e) => setForm({ ...form, sermon_date: e.target.value })}
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    YouTube URL
                  </label>
                  <input
                    type="url"
                    value={form.youtube_url}
                    onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={form.duration_label}
                    onChange={(e) => setForm({ ...form, duration_label: e.target.value })}
                    placeholder="38 min"
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                  Sermon Thumbnail (Cloudinary / Upload)
                </label>
                <div className="flex flex-col gap-2">
                  <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[4px] border border-dashed border-[#7e331d] bg-[#fff8f6] px-3 py-2.5 text-[13px] font-semibold text-[#7e331d] hover:bg-[#fff1ed]">
                    <Upload className="size-4" />
                    <span>
                      {thumbnailFile ? thumbnailFile.name : "Upload Thumbnail Image (JPG/PNG/WebP)"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
                    />
                  </label>
                  {form.resolved_thumbnail_url && (
                    <img
                      src={form.resolved_thumbnail_url}
                      alt="Sermon thumbnail preview"
                      className="h-28 w-full rounded-[4px] border border-[#dbc1ba] object-cover"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                  Summary
                </label>
                <textarea
                  rows={3}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  placeholder="Short teaching summary..."
                  className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#221a17] mb-1">
                  Study Notes (Full Description)
                </label>
                <textarea
                  rows={4}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Detailed sermon study notes..."
                  className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-2 text-[14px]"
                />
              </div>

              <label className="flex items-center gap-2.5 text-[13px] text-[#55433e] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.is_featured)}
                  onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  className="size-4 accent-[#7e331d]"
                />
                <span>Feature this sermon at the top of Homepage &amp; Sermons</span>
              </label>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave(true)}
                  className="flex-1 rounded-[4px] bg-[#7e331d] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#682816] disabled:opacity-60"
                >
                  {saving ? "Saving..." : selectedId ? "Publish / Save Changes" : "Publish Sermon"}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave(false)}
                  className="rounded-[4px] border border-[#dbc1ba] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#221a17] hover:bg-[#fff1ed] disabled:opacity-60"
                >
                  Save as Draft
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
