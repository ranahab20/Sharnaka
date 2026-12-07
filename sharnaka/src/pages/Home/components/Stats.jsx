import { FaPeopleGroup } from "react-icons/fa6";
import { HiOutlineShieldCheck } from "react-icons/hi2";
import { LuPiggyBank } from "react-icons/lu";
import { GiThreeLeaves } from "react-icons/gi";

const statsData = [
  {
    id: "recycled-items",
    value: "+25,000",
    label: "قطعة أطفال تم تدويرها",
    icon: GiThreeLeaves,
    iconBoxClass: "bg-[#d8efe2] text-[#2e7d5b]",
  },
  {
    id: "families",
    value: "+6,500",
    label: "عائلة واعية تشاركنا الرحلة",
    icon: FaPeopleGroup,
    iconBoxClass: "bg-[#f8dede] text-[#c85a53]",
  },
  {
    id: "sanitized",
    value: "100%",
    label: "فحص وتعقيم صحي بمخازننا",
    icon: HiOutlineShieldCheck,
    iconBoxClass: "bg-[#fce7c6] text-[#c4832b]",
  },
  {
    id: "savings",
    value: "65%",
    label: "توفير لميزانية ملابس الأسرة",
    icon: LuPiggyBank,
    iconBoxClass: "bg-[#d4effa] text-[#2a7da1]",
  },
];

function Stats({ items = statsData, className = "" }) {
  return (
    <section
      aria-label="إحصائيات المنصة"
      className={`relative z-20 w-full border-y text-muted border-border/80 bg-surface-alt py-7 shadow-sm ${className}`}
    >
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {items.map((item) => {
            const IconComponent = item.icon;

            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4"
              >
                <div
                  className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl text-2xl ${item.iconBoxClass}`}
                >
                  <IconComponent aria-hidden="true" />
                </div>
                <div className="flex flex-col items-start text-right">
                  <span className="font-title text-muted text-2xl font-bold tracking-tight sm:text-[26px]">
                    {item.value}
                  </span>
                  <span className="text-xs font-semibold text-muted sm:text-sm">
                    {item.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Stats;
