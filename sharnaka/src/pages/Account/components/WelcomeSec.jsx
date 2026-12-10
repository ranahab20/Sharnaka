import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LuLeaf, LuPlus, LuShieldCheck, LuShoppingBag, LuWallet } from "react-icons/lu";
import Spinner from "../../../components/Spinner";
import { formatNumber, CURRENCY } from "../../../lib/format";
import WalletTopUpModal from "../shared/WalletTopUpModal";
import { ActionButton } from "../shared/ui";

// Greeting with the real profile and the wallet card (balance + top-up).
function WelcomeSec({ profile, walletQuery, activeSubscription }) {
  const navigate = useNavigate();
  const [topUpOpen, setTopUpOpen] = useState(false);
  const balance = Number(walletQuery.data?.walletBalance ?? profile?.walletBalance ?? 0);
  const firstName = profile?.name?.split(" ")[0] ?? "";

  return (
    <section aria-labelledby="account-welcome" className="mb-10">
      <div className="relative grid grid-cols-1 gap-6 overflow-hidden rounded-[28px] border border-sand-line bg-sand-deep/60 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-sand"
        />

        <div className="relative space-y-4 lg:col-span-7">
          <div className="flex flex-wrap gap-2">
            {activeSubscription && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-olive px-3 py-1 text-xs font-bold text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-sage-pale" aria-hidden="true" />
                مشتركة في {activeSubscription.plan?.name}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sand-line bg-white px-3 py-1 text-xs font-bold text-olive">
              <LuLeaf className="h-3.5 w-3.5" aria-hidden="true" />
              عضوة في عائلة شرنقة
            </span>
          </div>

          <h1 id="account-welcome" className="font-title text-3xl font-bold text-olive sm:text-4xl">
            أهلاً بكِ {firstName} 👋
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-stone sm:text-base">
            خزانة أطفالكِ تنمو بوعي وتستمر بدون هدر. كل قطعة تعود تمنح فرصة لطفل آخر وتحافظ على بيئتنا السورية الغالية.
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-stone">
            {profile?.email && <span dir="ltr">{profile.email}</span>}
            {profile?.phone && <span dir="ltr">{profile.phone}</span>}
            {profile?.address && <span>{profile.address}</span>}
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-sand-line bg-white px-3 py-1.5 text-xs font-bold text-olive">
            <LuShieldCheck className="h-4 w-4" aria-hidden="true" />
            جميع القطع معقمة ومفحوصة 100% قبل وصولها إليكِ
          </span>
        </div>

        <div className="relative rounded-[22px] border border-sand-line bg-white p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-bold text-ink">
              <LuWallet className="h-4 w-4 text-olive" aria-hidden="true" />
              محفظة شرنقة
            </span>
            <span className="rounded-full bg-olive px-3 py-1 text-[11px] font-bold text-white">رصيد نشط</span>
          </div>

          <div className="mb-4 flex min-h-12 items-baseline gap-2">
            {walletQuery.isLoading ? (
              <Spinner size="sm" label="جاري تحميل الرصيد" />
            ) : (
              <>
                <span data-testid="wallet-balance" className="font-title text-4xl font-bold text-olive">
                  {formatNumber(balance)}
                </span>
                <span className="text-sm font-bold text-olive/80">{CURRENCY}</span>
              </>
            )}
          </div>
          {walletQuery.isError && (
            <p className="mb-3 text-xs font-bold text-rose-ink">تعذر تحديث الرصيد، المعروض آخر رصيد معروف.</p>
          )}

          <div className="flex flex-wrap gap-2.5">
            <ActionButton tone="outline" className="h-11 px-4" onClick={() => setTopUpOpen(true)}>
              <LuPlus className="h-4 w-4" aria-hidden="true" />
              شحن المحفظة
            </ActionButton>
            <ActionButton tone="solid" className="h-11 flex-1 px-4" onClick={() => navigate("/products")}>
              <LuShoppingBag className="h-4 w-4" aria-hidden="true" />
              استخدام في المتجر
            </ActionButton>
          </div>
        </div>
      </div>

      <WalletTopUpModal
        open={topUpOpen}
        onClose={() => setTopUpOpen(false)}
        currentBalance={balance}
      />
    </section>
  );
}

export default WelcomeSec;
