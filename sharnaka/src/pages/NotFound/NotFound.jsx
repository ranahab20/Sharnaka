import { Link } from "react-router-dom";
import { LuHouse, LuShoppingBag } from "react-icons/lu";
import logo from "../../assets/sharnaka.png";

function NotFound() {
  return (
    <section dir="rtl" className="flex min-h-[70vh] items-center justify-center bg-bg2 px-4 py-16">
      <div className="flex w-full max-w-lg flex-col items-center rounded-[28px] border border-border bg-white/80 px-6 py-12 text-center shadow-sm dark:bg-surface">
        <img src={logo} alt="" aria-hidden="true" className="mb-4 h-16 w-16 object-contain" />
        <p className="font-title text-6xl font-bold text-primary">404</p>
        <h1 className="mt-3 font-title text-2xl font-bold text-text">الصفحة غير موجودة</h1>
        <p className="mt-2 max-w-sm text-sm text-text/80">
          يبدو أن هذه الصفحة انتقلت أو لم تعد متوفرة. يمكنك العودة إلى الرئيسية أو تصفح المتجر.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary-deep"
          >
            <LuHouse className="h-4 w-4" aria-hidden="true" />
            الصفحة الرئيسية
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-xl border border-primary bg-white px-5 py-2.5 text-sm font-bold text-primary transition-colors hover:bg-primary/10"
          >
            <LuShoppingBag className="h-4 w-4" aria-hidden="true" />
            تصفح المتجر
          </Link>
        </div>
      </div>
    </section>
  );
}

export default NotFound;
