import { LuTriangleAlert, LuRefreshCw } from "react-icons/lu";
import { getErrorMessage } from "../lib/errors";

// Shown when a query fails. Pass the query `error` (message is derived in Arabic)
// or a ready `message`. `onRetry` shows a retry button (e.g. query.refetch).
function ErrorState({ error, message, title = "تعذر تحميل البيانات", onRetry, className = "" }) {
  const text = message ?? getErrorMessage(error);
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center gap-3 px-6 py-12 text-center ${className}`}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose text-rose-ink">
        <LuTriangleAlert className="h-7 w-7" aria-hidden="true" />
      </span>
      <h3 className="font-title text-lg font-bold text-ink">{title}</h3>
      {text && <p className="max-w-sm text-sm text-stone">{text}</p>}
      {onRetry && (
        <button
          type="button"
          onClick={() => onRetry()}
          className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-sand-line bg-white px-5 py-2.5 text-sm font-bold text-olive transition-colors hover:bg-cream"
        >
          <LuRefreshCw className="h-4 w-4" aria-hidden="true" />
          إعادة المحاولة
        </button>
      )}
    </div>
  );
}

export default ErrorState;
