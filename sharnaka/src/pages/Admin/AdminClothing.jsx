import AdminTopBar from "../../components/admin/AdminTopBar";
import EmptyState from "../../components/EmptyState";

// Placeholder. The admin pages slice fills this page.
function AdminClothing() {
  return (
    <>
      <AdminTopBar title="الملابس" subtitle="إدارة قطع الملابس وصورها وحالاتها" />
      <div className="rounded-[20px] border border-sand bg-white">
        <EmptyState title="هذه الصفحة قيد الإنشاء" description="سيتم عرض البيانات هنا قريباً." />
      </div>
    </>
  );
}

export default AdminClothing;
