import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../../Store/auth-store";
import { toast } from "../../../Store/toast-store";
import SectionHeading from "../../../components/SectionHeading";
import Button from "../../../components/Button";
import lockIcon from "../../../assets/lock.png";
import handIcon from "../../../assets/hand.png";
import busIcon from "../../../assets/bus.png";

const HIGHLIGHT_CARDS = [
  {
    id: "shipping",
    title: "شحن سريع إلى كافة المحافظات",
    subtitle: "دمشق، ريفها، حلب، حمص، اللاذقية وطرطوس.",
    icon: busIcon,
  },
  {
    id: "guarantee",
    title: "ضمان الرضا أو الاستبدال الفوري",
    subtitle: "إذا لم يعجبك المقاس أو الملمس نبدله فوراً مجاناً.",
    icon: lockIcon,
  },
];

// Join banner. Logged out: the form opens /register with the contact pre-filled
// in router state. Logged in: the newsletter is not built yet, so it says "soon".
function Community({ className = "" }) {
  const [contact, setContact] = useState("");
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isAuthenticated) {
      toast.info("النشرة البريدية قريباً. تابعي جديد القطع من المتجر.");
      return;
    }
    navigate("/register", { state: { contact: contact.trim() } });
  };

  return (
    <section className={`bg-bg2 py-16 lg:py-24 ${className}`}>
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        {/* Main Dark-Green Rounded Banner Card */}
        <div className="relative overflow-hidden rounded-[34px] bg-primary px-6 py-10 text-white shadow-md sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          {/* Subtle Ambient Glows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/6 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-black/10 blur-2xl"
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Right Column in RTL (7 cols): Pill Badge, Heading, Form & Helper Note */}
            <div className="flex flex-col items-start text-right lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-bold text-white/95 backdrop-blur-2xs">
                <img
                  src={handIcon}
                  alt=""
                  aria-hidden="true"
                  className="h-4 w-4 object-contain brightness-0 invert"
                />
                <span>مجتمع الأمهات الواعيات</span>
              </div>

              <SectionHeading
                titleTag="h2"
                size="md"
                align="right"
                isDark
                title="ابدأي اليوم خزانة طفلك الذكية مع شرنقة"
                subtitle="سجلي الآن لتنضمي إلى آلاف الأمهات اللواتي وفرن ميزانياتهن وقمن بحماية بيئة أطفالهن بكل حب وأناقة."
                className="mb-7 gap-3 [&>h2]:leading-[1.25] [&>p]:max-w-xl [&>p]:text-white/80"
              />

              {/* Input + Terracotta CTA Button Row */}
              <form
                onSubmit={handleSubmit}
                className="flex w-full max-w-xl flex-col gap-3 sm:flex-row sm:items-center"
              >
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="رقم هاتفك أو بريدك الإلكتروني"
                  aria-label="رقم هاتفك أو بريدك الإلكتروني"
                  className="h-12 flex-1 rounded-2xl bg-white px-4 text-right text-xs font-semibold text-text placeholder:text-text/80 shadow-xs focus:ring-2 focus:ring-white/60 focus:outline-none sm:text-sm"
                />

                <Button
                  type="submit"
                  radius="rounded-2xl"
                  className="h-12 shrink-0 !border-[#9e472a] !bg-[#9e472a] px-7 text-xs font-extrabold !text-white shadow-sm hover:!bg-[#873b22] sm:text-sm"
                >
                  انضمي إلينا
                </Button>
              </form>

              <p className="mt-2.5 text-[11px] font-medium text-white/65">
                بدون التزامات معقدة • إلغاء أو تبديل في أي وقت بكل سهولة.
              </p>
            </div>

            {/* Left Column in RTL (5 cols): Two Translucent Feature Boxes */}
            <div className="flex flex-col gap-4 lg:col-span-5">
              {HIGHLIGHT_CARDS.map((card) => (
                <div
                  key={card.id}
                  className="flex items-center justify-between gap-4 rounded-[22px] border border-white/15 bg-white/10 p-4 text-right backdrop-blur-xs transition-colors duration-200 hover:bg-white/15 sm:p-5"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="font-title mb-1 text-sm font-bold text-white sm:text-[15px]">
                      {card.title}
                    </h3>
                    <p className="text-xs leading-relaxed font-medium text-white/75">
                      {card.subtitle}
                    </p>
                  </div>

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/12">
                    <img
                      src={card.icon}
                      alt=""
                      aria-hidden="true"
                      className="h-6 w-6 object-contain brightness-0 invert"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Community;
