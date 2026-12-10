import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LuX } from "react-icons/lu";
import ConfirmDialog from "../admin/ConfirmDialog";
import { useCancelCheckout } from "../../hooks/use-checkout";
import { getErrorMessage } from "../../lib/errors";
import { toast } from "../../Store/toast-store";

// "إلغاء الطلب" for a pending checkout, with a confirmation. On success the
// backend puts the lines back in the cart, and the user is sent to /cart.
function CancelCheckoutButton({ checkoutId, className = "" }) {
  const navigate = useNavigate();
  const cancelCheckout = useCancelCheckout();
  const [open, setOpen] = useState(false);

  const confirm = () => {
    cancelCheckout.mutate(checkoutId, {
      onSuccess: () => {
        toast.success("تم إلغاء الطلب وأُعيدت القطع إلى السلة.");
        setOpen(false);
        navigate("/cart", { replace: true });
      },
      onError: (error) => {
        toast.error(getErrorMessage(error, "تعذر إلغاء الطلب."));
        setOpen(false);
      },
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rose-ink/40 bg-white px-4 py-2 text-xs font-bold text-rose-ink transition-colors hover:bg-rose ${className}`}
      >
        <LuX className="h-4 w-4" aria-hidden="true" />
        إلغاء الطلب
      </button>
      <ConfirmDialog
        open={open}
        title="إلغاء الطلب"
        tone="danger"
        message={`سيتم إلغاء الطلب رقم #${checkoutId} دون أي خصم من المحفظة، وتعود قطعه إلى السلة لتعديلها أو إتمامها من جديد.`}
        confirmLabel="نعم، ألغي الطلب"
        cancelLabel="رجوع"
        loading={cancelCheckout.isPending}
        onConfirm={confirm}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

export default CancelCheckoutButton;
