import { useState } from "react";
import { LuBox, LuCalendar, LuClipboard, LuShirt } from "react-icons/lu";
import { AdminTopBar, StatCard } from "../../components/admin";
import ErrorState from "../../components/ErrorState";
import { useAdminExchanges, useDashboardStats } from "../../hooks/use-admin";
import { formatNumber, formatPrice } from "../../lib/format";
import { ActivityChart, MetricBox, OverviewCard, ProgressRow } from "./overview/OverviewParts";

const CHART_TABS = [
  { key: "subscriptions", label: "الاشتراكات" },
  { key: "purchases", label: "المشتريات" },
  { key: "rentals", label: "الإيجارات" },
  { key: "revenue", label: "الإيرادات" },
];

const num = (value) => Number(value) || 0;

// Admin home: platform summary from GET /admin/dashboard/stats (Figma 1117:1912).
function AdminOverview() {
  const [tab, setTab] = useState("subscriptions");
  const statsQuery = useDashboardStats();
  // Pending size exchanges: not in the stats payload, so read the list total.
  const exchangesQuery = useAdminExchanges({ status: "PENDING", limit: 1 });

  const stats = statsQuery.data;
  const loading = statsQuery.isLoading;

  const financial = stats?.financial ?? {};
  const clothing = stats?.clothing ?? {};
  const boxes = stats?.boxes ?? {};
  const totalRevenue = num(financial.totalRevenue);
  const boxTotal = num(boxes.preparing) + num(boxes.shipped) + num(boxes.delivered) + num(boxes.returned);

  const monthly = (stats?.monthlyStats ?? []).map((entry) => ({
    month: entry.month,
    value: num(entry[tab]),
  }));

  return (
    <>
      <AdminTopBar title="أهلاً، فريق شرنقة!" subtitle="ملخص أداء المنصة" />

      {statsQuery.isError ? (
        <div className="rounded-[20px] border border-sand bg-white">
          <ErrorState error={statsQuery.error} onRetry={() => statsQuery.refetch()} />
        </div>
      ) : (
        <>
          <section aria-label="أرقام رئيسية" className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={LuShirt}
              tone="sage"
              label="إجمالي قطع الملابس"
              value={formatNumber(clothing.total)}
              loading={loading}
            />
            <StatCard
              icon={LuClipboard}
              tone="sand"
              label="إجمالي الإيجارات"
              value={formatNumber(stats?.rentals?.total)}
              loading={loading}
            />
            <StatCard
              icon={LuBox}
              tone="peach"
              label="بوكسات قيد التجهيز"
              value={formatNumber(boxes.preparing)}
              loading={loading}
            />
            <StatCard
              icon={LuCalendar}
              tone="sage"
              label="الاشتراكات الفعّالة"
              value={formatNumber(stats?.subscriptions?.active)}
              loading={loading}
            />
          </section>

          <div className="flex flex-col gap-5 xl:flex-row">
            <OverviewCard title="مصادر الإيرادات" className="xl:w-[430px] xl:shrink-0">
              <MetricBox label="إجمالي الإيرادات" value={formatPrice(totalRevenue)} size="lg" loading={loading} />
              <ProgressRow label="المشتريات" value={num(financial.purchaseRevenue)} total={totalRevenue} color="bg-olive" loading={loading} />
              <ProgressRow label="الإيجارات" value={num(financial.rentalRevenue)} total={totalRevenue} color="bg-terracotta" loading={loading} />
              <ProgressRow label="الاشتراكات" value={num(financial.subscriptionRevenue)} total={totalRevenue} color="bg-sage" loading={loading} />
            </OverviewCard>

            <OverviewCard title="النشاط الشهري" className="min-w-0 flex-1" gap="gap-5">
              <div role="tablist" aria-label="نوع النشاط" className="flex flex-wrap gap-2.5">
                {CHART_TABS.map((item) => {
                  const active = item.key === tab;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTab(item.key)}
                      className={`cursor-pointer rounded-[10px] border px-4 py-[9px] text-sm font-bold transition-colors ${
                        active
                          ? "border-olive bg-olive text-cream-ink"
                          : "border-sand bg-white text-olive hover:bg-cream"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <ActivityChart data={monthly} loading={loading} money={tab === "revenue"} />
            </OverviewCard>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <OverviewCard title="حالات البوكسات">
              <ProgressRow label="قيد التجهيز" value={num(boxes.preparing)} total={boxTotal} color="bg-terracotta" loading={loading} />
              <ProgressRow label="تم الشحن" value={num(boxes.shipped)} total={boxTotal} color="bg-sage" loading={loading} />
              <ProgressRow label="تم التوصيل" value={num(boxes.delivered)} total={boxTotal} color="bg-olive" loading={loading} />
              <ProgressRow label="تم الإرجاع" value={num(boxes.returned)} total={boxTotal} color="bg-peach" loading={loading} />
            </OverviewCard>
            <OverviewCard title="حالات الملابس">
              <ProgressRow label="متاحة" value={num(clothing.available)} total={num(clothing.total)} color="bg-olive" loading={loading} />
              <ProgressRow label="مباعة" value={num(clothing.sold)} total={num(clothing.total)} color="bg-terracotta" loading={loading} />
              <ProgressRow label="مؤجرة" value={num(clothing.rented)} total={num(clothing.total)} color="bg-sage" loading={loading} />
              <ProgressRow label="قيد التنظيف" value={num(clothing.cleaning)} total={num(clothing.total)} color="bg-peach" loading={loading} />
              <ProgressRow label="تالفة" value={num(clothing.damaged)} total={num(clothing.total)} color="bg-stone" loading={loading} />
            </OverviewCard>
          </div>

          <OverviewCard title="المستخدمون والعمليات">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricBox label="أولياء الأمور" value={formatNumber(stats?.users?.totalParents)} loading={loading} />
              <MetricBox label="الأطفال" value={formatNumber(stats?.users?.totalChildren)} loading={loading} />
              <MetricBox label="إجمالي المشتريات" value={formatNumber(stats?.purchases?.total)} loading={loading} />
              <MetricBox
                label="طلبات الاستبدال المعلّقة"
                value={exchangesQuery.isError ? "—" : formatNumber(exchangesQuery.data?.meta?.total)}
                loading={exchangesQuery.isLoading}
              />
            </div>
          </OverviewCard>
        </>
      )}
    </>
  );
}

export default AdminOverview;
