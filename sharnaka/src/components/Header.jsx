import { LuCircleDot, LuMenu, LuSunDim, LuX } from "react-icons/lu";
import { IoIosArrowBack, IoIosStarOutline } from "react-icons/io";
import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaRegMoon, FaRegSun, FaUser } from "react-icons/fa";
import Button from "./Button";
import sharn from "../assets/sharnaka.png";
import { getUser, logout } from "../utils/token-storage";
import { LuShoppingBag } from "react-icons/lu";
import { useCartStore } from "../Store/cart-store";
import { LuLogOut } from "react-icons/lu";

function Header() {
  const [isDark, setIsDark] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    const dark = savedTheme === "dark";
    document.documentElement.classList.toggle("dark", dark);
    return dark;
  });
  const [isToggled, setToggle] = useState(false);
  const [user, setUser] = useState(() => getUser());

  const navigate = useNavigate();
  const location = useLocation();

  // Inside Header():
  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + (item.quantity || 1), 0),
  );

  useEffect(() => {
    setUser(getUser());
    setToggle(false);
  }, [location.pathname]);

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

  const handleLogout = () => {
    logout();
    setUser(null);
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
      <div className="sticky top-0 z-50 w-full bg-bg2 dark:bg-surface">
        {/* الشريط العلوي */}
        <div className="flex  min-h-[32px] items-center justify-center gap-[9px] bg-surface-alt px-2 py-1 text-[10px] text-muted">
          <span className="md:hidden">فحص معتمد لجميع القطع</span>
          <span>
            <LuCircleDot color="#58d7bb" />
          </span>
          <span className="text-center hidden md:flex">
            خدمة تجديد وتبادل ملابس الأطفال الأولى في سوريا • شحن مجاني وفحص
            معتمد لجميع القطع
          </span>
          <span>
            <IoIosStarOutline color="#ffce87" />
          </span>
          <span className="">ضمان النظافة والتعقيم</span>
        </div>

        <header className="relative bg-bg2 dark:bg-surface shadow-sm border-b border-border transition-colors w-full">
          <div
            className="container mx-auto px-4 md:px-6 grid grid-cols-[1fr_auto] md:grid-cols-[auto_1fr_auto] items-center h-[73px]"
            dir="rtl"
          >
            {/* Logo & Brand */}
            <div className="flex items-center gap-3">
              <Link
                to="/"
                className="w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center shadow-md shrink-0"
              >
                <img
                  src={sharn}
                  alt="شرنقة"
                  className="w-full h-full object-contain"
                />
              </Link>

              <Link
                to="/"
                className="flex flex-col justify-center no-underline"
              >
                <span className="text-2xl font-black text-text leading-none">
                  شرنقة
                </span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex gap-4 lg:gap-6 justify-center items-center">
              <NavLink to="/" className={desktopNavLinkClass}>
                الرئيسية
              </NavLink>
              <NavLink to="/sub" className={desktopNavLinkClass}>
                اشتراكات الصناديق
              </NavLink>
              <NavLink to="/products" className={desktopNavLinkClass}>
                شراء مستعمل ممتاز
              </NavLink>
              <NavLink to="/sell" className={desktopNavLinkClass}>
                بيع واستبدال
              </NavLink>
              <NavLink to="/rent" className={desktopNavLinkClass}>
                تأجير المناسبات
              </NavLink>
            </nav>

            {/* Actions (Theme Toggle, Auth / User Pill, Mobile Menu Button) */}
            <div className="flex items-center gap-2 md:gap-3">
              <Button
                type="button"
                variant="outline"
                color="secondary"
                radius="rounded-[17px]"
                aria-label={
                  isDark ? "تفعيل الوضع النهاري" : "تفعيل الوضع الليلي"
                }
                className="w-9 h-9 md:w-10 md:h-10 !p-0 flex items-center justify-center"
                onClick={toggleTheme}
              >
                {isDark ? <LuSunDim size={20} /> : <FaRegMoon />}
              </Button>

              {user ? (
                <>
                  <Link
                    to="/cart"
                    aria-label="سلة التسوق"
                    className="relative w-9 h-9 md:w-10 md:h-10 rounded-[17px] border border-border flex items-center justify-center text-text hover:border-primary hover:text-primary transition-colors"
                  >
                    <LuShoppingBag size={19} />

                    {cartCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-700 text-white text-[10px] font-extrabold flex items-center justify-center leading-none shadow-xs">
                        {cartCount}
                      </span>
                    )}
                  </Link>

                  <Link
                    to="/account"
                    className="hidden md:flex items-center gap-2 hover:bg-surface-alt p-1.5 pr-3 rounded-full transition-colors border border-border"
                  >
                    <span className="w-7 h-7 bg-soft-teal text-primary rounded-full flex items-center justify-center text-xs font-bold">
                      {(user?.name || "U").charAt(0).toUpperCase()}
                    </span>
                    <span className="text-[13px] font-bold text-text max-w-[100px] truncate">
                      {(user?.name || "حسابي").split(" ")[0]}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="hidden md:flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-[12px] font-bold text-red-500 transition-colors hover:bg-red-50"
                  >
                    <LuLogOut size={16} />
                    تسجيل الخروج
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="hidden md:flex">
                    <strong className="text-[13px] hover:text-primary transition-colors text-text">
                      تسجيل دخول
                    </strong>
                  </Link>
                  <Link to="/register" className="hidden md:flex">
                    <Button
                      type="button"
                      variant="primary"
                      color="primary"
                      radius="rounded-xl"
                      className="!text-[13px] !py-2 !px-4 hover:-translate-y-1"
                    >
                      إنشاء حساب
                    </Button>
                  </Link>
                </>
              )}

              <Button
                type="button"
                variant="outline"
                color="secondary"
                radius="rounded-[17px]"
                aria-label="القائمة"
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
              className="absolute top-full right-0 left-0 z-50 bg-white dark:bg-surface shadow-lg p-4 md:hidden border-b border-border"
            >
              <nav className="flex flex-col">
                <NavLink to="/" className={mobileNavLinkClass}>
                  الرئيسية <IoIosArrowBack size={18} />
                </NavLink>
                <NavLink to="/sub" className={mobileNavLinkClass}>
                  اشتراكات الصناديق <IoIosArrowBack size={18} />
                </NavLink>
                <NavLink to="/products" className={mobileNavLinkClass}>
                  شراء مستعمل ممتاز <IoIosArrowBack size={18} />
                </NavLink>
                <NavLink to="/exchange" className={mobileNavLinkClass}>
                  بيع واستبدال <IoIosArrowBack size={18} />
                </NavLink>
                <NavLink to="/rent" className={mobileNavLinkClass}>
                  تأجير المناسبات <IoIosArrowBack size={18} />
                </NavLink>
                <NavLink to="/how-it-works" className={mobileNavLinkClass}>
                  كيف نعمل <IoIosArrowBack size={18} />
                </NavLink>

                {user ? (
                  <>
                    <NavLink to="/account" className={mobileNavLinkClass}>
                      الملف الشخصي <FaUser />
                    </NavLink>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center justify-between w-full font-bold py-3 text-sm text-red-500 cursor-pointer"
                    >
                      تسجيل الخروج
                    </button>
                  </>
                ) : (
                  <>
                    <NavLink to="/login" className={mobileNavLinkClass}>
                      تسجيل الدخول <IoIosArrowBack size={18} />
                    </NavLink>
                    <NavLink
                      to="/register"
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
      </div>
    </>
  );
}

export default Header;
