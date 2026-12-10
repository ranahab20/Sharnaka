import { LuChevronDown, LuTruck } from "react-icons/lu";
import { formatPrice } from "../../lib/format";
import { DELIVERY_TIMES } from "./delivery-validation";

const inputClass = (hasError) =>
  `h-12 w-full rounded-2xl border px-4 text-sm text-text focus:outline-none ${
    hasError ? "border-terracotta bg-rose/60" : "border-sand-line bg-white/70 focus:border-olive"
  }`;

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-text">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs font-bold text-rose-ink">
          {error}
        </p>
      )}
    </div>
  );
}

function SelectBox({ id, value, onChange, error, disabled, children }) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${inputClass(error)} cursor-pointer appearance-none pl-10 disabled:cursor-not-allowed disabled:opacity-60`}
      >
        {children}
      </select>
      <LuChevronDown
        className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-text/70"
        aria-hidden="true"
      />
    </div>
  );
}

// Delivery details for a cart with purchases. areas: GET /delivery-areas.
function DeliveryForm({ areas, values, errors, onChange, disabled }) {
  const governorates = [...new Set(areas.map((area) => area.governorate))];
  const areaOptions = areas.filter((area) => area.governorate === values.governorate);
  const set = (key) => (value) => onChange({ [key]: value });

  return (
    <section aria-labelledby="delivery-title" className="rounded-[24px] border border-border bg-cream/60 p-6">
      <h2 id="delivery-title" className="mb-5 flex items-center gap-2 font-title text-xl font-bold text-text">
        <LuTruck className="h-5 w-5" aria-hidden="true" />
        معلومات التوصيل
      </h2>

      <fieldset disabled={disabled} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="governorate" label="المحافظة" error={errors.governorate}>
          <SelectBox
            id="governorate"
            value={values.governorate}
            error={errors.governorate}
            onChange={(governorate) => onChange({ governorate, deliveryAreaId: "" })}
          >
            <option value="">اختاري المحافظة</option>
            {governorates.map((governorate) => (
              <option key={governorate} value={governorate}>
                {governorate}
              </option>
            ))}
          </SelectBox>
        </Field>

        <Field id="deliveryAreaId" label="المنطقة" error={errors.deliveryAreaId}>
          <SelectBox
            id="deliveryAreaId"
            value={values.deliveryAreaId}
            error={errors.deliveryAreaId}
            onChange={set("deliveryAreaId")}
            disabled={!values.governorate}
          >
            <option value="">{values.governorate ? "اختاري المنطقة" : "اختاري المحافظة أولاً"}</option>
            {areaOptions.map((area) => (
              <option key={area.id} value={area.id}>
                {area.area} · توصيل {formatPrice(area.shippingFee)}
              </option>
            ))}
          </SelectBox>
        </Field>

        <div className="sm:col-span-2">
          <Field id="detailedAddress" label="العنوان التفصيلي" error={errors.detailedAddress}>
            <input
              id="detailedAddress"
              value={values.detailedAddress}
              onChange={(event) => set("detailedAddress")(event.target.value)}
              placeholder="الشارع، البناء، الطابق"
              maxLength={500}
              aria-invalid={Boolean(errors.detailedAddress)}
              aria-describedby={errors.detailedAddress ? "detailedAddress-error" : undefined}
              className={inputClass(errors.detailedAddress)}
            />
          </Field>
        </div>

        <Field id="recipientName" label="اسم المستلمة" error={errors.recipientName}>
          <input
            id="recipientName"
            value={values.recipientName}
            onChange={(event) => set("recipientName")(event.target.value)}
            maxLength={100}
            autoComplete="name"
            aria-invalid={Boolean(errors.recipientName)}
            aria-describedby={errors.recipientName ? "recipientName-error" : undefined}
            className={inputClass(errors.recipientName)}
          />
        </Field>

        <Field id="deliveryPhone" label="رقم الهاتف" error={errors.deliveryPhone}>
          <input
            id="deliveryPhone"
            type="tel"
            dir="ltr"
            value={values.deliveryPhone}
            onChange={(event) => set("deliveryPhone")(event.target.value)}
            placeholder="09XXXXXXXX"
            maxLength={30}
            autoComplete="tel"
            aria-invalid={Boolean(errors.deliveryPhone)}
            aria-describedby={errors.deliveryPhone ? "deliveryPhone-error" : undefined}
            className={`${inputClass(errors.deliveryPhone)} text-right`}
          />
        </Field>

        <div className="sm:col-span-2">
          <Field id="preferredDeliveryTime" label="وقت التوصيل المفضّل">
            <SelectBox id="preferredDeliveryTime" value={values.preferredDeliveryTime} onChange={set("preferredDeliveryTime")}>
              <option value="">بدون تفضيل</option>
              {DELIVERY_TIMES.map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </SelectBox>
          </Field>
        </div>
      </fieldset>
    </section>
  );
}

export default DeliveryForm;
