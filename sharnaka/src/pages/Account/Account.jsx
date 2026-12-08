import React from "react";
import { useNavigate } from "react-router-dom";

import WelcomeSec from "./components/WelcomeSec";
import MyChildren from "./components/MyChildren";
import ReadyBox from "./components/ReadyBox";

import { useProfile } from "../../hooks/use-profile";
import {
  useChildren,
  useAddChild,
  useUpdateChild,
} from "../../hooks/use-children";

import { getToken } from "../../utils/token-storage";

function Account() {
  const navigate = useNavigate();
  const token = getToken();

  // Profile query
  const { data: profile, isLoading, isError, error } = useProfile(token);

  // Children query
  const {
    data: childrenResponse,
    isLoading: isChildrenLoading,
    isError: isChildrenError,
    error: childrenError,
  } = useChildren();

  // Add child mutation
  const { mutate: addChild, isPending: isAddingChild } = useAddChild();

  // Update child mutation
  const { mutateAsync: updateChild, isPending: isUpdatingChild } =
    useUpdateChild();

  // Children array from API response
  const childrenProfiles = childrenResponse?.data ?? [];

  console.log("Children array:", childrenProfiles);

  // Profile loading state
  if (isLoading) {
    return <div className="p-10 text-center">Loading account...</div>;
  }

  // Profile error state
  if (isError) {
    return (
      <div className="p-10 text-center text-red-500">
        {error?.response?.data?.message || "Failed to load account."}
      </div>
    );
  }

  // User information
  const user = profile?.data;

  const welcomeData = {
    userName: user?.name ?? "",
    email: user?.email ?? "",
    walletBalance: Number(user?.walletBalance ?? 0),
  };

  return (
    <main className="bg-bg2 py-8">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <WelcomeSec
          data={welcomeData}
          onUseInStore={() => {
            // Navigate to products or apply wallet credit
          }}
          onWalletAction={() => navigate("/products")}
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
