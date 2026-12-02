import { Star, WarningCircle } from "@phosphor-icons/react";
import { NavLink, Outlet, useParams } from "react-router-dom";

import BackLink from "@/components/common/BackLink";
import { ErrorState } from "@/components/common/EmptyState";
import ImageThumb from "@/components/common/ImageThumb";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useProduct } from "@/hooks/useProducts";
import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";
import { priceRangeLabel, refName } from "@/utils/product";

import type { ProductContext } from "./productContext";

export default function ProductDetailLayout() {
  const { id } = useParams<{ id: string }>();
  const query = useProduct(id);

  if (query.isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-36 rounded-3xl" />
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    );
  }

  if (query.isError || !query.data) {
    return (
      <div className="space-y-5">
        <BackLink to={PATHS.products}>Danh sách sản phẩm</BackLink>
        <Card className="p-0">
          <ErrorState
            title="Không tải được sản phẩm"
            error={query.error}
            onRetry={() => void query.refetch()}
          />
        </Card>
      </div>
    );
  }

  const product = query.data;
  const tabs = [
    { to: PATHS.productDetail(product.id), label: "Tổng quan", end: true },
    { to: PATHS.productEdit(product.id), label: "Thông tin" },
    { to: PATHS.productVariants(product.id), label: `Phân loại (${product.variants.length})` },
    { to: PATHS.productStatus(product.id), label: "Trạng thái" },
  ];

  return (
    <div className="space-y-5">
      <BackLink to={PATHS.products}>Danh sách sản phẩm</BackLink>

      <Card className="p-0">
        <div className="flex flex-wrap items-center gap-5 p-5 sm:p-6">
          <ImageThumb
            src={product.thumbnail ?? product.images[0]}
            alt={product.name}
            className="size-20 rounded-2xl"
          />

          <div className="min-w-0 flex-1 space-y-2">
            <h2 className="text-xl font-semibold">{product.name}</h2>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={product.isActive ? "success" : "muted"}>
                {product.isActive ? "Đang hiển thị" : "Đang ẩn"}
              </Badge>
              {product.isHot && (
                <Badge variant="secondary">
                  <Star weight="fill" className="size-3" /> Nổi bật
                </Badge>
              )}
              <span className="text-sm text-muted-foreground">
                {refName(product.category)} · {refName(product.brand)}
              </span>
            </div>
          </div>

          <div className="text-right">
            <p className="text-xs text-muted-foreground">Giá bán</p>
            <p className="text-lg font-semibold">{priceRangeLabel(product)}</p>
          </div>
        </div>

        {product.minPrice === null && (
          <p className="mx-5 mb-4 flex items-center gap-2 rounded-xl bg-warning/10 px-4 py-2.5 text-sm text-warning sm:mx-6">
            <WarningCircle className="size-4 shrink-0" />
            Chưa có phân loại nào đang bán nên sản phẩm chưa hiển thị trên cửa hàng.
          </p>
        )}

        <nav
          aria-label="Mục sản phẩm"
          className="flex gap-1 overflow-x-auto border-t border-border px-3"
        >
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                cn(
                  "relative px-4 py-3.5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:text-foreground",
                  isActive
                    ? "text-primary after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary"
                    : "text-muted-foreground hover:text-foreground",
                )
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
      </Card>

      <Outlet context={{ product } satisfies ProductContext} />
    </div>
  );
}
