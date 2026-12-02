import { useMemo, useRef, useState, type ReactNode } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { CircleNotch, FloppyDisk, Info, WarningCircle } from "@phosphor-icons/react";
import { Controller, useForm, useWatch, type FieldErrors } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import Field from "@/components/common/Field";
import SwitchField from "@/components/common/SwitchField";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useBrandOptions, useCategoryOptions } from "@/hooks/useCatalog";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import type { Category } from "@/types/category";
import type { Brand, ProductDetail, ProductInput, VariantInput } from "@/types/product";
import { getErrorMessage } from "@/utils/error";
import { applyServerErrors } from "@/utils/formErrors";
import { refId } from "@/utils/product";
import { toSlug } from "@/utils/slug";
import { specsToForm, specsToPayload, validateSpecs } from "@/utils/specs";
import { productSchema, type ProductFormValues } from "@/validator/productValidator";

import ImagesField from "./ImagesField";
import SpecsFields from "./SpecsFields";
import VariantsEditor from "./VariantsEditor";
import {
  emptyVariantsState,
  hasVariantErrors,
  toVariantInputs,
  validateVariants,
  type RowField,
  type VariantsErrors,
  type VariantsState,
} from "./variantsState";

export interface ProductSubmit {
  product: ProductInput;
  variants: VariantInput[];
}

interface ProductFormProps {
  mode: "create" | "edit";
  initial?: ProductDetail;
  cancelTo: string;
  /** Gọi API; ném lỗi nếu thất bại. Trả về đường dẫn sẽ chuyển tới sau khi lưu xong. */
  onSubmit: (data: ProductSubmit) => Promise<string>;
}

const FORM_ROOTS = ["name", "slug", "brand", "category", "description", "images", "specifications"];

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader className="mb-4 flex-col items-start gap-1">
        <CardTitle>{title}</CardTitle>
        {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      </CardHeader>
      {children}
    </Card>
  );
}

/** Đọc lỗi `variants.2.price` của server thành lỗi theo dòng */
const mapVariantErrors = (rest: Record<string, string>): VariantsErrors => {
  const result: VariantsErrors = { rows: {} };
  for (const [path, message] of Object.entries(rest)) {
    const match = /^variants\.(\d+)\.(price|discountPercent|stock|sku)$/.exec(path);
    if (match) {
      const index = Number(match[1]);
      result.rows[index] = { ...result.rows[index], [match[2] as RowField]: message };
    } else if (path.startsWith("variants")) {
      result.form = message;
    }
  }
  return result;
};

interface BodyProps extends ProductFormProps {
  categories: Category[];
  brands: Brand[];
}

