import {
  LuLeaf,
  LuWallet,
  LuRefreshCw,
  LuShoppingBag,
  LuArrowLeftRight,
  LuShieldCheck,
} from "react-icons/lu";

import SectionHeading from "../../../components/SectionHeading";
import Button from "../../../components/Button";

const DEFAULT_ACCOUNT_WELCOME = {
  userName: "",
  activePlanBadge: "",
  memberTag: "",
  greeting: "",
  subtitle:
    "خزانة أطفالكِ تنمو بوعي وتستمر بدون هدر. كل قطعة تعود تمنح فرصة لطفل آخر وتحافظ على بيئتنا السورية الغالية.",
  sterilizationNote: "",

  wallet: {
    title: "محفظة شرنقة التدويرية",
    statusBadge: "رصيد نشط",
    balance: 0,
    currency: "ل.س",
    sourceNote: "",
    useInStoreLabel: "استخدام في المتجر",
    withdrawOrDepositLabel: "سحب أو إيداع",
  },
};

function WelcomeSec({
  data = {},
  onUseInStore,
  onWalletAction,
  className = "",
}) {
  // Merge default data with backend data
  const mergedData = {
    ...DEFAULT_ACCOUNT_WELCOME,
    ...data,
    wallet: {
      ...DEFAULT_ACCOUNT_WELCOME.wallet,
      ...data?.wallet,
    },
  };

  const {
    userName,
    activePlanBadge,
    memberTag,
    greeting,
    subtitle,
    sterilizationNote,
    wallet,
  } = mergedData;

  // Format wallet balance
  const formattedBalance =
    typeof wallet?.balance === "number"
      ? wallet.balance.toLocaleString("en-US")
      : (wallet?.balance ?? 0);

  return (
    <section
      dir="ltr"
      aria-label={`ترحيب ${userName || "بالحساب"}`}
      className={`text-right ${className}`}
    >
      <div className="relative overflow-hidden rounded-[26px] border border-border/70 bg-white p-5 shadow-2xs sm:p-7">
        {/* Subtle Decorative Corner Glow */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-[#eef7f2]"
        />

        <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          {/* Left Column: Wallet Card */}
          <div className="relative overflow-hidden rounded-[22px] border border-[#dceee4] bg-gradient-to-br from-[#e7f4ec] via-[#eef8f3] to-[#f4faf7] p-5 lg:col-span-5">
            <div className="relative z-10">
              {/* Wallet Header + Status */}
              <div className="mb-3 flex items-center justify-between gap-2">
                {wallet?.statusBadge && (
                  <span className="rounded-full bg-[#68be8b] px-3 py-1 text-[10px] font-extrabold text-white shadow-2xs">
                    {wallet.statusBadge}
                  </span>
                )}

                <div className="flex items-center justify-start gap-2">
                  <span className="text-xs font-extrabold text-text sm:text-sm">
                    {wallet?.title}
                  </span>

                  <LuWallet
                    className="h-4 w-4 shrink-0 text-[#1E8349]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Balance Amount */}
              <div className="mb-2 flex items-baseline justify-end gap-1.5">
                <span className="font-title text-3xl font-extrabold text-[#1E8349] sm:text-[34px]">
                  {formattedBalance}
                </span>

                <span className="text-xs font-extrabold text-[#1E8349]/85">
                  {wallet?.currency || "ل.س"}
                </span>
              </div>

              {/* Return Credit Source Note */}
              {wallet?.sourceNote && (
                <div className="mb-5 flex items-center justify-end gap-1.5 text-[11px] font-semibold text-muted">
                  <span>{wallet.sourceNote}</span>

                  <LuRefreshCw
                    className="h-3.5 w-3.5 shrink-0 text-[#9c6b28]"
                    aria-hidden="true"
                  />
                </div>
              )}

              {/* Wallet Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
                <Button
                  type="button"
                  onClick={() => onWalletAction?.(wallet)}
                  radius="rounded-xl"
                  className="flex h-10 shrink-0 items-center justify-center gap-1.5 !border-border/80 !bg-white px-4 text-xs font-extrabold !text-text/85 transition-colors hover:!bg-[#f4f9f6]"
                >
                  <LuArrowLeftRight
                    className="h-3.5 w-3.5 shrink-0 text-text/75"
                    aria-hidden="true"
                  />

                  <span>
                    {wallet?.withdrawOrDepositLabel || "سحب أو إيداع"}
                  </span>
                </Button>

                <Button
                  type="button"
                  onClick={() => onUseInStore?.(wallet)}
                  radius="rounded-xl"
                  className="flex h-10 flex-1 items-center justify-center gap-2 !border-transparent !bg-[#1E8349] px-4 text-xs font-extrabold !text-white shadow-xs transition-colors hover:!bg-[#186b3b]"
                >
                  <LuShoppingBag
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />

                  <span>{wallet?.useInStoreLabel || "استخدام في المتجر"}</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Right Column: User Information */}
          <div className="space-y-4 lg:col-span-7">
            {/* Top Status Badges */}
            <div className="flex flex-wrap items-center justify-end gap-2">
              {memberTag && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-[#f5f8f6] px-3 py-1 text-[11px] font-bold text-text/75">
                  <span>{memberTag}</span>

                  <LuLeaf
                    className="h-3.5 w-3.5 shrink-0 text-[#1E8349]"
                    aria-hidden="true"
                  />
                </span>
              )}

              {activePlanBadge && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4eadc] bg-[#eef8f2] px-3 py-1 text-[11px] font-bold text-[#1E8349]">
                  <span>{activePlanBadge}</span>

                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#1E8349]"
                    aria-hidden="true"
                  />
                </span>
              )}
            </div>

            {/* Greeting & Message */}
            <SectionHeading
              title={greeting || `أهلاً بكِ ${userName} 👋`}
              subtitle={subtitle}
              align="left"
              className="space-y-2"
            />

            {/* Sterilization Verification */}
            {sterilizationNote && (
              <div className="pt-1">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#d6eadf] bg-[#f4faf6] px-3.5 py-1.5 text-[11px] font-bold text-[#1E8349]">
                  <LuShieldCheck
                    className="h-4 w-4 shrink-0 text-[#1E8349]"
                    aria-hidden="true"
                  />

                  <span>{sterilizationNote}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default WelcomeSec;
