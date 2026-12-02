import { useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { CircleNotch, FloppyDisk, Plus, Trash, WarningCircle } from "@phosphor-icons/react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";

import Field from "@/components/common/Field";
import SwitchField from "@/components/common/SwitchField";
import ImageThumb from "@/components/common/ImageThumb";
import MoneyInput from "@/components/common/MoneyInput";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MAX_OPTIONS } from "@/constants/productConstant";
import { useCreateVariant, useUpdateVariant } from "@/hooks/useProducts";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { PATHS } from "@/routers/paths";
import type { VariantInput } from "@/types/product";
import { getErrorMessage } from "@/utils/error";
import { applyServerErrors } from "@/utils/formErrors";
import { formatCurrency } from "@/utils/format";
import { optionNamesOf, variantLabel } from "@/utils/product";
import { variantSchema, type VariantFormValues } from "@/validator/productValidator";

import { useProductContext } from "./productContext";

/**
 * /products/:id/variants/create và /products/:id/variants/:variantId/edit dùng chung một form.
 * `key` buộc form dựng lại khi đổi phân loại (hoặc từ "thêm" sang "sửa"): nếu không, React giữ
 * nguyên component và react-hook-form giữ giá trị của phân loại trước đó.
 */
export default function VariantFormPage() {
  const { variantId } = useParams<{ variantId: string }>();
  return <VariantForm key={variantId ?? "new"} variantId={variantId} />;
}

