import { useEffect, useRef, useState } from "react";
import { LuEllipsis } from "react-icons/lu";
import Spinner from "../Spinner";
import EmptyState from "../EmptyState";
import ErrorState from "../ErrorState";

// Row "..." menu. Positioned with `fixed` so the table's horizontal scroll
// container does not clip it.
function RowActionsMenu({ actions }) {
  const [position, setPosition] = useState(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const open = position !== null;

  useEffect(() => {
    if (!open) return undefined;
    const close = () => setPosition(null);
    const onPointerDown = (event) => {
      if (
        !menuRef.current?.contains(event.target) &&
        !buttonRef.current?.contains(event.target)
      ) {
        close();
      }
    };
    const onKey = (event) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  const toggle = () => {
    if (open) {
      setPosition(null);
      return;
    }
    const rect = buttonRef.current.getBoundingClientRect();
    const menuWidth = 200;
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - menuWidth - 8);
    setPosition({ top: rect.bottom + 6, left });
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="إجراءات"
        className="flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-[10px] bg-cream text-olive transition-colors hover:bg-sand-deep"
      >
        <LuEllipsis className="h-[18px] w-[18px]" aria-hidden="true" />
      </button>
      {open && (
        <div
          ref={menuRef}
          role="menu"
          dir="rtl"
          style={{ top: position.top, left: position.left, width: 200 }}
          className="fixed z-[120] overflow-hidden rounded-xl border border-sand bg-white py-1 shadow-md"
        >
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                type="button"
                role="menuitem"
                disabled={action.disabled}
                onClick={() => {
                  setPosition(null);
                  action.onClick?.();
                }}
                className={`flex w-full cursor-pointer items-center gap-2 px-4 py-2.5 text-right text-sm font-medium transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50 ${
                  action.danger ? "text-rose-ink" : "text-ink"
                }`}
              >
                {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
                {action.label}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}

function getRowKey(row, rowKey, index) {
  if (typeof rowKey === "function") return rowKey(row, index);
  return row?.[rowKey] ?? index;
}

// Admin table matching the Figma boxes/rentals tables.
// columns: [{ key, header, render?: (row) => node, className?, headerClassName? }]
//   (without render the cell shows row[key])
// Cells do not wrap, so a narrow screen scrolls the table inside its card
// instead of squeezing the columns. Pass className "whitespace-normal" to wrap.
// rowActions: (row) => [{ label, icon?, onClick, danger?, disabled?, hidden? }]
// States: loading -> spinner, error -> ErrorState (with onRetry), no rows -> EmptyState.
function DataTable({
  columns,
  rows = [],
  rowKey = "id",
  loading = false,
  error,
  onRetry,
  emptyTitle = "لا توجد نتائج",
  emptyDescription = "جرّبي تغيير الفلاتر أو البحث.",
  emptyAction,
  rowActions,
  onRowClick,
  className = "",
}) {
  const hasActions = typeof rowActions === "function";
  const showBody = !loading && !error && rows.length > 0;

  return (
    <div className={`w-full rounded-[20px] border border-sand bg-white p-3 sm:p-4 ${className}`}>
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[640px] border-separate border-spacing-0 text-right">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`h-11 bg-sand-deep px-4 text-sm font-bold whitespace-nowrap text-olive first:rounded-r-xl last:rounded-l-xl ${column.headerClassName ?? ""}`}
                >
                  {column.header}
                </th>
              ))}
              {hasActions && (
                <th scope="col" className="sticky left-0 z-[1] h-11 w-[66px] rounded-l-xl bg-sand-deep px-4">
                  <span className="sr-only">إجراءات</span>
                </th>
              )}
            </tr>
          </thead>
          {showBody && (
            <tbody>
              {rows.map((row, index) => {
                const actions = hasActions
                  ? rowActions(row).filter((action) => action && !action.hidden)
                  : [];
                return (
                  <tr
                    key={getRowKey(row, rowKey, index)}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={`group ${onRowClick ? "cursor-pointer hover:bg-cream/60" : ""}`}
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={`border-b border-sand px-4 py-3.5 align-middle text-[15px] whitespace-nowrap text-ink group-last:border-b-0 ${column.className ?? ""}`}
                      >
                        {column.render ? column.render(row, index) : (row?.[column.key] ?? "—")}
                      </td>
                    ))}
                    {hasActions && (
                      <td
                        className={`sticky left-0 z-[1] border-b border-sand bg-white px-4 py-3.5 group-last:border-b-0 ${
                          onRowClick ? "group-hover:bg-[#fbf8f4]" : ""
                        }`}
                        onClick={(event) => event.stopPropagation()}
                      >
                        {actions.length > 0 && <RowActionsMenu actions={actions} />}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          )}
        </table>
      </div>

      {loading && <Spinner fullPage={false} showLabel className="flex w-full justify-center py-12" />}
      {!loading && error && <ErrorState error={error} onRetry={onRetry} />}
      {!loading && !error && rows.length === 0 && (
        <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
      )}
    </div>
  );
}

export default DataTable;
