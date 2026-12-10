import { usePlans } from "../../hooks/use-catalog";
import SubscriptionsSection from "./components/SubscriptionsSection";
import SavingsSection from "./components/SavingsSection";
import ComparisonSection from "./components/ComparisonSection";
import FAQ from "./components/FAQ";

// /sub: live plans from GET /catalog/plans, savings estimate, comparison and FAQ.
function Subsicriptions() {
  const plansQuery = usePlans();
  return (
    <div>
      <SubscriptionsSection plansQuery={plansQuery} />
      <SavingsSection plansQuery={plansQuery} />
      <ComparisonSection plansQuery={plansQuery} />
      <FAQ />
    </div>
  );
}

export default Subsicriptions;