function ProductFormBody({ mode, initial, cancelTo, onSubmit, categories, brands }: BodyProps) {
  const navigate = useNavigate();
  const isEdit = mode === "edit";

  const [variants, setVariants] = useState<VariantsState>(emptyVariantsState);
  const [variantErrors, setVariantErrors] = useState<VariantsErrors>({ rows: {} });
  const [variantsTouched, setVariantsTouched] = useState(false);
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [slugConfirm, setSlugConfirm] = useState<ProductFormValues | null>(null);
  const variantsRef = useRef<HTMLDivElement>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isDirty },
  } = useForm<ProductFormValues>({
    resolver: yupResolver(productSchema),
    defaultValues: {
      name: initial?.name ?? "",
      slug: initial?.slug ?? "",
      brand: initial ? refId(initial.brand) : "",
      category: initial ? refId(initial.category) : "",
      description: initial?.description ?? "",
      images: initial?.images ?? [],
      specifications: initial
        ? specsToForm(
            categories.find((item) => item.id === refId(initial.category))?.attributes ?? [],
            initial.specifications,
          )
        : {},
      isActive: initial?.isActive ?? true,
      isHot: initial?.isHot ?? false,
    },
  });

  const categoryId = useWatch({ control, name: "category" });
  const description = useWatch({ control, name: "description" });
  const category = useMemo(
    () => categories.find((item) => item.id === categoryId),
    [categories, categoryId],
  );

  const { dialog: leaveDialog, allowLeave } = useUnsavedChangesGuard(
    (isDirty || variantsTouched) && !submitting,
  );

  const specErrors = useMemo(() => {
    const raw = (errors.specifications ?? {}) as Record<string, { message?: string }>;
    return Object.fromEntries(
      Object.entries(raw).flatMap(([key, value]) => (value?.message ? [[key, value.message]] : [])),
    );
  }, [errors.specifications]);

  const submit = async (values: ProductFormValues) => {
    const attributes = category?.attributes ?? [];

    // Thông số theo danh mục (cần biết danh mục nên kiểm tra tại đây thay vì trong yup)
    const specProblems = validateSpecs(attributes, values.specifications);
    if (Object.keys(specProblems).length > 0) {
      for (const [key, message] of Object.entries(specProblems)) {
        setError(`specifications.${key}`, { type: "manual", message });
      }
      toast.error("Vui lòng kiểm tra lại thông số kỹ thuật");
      return;
    }

    if (!isEdit) {
      const problems = validateVariants(variants);
      setVariantErrors(problems);
      if (hasVariantErrors(problems)) {
        toast.error("Vui lòng kiểm tra lại phần phân loại & giá");
        variantsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
    }

    const product: ProductInput = {
      name: values.name.trim(),
      brand: values.brand,
      category: values.category,
      description: values.description.trim(),
      images: values.images,
      specifications: specsToPayload(attributes, values.specifications),
      isActive: values.isActive,
      isHot: values.isHot,
      ...(values.slug.trim() && { slug: values.slug.trim() }),
    };

    setSubmitting(true);
    try {
      const redirect = await onSubmit({
        product,
        variants: isEdit ? [] : toVariantInputs(variants),
      });
      allowLeave();
      navigate(redirect);
    } catch (error) {
      const { applied, rest } = applyServerErrors(error, setError, FORM_ROOTS);
      const variantProblems = mapVariantErrors(rest);
      if (hasVariantErrors(variantProblems)) {
        setVariantErrors(variantProblems);
        variantsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      if (!applied || Object.keys(rest).length > 0) toast.error(getErrorMessage(error));
      else toast.error("Vui lòng kiểm tra lại các trường được đánh dấu");
    } finally {
      setSubmitting(false);
    }
  };

  const handleValid = (values: ProductFormValues) => {
    // Đổi slug làm đổi URL sản phẩm trên cửa hàng nên cần xác nhận
    if (isEdit && initial && values.slug.trim() && values.slug.trim() !== initial.slug) {
      setSlugConfirm(values);
      return;
    }
    return submit(values);
  };

  const onInvalid = (invalid: FieldErrors<ProductFormValues>) => {
    toast.error(
      invalid.images?.message
        ? String(invalid.images.message)
        : "Vui lòng kiểm tra lại các trường được đánh dấu",
    );
  };

  const saveLabel = isEdit ? "Lưu thay đổi" : "Tạo sản phẩm";

  return (
    <form
      onSubmit={(event) => void handleSubmit(handleValid, onInvalid)(event)}
      noValidate
      className="grid items-start gap-6 xl:grid-cols-[1fr_22rem]"
    >
      <div className="min-w-0 space-y-6">
        <Section title="Thông tin cơ bản">
          <div className="space-y-4">
            <Field label="Tên sản phẩm" htmlFor="name" required error={errors.name?.message}>
              <Input
                id="name"
                placeholder="VD: iPhone 17 Pro 256GB"
                aria-invalid={errors.name ? true : undefined}
                {...register("name", {
                  onChange: (event) => {
                    if (!slugTouched)
                      setValue("slug", toSlug(event.target.value, 180), { shouldDirty: true });
                  },
                })}
              />
            </Field>

            <Field
              label="Đường dẫn (slug)"
              htmlFor="slug"
              error={errors.slug?.message}
              hint={
                isEdit
                  ? "Đổi slug sẽ làm đường dẫn cũ của sản phẩm trên cửa hàng không còn truy cập được."
                  : "Tự tạo từ tên, có thể chỉnh lại. Dùng làm URL của sản phẩm."
              }
            >
              <Input
                id="slug"
                placeholder="iphone-17-pro-256gb"
                aria-invalid={errors.slug ? true : undefined}
                {...register("slug", { onChange: () => setSlugTouched(true) })}
              />
            </Field>

            <Field
              label="Mô tả"
              htmlFor="description"
              error={errors.description?.message}
              hint={`${description.length.toLocaleString("vi-VN")} / 10.000 ký tự`}
            >
              <Textarea
                id="description"
                rows={6}
                placeholder="Giới thiệu ngắn về sản phẩm, điểm nổi bật, chính sách bảo hành..."
                aria-invalid={errors.description ? true : undefined}
                {...register("description")}
              />
            </Field>
          </div>
        </Section>

        <Section
          title="Hình ảnh"
          hint="Tối đa 5 ảnh. Nhập đường dẫn ảnh (đã tải lên CDN / Cloudinary)."
        >
          <Controller
            control={control}
            name="images"
            render={({ field }) => (
              <ImagesField
                value={field.value}
                onChange={(next) => field.onChange(next)}
                error={errors.images?.message}
              />
            )}
          />
        </Section>

        <Section title="Thông số kỹ thuật" hint="Các trường thay đổi theo danh mục bạn chọn.">
          {!category ? (
            <p className="flex items-center gap-2 rounded-2xl bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
              <Info className="size-4 shrink-0" />
              Chọn danh mục ở cột bên phải để nhập thông số kỹ thuật.
            </p>
          ) : (
            <Controller
              control={control}
              name="specifications"
              render={({ field }) => (
                <SpecsFields
                  attributes={category.attributes}
                  value={field.value}
                  onChange={(next) => {
                    field.onChange(next);
                    clearErrors("specifications");
                  }}
                  errors={specErrors}
                />
              )}
            />
          )}
        </Section>

        {!isEdit && (
          <div ref={variantsRef}>
            <Section
              title="Phân loại & giá"
              hint="Giá, giảm giá và tồn kho được quản lý theo từng phân loại."
            >
              <VariantsEditor
                value={variants}
                errors={variantErrors}
                onChange={(next) => {
                  setVariants(next);
                  setVariantsTouched(true);
                  if (hasVariantErrors(variantErrors)) setVariantErrors({ rows: {} });
                }}
              />
            </Section>
          </div>
        )}
      </div>

      <aside className="space-y-6 xl:sticky xl:top-28">
        <Card>
          <CardHeader className="mb-4">
            <CardTitle>Phân loại sản phẩm</CardTitle>
          </CardHeader>
          <div className="space-y-4">
            <Field label="Danh mục" htmlFor="category" required error={errors.category?.message}>
              <Controller
                control={control}
                name="category"
                render={({ field }) => (
                  <Select
                    id="category"
                    value={field.value}
                    onValueChange={(next) => {
                      if (next === field.value) return;
                      field.onChange(next);
                      // Đổi danh mục thì thông số cũ không còn phù hợp
                      setValue("specifications", {}, { shouldDirty: true });
                      clearErrors("specifications");
                    }}
                    options={categories.map((item) => ({
                      value: item.id,
                      label: item.isActive ? item.name : `${item.name} (đang ẩn)`,
                    }))}
                    placeholder="Chọn danh mục"
                    invalid={Boolean(errors.category)}
                  />
                )}
              />
            </Field>

            <Field label="Thương hiệu" htmlFor="brand" required error={errors.brand?.message}>
              <Controller
                control={control}
                name="brand"
                render={({ field }) => (
                  <Select
                    id="brand"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={brands.map((item) => ({
                      value: item.id,
                      label: item.isActive ? item.name : `${item.name} (đang ẩn)`,
                    }))}
                    placeholder="Chọn thương hiệu"
                    invalid={Boolean(errors.brand)}
                  />
                )}
              />
            </Field>
          </div>
        </Card>

        {!isEdit && (
          <Card>
            <CardHeader className="mb-4">
              <CardTitle>Trạng thái</CardTitle>
            </CardHeader>
            <div className="space-y-4">
              {(
                [
                  [
                    "isActive",
                    "Hiển thị trên cửa hàng",
                    "Tắt để lưu nháp, khách chưa thấy sản phẩm.",
                  ],
                  ["isHot", "Sản phẩm nổi bật", "Được ưu tiên ở mục nổi bật."],
                ] as const
              ).map(([name, label, desc]) => (
                <Controller
                  key={name}
                  control={control}
                  name={name}
                  render={({ field }) => (
                    <SwitchField
                      title={label}
                      description={desc}
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              ))}
            </div>
          </Card>
        )}

        {isEdit && (
          <p className="flex gap-2 rounded-2xl bg-muted/60 px-4 py-3 text-xs text-muted-foreground">
            <WarningCircle className="size-4 shrink-0" />
            Giá, tồn kho nằm ở tab &quot;Phân loại&quot;; hiển thị / nổi bật nằm ở tab &quot;Trạng
            thái&quot;.
          </p>
        )}

        <div className="flex gap-3">
          <Link
            to={cancelTo}
            className={buttonVariants({ variant: "outline", size: "lg", className: "flex-1" })}
          >
            Hủy
          </Link>
          <Button type="submit" size="lg" className="flex-1" disabled={submitting}>
            {submitting ? <CircleNotch className="animate-spin" /> : <FloppyDisk />}
            {saveLabel}
          </Button>
        </div>
      </aside>

      {leaveDialog}

      <ConfirmDialog
        open={slugConfirm !== null}
        onOpenChange={(open) => {
          if (!open) setSlugConfirm(null);
        }}
        tone="warning"
        title="Đổi đường dẫn sản phẩm?"
        description={
          <>
            Slug sẽ đổi từ <b className="text-foreground">{initial?.slug}</b> thành{" "}
            <b className="text-foreground">{slugConfirm?.slug}</b>. Các liên kết cũ tới sản phẩm này
            sẽ không còn truy cập được.
          </>
        }
        confirmLabel="Vẫn đổi và lưu"
        onConfirm={async () => {
          if (slugConfirm) await submit(slugConfirm);
        }}
      />
    </form>
  );
}

/** Chờ danh mục + thương hiệu tải xong rồi mới dựng form (cần thuộc tính danh mục để nạp thông số) */
export default function ProductForm(props: ProductFormProps) {
  const categories = useCategoryOptions();
  const brands = useBrandOptions();

  if (categories.isError || brands.isError) {
    return (
      <Card className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
        <WarningCircle className="size-10 text-danger" weight="duotone" />
        <p className="max-w-md text-sm text-muted-foreground">
          {getErrorMessage(categories.error ?? brands.error)}
        </p>
        <Button
          variant="outline"
          onClick={() => {
            void categories.refetch();
            void brands.refetch();
          }}
        >
          Thử lại
        </Button>
      </Card>
    );
  }

  if (!categories.data || !brands.data) {
    return (
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Skeleton className="h-80 rounded-3xl" />
          <Skeleton className="h-64 rounded-3xl" />
        </div>
        <Skeleton className="h-64 rounded-3xl" />
      </div>
    );
  }

  return <ProductFormBody {...props} categories={categories.data} brands={brands.data} />;
}
