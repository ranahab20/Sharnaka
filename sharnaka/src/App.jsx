import { Route, Routes } from "react-router-dom";
import "./App.css";
import MainLayout from "./Layouts/MainLayout";
import Home from "./pages/Home/Home";
import ProductsPage from "./pages/Products/ProductsPage";
import LoginPage from "./pages/Auth/Login";
import RegisterPage from "./pages/Auth/Register";
import Subsicriptions from "./pages/SubsiciptionsPage/Subsicriptions";
import CompleteSub from "./pages/CompleteSub/CompleteSub";
import ConfirmSub from "./pages/ConfirmSub/ConfirmSub";
import Account from "./pages/Account/Account";
import AddChild from "./pages/AddChild/AddChild";
import Cart from "./pages/Cart/Cart";
import CompletePurchase from "./pages/CompletePurchase/CompletePurchase";
import Sell from "./pages/Sell/Sell";
import ProductDetailsPage from "./pages/ProductDetails/ProductDetailsPage";
import RentPage from "./pages/RentPage/RentPage";
import RentProductDetails from "./pages/RentProductDetails.jsx/RentProductDetails";
import SplashScreen from "./pages/SplashScreen/SplashScreen";
import ScrollLayout from "./Layouts/ScrollLayout";

function App() {
  return (
    <>
      <Routes>
        <Route element={<SplashScreen />}>
          <Route element={<ScrollLayout />}>
            <Route element={<MainLayout />} path="/">
              <Route index element={<Home />} />
              <Route element={<ProductsPage />} path="products" />
              <Route element={<LoginPage />} path="login" />
              <Route element={<RegisterPage />} path="register" />
              <Route
                element={<ProductDetailsPage />}
                path="productdetails/:id"
              />
              <Route element={<Subsicriptions />} path="sub" />
              <Route element={<CompleteSub />} path="completesub" />
              <Route element={<ConfirmSub />} path="confirmsub" />
              <Route element={<Account />} path="account" />
              <Route element={<AddChild />} path="addchild" />
              <Route element={<Cart />} path="cart" />
              <Route element={<CompletePurchase />} path="completepur" />
              <Route element={<Sell />} path="sell" />
              <Route element={<RentPage />} path="rent" />
              <Route path="/rent" element={<RentPage />} />

              <Route
                path="/rent/product/:id"
                element={<RentProductDetails />}
              />
            </Route>
          </Route>
        </Route>
      </Routes>
    </>
  );
}

export default App;
