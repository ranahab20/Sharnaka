import React from "react";
import WelcomeSec from "./components/WelcomeSec";
import { useNavigate } from "react-router-dom";
import MyChildren from "./components/MyChildren";
import ReadyBox from "./components/ReadyBox";

function Account() {
  const navigate = useNavigate();

  return (
    <main className="bg-[#f4f8f6] py-8">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <WelcomeSec
          onUseInStore={() => {
            // Navigate to /products or apply wallet credit in store
          }}
          onWalletAction={() => {
            navigate("/products");
          }}
        />
        <MyChildren
          onAddChild={() => {
            navigate("/");
          }}
          onBrowseWardrobe={() => {
            navigate("/");
          }}
          onUpdateMeasurements={() => {
            navigate("/");
          }}
        />
        <ReadyBox/>
      </div>
    </main>
  );
}

export default Account;
