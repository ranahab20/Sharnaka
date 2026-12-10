import { useEffect, useRef, useState } from "react";
import { LuImagePlus, LuTrash2, LuX } from "react-icons/lu";
import { AdminButton, AdminField, adminInputClass, ConfirmDialog, Modal } from "../../../components/admin";
import {
  useCreateClothingItem,
  useDeleteClothingItemImage,
  useUpdateClothingItem,
  useUploadClothingItemImages,
} from "../../../hooks/use-admin";
import { toast } from "../../../Store/toast-store";
import {
  CATEGORY_OPTIONS,
  COLOR_OPTIONS,
  CONDITION_OPTIONS,
  SIZE_OPTIONS,
  statusLabel,
} from "../../../lib/labels";
import { toNumber } from "../../../lib/format";
import { adminErrorMessage } from "../shared/admin-errors";
import { runMutation } from "../shared/admin-actions";
import { Thumb } from "../shared/ItemCell";

// Statuses an admin may set by hand. IN_BOX, RENTED and SOLD come from the
// box, rental and checkout flows only.
const EDITABLE_STATUSES = ["AVAILABLE", "CLEANING", "DAMAGED"];
const MAX_FILES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function initialValues(item) {
  return {
    name: item?.name ?? "",
    description: item?.description ?? "",
    brand: item?.brand ?? "",
    color: item?.color ?? "",
    category: item?.category ?? "",
    size: item?.size ?? "",
    condition: item?.condition ?? "",
    salePrice: item ? String(toNumber(item.salePrice) ?? 0) : "",
    rentPrice: item ? String(toNumber(item.rentPrice) ?? 0) : "",
    status: item?.status ?? "AVAILABLE",
  };
}

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "يرجى إدخال اسم القطعة.";
  if (!values.category) errors.category = "يرجى اختيار الفئة.";
  if (!values.size) errors.size = "يرجى اختيار المقاس.";
  if (!values.condition) errors.condition = "يرجى اختيار حالة القطعة.";
  const sale = Number(values.salePrice);
  const rent = Number(values.rentPrice);
  if (values.salePrice === "" || !Number.isFinite(sale) || sale < 0) errors.salePrice = "أدخلي سعراً صحيحاً (0 أو أكثر).";
  if (values.rentPrice === "" || !Number.isFinite(rent) || rent < 0) errors.rentPrice = "أدخلي سعراً صحيحاً (0 أو أكثر).";
  if (!errors.salePrice && !errors.rentPrice && sale === 0 && rent === 0) {
    errors.salePrice = "يجب أن يكون للقطعة سعر بيع أو سعر إيجار.";
  }
  return errors;
}

function SelectField({ id, label, value, onChange, options, placeholder, error, required, disabled }) {
  return (
    <AdminField label={label} htmlFor={id} error={error} required={required}>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className={`${adminInputClass} cursor-pointer`}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </AdminField>
  );
}

