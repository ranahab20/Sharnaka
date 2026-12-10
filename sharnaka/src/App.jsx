import { Navigate, Route, Routes, useParams } from "react-router-dom";
import "./App.css";
import MainLayout from "./Layouts/MainLayout";
import AdminLayout from "./Layouts/AdminLayout";
import RequireAuth from "./components/RequireAuth";
import RequireAdmin from "./components/RequireAdmin";
import NavigationBridge from "./components/NavigationBridge";
import Toaster from "./components/Toast";

// Public
import Home from "./pages/Home/Home";
import ProductsPage from "./pages/Products/ProductsPage";
import ProductDetailsPage from "./pages/ProductDetails/ProductDetailsPage";
import RentPage from "./pages/RentPage/RentPage";
import RentProductDetails from "./pages/RentProductDetails.jsx/RentProductDetails";
import Subsicriptions from "./pages/SubsiciptionsPage/Subsicriptions";
import Sell from "./pages/Sell/Sell";
import LoginPage from "./pages/Auth/Login";
import RegisterPage from "./pages/Auth/Register";
import HowItWorks from "./pages/HowItWorks/HowItWorks";
import NotFound from "./pages/NotFound/NotFound";

// Parent (login required)
import Account from "./pages/Account/Account";
import AddChild from "./pages/AddChild/AddChild";
import Cart from "./pages/Cart/Cart";
import CompletePurchase from "./pages/CompletePurchase/CompletePurchase";
import CompleteSub from "./pages/CompleteSub/CompleteSub";
import ConfirmSub from "./pages/ConfirmSub/ConfirmSub";
import OrderSuccess from "./pages/OrderSuccess/OrderSuccess";

// Admin
import AdminOverview from "./pages/Admin/AdminOverview";
import AdminSubscriptions from "./pages/Admin/AdminSubscriptions";
import AdminBoxes from "./pages/Admin/AdminBoxes";
import AdminClothing from "./pages/Admin/AdminClothing";
import AdminRentals from "./pages/Admin/AdminRentals";
import AdminPurchases from "./pages/Admin/AdminPurchases";
import AdminCustomers from "./pages/Admin/AdminCustomers";
import AdminChildren from "./pages/Admin/AdminChildren";
import AdminPlans from "./pages/Admin/AdminPlans";
import AdminTradeIns from "./pages/Admin/AdminTradeIns";
import AdminTeam from "./pages/Admin/AdminTeam";
import AdminDeliveryAreas from "./pages/Admin/AdminDeliveryAreas";

// Old link shape /products/:id (home page cards) -> product details.
function ProductIdRedirect() {
  const { id } = useParams();
  return <Navigate to={`/productdetails/${id}`} replace />;
}

// Every route of the app. Page slices fill the pages; this table stays fixed.
function App() {
  return (
    <>
      <NavigationBridge />
      <Toaster />
      <Routes>
        <Route element={<MainLayout />}>
          {/* Public */}
          <Route index element={<Home />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/:id" element={<ProductIdRedirect />} />
          <Route path="productdetails/:id" element={<ProductDetailsPage />} />
          <Route path="rent" element={<RentPage />} />
          <Route path="rent/product/:id" element={<RentProductDetails />} />
          <Route path="sub" element={<Subsicriptions />} />
          <Route path="sell" element={<Sell />} />
          <Route path="how-it-works" element={<HowItWorks />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />

          {/* Parent (login required) */}
          <Route element={<RequireAuth />}>
            <Route path="account" element={<Account />} />
            <Route path="addchild" element={<AddChild />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<CompletePurchase />} />
            <Route path="completepur" element={<Navigate to="/checkout" replace />} />
            <Route path="completesub" element={<CompleteSub />} />
            <Route path="confirmsub/:checkoutId" element={<ConfirmSub />} />
            {/* Kept until CompleteSub navigates with a checkout id. */}
            <Route path="confirmsub" element={<ConfirmSub />} />
            <Route path="order-success/:checkoutId" element={<OrderSuccess />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Admin (ADMIN role, own layout without the public header/footer) */}
        <Route
          path="admin"
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<AdminOverview />} />
          <Route path="subscriptions" element={<AdminSubscriptions />} />
          <Route path="boxes" element={<AdminBoxes />} />
          <Route path="clothing" element={<AdminClothing />} />
          <Route path="rentals" element={<AdminRentals />} />
          <Route path="purchases" element={<AdminPurchases />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="children" element={<AdminChildren />} />
          <Route path="plans" element={<AdminPlans />} />
          <Route path="trade-ins" element={<AdminTradeIns />} />
          <Route path="team" element={<AdminTeam />} />
          <Route path="delivery-areas" element={<AdminDeliveryAreas />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
