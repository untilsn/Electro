import { useMemo, useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { CircleNotch, FloppyDisk } from "@phosphor-icons/react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import Field from "@/components/common/Field";
import ImageUploader, { type PickedImage } from "@/components/common/ImageUploader";
import SwitchField from "@/components/common/SwitchField";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateCategory,
  useUpdateCategory,
  useUploadCategoryImage,
} from "@/hooks/useCategories";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import StickyActionBar from "@/components/common/StickyActionBar";
import { PATHS } from "@/routers/paths";
import type { Category } from "@/types/category";
import { getErrorMessage } from "@/utils/error";
import { applyServerErrors } from "@/utils/formErrors";
import { toSlug } from "@/utils/slug";
import { categoryFormSchema, type CategoryFormValues } from "@/validator/categoryValidator";

import { categoryToFormValues, emptyFormValues, formValuesToPayload } from "../categoryForm.utils";
import AttributesEditor from "./AttributesEditor";
import CategoryStatusBadge from "./CategoryStatusBadge";

interface CategoryFormProps {
  mode: "create" | "edit";
  /** Bắt buộc khi mode = "edit" */
  category?: Category;
  /** Gợi ý thứ tự cho danh mục mới (số lớn nhất hiện có + 1) */
  nextOrder?: number;
}

/**
 * Form dùng chung cho trang Thêm và trang Sửa (full page, không modal).
 * - Tạo / sửa: gửi JSON, sau đó tải ảnh (nếu có) bằng request riêng vì server nhận ảnh qua multipart.
 * - Có thay đổi chưa lưu mà rời trang -> hiện modal cảnh báo.
 */
