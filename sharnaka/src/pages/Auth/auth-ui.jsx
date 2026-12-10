import { LuCircleAlert } from "react-icons/lu";

// Small form pieces shared by the login and register pages (field states 05.15).

export function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 flex items-center gap-1 text-[11px] font-bold text-rose-ink">
      <LuCircleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export function FormAlert({ message }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-xl border border-rose bg-rose-soft px-3 py-2 text-xs font-bold text-rose-ink"
    >
      <LuCircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

export function SoonBadge({ inline = false }) {
  return (
    <span
      className={`rounded-full bg-sand-deep px-1.5 py-px text-[9px] font-extrabold text-olive ${
        inline ? "" : "absolute -top-2 left-2"
      }`}
    >
      قريباً
    </span>
  );
}
