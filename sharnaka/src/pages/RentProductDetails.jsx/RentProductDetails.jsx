import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  LuCalendarDays,
  LuShieldCheck,
  LuRefreshCw,
  LuLeaf,
  LuCheck,
} from "react-icons/lu";
import CompleteRentModal from "../../components/CompleteRentModal";

import rent from "../../assets/rent.png";
import rent1 from "../../assets/rent1.png";
import rent2 from "../../assets/rent2.png";
import rent3 from "../../assets/rent3.png";
import rent4 from "../../assets/rent4.png";
import rent5 from "../../assets/rent5.png";

const PRODUCTS = [
  {
    id: 1,
    name: "فستان أخضر أنيق للبنات",
    brand: "Jacadi Paris / Mayoral",
    price: 60000,
    deposit: 35000,
    size: ["3-4 سنوات", "5-6 سنوات"],
    image: rent,
    description:
      "فستان مناسبات أنيق بتصميم مميز وخامات ناعمة، مناسب للأعياد والحفلات والمناسبات الخاصة.",
  },
  {
    id: 2,
    name: "بدلة أطفال كلاسيكية للمناسبات",
    brand: "Mayoral",
    price: 55000,
    deposit: 35000,
    size: ["3-4 سنوات", "5-6 سنوات"],
    image: rent1,
    description:
      "بدلة أطفال أنيقة بتصميم كلاسيكي، مثالية للمناسبات والحفلات العائلية.",
  },
  {
    id: 3,
    name: "فستان مناسبات مطرز",
    brand: "Jacadi Paris",
    price: 68000,
    deposit: 35000,
    size: ["3-4 سنوات", "5-6 سنوات"],
    image: rent2,
    description:
      "فستان مناسبات راقٍ بتطريزات زهرية جميلة وألوان هادئة، مصمم ليمنح طفلتك إطلالة مميزة في أجمل المناسبات.",
  },
  {
    id: 4,
    name: "حذاء مناسبات أنيق للأطفال",
    brand: "Mayoral",
    price: 25000,
    deposit: 15000,
    size: ["مقاس 25", "مقاس 26"],
    image: rent3,
    description: "حذاء أنيق ومريح لإكمال إطلالة طفلك في المناسبات.",
  },
  {
    id: 5,
    name: "فستان وردي ناعم للبنات",
    brand: "Jacadi Paris",
    price: 42000,
    deposit: 25000,
    size: ["3-4 سنوات", "5-6 سنوات"],
    image: rent4,
    description:
      "فستان وردي ناعم بتفاصيل أنثوية جميلة، مناسب لأعياد الميلاد والمناسبات.",
  },
  {
    id: 6,
    name: "طقم مناسبات مميز للأولاد",
    brand: "Mayoral",
    price: 38000,
    deposit: 25000,
    size: ["3-4 سنوات", "5-6 سنوات"],
    image: rent5,
    description:
      "طقم أنيق للأولاد يجمع بين الراحة والأناقة، مناسب للمناسبات العائلية.",
  },
];

const WEEK_DAYS = [
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];

const formatPrice = (price) => `${price.toLocaleString("en-US")} ل.س`;

const formatDate = (date) => {
  return date.toLocaleDateString("en-GB");
};

function RentProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const product = PRODUCTS.find((item) => item.id === Number(id));

  const [selectedSize, setSelectedSize] = useState("3-4 سنوات");

  const [selectedDate, setSelectedDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    return date;
  });

  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
  );

  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const rentalDays = 3;

  const endDate = useMemo(() => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + rentalDays);
    return date;
  }, [selectedDate]);

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return [
      ...Array(firstDay).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];
  }, [calendarMonth]);

  const changeMonth = (amount) => {
    setCalendarMonth(
      (previous) =>
        new Date(previous.getFullYear(), previous.getMonth() + amount, 1),
    );
  };

  const selectDay = (day) => {
    if (!day) return;

    const newDate = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      day,
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (newDate < today) return;

    setSelectedDate(newDate);
    setBookingConfirmed(false);
  };

  const isSelected = (day) => {
    if (!day) return false;

    return (
      selectedDate.getDate() === day &&
      selectedDate.getMonth() === calendarMonth.getMonth() &&
      selectedDate.getFullYear() === calendarMonth.getFullYear()
    );
  };

  const isRentalPeriod = (day) => {
    if (!day) return false;

    const date = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      day,
    );

    const start = new Date(selectedDate);
    const end = new Date(endDate);

    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    return date > start && date < end;
  };

  const handleBooking = () => {
    setBookingConfirmed(true);
    setIsModalOpen(true);
  };

  if (!product) {
    return (
      <div
        dir="ltr"
        className="min-h-screen bg-[#f5f3ed] flex flex-col items-center justify-center gap-5"
      >
        <h2 className="text-xl font-bold text-[#414b38]">المنتج غير موجود</h2>

        <button
          onClick={() => navigate("/rent")}
          className="bg-[#414b38] text-white px-6 py-3 rounded-lg"
        >
          العودة إلى المنتجات
        </button>
      </div>
    );
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#f5f3ed] text-[#414638] pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Breadcrumb */}
        <div className="text-xs text-[#969482] mb-6">
          <button onClick={() => navigate("/")}>الرئيسية</button>

          <span className="mx-2">/</span>

          <button onClick={() => navigate("/rent")}>تأجير الملابس</button>

          <span className="mx-2">/</span>

          <span className="text-[#414b38]">تفاصيل المنتج</span>
        </div>

        {/* MAIN PRODUCT + BOOKING */}
        <div className="grid grid-cols-1 lg:grid-cols-[0.85fr_1.25fr] gap-6 items-start">
          {/* LEFT: PRODUCT INFORMATION + BOOKING */}
          <section className="order-2 lg:order-1 space-y-5">
            {/* Product Title */}
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold leading-relaxed">
                    {product.name}
                  </h1>

                  <p className="text-xs text-[#969482] mt-1">{product.brand}</p>
                </div>

                <div className="text-left shrink-0">
                  <p className="text-xl font-bold text-[#414b38]">
                    {formatPrice(product.price)}
                  </p>
                  <p className="text-[11px] text-[#969482] mt-1">/ 3 أيام</p>
                </div>
              </div>
            </div>

            {/* Size Selection */}
            <div>
              <h3 className="text-sm font-bold mb-3">اختر مقاس الطفل:</h3>

              <div className="grid grid-cols-2 gap-3">
                {product.size.map((size) => (
                  <button
                    key={size}
                    onClick={() => {
                      setSelectedSize(size);
                      setBookingConfirmed(false);
                    }}
                    className={`border rounded-xl py-3 text-xs transition ${
                      selectedSize === size
                        ? "border-[#414b38] border-2 bg-[#e8e7dd] font-bold"
                        : "border-[#d8d6ca] hover:border-[#8b927d]"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Calendar */}
            <div className="border border-[#dedbd0] bg-[#f1efe6] rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold">فترة الإيجار (3 أيام)</h3>

                <span className="bg-[#f0d2b9] text-[#87664e] text-[10px] px-3 py-1 rounded-full">
                  {calendarMonth.toLocaleDateString("ar", {
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>

              {/* Month Navigation */}
              <div className="flex items-center justify-between mb-3">
                <button
                  onClick={() => changeMonth(-1)}
                  className="text-[#747967] hover:text-[#414b38] px-2"
                >
                  ❯
                </button>

                <span className="text-xs font-semibold">
                  {calendarMonth.toLocaleDateString("ar", {
                    month: "long",
                    year: "numeric",
                  })}
                </span>

                <button
                  onClick={() => changeMonth(1)}
                  className="text-[#747967] hover:text-[#414b38] px-2"
                >
                  ❮
                </button>
              </div>

              {/* Week Days */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {WEEK_DAYS.map((day) => (
                  <div
                    key={day}
                    className="text-center text-[9px] sm:text-[10px] text-[#858575] py-2"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Dates */}
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day, index) => {
                  const date = day
                    ? new Date(
                        calendarMonth.getFullYear(),
                        calendarMonth.getMonth(),
                        day,
                      )
                    : null;

                  const today = new Date();
                  today.setHours(0, 0, 0, 0);

                  const disabled = !date || date < today;

                  return (
                    <button
                      key={index}
                      disabled={disabled}
                      onClick={() => selectDay(day)}
                      className={`aspect-square rounded-md text-[10px] sm:text-xs transition
                        ${
                          isSelected(day)
                            ? "bg-[#414b38] text-white font-bold"
                            : isRentalPeriod(day)
                              ? "bg-[#dce0d2] text-[#414b38]"
                              : disabled
                                ? "text-[#c8c4b8] cursor-not-allowed"
                                : "bg-[#eae5d6] text-[#666958] hover:bg-[#d9ddcf]"
                        }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>

              {/* Calendar Legend */}
              <div className="flex flex-wrap items-center justify-between gap-3 mt-4 text-[10px] text-[#858575]">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#414b38]" />
                  تاريخ البداية
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#dce0d2]" />
                  فترة الإيجار
                </div>
              </div>

              <p className="text-[10px] text-[#777a6b] mt-3">
                اختاري تاريخ بداية الإيجار من التقويم.
              </p>
            </div>

            {/* Booking Summary */}
            <div className="bg-[#eae8dc] border border-[#dedbd0] rounded-xl p-5">
              <h3 className="font-bold text-base mb-4">ملخص الحجز والتكلفة</h3>

              <div className="border-t border-[#dedbd0] pt-4 space-y-4">
                <div className="flex justify-between gap-3 text-xs">
                  <span className="text-[#8a8979]">القطعة:</span>
                  <span className="font-semibold">{product.name}</span>
                </div>

                <div className="flex justify-between text-xs">
                  <span className="text-[#8a8979]">المقاس المختار:</span>
                  <span>{selectedSize}</span>
                </div>

                <div className="flex justify-between text-xs">
                  <span className="text-[#8a8979]">فترة الإيجار:</span>
                  <span className="text-left">
                    {formatDate(selectedDate)} - {formatDate(endDate)} (
                    {rentalDays} أيام)
                  </span>
                </div>

                <div className="flex justify-between text-xs">
                  <span className="text-[#8a8979]">رسوم التأجير:</span>
                  <span>{formatPrice(product.price)}</span>
                </div>

                <div className="flex justify-between text-xs">
                  <span className="text-[#8a8979]">تأمين مسترد:</span>
                  <span>{formatPrice(product.deposit)}</span>
                </div>

                <p className="text-[10px] text-[#929080] leading-6">
                  - التأمين مسترد بالكامل بعد إعادة القطعة بحالة سليمة.
                </p>
              </div>

              <div className="border-t border-[#d6d3c7] mt-4 pt-4 flex justify-between items-center">
                <span className="text-sm font-bold">إجمالي الواجب دفعه:</span>

                <span className="text-xl font-bold text-[#414b38]">
                  {formatPrice(product.price + product.deposit)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleBooking}
                className="w-full mt-5 bg-[#414b38] hover:bg-[#303a2b] text-white rounded-xl py-3.5 text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {bookingConfirmed ? (
                  <>
                    <LuCheck size={18} />
                    تمت إضافة الحجز
                  </>
                ) : (
                  <>
                    <LuCalendarDays size={18} />
                    احجزي الآن
                  </>
                )}
              </button>

              {bookingConfirmed && (
                <p className="text-xs text-center text-[#657157] mt-3">
                  تم تأكيد اختيارك محلياً. لا يوجد دفع أو حجز فعلي حالياً.
                </p>
              )}
            </div>
          </section>

          {/* RIGHT: PRODUCT IMAGE + DESCRIPTION */}
          <section className="order-1 lg:order-2 space-y-5">
            {/* Main Image */}
            <div className="relative overflow-hidden rounded-xl bg-[#e9e5d9] aspect-[5/4]">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />

              <span className="absolute top-4 right-4 bg-[#f5f3ed]/90 text-[#414b38] text-[10px] rounded-full px-4 py-2">
                ♡ {product.brand}
              </span>

              <span className="absolute bottom-4 right-4 bg-[#414b38]/90 text-white text-[10px] rounded-full px-4 py-2">
                متاح للتأجير الفوري
              </span>
            </div>

            {/* Quality Banner */}
            <div className="bg-[#f0ddca] rounded-xl p-5 flex items-center gap-4">
              <div className="w-11 h-11 shrink-0 rounded-full bg-[#414b38] text-white flex items-center justify-center">
                <LuShieldCheck size={22} />
              </div>

              <div>
                <h3 className="text-sm font-bold mb-2">تعقيم على 7 مراحل!</h3>

                <p className="text-[11px] text-[#827969] leading-6">
                  معتمد بجودة 100% - خالية تماماً من المواد الكيميائية والأمراض،
                  معالجة بالبخار العضوي لتناسب بشرة الأطفال الحساسة.
                </p>
              </div>
            </div>

            {/* Product Description */}
            <div className="bg-[#eae8dc] border border-[#dedbd0] rounded-xl p-5 sm:p-6">
              <h3 className="text-base font-bold mb-4">عن القطعة والعناية</h3>

              <p className="text-xs leading-8 text-[#77796b]">
                {product.description} تم اختيار هذه القطعة بعناية لتكون مريحة
                وأنيقة في الوقت نفسه. نحرص على فحصها وتجهيزها قبل كل عملية تأجير
                لضمان حصول طفلك على إطلالة مميزة بحالة ممتازة.
              </p>

              <div className="border-t border-[#d9d6c9] mt-5 pt-4 grid grid-cols-3 gap-3">
                <div className="flex items-center justify-center gap-2 text-[10px]">
                  <LuLeaf size={16} />
                  قطن عضوي 100%
                </div>

                <div className="flex items-center justify-center gap-2 text-[10px]">
                  <LuRefreshCw size={16} />
                  اقتصاد دائري
                </div>

                <div className="flex items-center justify-center gap-2 text-[10px]">
                  <LuShieldCheck size={16} />
                  ضمان الجودة
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Booking Confirmation Modal */}
      <CompleteRentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        productName={product.name}
      />
    </main>
  );
}

export default RentProductDetails;
