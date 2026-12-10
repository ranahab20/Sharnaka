import { Link } from "react-router-dom";
import { LuPencil, LuRuler, LuTrash2 } from "react-icons/lu";
import { ageFromBirthDate, formatDate } from "../../../lib/format";
import { SIZE_LABELS } from "../../../lib/labels";
import {
  clothingSizeLabel,
  genderLabel,
  genderOf,
  prefsOf,
  shoeSizeOf,
  styleLabel,
  suggestedSizeFromBirthDate,
  weightOf,
} from "../shared/child-utils";
import { ActionButton } from "../shared/ui";

function ChildCard({ child, subscription, onDelete, onMeasure }) {
  const gender = genderOf(child);
  const prefs = prefsOf(child);
  const size = clothingSizeLabel(child) ?? SIZE_LABELS[suggestedSizeFromBirthDate(child.birthDate)] ?? "—";
  const weight = weightOf(child);
  const shoe = shoeSizeOf(child);
  const styles = Array.isArray(prefs.styles) ? prefs.styles : [];

  return (
    <article className="flex flex-col rounded-[24px] border border-sand-line bg-sand-deep/60 p-5" data-testid="child-card">
      <div className="mb-4 flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-2xl ${
            gender === "girl" ? "bg-peach/60" : "bg-sage-pale"
          }`}
        >
          {gender === "girl" ? "👧" : gender === "boy" ? "👦" : "🧒"}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-title text-lg font-bold text-olive">{child.name}</h3>
          <p className="text-xs text-stone">
            {ageFromBirthDate(child.birthDate)}
            {genderLabel(child) ? ` · ${genderLabel(child)}` : ""}
          </p>
          <p className="text-xs text-stone">المقاس الحالي: {size}</p>
        </div>
        {subscription && (
          <span className="shrink-0 rounded-full bg-olive px-2.5 py-1 text-[10px] font-bold text-white">
            {subscription.plan?.name ?? "مشترك"}
          </span>
        )}
      </div>

      <dl className="mb-4 grid grid-cols-3 gap-2 text-center">
        {[
          ["الطول", child.height ? `${child.height} سم` : "—"],
          ["الوزن", weight ? `${weight} كغ` : "—"],
          ["الحذاء", shoe ? `EU ${shoe}` : "—"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl bg-white/80 px-2 py-2">
            <dt className="text-[10px] font-bold text-stone">{label}</dt>
            <dd className="text-sm font-bold text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      {styles.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-1.5">
          {styles.map((style) => (
            <span key={style} className="rounded-full border border-sand-line bg-white px-2.5 py-0.5 text-[11px] font-bold text-olive">
              {styleLabel(style)}
            </span>
          ))}
        </div>
      )}

      <p className="mb-4 text-[11px] text-stone">
        تاريخ الميلاد: {formatDate(child.birthDate)}
        {prefs.measuredAt ? ` · آخر قياس: ${formatDate(prefs.measuredAt)}` : ""}
      </p>

      <div className="mt-auto flex flex-wrap gap-2">
        <ActionButton tone="solid" onClick={onMeasure}>
          <LuRuler className="h-3.5 w-3.5" aria-hidden="true" />
          تحديث القياسات
        </ActionButton>
        <Link
          to={`/addchild?id=${child.id}`}
          aria-label={`تعديل ملف ${child.name}`}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-sand-line bg-white px-3 text-xs font-bold text-olive hover:bg-cream"
        >
          <LuPencil className="h-3.5 w-3.5" aria-hidden="true" />
          تعديل
        </Link>
        <ActionButton tone="danger" onClick={onDelete} aria-label={`حذف ملف ${child.name}`}>
          <LuTrash2 className="h-3.5 w-3.5" aria-hidden="true" />
          حذف
        </ActionButton>
      </div>
    </article>
  );
}

export default ChildCard;
