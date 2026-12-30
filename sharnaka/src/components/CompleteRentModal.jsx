import React from "react";
import { useNavigate } from "react-router-dom";
import { LuX, LuCheck, LuArrowLeft, LuPartyPopper } from "react-icons/lu";

const CompleteRentModal = ({
  isOpen = true,
  onClose,
  bookingId = "MK-SUB-4092",
  productName = "فستان المناسبات",
  occasion = "حفل عيد الميلاد",
}) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleGoHome = () => {
    if (onClose) onClose();
    navigate("/");
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 font-sans"
      onClick={onClose}
    >
      {/* Modal Card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[440px] overflow-hidden rounded-[22px] bg-bg2 dark:bg-card border-t-[6px] border-primary shadow-2xl px-7 pt-6 pb-8 text-center transition-colors duration-300"
      >
        {/* Top Row */}
        <div className="flex items-center justify-between mb-6">
          {/* Booking ID Pill */}
          <div className="inline-flex items-center gap-1 rounded-full bg-surface px-3.5 py-1.5 text-xs font-medium text-text">
            <span>رقم الحجز:</span>

            <span dir="ltr" className="font-semibold">
              #{bookingId}
            </span>
          </div>

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white dark:text-[#17241B] transition hover:bg-primary-deep cursor-pointer"
          >
            <LuX className="h-4 w-4 stroke-[2.2]" />
          </button>
        </div>

        {/* Celebration Icon */}
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#F3C5AF] dark:bg-mint-frame">
          <LuPartyPopper
            className="h-7 w-7 text-[#2E3326] dark:text-primary -scale-x-100"
            strokeWidth={1.8}
          />
        </div>

        {/* Title & Subtitle */}
        <h2 className="text-[22px] font-bold text-text mb-2">تم تأكيد الحجز</h2>

        <p className="text-sm text-text/70 leading-relaxed mb-8">
          تم حجز {productName} بنجاح لموعد {occasion}.
        </p>

        {/* Status Steps List */}
        <div className="mx-auto max-w-[240px] space-y-4 mb-9 text-right">
          {/* Step 1: Completed */}
          <div className="flex items-center gap-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-white dark:text-[#17241B]">
              <LuCheck className="h-3.5 w-3.5 stroke-[2.5]" />
            </span>

            <span className="text-sm font-medium text-text/80">
              اختيار الحجز
            </span>
          </div>

          {/* Step 2: Active */}
          <div className="flex items-center gap-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white dark:text-[#17241B]">
              2
            </span>

            <span className="text-sm font-bold text-text">
              التعقيم بالبخار (مجدول)
            </span>
          </div>

          {/* Step 3: Upcoming */}
          <div className="flex items-center gap-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface text-xs font-semibold text-text/80">
              3
            </span>

            <span className="text-sm font-medium text-text/65">
              التوصيل المجاني
            </span>
          </div>
        </div>

        {/* Primary Action Button */}
        <button
          type="button"
          onClick={handleGoHome}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-3.5 px-6 text-sm font-semibold text-white dark:text-[#17241B] shadow-sm transition hover:bg-primary-deep active:scale-[0.99] cursor-pointer"
        >
          <span>العودة إلى الرئيسية</span>
          <LuArrowLeft className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default CompleteRentModal;
