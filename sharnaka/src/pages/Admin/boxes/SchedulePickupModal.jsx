import { useState } from "react";
import { AdminButton, AdminField, adminInputClass, Modal } from "../../../components/admin";
import { useSchedulePickup } from "../../../hooks/use-admin";
import { formatDateTime } from "../../../lib/format";
import { runMutation } from "../shared/admin-actions";
import { boxNumber } from "../shared/admin-format";

// Local "YYYY-MM-DDTHH:mm" for <input type="datetime-local">.
function toLocalInput(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// Picks a future date and time for a parent's pending pickup request.
// request: { id, boxId, createdAt }. Remount with a new `key` to reset.
function SchedulePickupModal({ request, onClose }) {
  const schedulePickup = useSchedulePickup();
  const [value, setValue] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);
    return toLocalInput(tomorrow);
  });
  const [error, setError] = useState("");

  const submit = (event) => {
    event.preventDefault();
    const date = new Date(value);
    if (!value || Number.isNaN(date.getTime())) {
      setError("اختاري التاريخ والوقت.");
      return;
    }
    if (date <= new Date()) {
      setError("موعد الاستلام يجب أن يكون في المستقبل.");
      return;
    }
    runMutation(
      schedulePickup,
      { id: request.id, scheduledAt: date.toISOString() },
      { success: `تمت جدولة الاستلام في ${formatDateTime(date)}.`, onSuccess: onClose },
    );
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      busy={schedulePickup.isPending}
      title="جدولة استلام البوكس"
      footer={
        <>
          <AdminButton type="submit" form="schedule-pickup-form" loading={schedulePickup.isPending}>
            جدولة
          </AdminButton>
          <AdminButton variant="secondary" onClick={onClose} disabled={schedulePickup.isPending}>
            إلغاء
          </AdminButton>
        </>
      }
    >
      <form id="schedule-pickup-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        <p className="text-[15px] leading-relaxed text-stone">
          طلبت العميلة استلام البوكس {boxNumber(request.boxId)} في {formatDateTime(request.createdAt)}. اختاري موعد زيارة
          المندوب.
        </p>
        <AdminField label="موعد الاستلام" htmlFor="pickup-at" required error={error}>
          <input
            id="pickup-at"
            type="datetime-local"
            value={value}
            min={toLocalInput(new Date())}
            onChange={(event) => {
              setValue(event.target.value);
              setError("");
            }}
            className={adminInputClass}
          />
        </AdminField>
      </form>
    </Modal>
  );
}

export default SchedulePickupModal;
