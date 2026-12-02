import { useState } from "react";
import { PencilSimpleLine, Percent, Plus, Trash } from "@phosphor-icons/react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import DataTable, { type DataTableColumn } from "@/components/common/data-table/DataTable";
import ImageThumb from "@/components/common/ImageThumb";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Tooltip } from "@/components/ui/tooltip";
import { useRemoveVariant, useUpdateVariant } from "@/hooks/useProducts";
import { PATHS } from "@/routers/paths";
import type { Variant } from "@/types/product";
import { getErrorMessage } from "@/utils/error";
import { formatCurrency, formatNumber } from "@/utils/format";
import { stockStatus, variantLabel } from "@/utils/product";

import { useProductContext } from "./productContext";

export default function ProductVariantsPage() {
  const { product } = useProductContext();
  const update = useUpdateVariant(product.id);
  const remove = useRemoveVariant(product.id);

  const [toDelete, setToDelete] = useState<Variant | null>(null);
  const [toHide, setToHide] = useState<Variant | null>(null);

  const variants = product.variants;
  const activeCount = variants.filter((variant) => variant.isActive).length;
  const onlyOne = variants.length <= 1;

  const setActive = async (variant: Variant, isActive: boolean) => {
    try {
      await update.mutateAsync({ variantId: variant.id, isActive });
      toast.success(isActive ? "Đã bật bán phân loại" : "Đã ẩn phân loại");
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  };

  const handleSwitch = (variant: Variant, checked: boolean) => {
    // Ẩn phân loại cuối cùng đang bán => cả sản phẩm biến mất khỏi cửa hàng
    if (!checked && variant.isActive && activeCount <= 1) setToHide(variant);
    else void setActive(variant, checked).catch(() => undefined);
  };

  const columns: DataTableColumn<Variant>[] = [
    {
      key: "variant",
      header: "Phân loại",
      cell: (variant) => (
        <div className="flex items-center gap-3">
          <ImageThumb src={variant.image ?? product.images[0]} className="size-10 rounded-lg" />
          <span className="font-medium">{variantLabel(variant.attributes)}</span>
        </div>
      ),
    },
    {
      key: "sku",
      header: "SKU",
      className: "font-mono text-xs text-muted-foreground",
      cell: (variant) => variant.sku,
    },
    {
      key: "price",
      header: "Giá gốc",
      className: "whitespace-nowrap",
      cell: (variant) => formatCurrency(variant.price),
    },
    {
      key: "discount",
      header: "Giảm",
      cell: (variant) =>
        variant.discountPercent > 0 ? (
          <Badge variant="danger">-{variant.discountPercent}%</Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      key: "salePrice",
      header: "Giá bán",
      className: "font-medium whitespace-nowrap",
      cell: (variant) => formatCurrency(variant.salePrice),
    },
    {
      key: "stock",
      header: "Tồn kho",
      cell: (variant) => {
        const stock = stockStatus(variant.stock);
        return (
          <>
            <span className="mr-2 tabular-nums">{formatNumber(variant.stock)}</span>
            <Badge variant={stock.tone} className="px-2 py-0 text-[11px]">
              {stock.label}
            </Badge>
          </>
        );
      },
    },
    {
      key: "active",
      header: "Đang bán",
      cell: (variant) => (
        <Switch
          checked={variant.isActive}
          disabled={update.isPending}
          onCheckedChange={(checked) => handleSwitch(variant, checked)}
          aria-label={`Bật/tắt bán ${variantLabel(variant.attributes)}`}
        />
      ),
    },
    {
      key: "actions",
      header: <span className="sr-only">Thao tác</span>,
      align: "right",
      cell: (variant) => (
        <div className="flex items-center justify-end gap-1">
          <Tooltip content="Chỉnh sửa" side="top">
            <Link
              to={PATHS.productVariantEdit(product.id, variant.id)}
              aria-label="Sửa phân loại"
              className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
            >
              <PencilSimpleLine className="size-4.5" />
            </Link>
          </Tooltip>
          <Tooltip
            content={onlyOne ? "Sản phẩm phải có ít nhất 1 phân loại" : "Xóa phân loại"}
            side="top"
          >
            <span>
              <Button
                variant="ghost"
                size="icon-sm"
                disabled={onlyOne}
                onClick={() => setToDelete(variant)}
                aria-label="Xóa phân loại"
                className="hover:bg-danger/10 hover:text-danger"
              >
                <Trash className="size-4.5" />
              </Button>
            </span>
          </Tooltip>
        </div>
      ),
    },
  ];

  return (
    <Card className="p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
        <div>
          <h3 className="text-lg font-semibold">Phân loại &amp; giá</h3>
          <p className="text-sm text-muted-foreground">
            {variants.length} phân loại · {activeCount} đang bán
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to={PATHS.productDiscount(product.id)}
            className={buttonVariants({ variant: "outline" })}
          >
            <Percent /> Giảm giá hàng loạt
          </Link>
          <Link to={PATHS.productVariantCreate(product.id)} className={buttonVariants()}>
            <Plus weight="bold" /> Thêm phân loại
          </Link>
        </div>
      </div>

      <DataTable
        caption="Danh sách phân loại của sản phẩm"
        columns={columns}
        rows={variants}
        getRowId={(variant) => variant.id}
        tableClassName="min-w-225"
      />

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => {
          if (!open) setToDelete(null);
        }}
        tone="danger"
        title="Xóa phân loại này?"
        description={
          <>
            Phân loại{" "}
            <b className="text-foreground">{toDelete && variantLabel(toDelete.attributes)}</b> (
            {toDelete?.sku}) sẽ bị xóa vĩnh viễn. Không thể hoàn tác.
          </>
        }
        confirmLabel="Xóa phân loại"
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await remove.mutateAsync(toDelete.id);
            toast.success("Đã xóa phân loại");
          } catch (error) {
            toast.error(getErrorMessage(error));
            throw error;
          }
        }}
      />

      <ConfirmDialog
        open={toHide !== null}
        onOpenChange={(open) => {
          if (!open) setToHide(null);
        }}
        tone="warning"
        title="Ẩn phân loại cuối cùng đang bán?"
        description="Sau khi ẩn, sản phẩm không còn phân loại nào để bán nên sẽ biến mất khỏi cửa hàng cho tới khi bạn bật lại."
        confirmLabel="Vẫn ẩn"
        onConfirm={() => (toHide ? setActive(toHide, false) : undefined)}
      />
    </Card>
  );
}
