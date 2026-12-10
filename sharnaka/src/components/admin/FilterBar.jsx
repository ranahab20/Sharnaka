import { LuChevronDown, LuSearch } from "react-icons/lu";
import { adminFilterControlClass } from "./admin-styles";

// Filters above an admin table: selects on the right, search box filling the rest.
// filters: [{ key, value, onChange(value), options: [{ value, label }], placeholder: "كل الحالات", label? }]
// The empty option ("") means "all". Debounce the search with useDebouncedValue.
function FilterBar({
  search,
  onSearchChange,
  searchPlaceholder = "ابحثي...",
  filters = [],
  actions,
  className = "",
}) {
  return (
    <div className={`flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center ${className}`}>
      {filters.map((filter) => (
        <label key={filter.key} className="relative block md:w-auto">
          <span className="sr-only">{filter.label ?? filter.placeholder}</span>
          <select
            value={filter.value ?? ""}
            onChange={(event) => filter.onChange?.(event.target.value)}
            className={`${adminFilterControlClass} w-full cursor-pointer appearance-none pl-10 md:w-auto md:min-w-[150px]`}
          >
            <option value="">{filter.placeholder ?? "الكل"}</option>
            {filter.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <LuChevronDown
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-olive"
            aria-hidden="true"
          />
        </label>
      ))}

      {onSearchChange && (
        <label className="relative block min-w-0 flex-1">
          <span className="sr-only">{searchPlaceholder}</span>
          <LuSearch
            className="pointer-events-none absolute top-1/2 right-4 h-[18px] w-[18px] -translate-y-1/2 text-stone"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search ?? ""}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            className={`${adminFilterControlClass} w-full pr-11 font-normal text-ink placeholder:text-stone`}
          />
        </label>
      )}

      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export default FilterBar;
