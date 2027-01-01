import { Outlet } from "react-router-dom";
import ScrollToTop from "../components/ScrollToTop";

function ScrollLayout() {
  return (
    <>
      <ScrollToTop />
      <Outlet />
    </>
  );
}

export default ScrollLayout;
