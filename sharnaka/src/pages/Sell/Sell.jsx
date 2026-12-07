import React, { useState } from "react";
import HeroSell from "./Components/HeroSell";
import ItemDetails from "./Components/ItemDetails";
import Standars from "./Components/Standars";

function Sell() {
  const [activeStep, setActiveStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");

  const handleSubmitSellRequest = async (formData) => {
    setIsSubmitting(true);
    setSubmitMessage("");
    try {
      console.log("Sell request data:", formData);
      setSubmitMessage(
        "تم إرسال طلب الفحص والتقييم بنجاح، سنقوم بمراجعة القطعة والتواصل معك.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-bg2 text-text">
      {/* القسم العلوي */}
      <HeroSell activeStep={activeStep} onStepClick={setActiveStep} />

      {/* المحتوى الرئيسي: نموذج القطعة على اليمين ومعايير القبول على اليسار */}
      <main className="mx-auto max-w-[1216px] px-4 py-8 text-right sm:px-6 lg:px-8">
        {submitMessage && (
          <div
            role="status"
            className="mb-6 rounded-2xl border border-[#cce7d7] bg-[#e9f6ee] px-4 py-3 text-xs font-extrabold text-[#156336]"
          >
            {submitMessage}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <ItemDetails
              onSubmitSellRequest={handleSubmitSellRequest}
              isSubmitting={isSubmitting}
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
