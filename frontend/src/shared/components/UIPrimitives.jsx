import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

export function LoadingSpinner({ label = "Loading...", dark = false }) {
  return (
    <div
      className={`flex items-center justify-center gap-3 py-12 ${
        dark ? "text-[#dbc1ba]" : "text-[#55433e]"
      }`}
    >
      <Loader2 className="size-5 animate-spin text-[#7e331d]" />
      <span className="text-[14px] font-medium">{label}</span>
    </div>
  );
}

export function EmptyState({ title, description, action, dark = false }) {
  return (
    <div
      className={`rounded-[8px] border p-8 text-center ${
        dark
          ? "border-[#55433e] bg-[#261e1b] text-[#feede9]"
          : "border-[#dbc1ba] bg-white text-[#221a17]"
      }`}
    >
      <h3 className="font-display text-[22px] uppercase">{title}</h3>
      {description && (
        <p className={`mt-2 text-[14px] ${dark ? "text-[#dbc1ba]" : "text-[#55433e]"}`}>
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function StatusBanner({ type = "error", message, onDismiss }) {
  if (!message) return null;
  const isSuccess = type === "success";
  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-[4px] border px-4 py-3 text-[14px] ${
        isSuccess
          ? "border-[#48695f] bg-[#c3e7db] text-[#1f3c33]"
          : "border-[#7e331d] bg-[#fff1ed] text-[#7e331d]"
      }`}
    >
      <div className="flex items-start gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
        ) : (
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
        )}
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-[12px] font-semibold underline opacity-80 hover:opacity-100"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
