import React from "react";
import WelcomeSec from "./components/WelcomeSec";
import { useNavigate } from "react-router-dom";
import MyChildren from "./components/MyChildren";
import ReadyBox from "./components/ReadyBox";
import { useProfile } from "../../hooks/use-profile";
import { getToken } from "../../utils/token-storage";
import { useChildren } from "../../hooks/use-children";
import { useAddChild } from "../../hooks/use-children";

function Account() {
  const navigate = useNavigate();
  const token = getToken();

  const { data: profile, isLoading, isError, error } = useProfile(token);

  const {
    data: childrenResponse,
    isLoading: isChildrenLoading,
    isError: isChildrenError,
    error: childrenError,
  } = useChildren();
  const { mutate: addChild, isPending: isAddingChild } = useAddChild();
  const childrenProfiles = childrenResponse?.data ?? [];

  console.log("Children API response:", childrenResponse);

  // Loading state
  if (isLoading) {
    return <div className="p-10 text-center">Loading account...</div>;
  }

  // Error state
  if (isError) {
    return (
      <div className="p-10 text-center text-red-500">
        {error?.response?.data?.message || "Failed to load account."}
      </div>
    );
  }
  const user = profile?.user ?? profile?.data?.user ?? profile?.data ?? profile;

  const welcomeData = {
    userName: user?.name ?? "",
    email: user?.email ?? "",
    walletBalance: user?.walletBalance ?? 0,
  };

  return (
    <main className="bg-[#f4f8f6] py-8">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <WelcomeSec
          data={welcomeData}
          onUseInStore={() => {
            // Navigate to /products or apply wallet credit in store
          }}
          onWalletAction={() => {
            navigate("/products");
          }}
        />
        <MyChildren
          childrenProfiles={childrenProfiles}
          isLoading={isChildrenLoading}
          isError={isChildrenError}
          error={childrenError}
          onAddChild={() => {
            navigate("/addchild")
          }}
          onBrowseWardrobe={(child) => {
            console.log("Selected child:", child);
          }}
          onUpdateMeasurements={(childId, measurements) => {
            console.log(childId, measurements);
          }}
        />
        <ReadyBox />
      </div>
    </main>
  );
}

export default Account;
