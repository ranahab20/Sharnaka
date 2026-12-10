import AdminTopBar from "../../components/admin/AdminTopBar";
import EmptyState from "../../components/EmptyState";

// Placeholder. The admin pages slice fills this page.
function AdminCustomers() {
  return (
    <>
      <AdminTopBar title="العملاء" subtitle="أولياء الأمور المسجلون وأرصدة محافظهم" />
      <div className="rounded-[20px] border border-sand bg-white">
        <EmptyState title="هذه الصفحة قيد الإنشاء" description="سيتم عرض البيانات هنا قريباً." />
      </div>
    </>
  );
}

export default AdminCustomers;
