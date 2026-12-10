import { LuInbox } from "react-icons/lu";

// Shown when a list has no items. `action` is any node (e.g. a <Button>).
function EmptyState({
  icon: Icon = LuInbox,
  title = "لا توجد بيانات بعد",
  description,
  action,
  className = "",
}) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 px-6 py-12 text-center ${className}`}>
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sand-deep text-olive">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </span>
      <h3 className="font-title text-lg font-bold text-ink">{title}</h3>
      {description && <p className="max-w-sm text-sm text-stone">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export default EmptyState;
