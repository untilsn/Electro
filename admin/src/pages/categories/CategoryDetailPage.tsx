import { useState } from "react";
import { Check, Folders, Minus, PencilSimple, Power, Trash } from "@phosphor-icons/react";
import { Link, useNavigate, useParams } from "react-router-dom";

import BackLink from "@/components/common/BackLink";
import DataTable, { type DataTableColumn } from "@/components/common/data-table/DataTable";
import ImageThumb from "@/components/common/ImageThumb";
import { Badge } from "@/components/ui/badge";
import { buttonVariants, Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useCategory } from "@/hooks/useCategories";
import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";
import type { CategoryAttribute, CategoryRange } from "@/types/category";
import { formatDate, formatNumber } from "@/utils/format";

import { CategoryPageError, CategoryPageSkeleton } from "./components/CategoryPageShell";
import CategoryStatusBadge from "./components/CategoryStatusBadge";
import DeleteCategoryDialog from "./components/DeleteCategoryDialog";

const TYPE_LABEL = {
  text: "Văn bản",
  number: "Số",
  select: "Danh sách chọn",
  boolean: "Có / Không",
} as const;

/** Nhãn khoảng lọc: dùng nhãn admin đặt, không có thì tự ghép "4.000–5.000 mAh" */
const rangeLabel = (range: CategoryRange, unit?: string) => {
  if (range.label) return range.label;
  const suffix = unit ? ` ${unit}` : "";
  if (range.min !== undefined && range.max !== undefined) {
    return `${formatNumber(range.min)}–${formatNumber(range.max)}${suffix}`;
  }
  if (range.max !== undefined) return `Dưới ${formatNumber(range.max)}${suffix}`;
  return `Trên ${formatNumber(range.min ?? 0)}${suffix}`;
};

const ATTRIBUTE_COLUMNS: DataTableColumn<CategoryAttribute>[] = [
  {
    key: "name",
    header: "Thuộc tính",
    cell: (attribute) => (
      <div>
        <p className="font-medium">{attribute.name}</p>
        <p className="font-mono text-xs text-muted-foreground">{attribute.key}</p>
      </div>
    ),
  },
  {
    key: "type",
    header: "Kiểu",
    cell: (attribute) => <Badge variant="muted">{TYPE_LABEL[attribute.type]}</Badge>,
  },
  {
    key: "detail",
    header: "Chi tiết",
    cell: (attribute) => <AttributeDetail attribute={attribute} />,
  },
  {
    key: "required",
    header: "Bắt buộc",
    align: "center",
    cell: (attribute) => <Flag on={attribute.required} label="Bắt buộc" />,
  },
  {
    key: "filterable",
    header: "Bộ lọc",
    align: "center",
    cell: (attribute) => <Flag on={attribute.filterable} label="Dùng làm bộ lọc" />,
  },
];

