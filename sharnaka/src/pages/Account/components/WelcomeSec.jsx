import React, { useState } from "react";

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
import WalletTopUpModal from "./WalletTopUpModal";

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

function WelcomeSec({ data = {}, onUseInStore, className = "" }) {
  // Modal state
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);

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
  const formattedBalance = Number(wallet?.balance ?? 0).toLocaleString("en-US");

  return (
    <section
      dir="ltr"
      aria-label={`ترحيب ${userName || "بالحساب"}`}
      className={`text-right ${className}`}
    >
      <div className="relative overflow-hidden rounded-[26px] border border-border/70 bg-card p-5 shadow-2xs sm:p-7">
        {/* Decorative Corner Glow */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-[#EDE2D0]"
        />

        <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          {/* Wallet Card */}
          <div className="relative overflow-hidden rounded-[22px] border border-[#dceee4] bg-card p-5 lg:col-span-5">
            <div className="relative z-10">
              {/* Wallet Header */}
              <div className="mb-3 flex items-center justify-between gap-2">
                {wallet?.statusBadge && (
                  <span className="rounded-full bg-primary px-3 py-1 text-[10px] font-extrabold text-white shadow-2xs">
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

              {/* Wallet Balance */}
              <div className="mb-2 flex items-baseline justify-end gap-1.5">
                <span className="font-title text-3xl font-extrabold text-primary sm:text-[34px]">
                  {formattedBalance}
                </span>

                <span className="text-xs font-extrabold text-primary/85">
                  {wallet?.currency || "ل.س"}
                </span>
              </div>

              {/* Source Note */}
              {wallet?.sourceNote && (
                <div className="mb-5 flex items-center justify-end gap-1.5 text-[11px] font-semibold text-text">
                  <span>{wallet.sourceNote}</span>

                  <LuRefreshCw
                    className="h-3.5 w-3.5 shrink-0 text-[#9c6b28]"
                    aria-hidden="true"
                  />
                </div>
              )}

              {/* Wallet Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
                {/* Deposit Button */}
                <Button
                  type="button"
                  onClick={() => setIsTopUpOpen(true)}
                  radius="rounded-xl"
                  className="flex h-10 shrink-0 items-center justify-center gap-1.5 !border-border/80 !bg-card px-4 text-xs font-extrabold !text-text/85 transition-colors hover:!bg-[#f4f9f6]"
                >
                  <LuArrowLeftRight
                    className="h-3.5 w-3.5 shrink-0 text-text/75"
                    aria-hidden="true"
                  />

                  <span>
                    {wallet?.withdrawOrDepositLabel || "سحب أو إيداع"}
                  </span>
                </Button>

                {/* Shop Button */}
                <Button
                  type="button"
                  onClick={() => onUseInStore?.(wallet)}
                  radius="rounded-xl"
                  className="flex h-10 flex-1 items-center justify-center gap-2 !border-transparent !bg-primary px-4 text-xs font-extrabold !text-white shadow-xs transition-colors hover:!bg-[#186b3b]"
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

          {/* User Information */}
          <div className="space-y-4 lg:col-span-7">
            {/* Status Badges */}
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
                    className="h-1.5 w-1.5 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                </span>
              )}
            </div>

            {/* Greeting */}
            <SectionHeading
              title={greeting || `أهلاً بكِ ${userName} 👋`}
              subtitle={subtitle}
              align="left"
              className="space-y-2"
            />

            {/* Sterilization Note */}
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

      {/* Wallet Top-Up Modal */}
      {isTopUpOpen && (
        <WalletTopUpModal onClose={() => setIsTopUpOpen(false)} />
      )}
    </section>
  );
}

export default WelcomeSec;
