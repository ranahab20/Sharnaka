import {
  LuChevronDown,
  LuCircleDot,
  LuLayoutDashboard,
  LuLogOut,
  LuMenu,
  LuShoppingBag,
  LuSunDim,
  LuUser,
  LuX,
} from "react-icons/lu";
import { IoIosArrowBack, IoIosStarOutline } from "react-icons/io";
import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { FaRegMoon, FaUser } from "react-icons/fa";
import Button from "./Button";
import sharn from "../assets/sharnaka.png";
import { useAuthStore } from "../Store/auth-store";
import { useCartCount } from "../hooks/use-cart";

const NAV_LINKS = [
  { to: "/", label: "الرئيسية", end: true },
  { to: "/sub", label: "اشتراكات الصناديق" },
  { to: "/products", label: "شراء مستعمل ممتاز" },
  { to: "/sell", label: "بيع واستبدال" },
  { to: "/rent", label: "تأجير المناسبات" },
];

// Avatar pill that opens the account menu (account / admin / logout).
function UserMenu({ user, isAdmin, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const itemClass =
    "flex w-full items-center gap-2 px-4 py-2.5 text-right text-[13px] font-bold text-text transition-colors hover:bg-surface";

  return (
    <div ref={ref} className="relative hidden md:block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex cursor-pointer items-center gap-2 rounded-full border border-border p-1.5 pr-3 transition-colors hover:bg-surface"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-soft-teal text-xs font-bold text-primary">
          {(user?.name || "ش").trim().charAt(0).toUpperCase()}
        </span>
        <span className="max-w-[100px] truncate text-[13px] font-bold text-text">
          {(user?.name || "حسابي").split(" ")[0]}
        </span>
        <LuChevronDown className="h-4 w-4 text-text" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute left-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-border bg-white py-1 shadow-md dark:bg-surface"
        >
          <Link to="/account" role="menuitem" onClick={() => setOpen(false)} className={itemClass}>
            <LuUser className="h-4 w-4" aria-hidden="true" />
            حسابي
          </Link>
          {isAdmin && (
            <Link to="/admin" role="menuitem" onClick={() => setOpen(false)} className={itemClass}>
              <LuLayoutDashboard className="h-4 w-4" aria-hidden="true" />
              لوحة الإدارة
            </Link>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className={`${itemClass} cursor-pointer !text-red-600`}
          >
            <LuLogOut className="h-4 w-4" aria-hidden="true" />
            تسجيل الخروج
          </button>
        </div>
      )}
    </div>
  );
}

function Header() {
  const [isDark, setIsDark] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    const dark = savedTheme === "dark";
    document.documentElement.classList.toggle("dark", dark);
    return dark;
  });
  const [isToggled, setToggle] = useState(false);
  const headerRef = useRef(null);

  // Close the mobile menu when the route changes (links, back button).
  const { pathname } = useLocation();
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setToggle(false);
  }

  // Close the mobile menu on Escape or a tap outside the header.
  useEffect(() => {
    if (!isToggled) return undefined;
    const onPointerDown = (event) => {
      if (!headerRef.current?.contains(event.target)) setToggle(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setToggle(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [isToggled]);

  // Auth store: updates immediately on login and logout.
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const logout = useAuthStore((state) => state.logout);

  // Backend cart (only fetched when logged in).
  const cartCount = useCartCount();

  const navigate = useNavigate();

  const toggleTheme = () => {
    setIsDark((prev) => {
      const newTheme = !prev;
      document.documentElement.classList.toggle("dark", newTheme);
      localStorage.setItem("theme", newTheme ? "dark" : "light");
      return newTheme;
    });
  };

  const handleToggle = () => {
    setToggle((prev) => !prev);
  };

  const closeMenu = () => setToggle(false);

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate("/");
  };

  const desktopNavLinkClass = ({ isActive }) =>
    isActive
      ? "text-text border-b-2 border-b-primary font-bold text-[13px] pb-1"
      : "text-text font-bold text-[13px] hover:text-text transition-colors pb-1";

  const mobileNavLinkClass = ({ isActive }) =>
    isActive
      ? "flex items-center justify-between w-full border-b border-border font-bold py-3 text-sm text-primary"
      : "flex items-center justify-between w-full border-b border-border font-bold py-3 text-sm text-text";

  return (
    <>
      {/* الشريط العلوي */}
      <div className="flex justify-center items-center gap-[9px] min-h-[32px] text-[10px] bg-surface-alt text-muted px-2 py-1">
        <span>
          <LuCircleDot color="#58d7bb" />
        </span>
        <span className="text-center">
          خدمة تجديد وتبادل ملابس الأطفال الأولى في سوريا • شحن مجاني وفحص معتمد
          لجميع القطع
        </span>
        <span>
          <IoIosStarOutline color="#ffce87" />
        </span>
        <span>ضمان النظافة والتعقيم</span>
      </div>

      <header ref={headerRef} className="relative bg-bg2 dark:bg-surface shadow-sm border-b border-border transition-colors w-full">
        <div
          className="container mx-auto px-4 md:px-6 grid grid-cols-[1fr_auto] md:grid-cols-[auto_1fr_auto] items-center h-[73px]"
          dir="rtl"
        >
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-bg2 flex items-center justify-center shadow-md shrink-0"
            >
              <img src={sharn} alt="شرنقة" className="w-full h-full object-contain" />
            </Link>

            <Link to="/" className="flex flex-col justify-center no-underline">
              <span className="text-2xl font-black text-text leading-none">شرنقة</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex gap-4 lg:gap-6 justify-center items-center">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={desktopNavLinkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Actions (Theme Toggle, Cart, User Menu / Auth, Mobile Menu Button) */}
          <div className="flex items-center gap-2 md:gap-3">
            <Button
              type="button"
              variant="outline"
              color="secondary"
              radius="rounded-[17px]"
              aria-label={isDark ? "تفعيل الوضع النهاري" : "تفعيل الوضع الليلي"}
              className="w-9 h-9 md:w-10 md:h-10 !p-0 flex items-center justify-center"
              onClick={toggleTheme}
            >
              {isDark ? <LuSunDim size={20} /> : <FaRegMoon />}
            </Button>

            {isAuthenticated ? (
              <>
                <Link
                  to="/cart"
                  aria-label={cartCount > 0 ? `سلة التسوق: ${cartCount} قطع` : "سلة التسوق"}
                  className="relative w-9 h-9 md:w-10 md:h-10 rounded-[17px] border border-border flex items-center justify-center text-text hover:border-primary hover:text-primary transition-colors"
                >
                  <LuShoppingBag size={19} />

                  {cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-700 text-white text-[10px] font-extrabold flex items-center justify-center leading-none shadow-xs">
                      {cartCount}
                    </span>
                  )}
                </Link>

                <UserMenu user={user} isAdmin={isAdmin} onLogout={handleLogout} />
              </>
            ) : (
              <>
                <Link to="/login" className="hidden md:flex">
                  <strong className="text-[13px] hover:text-primary transition-colors text-text">
                    تسجيل دخول
                  </strong>
                </Link>
                <Link
                  to="/register"
                  className="hidden md:inline-flex items-center rounded-xl border border-primary bg-primary px-4 py-2 text-[13px] text-white transition-all duration-200 hover:-translate-y-1 hover:bg-primary-deep"
                >
                  إنشاء حساب
                </Link>
              </>
            )}

            <Button
              type="button"
              variant="outline"
              color="secondary"
              radius="rounded-[17px]"
              aria-label="القائمة"
              aria-expanded={isToggled}
              onClick={handleToggle}
              className="md:hidden w-9 h-9 !p-0 flex items-center justify-center"
            >
              {isToggled ? <LuX size={20} /> : <LuMenu size={20} />}
            </Button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {isToggled && (
          <div
            dir="rtl"
            className="absolute top-full right-0 left-0 z-50 max-h-[calc(100dvh-110px)] overflow-y-auto bg-white dark:bg-surface shadow-lg p-4 md:hidden border-b border-border"
          >
            <nav className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={closeMenu}
                  className={mobileNavLinkClass}
                >
                  {link.label} <IoIosArrowBack size={18} />
                </NavLink>
              ))}
              <NavLink to="/how-it-works" onClick={closeMenu} className={mobileNavLinkClass}>
                كيف نعمل <IoIosArrowBack size={18} />
              </NavLink>

              {isAuthenticated ? (
                <>
                  <NavLink to="/account" onClick={closeMenu} className={mobileNavLinkClass}>
                    حسابي <FaUser />
                  </NavLink>
                  {isAdmin && (
                    <NavLink to="/admin" onClick={closeMenu} className={mobileNavLinkClass}>
                      لوحة الإدارة <LuLayoutDashboard size={18} />
                    </NavLink>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center justify-between w-full font-bold py-3 text-sm text-red-500 cursor-pointer"
                  >
                    تسجيل الخروج <LuLogOut size={18} />
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/login" onClick={closeMenu} className={mobileNavLinkClass}>
                    تسجيل الدخول <IoIosArrowBack size={18} />
                  </NavLink>
                  <NavLink
                    to="/register"
                    onClick={closeMenu}
                    className="flex items-center justify-between w-full font-bold py-3 text-sm text-text"
                  >
                    إنشاء حساب <IoIosArrowBack size={18} />
                  </NavLink>
                </>
              )}
            </nav>
          </div>
        )}
      </header>
    </>
  );
}

export default Header;
