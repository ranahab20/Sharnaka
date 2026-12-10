import { useState } from "react";
import { LuArrowDownLeft, LuArrowUpRight, LuReceipt } from "react-icons/lu";
import EmptyState from "../../../components/EmptyState";
import { useWalletTransactions } from "../../../hooks/use-wallet";
import { formatDateTime, formatPrice } from "../../../lib/format";
import { REFERENCE_TYPE_LABELS, WALLET_TRANSACTION_TYPE_LABELS, getLabel } from "../../../lib/labels";
import { ActionButton, Card, QueryBlock, SectionTitle } from "../shared/ui";

const PAGE_SIZE = 6;

// Wallet history (GET /wallet/transactions), newest first.
function WalletTransactions() {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const query = useWalletTransactions({ page: 1, limit });
  const items = query.data?.items ?? [];
  const total = query.data?.meta?.total ?? 0;

  return (
    <section aria-labelledby="wallet-history" className="mb-10">
      <SectionTitle id="wallet-history" title="سجل المحفظة" subtitle="كل عمليات الشحن والدفع والاسترداد" />
      <Card>
        <QueryBlock query={query} loadingLabel="جاري تحميل السجل..." errorTitle="تعذر تحميل سجل المحفظة">
          {items.length === 0 ? (
            <EmptyState icon={LuReceipt} title="لا توجد عمليات بعد" description="ستظهر هنا عمليات الشحن والدفع." />
          ) : (
            <>
              <ul className="divide-y divide-sand-line">
                {items.map((tx) => {
                  const credit = tx.type === "CREDIT";
                  return (
                    <li key={tx.id} className="flex items-center gap-3 py-3">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          credit ? "bg-sage-pale text-olive" : "bg-rose text-rose-ink"
                        }`}
                      >
                        {credit ? <LuArrowDownLeft className="h-5 w-5" /> : <LuArrowUpRight className="h-5 w-5" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-ink">
                          {getLabel(REFERENCE_TYPE_LABELS, tx.refType)}
                          <span className="mr-2 text-xs font-medium text-stone">
                            {getLabel(WALLET_TRANSACTION_TYPE_LABELS, tx.type)} · #{tx.refId}
                          </span>
                        </p>
                        <p className="text-xs text-stone">{formatDateTime(tx.transactedAt ?? tx.createdAt)}</p>
                      </div>
                      <span
                        dir="ltr"
                        className={`text-sm font-bold whitespace-nowrap ${credit ? "text-olive" : "text-rose-ink"}`}
                      >
                        {credit ? "+" : "−"}
                        {formatPrice(tx.amount)}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {total > items.length && (
                <div className="mt-3 flex justify-center">
                  <ActionButton disabled={query.isFetching} onClick={() => setLimit((value) => value + PAGE_SIZE)}>
                    {query.isFetching ? "جاري التحميل..." : "عرض المزيد"}
                  </ActionButton>
                </div>
              )}
            </>
          )}
        </QueryBlock>
      </Card>
    </section>
  );
}

export default WalletTransactions;
