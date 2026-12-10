// Class names shared by the admin components (values from the Figma admin shell).

// StatusPill tones. labels.js gives each status one of these tones.
export const PILL_TONES = {
  warning: "bg-peach text-peach-ink", // قيد التجهيز, محجوز
  info: "bg-sage-pale text-olive", // في الطريق, مع العميلة
  success: "bg-olive text-cream-ink", // تم التسليم, تم الإرجاع
  danger: "bg-rose text-rose-ink", // مشكلة بالقياس, تأخير إرجاع
  neutral: "bg-sand-deep text-stone",
};

// StatCard icon tile tones.
export const STAT_TONES = {
  sage: "bg-sage-pale text-olive",
  peach: "bg-peach text-peach-ink",
  sand: "bg-sand-deep text-olive",
  rose: "bg-rose text-rose-ink",
  olive: "bg-olive text-cream-ink",
};

// AdminButton variants.
export const BUTTON_VARIANTS = {
  primary: "bg-olive text-cream-ink border border-olive hover:bg-olive-soft",
  secondary: "bg-white text-olive border border-sand-line hover:bg-cream",
  danger: "bg-rose-ink text-white border border-rose-ink hover:opacity-90",
  ghost: "bg-transparent text-olive border border-transparent hover:bg-sand-deep",
};

// Text inputs, selects and textareas inside admin forms and modals.
export const adminInputClass =
  "w-full rounded-xl border border-sand bg-cream px-4 py-3 text-[15px] text-ink placeholder:text-stone focus:border-olive focus:bg-white focus:outline-none disabled:opacity-60";

// Filter controls on white (FilterBar).
export const adminFilterControlClass =
  "rounded-xl border border-sand bg-white px-4 py-3 text-[15px] font-medium text-olive focus:border-olive focus:outline-none";

// White card on the cream page (Figma "Shadow/Soft": 0 4 14 -2 #3D453314).
export const adminCardClass =
  "rounded-[20px] border border-sand bg-white shadow-[0_4px_14px_-2px_rgba(61,69,51,0.08)]";