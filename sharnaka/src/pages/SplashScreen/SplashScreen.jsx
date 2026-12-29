import { useState } from "react";
import { Outlet } from "react-router-dom";
import Splash from "../../components/Splash";

function SplashScreen() {
  const [showSplash, setShowSplash] = useState(true);

  const handleSplashFinish = () => {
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
