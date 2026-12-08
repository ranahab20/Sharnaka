import React, { useState } from "react";

import HeroSell from "./Components/HeroSell";
import ItemDetails from "./Components/ItemDetails";
import Standars from "./Components/Standars";

import { useTradeIn } from "../../hooks/use-tradeIn";

function Sell() {
  const [activeStep, setActiveStep] = useState(1);
  const [submitMessage, setSubmitMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const { mutateAsync, isPending } = useTradeIn();

  const handleSubmitSellRequest = async (formData) => {
    setSubmitMessage("");
    setIsError(false);

    try {
      console.log("Sending trade-in data:", formData);

      const response = await mutateAsync({
        description: formData.description,
      });

      console.log("Trade-in response:", response);

      setSubmitMessage(
        response.message || "تم إرسال طلب الفحص والتقييم بنجاح.",
      );
    } catch (error) {
      console.error("Trade-in error:", error.response?.data);

      setIsError(true);

      setSubmitMessage(
        error.response?.data?.message || "حدث خطأ أثناء إرسال الطلب.",
      );
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-bg2 text-text">
      <HeroSell activeStep={activeStep} onStepClick={setActiveStep} />

      <main className="mx-auto max-w-[1216px] px-4 py-8 text-right sm:px-6 lg:px-8">
        {submitMessage && (
          <div
            role="status"
            className={`mb-6 rounded-2xl border px-4 py-3 text-xs font-extrabold ${
              isError
                ? "border-red-200 bg-red-50 text-red-600"
                : "border-[#cce7d7] bg-[#e9f6ee] text-[#156336]"
            }`}
          >
            {submitMessage}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <ItemDetails
              onSubmitSellRequest={handleSubmitSellRequest}
              isSubmitting={isPending}
            />
          </div>

          <div className="lg:col-span-4">
            <Standars />
          </div>
        </div>
      </main>
    </div>
  );
}

export default Sell;
