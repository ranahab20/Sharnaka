import { useState } from "react";
import { Outlet } from "react-router-dom";
import Splash from "../../components/Splash";

function SplashScreen() {
  const [showSplash, setShowSplash] = useState(() => {
    const hasSeenSplash = sessionStorage.getItem("hasSeenSplash");

    return !hasSeenSplash;
  });

  const handleSplashFinish = () => {
    sessionStorage.setItem("hasSeenSplash", "true");
    setShowSplash(false);
  };

  return (
    <>
      <Outlet />

      {showSplash && <Splash onFinish={handleSplashFinish} />}
    </>
  );
}

export default SplashScreen;
