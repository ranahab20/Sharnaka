import { useState } from "react";
import { Link } from "react-router-dom";
import { LuPlus, LuUsers } from "react-icons/lu";
import EmptyState from "../../../components/EmptyState";
import ConfirmDialog from "../../../components/admin/ConfirmDialog";
import { useChildren, useDeleteChild } from "../../../hooks/use-children";
import { getErrorMessage } from "../../../lib/errors";
import { toast } from "../../../Store/toast-store";
import { Card, QueryBlock, SectionTitle } from "../shared/ui";
import ChildCard from "./ChildCard";
import MeasurementsModal from "./MeasurementsModal";

// "ملفات أطفالي": child cards with edit, delete and measurement updates.
function MyChildren({ subscriptions }) {
  const query = useChildren();
  const deleteChild = useDeleteChild();
  const [toDelete, setToDelete] = useState(null);
  const [measuring, setMeasuring] = useState(null);
  const children = Array.isArray(query.data) ? query.data : [];

  const subscriptionFor = (childId) =>
    subscriptions.find((sub) => sub.childId === childId && ["ACTIVE", "PAUSED", "PENDING"].includes(sub.status));

  const confirmDelete = () => {
    if (!toDelete) return;
    const { id, name } = toDelete;
    deleteChild.mutate(id, {
      onSuccess: () => {
        toast.success(`تم حذف ملف ${name}`);
        setToDelete(null);
      },
      onError: (err) => {
        toast.error(
          err?.response?.status === 409
            ? "لا يمكن حذف هذا الطفل لأنه مرتبط باشتراك أو طلب سابق."
            : getErrorMessage(err, "تعذر حذف ملف الطفل."),
        );
        setToDelete(null);
      },
    });
  };

  return (
    <section aria-labelledby="my-children" className="mb-10">
      <SectionTitle
        id="my-children"
        title="ملفات أطفالي ومتتبع النمو الدوري"
        subtitle="المقاسات والتفضيلات التي نجهز على أساسها كل صندوق"
      />
      <QueryBlock query={query} loadingLabel="جاري تحميل الأطفال..." errorTitle="تعذر تحميل ملفات الأطفال">
        {children.length === 0 ? (
          <Card>
            <EmptyState
              icon={LuUsers}
              title="لم تضيفي أي طفل بعد"
              description="أنشئي ملف طفلك لنقترح المقاس المناسب ونجهز صندوقه الأول."
              action={
                <Link
                  to="/addchild"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-olive px-5 text-sm font-bold text-white hover:bg-ink"
                >
                  <LuPlus className="h-4 w-4" aria-hidden="true" />
                  إضافة طفل
                </Link>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {children.map((child) => (
              <ChildCard
                key={child.id}
                child={child}
                subscription={subscriptionFor(child.id)}
                onDelete={() => setToDelete(child)}
                onMeasure={() => setMeasuring(child)}
              />
            ))}
            <Link
              to="/addchild"
              className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-[24px] border-2 border-dashed border-sand-line bg-sand-deep/40 p-6 text-center transition-colors hover:bg-sand-deep/70"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-sand-line bg-white text-olive">
                <LuPlus className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="font-title text-lg font-bold text-olive">إضافة طفل جديد</span>
              <span className="text-xs text-stone">سجلي مقاسات طفلك الجديد لنبدأ تجهيز صناديقه الدائرية</span>
            </Link>
          </div>
        )}
      </QueryBlock>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="حذف ملف الطفل"
        tone="danger"
        confirmLabel="حذف"
        loading={deleteChild.isPending}
        message={toDelete ? `هل تريدين حذف ملف ${toDelete.name}؟ لا يمكن التراجع عن هذا الإجراء.` : ""}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />

      {measuring && <MeasurementsModal child={measuring} onClose={() => setMeasuring(null)} />}
    </section>
  );
}

export default MyChildren;
