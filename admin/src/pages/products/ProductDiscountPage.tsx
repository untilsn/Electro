import { useMemo, useState } from "react";
import { CircleNotch, Percent } from "@phosphor-icons/react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import DataTable, { type DataTableColumn } from "@/components/common/data-table/DataTable";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useBulkDiscount } from "@/hooks/useProducts";
import { PATHS } from "@/routers/paths";
import { getErrorMessage } from "@/utils/error";
import { formatCurrency } from "@/utils/format";
import { variantLabel } from "@/utils/product";
import type { Variant } from "@/types/product";

import { useProductContext } from "./productContext";

const HIGH_DISCOUNT = 50;

export default function ProductDiscountPage() {
  const { product } = useProductContext();
  const navigate = useNavigate();
  const apply = useBulkDiscount(product.id);

  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(product.variants.map((variant) => variant.id)),
  );
  const [percentText, setPercentText] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const percent = percentText === "" ? null : Number(percentText);
  const valid = percent !== null && Number.isInteger(percent) && percent >= 0 && percent <= 90;
  const allSelected = selected.size === product.variants.length;

  const rows = useMemo(
    () =>
      product.variants.map((variant) => ({
        variant,
        next: valid ? Math.round((variant.price * (100 - percent)) / 100) : null,
      })),
    [product.variants, valid, percent],
  );

  const nextPrice = new Map(rows.map(({ variant, next }) => [variant.id, next]));

  const columns: DataTableColumn<Variant>[] = [
    {
      key: "variant",
      header: "Phân loại",
      className: "font-medium",
      cell: (variant) => variantLabel(variant.attributes),
    },
    { key: "price", header: "Giá gốc", cell: (variant) => formatCurrency(variant.price) },
    {
      key: "current",
      header: "Giá bán hiện tại",
      className: "text-muted-foreground",
      cell: (variant) => (
        <>
          {formatCurrency(variant.salePrice)}
          {variant.discountPercent > 0 && ` (-${variant.discountPercent}%)`}
        </>
      ),
    },
    {
      key: "next",
      header: "Giá bán mới",
      className: "font-medium",
      cell: (variant) => {
        const next = nextPrice.get(variant.id);
        return selected.has(variant.id) && next !== null && next !== undefined ? (
          <span className="text-primary">{formatCurrency(next)}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        );
      },
    },
  ];

  const submit = async () => {
    if (!valid) return;
    try {
      await apply.mutateAsync({
        percent,
        variantIds: allSelected ? undefined : [...selected],
      });
      toast.success(percent === 0 ? "Đã bỏ giảm giá" : `Đã áp dụng giảm ${percent}%`);
      navigate(PATHS.productVariants(product.id));
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  };

  const handleApply = () => {
    if (!valid || selected.size === 0) return;
    if (percent >= HIGH_DISCOUNT) setConfirmOpen(true);
    else void submit().catch(() => undefined);
  };

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1fr_22rem]">
      <Card className="p-0">
        <div className="p-5 sm:p-6">
          <h3 className="text-lg font-semibold">Chọn phân loại áp dụng</h3>
          <p className="text-sm text-muted-foreground">
            Giá bán mới được tính từ giá gốc của từng phân loại.
          </p>
        </div>

        <DataTable
          caption="Chọn phân loại để giảm giá"
          columns={columns}
          rows={product.variants}
          getRowId={(variant) => variant.id}
          selectedIds={selected}
          onSelectedChange={setSelected}
          tableClassName="min-w-150"
        />
      </Card>

      <aside className="space-y-6 xl:sticky xl:top-28">
        <Card>
          <CardHeader className="mb-4">
            <CardTitle>Mức giảm giá</CardTitle>
          </CardHeader>
          <div className="space-y-4">
            <div className="relative">
              <Input
                inputMode="numeric"
                value={percentText}
                onChange={(event) =>
                  setPercentText(event.target.value.replace(/\D/g, "").slice(0, 2))
                }
                placeholder="0 – 90"
                aria-label="Phần trăm giảm giá"
                aria-invalid={percent !== null && !valid ? true : undefined}
                className="pr-10"
              />
              <Percent className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
            {percent !== null && !valid && (
              <p role="alert" className="text-xs text-danger">
                Nhập số nguyên từ 0 đến 90
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {[0, 5, 10, 20, 30].map((value) => (
                <Button
                  key={value}
                  variant="outline"
                  size="sm"
                  className="h-7 rounded-full px-3 text-xs"
                  onClick={() => setPercentText(String(value))}
                >
                  {value === 0 ? "Bỏ giảm giá" : `${value}%`}
                </Button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Đang chọn {selected.size}/{product.variants.length} phân loại.
            </p>
          </div>
        </Card>

        <div className="flex gap-3">
          <Link
            to={PATHS.productVariants(product.id)}
            className={buttonVariants({ variant: "outline", size: "lg", className: "flex-1" })}
          >
            Hủy
          </Link>
          <Button
            size="lg"
            className="flex-1"
            disabled={!valid || selected.size === 0 || apply.isPending}
            onClick={handleApply}
          >
            {apply.isPending && <CircleNotch className="animate-spin" />}
            Áp dụng
          </Button>
        </div>
      </aside>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        tone="warning"
        title={`Giảm giá tới ${percent}%?`}
        description={`Mức giảm từ ${HIGH_DISCOUNT}% trở lên làm giảm mạnh giá bán của ${selected.size} phân loại. Hãy chắc chắn con số này là đúng.`}
        confirmLabel="Vẫn áp dụng"
        onConfirm={submit}
      />
    </div>
  );
}
