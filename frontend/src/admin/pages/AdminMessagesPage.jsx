import { useCallback, useEffect, useState } from "react";
import { Check, Lock, Mail, Trash2 } from "lucide-react";
import { apiRequest } from "../../shared/lib/api";
import AdminLayout from "../components/AdminLayout";
import { EmptyState, LoadingSpinner, StatusBanner } from "../../shared/components/UIPrimitives";

function formatTimestamp(isoStr) {
  if (!isoStr) return "";
  return new Date(isoStr).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(null);

  const loadMessages = useCallback(async () => {
    try {
      const qs = filter === "all" ? "" : `?status=${filter}`;
      const data = await apiRequest(`/admin/messages/${qs}`, { auth: true });
      setMessages(Array.isArray(data) ? data : []);
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Unable to load messages." });
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleMarkRead = async (id, currentRead) => {
    try {
      await apiRequest(`/admin/messages/${id}/`, {
        method: "PATCH",
        auth: true,
        body: { is_read: !currentRead },
      });
      await loadMessages();
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Could not update message status." });
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete message from ${name}?`)) return;
    try {
      await apiRequest(`/admin/messages/${id}/`, { method: "DELETE", auth: true });
      setStatus({ type: "success", message: "Message deleted." });
      await loadMessages();
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Could not delete message." });
    }
  };

  return (
    <AdminLayout
      eyebrow="INBOX & PASTORAL CARE"
      title="PRAYER & CONTACT MESSAGES"
      headerRight={
        <div className="flex items-center gap-2">
          {["all", "unread", "read"].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-[4px] border px-3.5 py-1.5 text-[12px] font-semibold capitalize ${
                filter === f
                  ? "border-[#7e331d] bg-[#7e331d] text-white"
                  : "border-[#dbc1ba] bg-white text-[#221a17]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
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
        <LoadingSpinner label="Loading church inbox..." />
      ) : messages.length === 0 ? (
        <EmptyState
          title="No Messages Found"
          description="Submitted visitor inquiries and prayer requests will appear here."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {messages.map((msg) => (
            <article
              key={msg.id}
              className={`rounded-[8px] border bg-white p-6 ${
                msg.is_read ? "border-[#dbc1ba]" : "border-[#7e331d]"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-[20px] uppercase text-[#221a17]">
                      {msg.full_name}
                    </span>
                    <span className="rounded-[4px] bg-[#fff1ed] px-2.5 py-0.5 text-[11px] font-semibold text-[#7e331d]">
                      {msg.topic}
                    </span>
                    {msg.is_confidential && (
                      <span className="inline-flex items-center gap-1 rounded-[4px] bg-[#140c0a] px-2 py-0.5 text-[11px] font-semibold text-[#ffb5a0]">
                        <Lock className="size-3" />
                        Confidential
                      </span>
                    )}
                    {!msg.is_read && (
                      <span className="rounded-[4px] bg-[#c3e7db] px-2 py-0.5 text-[11px] font-semibold text-[#48695f]">
                        Unread
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[13px] text-[#55433e]">
                    <Mail className="inline size-3.5 mr-1" />
                    {msg.email}
                    {msg.phone ? ` · ${msg.phone}` : ""} · {formatTimestamp(msg.created_at)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleMarkRead(msg.id, msg.is_read)}
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3 py-1.5 text-[12px] font-semibold text-[#221a17] hover:bg-[#fff1ed]"
                  >
                    <Check className="size-3.5 text-[#48695f]" />
                    <span>{msg.is_read ? "Mark Unread" : "Mark as Read"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(msg.id, msg.full_name)}
                    className="inline-flex items-center gap-1 rounded-[4px] border border-[#dbc1ba] px-3 py-1.5 text-[12px] font-semibold text-[#7e331d] hover:bg-[#fff1ed]"
                  >
                    <Trash2 className="size-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line text-[14px] leading-[22px] text-[#221a17]">
                {msg.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
