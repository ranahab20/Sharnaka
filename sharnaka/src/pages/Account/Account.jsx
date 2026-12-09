import React from "react";
import { useNavigate } from "react-router-dom";

import WelcomeSec from "./components/WelcomeSec";
import MyChildren from "./components/MyChildren";
import ReadyBox from "./components/ReadyBox";

import { useProfile, useWallet } from "../../hooks/use-profile";

import { useChildren, useUpdateChild } from "../../hooks/use-children";

function Account() {
  const navigate = useNavigate();

  // Profile query
  const { data: profile, isLoading, isError, error } = useProfile();

  // Wallet query
  const {
    data: walletResponse,
    isLoading: isWalletLoading,
    isError: isWalletError,
    error: walletError,
  } = useWallet();

  // Children query
  const {
    data: childrenResponse,
    isLoading: isChildrenLoading,
    isError: isChildrenError,
    error: childrenError,
  } = useChildren();

  // Update child mutation
  const { mutateAsync: updateChild } = useUpdateChild();

  // Loading profile
  if (isLoading) {
    return <div className="p-10 text-center">Loading account...</div>;
  }

  // Profile error
  if (isError) {
    return (
      <div className="p-10 text-center text-red-500">
        {error?.response?.data?.message || "Failed to load account."}
      </div>
    );
  }

  const user = profile?.data;

  // Wallet balance
  const walletBalance = Number(walletResponse?.data?.walletBalance ?? 0);

  // Children array
  const childrenProfiles = childrenResponse?.data ?? [];

  const welcomeData = {
    userName: user?.name ?? "",
    email: user?.email ?? "",
    wallet: {
      balance: walletBalance,
    },
  };

  return (
    <main className="bg-bg2 py-8">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <WelcomeSec
          data={welcomeData}
          walletLoading={isWalletLoading}
          walletError={isWalletError ? walletError : null}
          onUseInStore={() => navigate("/products")}
        />

        {/* Children Section */}
        <MyChildren
          childrenProfiles={childrenProfiles}
          isLoading={isChildrenLoading}
          isError={isChildrenError}
          error={childrenError}
          onAddChild={() => navigate("/addchild")}
          onBrowseWardrobe={(child) => {
            console.log("Selected child:", child);
          }}
          onUpdateMeasurements={(childId, measurements) => {
            return updateChild({
              childId,
              childData: {
                height: Number(measurements.heightCm),
              },
            });
          }}
        />

        {/* Ready Box Section */}
        <ReadyBox />
      </div>
    </main>
  );
}

export default Account;
