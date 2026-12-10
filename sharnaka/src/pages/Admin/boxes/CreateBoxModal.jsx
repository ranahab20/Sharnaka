import { useState } from "react";
import { AdminButton, AdminField, adminInputClass, Modal } from "../../../components/admin";
import { useAdminSubscriptions, useAvailableItems, useCreateBox } from "../../../hooks/use-admin";
import { useDebouncedValue } from "../../../hooks/use-debounced-value";
import {
  CATEGORY_LABELS,
  CATEGORY_OPTIONS,
  CONDITION_LABELS,
  getLabel,
  SIZE_LABELS,
  SIZE_OPTIONS,
} from "../../../lib/labels";
import { ageFromBirthDate } from "../../../lib/format";
import { runMutation } from "../shared/admin-actions";
import ItemCell from "../shared/ItemCell";
import SearchPicker from "../shared/SearchPicker";

function subscriptionLabel(subscription) {
  const child = subscription.child;
  return (
    <div className="flex min-w-0 flex-col">
      <span className="truncate font-medium text-ink">
        {subscription.user?.name ?? "—"} · {child ? `${child.name} (${ageFromBirthDate(child.birthDate)})` : "—"}
      </span>
      <span className="truncate text-xs text-stone">
        {subscription.plan?.name ?? "—"} · {subscription.plan?.itemsCount ?? "—"} قطع · {subscription._count?.boxes ?? 0} بوكسات سابقة
      </span>
    </div>
  );
}

// "إضافة بوكس": pick an active subscription, then up to plan.itemsCount available items.
function CreateBoxModal({ open, onClose }) {
  const [subscriptionSearch, setSubscriptionSearch] = useState("");
  const [subscription, setSubscription] = useState(null);
  const [itemSearch, setItemSearch] = useState("");
  const [size, setSize] = useState("");
  const [category, setCategory] = useState("");
  const [selected, setSelected] = useState([]); // item objects

  const debouncedSubscriptionSearch = useDebouncedValue(subscriptionSearch.trim());
  const debouncedItemSearch = useDebouncedValue(itemSearch.trim());

  const subscriptionsQuery = useAdminSubscriptions({
    status: "ACTIVE",
    search: debouncedSubscriptionSearch,
    limit: 20,
  });
  const itemsQuery = useAvailableItems({
    search: debouncedItemSearch,
    size,
    category,
    limit: 30,
  });
  const createBox = useCreateBox();

  const maxItems = subscription?.plan?.itemsCount ?? 0;
  const selectedIds = new Set(selected.map((item) => item.id));

  const toggleItem = (item) => {
    if (selectedIds.has(item.id)) {
      setSelected(selected.filter((entry) => entry.id !== item.id));
    } else if (!maxItems || selected.length < maxItems) {
      setSelected([...selected, item]);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    if (!subscription || selected.length === 0) return;
    runMutation(
      createBox,
      { subscriptionId: subscription.id, clothingItemIds: selected.map((item) => item.id) },
      { success: "تم إنشاء البوكس.", onSuccess: onClose },
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="إضافة بوكس جديد"
      size="lg"
      busy={createBox.isPending}
      footer={
        <>
          <AdminButton
            type="submit"
            form="create-box-form"
            loading={createBox.isPending}
            disabled={!subscription || selected.length === 0}
          >
            إنشاء البوكس
          </AdminButton>
          <AdminButton variant="secondary" onClick={onClose} disabled={createBox.isPending}>
            إلغاء
          </AdminButton>
        </>
      }
    >
      <form id="create-box-form" onSubmit={submit} className="flex flex-col gap-5">
        <AdminField label="الاشتراك" htmlFor="box-subscription" required hint="الاشتراكات الفعّالة فقط.">
          <SearchPicker
            id="box-subscription"
            search={subscriptionSearch}
            onSearchChange={setSubscriptionSearch}
            placeholder="ابحثي باسم الأم أو الطفل"
            options={subscriptionsQuery.data?.items ?? []}
            loading={subscriptionsQuery.isLoading}
            error={subscriptionsQuery.isError}
            selected={subscription}
            onSelect={(value) => {
              setSubscription(value);
              setSelected([]);
            }}
            renderOption={subscriptionLabel}
            renderSelected={subscriptionLabel}
            collapsible
            emptyText="لا توجد اشتراكات فعّالة مطابقة"
          />
        </AdminField>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-olive">
              القطع<span className="mr-1 text-rose-ink">*</span>
            </span>
            <span className="text-sm text-stone">
              تم اختيار {selected.length}
              {maxItems ? ` من ${maxItems}` : ""}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="search"
              value={itemSearch}
              onChange={(event) => setItemSearch(event.target.value)}
              placeholder="ابحثي عن قطعة متاحة"
              aria-label="ابحثي عن قطعة متاحة"
              className={adminInputClass}
            />
            <select
              value={size}
              onChange={(event) => setSize(event.target.value)}
              aria-label="المقاس"
              className={`${adminInputClass} cursor-pointer`}
            >
              <option value="">كل المقاسات</option>
              {SIZE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="الفئة"
              className={`${adminInputClass} cursor-pointer`}
            >
              <option value="">كل الفئات</option>
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          {!subscription && <p className="text-xs text-stone">اختاري الاشتراك أولاً لمعرفة عدد القطع المسموح.</p>}
          <SearchPicker
            search={itemSearch}
            onSearchChange={setItemSearch}
            placeholder="القطع المتاحة"
            options={itemsQuery.data?.items ?? []}
            loading={itemsQuery.isLoading}
            error={itemsQuery.isError}
            selected={null}
            onSelect={toggleItem}
            isSelected={(item) => selectedIds.has(item.id)}
            renderOption={(item) => (
              <ItemCell
                item={item}
                subtitle={`${getLabel(SIZE_LABELS, item.size)} · ${getLabel(CONDITION_LABELS, item.condition)} · ${getLabel(CATEGORY_LABELS, item.category)}`}
              />
            )}
            emptyText="لا توجد قطع متاحة مطابقة"
            maxHeight="max-h-72"
            hideSearch
          />
        </div>
      </form>
    </Modal>
  );
}

export default CreateBoxModal;
