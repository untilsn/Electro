import { useId } from "react";
import {
  ArrowDown,
  ArrowUp,
  FunnelSimple,
  Lock,
  Plus,
  SlidersHorizontal,
  Trash,
} from "@phosphor-icons/react";
import { Controller, useFieldArray, useFormContext, useWatch } from "react-hook-form";

import Field from "@/components/common/Field";
import SwitchField from "@/components/common/SwitchField";
import TagInput from "@/components/common/TagInput";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, type SelectOption } from "@/components/ui/select";
import { Tooltip } from "@/components/ui/tooltip";
import { toAttributeKey } from "@/utils/slug";
import type { AttributeType } from "@/types/category";
import type { CategoryFormValues } from "@/validator/categoryValidator";

import { EMPTY_ATTRIBUTE } from "../categoryForm.utils";

const TYPE_LABEL: Record<AttributeType, string> = {
  text: "Văn bản",
  number: "Số",
  select: "Danh sách chọn",
  boolean: "Có / Không",
};

const TYPE_OPTIONS: SelectOption[] = Object.entries(TYPE_LABEL).map(([value, label]) => ({
  value,
  label,
}));

const FILTER_HINT: Record<AttributeType, string> = {
  number: "Bộ lọc dạng khoảng (ô tích)",
  select: "Bộ lọc chọn nhiều giá trị",
  boolean: "Bộ lọc Có / Không",
  text: "Liệt kê giá trị đang có ở sản phẩm để chọn",
};

interface AttributesEditorProps {
  /** Key của các thuộc tính đã lưu: khi danh mục đã có sản phẩm thì không được xóa / đổi key, kiểu */
  lockedKeys: ReadonlySet<string>;
  productCount: number;
}

/** Danh sách thuộc tính kỹ thuật của danh mục: thêm, sắp xếp, xóa, cấu hình từng thuộc tính */
export default function AttributesEditor({ lockedKeys, productCount }: AttributesEditorProps) {
  const {
    control,
    formState: { errors },
  } = useFormContext<CategoryFormValues>();
  const { fields, append, remove, move } = useFieldArray({ control, name: "attributes" });

  const listError = errors.attributes?.root?.message ?? errors.attributes?.message;

  return (
    <div className="space-y-4">
      {productCount > 0 && lockedKeys.size > 0 && (
        <p className="flex items-start gap-2 rounded-xl bg-warning/10 px-4 py-3 text-sm text-warning">
          <Lock className="mt-0.5 size-4 shrink-0" weight="fill" />
          Danh mục đang có {productCount} sản phẩm nên không thể xóa hoặc đổi kiểu / key của thuộc
          tính đã có. Bạn vẫn có thể thêm thuộc tính mới.
        </p>
      )}

      {listError && (
        <p role="alert" className="text-sm text-danger">
          {listError}
        </p>
      )}

      {fields.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-input px-6 py-10 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
            <SlidersHorizontal className="size-6" weight="duotone" />
          </span>
          <div className="space-y-1">
            <p className="font-medium">Chưa có thuộc tính nào</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Thuộc tính (RAM, chip, dung lượng pin…) dùng để dựng form sản phẩm và bộ lọc ở cửa
              hàng.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => append({ ...EMPTY_ATTRIBUTE })}>
            <Plus /> Thêm thuộc tính đầu tiên
          </Button>
        </div>
      ) : (
        <ol className="space-y-4">
          {fields.map((field, index) => (
            <AttributeCard
              key={field.id}
              index={index}
              total={fields.length}
              locked={productCount > 0 && lockedKeys.has(field.key)}
              onMove={(from, to) => move(from, to)}
              onRemove={() => remove(index)}
            />
          ))}
        </ol>
      )}

      {fields.length > 0 && (
        <Button variant="outline" onClick={() => append({ ...EMPTY_ATTRIBUTE })}>
          <Plus /> Thêm thuộc tính
        </Button>
      )}
    </div>
  );
}

interface AttributeCardProps {
  index: number;
  total: number;
  locked: boolean;
  onMove: (from: number, to: number) => void;
  onRemove: () => void;
}

