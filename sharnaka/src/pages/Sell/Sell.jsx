import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { LuCircleCheck, LuLock } from "react-icons/lu";
import { useAuthStore } from "../../Store/auth-store";
import HeroSell from "./Components/HeroSell";
import ItemDetails from "./Components/ItemDetails";
import { AcceptanceCriteria, MyTradeIns } from "./Components/Standars";

// /sell is a public route; the form itself needs a logged-in parent.
function Sell() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const location = useLocation();
  const [lastSubmitted, setLastSubmitted] = useState(null);

  return (
    <div className="bg-bg2">
      <HeroSell />
      <div className="mx-auto max-w-[1216px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {lastSubmitted && (
          <div role="status" className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-sage bg-sage-pale/50 px-4 py-3">
            <LuCircleCheck className="h-5 w-5 text-olive" aria-hidden="true" />
            <p className="flex-1 text-sm font-bold text-olive">
              استلمنا طلب البيع رقم #TR-{lastSubmitted.id} وهو الآن قيد المراجعة.
            </p>
            <Link to="/account?tab=tradeIns#orders" className="text-sm font-bold text-olive underline">
              متابعة الطلب في حسابي
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            {isAuthenticated ? (
              <ItemDetails onSubmitted={setLastSubmitted} />
            ) : (
              <div className="rounded-[24px] border border-sand-line bg-sand-deep/60 p-8 text-center">
                <LuLock className="mx-auto mb-3 h-8 w-8 text-olive" aria-hidden="true" />
                <h2 className="font-title mb-2 text-xl font-bold text-olive">سجلي الدخول لبيع قطع طفلك</h2>
                <p className="mb-5 text-sm text-stone">نحتاج حسابك لإيداع رصيد القطع المقبولة في محفظتك ومتابعة طلباتك.</p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Link
                    to="/login"
                    state={{ from: location.pathname }}
                    className="inline-flex h-11 items-center rounded-xl bg-olive px-6 text-sm font-bold text-white hover:bg-ink"
                  >
                    تسجيل الدخول
                  </Link>
                  <Link
                    to="/register"
                    state={{ from: location.pathname }}
                    className="inline-flex h-11 items-center rounded-xl border border-sand-line bg-white px-6 text-sm font-bold text-olive hover:bg-cream"
                  >
                    إنشاء حساب
                  </Link>
                </div>
              </div>
            )}
          </div>
          <div className="space-y-6 lg:col-span-4">
            <AcceptanceCriteria />
            {isAuthenticated && <MyTradeIns />}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Sell;
