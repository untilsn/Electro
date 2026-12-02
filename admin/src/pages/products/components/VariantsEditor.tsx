import { useState } from "react";
import { Plus, Stack, Tag, Trash } from "@phosphor-icons/react";

import Field from "@/components/common/Field";
import MoneyInput from "@/components/common/MoneyInput";
import TagInput from "@/components/common/TagInput";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_OPTIONS, MAX_VARIANTS } from "@/constants/productConstant";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils/format";
import { variantLabel } from "@/utils/product";

import {
  buildRows,
  countCombinations,
  emptyVariantsState,
  newId,
  type RowField,
  type VariantRow,
  type VariantsErrors,
  type VariantsState,
} from "./variantsState";

interface VariantsEditorProps {
  value: VariantsState;
  onChange: (value: VariantsState) => void;
  errors: VariantsErrors;
}

const cell = (invalid: boolean) =>
  cn("h-10 rounded-lg px-3 text-[13px]", invalid && "border-danger");

export default function VariantsEditor({ value, onChange, errors }: VariantsEditorProps) {
  const [bulk, setBulk] = useState({ price: "", discountPercent: "", stock: "" });
  const combos = countCombinations(value.options);

  const setMode = (hasOptions: boolean) => {
    if (hasOptions === value.hasOptions) return;
    if (!hasOptions) {
      const first = value.rows[0];
      onChange({
        ...emptyVariantsState(),
        rows: [
          {
            ...emptyVariantsState().rows[0],
            price: first?.price ?? "",
            discountPercent: first?.discountPercent ?? "0",
          },
        ],
      });
    } else {
      onChange({
        hasOptions: true,
        options: [{ id: newId(), name: "Màu sắc", values: [] }],
        rows: [],
      });
    }
  };

  const setOptions = (options: VariantsState["options"]) =>
    onChange({ ...value, options, rows: buildRows(options, value.rows) });

  const patchRow = (index: number, patch: Partial<VariantRow>) =>
    onChange({
      ...value,
      rows: value.rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    });

  const applyBulk = () =>
    onChange({
      ...value,
      rows: value.rows.map((row) => ({
        ...row,
        ...(bulk.price && { price: bulk.price }),
        ...(bulk.discountPercent && { discountPercent: bulk.discountPercent }),
        ...(bulk.stock && { stock: bulk.stock }),
      })),
    });

  const rowError = (index: number, field: RowField) => errors.rows[index]?.[field];

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          {
            has: false,
            icon: Tag,
            title: "Không có phân loại",
            desc: "Một giá, một số lượng tồn kho",
          },
          {
            has: true,
            icon: Stack,
            title: "Có nhiều phân loại",
            desc: "Theo màu sắc, dung lượng, RAM...",
          },
        ].map(({ has, icon: Icon, title, desc }) => {
          const active = value.hasOptions === has;
          return (
            <button
              key={title}
              type="button"
              aria-pressed={active}
              onClick={() => setMode(has)}
              className={cn(
                "flex items-center gap-3 rounded-2xl border p-4 text-left transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
                active
                  ? "border-primary bg-primary/10"
                  : "border-input hover:border-muted-foreground/50",
              )}
            >
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-xl",
                  active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                <Icon className="size-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs text-muted-foreground">{desc}</span>
              </span>
            </button>
          );
        })}
      </div>

      {errors.form && (
        <p role="alert" className="rounded-xl bg-danger/10 px-4 py-2.5 text-sm text-danger">
          {errors.form}
        </p>
      )}

      {!value.hasOptions ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Giá gốc" htmlFor="single-price" required error={rowError(0, "price")}>
            <MoneyInput
              id="single-price"
              value={value.rows[0]?.price ?? ""}
              onValueChange={(price) => patchRow(0, { price })}
              aria-invalid={rowError(0, "price") ? true : undefined}
              placeholder="0"
            />
          </Field>
          <Field label="Giảm giá (%)" htmlFor="single-discount" error={rowError(0, "discountPercent")}>
            <Input
              id="single-discount"
              inputMode="numeric"
              value={value.rows[0]?.discountPercent ?? ""}
              onChange={(event) =>
                patchRow(0, { discountPercent: event.target.value.replace(/\D/g, "").slice(0, 2) })
              }
              aria-invalid={rowError(0, "discountPercent") ? true : undefined}
            />
          </Field>
          <Field label="Tồn kho" htmlFor="single-stock" error={rowError(0, "stock")}>
            <Input
              id="single-stock"
              inputMode="numeric"
              value={value.rows[0]?.stock ?? ""}
              onChange={(event) =>
                patchRow(0, { stock: event.target.value.replace(/\D/g, "").slice(0, 7) })
              }
              aria-invalid={rowError(0, "stock") ? true : undefined}
            />
          </Field>
          <Field
            label={
              <>
                SKU <span className="font-normal text-muted-foreground">(tự tạo nếu bỏ trống)</span>
              </>
            }
            htmlFor="single-sku"
            error={rowError(0, "sku")}
          >
            <Input
              id="single-sku"
              value={value.rows[0]?.sku ?? ""}
              onChange={(event) => patchRow(0, { sku: event.target.value.toUpperCase() })}
              aria-invalid={rowError(0, "sku") ? true : undefined}
            />
          </Field>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {value.options.map((option, index) => (
              <div
                key={option.id}
                className="grid gap-3 rounded-2xl border border-border p-4 sm:grid-cols-[14rem_1fr_auto] sm:items-start"
              >
                <Input
                  value={option.name}
                  onChange={(event) =>
                    setOptions(
                      value.options.map((item) =>
                        item.id === option.id ? { ...item, name: event.target.value } : item,
                      ),
                    )
                  }
                  placeholder="Tên lựa chọn (vd Màu sắc)"
                  aria-label={`Tên lựa chọn ${index + 1}`}
                  maxLength={30}
                />
                <TagInput
                  value={option.values}
                  placeholder="Gõ giá trị rồi nhấn Enter (vd Bạc, Cam)"
                  aria-label={`Giá trị của lựa chọn ${index + 1}`}
                  onChange={(values) =>
                    setOptions(
                      value.options.map((item) =>
                        item.id === option.id ? { ...item, values } : item,
                      ),
                    )
                  }
                />
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={value.options.length <= 1}
                  onClick={() => setOptions(value.options.filter((item) => item.id !== option.id))}
                  aria-label="Xóa lựa chọn"
                  className="hover:bg-danger/10 hover:text-danger"
                >
                  <Trash />
                </Button>
              </div>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                variant="outline"
                size="sm"
                disabled={value.options.length >= MAX_OPTIONS}
                onClick={() =>
                  setOptions([...value.options, { id: newId(), name: "", values: [] }])
                }
              >
                <Plus weight="bold" /> Thêm lựa chọn
              </Button>
              <p
                className={cn(
                  "text-xs",
                  combos > MAX_VARIANTS ? "text-danger" : "text-muted-foreground",
                )}
              >
                {combos} / {MAX_VARIANTS} phân loại
              </p>
            </div>
          </div>

          {value.rows.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-end gap-3 rounded-2xl bg-muted/50 p-4">
                <Field label="Giá gốc cho tất cả" htmlFor="bulk-price" className="w-44">
                  <MoneyInput
                    id="bulk-price"
                    value={bulk.price}
                    onValueChange={(price) => setBulk({ ...bulk, price })}
                    className="h-10 rounded-lg"
                  />
                </Field>
                <Field label="Giảm (%)" htmlFor="bulk-discount" className="w-28">
                  <Input
                    id="bulk-discount"
                    inputMode="numeric"
                    value={bulk.discountPercent}
                    onChange={(event) =>
                      setBulk({
                        ...bulk,
                        discountPercent: event.target.value.replace(/\D/g, "").slice(0, 2),
                      })
                    }
                    className="h-10 rounded-lg"
                  />
                </Field>
                <Field label="Tồn kho" htmlFor="bulk-stock" className="w-28">
                  <Input
                    id="bulk-stock"
                    inputMode="numeric"
                    value={bulk.stock}
                    onChange={(event) =>
                      setBulk({ ...bulk, stock: event.target.value.replace(/\D/g, "").slice(0, 7) })
                    }
                    className="h-10 rounded-lg"
                  />
                </Field>
                <Button
                  variant="secondary"
                  size="sm"
                  className="h-10"
                  onClick={applyBulk}
                  disabled={!bulk.price && !bulk.discountPercent && !bulk.stock}
                >
                  Áp dụng cho tất cả
                </Button>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-border">
                <table className="w-full min-w-200 text-sm">
                  <thead className="bg-muted/40 text-left text-xs tracking-wide text-muted-foreground uppercase">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Phân loại</th>
                      <th className="px-3 py-3 font-semibold">Giá gốc</th>
                      <th className="px-3 py-3 font-semibold">Giảm %</th>
                      <th className="px-3 py-3 font-semibold">Giá bán</th>
                      <th className="px-3 py-3 font-semibold">Tồn kho</th>
                      <th className="px-3 py-3 font-semibold">SKU</th>
                    </tr>
                  </thead>
                  <tbody>
                    {value.rows.map((row, index) => {
                      const sale = Math.round(
                        (Number(row.price || 0) * (100 - Number(row.discountPercent || 0))) / 100,
                      );
                      return (
                        <tr key={row.key} className="border-t border-border/60 align-top">
                          <td className="px-4 py-3 font-medium whitespace-nowrap">
                            {variantLabel(row.attributes)}
                          </td>
                          <td className="w-44 px-3 py-2.5">
                            <MoneyInput
                              value={row.price}
                              onValueChange={(price) => patchRow(index, { price })}
                              className={cell(Boolean(rowError(index, "price")))}
                              aria-label="Giá gốc"
                            />
                            {rowError(index, "price") && (
                              <p className="mt-1 text-xs text-danger">{rowError(index, "price")}</p>
                            )}
                          </td>
                          <td className="w-24 px-3 py-2.5">
                            <Input
                              inputMode="numeric"
                              value={row.discountPercent}
                              onChange={(event) =>
                                patchRow(index, {
                                  discountPercent: event.target.value
                                    .replace(/\D/g, "")
                                    .slice(0, 2),
                                })
                              }
                              className={cell(Boolean(rowError(index, "discountPercent")))}
                              aria-label="Giảm giá"
                            />
                            {rowError(index, "discountPercent") && (
                              <p className="mt-1 text-xs text-danger">
                                {rowError(index, "discountPercent")}
                              </p>
                            )}
                          </td>
                          <td className="px-3 py-4 whitespace-nowrap text-muted-foreground">
                            {row.price ? formatCurrency(sale) : "—"}
                          </td>
                          <td className="w-28 px-3 py-2.5">
                            <Input
                              inputMode="numeric"
                              value={row.stock}
                              onChange={(event) =>
                                patchRow(index, {
                                  stock: event.target.value.replace(/\D/g, "").slice(0, 7),
                                })
                              }
                              className={cell(Boolean(rowError(index, "stock")))}
                              aria-label="Tồn kho"
                            />
                            {rowError(index, "stock") && (
                              <p className="mt-1 text-xs text-danger">{rowError(index, "stock")}</p>
                            )}
                          </td>
                          <td className="w-52 px-3 py-2.5">
                            <Input
                              value={row.sku}
                              onChange={(event) =>
                                patchRow(index, { sku: event.target.value.toUpperCase() })
                              }
                              placeholder="Tự tạo"
                              className={cell(Boolean(rowError(index, "sku")))}
                              aria-label="SKU"
                            />
                            {rowError(index, "sku") && (
                              <p className="mt-1 text-xs text-danger">{rowError(index, "sku")}</p>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
