import { LuCircleCheck, LuCircleAlert, LuInfo, LuX } from "react-icons/lu";
import { useToastStore } from "../Store/toast-store";

const STYLES = {
  success: { box: "border-[#cce7d7] bg-[#e9f6ee] text-[#156336]", Icon: LuCircleCheck },
  error: { box: "border-rose bg-rose-soft text-rose-ink", Icon: LuCircleAlert },
  info: { box: "border-sand bg-white text-ink", Icon: LuInfo },
};

// Renders the toast queue. Mounted once in App.jsx. Use `toast` from
// src/Store/toast-store.js to show messages.
function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  return (
    <div
      dir="rtl"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-4 z-[200] flex flex-col items-center gap-2 px-4"
    >
      {toasts.map(({ id, type, message }) => {
        const { box, Icon } = STYLES[type] ?? STYLES.info;
        return (
          <div
            key={id}
            role={type === "error" ? "alert" : "status"}
            className={`pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border px-4 py-3 text-sm font-bold shadow-md ${box}`}
          >
            <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p className="flex-1 leading-relaxed">{message}</p>
            <button
              type="button"
              onClick={() => dismiss(id)}
              aria-label="إغلاق التنبيه"
              className="shrink-0 cursor-pointer rounded-lg p-0.5 opacity-70 hover:opacity-100"
            >
              <LuX className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default Toaster;
