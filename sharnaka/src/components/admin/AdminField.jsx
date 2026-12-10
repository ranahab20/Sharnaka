// Label + control + hint/error for admin forms (modal "إنشاء إيجار جديد" style).
// Use adminInputClass from ./admin-styles on the input inside.
function AdminField({ label, htmlFor, hint, error, required = false, children, className = "" }) {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {label && (
        <label htmlFor={htmlFor} className="text-sm font-bold text-olive">
          {label}
          {required && <span className="mr-1 text-rose-ink">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs font-bold text-rose-ink">{error}</p>
      ) : (
        hint && <p className="text-xs text-stone">{hint}</p>
      )}
    </div>
  );
}

export default AdminField;
