import { useMemo, useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { CircleNotch, FloppyDisk } from "@phosphor-icons/react";
import { format } from "date-fns";
import { Controller, useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";

import BackLink from "@/components/common/BackLink";
import { ErrorState } from "@/components/common/EmptyState";
import Field from "@/components/common/Field";
import MoneyInput from "@/components/common/MoneyInput";
import SwitchField from "@/components/common/SwitchField";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  CAMPAIGN_META,
  CAMPAIGN_OPTIONS,
  COUPON_STATE_META,
  getCouponState,
} from "@/constants/couponConstant";
import { useCoupon, useCreateCoupon, useUpdateCoupon } from "@/hooks/useCoupons";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import StickyActionBar from "@/components/common/StickyActionBar";
import { PATHS } from "@/routers/paths";
import type { Coupon, CouponPayload } from "@/types/coupon";
import { getErrorMessage } from "@/utils/error";
import { applyServerErrors } from "@/utils/formErrors";
import { formatCurrency, formatNumber } from "@/utils/format";
import { couponFormSchema, type CouponFormValues } from "@/validator/couponValidator";

const INPUT_DATETIME = "yyyy-MM-dd'T'HH:mm";

const EMPTY_VALUES = {
  code: "",
  description: "",
  campaignType: "",
  maxDiscount: "",
  minOrderValue: "",
  usageLimit: "",
  startAt: "",
  endAt: "",
  isPublic: true,
  isActive: true,
} as unknown as CouponFormValues;

const toLocalInput = (iso: string | null) => (iso ? format(new Date(iso), INPUT_DATETIME) : "");

const couponToFormValues = (coupon: Coupon): CouponFormValues => ({
  code: coupon.code,
  description: coupon.description ?? "",
  campaignType: coupon.campaignType,
  discountValue: coupon.discountValue,
  maxDiscount: coupon.maxDiscount === null ? "" : String(coupon.maxDiscount),
  minOrderValue: coupon.minOrderValue > 0 ? String(coupon.minOrderValue) : "",
  usageLimit: coupon.usageLimit === null ? "" : String(coupon.usageLimit),
  startAt: toLocalInput(coupon.startAt),
  endAt: toLocalInput(coupon.endAt),
  isPublic: coupon.isPublic,
  isActive: coupon.isActive,
});

const toIsoOrNull = (value: string) => (value ? new Date(value).toISOString() : null);
const toNumberOrNull = (value: string) => (value ? Number(value) : null);

const formValuesToPayload = (values: CouponFormValues): CouponPayload => ({
  code: values.code,
  description: values.description,
  campaignType: values.campaignType,
  discountValue: values.discountValue,
  maxDiscount: toNumberOrNull(values.maxDiscount),
  minOrderValue: Number(values.minOrderValue || 0),
  usageLimit: toNumberOrNull(values.usageLimit),
  startAt: toIsoOrNull(values.startAt),
  endAt: toIsoOrNull(values.endAt),
  // Mã tự động tặng không có trang công khai nên luôn là không công khai
  isPublic: CAMPAIGN_META[values.campaignType].collectable ? values.isPublic : false,
  isActive: values.isActive,
});

/** Câu mô tả ngắn gọn mã đang soạn, để admin kiểm tra nhanh trước khi lưu */
const describeCoupon = (values: Partial<CouponFormValues>) => {
  const percent = Number(values.discountValue);
  if (!Number.isFinite(percent) || percent < 1) return null;

  const parts = [`Giảm ${percent}%`];
  if (values.maxDiscount) parts.push(`tối đa ${formatCurrency(Number(values.maxDiscount))}`);
  parts.push(
    values.minOrderValue
      ? `cho đơn từ ${formatCurrency(Number(values.minOrderValue))}`
      : "cho mọi đơn hàng",
  );
  return parts.join(", ");
};

/** /coupons/create và /coupons/:id/edit – một form dùng chung (full page, không modal) */
export default function CouponFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const { data: coupon, isPending, error, refetch } = useCoupon(id);
  const createMutation = useCreateCoupon();
  const updateMutation = useUpdateCoupon(id ?? "");
  const [saving, setSaving] = useState(false);

  // Sửa: form tự điền khi mã tải xong; chỉ giữ lại các ô người dùng đã sửa nếu dữ liệu tải lại
  const values = useMemo(() => (coupon ? couponToFormValues(coupon) : undefined), [coupon]);

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isDirty },
  } = useForm<CouponFormValues>({
    resolver: yupResolver(couponFormSchema),
    defaultValues: EMPTY_VALUES,
    values,
    resetOptions: { keepDirtyValues: true },
  });

  const { dialog, allowLeave } = useUnsavedChangesGuard(isDirty && !saving);

  const watched = useWatch({ control });
  const campaign = watched.campaignType ? CAMPAIGN_META[watched.campaignType] : undefined;
  const summaryText = describeCoupon(watched);

  const onSubmit = async (formValues: CouponFormValues) => {
    setSaving(true);
    const payload = formValuesToPayload(formValues);

    try {
      if (isEdit) await updateMutation.mutateAsync(payload);
      else await createMutation.mutateAsync(payload);

      toast.success(isEdit ? "Đã cập nhật mã giảm giá" : "Đã tạo mã giảm giá mới");
      allowLeave();
      navigate(PATHS.coupons, { replace: true });
    } catch (err) {
      setSaving(false);
      if (applyServerErrors(err, setError).applied) {
        toast.error("Vui lòng kiểm tra lại các trường báo lỗi");
        return;
      }
      const message = getErrorMessage(err);
      // 409 trùng mã: gắn lỗi vào đúng ô
      if (message.startsWith("Mã")) setError("code", { type: "server", message });
      toast.error(message);
    }
  };

  if (isEdit && (isPending || !coupon)) {
    return (
      <div className="space-y-5">
        <BackLink to={PATHS.coupons}>Mã giảm giá</BackLink>
        {isPending ? (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]" aria-busy="true">
            <Skeleton className="h-96 rounded-3xl" />
            <Skeleton className="h-96 rounded-3xl" />
          </div>
        ) : (
          <Card className="p-0">
            <ErrorState
              title="Không tải được mã giảm giá"
              error={error}
              onRetry={() => void refetch()}
              extra={
                <Link to={PATHS.coupons} className={buttonVariants({ variant: "ghost" })}>
                  Về danh sách
                </Link>
              }
            />
          </Card>
        )}
      </div>
    );
  }

  const state = coupon ? COUPON_STATE_META[getCouponState(coupon)] : null;
  const descriptionLength = watched.description?.length ?? 0;

  return (
    <div className="space-y-5">
      <BackLink to={PATHS.coupons}>Mã giảm giá</BackLink>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Thông tin mã</CardTitle>
              </CardHeader>

              <div className="grid gap-5">
                <Field
                  label="Mã giảm giá"
                  htmlFor="coupon-code"
                  required
                  error={errors.code?.message}
                  hint={
                    isEdit && coupon && coupon.usedCount > 0
                      ? "Mã đã có người dùng. Đổi mã sẽ khiến khách phải nhập mã mới khi thanh toán."
                      : "Khách nhập mã này khi thanh toán. Chỉ gồm chữ không dấu, số, gạch ngang."
                  }
                >
                  <Input
                    id="coupon-code"
                    autoFocus={!isEdit}
                    placeholder="Ví dụ: WELCOME10"
                    autoComplete="off"
                    aria-invalid={errors.code ? true : undefined}
                    className="font-mono uppercase"
                    {...register("code")}
                  />
                </Field>

                <Field
                  label="Chương trình phát mã"
                  htmlFor="coupon-campaign"
                  required
                  error={errors.campaignType?.message}
                  hint={campaign?.hint}
                >
                  <Controller
                    control={control}
                    name="campaignType"
                    render={({ field }) => (
                      <Select
                        id="coupon-campaign"
                        value={field.value ?? ""}
                        onValueChange={field.onChange}
                        options={CAMPAIGN_OPTIONS}
                        placeholder="Chọn chương trình"
                        invalid={Boolean(errors.campaignType)}
                      />
                    )}
                  />
                </Field>

                <Field
                  label="Mô tả"
                  htmlFor="coupon-description"
                  error={errors.description?.message}
                  hint={`${descriptionLength}/200 ký tự`}
                >
                  <Textarea
                    id="coupon-description"
                    placeholder="Mô tả ngắn hiển thị cho khách hàng…"
                    aria-invalid={errors.description ? true : undefined}
                    {...register("description")}
                  />
                </Field>
              </div>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Mức giảm & điều kiện</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Giảm theo phần trăm giá trị hàng trong giỏ (chưa gồm phí vận chuyển).
                  </p>
                </div>
              </CardHeader>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Phần trăm giảm"
                  htmlFor="coupon-discount"
                  required
                  error={errors.discountValue?.message}
                >
                  <div className="relative">
                    <Input
                      id="coupon-discount"
                      type="number"
                      min={1}
                      max={100}
                      step={1}
                      placeholder="10"
                      aria-invalid={errors.discountValue ? true : undefined}
                      className="pr-9"
                      {...register("discountValue", { valueAsNumber: true })}
                    />
                    <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-sm text-muted-foreground">
                      %
                    </span>
                  </div>
                </Field>

                <Field
                  label="Giảm tối đa"
                  htmlFor="coupon-max-discount"
                  error={errors.maxDiscount?.message}
                  hint="Để trống nếu không giới hạn số tiền giảm."
                >
                  <Controller
                    control={control}
                    name="maxDiscount"
                    render={({ field }) => (
                      <MoneyInput
                        id="coupon-max-discount"
                        placeholder="Không giới hạn"
                        value={field.value ?? ""}
                        onValueChange={field.onChange}
                        aria-invalid={errors.maxDiscount ? true : undefined}
                      />
                    )}
                  />
                </Field>

                <Field
                  label="Đơn hàng tối thiểu"
                  htmlFor="coupon-min-order"
                  error={errors.minOrderValue?.message}
                  hint="Để trống nếu áp dụng cho mọi đơn hàng."
                >
                  <Controller
                    control={control}
                    name="minOrderValue"
                    render={({ field }) => (
                      <MoneyInput
                        id="coupon-min-order"
                        placeholder="Không yêu cầu"
                        value={field.value ?? ""}
                        onValueChange={field.onChange}
                      />
                    )}
                  />
                </Field>

                <Field
                  label="Tổng số lượt dùng"
                  htmlFor="coupon-usage-limit"
                  error={errors.usageLimit?.message}
                  hint={
                    isEdit && coupon && coupon.usedCount > 0
                      ? `Đã dùng ${formatNumber(coupon.usedCount)} lượt, giới hạn không thể thấp hơn.`
                      : "Để trống nếu không giới hạn. Mỗi khách chỉ dùng mã 1 lần."
                  }
                >
                  <Input
                    id="coupon-usage-limit"
                    type="number"
                    min={1}
                    step={1}
                    placeholder="Không giới hạn"
                    aria-invalid={errors.usageLimit ? true : undefined}
                    {...register("usageLimit")}
                  />
                </Field>
              </div>

              {summaryText && (
                <p
                  className="mt-5 rounded-xl bg-primary/8 px-4 py-3 text-sm font-medium text-primary"
                  role="status"
                >
                  {summaryText}
                </p>
              )}
            </Card>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28">
            {isEdit && coupon && state && (
              <Card>
                <CardHeader className="mb-4">
                  <CardTitle>Tình trạng</CardTitle>
                  <Badge variant={state.tone}>
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                    {state.label}
                  </Badge>
                </CardHeader>
                <p className="text-sm text-muted-foreground">
                  Đã dùng{" "}
                  <strong className="text-foreground">{formatNumber(coupon.usedCount)}</strong>
                  {coupon.usageLimit !== null && ` / ${formatNumber(coupon.usageLimit)}`} lượt
                </p>
              </Card>
            )}

            <Card>
              <CardHeader className="mb-4">
                <CardTitle>Thời gian áp dụng</CardTitle>
              </CardHeader>

              <div className="space-y-5">
                <Field
                  label="Bắt đầu"
                  htmlFor="coupon-start"
                  error={errors.startAt?.message}
                  hint="Để trống nếu có hiệu lực ngay."
                >
                  <Input id="coupon-start" type="datetime-local" {...register("startAt")} />
                </Field>

                <Field
                  label="Kết thúc"
                  htmlFor="coupon-end"
                  error={errors.endAt?.message}
                  hint="Để trống nếu không hết hạn."
                >
                  <Input
                    id="coupon-end"
                    type="datetime-local"
                    aria-invalid={errors.endAt ? true : undefined}
                    {...register("endAt")}
                  />
                </Field>
              </div>
            </Card>

            <Card>
              <CardHeader className="mb-4">
                <CardTitle>Hiển thị</CardTitle>
              </CardHeader>

              <div className="space-y-3">
                <Controller
                  control={control}
                  name="isActive"
                  render={({ field }) => (
                    <SwitchField
                      variant="card"
                      title="Bật mã giảm giá"
                      description={
                        field.value ? "Khách có thể nhận và dùng mã" : "Mã đang tạm dừng"
                      }
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />

                {campaign?.collectable && (
                  <Controller
                    control={control}
                    name="isPublic"
                    render={({ field }) => (
                      <SwitchField
                        variant="card"
                        title="Công khai"
                        description={
                          field.value
                            ? "Hiện ở trang Mã giảm giá để khách tự nhận"
                            : "Không hiện ở trang công khai"
                        }
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                )}
              </div>
            </Card>
          </aside>

          {/* Thanh hành động dính đáy: luôn thấy nút Lưu dù form dài */}
        </div>

        <StickyActionBar>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {isDirty ? (
              <span className="inline-flex items-center gap-2 text-warning">
                <span className="size-2 rounded-full bg-current" /> Có thay đổi chưa lưu
              </span>
            ) : isEdit ? (
              "Chưa có thay đổi"
            ) : (
              "Điền thông tin rồi bấm Tạo mã giảm giá"
            )}
          </p>

          <div className="flex gap-2">
            <Button variant="outline" disabled={saving} onClick={() => navigate(PATHS.coupons)}>
              Hủy
            </Button>
            <Button type="submit" disabled={saving || (isEdit && !isDirty)}>
              {saving ? <CircleNotch className="animate-spin" /> : <FloppyDisk weight="bold" />}
              {isEdit ? "Lưu thay đổi" : "Tạo mã giảm giá"}
            </Button>
          </div>
        </StickyActionBar>
      </form>

      {dialog}
    </div>
  );
}
