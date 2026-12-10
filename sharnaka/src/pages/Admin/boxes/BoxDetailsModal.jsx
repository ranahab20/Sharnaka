import { Modal, StatusPill } from "../../../components/admin";
import { ageFromBirthDate, formatDate, formatDateTime, formatDeliveryAddress } from "../../../lib/format";
import { getLabel, SIZE_LABELS } from "../../../lib/labels";
import { boxNumber } from "../shared/admin-format";
import ItemCell from "../shared/ItemCell";

function Detail({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-bold text-stone">{label}</span>
      <span className="text-[15px] text-ink">{children}</span>
    </div>
  );
}

// Read-only view of one box: who it is for, dates, its open pickup request
// (if any) and the items inside with their images.
function BoxDetailsModal({ box, pickup, onClose }) {
  const subscription = box?.subscription;
  const child = subscription?.child;
  const items = box?.boxItems ?? [];
  const address = box?.deliveryAddress;

  return (
    <Modal open={Boolean(box)} onClose={onClose} title={box ? `البوكس ${boxNumber(box.id)}` : ""} size="lg">
      {box && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-4 rounded-2xl bg-cream p-4 sm:grid-cols-3">
            <Detail label="الأم">{subscription?.user?.name ?? "—"}</Detail>
            <Detail label="الطفل">
              {child ? `${child.name} (${ageFromBirthDate(child.birthDate)})` : "—"}
            </Detail>
            <Detail label="الباقة">{subscription?.plan?.name ?? "—"}</Detail>
            <Detail label="الحالة">
              <StatusPill group="box" status={box.status} />
            </Detail>
            <Detail label="الدورة">{box.cycleNumber ?? "—"}</Detail>
            <Detail label="تاريخ الإنشاء">{formatDate(box.createdAt)}</Detail>
            <Detail label="تاريخ الشحن">{formatDate(box.shippedAt)}</Detail>
            <Detail label="تاريخ التسليم">{formatDate(box.deliveredAt)}</Detail>
            <Detail label="تاريخ الإرجاع">{formatDate(box.returnedAt)}</Detail>
            {pickup && (
              <Detail label="طلب الاستلام">
                <StatusPill group="pickup" status={pickup.status} />
                {pickup.scheduledAt && <span className="mr-2 text-sm">{formatDateTime(pickup.scheduledAt)}</span>}
              </Detail>
            )}
          </div>

          {address && (
            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-sand p-4 sm:grid-cols-3">
              <div className="col-span-2 sm:col-span-3">
                <Detail label="عنوان التوصيل">{formatDeliveryAddress(address) || "—"}</Detail>
              </div>
              <Detail label="المستلمة">{address.recipientName || "—"}</Detail>
              <Detail label="هاتف التوصيل">
                <span dir="ltr">{address.deliveryPhone || "—"}</span>
              </Detail>
              <Detail label="وقت التوصيل المفضل">{address.preferredDeliveryTime || "—"}</Detail>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <h3 className="font-title text-lg font-bold text-olive">القطع ({items.length})</h3>
            {items.length === 0 ? (
              <p className="text-sm text-stone">لا توجد قطع في هذا البوكس.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-sand rounded-2xl border border-sand">
                {items.map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <ItemCell
                      item={entry.clothingItem}
                      subtitle={getLabel(SIZE_LABELS, entry.clothingItem?.size)}
                    />
                    <StatusPill group="clothing" status={entry.clothingItem?.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

export default BoxDetailsModal;