// Create or edit a clothing item, then upload any new images (multipart).
// item: null to create. Remount with a new `key` to reset the form.
function ClothingFormModal({ item, onClose }) {
  const isEdit = Boolean(item);
  const [values, setValues] = useState(() => initialValues(item));
  const [errors, setErrors] = useState({});
  const [files, setFiles] = useState([]); // [{ id, file, url }]
  const [saving, setSaving] = useState(false);
  const filesRef = useRef(files);
  const nextFileId = useRef(1);
  const fileInputRef = useRef(null);

  const createItem = useCreateClothingItem();
  const updateItem = useUpdateClothingItem();
  const uploadImages = useUploadClothingItemImages();

  // Free the preview URLs when the modal closes.
  useEffect(() => {
    filesRef.current = files;
  }, [files]);
  useEffect(() => () => filesRef.current.forEach((entry) => URL.revokeObjectURL(entry.url)), []);

  // Saved images. Replaced by the item the DELETE route returns.
  const [existingImages, setExistingImages] = useState(() => item?.images ?? []);
  const [imageToDelete, setImageToDelete] = useState(null);
  const deleteImage = useDeleteClothingItemImage();

  const confirmDeleteImage = () => {
    if (!imageToDelete) return;
    runMutation(
      deleteImage,
      { id: item.id, imageId: imageToDelete.id },
      {
        success: "تم حذف الصورة.",
        onSuccess: (updated) => {
          setExistingImages(
            Array.isArray(updated?.images)
              ? updated.images
              : (current) => current.filter((image) => image.id !== imageToDelete.id),
          );
          setImageToDelete(null);
        },
        onError: () => setImageToDelete(null),
      },
    );
  };
  const statusEditable = !isEdit || EDITABLE_STATUSES.includes(item.status);
  const statusOptions = EDITABLE_STATUSES.map((value) => ({ value, label: statusLabel("clothing", value) }));

  const set = (field) => (value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const addFiles = (fileList) => {
    const picked = Array.from(fileList ?? []);
    const room = MAX_FILES - files.length;
    const accepted = [];
    picked.forEach((file) => {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        toast.error(`«${file.name}»: الصيغ المسموحة JPG وPNG وWEBP فقط.`);
      } else if (file.size > MAX_FILE_SIZE) {
        toast.error(`«${file.name}»: حجم الصورة أكبر من 5 ميغابايت.`);
      } else if (accepted.length < room) {
        accepted.push({ id: nextFileId.current++, file, url: URL.createObjectURL(file) });
      }
    });
    if (picked.length > 0 && accepted.length < picked.length && room - accepted.length <= 0) {
      toast.info(`يمكن رفع ${MAX_FILES} صور كحد أقصى في المرة الواحدة.`);
    }
    setFiles([...files, ...accepted]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (id) => {
    const entry = files.find((file) => file.id === id);
    if (entry) URL.revokeObjectURL(entry.url);
    setFiles(files.filter((file) => file.id !== id));
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const payload = {
      name: values.name.trim(),
      description: values.description.trim() || undefined,
      brand: values.brand.trim() || undefined,
      color: values.color || undefined,
      category: values.category,
      size: values.size,
      condition: values.condition,
      salePrice: Number(values.salePrice),
      rentPrice: Number(values.rentPrice),
    };
    if (statusEditable) payload.status = values.status;

    setSaving(true);
    let saved;
    try {
      saved = isEdit
        ? await updateItem.mutateAsync({ id: item.id, data: payload })
        : await createItem.mutateAsync(payload);
    } catch (error) {
      toast.error(adminErrorMessage(error));
      setSaving(false);
      return;
    }

    const itemId = saved?.id ?? item?.id;
    if (files.length > 0 && itemId) {
      try {
        await uploadImages.mutateAsync({ id: itemId, files: files.map((entry) => entry.file) });
      } catch (error) {
        toast.error(`تم حفظ القطعة لكن تعذر رفع الصور: ${adminErrorMessage(error)}`);
        setSaving(false);
        onClose();
        return;
      }
    }

    toast.success(isEdit ? "تم حفظ التعديلات." : "تمت إضافة القطعة.");
    setSaving(false);
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? "تعديل القطعة" : "إضافة قطعة جديدة"}
      size="lg"
      busy={saving}
      footer={
        <>
          <AdminButton type="submit" form="clothing-form" loading={saving}>
            {isEdit ? "حفظ التعديلات" : "إضافة القطعة"}
          </AdminButton>
          <AdminButton variant="secondary" onClick={onClose} disabled={saving}>
            إلغاء
          </AdminButton>
        </>
      }
    >
      <form id="clothing-form" onSubmit={submit} noValidate className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField label="اسم القطعة" htmlFor="item-name" required error={errors.name}>
            <input
              id="item-name"
              value={values.name}
              maxLength={150}
              onChange={(event) => set("name")(event.target.value)}
              placeholder="مثال: فستان كتان صيفي"
              className={adminInputClass}
            />
          </AdminField>
          <AdminField label="الماركة" htmlFor="item-brand">
            <input
              id="item-brand"
              value={values.brand}
              maxLength={100}
              onChange={(event) => set("brand")(event.target.value)}
              placeholder="اختياري"
              className={adminInputClass}
            />
          </AdminField>
        </div>

        <AdminField label="الوصف" htmlFor="item-description">
          <textarea
            id="item-description"
            rows={3}
            maxLength={2000}
            value={values.description}
            onChange={(event) => set("description")(event.target.value)}
            placeholder="وصف قصير للقطعة وخامتها وحالتها"
            className={`${adminInputClass} resize-none`}
          />
        </AdminField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SelectField id="item-category" label="الفئة" value={values.category} onChange={set("category")} options={CATEGORY_OPTIONS} placeholder="اختاري الفئة" error={errors.category} required />
          <SelectField id="item-size" label="المقاس" value={values.size} onChange={set("size")} options={SIZE_OPTIONS} placeholder="اختاري المقاس" error={errors.size} required />
          <SelectField id="item-condition" label="حالة القطعة" value={values.condition} onChange={set("condition")} options={CONDITION_OPTIONS} placeholder="اختاري الحالة" error={errors.condition} required />
          <SelectField id="item-color" label="اللون" value={values.color} onChange={set("color")} options={COLOR_OPTIONS} placeholder="بدون لون" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <AdminField label="سعر البيع (ل.س)" htmlFor="item-sale" required error={errors.salePrice} hint="0 إذا كانت للإيجار فقط.">
            <input
              id="item-sale"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={values.salePrice}
              onChange={(event) => set("salePrice")(event.target.value)}
              className={adminInputClass}
            />
          </AdminField>
          <AdminField label="سعر الإيجار اليومي (ل.س)" htmlFor="item-rent" required error={errors.rentPrice} hint="0 إذا لم تكن للإيجار.">
            <input
              id="item-rent"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={values.rentPrice}
              onChange={(event) => set("rentPrice")(event.target.value)}
              className={adminInputClass}
            />
          </AdminField>
          {statusEditable ? (
            <SelectField id="item-status" label="حالة التوفر" value={values.status} onChange={set("status")} options={statusOptions} placeholder="اختاري" required />
          ) : (
            <AdminField label="حالة التوفر" hint="تتغير هذه الحالة تلقائياً من البوكسات والإيجارات والطلبات.">
              <input value={statusLabel("clothing", item.status)} disabled className={adminInputClass} />
            </AdminField>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-sm font-bold text-olive">الصور</span>
          <div className="flex flex-wrap gap-3">
            {existingImages.map((image, index) => (
              <div key={image.id} className="relative">
                <Thumb src={image.imageUrl} size="h-20 w-20" alt={`الصورة ${index + 1}`} />
                <button
                  type="button"
                  onClick={() => setImageToDelete(image)}
                  disabled={saving || deleteImage.isPending}
                  aria-label={`حذف الصورة ${index + 1}`}
                  className="absolute -top-2 -left-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-rose-ink text-white shadow disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LuTrash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
            {files.map((entry) => (
              <div key={entry.id} className="relative">
                <img src={entry.url} alt={entry.file.name} className="h-20 w-20 rounded-[10px] border border-olive/40 object-cover" />
                <button
                  type="button"
                  onClick={() => removeFile(entry.id)}
                  aria-label={`إزالة ${entry.file.name}`}
                  className="absolute -top-2 -left-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-rose-ink text-white shadow"
                >
                  <LuX className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
            {files.length < MAX_FILES && (
              <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-[10px] border border-dashed border-sand-line bg-cream text-xs font-bold text-olive hover:bg-sand-deep">
                <LuImagePlus className="h-5 w-5" aria-hidden="true" />
                إضافة
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ACCEPTED_TYPES.join(",")}
                  multiple
                  onChange={(event) => addFiles(event.target.files)}
                  className="sr-only"
                  aria-label="إضافة صور"
                />
              </label>
            )}
          </div>
          <p className="text-xs text-stone">
            JPG أو PNG أو WEBP، حتى 5 ميغابايت للصورة و{MAX_FILES} صور في كل حفظ.
            {isEdit && existingImages.length > 0 && " الصور الجديدة تُضاف إلى الصور الحالية."}
          </p>
        </div>
      </form>

      <ConfirmDialog
        open={Boolean(imageToDelete)}
        title="حذف الصورة"
        tone="danger"
        confirmLabel="حذف الصورة"
        cancelLabel="رجوع"
        message="سيتم حذف هذه الصورة من القطعة نهائياً. لا يمكن التراجع عن ذلك."
        loading={deleteImage.isPending}
        onConfirm={confirmDeleteImage}
        onClose={() => setImageToDelete(null)}
      />
    </Modal>
  );
}

export default ClothingFormModal;
