import Modal from "./Modal";
import AdminButton from "./AdminButton";

// Yes/no confirmation. tone "danger" makes the confirm button red.
// Keep it open while `loading`; close it from the mutation's onSuccess.
function ConfirmDialog({
  open,
  title = "تأكيد الإجراء",
  message,
  confirmLabel = "تأكيد",
  cancelLabel = "إلغاء",
  tone = "primary",
  loading = false,
  onConfirm,
  onClose,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      busy={loading}
      footer={
        <>
          <AdminButton
            variant={tone === "danger" ? "danger" : "primary"}
            loading={loading}
            onClick={() => onConfirm?.()}
          >
            {confirmLabel}
          </AdminButton>
          <AdminButton variant="secondary" disabled={loading} onClick={() => onClose?.()}>
            {cancelLabel}
          </AdminButton>
        </>
      }
    >
      {typeof message === "string" ? (
        <p className="text-[15px] leading-relaxed text-stone">{message}</p>
      ) : (
        message
      )}
    </Modal>
  );
}

export default ConfirmDialog;
