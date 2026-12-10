import { useAuthStore } from "../../Store/auth-store";

// Page header for every admin page: title and subtitle on the right,
// primary action and the admin's avatar circle on the left.
// Usage: <AdminTopBar title="البوكسات" subtitle="..." action={<AdminButton icon={LuPlus}>إضافة بوكس</AdminButton>} />
function AdminTopBar({ title, subtitle, action, className = "" }) {
  const user = useAuthStore((state) => state.user);
  const initial = (user?.name ?? "ش").trim().charAt(0) || "ش";

  return (
    <header
      className={`flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="font-title text-[28px] leading-tight font-bold text-olive sm:text-[34px]">{title}</h1>
        {subtitle && <p className="text-[15px] text-stone">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3 self-end sm:self-auto">
        <span
          title={user?.name}
          aria-label={user?.name ? `الحساب: ${user.name}` : "الحساب"}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-olive text-base font-bold text-cream-ink"
        >
          {initial}
        </span>
        {action}
      </div>
    </header>
  );
}

export default AdminTopBar;
