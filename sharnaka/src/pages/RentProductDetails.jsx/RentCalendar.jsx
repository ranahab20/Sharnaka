import { useState } from "react";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { addDays, isBooked } from "../../components/shop/rental-dates";

const WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

// "2026-12" -> "كانون الأول 2026" (UTC, Latin digits).
function monthLabel(month) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString("ar-SY-u-nu-latn", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function shiftMonth(month, delta) {
  const [year, number] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year, number - 1 + delta, 1));
  return date.toISOString().slice(0, 7);
}

// Days of a month grid: leading nulls up to the first weekday (Sunday first).
function monthDays(month) {
  const first = `${month}-01`;
  const lead = new Date(`${first}T00:00:00Z`).getUTCDay();
  const days = Array.from({ length: lead }, () => null);
  let day = first;
  while (day.startsWith(month)) {
    days.push(day);
    day = addDays(day, 1);
  }
  return days;
}

// Month calendar for a rental. Days outside [minDay, maxDay] and booked days
// are disabled. `start` / `end` are "YYYY-MM-DD" or "".
function RentCalendar({ minDay, maxDay, booked, start, end, onSelect, title }) {
  const firstMonth = minDay.slice(0, 7);
  const lastMonth = maxDay.slice(0, 7);
  const [month, setMonth] = useState((start || minDay).slice(0, 7));
  const visibleMonth = month < firstMonth ? firstMonth : month > lastMonth ? lastMonth : month;

  const rangeEnd = end || start;

  return (
    <div className="rounded-[20px] border border-sand-line bg-cream p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-title text-base font-bold text-ink">{title}</h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMonth(shiftMonth(visibleMonth, -1))}
            disabled={visibleMonth <= firstMonth}
            aria-label="الشهر السابق"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-sand disabled:cursor-not-allowed disabled:opacity-30"
          >
            <LuChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="rounded-full bg-peach px-3 py-1 text-[11px] font-extrabold text-peach-ink">
            {monthLabel(visibleMonth)}
          </span>
          <button
            type="button"
            onClick={() => setMonth(shiftMonth(visibleMonth, 1))}
            disabled={visibleMonth >= lastMonth}
            aria-label="الشهر التالي"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-sand disabled:cursor-not-allowed disabled:opacity-30"
          >
            <LuChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center" role="grid" aria-label={monthLabel(visibleMonth)}>
        {WEEKDAYS.map((weekday) => (
          <span key={weekday} className="pb-1 text-[10px] font-bold text-stone sm:text-[11px]">
            {weekday}
          </span>
        ))}
        {monthDays(visibleMonth).map((day, index) => {
          if (!day) return <span key={`empty-${index}`} aria-hidden="true" />;
          const outside = day < minDay || day > maxDay;
          const bookedDay = !outside && isBooked(day, booked);
          const selected = start && day >= start && day <= rangeEnd;
          const disabled = outside || bookedDay;

          let style = "bg-sand-deep text-ink hover:bg-sand";
          if (outside) style = "bg-transparent text-ink/25";
          else if (bookedDay) style = "bg-rose text-rose-ink line-through decoration-rose-ink/40";
          else if (selected) style = "bg-olive text-white";

          return (
            <button
              key={day}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(day)}
              aria-pressed={Boolean(selected)}
              aria-label={`${Number(day.slice(8))}${bookedDay ? " (محجوز)" : ""}`}
              className={`h-9 rounded-lg text-xs font-bold transition-colors disabled:cursor-not-allowed ${
                disabled ? "" : "cursor-pointer"
              } ${style}`}
            >
              {Number(day.slice(8))}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[11px] font-bold text-ink/70">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-olive" aria-hidden="true" />
          التواريخ المختارة
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose" aria-hidden="true" />
          محجوز مسبقاً
        </span>
      </div>
    </div>
  );
}

export default RentCalendar;
