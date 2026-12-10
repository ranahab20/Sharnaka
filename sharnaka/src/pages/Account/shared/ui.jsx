import Spinner from "../../../components/Spinner";
import ErrorState from "../../../components/ErrorState";

// Layout pieces shared by the account, subscription and child pages.

// Section heading with the olive bar used across the account design.
export function SectionTitle({ title, subtitle, action, id }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 id={id} className="font-title flex items-center gap-2 text-xl font-bold text-olive sm:text-2xl">
          <span aria-hidden="true" className="inline-block h-6 w-1.5 rounded-full bg-olive" />
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-sm text-stone">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ as: Tag = "div", className = "", children, ...rest }) {
  return (
    <Tag className={`rounded-[24px] border border-sand-line bg-sand-deep/60 p-5 sm:p-6 ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

// Renders loading / error / content for one query.
export function QueryBlock({ query, loadingLabel, errorTitle, children }) {
  if (query.isLoading) {
    return (
      <div className="flex justify-center py-10 text-olive">
        <Spinner label={loadingLabel} showLabel />
      </div>
    );
  }
  if (query.isError) {
    return <ErrorState error={query.error} title={errorTitle} onRetry={query.refetch} className="py-8" />;
  }
  return children;
}

// Small outline/solid action used inside cards.
export function ActionButton({ tone = "outline", className = "", children, ...rest }) {
  const tones = {
    solid: "border-olive bg-olive text-white hover:bg-ink",
    outline: "border-sand-line bg-white text-olive hover:bg-cream",
    danger: "border-rose bg-white text-rose-ink hover:bg-[#fff2f0]",
  };
  return (
    <button
      type="button"
      className={`inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${tones[tone] ?? tones.outline} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
