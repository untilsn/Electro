import { memo } from "react";
import { XIcon } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import ImageWithFallback from "@/components/common/ImageWithFallback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import QuantityInput from "@/pages/product-detail/components/QuantityInput";
import { PATHS } from "@/routers/paths";
import type { CartItem } from "@/types/cart";
import { formatCurrency } from "@/utils/format";

/** Còn từng này hoặc ít hơn thì nhắc người mua "Chỉ còn N sản phẩm" */
const LOW_STOCK = 5;

interface CartRowProps {
  item: CartItem;
  /** Đang có thao tác khác chạy: khóa nút số lượng / xóa */
  disabled: boolean;
  onChangeQuantity: (item: CartItem, quantity: number) => void;
  onRemove: (item: CartItem) => void;
}

const CartRow = ({ item, disabled, onChangeQuantity, onRemove }: CartRowProps) => {
  const { name, slug, category, image, attributes, price, salePrice, quantity, stock } = item;
  const { maxQuantity, outOfStock, lineTotal } = item;

  const detailUrl = `${PATHS.shop}/${slug}`;
  const hasSale = salePrice < price;
  const options = Object.entries(attributes);

  return (
    <TableRow className={cn("hover:bg-gray-50/60", outOfStock && "bg-gray-100/60")}>
      <TableCell className="w-12 pr-0">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onRemove(item)}
          disabled={disabled}
          aria-label={`Xóa ${name} khỏi giỏ hàng`}
          className="size-8 text-gray-500 hover:bg-danger-light hover:text-danger-hover"
        >
          <XIcon className="size-4" aria-hidden="true" />
        </Button>
      </TableCell>

      <TableCell>
        <div className="flex min-w-64 items-center gap-4">
          <Link to={detailUrl} tabIndex={-1} aria-hidden="true" className="shrink-0">
            <ImageWithFallback
              src={image}
              alt=""
              className={cn(
                "size-20 border border-border bg-gray-50 object-contain",
                outOfStock && "opacity-50",
              )}
              iconClassName="size-8"
            />
          </Link>

          <div className="min-w-0">
            <p className="truncate text-xs font-light text-gray-500">{category}</p>
            <Link
              to={detailUrl}
              className="line-clamp-2 font-medium text-gray-800 transition-colors hover:text-primary-dark"
            >
              {name}
            </Link>

            {options.length > 0 && (
              <dl className="mt-1.5 space-y-0.5 text-xs">
                {options.map(([label, value]) => (
                  <div key={label} className="flex gap-1.5">
                    <dt className="font-light text-gray-500">{label}:</dt>
                    <dd className="text-gray-700">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </TableCell>

      <TableCell className="whitespace-nowrap">
        <p className="font-semibold text-gray-800">{formatCurrency(salePrice)}</p>
        {hasSale && (
          <p className="text-xs text-gray-500 line-through">
            <span className="sr-only">Giá gốc </span>
            {formatCurrency(price)}
          </p>
        )}
      </TableCell>

      <TableCell>
        {outOfStock ? (
          <div className="flex justify-center">
            <Badge variant="destructive">Hết hàng</Badge>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1">
            <QuantityInput
              value={quantity}
              max={maxQuantity}
              onChange={(next) => onChangeQuantity(item, next)}
              disabled={disabled}
            />
            {stock <= LOW_STOCK && (
              <p className="text-xs text-primary-dark">Chỉ còn {stock} sản phẩm</p>
            )}
          </div>
        )}
      </TableCell>

      <TableCell className="text-right whitespace-nowrap">
        {outOfStock ? (
          <span className="text-gray-400" aria-label="Không tính tiền vì đã hết hàng">
            —
          </span>
        ) : (
          <span className="text-lg font-bold text-primary-dark">{formatCurrency(lineTotal)}</span>
        )}
      </TableCell>
    </TableRow>
  );
};

export default memo(CartRow);
