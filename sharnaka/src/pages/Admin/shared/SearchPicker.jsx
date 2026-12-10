import { useState } from "react";
import { LuCheck, LuSearch, LuX } from "react-icons/lu";
import { adminInputClass } from "../../../components/admin";
import Spinner from "../../../components/Spinner";

// Search box with a result list below it, for picking one record in a modal.
// The parent owns the search text and the query, and passes the results in.
//   options: records; getKey(option); renderOption(option) -> node
//   selected: the picked record or null; renderSelected(selected) -> node
//   hideSearch: the parent renders its own search controls above the list
//   collapsible: show the list only while the search box has focus or text
function SearchPicker({
  id,
  search,
  onSearchChange,
  placeholder,
  options = [],
  loading = false,
  error,
  selected,
  onSelect,
  getKey = (option) => option.id,
  renderOption,
  renderSelected,
  emptyText = "لا توجد نتائج مطابقة",
  isSelected,
  maxHeight = "max-h-56",
  hideSearch = false,
  collapsible = false,
}) {
  const [focused, setFocused] = useState(false);
  if (selected && renderSelected) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-olive/40 bg-white px-4 py-2.5">
        <div className="min-w-0 flex-1">{renderSelected(selected)}</div>
        <button
          type="button"
          onClick={() => onSelect(null)}
          aria-label="تغيير الاختيار"
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-cream text-olive hover:bg-sand-deep"
        >
          <LuX className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className={hideSearch ? "hidden" : "relative"}>
        <LuSearch
          className="pointer-events-none absolute top-1/2 right-4 h-[18px] w-[18px] -translate-y-1/2 text-stone"
          aria-hidden="true"
        />
        <input
          id={id}
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={`${adminInputClass} pr-11`}
        />
      </div>
      {(!collapsible || focused || Boolean(search)) && (
        <div
          role="listbox"
          aria-label={placeholder}
          className={`${maxHeight} overflow-y-auto rounded-xl border border-sand bg-white`}
        >
          {loading && <Spinner fullPage={false} size="sm" showLabel className="flex w-full justify-center py-4" />}
          {!loading && error && (
            <p className="px-4 py-3 text-sm font-bold text-rose-ink">تعذر تحميل القائمة.</p>
          )}
          {!loading && !error && options.length === 0 && (
            <p className="px-4 py-3 text-sm text-stone">{emptyText}</p>
          )}
          {!loading &&
            !error &&
            options.map((option) => {
              const active = isSelected ? isSelected(option) : false;
              return (
                <button
                  key={getKey(option)}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => onSelect(option)}
                  className={`flex w-full cursor-pointer items-center gap-3 border-b border-sand/60 px-4 py-2.5 text-right last:border-b-0 hover:bg-cream ${
                    active ? "bg-sage-pale/60" : ""
                  }`}
                >
                  <div className="min-w-0 flex-1">{renderOption(option)}</div>
                  {active && <LuCheck className="h-4 w-4 shrink-0 text-olive" aria-hidden="true" />}
                </button>
              );
            })}
        </div>
      )}
    </div>
  );
}

export default SearchPicker;
