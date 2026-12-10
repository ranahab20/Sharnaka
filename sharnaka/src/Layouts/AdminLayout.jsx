import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LuLogOut, LuMenu, LuX } from "react-icons/lu";
import logo from "../assets/sharnaka.png";
import { useAuthStore } from "../Store/auth-store";
import { ADMIN_NAV } from "./admin-nav";

const navItemClass = ({ isActive }) =>
  [
    "flex h-12 w-full items-center gap-3 rounded-[14px] px-4 text-base transition-colors",
    isActive
      ? "bg-olive-soft font-bold text-white"
      : "font-medium text-cream-ink hover:bg-white/10",
  ].join(" ");

// Sidebar content, shared by the fixed desktop sidebar and the mobile drawer.
function SidebarContent({ onNavigate, onLogout }) {
  return (
    <div className="flex h-full flex-col gap-2 overflow-y-auto bg-olive px-5 pt-8 pb-7">
      <div className="flex flex-col items-center gap-1 pb-7">
        <NavLink to="/admin" onClick={onNavigate} className="flex items-center gap-1.5">
          <img src={logo} alt="" aria-hidden="true" className="h-9 w-9 object-contain" />
          <span className="font-title text-[26.5px] leading-[42px] font-bold text-cream-ink">شرنقة</span>
        </NavLink>
        <span className="text-[13px] font-medium text-sage">لوحة الإدارة</span>
      </div>

      <nav aria-label="قائمة الإدارة" className="flex flex-col gap-2">
        {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onNavigate} className={navItemClass}>
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="min-h-6 flex-1" />

      <button
        type="button"
        onClick={onLogout}
        className="flex h-12 w-full cursor-pointer items-center gap-3 rounded-[14px] px-4 text-base font-medium text-cream-ink transition-colors hover:bg-white/10"
      >
        <LuLogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span>تسجيل الخروج</span>
      </button>
    </div>
  );
}

// Admin shell: dark olive sidebar on the right, cream content area.
// Below lg the sidebar becomes a drawer opened from a slim top bar.
// Pages render their own <AdminTopBar /> (title, subtitle, action, avatar).
function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    setDrawerOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  const closeDrawer = () => setDrawerOpen(false);

  // The admin panel has no dark theme. Drop the class the shop header may have
  // set; the header puts it back from localStorage when it mounts again.
  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);

  return (
    <div dir="rtl" className="flex min-h-screen bg-cream font-baloo text-ink">
      {/* Desktop sidebar (first child = right side in RTL) */}
      <aside className="sticky top-0 hidden h-screen w-[280px] shrink-0 lg:block">
        <SidebarContent onLogout={handleLogout} />
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden" role="dialog" aria-modal="true" aria-label="قائمة الإدارة">
          <button
            type="button"
            aria-label="إغلاق القائمة"
            onClick={closeDrawer}
            className="absolute inset-0 h-full w-full cursor-default bg-ink/50"
          />
          <aside className="absolute inset-y-0 right-0 w-[280px] max-w-[85vw] shadow-md">
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="إغلاق القائمة"
              className="absolute top-3 left-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] text-cream-ink hover:bg-white/10"
            >
              <LuX className="h-5 w-5" aria-hidden="true" />
            </button>
            <SidebarContent onNavigate={closeDrawer} onLogout={handleLogout} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <div className="sticky top-0 z-40 flex h-14 items-center justify-between bg-olive px-4 lg:hidden">
          <NavLink to="/admin" className="flex items-center gap-1.5">
            <img src={logo} alt="" aria-hidden="true" className="h-7 w-7 object-contain" />
            <span className="font-title text-xl font-bold text-cream-ink">شرنقة</span>
          </NavLink>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="فتح القائمة"
            aria-expanded={drawerOpen}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-cream-ink hover:bg-white/10"
          >
            <LuMenu className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <main className="flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
