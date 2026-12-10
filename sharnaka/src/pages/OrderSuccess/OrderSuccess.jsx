import { Link, useParams } from "react-router-dom";
import { LuCircleCheck } from "react-icons/lu";

// Placeholder. The checkout slice fills this page (order summary from useCheckout).
function OrderSuccess() {
  const { checkoutId } = useParams();

  return (
    <section dir="rtl" className="flex min-h-[60vh] items-center justify-center bg-bg2 px-4 py-16">
      <div className="flex w-full max-w-lg flex-col items-center rounded-[28px] border border-border bg-white/80 px-6 py-12 text-center shadow-sm dark:bg-surface">
        <LuCircleCheck className="h-14 w-14 text-primary" aria-hidden="true" />
        <h1 className="mt-4 font-title text-2xl font-bold text-text">تم تأكيد طلبك بنجاح</h1>
        <p className="mt-2 text-sm text-text/80">رقم الطلب: #{checkoutId}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/account"
            className="inline-flex items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary-deep"
          >
            الذهاب إلى حسابي
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center rounded-xl border border-primary bg-white px-5 py-2.5 text-sm font-bold text-primary transition-colors hover:bg-primary/10"
          >
            متابعة التسوق
          </Link>
        </div>
      </div>
    </section>
  );
}

export default OrderSuccess;
