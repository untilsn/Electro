import { useState } from "react";
import { ArrowSquareOut, PencilSimple, Power, SealCheck, Trash } from "@phosphor-icons/react";
import { Link, useNavigate, useParams } from "react-router-dom";

import BackLink from "@/components/common/BackLink";
import ImageThumb from "@/components/common/ImageThumb";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useBrand } from "@/hooks/useBrands";
import { PATHS } from "@/routers/paths";
import { formatDate, formatDateTime, formatNumber } from "@/utils/format";

import { BrandPageError, BrandPageSkeleton } from "./components/BrandPageShell";
import BrandStatusBadge from "./components/BrandStatusBadge";
import DeleteBrandDialog from "./components/DeleteBrandDialog";

/** /brands/:id – xem nhanh toàn bộ thông tin, là điểm xuất phát tới các trang sửa / đổi trạng thái */
export default function BrandDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: brand, isPending, error, refetch } = useBrand(id);
  const [deleting, setDeleting] = useState(false);

  if (isPending || !brand) {
    return (
      <div className="space-y-5">
        <BackLink to={PATHS.brands}>Thương hiệu</BackLink>
        {isPending ? (
          <BrandPageSkeleton />
        ) : (
          <BrandPageError error={error} onRetry={() => void refetch()} />
        )}
      </div>
    );
  }

  const stats = [
    { label: "Sản phẩm", value: formatNumber(brand.productCount) },
    { label: "Ngày tạo", value: formatDate(brand.createdAt) },
    { label: "Cập nhật lần cuối", value: formatDateTime(brand.updatedAt) },
  ];

  return (
    <div className="space-y-5">
      <BackLink to={PATHS.brands}>Thương hiệu</BackLink>

      <Card className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <ImageThumb
          src={brand.logo}
          alt={brand.name}
          fallbackIcon={SealCheck}
          className="size-28 rounded-2xl border border-border/60 bg-white object-contain p-3 sm:size-32"
        />

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold">{brand.name}</h2>
            <BrandStatusBadge isActive={brand.isActive} />
          </div>
          <p className="font-mono text-sm text-muted-foreground">/{brand.slug}</p>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {brand.description || "Chưa có mô tả cho thương hiệu này."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 sm:flex-col sm:items-stretch">
          <Link to={PATHS.brandEdit(brand.id)} className={buttonVariants()}>
            <PencilSimple /> Sửa thông tin
          </Link>
          <Link
            to={PATHS.brandStatus(brand.id)}
            className={buttonVariants({ variant: "outline" })}
          >
            <Power /> Đổi trạng thái
          </Link>
          <Button
            variant="outline"
            className="text-danger hover:bg-danger/10 hover:text-danger"
            onClick={() => setDeleting(true)}
          >
            <Trash /> Xóa thương hiệu
          </Button>
        </div>
      </Card>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-5">
            <dt className="text-sm text-muted-foreground">{stat.label}</dt>
            <dd className="mt-1 text-2xl font-semibold">{stat.value}</dd>
          </Card>
        ))}
      </dl>

      <Card>
        <CardHeader className="mb-0">
          <div>
            <CardTitle>Sản phẩm thuộc thương hiệu</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              {brand.productCount > 0
                ? `Thương hiệu đang có ${formatNumber(brand.productCount)} sản phẩm, nên không thể xóa — hãy ẩn thương hiệu nếu không muốn hiển thị.`
                : "Chưa có sản phẩm nào thuộc thương hiệu này."}
            </p>
          </div>
          {brand.productCount > 0 && (
            <Link
              to={`${PATHS.products}?brand=${brand.id}`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ArrowSquareOut /> Xem sản phẩm
            </Link>
          )}
        </CardHeader>
      </Card>

      <DeleteBrandDialog
        brand={deleting ? brand : null}
        onClose={() => setDeleting(false)}
        onDeleted={() => navigate(PATHS.brands, { replace: true })}
      />
    </div>
  );
}
