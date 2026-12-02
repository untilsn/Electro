import type { ReactNode } from "react";
import { Star } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import DataTable, { type DataTableColumn } from "@/components/common/data-table/DataTable";
import ImageThumb from "@/components/common/ImageThumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tooltip } from "@/components/ui/tooltip";
import { findSort } from "@/constants/productConstant";
import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";
import type { SortOrder } from "@/types/common";
import type { Product, ProductSortBy } from "@/types/product";
import { formatCurrency, formatDate, formatNumber } from "@/utils/format";
import { priceRangeLabel, refName, stockStatus } from "@/utils/product";

import ProductRowActions from "./ProductRowActions";

/** Hướng sắp xếp khi bấm tiêu đề cột lần đầu */
const FIRST_ORDER: Record<ProductSortBy, SortOrder> = {
  name: "asc",
  minPrice: "asc",
  totalStock: "asc",
  ratingAverage: "desc",
  createdAt: "desc",
};

/** Bấm lần 1: hướng mặc định của cột · lần 2: đảo hướng · lần 3: về mặc định (Mới nhất) */
const nextSort = (current: string, key: ProductSortBy) => {
  const active = findSort(current);
  const first = FIRST_ORDER[key];
  const second = first === "asc" ? "desc" : "asc";

  if (active.sortBy !== key) return `${key}:${first}`;
  if (active.sortOrder === first) return `${key}:${second}`;
  return "createdAt:desc";
};

interface ProductsTableProps {
  items: Product[];
  loading: boolean;
  fetching: boolean;
  sort: string;
  selectedIds: ReadonlySet<string>;
  busyIds: ReadonlySet<string>;
  empty: ReactNode;
  onSortChange: (sort: string) => void;
  onSelectedChange: (ids: Set<string>) => void;
  onToggleActive: (product: Product, active: boolean) => void;
  onToggleHot: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export default function ProductsTable({
  items,
  loading,
  fetching,
  sort,
  selectedIds,
  busyIds,
  empty,
  onSortChange,
  onSelectedChange,
  onToggleActive,
  onToggleHot,
  onDelete,
}: ProductsTableProps) {
  const active = findSort(sort);

  const columns: DataTableColumn<Product>[] = [
    {
      key: "name",
      header: "Sản phẩm",
      sortKey: "name",
      cell: (product) => (
        <div className="flex items-center gap-3">
          <ImageThumb
            src={product.thumbnail ?? product.images?.[0]}
            alt={product.name}
            className="size-12 rounded-xl"
          />
          <div className="max-w-72 min-w-0">
            <Link
              to={PATHS.productDetail(product.id)}
              className="line-clamp-1 font-medium transition-colors hover:text-primary"
            >
              {product.name}
            </Link>
            <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">/{product.slug}</p>
          </div>
          <Tooltip content={product.isHot ? "Bỏ nổi bật" : "Đánh dấu nổi bật"}>
            <Button
              variant="ghost"
              size="icon-xs"
              disabled={busyIds.has(product.id)}
              onClick={() => onToggleHot(product)}
              aria-label={product.isHot ? "Bỏ nổi bật" : "Đánh dấu nổi bật"}
              aria-pressed={product.isHot}
              className={cn(
                "size-8",
                product.isHot ? "text-secondary" : "text-muted-foreground/40 hover:text-secondary",
              )}
            >
              <Star weight={product.isHot ? "fill" : "regular"} className="size-5" />
            </Button>
          </Tooltip>
        </div>
      ),
    },
    {
      key: "category",
      header: "Danh mục",
      hideBelow: "4xl",
      cell: (product) => (
        <>
          <p className="font-medium">{refName(product.category)}</p>
          <p className="text-xs text-muted-foreground">{refName(product.brand)}</p>
        </>
      ),
    },
    {
      key: "price",
      header: "Giá bán",
      sortKey: "minPrice",
      cell: (product) => (
        <>
          <p className="font-medium whitespace-nowrap">{priceRangeLabel(product)}</p>
          {product.bestDiscountPercent > 0 && product.listPrice && (
            <p className="mt-0.5 flex items-center gap-1.5 text-xs">
              <span className="text-muted-foreground line-through">
                {formatCurrency(product.listPrice)}
              </span>
              <Badge variant="danger" className="px-1.5 py-0">
                -{product.bestDiscountPercent}%
              </Badge>
            </p>
          )}
        </>
      ),
    },
    {
      key: "stock",
      header: "Tồn kho",
      hideBelow: "4xl",
      sortKey: "totalStock",
      cell: (product) => {
        const stock = stockStatus(product.totalStock);
        return (
          <>
            <p className="font-medium tabular-nums">{formatNumber(product.totalStock)}</p>
            <Badge variant={stock.tone} className="mt-0.5 px-2 py-0 text-[11px]">
              {stock.label}
            </Badge>
          </>
        );
      },
    },
    {
      key: "rating",
      header: "Đánh giá",
      hideBelow: "6xl",
      sortKey: "ratingAverage",
      className: "whitespace-nowrap",
      cell: (product) =>
        product.ratingCount > 0 ? (
          <span className="inline-flex items-center gap-1.5">
            <Star weight="fill" className="size-4 text-warning" />
            <span className="font-medium">{product.ratingAverage.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">({product.ratingCount})</span>
          </span>
        ) : (
          <span className="text-muted-foreground">Chưa có</span>
        ),
    },
    {
      key: "status",
      header: "Hiển thị",
      cell: (product) => (
        <span className="inline-flex items-center gap-2.5">
          <Switch
            checked={product.isActive}
            disabled={busyIds.has(product.id)}
            onCheckedChange={(checked) => onToggleActive(product, checked)}
            aria-label={`${product.isActive ? "Ẩn" : "Hiển thị"} ${product.name}`}
          />
          <span className={cn("text-xs", product.isActive ? "text-success" : "text-muted-foreground")}>
            {product.isActive ? "Đang bán" : "Đang ẩn"}
          </span>
        </span>
      ),
    },
    {
      key: "createdAt",
      header: "Ngày tạo",
      hideBelow: "6xl",
      sortKey: "createdAt",
      className: "whitespace-nowrap text-muted-foreground",
      cell: (product) => formatDate(product.createdAt),
    },
    {
      key: "actions",
      header: <span className="sr-only">Thao tác</span>,
      align: "right",
      cell: (product) => <ProductRowActions product={product} onDelete={onDelete} />,
    },
  ];

  return (
    <DataTable
      caption="Danh sách sản phẩm"
      columns={columns}
      rows={items}
      getRowId={(product) => product.id}
      loading={loading}
      fetching={fetching && !loading}
      selectedIds={selectedIds}
      onSelectedChange={onSelectedChange}
      sortBy={active.sortBy}
      sortOrder={active.sortOrder}
      onSortChange={(key) => onSortChange(nextSort(sort, key as ProductSortBy))}
      tableClassName="min-w-160"
      empty={empty}
    />
  );
}
