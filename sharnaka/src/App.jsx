import { Route, Routes } from "react-router-dom";
import "./App.css";
import MainLayout from "./Layouts/MainLayout";
import Home from "./pages/Home/Home";
import ProductsPage from "./pages/Products/ProductsPage";
import LoginPage from "./pages/Auth/Login";
import RegisterPage from "./pages/Auth/Register";

function App() {
  return (
    <>
      <Routes>
        <Route element={<MainLayout />} path="/">
          <Route index element={<Home />} />
          <Route element={<ProductsPage/>} path="products"/>
          <Route element={<LoginPage/>} path="login"/>
          <Route element={<RegisterPage/>} path="register"/>
        </Route>
      </Routes>
    </>
  );
}

export default App;
