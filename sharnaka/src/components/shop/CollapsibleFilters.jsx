import { useId, useState } from "react";
import { FiSliders } from "react-icons/fi";
import { LuChevronDown } from "react-icons/lu";

// Below lg the filter panel is folded behind a toggle button, so the products
// come first on a phone. From lg up the panel is always shown as a sidebar.
function CollapsibleFilters({ activeCount = 0, children }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl bg-sage/80 px-5 py-3.5 text-right font-title text-sm font-bold text-text shadow-2xs lg:hidden"
      >
        <span className="flex items-center gap-2">
          <FiSliders className="h-4 w-4" aria-hidden="true" />
          تصفية النتائج
          {activeCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-olive px-1.5 text-[11px] text-white">
              {activeCount}
            </span>
          )}
        </span>
        <LuChevronDown
          className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      <div id={panelId} className={`${open ? "mt-3 block" : "hidden"} lg:mt-0 lg:block`}>
        {children}
      </div>
    </div>
  );
}

export default CollapsibleFilters;