function AttributeCard({ index, total, locked, onMove, onRemove }: AttributeCardProps) {
  const baseId = useId();
  const {
    register,
    control,
    setValue,
    getValues,
    formState: { errors },
  } = useFormContext<CategoryFormValues>();
  const fieldErrors = errors.attributes?.[index];

  const name = useWatch({ control, name: `attributes.${index}.name` });
  const type = useWatch({ control, name: `attributes.${index}.type` });
  const filterable = useWatch({ control, name: `attributes.${index}.filterable` });

  const {
    fields: rangeFields,
    append: appendRange,
    remove: removeRange,
  } = useFieldArray({ control, name: `attributes.${index}.ranges` });

  return (
    <li className="rounded-2xl border border-border bg-background/40 p-4 sm:p-5">
      {/* Đầu thẻ: số thứ tự, tên, kiểu + nút di chuyển / xóa */}
      <div className="mb-4 flex items-center gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-sm font-semibold text-primary">
          {index + 1}
        </span>
        <p className="min-w-0 flex-1 truncate font-medium">{name?.trim() || "Thuộc tính mới"}</p>
        <Badge variant="muted" className="hidden sm:inline-flex">
          {TYPE_LABEL[type]}
        </Badge>
        {locked && (
          <Tooltip content="Đã có sản phẩm sử dụng thuộc tính này" side="top">
            <span className="text-warning" aria-label="Thuộc tính đã khóa">
              <Lock className="size-4" weight="fill" />
            </span>
          </Tooltip>
        )}

        <div className="flex items-center">
          <Tooltip content="Chuyển lên" side="top">
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              aria-label="Chuyển thuộc tính lên"
              disabled={index === 0}
              onClick={() => onMove(index, index - 1)}
            >
              <ArrowUp />
            </Button>
          </Tooltip>
          <Tooltip content="Chuyển xuống" side="top">
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              aria-label="Chuyển thuộc tính xuống"
              disabled={index === total - 1}
              onClick={() => onMove(index, index + 1)}
            >
              <ArrowDown />
            </Button>
          </Tooltip>
          <Tooltip content={locked ? "Không thể xóa" : "Xóa thuộc tính"} side="top">
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-danger hover:bg-danger/10 hover:text-danger"
              aria-label="Xóa thuộc tính"
              disabled={locked}
              onClick={onRemove}
            >
              <Trash />
            </Button>
          </Tooltip>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Tên hiển thị"
          htmlFor={`${baseId}-name`}
          required
          error={fieldErrors?.name?.message}
        >
          <Input
            id={`${baseId}-name`}
            placeholder="Dung lượng pin"
            aria-invalid={fieldErrors?.name ? true : undefined}
            {...register(`attributes.${index}.name`, {
              // Chưa có key thì gợi ý key từ tên (admin vẫn sửa được)
              onBlur: (event) => {
                if (!getValues(`attributes.${index}.key`)) {
                  setValue(`attributes.${index}.key`, toAttributeKey(event.target.value), {
                    shouldDirty: true,
                  });
                }
              },
            })}
          />
        </Field>

        <Field
          label="Key (khóa lưu dữ liệu)"
          htmlFor={`${baseId}-key`}
          required
          error={fieldErrors?.key?.message}
          hint="Chữ thường, số, gạch dưới. Không nên đổi sau khi đã có sản phẩm."
        >
          <Input
            id={`${baseId}-key`}
            placeholder="battery"
            disabled={locked}
            className="font-mono"
            aria-invalid={fieldErrors?.key ? true : undefined}
            {...register(`attributes.${index}.key`)}
          />
        </Field>

        <Field label="Kiểu dữ liệu" htmlFor={`${baseId}-type`} error={fieldErrors?.type?.message}>
          <Controller
            control={control}
            name={`attributes.${index}.type`}
            render={({ field }) => (
              <Select
                id={`${baseId}-type`}
                disabled={locked}
                value={field.value}
                onValueChange={field.onChange}
                options={TYPE_OPTIONS}
                invalid={Boolean(fieldErrors?.type)}
              />
            )}
          />
        </Field>

        {type === "number" && (
          <Field
            label="Đơn vị"
            htmlFor={`${baseId}-unit`}
            error={fieldErrors?.unit?.message}
            hint="Ví dụ: mAh, inch, GB"
          >
            <Input
              id={`${baseId}-unit`}
              placeholder="mAh"
              {...register(`attributes.${index}.unit`)}
            />
          </Field>
        )}

        {type === "select" && (
          <Field
            label="Các lựa chọn"
            htmlFor={`${baseId}-options`}
            required
            className="sm:col-span-2"
            error={fieldErrors?.options?.message ?? fieldErrors?.options?.root?.message}
            hint="Nhấn Enter hoặc dấu phẩy để thêm mỗi lựa chọn"
          >
            <Controller
              control={control}
              name={`attributes.${index}.options`}
              render={({ field }) => (
                <TagInput
                  id={`${baseId}-options`}
                  value={field.value ?? []}
                  onChange={field.onChange}
                  placeholder="4GB, 8GB, 12GB…"
                  invalid={Boolean(fieldErrors?.options)}
                />
              )}
            />
          </Field>
        )}
      </div>

      {/* Công tắc */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Controller
          control={control}
          name={`attributes.${index}.required`}
          render={({ field }) => (
            <SwitchField
              variant="card"
              title="Bắt buộc nhập"
              description="Form sản phẩm phải điền thông số này"
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          )}
        />
        <Controller
          control={control}
          name={`attributes.${index}.filterable`}
          render={({ field }) => (
            <SwitchField
              variant="card"
              title="Dùng làm bộ lọc"
              description={FILTER_HINT[type]}
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          )}
        />
      </div>

      {/* Khoảng lọc dạng ô tích: chỉ có nghĩa với kiểu Số + bộ lọc */}
      {type === "number" && filterable && (
        <div className="mt-4 space-y-3 rounded-xl bg-muted/50 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium">
                <FunnelSimple className="size-4 text-primary" weight="bold" />
                Khoảng lọc
              </p>
              <p className="text-xs text-muted-foreground">
                Mỗi khoảng là một ô tích ở cửa hàng (min ≤ giá trị &lt; max). Bỏ trống min = “dưới
                max”, bỏ trống max = “trên min”.
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              disabled={rangeFields.length >= 10}
              onClick={() => appendRange({ label: "", min: undefined, max: undefined })}
            >
              <Plus /> Thêm
            </Button>
          </div>

          {typeof fieldErrors?.ranges?.message === "string" && (
            <p role="alert" className="text-xs text-danger">
              {fieldErrors.ranges.message}
            </p>
          )}

          {rangeFields.map((range, rangeIndex) => {
            const rangeError = fieldErrors?.ranges?.[rangeIndex];
            const rangeMessage =
              rangeError?.message ?? rangeError?.min?.message ?? rangeError?.max?.message;

            return (
              <div key={range.id} className="space-y-1.5">
                <div className="grid grid-cols-[1fr_1fr_1.4fr_auto] items-center gap-2">
                  <Input
                    type="number"
                    min={0}
                    step="any"
                    placeholder="Min"
                    aria-label={`Khoảng ${rangeIndex + 1}: giá trị nhỏ nhất`}
                    {...register(`attributes.${index}.ranges.${rangeIndex}.min`, {
                      setValueAs: (value) =>
                        value === "" || value == null ? undefined : Number(value),
                    })}
                  />
                  <Input
                    type="number"
                    min={0}
                    step="any"
                    placeholder="Max"
                    aria-label={`Khoảng ${rangeIndex + 1}: giá trị lớn nhất`}
                    {...register(`attributes.${index}.ranges.${rangeIndex}.max`, {
                      setValueAs: (value) =>
                        value === "" || value == null ? undefined : Number(value),
                    })}
                  />
                  <Input
                    placeholder="Nhãn (tự tạo nếu bỏ trống)"
                    aria-label={`Khoảng ${rangeIndex + 1}: nhãn hiển thị`}
                    {...register(`attributes.${index}.ranges.${rangeIndex}.label`)}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-danger hover:bg-danger/10 hover:text-danger"
                    aria-label={`Xóa khoảng ${rangeIndex + 1}`}
                    onClick={() => removeRange(rangeIndex)}
                  >
                    <Trash />
                  </Button>
                </div>
                {rangeMessage && (
                  <p role="alert" className="text-xs text-danger">
                    {rangeMessage}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </li>
  );
}
