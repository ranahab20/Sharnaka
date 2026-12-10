import { useState } from "react";
import { AdminButton, AdminField, adminInputClass, Modal } from "../../../components/admin";
import { useAdminUsers, useAvailableItems, useCreateAdminRental } from "../../../hooks/use-admin";
import { useDebouncedValue } from "../../../hooks/use-debounced-value";
import { CATEGORY_LABELS, getLabel, SIZE_LABELS } from "../../../lib/labels";
import { daysBetween, formatPrice, toISODate, toNumber } from "../../../lib/format";
import { runMutation } from "../shared/admin-actions";
import ItemCell from "../shared/ItemCell";
import SearchPicker from "../shared/SearchPicker";

const MAX_RENTAL_DAYS = 14; // inclusive, same rule as the backend

function addDays(isoDate, days) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return toISODate(new Date(year, month - 1, day + days));
}

function customerLabel(user) {
  return (
    <div className="flex min-w-0 flex-col">
      <span className="truncate font-medium text-ink">{user.name}</span>
      <span className="truncate text-xs text-stone" dir="ltr">
        {[user.phone, user.email].filter(Boolean).join(" · ")}
      </span>
    </div>
  );
}

function itemLabel(item) {
  return (
    <ItemCell
      item={item}
      subtitle={`${getLabel(SIZE_LABELS, item.size)} · ${getLabel(CATEGORY_LABELS, item.category)} · ${formatPrice(item.rentPrice)} / يوم`}
    />
  );
}

// Returns an Arabic error for the dates, or null when they are valid.
function validateDates(startDate, endDate, today) {
  if (!startDate || !endDate) return "يرجى اختيار تاريخ الاستلام وتاريخ الإرجاع.";
  if (startDate < today) return "تاريخ الاستلام لا يمكن أن يكون في الماضي.";
  if (endDate < startDate) return "تاريخ الإرجاع يجب أن يكون بعد تاريخ الاستلام أو في نفس اليوم.";
  if (daysBetween(startDate, endDate) + 1 > MAX_RENTAL_DAYS) return "مدة الإيجار لا يمكن أن تتجاوز 14 يوماً.";
  return null;
}

// "إنشاء إيجار جديد" (Figma 1018:1718): customer, item, pickup and return dates, notes.
function CreateRentalModal({ open, onClose }) {
  const today = toISODate(new Date());
  const [customerSearch, setCustomerSearch] = useState("");
  const [customer, setCustomer] = useState(null);
  const [itemSearch, setItemSearch] = useState("");
  const [item, setItem] = useState(null);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(addDays(today, 2));
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const debouncedCustomerSearch = useDebouncedValue(customerSearch.trim());
  const debouncedItemSearch = useDebouncedValue(itemSearch.trim());
  const usersQuery = useAdminUsers({ search: debouncedCustomerSearch, limit: 20 });
  const itemsQuery = useAvailableItems({ search: debouncedItemSearch, limit: 100 });
  const createRental = useCreateAdminRental();

  // Only items with a rent price can be rented.
  const rentableItems = (itemsQuery.data?.items ?? []).filter((entry) => toNumber(entry.rentPrice) > 0);

  const dateError = validateDates(startDate, endDate, today);
  const days = dateError ? 0 : daysBetween(startDate, endDate) + 1;
  const total = item && days ? toNumber(item.rentPrice) * days : 0;
  const maxEndDate = startDate ? addDays(startDate, MAX_RENTAL_DAYS - 1) : undefined;

  const submit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    if (!customer || !item || dateError) return;
    runMutation(
      createRental,
      {
        userId: customer.id,
        clothingItemId: item.id,
        startDate,
        endDate,
        notes: notes.trim() || undefined,
      },
      { success: "تم إنشاء الحجز.", onSuccess: onClose },
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="إنشاء إيجار جديد"
      busy={createRental.isPending}
      footer={
        <>
          <AdminButton type="submit" form="create-rental-form" loading={createRental.isPending}>
            تأكيد الحجز
          </AdminButton>
          <AdminButton variant="secondary" onClick={onClose} disabled={createRental.isPending}>
            إلغاء
          </AdminButton>
        </>
      }
    >
      <form id="create-rental-form" onSubmit={submit} noValidate className="flex flex-col gap-5">
        <AdminField
          label="اسم الأم"
          htmlFor="rental-customer"
          required
          error={submitted && !customer ? "يرجى اختيار العميلة." : undefined}
        >
          <SearchPicker
            id="rental-customer"
            search={customerSearch}
            onSearchChange={setCustomerSearch}
            placeholder="اختاري من العميلات"
            options={usersQuery.data?.items ?? []}
            loading={usersQuery.isLoading}
            error={usersQuery.isError}
            selected={customer}
            onSelect={setCustomer}
            renderOption={customerLabel}
            renderSelected={customerLabel}
            emptyText="لا توجد عميلات مطابقة"
            maxHeight="max-h-44"
            collapsible
          />
        </AdminField>

        <AdminField
          label="القطعة المطلوبة"
          htmlFor="rental-item"
          required
          error={submitted && !item ? "يرجى اختيار القطعة." : undefined}
        >
          <SearchPicker
            id="rental-item"
            search={itemSearch}
            onSearchChange={setItemSearch}
            placeholder="ابحثي عن قطعة متاحة"
            options={rentableItems}
            loading={itemsQuery.isLoading}
            error={itemsQuery.isError}
            selected={item}
            onSelect={setItem}
            renderOption={itemLabel}
            renderSelected={itemLabel}
            emptyText="لا توجد قطع متاحة للإيجار مطابقة"
            maxHeight="max-h-52"
            collapsible
          />
        </AdminField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField label="تاريخ الاستلام" htmlFor="rental-start" required>
            <input
              id="rental-start"
              type="date"
              value={startDate}
              min={today}
              onChange={(event) => setStartDate(event.target.value)}
              className={adminInputClass}
            />
          </AdminField>
          <AdminField label="تاريخ الإرجاع" htmlFor="rental-end" required hint="حتى 14 يوماً كحد أقصى.">
            <input
              id="rental-end"
              type="date"
              value={endDate}
              min={startDate || today}
              max={maxEndDate}
              onChange={(event) => setEndDate(event.target.value)}
              className={adminInputClass}
            />
          </AdminField>
        </div>
        {dateError && (submitted || (startDate && endDate)) && (
          <p className="-mt-2 text-xs font-bold text-rose-ink">{dateError}</p>
        )}

        <AdminField label="ملاحظات" htmlFor="rental-notes">
          <textarea
            id="rental-notes"
            rows={2}
            maxLength={500}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="أي تعديل على القياس أو التسليم"
            className={`${adminInputClass} resize-none`}
          />
        </AdminField>

        {item && days > 0 && (
          <div className="flex items-center justify-between rounded-xl bg-cream px-4 py-3 text-[15px]">
            <span className="text-stone">
              {days} {days === 1 ? "يوم" : days === 2 ? "يومان" : days <= 10 ? "أيام" : "يوماً"} ×{" "}
              {formatPrice(item.rentPrice)}
            </span>
            <span className="font-bold text-olive">{formatPrice(total)}</span>
          </div>
        )}
        <p className="-mt-2 text-xs text-stone">الدفع في المتجر، لا يتم الخصم من محفظة العميلة.</p>
      </form>
    </Modal>
  );
}

export default CreateRentalModal;