function VariantForm({ variantId }: { variantId?: string }) {
  const { product } = useProductContext();
  const navigate = useNavigate();

  const isEdit = Boolean(variantId);
  const current = product.variants.find((variant) => variant.id === variantId);
  const others = product.variants.filter((variant) => variant.id !== variantId);

  const create = useCreateVariant(product.id);
  const update = useUpdateVariant(product.id);
  const [formError, setFormError] = useState("");

  // Sản phẩm đã có phân loại khác: tên lựa chọn phải trùng bộ tên hiện có
  const lockedNames = optionNamesOf(others);
  const hasOnlyDefault = others.length > 0 && lockedNames.length === 0;
  const blocked = (!isEdit && hasOnlyDefault) || (isEdit && !current);

  const suggestions = (name: string) => [
    ...new Set(others.map((variant) => variant.attributes[name]).filter(Boolean)),
  ];

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isDirty },
  } = useForm<VariantFormValues>({
    resolver: yupResolver(variantSchema),
    defaultValues: {
      options:
        lockedNames.length > 0
          ? lockedNames.map((name) => ({ name, value: current?.attributes[name] ?? "" }))
          : Object.entries(current?.attributes ?? {}).map(([name, value]) => ({ name, value })),
      sku: current?.sku ?? "",
      price: current ? String(current.price) : "",
      discountPercent: current ? String(current.discountPercent) : "0",
      stock: current ? String(current.stock) : "0",
      image: current?.image ?? "",
      isActive: current?.isActive ?? true,
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "options" });
  const [price, discount, image] = useWatch({
    control,
    name: ["price", "discountPercent", "image"],
  });
  const sale = Math.round((Number(price || 0) * (100 - Number(discount || 0))) / 100);

  const [saving, setSaving] = useState(false);
  const { dialog, allowLeave } = useUnsavedChangesGuard(isDirty && !saving);

  const onSubmit = async (values: VariantFormValues) => {
    setFormError("");
    const attributes = Object.fromEntries(
      values.options.map((o) => [o.name.trim(), o.value.trim()]),
    );
    const payload: VariantInput = {
      attributes,
      price: Number(values.price),
      discountPercent: Number(values.discountPercent),
      stock: Number(values.stock),
      image: values.image.trim() || null,
      isActive: values.isActive,
      ...(values.sku.trim() && { sku: values.sku.trim().toUpperCase() }),
    };

    setSaving(true);
    try {
      if (isEdit && variantId) await update.mutateAsync({ variantId, ...payload });
      else await create.mutateAsync(payload);
      toast.success(isEdit ? "Đã cập nhật phân loại" : "Đã thêm phân loại");
      allowLeave();
      navigate(PATHS.productVariants(product.id));
    } catch (error) {
      const { applied, rest } = applyServerErrors(error, setError, [
        "sku",
        "price",
        "discountPercent",
        "stock",
        "image",
      ]);
      if (!applied || Object.keys(rest).length > 0) setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (blocked) {
    const defaultVariant = others[0];
    return (
      <Card className="flex min-h-64 flex-col items-center justify-center gap-4 text-center">
        <WarningCircle className="size-10 text-warning" weight="duotone" />
        <p className="max-w-lg text-sm text-muted-foreground">
          {isEdit
            ? "Không tìm thấy phân loại này."
            : "Sản phẩm đang có 1 phân loại mặc định (không có lựa chọn). Hãy sửa phân loại đó để gán lựa chọn (vd Màu sắc: Đen) trước khi thêm phân loại mới."}
        </p>
        <Link
          to={
            !isEdit && defaultVariant
              ? PATHS.productVariantEdit(product.id, defaultVariant.id)
              : PATHS.productVariants(product.id)
          }
          className={buttonVariants({ variant: "outline" })}
        >
          {isEdit ? "Về danh sách phân loại" : "Sửa phân loại mặc định"}
        </Link>
      </Card>
    );
  }

  const optionsError = errors.options?.message ?? errors.options?.root?.message;
  const locked = lockedNames.length > 0;

  return (
    <form
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      noValidate
      className="grid items-start gap-6 xl:grid-cols-[1fr_22rem]"
    >
      <div className="space-y-6">
        <Card>
          <CardHeader className="mb-4 flex-col items-start gap-1">
            <CardTitle>
              {isEdit && current ? `Sửa: ${variantLabel(current.attributes)}` : "Thêm phân loại"}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {locked
                ? "Các phân loại của sản phẩm dùng chung tên lựa chọn bên dưới."
                : "Đặt lựa chọn (vd Màu sắc, Dung lượng) hoặc để trống nếu sản phẩm chỉ có một phiên bản."}
            </p>
          </CardHeader>

          <div className="space-y-3">
            {fields.map((field, index) => (
              <div key={field.id} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
                <Field
                  label={index === 0 ? "Tên lựa chọn" : ""}
                  error={errors.options?.[index]?.name?.message}
                >
                  <Input
                    placeholder="Màu sắc"
                    readOnly={locked}
                    aria-label={`Tên lựa chọn ${index + 1}`}
                    aria-invalid={errors.options?.[index]?.name ? true : undefined}
                    className={locked ? "bg-muted/50" : undefined}
                    {...register(`options.${index}.name`)}
                  />
                </Field>
                <Field
                  label={index === 0 ? "Giá trị" : ""}
                  error={errors.options?.[index]?.value?.message}
                >
                  <Input
                    placeholder="Bạc"
                    aria-label={`Giá trị lựa chọn ${index + 1}`}
                    aria-invalid={errors.options?.[index]?.value ? true : undefined}
                    {...register(`options.${index}.value`)}
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {suggestions(field.name).map((suggestion) => (
                      <Button
                        key={suggestion}
                        variant="outline"
                        size="sm"
                        className="h-7 rounded-full px-2.5 text-xs"
                        onClick={() =>
                          setValue(`options.${index}.value`, suggestion, { shouldDirty: true })
                        }
                      >
                        {suggestion}
                      </Button>
                    ))}
                  </div>
                </Field>
                {!locked && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(index)}
                    aria-label="Xóa lựa chọn"
                    className={
                      index === 0
                        ? "hover:bg-danger/10 hover:text-danger sm:mt-6.5"
                        : "hover:bg-danger/10 hover:text-danger"
                    }
                  >
                    <Trash />
                  </Button>
                )}
              </div>
            ))}

            {optionsError && (
              <p role="alert" className="text-xs text-danger">
                {optionsError}
              </p>
            )}

            {!locked && (
              <Button
                variant="outline"
                size="sm"
                disabled={fields.length >= MAX_OPTIONS}
                onClick={() => append({ name: "", value: "" })}
              >
                <Plus weight="bold" /> Thêm lựa chọn
              </Button>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader className="mb-4">
            <CardTitle>Giá &amp; tồn kho</CardTitle>
          </CardHeader>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Giá gốc" htmlFor="price" required error={errors.price?.message}>
              <Controller
                control={control}
                name="price"
                render={({ field }) => (
                  <MoneyInput
                    id="price"
                    value={field.value}
                    onValueChange={field.onChange}
                    aria-invalid={errors.price ? true : undefined}
                  />
                )}
              />
            </Field>
            <Field label="Giảm giá (%)" htmlFor="discount" error={errors.discountPercent?.message}>
              <Input
                id="discount"
                inputMode="numeric"
                aria-invalid={errors.discountPercent ? true : undefined}
                {...register("discountPercent")}
              />
            </Field>
            <Field label="Tồn kho" htmlFor="stock" error={errors.stock?.message}>
              <Input
                id="stock"
                inputMode="numeric"
                aria-invalid={errors.stock ? true : undefined}
                {...register("stock")}
              />
            </Field>
          </div>
          <p className="mt-4 rounded-xl bg-muted/60 px-4 py-3 text-sm">
            Giá bán sau giảm: <b className="text-primary">{price ? formatCurrency(sale) : "—"}</b>
          </p>
        </Card>

        <Card>
          <CardHeader className="mb-4">
            <CardTitle>Nhận diện</CardTitle>
          </CardHeader>
          <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
            <div className="space-y-4">
              <Field
                label="SKU"
                htmlFor="sku"
                error={errors.sku?.message}
                hint="Bỏ trống để hệ thống tự tạo từ tên sản phẩm và lựa chọn."
              >
                <Input
                  id="sku"
                  className="font-mono uppercase"
                  aria-invalid={errors.sku ? true : undefined}
                  {...register("sku")}
                />
              </Field>
              <Field
                label="Ảnh riêng của phân loại"
                htmlFor="image"
                error={errors.image?.message}
                hint="Không bắt buộc. Để trống sẽ dùng ảnh sản phẩm."
              >
                <Input
                  id="image"
                  placeholder="https://..."
                  aria-invalid={errors.image ? true : undefined}
                  {...register("image")}
                />
              </Field>
            </div>
            <ImageThumb src={image || null} className="hidden size-28 rounded-2xl sm:flex" />
          </div>
        </Card>
      </div>

      <aside className="space-y-6 xl:sticky xl:top-28">
        <Card>
          <Controller
            control={control}
            name="isActive"
            render={({ field }) => (
              <SwitchField
                title="Đang bán"
                description="Tắt để tạm ngừng bán phân loại này."
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
        </Card>

        {formError && (
          <p role="alert" className="rounded-2xl bg-danger/10 px-4 py-3 text-sm text-danger">
            {formError}
          </p>
        )}

        <div className="flex gap-3">
          <Link
            to={PATHS.productVariants(product.id)}
            className={buttonVariants({ variant: "outline", size: "lg", className: "flex-1" })}
          >
            Hủy
          </Link>
          <Button type="submit" size="lg" className="flex-1" disabled={saving}>
            {saving ? <CircleNotch className="animate-spin" /> : <FloppyDisk />}
            {isEdit ? "Lưu thay đổi" : "Thêm phân loại"}
          </Button>
        </div>
      </aside>

      {dialog}
    </form>
  );
}
