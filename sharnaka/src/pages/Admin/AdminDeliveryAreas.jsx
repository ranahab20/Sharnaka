import AdminTopBar from "../../components/admin/AdminTopBar";
import EmptyState from "../../components/EmptyState";

// Placeholder. The admin pages slice fills this page.
function AdminDeliveryAreas() {
  return (
    <>
      <AdminTopBar title="مناطق التوصيل" subtitle="المحافظات والمناطق ورسوم الشحن" />
      <div className="rounded-[20px] border border-sand bg-white">
        <EmptyState title="هذه الصفحة قيد الإنشاء" description="سيتم عرض البيانات هنا قريباً." />
      </div>
    </>
  );
}

export default AdminDeliveryAreas;
