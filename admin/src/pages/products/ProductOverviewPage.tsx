import { useState } from "react";
import { PencilSimpleLine, Star } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import ImageThumb from "@/components/common/ImageThumb";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useCategoryOptions } from "@/hooks/useCatalog";
import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";
import { formatCurrency, formatDate, formatNumber } from "@/utils/format";
import { priceRangeLabel, refId, refName, stockStatus, variantLabel } from "@/utils/product";

import { useProductContext } from "./productContext";

function Stat({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <Card className="p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="mt-1.5 text-xl font-semibold">{children}</div>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </Card>
  );
}

export default function ProductOverviewPage() {
  const { product } = useProductContext();
  const categories = useCategoryOptions();
  const [active, setActive] = useState(0);

  const category = categories.data?.find((item) => item.id === refId(product.category));
  const specs = Object.entries(product.specifications ?? {}).map(([key, value]) => {
    const attr = category?.attributes.find((item) => item.key === key);
    const shown =
      typeof value === "boolean"
        ? value
          ? "Có"
          : "Không"
        : `${value}${attr?.unit ? ` ${attr.unit}` : ""}`;
    return { key, name: attr?.name ?? key, value: shown };
  });
  const stock = stockStatus(product.totalStock);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Giá bán">
          <span className="text-lg">{priceRangeLabel(product)}</span>
        </Stat>
        <Stat label="Tồn kho" hint="Tính trên phân loại đang bán">
          <span className="flex items-center gap-2">
            {formatNumber(product.totalStock)}
            <Badge variant={stock.tone}>{stock.label}</Badge>
          </span>
        </Stat>
        <Stat label="Đánh giá" hint={`${formatNumber(product.ratingCount)} lượt đánh giá`}>
          <span className="flex items-center gap-1.5">
            <Star weight="fill" className="size-5 text-warning" />
            {product.ratingCount > 0 ? product.ratingAverage.toFixed(1) : "—"}
          </span>
        </Stat>
        <Stat label="Giảm giá cao nhất">
          {product.bestDiscountPercent > 0 ? `${product.bestDiscountPercent}%` : "Không"}
        </Stat>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[26rem_1fr]">
        <Card>
          <ImageThumb
            src={product.images[active]}
            alt={product.name}
            className="aspect-square w-full rounded-2xl"
          />
          {product.images.length > 1 && (
            <ul className="mt-3 grid grid-cols-5 gap-2">
              {product.images.map((url, index) => (
                <li key={url}>
                  <button
                    type="button"
                    onClick={() => setActive(index)}
                    aria-label={`Xem ảnh ${index + 1}`}
                    aria-current={index === active}
                    className={cn(
                      "block w-full overflow-hidden rounded-xl border-2 transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
                      index === active
                        ? "border-primary"
                        : "border-transparent opacity-70 hover:opacity-100",
                    )}
                  >
                    <ImageThumb src={url} className="aspect-square w-full" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin chung</CardTitle>
              <Link
                to={PATHS.productEdit(product.id)}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <PencilSimpleLine /> Chỉnh sửa
              </Link>
            </CardHeader>

            <dl className="grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
              {[
                ["Danh mục", refName(product.category)],
                ["Thương hiệu", refName(product.brand)],
                ["Slug", product.slug],
                ["Ngày tạo", formatDate(product.createdAt)],
                ["Cập nhật lần cuối", formatDate(product.updatedAt)],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="mt-0.5 font-medium break-all">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 border-t border-border pt-5">
              <p className="text-sm text-muted-foreground">Mô tả</p>
              <p className="mt-1 text-sm leading-relaxed whitespace-pre-line">
                {product.description || "Chưa có mô tả."}
              </p>
            </div>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Thông số kỹ thuật</CardTitle>
            </CardHeader>
            {specs.length === 0 ? (
              <p className="text-sm text-muted-foreground">Chưa có thông số nào.</p>
            ) : (
              <dl className="grid gap-x-8 sm:grid-cols-2">
                {specs.map((spec) => (
                  <div
                    key={spec.key}
                    className="flex justify-between gap-4 border-b border-border/60 py-2.5 text-sm"
                  >
                    <dt className="text-muted-foreground">{spec.name}</dt>
                    <dd className="text-right font-medium">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Phân loại ({product.variants.length})</CardTitle>
              <Link
                to={PATHS.productVariants(product.id)}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Quản lý phân loại
              </Link>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full min-w-120 text-sm">
                <thead className="text-left text-xs tracking-wide text-muted-foreground uppercase">
                  <tr>
                    <th className="pb-3 font-semibold">Phân loại</th>
                    <th className="pb-3 font-semibold">Giá bán</th>
                    <th className="pb-3 font-semibold">Tồn kho</th>
                    <th className="pb-3 text-right font-semibold">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {product.variants.map((variant) => (
                    <tr key={variant.id} className="border-t border-border/60">
                      <td className="py-3 font-medium">{variantLabel(variant.attributes)}</td>
                      <td className="py-3">
                        {formatCurrency(variant.salePrice)}
                        {variant.discountPercent > 0 && (
                          <span className="ml-2 text-xs text-muted-foreground line-through">
                            {formatCurrency(variant.price)}
                          </span>
                        )}
                      </td>
                      <td className="py-3 tabular-nums">{formatNumber(variant.stock)}</td>
                      <td className="py-3 text-right">
                        <Badge variant={variant.isActive ? "success" : "muted"}>
                          {variant.isActive ? "Đang bán" : "Đang ẩn"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
