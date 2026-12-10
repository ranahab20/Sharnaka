import { useSearchParams } from "react-router-dom";
import Spinner from "../../components/Spinner";
import ErrorState from "../../components/ErrorState";
import { useProfile } from "../../hooks/use-profile";
import { useWallet } from "../../hooks/use-wallet";
import { useSubscriptions } from "../../hooks/use-subscription";
import WelcomeSec from "./components/WelcomeSec";
import WalletTransactions from "./components/WalletTransactions";
import MyChildren from "./components/MyChildren";
import MySubscriptions from "./components/MySubscriptions";
import ReadyBox from "./components/ReadyBox";
import OrdersSection from "./components/OrdersSection";
import ProfileSettings from "./components/ProfileSettings";

// Parent account: profile, wallet, children, subscriptions, boxes and order history.
function Account() {
  const [params] = useSearchParams();
  const profileQuery = useProfile();
  const walletQuery = useWallet();
  const subscriptionsQuery = useSubscriptions({ page: 1, limit: 50 });

  if (profileQuery.isLoading) {
    return <Spinner fullPage label="جاري تحميل حسابك..." showLabel />;
  }
  if (profileQuery.isError) {
    return <ErrorState error={profileQuery.error} title="تعذر تحميل الحساب" onRetry={profileQuery.refetch} className="min-h-[50vh]" />;
  }

  const profile = profileQuery.data;
  const subscriptions = subscriptionsQuery.data?.items ?? [];
  const activeSubscription = subscriptions.find((sub) => sub.status === "ACTIVE");
  const balance = Number(walletQuery.data?.walletBalance ?? profile?.walletBalance ?? 0);

  return (
    <main className="bg-bg2 py-8 sm:py-10">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <WelcomeSec profile={profile} walletQuery={walletQuery} activeSubscription={activeSubscription} />
        <MyChildren subscriptions={subscriptions} />
        <MySubscriptions query={subscriptionsQuery} balance={balance} />
        <ReadyBox subscriptions={subscriptions} />
        <OrdersSection initialTab={params.get("tab") ?? "rentals"} />
        <WalletTransactions />
        <ProfileSettings profile={profile} />
      </div>
    </main>
  );
}

export default Account;
