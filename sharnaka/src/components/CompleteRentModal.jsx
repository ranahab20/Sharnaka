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
        className="relative w-full max-w-[440px] overflow-hidden rounded-[22px] bg-[#F7F6F2] border-t-[6px] border-[#3F4832] shadow-2xl px-7 pt-6 pb-8 text-center"
      >
        {/* Top Row: Booking Badge (Right in RTL) & Close Button (Left in RTL) */}
        <div className="flex items-center justify-between mb-6">
          {/* Booking ID Pill */}
          <div className="inline-flex items-center gap-1 rounded-full bg-[#EFE4D2] px-3.5 py-1.5 text-xs font-medium text-[#4A473E]">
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
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3F4832] text-white transition hover:bg-[#313827] cursor-pointer"
          >
            <LuX className="h-4 w-4 stroke-[2.2]" />
          </button>
        </div>

        {/* Center Confetti / Celebration Icon */}
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#F3C5AF]">
          <LuPartyPopper
            className="h-7 w-7 text-[#2E3326] -scale-x-100"
            strokeWidth={1.8}
          />
        </div>

        {/* Title & Subtitle */}
        <h2 className="text-[22px] font-bold text-[#2C3026] mb-2">
          تم تأكيد الحجز
        </h2>
        <p className="text-sm text-[#6B6D65] leading-relaxed mb-8">
          تم حجز {productName} بنجاح لموعد {occasion}.
        </p>

        {/* Status Steps List */}
        <div className="mx-auto max-w-[240px] space-y-4 mb-9 text-right">
          {/* Step 1: Completed */}
          <div className="flex items-center gap-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3F4832] text-white">
              <LuCheck className="h-3.5 w-3.5 stroke-[2.5]" />
            </span>
            <span className="text-sm font-medium text-[#5A5D55]">
              اختيار الحجز
            </span>
          </div>

          {/* Step 2: Active / Current */}
          <div className="flex items-center gap-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3F4832] text-xs font-semibold text-white">
              2
            </span>
            <span className="text-sm font-bold text-[#2C3026]">
              التعقيم بالبخار (مجدول)
            </span>
          </div>

          {/* Step 3: Upcoming */}
          <div className="flex items-center gap-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFE4D2] text-xs font-semibold text-[#5A564C]">
              3
            </span>
            <span className="text-sm font-medium text-[#7B7D75]">
              التوصيل المجاني
            </span>
          </div>
        </div>

        {/* Primary Action Button */}
        <button
          type="button"
          onClick={handleGoHome}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#3F4832] py-3.5 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#313827] active:scale-[0.99] cursor-pointer"
        >
          <span>العودة إلى الرئيسية</span>
          <LuArrowLeft className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default CompleteRentModal;
