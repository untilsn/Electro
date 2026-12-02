import { useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { CircleNotch, FloppyDisk } from "@phosphor-icons/react";
import { useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

import Field from "@/components/common/Field";
import ImageUploader, { type PickedImage } from "@/components/common/ImageUploader";
import StickyActionBar from "@/components/common/StickyActionBar";
import SwitchField from "@/components/common/SwitchField";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateBrand, useUpdateBrand, useUploadBrandLogo } from "@/hooks/useBrands";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { PATHS } from "@/routers/paths";
import type { Brand, BrandPayload } from "@/types/brand";
import { getErrorMessage } from "@/utils/error";
import { applyServerErrors } from "@/utils/formErrors";
import { toSlug } from "@/utils/slug";
import { brandFormSchema, type BrandFormValues } from "@/validator/brandValidator";

import BrandStatusBadge from "./BrandStatusBadge";

interface BrandFormProps {
  mode: "create" | "edit";
  /** Bắt buộc khi mode = "edit" */
  brand?: Brand;
}

const toFormValues = (brand?: Brand): BrandFormValues => ({
  name: brand?.name ?? "",
  slug: brand?.slug ?? "",
  description: brand?.description ?? "",
  isActive: brand?.isActive ?? true,
});

/**
 * Form dùng chung cho trang Thêm và trang Sửa (full page, không modal).
 * - Tạo / sửa: gửi JSON, sau đó tải logo (nếu có) bằng request riêng vì server nhận ảnh qua multipart.
 * - Trạng thái hiển thị: khi tạo chọn ngay trong form; khi sửa đổi ở trang riêng.
 * - Có thay đổi chưa lưu mà rời trang -> hiện modal cảnh báo.
 */
export default function BrandForm({ mode, brand }: BrandFormProps) {
  const navigate = useNavigate();
  const isEdit = mode === "edit" && brand !== undefined;

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    control,
    formState: { errors, isDirty },
  } = useForm<BrandFormValues>({
    resolver: yupResolver(brandFormSchema),
    defaultValues: toFormValues(brand),
  });

  const [picked, setPicked] = useState<PickedImage | null>(null);
  const [logoRemoved, setLogoRemoved] = useState(false);
  const [saving, setSaving] = useState(false);

  const createMutation = useCreateBrand();
  const updateMutation = useUpdateBrand();
  const uploadMutation = useUploadBrandLogo();

  const dirty = isDirty || picked !== null || logoRemoved;
  const { dialog, allowLeave } = useUnsavedChangesGuard(dirty && !saving);

  const name = useWatch({ control, name: "name" });
  const slug = useWatch({ control, name: "slug" });
  const isActive = useWatch({ control, name: "isActive" });
  const descriptionLength = useWatch({ control, name: "description" })?.length ?? 0;
  const slugPreview = slug || toSlug(name ?? "");

  const onSubmit = async (values: BrandFormValues) => {
    setSaving(true);

    const payload: BrandPayload = {
      name: values.name.trim(),
      description: values.description?.trim() ?? "",
      // slug bỏ trống: tạo mới -> server tự sinh từ tên; sửa -> giữ slug cũ (slug nằm trong URL nên không tự đổi)
      ...(values.slug ? { slug: values.slug } : {}),
      // trạng thái của thương hiệu đã có đổi ở trang riêng nên không gửi khi sửa
      ...(isEdit ? {} : { isActive: values.isActive }),
      ...(isEdit && logoRemoved && !picked ? { logo: null } : {}),
    };

    try {
      let saved: Brand = brand
        ? await updateMutation.mutateAsync({ id: brand.id, payload })
        : await createMutation.mutateAsync(payload);

      if (picked) {
        try {
          saved = await uploadMutation.mutateAsync({ id: saved.id, file: picked.file });
        } catch (uploadError) {
          toast.error(
            `${isEdit ? "Đã lưu thông tin" : "Đã tạo thương hiệu"} nhưng tải logo thất bại: ${getErrorMessage(uploadError)}`,
            { duration: 6000 },
          );
          allowLeave();
          navigate(PATHS.brandEdit(saved.id), { replace: true });
          return;
        }
      }

      toast.success(isEdit ? "Đã cập nhật thương hiệu" : "Đã tạo thương hiệu mới");
      allowLeave();
      navigate(PATHS.brandDetail(saved.id), { replace: true });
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

  const cancelTo = isEdit ? PATHS.brandDetail(brand.id) : PATHS.brands;

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin cơ bản</CardTitle>
            </CardHeader>

            <div className="grid gap-5">
              <Field
                label="Tên thương hiệu"
                htmlFor="brand-name"
                required
                error={errors.name?.message}
              >
                <Input
                  id="brand-name"
                  autoFocus={!isEdit}
                  placeholder="Ví dụ: Apple"
                  maxLength={60}
                  aria-invalid={errors.name ? true : undefined}
                  {...register("name")}
                />
              </Field>

              <Field
                label="Đường dẫn (slug)"
                htmlFor="brand-slug"
                error={errors.slug?.message}
                hint={
                  isEdit ? (
                    "Slug nằm trong URL cửa hàng. Chỉ đổi khi thật cần, các liên kết cũ sẽ không còn hoạt động."
                  ) : slugPreview ? (
                    <>
                      Đường dẫn: <span className="font-mono">/{slugPreview}</span>
                      {!slug && " (tự sinh từ tên)"}
                    </>
                  ) : (
                    "Bỏ trống để tự sinh từ tên thương hiệu"
                  )
                }
              >
                <Input
                  id="brand-slug"
                  placeholder={slugPreview || "apple"}
                  maxLength={80}
                  className="font-mono"
                  aria-invalid={errors.slug ? true : undefined}
                  {...register("slug")}
                />
              </Field>

              <Field
                label="Mô tả"
                htmlFor="brand-description"
                error={errors.description?.message}
                hint={`${descriptionLength}/500 ký tự`}
              >
                <Textarea
                  id="brand-description"
                  rows={4}
                  maxLength={500}
                  className="min-h-28"
                  placeholder="Giới thiệu ngắn về thương hiệu (không bắt buộc)"
                  aria-invalid={errors.description ? true : undefined}
                  {...register("description")}
                />
              </Field>
            </div>
          </Card>

          <aside className="space-y-6 lg:sticky lg:top-28">
            <Card>
              <CardHeader className="mb-4">
                <CardTitle>Logo</CardTitle>
              </CardHeader>
              <ImageUploader
                currentUrl={brand?.logo}
                picked={picked}
                removed={logoRemoved}
                disabled={saving}
                alt="Logo thương hiệu"
                onPick={(image) => {
                  setPicked(image);
                  setLogoRemoved(false);
                }}
                onClearPicked={() => setPicked(null)}
                onRemoveCurrent={() => setLogoRemoved(true)}
                onUndoRemove={() => setLogoRemoved(false)}
              />
              <p className="mt-3 text-xs text-muted-foreground">JPG, PNG, WebP · tối đa 2MB</p>
            </Card>

            <Card>
              <CardHeader className="mb-4">
                <CardTitle>Hiển thị</CardTitle>
              </CardHeader>

              {isEdit ? (
                <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-4 py-3">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Trạng thái</p>
                    <BrandStatusBadge isActive={brand.isActive} />
                  </div>
                  <Link
                    to={PATHS.brandStatus(brand.id)}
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
                  checked={Boolean(isActive)}
                  onCheckedChange={(next) => setValue("isActive", next, { shouldDirty: true })}
                />
              )}
            </Card>
          </aside>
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
              "Điền thông tin rồi bấm Tạo thương hiệu"
            )}
          </p>

          <div className="flex gap-2">
            <Button variant="outline" disabled={saving} onClick={() => navigate(cancelTo)}>
              Hủy
            </Button>
            <Button type="submit" disabled={saving || (isEdit && !dirty)}>
              {saving ? <CircleNotch className="animate-spin" /> : <FloppyDisk weight="bold" />}
              {isEdit ? "Lưu thay đổi" : "Tạo thương hiệu"}
            </Button>
          </div>
        </StickyActionBar>
      </form>

      {dialog}
    </>
  );
}