export default function CategoryForm({ mode, category, nextOrder = 0 }: CategoryFormProps) {
  const navigate = useNavigate();
  const isEdit = mode === "edit" && category !== undefined;

  const methods = useForm<CategoryFormValues>({
    resolver: yupResolver(categoryFormSchema),
    defaultValues: isEdit ? categoryToFormValues(category) : emptyFormValues(nextOrder),
  });
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    control,
    formState: { errors, isDirty },
  } = methods;

  const [picked, setPicked] = useState<PickedImage | null>(null);
  const [imageRemoved, setImageRemoved] = useState(false);

  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory(category?.id ?? "");
  const uploadMutation = useUploadCategoryImage();
  const [saving, setSaving] = useState(false);

  const dirty = isDirty || picked !== null || imageRemoved;
  const { dialog, allowLeave } = useUnsavedChangesGuard(dirty && !saving);

  const lockedKeys = useMemo(
    () => new Set((category?.attributes ?? []).map((attribute) => attribute.key)),
    [category],
  );

  const name = useWatch({ control, name: "name" });
  const isActive = useWatch({ control, name: "isActive" });
  const slug = useWatch({ control, name: "slug" });
  const descriptionLength = useWatch({ control, name: "description" })?.length ?? 0;
  const slugPreview = slug || toSlug(name ?? "");

  const onSubmit = async (values: CategoryFormValues) => {
    setSaving(true);
    const payload = formValuesToPayload(values);

    try {
      let saved: Category;
      if (isEdit) {
        const { isActive: _ignored, ...rest } = payload; // trạng thái đổi ở trang riêng
        void _ignored;
        saved = await updateMutation.mutateAsync({
          ...rest,
          ...(imageRemoved && !picked ? { image: null } : {}),
        });
      } else {
        saved = await createMutation.mutateAsync(payload);
      }

      if (picked) {
        try {
          saved = await uploadMutation.mutateAsync({ id: saved.id, file: picked.file });
        } catch (uploadError) {
          toast.error(
            `${isEdit ? "Đã lưu thông tin" : "Đã tạo danh mục"} nhưng tải ảnh thất bại: ${getErrorMessage(uploadError)}`,
            { duration: 6000 },
          );
          allowLeave();
          navigate(PATHS.categoryEdit(saved.id), { replace: true });
          return;
        }
      }

      toast.success(isEdit ? "Đã cập nhật danh mục" : "Đã tạo danh mục mới");
      allowLeave();
      navigate(PATHS.categoryDetail(saved.id), { replace: true });
    } catch (error) {
      setSaving(false);
      if (applyServerErrors(error, setError).applied) {
        toast.error("Vui lòng kiểm tra lại các trường báo lỗi");
        return;
      }
      const message = getErrorMessage(error);
      // 409 trùng tên / slug: gắn lỗi vào đúng ô
      if (message.startsWith("Tên")) setError("name", { type: "server", message });
      else if (message.startsWith("Slug")) setError("slug", { type: "server", message });
      toast.error(message);
    }
  };

  const cancelTo = isEdit ? PATHS.categoryDetail(category.id) : PATHS.categories;

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Thông tin cơ bản</CardTitle>
              </CardHeader>

              <div className="grid gap-5">
                <Field
                  label="Tên danh mục"
                  htmlFor="category-name"
                  required
                  error={errors.name?.message}
                >
                  <Input
                    id="category-name"
                    autoFocus={!isEdit}
                    placeholder="Ví dụ: Điện thoại"
                    aria-invalid={errors.name ? true : undefined}
                    {...register("name")}
                  />
                </Field>

                <Field
                  label="Đường dẫn (slug)"
                  htmlFor="category-slug"
                  error={errors.slug?.message}
                  hint={
                    isEdit
                      ? "Slug nằm trong URL cửa hàng. Chỉ đổi khi thật cần, các liên kết cũ sẽ không còn hoạt động."
                      : "Để trống để tự tạo từ tên danh mục."
                  }
                >
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-sm text-muted-foreground"
                    >
                      /shop/
                    </span>
                    <Input
                      id="category-slug"
                      placeholder={slugPreview || "dien-thoai"}
                      aria-invalid={errors.slug ? true : undefined}
                      className="pl-16 font-mono"
                      {...register("slug")}
                    />
                  </div>
                </Field>

                <Field
                  label="Mô tả"
                  htmlFor="category-description"
                  error={errors.description?.message}
                  hint={`${descriptionLength}/500 ký tự`}
                >
                  <Textarea
                    id="category-description"
                    placeholder="Mô tả ngắn hiển thị ở trang danh mục…"
                    aria-invalid={errors.description ? true : undefined}
                    {...register("description")}
                  />
                </Field>
              </div>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Thuộc tính kỹ thuật</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Thông số của sản phẩm trong danh mục này (không gồm màu sắc, dung lượng… — đó là
                    biến thể).
                  </p>
                </div>
              </CardHeader>
              <AttributesEditor
                lockedKeys={lockedKeys}
                productCount={category?.productCount ?? 0}
              />
            </Card>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28">
            <Card>
              <CardHeader className="mb-4">
                <CardTitle>Ảnh đại diện</CardTitle>
              </CardHeader>
              <ImageUploader
                currentUrl={category?.image}
                picked={picked}
                removed={imageRemoved}
                disabled={saving}
                onPick={(image) => {
                  setPicked(image);
                  setImageRemoved(false);
                }}
                onClearPicked={() => setPicked(null)}
                onRemoveCurrent={() => setImageRemoved(true)}
                onUndoRemove={() => setImageRemoved(false)}
              />
            </Card>

            <Card>
              <CardHeader className="mb-4">
                <CardTitle>Hiển thị</CardTitle>
              </CardHeader>

              <div className="space-y-5">
                <Field
                  label="Thứ tự hiển thị"
                  htmlFor="category-order"
                  error={errors.order?.message}
                  hint="Số nhỏ hiển thị trước"
                >
                  <Input
                    id="category-order"
                    type="number"
                    min={0}
                    step={1}
                    aria-invalid={errors.order ? true : undefined}
                    {...register("order", { valueAsNumber: true })}
                  />
                </Field>

                {isEdit ? (
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-4 py-3">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Trạng thái</p>
                      <CategoryStatusBadge isActive={category.isActive} />
                    </div>
                    <Link
                      to={PATHS.categoryStatus(category.id)}
                      className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                    >
                      Đổi trạng thái
                    </Link>
                  </div>
                ) : (
                  <SwitchField
                    variant="card"
                    title="Hiển thị ở cửa hàng"
                    description={
                      isActive ? "Khách hàng thấy ngay sau khi tạo" : "Tạo ở trạng thái ẩn"
                    }
                    checked={isActive}
                    onCheckedChange={(next) => setValue("isActive", next, { shouldDirty: true })}
                  />
                )}
              </div>
            </Card>
          </aside>

          {/* Thanh hành động dính đáy: luôn thấy nút Lưu dù form dài */}
        </div>

        <StickyActionBar>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {dirty ? (
              <span className="inline-flex items-center gap-2 text-warning">
                <span className="size-2 rounded-full bg-current" /> Có thay đổi chưa lưu
              </span>
            ) : isEdit ? (
              "Chưa có thay đổi"
            ) : (
              "Điền thông tin rồi bấm Tạo danh mục"
            )}
          </p>

          <div className="flex gap-2">
            <Button variant="outline" disabled={saving} onClick={() => navigate(cancelTo)}>
              Hủy
            </Button>
            <Button type="submit" disabled={saving || (isEdit && !dirty)}>
              {saving ? <CircleNotch className="animate-spin" /> : <FloppyDisk weight="bold" />}
              {isEdit ? "Lưu thay đổi" : "Tạo danh mục"}
            </Button>
          </div>
        </StickyActionBar>
      </form>

      {dialog}
    </FormProvider>
  );
}