/** /categories/:id – xem nhanh toàn bộ thông tin, là điểm xuất phát tới các trang sửa / đổi trạng thái */
export default function CategoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: category, isPending, error, refetch } = useCategory(id);
  const [deleting, setDeleting] = useState(false);

  if (isPending || !category) {
    return (
      <div className="space-y-5">
        <BackLink to={PATHS.categories}>Danh mục</BackLink>
        {isPending ? (
          <CategoryPageSkeleton />
        ) : (
          <CategoryPageError error={error} onRetry={() => void refetch()} />
        )}
      </div>
    );
  }

  const filterCount = category.attributes.filter((attribute) => attribute.filterable).length;
  const stats = [
    { label: "Sản phẩm", value: category.productCount },
    { label: "Thuộc tính", value: category.attributes.length },
    { label: "Bộ lọc", value: filterCount },
    { label: "Thứ tự hiển thị", value: category.order },
  ];

  return (
    <div className="space-y-5">
      <BackLink to={PATHS.categories}>Danh mục</BackLink>

      <Card className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <ImageThumb
          src={category.image}
          alt={category.name}
          fallbackIcon={Folders}
          className="size-28 rounded-2xl sm:size-32"
        />

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold">{category.name}</h2>
            <CategoryStatusBadge isActive={category.isActive} />
          </div>
          <p className="font-mono text-sm text-muted-foreground">/shop/{category.slug}</p>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {category.description || "Chưa có mô tả cho danh mục này."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 sm:flex-col sm:items-stretch">
          <Link to={PATHS.categoryEdit(category.id)} className={buttonVariants()}>
            <PencilSimple /> Sửa thông tin
          </Link>
          <Link
            to={PATHS.categoryStatus(category.id)}
            className={buttonVariants({ variant: "outline" })}
          >
            <Power /> Đổi trạng thái
          </Link>
          <Button
            variant="outline"
            className="text-danger hover:bg-danger/10 hover:text-danger"
            onClick={() => setDeleting(true)}
          >
            <Trash /> Xóa danh mục
          </Button>
        </div>
      </Card>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-5">
            <dt className="text-sm text-muted-foreground">{stat.label}</dt>
            <dd className="mt-1 text-3xl font-semibold">{formatNumber(stat.value)}</dd>
          </Card>
        ))}
      </dl>

      <Card className="overflow-hidden p-0">
        <CardHeader className="mb-0 px-6 pt-6 pb-4">
          <div>
            <CardTitle>Thuộc tính kỹ thuật</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Dùng để dựng form sản phẩm và bộ lọc ở cửa hàng.
            </p>
          </div>
          <Link
            to={PATHS.categoryEdit(category.id)}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <PencilSimple /> Chỉnh sửa
          </Link>
        </CardHeader>

        {category.attributes.length === 0 ? (
          <p className="border-t border-border/70 px-6 py-12 text-center text-sm text-muted-foreground">
            Danh mục chưa khai báo thuộc tính nào.
          </p>
        ) : (
          <DataTable
            caption={`Thuộc tính kỹ thuật của danh mục ${category.name}`}
            columns={ATTRIBUTE_COLUMNS}
            rows={category.attributes}
            getRowId={(attribute) => attribute.key}
            tableClassName="min-w-175"
          />
        )}
      </Card>

      <Card className="p-5">
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Ngày tạo</dt>
            <dd className="mt-0.5 font-medium">{formatDate(category.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Cập nhật lần cuối</dt>
            <dd className="mt-0.5 font-medium">{formatDate(category.updatedAt)}</dd>
          </div>
        </dl>
      </Card>

      <DeleteCategoryDialog
        category={deleting ? category : null}
        onClose={() => setDeleting(false)}
        onDeleted={() => navigate(PATHS.categories, { replace: true })}
      />
    </div>
  );
}

function AttributeDetail({ attribute }: { attribute: CategoryAttribute }) {
  if (attribute.type === "select" && attribute.options?.length) {
    return (
      <div className="flex max-w-md flex-wrap gap-1.5">
        {attribute.options.map((option) => (
          <Badge key={option} variant="primary">
            {option}
          </Badge>
        ))}
      </div>
    );
  }

  if (attribute.type === "number") {
    return (
      <div className="space-y-1.5">
        {attribute.unit && <p className="text-muted-foreground">Đơn vị: {attribute.unit}</p>}
        {attribute.ranges && attribute.ranges.length > 0 && (
          <div className="flex max-w-md flex-wrap gap-1.5">
            {attribute.ranges.map((range, index) => (
              <Badge key={index} variant="secondary">
                {rangeLabel(range, attribute.unit)}
              </Badge>
            ))}
          </div>
        )}
        {!attribute.unit && !attribute.ranges?.length && (
          <span className="text-muted-foreground">—</span>
        )}
      </div>
    );
  }

  return <span className="text-muted-foreground">—</span>;
}

function Flag({ on, label }: { on: boolean; label: string }) {
  return (
    <span
      role="img"
      aria-label={on ? label : `Không: ${label}`}
      className={cn(
        "inline-flex size-6 items-center justify-center rounded-full",
        on ? "bg-success/15 text-success" : "text-muted-foreground/60",
      )}
    >
      {on ? <Check className="size-3.5" weight="bold" /> : <Minus className="size-3.5" />}
    </span>
  );
}
