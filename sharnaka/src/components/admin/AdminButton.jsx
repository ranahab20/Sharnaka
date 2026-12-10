import { BUTTON_VARIANTS } from "./admin-styles";

// Admin button. variant: primary | secondary | danger | ghost.
// `icon` is a react-icons component shown before the label; `loading` disables it.
function AdminButton({
  variant = "primary",
  icon: Icon,
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={[
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-[22px] py-3 text-[15px] font-bold whitespace-nowrap transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-55",
        BUTTON_VARIANTS[variant] ?? BUTTON_VARIANTS.primary,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : (
        Icon && <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      )}
      {children}
    </button>
  );
}

export default AdminButton;
