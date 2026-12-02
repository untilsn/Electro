import { memo } from "react";
import { X } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import ImageWithFallback from "@/components/common/ImageWithFallback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import type { WishlistItem } from "@/redux/slices/wishlistSlice";
import { PATHS } from "@/routers/paths";
import { formatCurrency, formatDate } from "@/utils/format";

interface WishlistRowProps {
  item: WishlistItem;
  onRemove: (item: WishlistItem) => void;
  onAddToCart: (item: WishlistItem) => void;
}

const WishlistRow = ({ item, onRemove, onAddToCart }: WishlistRowProps) => {
  const { name, slug, category, image, price, salePrice, priceFrom, outOfStock, addedAt } = item;

  const detailUrl = `${PATHS.shop}/${slug}`;
  const hasSale = salePrice != null && salePrice < price;

  return (
    <TableRow className="hover:bg-gray-50/60">
      <TableCell className="w-12 pr-0">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onRemove(item)}
          aria-label={`Xóa ${name} khỏi yêu thích`}
          className="size-8 text-gray-500 hover:bg-danger-light hover:text-danger-hover"
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      </TableCell>

      <TableCell>
        <div className="flex min-w-60 items-center gap-4">
          <Link to={detailUrl} tabIndex={-1} aria-hidden="true" className="shrink-0">
            <ImageWithFallback
              src={image}
              alt=""
              className="size-20 border border-border bg-gray-50 object-contain"
              iconClassName="size-8"
            />
          </Link>

          <div className="min-w-0">
            <Link
              to={detailUrl}
              className="line-clamp-2 font-medium text-gray-800 transition-colors hover:text-primary-dark"
            >
              {name}
            </Link>
            <p className="mt-1 truncate text-xs font-light text-gray-500">{category}</p>
          </div>
        </div>
      </TableCell>

      <TableCell className="whitespace-nowrap">
        <p className="font-semibold text-gray-800">
          {priceFrom && <span className="mr-1 text-xs font-normal text-gray-500">Từ</span>}
          {formatCurrency(hasSale ? salePrice : price)}
        </p>
        {hasSale && (
          <p className="text-xs text-gray-500 line-through">
            <span className="sr-only">Giá gốc </span>
            {formatCurrency(price)}
          </p>
        )}
      </TableCell>

      <TableCell className="hidden whitespace-nowrap md:table-cell">
        <span className="text-sm font-light text-gray-600">{formatDate(addedAt)}</span>
      </TableCell>

      <TableCell className="whitespace-nowrap">
        {outOfStock ? (
          <Badge variant="destructive">Hết hàng</Badge>
        ) : (
          <Badge variant="outline" className="border-success/40 text-success">
            Còn hàng
          </Badge>
        )}
      </TableCell>

      <TableCell className="text-right whitespace-nowrap">
        {outOfStock ? (
          <Button type="button" size="sm" disabled className="min-w-36 rounded-full">
            Hết hàng
          </Button>
        ) : priceFrom ? (
          // Nhiều phân loại (giá khác nhau): phải chọn phiên bản ở trang chi tiết
          <Button asChild variant="outline" size="sm" className="min-w-36 rounded-full">
            <Link to={detailUrl}>Chọn phân loại</Link>
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            onClick={() => onAddToCart(item)}
            className="min-w-36 rounded-full"
          >
            Thêm vào giỏ
          </Button>
        )}
      </TableCell>
    </TableRow>
  );
};

export default memo(WishlistRow);
