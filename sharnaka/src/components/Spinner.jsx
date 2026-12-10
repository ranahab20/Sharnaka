const SIZES = {
  sm: "h-4 w-4 border-2",
  md: "h-8 w-8 border-[3px]",
  lg: "h-12 w-12 border-4",
};

// Loading indicator. `label` is read by screen readers and shown when `showLabel`.
// `fullPage` centres it in a tall block for page-level loading.
function Spinner({ size = "md", label = "جاري التحميل...", showLabel = false, fullPage = false, className = "" }) {
  const spinner = (
    <span role="status" className={`inline-flex flex-col items-center gap-3 ${className}`}>
      <span
        aria-hidden="true"
        className={`${SIZES[size] ?? SIZES.md} animate-spin rounded-full border-current/25 border-t-current opacity-70`}
      />
      <span className={showLabel ? "text-sm font-bold opacity-70" : "sr-only"}>{label}</span>
    </span>
  );

  if (!fullPage) return spinner;
  return <div className="flex min-h-[50vh] w-full items-center justify-center p-8">{spinner}</div>;
}

export default Spinner;
